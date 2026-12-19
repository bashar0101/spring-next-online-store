package com.mystore.shipping;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.math.BigDecimal;

@Entity
@Table(name = "shipping_rates")
public class ShippingRate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String country;

    @Column(length = 100)
    private String city; // null = every other city in this country

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    protected ShippingRate() {
    }

    public ShippingRate(String country, String city, BigDecimal price) {
        update(country, city, price);
    }

    public final void update(String country, String city, BigDecimal price) {
        this.country = country;
        this.city = city;
        this.price = price;
    }

    public Long getId() { return id; }
    public String getCountry() { return country; }
    public String getCity() { return city; }
    public BigDecimal getPrice() { return price; }
}
