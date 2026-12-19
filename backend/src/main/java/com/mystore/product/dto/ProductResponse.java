package com.mystore.product.dto;

import com.mystore.product.Audience;
import com.mystore.product.Concentration;
import com.mystore.product.Product;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record ProductResponse(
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
        boolean inStock,      // customers need "can I buy it?", not the exact stock number
        List<ImageResponse> images,
        Instant createdAt
) {
    public static ProductResponse from(Product product) {
        return new ProductResponse(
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
                product.getStock() > 0,
                product.getImages().stream().map(ImageResponse::from).toList(),
                product.getCreatedAt()
        );
    }
}
