# Campusly Student Management API

Student registration and management dashboard powered by Node.js, Express, and MySQL.

## Run locally

1. Install MySQL and create the schema: `mysql -u root -p < schema.sql`
2. Copy `.env.example` to `.env` and set the database credentials.
3. Install dependencies: `npm.cmd install`
4. Start the server: `npm.cmd start`
5. Open `http://localhost:3000` and verify `GET /api/health`.

## Endpoints

`GET /api/students` (supports `q`, `course`, and `status` filters), `GET /api/students/:id`, `POST /api/students`, `PUT /api/students/:id`, and `DELETE /api/students/:id`.

POST and PUT expect JSON with `name`, `email`, `course`, `year`, `joined` (`YYYY-MM-DD`), and `status` (`Active` or `On leave`).
