package com.mystore.order;

import java.math.BigDecimal;

public record ProductSales(Long productId, Long quantity, BigDecimal amount) {
}
