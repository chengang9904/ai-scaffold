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

Backend verification requires JDK 21. Docker-backed Testcontainers tests are tagged as integration tests and run only when explicitly enabled.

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
./mvnw clean verify -Pintegration-tests
cd ../frontend
npm run lint
npm run typecheck
npm run test
npm run build
npm run format:check
cd ..
make verify
```

On Windows with Docker Desktop, prefer the default `./mvnw clean verify` for the day-to-day quality gate. If the integration profile cannot detect Docker through the named pipe, run it in CI or a Linux/WSL environment with access to the Docker socket.
