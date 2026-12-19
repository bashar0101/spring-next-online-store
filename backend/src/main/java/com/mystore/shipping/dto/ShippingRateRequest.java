package com.mystore.shipping.dto;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record ShippingRateRequest(
        @NotBlank @Size(max = 100) String country,
        @Size(max = 100) String city, // empty = rest of the country
        @NotNull @PositiveOrZero @Digits(integer = 8, fraction = 2) BigDecimal price
) {
}
