package com.mystore.product;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {

    Optional<Product> findByIdAndActiveTrue(Long id);

    List<Product> findAllByActiveTrueAndBrandAndNameAndConcentrationOrderBySizeMl(
            String brand, String name, Concentration concentration);

    // ProductSpecs is package-private, so other packages ask through this method
    default long countWithStock(StockFilter filter) {
        return count(ProductSpecs.withStock(filter));
    }
}
