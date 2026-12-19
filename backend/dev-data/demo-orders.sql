-- 260 invented orders from the last 60 days, so the dashboard has something to show. Development only.
-- Run demo-data.sql first. The demo customers cannot log in, their password hash is not a real one.
-- Run by hand:  mysql -u root -p --default-character-set=utf8mb4 mystore < backend/dev-data/demo-orders.sql

INSERT INTO users (email, password_hash, full_name, role, email_verified, created_at)
VALUES ('elif@example.com', 'no-login', 'Elif Demir', 'CUSTOMER', TRUE, UTC_TIMESTAMP(6) - INTERVAL 58 DAY),
       ('mert@example.com', 'no-login', 'Mert Kaya', 'CUSTOMER', TRUE, UTC_TIMESTAMP(6) - INTERVAL 51 DAY),
       ('lina@example.com', 'no-login', 'Lina Haddad', 'CUSTOMER', TRUE, UTC_TIMESTAMP(6) - INTERVAL 40 DAY),
       ('omar@example.com', 'no-login', 'Omar Saleh', 'CUSTOMER', TRUE, UTC_TIMESTAMP(6) - INTERVAL 33 DAY),
       ('zeynep@example.com', 'no-login', 'Zeynep Arslan', 'CUSTOMER', TRUE, UTC_TIMESTAMP(6) - INTERVAL 12 DAY);

SET @before = (SELECT COALESCE(MAX(id), 0) FROM orders);

-- WITH RECURSIVE makes the numbers 1 to 260. More orders on recent days.
-- CRC32(text) / 4294967296 is a number from 0 to 1 that looks random but is the same every time.
INSERT INTO orders (user_id, status, payment_method, items_total, shipping_cost, total, recipient_name, phone, country, city, address_line, created_at)
WITH RECURSIVE n (i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 260),
               o AS (SELECT i, UTC_TIMESTAMP(6) - INTERVAL FLOOR(POW(CRC32(CONCAT('time', i)) / 4294967296, 1.4) * 60 * 24 * 60) MINUTE AS t, 1 + FLOOR(CRC32(CONCAT('customer', i)) / 4294967296 * 5) AS c FROM n),
               u AS (SELECT id, full_name, ROW_NUMBER() OVER (ORDER BY id) AS c FROM users WHERE password_hash = 'no-login')
SELECT u.id,
       CASE WHEN CRC32(CONCAT('cancel', i)) / 4294967296 < 0.06 THEN 'CANCELLED'
            WHEN t > UTC_TIMESTAMP() - INTERVAL 16 HOUR THEN 'PENDING'
            WHEN t > UTC_TIMESTAMP() - INTERVAL 40 HOUR THEN 'CONFIRMED'
            WHEN t > UTC_TIMESTAMP() - INTERVAL 4 DAY THEN 'SHIPPED'
            ELSE 'DELIVERED' END,
       'CASH_ON_DELIVERY', 0, 60, 60, u.full_name, '+90 555 000 00 00', 'Türkiye', 'İstanbul', 'Demo Street 1', t
FROM o JOIN u USING (c)
ORDER BY t;

-- One or two perfumes per order
INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity)
WITH p AS (SELECT *, ROW_NUMBER() OVER (ORDER BY id) AS pos, COUNT(*) OVER () AS total FROM products WHERE brand IS NOT NULL),
     pick AS (SELECT id, 1 + FLOOR(POW(CRC32(CONCAT('first', id)) / 4294967296, 1.5) * (SELECT MAX(total) FROM p)) AS pos FROM orders WHERE id > @before
              UNION
              SELECT id, 1 + FLOOR(CRC32(CONCAT('second', id)) / 4294967296 * (SELECT MAX(total) FROM p)) FROM orders WHERE id > @before AND id % 3 = 0)
SELECT pick.id, p.id, CONCAT(p.brand, ' ', p.name, ', ', p.size_ml, ' ml'), p.price, 1
FROM pick JOIN p USING (pos);

UPDATE orders o
    JOIN (SELECT order_id, SUM(unit_price * quantity) AS amount FROM order_items GROUP BY order_id) i ON i.order_id = o.id
SET o.items_total = i.amount, o.total = i.amount + o.shipping_cost
WHERE o.id > @before;
