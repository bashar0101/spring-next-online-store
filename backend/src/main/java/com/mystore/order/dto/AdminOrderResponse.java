package com.mystore.order.dto;

import com.mystore.order.Order;
import com.mystore.order.OrderStatus;

import java.util.List;

// nextStatuses: the admin page shows one button for each, so the rules live only in OrderStatus
public record AdminOrderResponse(OrderResponse order, String customerEmail, List<OrderStatus> nextStatuses) {

    public static AdminOrderResponse from(Order order) {
        return new AdminOrderResponse(
                OrderResponse.from(order),
                order.getUser().getEmail(),
                order.getStatus().nextStatuses().stream().sorted().toList());
    }
}
