package com.mystore.product;

import org.springframework.data.jpa.domain.Specification;

// Small WHERE conditions that can be combined: active().and(matches("rose")).and(forAudience(WOMEN))
// Each one returns an "always true" condition when its filter is empty.
final class ProductSpecs {

    private ProductSpecs() {
    }

    static Specification<Product> active() {
        return (product, query, cb) -> cb.isTrue(product.get("active"));
    }

    static Specification<Product> matches(String search) {
        if (search == null || search.isBlank()) return Specification.unrestricted();
        String pattern = "%" + search.trim() + "%";
        return (product, query, cb) -> cb.or(
                cb.like(product.get("name"), pattern),
                cb.like(product.get("brand"), pattern));
    }

    static Specification<Product> forAudience(Audience audience) {
        if (audience == null) return Specification.unrestricted();
        return (product, query, cb) -> cb.equal(product.get("audience"), audience);
    }

    // Hidden products are left out: nobody can buy them, so their stock is not urgent
    static Specification<Product> withStock(StockFilter filter) {
        if (filter == null) return Specification.unrestricted();
        return active().and((product, query, cb) -> filter == StockFilter.OUT
                ? cb.equal(product.get("stock"), 0)
                : cb.between(product.get("stock"), 1, Product.LOW_STOCK));
    }
}
