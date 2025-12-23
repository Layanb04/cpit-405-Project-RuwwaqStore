# Ruwwaq Backend (PHP)

This backend provides:
- `GET /api/products.php` (aggregated furniture products)
- `GET /api/products.php?id=...` (single product)
- Auth endpoints (PHP sessions):
  - `POST /api/auth/register.php`
  - `POST /api/auth/login.php`
  - `GET /api/auth/me.php`
  - `POST /api/auth/logout.php`

## Run locally

```bash
php -S localhost:8080 -t .
```

Backend URL:
- `http://localhost:8080/api/products.php`

## Demo user

- Email: `demo@ruwwaq.sa`
- Password: `Password123!`

## CORS (when frontend is on another domain)

Set an env var:
- `FRONTEND_ORIGIN=https://YOUR-FRONTEND-DOMAIN`

The backend includes `Access-Control-Allow-Credentials: true` so session cookies work.

## Deploy on Render (Docker)

Deploy this folder as a **Docker web service**.

Env vars:
- `FRONTEND_ORIGIN` = your React site URL

No build command needed.
