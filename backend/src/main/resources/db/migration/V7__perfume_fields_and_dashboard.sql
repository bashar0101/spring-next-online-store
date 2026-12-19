-- The shop sells perfumes. Nullable, because products from before this migration do not have these values.
ALTER TABLE products
    ADD COLUMN brand         VARCHAR(80)                      NULL AFTER name,
    ADD COLUMN audience      ENUM ('WOMEN', 'MEN', 'UNISEX')  NULL AFTER brand,
    ADD COLUMN concentration ENUM ('EXTRAIT', 'EAU_DE_PARFUM', 'EAU_DE_TOILETTE', 'EAU_DE_COLOGNE') NULL AFTER audience,
    ADD COLUMN size_ml       INT                              NULL AFTER concentration,
    ADD COLUMN top_notes     VARCHAR(255)                     NULL AFTER description, -- smelled first, gone after ~15 minutes
    ADD COLUMN heart_notes   VARCHAR(255)                     NULL AFTER top_notes,
    ADD COLUMN base_notes    VARCHAR(255)                     NULL AFTER heart_notes, -- stay for hours
    ADD CONSTRAINT chk_products_size CHECK (size_ml > 0);

-- Order items now copy "Brand Name, 50 ml", which can be longer than the name alone
ALTER TABLE order_items MODIFY COLUMN product_name VARCHAR(255) NOT NULL;

-- The dashboard reads all orders of a time range
ALTER TABLE orders ADD KEY idx_orders_created (created_at);
