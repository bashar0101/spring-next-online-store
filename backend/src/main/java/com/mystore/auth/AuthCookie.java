package com.mystore.auth;

import com.mystore.config.AppProperties;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

import java.time.Duration;

// The browser keeps the JWT in a cookie with three protections:
// HttpOnly        - JavaScript cannot read it, so an XSS bug cannot steal the token (localStorage could not do this)
// Secure          - only sent over HTTPS (and http://localhost)
// SameSite=Strict - not sent on requests that start from another website, which stops CSRF
@Component
public class AuthCookie {

    static final String NAME = "mystore_token";

    private final AppProperties properties;

    public AuthCookie(AppProperties properties) {
        this.properties = properties;
    }

    public ResponseCookie create(String jwt) {
        return build(jwt, properties.jwt().lifetime());
    }

    public ResponseCookie delete() {
        return build("", Duration.ZERO);
    }

    private ResponseCookie build(String value, Duration maxAge) {
        return ResponseCookie.from(NAME, value)
                .httpOnly(true)
                .secure(properties.cookieSecure())
                .sameSite("Strict")
                .path("/api")
                .maxAge(maxAge)
                .build();
    }
}
