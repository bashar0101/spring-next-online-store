package com.mystore.shipping;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ShippingRateRepository extends JpaRepository<ShippingRate, Long> {

    // The collation utf8mb4_0900_ai_ci ignores case and accents, so "istanbul" finds "İstanbul"
    Optional<ShippingRate> findByCountryAndCity(String country, String city);

    Optional<ShippingRate> findByCountryAndCityIsNull(String country);
}
