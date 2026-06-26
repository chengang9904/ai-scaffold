# AI Scaffold

这是一个面向 Day 0 工程底座的前后端分离 monorepo 脚手架。目标不是实现业务功能，而是在第一天就把本地开发、基础设施、后端工程规范、前端工程规范、测试、CI 和基础生产化边界搭起来。

## 技术栈

- 后端：Spring Boot 3.5.x、Maven、JDK 21
- 前端：Vite、React 19、TypeScript、React Router
- 数据库：PostgreSQL 16
- 缓存：Redis 7
- 消息队列：RocketMQ 5.3.x
- 本地基础设施：Docker Compose
- 后端测试：JUnit 5、MockMvc、Testcontainers
- 前端测试：Vitest、React Testing Library
- 质量门：Spotless、ESLint、Prettier、TypeScript strict、GitHub Actions、Dependabot

## Day 0 边界

Day 0 只负责工程底座，不做复杂业务闭环。

已包含：

- Monorepo 目录结构
- 后端分环境配置
- PostgreSQL、Redis、RocketMQ 本地环境
- Flyway 数据库迁移
- 统一 API 响应结构
- Bean Validation 参数校验
- 全局异常处理
- `traceId` / `X-Request-Id` / MDC
- 请求日志 Filter
- Actuator 健康检查
- CORS 白名单
- 请求大小限制
- 基础 API 限流
- 有界线程池
- 前端路由、API client、统一错误模型
- 后端和前端测试框架
- GitHub Actions CI
- Dependabot 依赖更新

暂不包含：

- 登录认证
- JWT 鉴权
- Spring Security 登录体系
- RocketMQ 业务生产者或消费者
- 端到端测试
- 压测
- 生产部署流水线

RocketMQ 在 Day 0 只准备本地服务和后端连接配置，后续业务明确后再添加生产者、消费者、重试和死信处理。

## 目录结构

```text
.
├── backend/
│   ├── pom.xml
│   ├── mvnw
│   ├── mvnw.cmd
│   └── src/
│       ├── main/
│       │   ├── java/com/example/app/
│       │   │   ├── common/
│       │   │   ├── config/
│       │   │   ├── infrastructure/
│       │   │   └── module/
│       │   └── resources/
│       │       ├── application.yml
│       │       ├── application-dev.yml
│       │       ├── application-test.yml
│       │       ├── application-prod.yml
│       │       └── db/migration/
│       └── test/
├── frontend/
│   ├── package.json
│   ├── vite.config.ts
│   ├── eslint.config.js
│   ├── tsconfig.json
│   └── src/
│       ├── api/
│       ├── app/
│       ├── pages/
│       ├── routes/
│       ├── shared/
│       └── test/
├── infra/
│   └── rocketmq/
├── docs/
├── .github/
│   ├── workflows/
│   └── dependabot.yml
├── docker-compose.yml
├── .env.example
├── Makefile
└── README.md
```

## 环境要求

必须安装：

- JDK 21
- Node.js 20+
- Docker Desktop 或 Docker Engine + Compose
- Git

可选安装：

- Maven 3.9+，项目已包含 Maven Wrapper，通常不需要全局 Maven
- GNU Make，用于执行根目录 `Makefile`
- GitHub CLI `gh`，用于 PR 和 CI 检查

检查版本：

```bash
java -version
node -v
npm -v
docker version
docker compose version
```

## 快速启动

### 1. 准备环境变量

```bash
cp .env.example .env
```

Windows PowerShell：

```powershell
Copy-Item .env.example .env
```

`.env.example` 只包含本地默认值，不应写入真实生产密码。

### 2. 启动本地基础设施

```bash
docker compose up -d postgres redis rocketmq-namesrv rocketmq-broker
docker compose ps
```

预期结果：

- `ai-scaffold-postgres` 为 `healthy`
- `ai-scaffold-redis` 为 `healthy`
- `ai-scaffold-rocketmq-namesrv` 为 `Up`
- `ai-scaffold-rocketmq-broker` 为 `Up`

默认端口：

| 服务 | 端口 | 说明 |
| --- | --- | --- |
| PostgreSQL | `5432` | 本地数据库 |
| Redis | `6379` | 本地缓存 |
| RocketMQ NameServer | `9876` | RocketMQ 路由服务 |
| RocketMQ Broker | `10911` | Broker 主端口 |
| RocketMQ Broker VIP | `10909` | Broker VIP 端口 |
| Backend | `8080` | Spring Boot API |
| Frontend | `5173` | Vite dev server |

### 3. 启动后端

```bash
cd backend
./mvnw spring-boot:run
```

Windows PowerShell：

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

后端默认使用 `dev` profile，连接本地 PostgreSQL 和 Redis。

健康检查：

- `GET http://localhost:8080/actuator/health`
- `GET http://localhost:8080/api/ping`

`/api/ping` 返回统一响应结构：

```json
{
  "success": true,
  "code": "OK",
  "message": "success",
  "data": {
    "status": "UP"
  },
  "traceId": "..."
}
```

### 4. 启动前端

```bash
cd frontend
npm install
npm run dev
```

访问：

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:8080`

前端默认 API 地址来自：

```text
VITE_API_BASE_URL=http://localhost:8080
```

如果没有显式配置，前端 API client 也会回退到 `http://localhost:8080`。

## 常用命令

根目录提供 `Makefile`：

```bash
make infra-up
make infra-down
make backend-test
make backend-integration-test
make frontend-test
make frontend-build
make verify
```

等价手动命令：

```bash
docker compose config --quiet

cd backend
./mvnw clean verify
./mvnw clean verify -Pintegration-tests

cd ../frontend
npm run lint
npm run typecheck
npm run test
npm run build
npm run format:check
```

Windows PowerShell 下后端命令使用：

```powershell
.\mvnw.cmd clean verify
.\mvnw.cmd clean verify -Pintegration-tests
```

## 后端说明

### 包结构

```text
com.example.app
├── common/
│   ├── api/
│   ├── error/
│   └── trace/
├── config/
├── infrastructure/
│   ├── logging/
│   └── ratelimit/
└── module/
    └── healthcheck/
```

约定：

- `common`：跨模块通用响应、异常、追踪能力
- `config`：Spring Bean 和外部配置绑定
- `infrastructure`：日志、限流等基础设施适配
- `module`：业务或功能模块

后续业务开发建议按模块继续扩展：

```text
module/order/
├── OrderController.java
├── OrderService.java
├── OrderRepository.java
└── OrderEntity.java
```

### 配置文件

```text
application.yml
application-dev.yml
application-test.yml
application-prod.yml
```

说明：

- `application.yml` 放通用配置
- `application-dev.yml` 放本地开发默认值
- `application-test.yml` 放测试配置
- `application-prod.yml` 只读取环境变量，不写死真实密码

当前使用：

```yaml
spring:
  profiles:
    default: dev
```

这表示本地没有指定 profile 时默认使用 `dev`。生产环境必须显式指定：

```bash
SPRING_PROFILES_ACTIVE=prod
```

### 数据库和迁移

数据库连接由 profile 配置控制。开发环境默认：

```text
jdbc:postgresql://localhost:5432/app
```

迁移脚本目录：

```text
backend/src/main/resources/db/migration/
```

命名规范：

```text
V1__init_schema.sql
V2__create_xxx_table.sql
V3__add_xxx_index.sql
```

不要直接修改已经合并并被执行过的 Flyway 迁移文件。需要变更 schema 时新增版本号。

### API 响应

统一响应结构由 `ApiResponse<T>` 提供：

```json
{
  "success": true,
  "code": "OK",
  "message": "success",
  "data": {},
  "traceId": "..."
}
```

异常由 `GlobalExceptionHandler` 统一处理：

- 参数校验错误返回 `VALIDATION_ERROR`
- 业务异常返回业务错误码
- 未处理异常返回 `INTERNAL_ERROR`
- 500 错误会记录异常堆栈，响应仍保持脱敏

### TraceId

后端支持请求头：

```text
X-Request-Id
```

如果调用方未传入，服务端会自动生成。该值会：

- 写入响应头 `X-Request-Id`
- 写入 API 响应体 `traceId`
- 放入 MDC，便于日志检索

### 请求日志

`RequestLoggingFilter` 会记录：

- HTTP method
- request URI
- status
- duration
- traceId
- userAgent

不要在请求日志中输出密码、token、Authorization header 或大体积请求体。

### 限流

`ApiRateLimitFilter` 挂载到：

```text
/api/**
```

默认策略：

```text
100 requests / second
```

超过限制返回：

```http
429 Too Many Requests
```

响应 code：

```text
RATE_LIMITED
```

Day 0 的限流是基础保护，用来避免高成本接口或外部付费 API 被无边界调用。后续可以按用户、租户、IP、接口维度拆分更细策略。

### 线程池

后端预置有界线程池。不要使用无界线程池，例如：

```java
Executors.newCachedThreadPool()
```

原因：

- 流量高峰会无限创建线程
- 容易触发内存和上下文切换问题
- 下游慢调用会把服务拖垮

### Actuator

开发环境暴露：

```text
health,info,metrics
```

生产环境默认只暴露：

```text
health
```

如果需要生产 metrics，应通过内网、网关或监控系统加访问边界。

### Testcontainers

默认后端验证：

```bash
./mvnw clean verify
```

会运行轻量单元测试和 Web 切片测试，不运行 Docker-backed 集成测试。

集成测试需要显式启用：

```bash
./mvnw clean verify -Pintegration-tests
```

说明：

- CI 在 Ubuntu runner 中运行集成测试
- Windows Docker Desktop named pipe 环境下，Testcontainers 可能存在兼容性问题
- 本地日常开发优先使用默认 `verify`

## 前端说明

### 目录结构

```text
frontend/src
├── api/
├── app/
├── pages/
├── routes/
├── shared/
├── styles/
└── test/
```

约定：

- `api`：HTTP client、API 类型、API 测试
- `app`：应用入口组件和 provider
- `pages`：页面组件
- `routes`：路由定义
- `shared`：跨页面共享类型和工具
- `styles`：全局样式
- `test`：测试初始化

### 脚本

```bash
npm run dev
npm run lint
npm run typecheck
npm run test
npm run build
npm run format
npm run format:check
```

提交前至少执行：

```bash
npm run lint
npm run typecheck
npm run test
npm run build
npm run format:check
```

### API client

统一使用：

```text
frontend/src/api/httpClient.ts
```

它负责：

- 自动添加 `X-Request-Id`
- 解析后端 `ApiResponse<T>`
- 将 HTTP 错误转为 `AppError`
- 透传后端 `traceId`

不要在页面组件里散落 `fetch` 调用。业务 API 应先封装在 `api` 目录，再给页面使用。

### 环境变量

Vite 客户端环境变量必须使用 `VITE_` 前缀：

```text
VITE_API_BASE_URL=http://localhost:8080
```

新增变量时同步更新：

```text
.env.example
frontend/src/vite-env.d.ts
```

## 本地基础设施

启动：

```bash
docker compose up -d postgres redis rocketmq-namesrv rocketmq-broker
```

停止：

```bash
docker compose down
```

清理数据卷：

```bash
docker compose down -v
```

注意：`down -v` 会删除 PostgreSQL 和 Redis 本地数据。

RocketMQ Broker 使用：

```text
./infra/rocketmq/broker.conf
./.tmp/rocketmq/store
```

`.tmp/` 是本地临时目录，不提交到 Git。

## CI

GitHub Actions 位于：

```text
.github/workflows/ci.yml
```

包含三个 job：

| Job | 内容 |
| --- | --- |
| `backend` | JDK 21 + `./mvnw clean verify` |
| `backend-integration` | JDK 21 + `./mvnw clean verify -Pintegration-tests` |
| `frontend` | Node 20 + `npm ci` + lint/typecheck/test/build/format |

Dependabot 位于：

```text
.github/dependabot.yml
```

覆盖：

- Maven
- npm
- GitHub Actions

## 开发规范

### 后端

- Controller 只处理 HTTP 入参和响应，不写业务编排
- Service 放业务编排和事务边界
- Repository 负责数据访问
- 所有 schema 变更走 Flyway
- 所有 API 返回 `ApiResponse<T>`
- 所有入参使用 Bean Validation
- 所有未预期异常由全局异常处理兜底
- 所有请求都有 `traceId`
- 不写死生产密码、token、secret
- 不使用无界线程池
- 高成本接口必须有限流或配额

### 前端

- TypeScript 保持 strict
- 页面组件不直接散落底层 `fetch`
- API 错误统一转为 `AppError`
- 新页面路由放在 `src/routes`
- 新环境变量同步 `.env.example` 和类型声明
- 合并前跑完整前端质量门

## 常见问题

### JDK 17 可以吗？

当前项目目标是 JDK 21。JDK 17 本身可以运行 Spring Boot 3，但本项目 Maven 配置使用 `release 21`，所以本地 JDK 17 会构建失败。要切到 JDK 17，需要同步调整 `pom.xml` 中的 Java 版本和 CI 配置。

### 为什么本地默认不跑 Testcontainers？

默认 `./mvnw clean verify` 不跑 Docker-backed 集成测试，是为了保证本地日常质量门稳定快速。集成测试仍然存在，并通过：

```bash
./mvnw clean verify -Pintegration-tests
```

显式运行。CI 会在 Ubuntu runner 上运行该 profile。

### 为什么生产配置不写真实密码？

真实密码不能进入 Git。生产环境通过环境变量或密钥系统注入：

```text
DATABASE_URL
DATABASE_USERNAME
DATABASE_PASSWORD
REDIS_HOST
REDIS_PORT
```

### 为什么 Day 0 不接登录认证？

当前目标是工程底座，不是完整权限系统。过早接入登录和 JWT 容易把业务身份模型、权限边界和用户体系定死。Day 0 只保留基础安全边界，例如 CORS、请求大小限制、限流、健康检查暴露收敛和配置脱敏。

### 为什么 RocketMQ 只准备环境？

生产者、消费者、重试、死信、消息幂等和消费顺序都依赖业务语义。Day 0 先保证本地 RocketMQ 可启动、后端依赖和配置可扩展，业务明确后再实现消息流。

## 推荐开发流程

1. 从 `main` 拉最新代码
2. 创建功能分支
3. 启动本地基础设施
4. 后端开发时运行 `./mvnw clean verify`
5. 前端开发时运行 `npm run lint && npm run typecheck && npm run test`
6. 涉及数据库时新增 Flyway migration
7. 涉及环境变量时更新 `.env.example`
8. 提交前运行完整质量门
9. 创建 PR，等待 CI 全部通过
10. 合并后删除功能分支

## 相关文档

- `docs/day-0.md`：Day 0 范围和工程标准
- `docs/local-dev.md`：本地开发和验证命令
- `docs/superpowers/plans/2026-06-24-day-0-scaffold.md`：脚手架实施计划记录
