package com.mystore.order.dto;

import com.mystore.order.Order;
import com.mystore.order.OrderItem;
import com.mystore.order.OrderStatus;
import com.mystore.order.PaymentMethod;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record OrderResponse(
        Long id,
        OrderStatus status,
        PaymentMethod paymentMethod,
        BigDecimal itemsTotal,
        BigDecimal shippingCost,
        BigDecimal total,
        String recipientName,
        String phone,
        String country,
        String city,
        String addressLine,
        Instant createdAt,
        List<Item> items
) {
    public record Item(Long productId, String productName, BigDecimal unitPrice, int quantity) {

        static Item from(OrderItem item) {
            return new Item(item.getProduct().getId(), item.getProductName(), item.getUnitPrice(), item.getQuantity());
        }
    }

    public static OrderResponse from(Order order) {
        return new OrderResponse(
                order.getId(), order.getStatus(), order.getPaymentMethod(),
                order.getItemsTotal(), order.getShippingCost(), order.getTotal(),
                order.getRecipientName(), order.getPhone(), order.getCountry(), order.getCity(), order.getAddressLine(),
                order.getCreatedAt(),
                order.getItems().stream().map(Item::from).toList());
    }
}
