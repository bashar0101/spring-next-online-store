package com.mystore.shipping;

import com.mystore.shipping.dto.ShippingQuoteResponse;
import com.mystore.shipping.dto.ShippingRateResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/shipping")
public class ShippingController {

    private final ShippingService shippingService;

    public ShippingController(ShippingService shippingService) {
        this.shippingService = shippingService;
    }

    @GetMapping("/rates")
    public List<ShippingRateResponse> rates() {
        return shippingService.list();
    }

    @GetMapping("/quote")
    public ShippingQuoteResponse quote(@RequestParam String country, @RequestParam String city) {
        return new ShippingQuoteResponse(shippingService.priceFor(country, city));
    }
}
