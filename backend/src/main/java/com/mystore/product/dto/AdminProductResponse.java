package com.mystore.product.dto;

import com.mystore.product.Audience;
import com.mystore.product.Concentration;
import com.mystore.product.Product;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record AdminProductResponse(
        Long id,
        String name,
        String brand,
        Audience audience,
        Concentration concentration,
        Integer sizeMl,
        String topNotes,
        String heartNotes,
        String baseNotes,
        String description,
        BigDecimal price,
        int stock,
        boolean active,
        Integer version,      // sent back on update, see ProductService.updateProduct
        List<ImageResponse> images,
        Instant createdAt,
        Instant updatedAt) {
    public static AdminProductResponse from(Product product) {
        return new AdminProductResponse(
                product.getId(),
                product.getName(),
                product.getBrand(),
                product.getAudience(),
                product.getConcentration(),
                product.getSizeMl(),
                product.getTopNotes(),
                product.getHeartNotes(),
                product.getBaseNotes(),
                product.getDescription(),
                product.getPrice(),
                product.getStock(),
                product.isActive(),
                product.getVersion(),
                product.getImages().stream().map(ImageResponse::from).toList(),
                product.getCreatedAt(),
                product.getUpdatedAt());
    }
}
