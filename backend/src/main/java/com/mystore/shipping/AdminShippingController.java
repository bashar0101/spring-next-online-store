package com.mystore.shipping;

import com.mystore.shipping.dto.ShippingRateRequest;
import com.mystore.shipping.dto.ShippingRateResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/shipping-rates")
public class AdminShippingController {

    private final ShippingService shippingService;

    public AdminShippingController(ShippingService shippingService) {
        this.shippingService = shippingService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ShippingRateResponse create(@Valid @RequestBody ShippingRateRequest request) {
        return shippingService.create(request);
    }

    @PutMapping("/{id}")
    public ShippingRateResponse update(@PathVariable Long id, @Valid @RequestBody ShippingRateRequest request) {
        return shippingService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        shippingService.delete(id);
    }
}
