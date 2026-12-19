package com.mystore.order.dto;

import com.mystore.order.OrderStatus;
import jakarta.validation.constraints.NotNull;

public record StatusRequest(@NotNull OrderStatus status) {
}
