package com.mystore.order.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

// No user id, no prices, no items: the user comes from the token, the rest from the database.
// expectedTotal is only compared with our own total, it is never used as the price.
public record OrderRequest(
        @NotBlank @Size(max = 100) String recipientName,
        @NotNull @Pattern(regexp = "\\+?[0-9 ()-]{7,30}", message = "must be a phone number") String phone,
        @NotBlank @Size(max = 100) String country,
        @NotBlank @Size(max = 100) String city,
        @NotBlank @Size(max = 255) String addressLine,
        @NotNull BigDecimal expectedTotal
) {
}
