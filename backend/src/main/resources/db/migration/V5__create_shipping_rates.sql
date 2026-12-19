CREATE TABLE shipping_rates (
    id      BIGINT         NOT NULL AUTO_INCREMENT,
    country VARCHAR(100)   NOT NULL,
    city    VARCHAR(100),                    -- NULL = every other city in this country
    price   DECIMAL(10, 2) NOT NULL,
    PRIMARY KEY (id),
    -- A normal UNIQUE (country, city) allows many rows with city = NULL.
    -- Indexing IFNULL(city, '') makes NULL count as a value, so only one is allowed.
    UNIQUE KEY uk_shipping_rates_place (country, (IFNULL(city, ''))),
    CONSTRAINT chk_shipping_rates_price CHECK (price >= 0)
) ENGINE = InnoDB;
