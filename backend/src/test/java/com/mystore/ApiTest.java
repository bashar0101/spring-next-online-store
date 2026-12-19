package com.mystore;

import com.mystore.auth.JwtService;
import com.mystore.auth.LoginAttemptLimiter;
import com.mystore.email.EmailMessage;
import com.mystore.email.EmailSender;
import com.mystore.product.Audience;
import com.mystore.product.Concentration;
import com.mystore.product.Product;
import com.mystore.product.ProductRepository;
import com.mystore.product.dto.ProductRequest;
import com.mystore.user.Role;
import com.mystore.user.User;
import com.mystore.user.UserRepository;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.math.BigDecimal;
import java.util.List;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;

// Not H2: it does not behave like MySQL for locks, ENUM and collations, which these tests depend on.
// Not @Transactional: that would hide commits, rollbacks and emails sent after commit.
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
public abstract class ApiTest {

    protected static final String PASSWORD = "correct-horse-1";

    static final BlockingQueue<EmailMessage> INBOX = new LinkedBlockingQueue<>();

    @TestConfiguration
    static class FakeEmail {
        @Bean
        @Primary
        EmailSender testEmailSender() {
            return INBOX::add;
        }
    }

    @Autowired protected MockMvc mvc;
    @Autowired protected JdbcTemplate jdbc;
    @Autowired protected UserRepository userRepository;
    @Autowired protected ProductRepository productRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtService jwtService;
    @Autowired private LoginAttemptLimiter attemptLimiter;

    @BeforeEach
    void emptyDatabase() {
        String database = jdbc.queryForObject("select database()", String.class);
        if (database == null || !database.endsWith("_test")) {
            throw new IllegalStateException("Refusing to empty database " + database);
        }
        for (String table : List.of("order_items", "orders", "cart_items", "shipping_rates",
                "product_images", "products", "user_tokens", "users")) {
            jdbc.execute("delete from " + table);
        }
        INBOX.clear();
        attemptLimiter.reset("sara@mail.com");
    }

    // ---- Test data ----

    protected User customer(String email) {
        return user(email, Role.CUSTOMER);
    }

    protected User user(String email, Role role) {
        User user = new User(email, passwordEncoder.encode(PASSWORD), "Test User", null, role);
        user.markEmailVerified();
        return userRepository.save(user);
    }

    protected Cookie cookieOf(User user) {
        return new Cookie("mystore_token", jwtService.createToken(user));
    }

    protected Cookie adminCookie() {
        return cookieOf(user("admin@mail.com", Role.ADMIN));
    }

    protected Product product(String name, String price, int stock) {
        return product(name, Audience.UNISEX, 50, price, stock);
    }

    protected Product product(String name, Audience audience, int sizeMl, String price, int stock) {
        return productRepository.save(new Product(new ProductRequest(name, "Maison Test", audience,
                Concentration.EAU_DE_PARFUM, sizeMl, "Bergamot", "Rose", "Musk", "A test perfume",
                new BigDecimal(price), stock, null)));
    }

    protected int stockOf(Product product) {
        return jdbc.queryForObject("select stock from products where id = ?", Integer.class, product.getId());
    }

    protected int count(String table) {
        return jdbc.queryForObject("select count(*) from " + table, Integer.class);
    }

    // Emails are sent on another thread, so wait for them
    protected String tokenFromNextEmail() throws InterruptedException {
        EmailMessage email = INBOX.poll(5, TimeUnit.SECONDS);
        if (email == null) {
            throw new AssertionError("No email arrived");
        }
        return email.text().split("token=")[1].split("\\s")[0];
    }

    protected boolean noEmailArrives() throws InterruptedException {
        return INBOX.poll(500, TimeUnit.MILLISECONDS) == null;
    }

    // ---- Requests ----

    protected ResultActions send(MockHttpServletRequestBuilder request, Cookie cookie, String json) throws Exception {
        if (cookie != null) {
            request.cookie(cookie);
        }
        if (json != null) {
            request.contentType(MediaType.APPLICATION_JSON).content(json);
        }
        return mvc.perform(request);
    }
}
