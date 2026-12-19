package com.mystore.product.dto;

import com.mystore.product.ProductImage;

public record ImageResponse(Long id, String url) {

    public static ImageResponse from(ProductImage image) {
        return new ImageResponse(image.getId(), image.getUrl());
    }
}
