package com.mystore.order;

import org.junit.jupiter.api.Test;

import static com.mystore.order.OrderStatus.CANCELLED;
import static com.mystore.order.OrderStatus.CONFIRMED;
import static com.mystore.order.OrderStatus.DELIVERED;
import static com.mystore.order.OrderStatus.PENDING;
import static com.mystore.order.OrderStatus.SHIPPED;
import static org.assertj.core.api.Assertions.assertThat;

class OrderStatusTest {

    @Test
    void ordersMoveForwardAndCanBeCancelledOnlyBeforeShipping() {
        assertThat(PENDING.nextStatuses()).containsOnly(CONFIRMED, CANCELLED);
        assertThat(CONFIRMED.nextStatuses()).containsOnly(SHIPPED, CANCELLED);
        assertThat(SHIPPED.nextStatuses()).containsOnly(DELIVERED);
        assertThat(DELIVERED.nextStatuses()).isEmpty();
        assertThat(CANCELLED.nextStatuses()).isEmpty();
    }
}
