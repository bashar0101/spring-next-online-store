package com.mystore.product;

import com.mystore.common.ApiException;
import com.mystore.product.dto.ProductRequest;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "products")
public class Product {

    public static final int LOW_STOCK = 5; // this many or fewer left = warn the admin

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(length = 80)
    private String brand;

    @Enumerated(EnumType.STRING)
    private Audience audience;

    @Enumerated(EnumType.STRING)
    private Concentration concentration;

    @Column(name = "size_ml")
    private Integer sizeMl;

    @Column(name = "top_notes")
    private String topNotes;

    @Column(name = "heart_notes")
    private String heartNotes;

    @Column(name = "base_notes")
    private String baseNotes;

    @Column(columnDefinition = "TEXT") // without this Hibernate expects VARCHAR(255) and validation fails
    private String description;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(nullable = false)
    private int stock;

    @Column(nullable = false)
    private boolean active = true;

    @Version                           // Hibernate adds "AND version = ?" to every UPDATE
    private Integer version;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("sortOrder, id")
    private List<ProductImage> images = new ArrayList<>();

    protected Product() {
    }

    public Product(ProductRequest request) {
        update(request);
    }

    // The only way to change the details, so "create" and "edit" can never treat a field differently
    public final void update(ProductRequest request) {
        name = request.name().trim();
        brand = request.brand().trim();
        audience = request.audience();
        concentration = request.concentration();
        sizeMl = request.sizeMl();
        description = request.description();
        topNotes = request.topNotes();
        heartNotes = request.heartNotes();
        baseNotes = request.baseNotes();
        price = request.price();
        stock = request.stock();
    }

    // "Brand Name, 50 ml": the name alone does not say which size was ordered
    public String fullName() {
        return (brand == null ? "" : brand + " ") + name + (sizeMl == null ? "" : ", " + sizeMl + " ml");
    }

    @PrePersist
    void onCreate() {
        createdAt = Instant.now();
        updatedAt = createdAt;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }

    // The rule "never sell more than we have" lives here, so no caller can forget it.
    public void decreaseStock(int quantity) {
        if (!active || stock < quantity) {
            throw ApiException.conflict("\"" + fullName() + "\" is no longer available.");
        }
        stock -= quantity;
    }

    public void increaseStock(int quantity) {
        stock += quantity;
    }

    public void addImage(String url, String storageId) {
        int nextPosition = images.isEmpty() ? 0 : images.get(images.size() - 1).getSortOrder() + 1;
        images.add(new ProductImage(this, url, storageId, nextPosition));
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getBrand() { return brand; }
    public Audience getAudience() { return audience; }
    public Concentration getConcentration() { return concentration; }
    public Integer getSizeMl() { return sizeMl; }
    public String getTopNotes() { return topNotes; }
    public String getHeartNotes() { return heartNotes; }
    public String getBaseNotes() { return baseNotes; }
    public String getDescription() { return description; }
    public BigDecimal getPrice() { return price; }
    public int getStock() { return stock; }
    public boolean isActive() { return active; }
    public Integer getVersion() { return version; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public List<ProductImage> getImages() { return images; }

    public void setActive(boolean active) { this.active = active; }
}
