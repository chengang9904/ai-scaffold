.PHONY: infra-up infra-down backend-test frontend-test frontend-build verify

infra-up:
	docker compose up -d postgres redis rocketmq-namesrv rocketmq-broker

infra-down:
	docker compose down

backend-test:
	cd backend && ./mvnw clean verify

frontend-test:
	cd frontend && npm run lint && npm run typecheck && npm run test && npm run format:check

frontend-build:
	cd frontend && npm run build

verify: backend-test frontend-test frontend-build
