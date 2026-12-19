package com.mystore.auth;

import com.mystore.ApiTest;
import com.mystore.user.Role;
import com.mystore.user.User;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.test.web.servlet.ResultActions;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.allOf;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class AuthApiTest extends ApiTest {

    private static final String REGISTER = """
            {"fullName":"Sara","email":"Sara@Mail.com","password":"%s"}""".formatted(PASSWORD);

    @Test
    void customerRegistersVerifiesEmailAndLogsIn() throws Exception {
        send(post("/api/auth/register"), null, REGISTER).andExpect(status().isCreated());
        login("sara@mail.com", PASSWORD).andExpect(status().isForbidden()); // not verified yet

        String token = tokenFromNextEmail();
        verify(token).andExpect(status().isNoContent());
        verify(token).andExpect(status().isBadRequest()); // works only once

        String setCookie = login("SARA@mail.com", PASSWORD)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("CUSTOMER"))
                .andExpect(header().string(HttpHeaders.SET_COOKIE,
                        allOf(containsString("HttpOnly"), containsString("Secure"), containsString("SameSite=Strict"))))
                .andReturn().getResponse().getHeader(HttpHeaders.SET_COOKIE);

        String jwt = setCookie.split("[=;]")[1];
        send(get("/api/auth/me"), new Cookie("mystore_token", jwt), null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("sara@mail.com"));
    }

    @Test
    void databaseStoresNeitherThePasswordNorTheEmailToken() throws Exception {
        send(post("/api/auth/register"), null, REGISTER);
        String token = tokenFromNextEmail();

        assertThat(jdbc.queryForObject("select password_hash from users", String.class))
                .startsWith("$2a$").doesNotContain(PASSWORD);
        assertThat(jdbc.queryForObject("select token_hash from user_tokens", String.class)).isNotEqualTo(token);
    }

    @Test
    void nobodyCanRegisterAsAdmin() throws Exception {
        send(post("/api/auth/register"), null, REGISTER.replace("{", "{\"role\":\"ADMIN\","))
                .andExpect(status().isCreated());
        assertThat(userRepository.findByEmail("sara@mail.com").orElseThrow().getRole()).isEqualTo(Role.CUSTOMER);
    }

    @Test
    void sameEmailCannotRegisterTwice() throws Exception {
        customer("sara@mail.com");
        send(post("/api/auth/register"), null, REGISTER).andExpect(status().isConflict());
    }

    @Test
    void weakPasswordAndBadEmailAreRejected() throws Exception {
        send(post("/api/auth/register"), null, """
                {"fullName":"Sara","email":"not-an-email","password":"short"}""")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.email").exists())
                .andExpect(jsonPath("$.errors.password").exists());
    }

    @Test
    void tooManyWrongPasswordsBlockTheAccountForAWhile() throws Exception {
        customer("sara@mail.com");
        for (int i = 0; i < LoginAttemptLimiter.MAX_FAILURES; i++) {
            login("sara@mail.com", "wrong").andExpect(status().isUnauthorized());
        }
        login("sara@mail.com", PASSWORD).andExpect(status().isTooManyRequests());
    }

    @Test
    void passwordResetChangesThePasswordAndLogsOutOldSessions() throws Exception {
        User user = customer("sara@mail.com");
        Cookie oldSession = cookieOf(user);
        send(get("/api/cart"), oldSession, null).andExpect(status().isOk());

        forgotPassword("sara@mail.com").andExpect(status().isNoContent());
        resetPassword(tokenFromNextEmail(), "new-password-2").andExpect(status().isNoContent());

        send(get("/api/cart"), oldSession, null).andExpect(status().isUnauthorized());
        login("sara@mail.com", PASSWORD).andExpect(status().isUnauthorized());
        login("sara@mail.com", "new-password-2").andExpect(status().isOk());
    }

    @Test
    void expiredResetLinkIsRejected() throws Exception {
        customer("sara@mail.com");
        forgotPassword("sara@mail.com");
        String token = tokenFromNextEmail();
        jdbc.update("update user_tokens set expires_at = '2020-01-01'");

        resetPassword(token, "new-password-2").andExpect(status().isBadRequest());
    }

    @Test
    void verificationLinkCannotResetAPassword() throws Exception {
        send(post("/api/auth/register"), null, REGISTER);
        resetPassword(tokenFromNextEmail(), "new-password-2").andExpect(status().isBadRequest());
    }

    @Test
    void forgotPasswordDoesNotRevealWhoHasAnAccount() throws Exception {
        forgotPassword("nobody@mail.com").andExpect(status().isNoContent());
        assertThat(noEmailArrives()).isTrue();
    }

    @Test
    void secondResetEmailWithinAMinuteIsNotSent() throws Exception {
        customer("sara@mail.com");
        forgotPassword("sara@mail.com");
        tokenFromNextEmail();
        forgotPassword("sara@mail.com").andExpect(status().isNoContent());
        assertThat(noEmailArrives()).isTrue();
    }

    @Test
    void changedTokenIsNotAccepted() throws Exception {
        String customerJwt = cookieOf(customer("sara@mail.com")).getValue();
        String adminJwt = adminCookie().getValue();
        // Payload of the admin with the signature of the customer
        String forged = adminJwt.substring(0, adminJwt.lastIndexOf('.'))
                + customerJwt.substring(customerJwt.lastIndexOf('.'));

        Cookie cookie = new Cookie("mystore_token", forged);
        send(get("/api/admin/orders"), cookie, null).andExpect(status().isUnauthorized());
        send(get("/api/products"), cookie, null).andExpect(status().isOk()); // public pages still work
    }

    private ResultActions login(String email, String password) throws Exception {
        return send(post("/api/auth/login"), null, """
                {"email":"%s","password":"%s"}""".formatted(email, password));
    }

    private ResultActions verify(String token) throws Exception {
        return send(post("/api/auth/verify-email"), null, """
                {"token":"%s"}""".formatted(token));
    }

    private ResultActions forgotPassword(String email) throws Exception {
        return send(post("/api/auth/forgot-password"), null, """
                {"email":"%s"}""".formatted(email));
    }

    private ResultActions resetPassword(String token, String password) throws Exception {
        return send(post("/api/auth/reset-password"), null, """
                {"token":"%s","newPassword":"%s"}""".formatted(token, password));
    }
}
