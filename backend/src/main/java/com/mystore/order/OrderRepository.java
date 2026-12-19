package com.mystore.order;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long>, JpaSpecificationExecutor<Order> {

    Page<Order> findAllByUserId(Long userId, Pageable pageable);

    // Both conditions in one query: another customer's order looks exactly like one that does not exist
    Optional<Order> findByIdAndUserId(Long id, Long userId);

    @Override
    @EntityGraph(attributePaths = "user")
    Page<Order> findAll(Specification<Order> filter, Pageable pageable);

    long countByStatus(OrderStatus status);

    // ---- Dashboard. Cancelled orders are not sales. ----

    @Query("""
            select new com.mystore.order.Sale(o.createdAt, o.itemsTotal) from Order o
            where o.status <> OrderStatus.CANCELLED and o.createdAt >= :from and o.createdAt < :to""")
    List<Sale> findSales(Instant from, Instant to);

    @Query("""
            select new com.mystore.order.ProductSales(i.product.id, sum(i.quantity), sum(i.unitPrice * i.quantity))
            from OrderItem i
            where i.order.status <> OrderStatus.CANCELLED and i.order.createdAt >= :from and i.order.createdAt < :to
            group by i.product.id
            order by sum(i.quantity) desc, i.product.id""")
    List<ProductSales> findProductSales(Instant from, Instant to);
}
