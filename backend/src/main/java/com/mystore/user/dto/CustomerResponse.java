package com.mystore.user.dto;

import java.math.BigDecimal;
import java.time.Instant;

// For the admin's customer list. orders and totalSpent do not count cancelled orders.
public record CustomerResponse(
        Long id,
        String fullName,
        String email,
        String phone,
        boolean emailVerified,
        Instant createdAt,
        Long orders,
        BigDecimal totalSpent,
        Instant lastOrderAt
) {
}
