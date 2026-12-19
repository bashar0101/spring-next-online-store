package com.mystore.shipping;

import com.mystore.common.ApiException;
import com.mystore.common.ResourceNotFoundException;
import com.mystore.shipping.dto.ShippingRateRequest;
import com.mystore.shipping.dto.ShippingRateResponse;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class ShippingService {

    private final ShippingRateRepository rateRepository;

    public ShippingService(ShippingRateRepository rateRepository) {
        this.rateRepository = rateRepository;
    }

    @Transactional(readOnly = true)
    public BigDecimal priceFor(String country, String city) {
        return rateRepository.findByCountryAndCity(country.trim(), city.trim())
                .or(() -> rateRepository.findByCountryAndCityIsNull(country.trim()))
                .map(ShippingRate::getPrice)
                .orElseThrow(() -> ApiException.badRequest("Sorry, we do not deliver to this address yet."));
    }

    @Transactional(readOnly = true)
    public List<ShippingRateResponse> list() {
        return rateRepository.findAll(Sort.by("country", "city")).stream().map(ShippingRateResponse::from).toList();
    }

    @Transactional
    public ShippingRateResponse create(ShippingRateRequest request) {
        ShippingRate rate = new ShippingRate(request.country().trim(), cityOrNull(request.city()), request.price());
        return ShippingRateResponse.from(rateRepository.save(rate));
    }

    @Transactional
    public ShippingRateResponse update(Long id, ShippingRateRequest request) {
        ShippingRate rate = find(id);
        rate.update(request.country().trim(), cityOrNull(request.city()), request.price());
        return ShippingRateResponse.from(rate);
    }

    // A real delete is fine here: orders keep their own copy of the shipping cost
    @Transactional
    public void delete(Long id) {
        rateRepository.delete(find(id));
    }

    private ShippingRate find(Long id) {
        return rateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Shipping rate " + id + " not found"));
    }

    private static String cityOrNull(String city) {
        return city == null || city.isBlank() ? null : city.trim();
    }
}
