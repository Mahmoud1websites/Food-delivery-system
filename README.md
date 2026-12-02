# Food Delivery REST API

Express.js + TypeScript REST API with JWT (HttpOnly cookie) authentication on top of the Food Delivery PostgreSQL (Supabase) database.

## Technologies
Node.js, Express 4, TypeScript, PostgreSQL (`pg`), JWT, bcryptjs, Zod, Postman.

## Setup
```bash
npm install
cp .env.example .env     # fill in DATABASE_URL and JWT_SECRET
npm run dev              # http://localhost:3000/api/health
npm run build && npm start
```

## Database setup
1. Create the tables from the ERD/SQL files of the Database Design project.
2. Run `sql/auth_migration.sql` (adds `password_hash`, `role`, unique email).

## Authentication
- `POST /api/auth/register` – hashes password (bcrypt), unique email, role is always `customer`.
- `POST /api/auth/login` – verifies credentials, sets a JWT in an HttpOnly cookie (expires per `JWT_EXPIRES_IN_SECONDS`).
- `POST /api/auth/logout` – clears the cookie.
- `GET /api/auth/me` – current user (password never returned).
- `authenticate` middleware verifies the cookie; `authorize(...roles)` enforces RBAC.

## API endpoints
Every entity: `POST /api/<entity>`, `GET /api/<entity>?page=1&limit=10&search=&sortBy=&order=`, `GET|PUT|DELETE /api/<entity>/:id`.

| Entity | Status |
|---|---|
| categories | done |
| (add the rest) | |

## Structure
```
src/
  config/        env + db pool
  middlewares/   auth, validate, errorHandler, notFound
  modules/       auth, crud (generic factory), one folder per entity
  routes/        route registry
  utils/         AppError, jwt, pagination, asyncHandler
sql/             auth_migration.sql
```
