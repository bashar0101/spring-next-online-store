package com.mystore.order;

import java.math.BigDecimal;
import java.time.Instant;

// Two columns of an order. The dashboard reads many orders and does not need the rest.
public record Sale(Instant createdAt, BigDecimal amount) {
}
