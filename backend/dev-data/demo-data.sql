-- Demo perfumes and delivery prices for development. The brands are invented.
-- Not a migration, so it never reaches the real shop.
-- Run by hand:  mysql -u root -p --default-character-set=utf8mb4 mystore < backend/dev-data/demo-data.sql
-- UTC_TIMESTAMP, not NOW(): Hibernate reads these columns as UTC.

INSERT INTO products (name, brand, audience, concentration, size_ml, description, top_notes, heart_notes, base_notes, price, stock, created_at, updated_at)
VALUES ('Amber Night', 'Maison Sahra', 'UNISEX', 'EAU_DE_PARFUM', 50, 'Warm amber with a dry, smoky edge. Made for long evenings and cold weather.', 'Saffron, bitter orange', 'Labdanum, cinnamon', 'Amber, vanilla, oud', 2450.00, 14, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6)),
       ('Amber Night', 'Maison Sahra', 'UNISEX', 'EAU_DE_PARFUM', 100, 'Warm amber with a dry, smoky edge. Made for long evenings and cold weather.', 'Saffron, bitter orange', 'Labdanum, cinnamon', 'Amber, vanilla, oud', 3900.00, 4, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6)),
       ('Desert Rose', 'Maison Sahra', 'WOMEN', 'EXTRAIT', 30, 'A dark rose on leather. Two sprays last until the next morning.', 'Pink pepper, raspberry', 'Damask rose, geranium', 'Leather, patchouli', 3200.00, 9, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6)),
       ('Fig Courtyard', 'Atelier Nar', 'UNISEX', 'EAU_DE_TOILETTE', 100, 'Green fig leaves in the shade of a stone courtyard at noon.', 'Fig leaf, lemon', 'Fig milk, cypress', 'Cedar, white musk', 1850.00, 22, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6)),
       ('Salt & Neroli', 'Atelier Nar', 'WOMEN', 'EAU_DE_TOILETTE', 50, 'Orange blossom and sea air. Light enough for the office.', 'Sea salt, mandarin', 'Neroli, jasmine', 'Driftwood, ambergris accord', 1650.00, 17, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6)),
       ('Salt & Neroli', 'Atelier Nar', 'WOMEN', 'EAU_DE_TOILETTE', 100, 'Orange blossom and sea air. Light enough for the office.', 'Sea salt, mandarin', 'Neroli, jasmine', 'Driftwood, ambergris accord', 2600.00, 0, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6)),
       ('Cedar Line', 'Kuzey Works', 'MEN', 'EAU_DE_PARFUM', 100, 'Clean cedar, sharp at first and soft by the afternoon.', 'Grapefruit, juniper', 'Cedar, black tea', 'Vetiver, tonka bean', 2750.00, 11, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6)),
       ('Iron Vetiver', 'Kuzey Works', 'MEN', 'EAU_DE_TOILETTE', 75, 'Earthy vetiver with a cold mineral note.', 'Bergamot, black pepper', 'Vetiver, iris', 'Oakmoss, smoke', 2100.00, 3, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6)),
       ('Morning Cologne', 'Kuzey Works', 'MEN', 'EAU_DE_COLOGNE', 200, 'A classic citrus cologne. Use as much as you like.', 'Lemon, petitgrain', 'Lavender, rosemary', 'Light musk', 980.00, 31, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6)),
       ('White Tuberose', 'Lale & Sis', 'WOMEN', 'EAU_DE_PARFUM', 50, 'Creamy tuberose without the sweetness.', 'Green pear, bergamot', 'Tuberose, ylang-ylang', 'Sandalwood, cashmere musk', 2980.00, 8, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6)),
       ('Plum Velvet', 'Lale & Sis', 'WOMEN', 'EAU_DE_PARFUM', 75, 'Ripe plum and violet over soft suede.', 'Plum, blackcurrant', 'Violet, iris', 'Suede, benzoin', 2890.00, 12, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6)),
       ('Grey Incense', 'Lale & Sis', 'UNISEX', 'EXTRAIT', 50, 'Quiet church incense and cold stone.', 'Elemi, cardamom', 'Frankincense, cypress', 'Myrrh, guaiac wood', 3650.00, 6, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6));

-- "IGNORE": keeps the prices you already have for the same place
INSERT IGNORE INTO shipping_rates (country, city, price)
VALUES ('Türkiye', 'İstanbul', 60.00),
       ('Türkiye', 'Ankara', 80.00),
       ('Türkiye', NULL, 110.00);
