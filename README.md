# Social API (Node.js + Express + TypeORM)

A modular backend API providing user authentication, friendship management, search capabilities, and full PostgreSQL persistence with TypeORM. Includes integration tests, Swagger docs, Docker support, and CI/CD pipelines.

## Features

- User registration & login (JWT)
- Protected routes via auth middleware
- Friendship system
  - Send request
  - Accept / Decline
  - List incoming/outgoing requests
  - List all accepted friends
- User search (firstName, lastName, age)
- TypeORM migrations
- Integration tests using a real PostgreSQL instance
- Swagger docs (/api/docs)
- ESLint + Prettier
- Docker-ready
- GitHub Actions CI pipeline

## Tech Stack

- Node.js 20+
- Express
- TypeScript
- PostgreSQL
- TypeORM
- Jest
- Zod (validation)
- JWT
- Docker / docker-compose
- Swagger UI

## Project Structure

```
src/
├── app.ts
├── server.ts
├── controllers/
├── routes/
├── services/
├── entities/
├── migrations/
├── middlewares/
├── utils/
├── environment/
├── database/
└── tests/
```

## Environment Variables

Create a `.env` file in the project root:

```
PORT=
NODE_ENV=

CLIENT_BASE_URL=

POSTGRES_TYPE=
POSTGRES_HOST=
POSTGRES_PORT=
POSTGRES_NAME=
POSTGRES_USERNAME=
POSTGRES_PASSWORD=

JWT_ACCESS_SECRET=
JWT_ACCESS_EXPIRES_IN=
```

Important
Integration tests hit a real `PostgreSQL` database, so `.env.test` must be created before running tests.
Tests automatically create and tear down all tables using migrations.

## Installation

```
npm install
```

## Running the App

Development:

```
npm run dev
```

Build:

```
npm run build
```

Production:

```
npm start
```

## Database & Migrations

Run migrations:

```
npm run migration:run
```

Show migrations:

```
npm run migration:show
```

Revert last migration:

```
npm run migration:revert
```

## Swagger Documentation

- UI: `/api/docs`
- OpenAPI JSON: `/api/openapi.json`

## Testing

This project uses real PostgreSQL integration tests. Tests require a separate `.env.test` file and must be executed using `DOTENV_CONFIG_PATH`.

1. Create `.env.test`

Fill with test DB credentials.

2. Run integration tests

```
DOTENV_CONFIG_PATH=.env.test npm run test:integration
```

The test runner will:

- initialize a clean database
- apply all migrations
- run all integration tests
- clean up afterward

## Docker

Build image:

```
docker build -t social-api .
```

Run with docker-compose:

```
docker-compose up --build
```

## CI/CD (GitHub Actions)

Workflows located at:

```
.github/workflows/ci.yml
```

Pipeline includes:

- Install dependencies
- ESLint + Prettier checks
- Run unit & integration tests
- Build Docker image
