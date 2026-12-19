package com.mystore.product;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "product_images")
public class ProductImage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id")
    private Product product;

    @Column(nullable = false, length = 2048)
    private String url;

    @Column(name = "storage_id", nullable = false)
    private String storageId;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    protected ProductImage() {
    }

    ProductImage(Product product, String url, String storageId, int sortOrder) {
        this.product = product;
        this.url = url;
        this.storageId = storageId;
        this.sortOrder = sortOrder;
    }

    public Long getId() { return id; }
    public String getUrl() { return url; }
    public String getStorageId() { return storageId; }
    public int getSortOrder() { return sortOrder; }
}
