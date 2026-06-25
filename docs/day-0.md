# Day 0 Scaffold

## Scope

Day 0 establishes the shared development baseline:

- Local infrastructure with Postgres, Redis, and RocketMQ Compose services.
- Backend and frontend project structure.
- CI and standard verification commands.
- Flyway database migrations.
- Request tracing with `X-Request-Id`.
- Global API error responses.
- CORS configuration.
- Bounded async execution.
- Basic rate limiting.

RocketMQ is included for local Compose environment and configuration only. Day 0 does not add business producers or consumers.

## Not Included

- Login.
- JWT authentication.
- Business RocketMQ producers or consumers.
- End-to-end tests.
- Load tests.
- Production deployment automation.

## Backend Standards

- Keep shared Spring configuration in `application.yml`; use profile files for environment-specific overrides.
- Manage schema changes with Flyway migrations.
- Keep controllers thin. Controllers should translate HTTP requests and responses, not contain business orchestration.
- Put orchestration and transaction boundaries in services.
- Put database access in repositories.
- Return API payloads through `ApiResponse<T>`.
- Accept and propagate `X-Request-Id` for request tracing.
- Never log passwords, tokens, `Authorization` headers, or large request/response bodies.
- Use bounded thread pools for async work.

The project targets JDK 21. A local JDK 17 installation will fail Maven builds configured with release 21.

## Frontend Standards

- TypeScript runs in strict mode.
- Client-side environment variables must use the `VITE_` prefix.
- Use the shared API client for backend calls.
- Define routes under `src/routes`.
- Before merging frontend changes, run:
  - `npm run lint`
  - `npm run typecheck`
  - `npm run test`
  - `npm run build`
  - `npm run format:check`
