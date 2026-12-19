package com.mystore.auth;

import java.time.Duration;

public enum TokenType {
    EMAIL_VERIFICATION(Duration.ofHours(24)),
    PASSWORD_RESET(Duration.ofMinutes(30)); // short: this link can take over the account

    private final Duration lifetime;

    TokenType(Duration lifetime) {
        this.lifetime = lifetime;
    }

    public Duration lifetime() { return lifetime; }
}
