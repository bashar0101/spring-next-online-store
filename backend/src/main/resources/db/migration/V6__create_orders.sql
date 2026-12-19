CREATE TABLE orders (
    id             BIGINT         NOT NULL AUTO_INCREMENT,
    user_id        BIGINT         NOT NULL,
    status         ENUM ('PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED') NOT NULL,
    payment_method ENUM ('CASH_ON_DELIVERY') NOT NULL,
    items_total    DECIMAL(12, 2) NOT NULL,
    shipping_cost  DECIMAL(10, 2) NOT NULL,
    total          DECIMAL(12, 2) NOT NULL,
    -- Copy of the delivery address: the order must not change if the user moves later
    recipient_name VARCHAR(100)   NOT NULL,
    phone          VARCHAR(30)    NOT NULL,
    country        VARCHAR(100)   NOT NULL,
    city           VARCHAR(100)   NOT NULL,
    address_line   VARCHAR(255)   NOT NULL,
    version        INT            NOT NULL DEFAULT 0, -- two cancels at once must not return the stock twice
    created_at     DATETIME(6)    NOT NULL,
    PRIMARY KEY (id),
    KEY idx_orders_status_created (status, created_at),
    -- No ON DELETE CASCADE: deleting a user with orders must fail, not erase sales history
    CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE = InnoDB;

CREATE TABLE order_items (
    id           BIGINT         NOT NULL AUTO_INCREMENT,
    order_id     BIGINT         NOT NULL,
    product_id   BIGINT         NOT NULL,
    product_name VARCHAR(150)   NOT NULL, -- copied at purchase time
    unit_price   DECIMAL(10, 2) NOT NULL, -- copied at purchase time
    quantity     INT            NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE,
    CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products (id),
    CONSTRAINT chk_order_items_quantity CHECK (quantity > 0)
) ENGINE = InnoDB;
