package com.mystore.order;

import org.springframework.data.jpa.domain.Specification;

final class OrderSpecs {

    private OrderSpecs() {
    }

    static Specification<Order> withStatus(OrderStatus status) {
        if (status == null) return Specification.unrestricted();
        return (order, query, cb) -> cb.equal(order.get("status"), status);
    }

    // "12" or "#12" finds the order number, anything else the customer
    static Specification<Order> matches(String search) {
        if (search == null || search.isBlank()) return Specification.unrestricted();
        String text = search.trim();
        if (text.matches("#?\\d{1,18}")) {
            Long id = Long.valueOf(text.replace("#", ""));
            return (order, query, cb) -> cb.equal(order.get("id"), id);
        }
        String pattern = "%" + text + "%";
        return (order, query, cb) -> cb.or(
                cb.like(order.get("recipientName"), pattern),
                cb.like(order.get("user").get("email"), pattern));
    }
}
