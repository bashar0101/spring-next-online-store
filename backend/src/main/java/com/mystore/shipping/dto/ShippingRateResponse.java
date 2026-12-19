package com.mystore.shipping.dto;

import com.mystore.shipping.ShippingRate;

import java.math.BigDecimal;

public record ShippingRateResponse(Long id, String country, String city, BigDecimal price) {

    public static ShippingRateResponse from(ShippingRate rate) {
        return new ShippingRateResponse(rate.getId(), rate.getCountry(), rate.getCity(), rate.getPrice());
    }
}
