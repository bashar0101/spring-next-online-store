# Online Shop

An online shop for perfumes. Customers search and filter perfumes, choose a size, fill a cart and order with cash on delivery. The owner has a dashboard with sales, orders, customers, stock and delivery prices.

**Stack:** Java 17, Spring Boot 4.2, Spring Security, Spring Data JPA (Hibernate), Flyway, MySQL 8, Next.js 16, TypeScript, Tailwind.

```mermaid
flowchart LR
    B[Browser] -->|pages and /api| N[Next.js<br/>Vercel]
    N -->|/api/* rewrite| S[Spring Boot API]
    S --> M[(MySQL)]
    S --> C[Cloudinary<br/>photos]
    S --> E[SMTP<br/>emails]
```

## What it does
- **Accounts:** registration with email verification, login, password reset. Roles `ADMIN` and `CUSTOMER`.
- **Shop:** search, filter by audience, sort, product pages with scent notes and sizes. Rendered on the server.
- **Cart and checkout:** delivery price by city or country, cash on delivery.
- **Orders:** `PENDING → CONFIRMED → SHIPPED → DELIVERED`, or `CANCELLED` before shipping, which returns the stock.
- **Dashboard:** sales of today, 7 or 30 days compared with the period before, best sellers, what needs attention, and which perfume runs out first.
- **Admin:** perfumes with up to 5 photos each, orders, customers, delivery prices.

## Design decisions
- **One item is never sold twice.** Placing an order is one database transaction with optimistic locking (`@Version`). A test lets two customers buy the last item at the same moment: exactly one succeeds. Without `@Version`, the same test shows both succeeding.
- **The client is never trusted.** Identity comes from the token, prices and stock from the database. The total that the customer saw is sent only to be compared, so nobody pays a price they did not see.
- **Orders are history.** They copy product name, price and address, so later edits do not change old orders.
- **The JWT is in an `HttpOnly`, `Secure`, `SameSite=Strict` cookie.** JavaScript cannot read it and other sites cannot use it. A version number in the token lets a password reset log out every device.
- **Same origin.** Next.js forwards `/api/*` to the API, so there is no CORS setup and the cookie is first-party.
- **Email tokens are stored as hashes,** expire, and work once.
- **Two MySQL users.** The app can only read and write rows. Only Flyway's user can change tables ([database/create-users.sql](database/create-users.sql)).


## Run it locally
You need Java 17, Node 22 and MySQL 8.0.13 or newer.

1. Create the database, either with limited users as in [database/create-users.sql](database/create-users.sql), or just:
   ```sql
   CREATE DATABASE mystore CHARACTER SET utf8mb4;
   ```
2. Copy `backend/.env.example` to `backend/.env` and fill it in. `ADMIN_EMAIL` and `ADMIN_PASSWORD` become the first admin account.
3. Start the API on port 8080. Flyway creates the tables.
   ```bash
   cd backend
   ./mvnw spring-boot:run
   ```
4. Start the website on http://localhost:3000.
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
5. Optional demo perfumes and delivery prices, and 260 invented orders for the dashboard (use Git Bash, PowerShell has no `<`):
   ```bash
   mysql -u root -p --default-character-set=utf8mb4 mystore < backend/dev-data/demo-data.sql
   mysql -u root -p --default-character-set=utf8mb4 mystore < backend/dev-data/demo-orders.sql
   ```

Without SMTP settings, emails are printed in the backend log. Open the verification link from there. Without Cloudinary, photos are saved in `backend/uploads`.

## Run it with Docker
You need Docker only. MySQL, the API and the website each run in their own container.

1. Copy `.env.example` to `.env` and fill it in.
2. Start everything, then open http://localhost:3000:
   ```bash
   docker compose up --build
   ```

The database and uploaded photos are kept in Docker volumes. `docker compose down -v` deletes them.

## Tests
```bash
cd backend
./mvnw test
```
Most tests send HTTP requests to the whole app with a real MySQL database, `mystore_test`. It is created automatically if the MySQL user is allowed to.
