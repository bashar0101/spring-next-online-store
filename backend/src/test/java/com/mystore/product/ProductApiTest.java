package com.mystore.product;

import com.jayway.jsonpath.JsonPath;
import com.mystore.ApiTest;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.ResultActions;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class ProductApiTest extends ApiTest {

    private static final byte[] PNG = {(byte) 0x89, 'P', 'N', 'G', '\r', '\n', 0x1A, '\n', 1, 2, 3};
    private static final String MUG = """
            {"name":"Mug","brand":"Maison Test","audience":"WOMEN","concentration":"EAU_DE_PARFUM","sizeMl":50,"price":45.50,"stock":1}""";

    @Test
    void visitorSeesOnlyActiveProducts() throws Exception {
        Product visible = product("Mug", "45.50", 1);
        Product hidden = product("Old mug", "10.00", 1);
        send(delete("/api/admin/products/" + hidden.getId()), adminCookie(), null).andExpect(status().isNoContent());

        send(get("/api/products"), null, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].id").value(visible.getId()))
                .andExpect(jsonPath("$.content[0].stock").doesNotExist());
        send(get("/api/products/" + hidden.getId()), null, null).andExpect(status().isNotFound());
        assertThat(count("products")).isEqualTo(2); // hidden, not deleted
    }

    @Test
    void onlyAdminCanManageProducts() throws Exception {
        send(post("/api/admin/products"), null, MUG).andExpect(status().isUnauthorized());
        send(post("/api/admin/products"), cookieOf(customer("sara@mail.com")), MUG).andExpect(status().isForbidden());
        assertThat(count("products")).isZero();

        send(post("/api/admin/products"), adminCookie(), MUG).andExpect(status().isCreated());
        assertThat(count("products")).isEqualTo(1);
    }

    @Test
    void invalidProductIsRejectedWithOneMessagePerField() throws Exception {
        send(post("/api/admin/products"), adminCookie(), """
                {"name":" ","price":-1}""")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.name").exists())
                .andExpect(jsonPath("$.errors.price").exists())
                .andExpect(jsonPath("$.errors.stock").exists())
                .andExpect(jsonPath("$.errors.brand").exists())
                .andExpect(jsonPath("$.errors.sizeMl").exists());
    }

    @Test
    void updateWithAnOldVersionIsRejected() throws Exception {
        Product mug = product("Mug", "45.50", 1);
        Cookie admin = adminCookie();
        String update = """
                {"name":"Mug","brand":"Maison Test","audience":"WOMEN","concentration":"EAU_DE_PARFUM","sizeMl":50,"price":%s,"stock":1,"version":0}""";

        send(put("/api/admin/products/" + mug.getId()), admin, update.formatted("50"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.version").value(1));
        send(put("/api/admin/products/" + mug.getId()), admin, update.formatted("60"))
                .andExpect(status().isConflict());
        assertThat(productRepository.findById(mug.getId()).orElseThrow().getPrice()).isEqualByComparingTo("50");
    }

    @Test
    void adminUploadsAndDeletesImages() throws Exception {
        Product mug = product("Mug", "45.50", 1);
        Cookie admin = adminCookie();

        String json = upload(mug, admin, PNG).andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        String url = JsonPath.read(json, "$.images[0].url");
        Integer imageId = JsonPath.read(json, "$.images[0].id");
        send(get("/api/products/" + mug.getId()), null, null).andExpect(jsonPath("$.images[0].url").value(url));
        send(get(url), null, null).andExpect(status().isOk());

        send(delete("/api/admin/products/" + mug.getId() + "/images/" + imageId), admin, null)
                .andExpect(status().isNoContent());
        assertThat(count("product_images")).isZero();
        send(get(url), null, null).andExpect(status().isNotFound());
    }

    @Test
    void fileThatIsNotAnImageIsRejectedEvenWithAnImageName() throws Exception {
        upload(product("Mug", "45.50", 1), adminCookie(), "<script>".getBytes()).andExpect(status().isBadRequest());
    }

    @Test
    void sixthImageIsRejected() throws Exception {
        Product mug = product("Mug", "45.50", 1);
        Cookie admin = adminCookie();
        for (int i = 0; i < 5; i++) {
            upload(mug, admin, PNG).andExpect(status().isCreated());
        }
        upload(mug, admin, PNG).andExpect(status().isConflict());
    }

    @Test
    void customersFilterByAudienceAndSearchNameOrBrand() throws Exception {
        product("Night Rose", Audience.WOMEN, 50, "900", 1);
        product("Cedar", Audience.MEN, 100, "800", 1);

        send(get("/api/products").param("audience", "MEN"), null, null)
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].name").value("Cedar"));
        send(get("/api/products").param("search", "rose"), null, null)
                .andExpect(jsonPath("$.totalElements").value(1));
        send(get("/api/products").param("search", "maison"), null, null)
                .andExpect(jsonPath("$.totalElements").value(2));
        send(get("/api/products").param("sort", "nothing"), null, null).andExpect(status().isBadRequest());
        send(get("/api/products").param("audience", "CATS"), null, null).andExpect(status().isBadRequest());
    }

    @Test
    void productPageListsAllSizesOfTheSamePerfume() throws Exception {
        Product large = product("Night Rose", Audience.WOMEN, 100, "1400", 0);
        product("Night Rose", Audience.WOMEN, 50, "900", 1);
        product("Other", Audience.WOMEN, 30, "500", 1);

        send(get("/api/products/" + large.getId() + "/sizes"), null, null)
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].sizeMl").value(50))
                .andExpect(jsonPath("$[1].inStock").value(false));
    }

    @Test
    void adminFindsProductsThatAreAlmostSoldOut() throws Exception {
        product("Plenty", "10", Product.LOW_STOCK + 1);
        product("Low", "10", Product.LOW_STOCK);
        product("Gone", "10", 0);
        Cookie admin = adminCookie();

        send(get("/api/admin/products").param("stock", "LOW"), admin, null)
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].name").value("Low"));
        send(get("/api/admin/products").param("stock", "OUT"), admin, null)
                .andExpect(jsonPath("$.content[0].name").value("Gone"));
    }

    private ResultActions upload(Product product, Cookie admin, byte[] content) throws Exception {
        return mvc.perform(multipart("/api/admin/products/" + product.getId() + "/images")
                .file(new MockMultipartFile("file", "photo.png", "image/png", content))
                .cookie(admin));
    }
}
