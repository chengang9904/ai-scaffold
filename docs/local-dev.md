# Local Development

## First Start

```sh
cp .env.example .env
docker compose up -d postgres redis rocketmq-namesrv rocketmq-broker
```

RocketMQ local host access is configured with `brokerIP1=127.0.0.1`.

## Backend

```sh
cd backend
./mvnw spring-boot:run
```

Health checks:

- `GET http://localhost:8080/actuator/health`
- `GET http://localhost:8080/api/ping`

Backend verification requires JDK 21 and Docker for Testcontainers.

## Frontend

```sh
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## Verification

```sh
docker compose config
cd backend
./mvnw clean verify
cd ../frontend
npm run lint
npm run typecheck
npm run test
npm run build
npm run format:check
cd ..
make verify
```
