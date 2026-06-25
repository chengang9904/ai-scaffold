# AI Scaffold

Day 0 monorepo scaffold for a Spring Boot backend and Vite React frontend.

## Prerequisites

- JDK 21
- Maven 3.9+
- Node.js 20+
- Docker Desktop or Docker Engine with Compose

## Local Start

```bash
cp .env.example .env
docker compose up -d postgres redis rocketmq-namesrv rocketmq-broker

cd backend
./mvnw spring-boot:run

cd ../frontend
npm install
npm run dev
```

Backend: http://localhost:8080  
Frontend: http://localhost:5173
