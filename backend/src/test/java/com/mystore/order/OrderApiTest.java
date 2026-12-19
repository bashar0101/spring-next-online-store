package com.mystore.order;

import com.mystore.ApiTest;
import com.mystore.product.Product;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.RepeatedTest;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.ResultActions;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class OrderApiTest extends ApiTest {

    private Cookie sara;
    private Cookie admin;

    @BeforeEach
    void setUp() {
        sara = cookieOf(customer("sara@mail.com"));
        admin = adminCookie();
        jdbc.update("insert into shipping_rates (country, city, price) values ('Türkiye', 'İstanbul', 50), ('Türkiye', null, 80)");
    }

    @Test
    void orderTakesStockEmptiesCartAndAddsShipping() throws Exception {
        Product mug = product("Mug", "45.50", 3);
        addToCart(sara, mug, 2).andExpect(status().isOk()).andExpect(jsonPath("$.itemsTotal").value(91.0));

        placeOrder(sara, "istanbul", "141.00") // lower case, no Turkish İ: still finds the city price
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.shippingCost").value(50.0))
                .andExpect(jsonPath("$.total").value(141.0));

        assertThat(stockOf(mug)).isEqualTo(1);
        assertThat(count("cart_items")).isZero();
    }

    @Test
    void everythingRollsBackWhenOneItemIsUnavailable() throws Exception {
        Product mug = product("Mug", "45.50", 1);
        Product bag = product("Bag", "100.00", 1);
        addToCart(sara, mug, 1);
        addToCart(sara, bag, 1);
        jdbc.update("update products set stock = 0 where id = ?", bag.getId()); // sold meanwhile

        placeOrder(sara, "İstanbul", "195.50").andExpect(status().isConflict());

        assertThat(stockOf(mug)).isEqualTo(1); // taken first, then given back by the rollback
        assertThat(count("orders")).isZero();
        assertThat(count("cart_items")).isEqualTo(2);
    }

    // The main promise of the shop: one item is never sold twice, even in the same millisecond
    @RepeatedTest(10)
    void twoCustomersBuyTheLastItemAtTheSameTimeAndOnlyOneGetsIt() throws Exception {
        Product necklace = product("Necklace", "200.00", 1);
        Cookie omar = cookieOf(customer("omar@mail.com"));
        addToCart(sara, necklace, 1);
        addToCart(omar, necklace, 1);

        CyclicBarrier startTogether = new CyclicBarrier(2);
        ExecutorService threads = Executors.newFixedThreadPool(2);
        try {
            List<Callable<Integer>> buyers = List.of(sara, omar).stream()
                    .<Callable<Integer>>map(cookie -> () -> {
                        startTogether.await();
                        return placeOrder(cookie, "İstanbul", "250.00").andReturn().getResponse().getStatus();
                    }).toList();
            List<Integer> results = new ArrayList<>();
            for (Future<Integer> future : threads.invokeAll(buyers)) {
                results.add(future.get());
            }
            assertThat(results).containsExactlyInAnyOrder(201, 409);
        } finally {
            threads.shutdown();
        }
        assertThat(count("orders")).isEqualTo(1);
        assertThat(stockOf(necklace)).isZero();
    }

    @Test
    void oldOrdersKeepThePriceAndNameFromThePurchase() throws Exception {
        Product mug = product("Mug", "45.50", 1);
        addToCart(sara, mug, 1);
        placeOrder(sara, "İstanbul", "95.50").andExpect(status().isCreated());
        jdbc.update("update products set price = 999, name = 'New name' where id = ?", mug.getId());

        send(get("/api/orders"), sara, null)
                .andExpect(jsonPath("$.content[0].items[0].unitPrice").value(45.5))
                .andExpect(jsonPath("$.content[0].items[0].productName").value("Maison Test Mug, 50 ml"));
    }

    @Test
    void orderIsRefusedWhenThePriceChangedAfterTheCustomerSawIt() throws Exception {
        Product mug = product("Mug", "45.50", 1);
        addToCart(sara, mug, 1);
        jdbc.update("update products set price = 60 where id = ?", mug.getId());

        placeOrder(sara, "İstanbul", "95.50").andExpect(status().isConflict());
        assertThat(stockOf(mug)).isEqualTo(1);
    }

    @Test
    void customerCannotSeeAnotherCustomersOrder() throws Exception {
        addToCart(sara, product("Mug", "45.50", 1), 1);
        placeOrder(sara, "İstanbul", "95.50");
        Long orderId = jdbc.queryForObject("select id from orders", Long.class);
        Cookie omar = cookieOf(customer("omar@mail.com"));

        send(get("/api/orders/" + orderId), sara, null).andExpect(status().isOk());
        send(get("/api/orders/" + orderId), omar, null).andExpect(status().isNotFound());
        send(get("/api/orders"), omar, null).andExpect(jsonPath("$.totalElements").value(0));
        send(get("/api/admin/orders"), omar, null).andExpect(status().isForbidden());
    }

    @Test
    void shippingUsesTheCountryPriceWhenTheCityHasNone() throws Exception {
        send(get("/api/shipping/quote").param("country", "Türkiye").param("city", "Bursa"), null, null)
                .andExpect(jsonPath("$.price").value(80.0));
        send(get("/api/shipping/quote").param("country", "France").param("city", "Paris"), null, null)
                .andExpect(status().isBadRequest());
    }

    @Test
    void aCountryCanHaveOnlyOneRestOfCountryPrice() throws Exception {
        send(post("/api/admin/shipping-rates"), admin, """
                {"country":"Türkiye","city":"","price":10}""").andExpect(status().isConflict());
    }

    @Test
    void cancellingReturnsTheStockOnlyOnce() throws Exception {
        Product mug = product("Mug", "45.50", 1);
        addToCart(sara, mug, 1);
        placeOrder(sara, "İstanbul", "95.50");
        Long orderId = jdbc.queryForObject("select id from orders", Long.class);

        changeStatus(orderId, "CONFIRMED").andExpect(status().isOk());
        changeStatus(orderId, "CANCELLED").andExpect(status().isOk());
        changeStatus(orderId, "CANCELLED").andExpect(status().isConflict());
        assertThat(stockOf(mug)).isEqualTo(1);
    }

    @Test
    void cartRefusesMoreThanTheStock() throws Exception {
        addToCart(sara, product("Mug", "45.50", 1), 2).andExpect(status().isConflict());
        send(get("/api/cart"), null, null).andExpect(status().isUnauthorized());
    }

    @Test
    void adminSearchesOrdersByNumberAndCustomer() throws Exception {
        addToCart(sara, product("Mug", "45.50", 1), 1);
        placeOrder(sara, "İstanbul", "95.50");
        Long orderId = jdbc.queryForObject("select id from orders", Long.class);

        for (String found : List.of("#" + orderId, String.valueOf(orderId), "sara@", "Sar")) {
            send(get("/api/admin/orders").param("search", found), admin, null)
                    .andExpect(jsonPath("$.totalElements").value(1));
        }
        send(get("/api/admin/orders").param("search", "omar"), admin, null)
                .andExpect(jsonPath("$.totalElements").value(0));
        send(get("/api/admin/orders").param("search", "sara").param("status", "SHIPPED"), admin, null)
                .andExpect(jsonPath("$.totalElements").value(0));
    }

    @Test
    void customerListShowsOrdersAndTotalWithoutCancelledOnes() throws Exception {
        addToCart(sara, product("Mug", "45.50", 5), 1);
        placeOrder(sara, "İstanbul", "95.50");
        addToCart(sara, product("Bag", "100.00", 5), 1);
        placeOrder(sara, "İstanbul", "150.00");
        customer("omar@mail.com");
        changeStatus(jdbc.queryForObject("select max(id) from orders", Long.class), "CANCELLED");

        send(get("/api/admin/customers"), admin, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(2)) // the admin is not a customer
                .andExpect(jsonPath("$.content[0].email").value("omar@mail.com"))
                .andExpect(jsonPath("$.content[0].orders").value(0))
                .andExpect(jsonPath("$.content[1].orders").value(1))
                .andExpect(jsonPath("$.content[1].totalSpent").value(95.5));
        send(get("/api/admin/customers").param("search", "omar"), admin, null)
                .andExpect(jsonPath("$.totalElements").value(1));
        send(get("/api/admin/customers"), sara, null).andExpect(status().isForbidden());
    }

    private ResultActions addToCart(Cookie cookie, Product product, int quantity) throws Exception {
        return send(put("/api/cart/items/" + product.getId()), cookie, """
                {"quantity":%d}""".formatted(quantity));
    }

    private ResultActions placeOrder(Cookie cookie, String city, String expectedTotal) throws Exception {
        return send(post("/api/orders"), cookie, """
                {"recipientName":"Sara","phone":"+90 555 000 00 00","country":"Türkiye","city":"%s",
                 "addressLine":"Street 1","expectedTotal":%s}""".formatted(city, expectedTotal));
    }

    private ResultActions changeStatus(Long orderId, String status) throws Exception {
        return send(put("/api/admin/orders/" + orderId + "/status"), admin, """
                {"status":"%s"}""".formatted(status));
    }
}
