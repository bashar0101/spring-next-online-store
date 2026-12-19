CREATE TABLE products (
    id          BIGINT         NOT NULL AUTO_INCREMENT,
    name        VARCHAR(150)   NOT NULL,
    description TEXT,
    price       DECIMAL(10, 2) NOT NULL,              -- exact money type, never FLOAT/DOUBLE
    stock       INT            NOT NULL DEFAULT 1,    -- handmade: usually one item
    active      BOOLEAN        NOT NULL DEFAULT TRUE, -- FALSE = hidden from shop (never hard-delete: orders point here)
    version     INT            NOT NULL DEFAULT 0,    -- optimistic locking counter, managed by Hibernate
    created_at  DATETIME(6)    NOT NULL,
    updated_at  DATETIME(6)    NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT chk_products_price CHECK (price >= 0),
    CONSTRAINT chk_products_stock CHECK (stock >= 0)
) ENGINE = InnoDB;
