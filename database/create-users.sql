-- Run once as root:  mysql -u root -p < database/create-users.sql
-- FIRST change the two CHANGE_ME passwords, and put the same ones in backend/.env. Do not commit your real passwords.
--
-- Idea: least privilege. Each user can do only what its job needs.
--   mystore_migrator  used by Flyway at startup, may change tables
--   mystore_app       used by every request, may only read and write rows
-- If an attacker ever finds an SQL injection in the app, "DROP TABLE" still fails.

CREATE DATABASE IF NOT EXISTS mystore CHARACTER SET utf8mb4;
CREATE DATABASE IF NOT EXISTS mystore_test CHARACTER SET utf8mb4; -- for the automated tests, not needed on the server

-- 'name'@'localhost': this user can only log in from the same machine
CREATE USER IF NOT EXISTS 'mystore_migrator'@'localhost' IDENTIFIED BY 'CHANGE_ME_1';
CREATE USER IF NOT EXISTS 'mystore_app'@'localhost' IDENTIFIED BY 'CHANGE_ME_2';

-- DDL (tables) + DML (Flyway also writes to its own history table)
GRANT CREATE, ALTER, DROP, INDEX, REFERENCES, SELECT, INSERT, UPDATE, DELETE
    ON mystore.* TO 'mystore_migrator'@'localhost';
GRANT CREATE, ALTER, DROP, INDEX, REFERENCES, SELECT, INSERT, UPDATE, DELETE
    ON mystore_test.* TO 'mystore_migrator'@'localhost';

-- DML only
GRANT SELECT, INSERT, UPDATE, DELETE ON mystore.* TO 'mystore_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON mystore_test.* TO 'mystore_app'@'localhost';

-- Check the result:
SHOW GRANTS FOR 'mystore_app'@'localhost';

-- Taking a permission back looks like this:
-- REVOKE DELETE ON mystore.* FROM 'mystore_app'@'localhost';
