package com.mystore.dashboard;

import com.mystore.ApiTest;
import com.mystore.config.AppProperties;
import com.mystore.dashboard.dto.DashboardResponse;
import com.mystore.order.OrderRepository;
import com.mystore.product.Product;
import com.mystore.user.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class DashboardTest extends ApiTest {

    // Thursday 10 December, 14:30 in Istanbul (UTC+3)
    private static final Instant NOW = Instant.parse("2026-12-10T11:30:00Z");

    @Autowired private OrderRepository orderRepository;
    @Autowired private AppProperties properties;
    @Autowired private TransactionTemplate transaction;

    private User sara;
    private Product perfume;

    @BeforeEach
    void setUp() {
        sara = customer("sara@mail.com");
        perfume = product("Night Rose", "100.00", 4);
    }

    @Test
    void todayStartsAtMidnightInIstanbulNotInUtc() {
        order("2026-12-09T20:59:59", "PENDING", 1);   // 23:59:59 yesterday in Istanbul
        order("2026-12-09T21:00:00", "PENDING", 2);   // 00:00 today

        DashboardResponse today = load(Period.TODAY);
        assertThat(today.current().orders()).isEqualTo(1);
        assertThat(today.current().sales()).isEqualByComparingTo("200");
        assertThat(today.points()).hasSize(24);
        assertThat(today.points().get(0).sales()).isEqualByComparingTo("200");
        assertThat(today.points().get(23).previousSales()).isEqualByComparingTo("100");
        assertThat(today.points().get(14).sales()).isNotNull();
        assertThat(today.points().get(15).sales()).isNull(); // 15:00 is still to come
    }

    @Test
    void yesterdayIsComparedOnlyUntilTheSameTime() {
        order("2026-12-09T11:00:00", "PENDING", 1);   // yesterday 14:00
        order("2026-12-09T12:00:00", "PENDING", 1);   // yesterday 15:00, too late to compare

        assertThat(load(Period.TODAY).previous().orders()).isEqualTo(1);
    }

    @Test
    void cancelledOrdersAreNotSales() {
        order("2026-12-10T08:00:00", "CANCELLED", 1);
        order("2026-12-10T08:00:00", "DELIVERED", 3);

        DashboardResponse week = load(Period.WEEK);
        assertThat(week.points()).hasSize(7);
        assertThat(week.current().sales()).isEqualByComparingTo("300");
        assertThat(week.current().averageOrder()).isEqualByComparingTo("300");
        assertThat(week.topProducts()).singleElement().satisfies(top -> {
            assertThat(top.quantity()).isEqualTo(3);
            assertThat(top.name()).isEqualTo("Night Rose");
            assertThat(top.sizeMl()).isEqualTo(50);
        });
    }

    @Test
    void forecastSaysWhichPerfumeIsGoneFirst() {
        order("2026-12-01T08:00:00", "DELIVERED", 15); // 15 in 30 days = one every 2 days, and 4 are left
        assertThat(load(Period.TODAY).runningOut().daysLeft()).isEqualTo(8);
    }

    @Test
    void emptyShopHasZerosAndNoForecast() {
        DashboardResponse month = load(Period.MONTH);
        assertThat(month.current().averageOrder()).isZero();
        assertThat(month.points()).hasSize(30);
        assertThat(month.runningOut()).isNull();
        assertThat(month.lowStock()).isEqualTo(1);
    }

    @Test
    void onlyAdminSeesTheDashboard() throws Exception {
        send(get("/api/admin/dashboard"), cookieOf(sara), null).andExpect(status().isForbidden());
        send(get("/api/admin/dashboard").param("period", "MONTH"), adminCookie(), null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.points.length()").value(30));
    }

    private DashboardResponse load(Period period) {
        DashboardService service = new DashboardService(
                orderRepository, productRepository, Clock.fixed(NOW, ZoneOffset.UTC), properties);
        return transaction.execute(status -> service.load(period));
    }

    private void order(String utc, String status, int quantity) {
        jdbc.update("""
                insert into orders (user_id, status, payment_method, items_total, shipping_cost, total,
                                    recipient_name, phone, country, city, address_line, created_at)
                values (?, ?, 'CASH_ON_DELIVERY', ?, 50, ?, 'Sara', '0', 'Türkiye', 'İstanbul', 'Street 1', ?)""",
                sara.getId(), status, quantity * 100, quantity * 100 + 50, utc);
        jdbc.update("""
                insert into order_items (order_id, product_id, product_name, unit_price, quantity)
                values ((select max(id) from orders), ?, 'Night Rose', 100, ?)""", perfume.getId(), quantity);
    }
}
