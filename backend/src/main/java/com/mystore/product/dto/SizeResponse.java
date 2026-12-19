package com.mystore.product.dto;

import com.mystore.product.Product;

import java.math.BigDecimal;

// The same perfume in another bottle size. Every size is its own product with its own price and stock.
public record SizeResponse(Long id, Integer sizeMl, BigDecimal price, boolean inStock) {

    public static SizeResponse from(Product product) {
        return new SizeResponse(product.getId(), product.getSizeMl(), product.getPrice(), product.getStock() > 0);
    }
}
