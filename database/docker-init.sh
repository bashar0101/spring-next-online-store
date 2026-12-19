#!/bin/sh
# The MySQL image runs this once, when its data volume is still empty.
# Same users as create-users.sql, with passwords from .env. '%' = any host: the backend container has its own address.
set -e

mysql -uroot -p"$MYSQL_ROOT_PASSWORD" <<SQL
CREATE USER 'mystore_migrator'@'%' IDENTIFIED BY '$MIGRATOR_DB_PASSWORD';
GRANT CREATE, ALTER, DROP, INDEX, REFERENCES, SELECT, INSERT, UPDATE, DELETE ON mystore.* TO 'mystore_migrator'@'%';

CREATE USER 'mystore_app'@'%' IDENTIFIED BY '$APP_DB_PASSWORD';
GRANT SELECT, INSERT, UPDATE, DELETE ON mystore.* TO 'mystore_app'@'%';
SQL
