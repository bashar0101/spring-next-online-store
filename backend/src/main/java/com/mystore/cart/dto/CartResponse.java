package com.mystore.cart.dto;

import com.mystore.cart.CartItem;
import com.mystore.product.Product;

import java.math.BigDecimal;
import java.util.List;

public record CartResponse(List<Item> items, BigDecimal itemsTotal) {

    // available = false: someone else bought it, or it was hidden, after it was put in the cart
    public record Item(Long productId, String name, String brand, Integer sizeMl, BigDecimal price, String imageUrl,
                       int quantity, int stock, boolean available) {

        static Item from(CartItem item) {
            Product product = item.getProduct();
            String imageUrl = product.getImages().isEmpty() ? null : product.getImages().get(0).getUrl();
            return new Item(product.getId(), product.getName(), product.getBrand(), product.getSizeMl(),
                    product.getPrice(), imageUrl,
                    item.getQuantity(), product.getStock(), item.isAvailable());
        }
    }

    public static CartResponse from(List<CartItem> items) {
        return new CartResponse(
                items.stream().map(Item::from).toList(),
                items.stream().map(CartItem::lineTotal).reduce(BigDecimal.ZERO, BigDecimal::add));
    }
}
