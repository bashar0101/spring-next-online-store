package com.mystore.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.time.Duration;
import java.time.ZoneId;

@ConfigurationProperties("app")
public record AppProperties(
        String frontendUrl,
        String mailFrom,
        Jwt jwt,
        boolean cookieSecure,
        Admin admin,
        String cloudinaryUrl,
        String uploadDir,
        ZoneId timeZone
) {
    public record Jwt(String secret, Duration lifetime) {
    }

    public record Admin(String email, String password) {
    }
}
