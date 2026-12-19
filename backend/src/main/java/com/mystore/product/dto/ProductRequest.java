package com.mystore.product.dto;

import com.mystore.product.Audience;
import com.mystore.product.Concentration;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

// No id, active or createdAt here, so a client cannot set them (mass assignment).
public record ProductRequest(
        @NotBlank @Size(max = 150) String name,
        @NotBlank @Size(max = 80) String brand,
        @NotNull Audience audience,
        @NotNull Concentration concentration,
        @NotNull @Positive @Max(5000) Integer sizeMl,
        @Size(max = 255) String topNotes,
        @Size(max = 255) String heartNotes,
        @Size(max = 255) String baseNotes,
        @Size(max = 5000) String description,
        @NotNull @Positive @Digits(integer = 8, fraction = 2) BigDecimal price, // same limits as DECIMAL(10,2)
        @NotNull @PositiveOrZero Integer stock,                         // Integer, not int: a missing value stays null
        Integer version                                                 // update only: the version the admin was looking at
) {
}
