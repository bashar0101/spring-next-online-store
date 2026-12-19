package com.mystore.order;

import com.mystore.cart.CartItem;
import com.mystore.cart.CartItemRepository;
import com.mystore.common.ApiException;
import com.mystore.common.PageResponse;
import com.mystore.common.ResourceNotFoundException;
import com.mystore.order.dto.AdminOrderResponse;
import com.mystore.order.dto.OrderRequest;
import com.mystore.order.dto.OrderResponse;
import com.mystore.product.ProductRepository;
import com.mystore.shipping.ShippingService;
import com.mystore.user.UserRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final ShippingService shippingService;

    public OrderService(OrderRepository orderRepository, CartItemRepository cartItemRepository,
                        ProductRepository productRepository, UserRepository userRepository,
                        ShippingService shippingService) {
        this.orderRepository = orderRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.shippingService = shippingService;
    }

    // One transaction: take the stock, create the order, empty the cart.
    // An exception anywhere rolls back all of it, so there is never half an order.
    @Transactional
    public OrderResponse placeOrder(Long userId, OrderRequest request) {
        List<CartItem> cart = cartItemRepository.findCart(userId);
        if (cart.isEmpty()) {
            throw ApiException.badRequest("Your cart is empty.");
        }

        BigDecimal shippingCost = shippingService.priceFor(request.country(), request.city());
        Order order = new Order(userRepository.getReferenceById(userId), request, shippingCost);
        for (CartItem item : cart) {
            item.getProduct().decreaseStock(item.getQuantity());
            order.addItem(item.getProduct(), item.getQuantity());
        }

        // The customer agreed to a total on the screen. If a price changed since then, ask again.
        // compareTo, not equals: for BigDecimal, 10.0 equals 10.00 is false
        if (order.getTotal().compareTo(request.expectedTotal()) != 0) {
            throw ApiException.conflict("The total has changed. Please check your order again.");
        }

        // Run "UPDATE products SET stock=?, version=? WHERE id=? AND version=?" now.
        // Two customers, one item: the second UPDATE waits for the first transaction, then matches 0 rows,
        // and Hibernate throws. Doing this before the INSERTs also avoids a deadlock: inserting an order item
        // puts a shared lock on its product, and two orders holding that lock would block each other's UPDATE.
        productRepository.flush();

        orderRepository.save(order);
        OrderResponse response = OrderResponse.from(order);
        cartItemRepository.deleteCart(userId);
        return response;
    }

    @Transactional(readOnly = true)
    public PageResponse<OrderResponse> listForUser(Long userId, Pageable pageable) {
        return PageResponse.from(orderRepository.findAllByUserId(userId, pageable).map(OrderResponse::from));
    }

    @Transactional(readOnly = true)
    public OrderResponse getForUser(Long userId, Long orderId) {
        return orderRepository.findByIdAndUserId(orderId, userId)
                .map(OrderResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("Order " + orderId + " not found"));
    }

    // ---- Admin ----

    @Transactional(readOnly = true)
    public PageResponse<AdminOrderResponse> listForAdmin(OrderStatus status, String search, Pageable pageable) {
        Specification<Order> filter = OrderSpecs.withStatus(status).and(OrderSpecs.matches(search));
        return PageResponse.from(orderRepository.findAll(filter, pageable).map(AdminOrderResponse::from));
    }

    @Transactional
    public AdminOrderResponse changeStatus(Long orderId, OrderStatus newStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order " + orderId + " not found"));
        order.changeStatus(newStatus);
        if (newStatus == OrderStatus.CANCELLED) {
            order.getItems().forEach(item -> item.getProduct().increaseStock(item.getQuantity()));
        }
        return AdminOrderResponse.from(order);
    }
}
