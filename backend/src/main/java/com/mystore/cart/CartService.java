package com.mystore.cart;

import com.mystore.cart.dto.CartResponse;
import com.mystore.common.ApiException;
import com.mystore.common.ResourceNotFoundException;
import com.mystore.product.Product;
import com.mystore.product.ProductRepository;
import com.mystore.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CartService {

    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public CartService(CartItemRepository cartItemRepository, ProductRepository productRepository,
                       UserRepository userRepository) {
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public CartResponse getCart(Long userId) {
        return CartResponse.from(cartItemRepository.findCart(userId));
    }

    // "Set the quantity to N", not "add N": sending the same request twice gives the same cart (idempotent PUT).
    // The cart does not reserve the item. Stock is only taken when the order is placed.
    @Transactional
    public CartResponse setQuantity(Long userId, Long productId, int quantity) {
        Product product = productRepository.findByIdAndActiveTrue(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product " + productId + " not found"));
        if (quantity > product.getStock()) {
            throw ApiException.conflict(product.getStock() == 0
                    ? "This item is sold out."
                    : "Only " + product.getStock() + " available.");
        }
        cartItemRepository.findByUserIdAndProductId(userId, productId).ifPresentOrElse(
                item -> item.setQuantity(quantity),
                () -> cartItemRepository.save(
                        new CartItem(userRepository.getReferenceById(userId), product, quantity)));
        return getCart(userId);
    }

    @Transactional
    public CartResponse removeItem(Long userId, Long productId) {
        cartItemRepository.deleteItem(userId, productId);
        return getCart(userId);
    }
}
