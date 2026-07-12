# 世界杯赛事信息与互动预测平台 — 设计规格文档

**日期：** 2026-07-12  
**主题：** 世界杯赛事信息与互动预测平台  
**状态：** 已通过设计评审（待用户确认）

---

## 1. 项目概述

一个全栈 Web 平台，用于浏览世界杯赛事数据（2014–2026）、进行比分预测、收藏球队和评论互动。平台覆盖完整的用户体验：浏览 → 预测 → 讨论。

### 核心要求（来自作业文档）

- **前端：** Next.js + React + TailwindCSS，App Router，TSX，展示页使用 SSR/流式渲染，交互区使用 Client Component，通过 BFF 模式消费 `/api/*` 与 OpenAPI
- **后端：** Midway.js + TypeORM，Controller/Service/Entity/Middleware 分层，RESTful API + OpenAPI，关系型数据库持久化与迁移
- **并发一致性（必做）：** 同一用户对同一场比赛只能保留一条有效比分预测；并发提交不得产生重复记录；开赛后禁止修改
- **Agent 接入：** MCP 服务器，将 Web 服务能力接入 WorkBuddy（腾讯 AI 助手）
- **四态覆盖：** 所有核心交互流程须覆盖加载、空结果、错误与成功四态
- **数据准确性：** 赛事数据必须来源精准，不可捏造；已结束的赛事确保数据正确，未结束的赛事不编造数据

---

## 2. 系统架构

### 2.1 三组件 Monorepo 结构

```
web开发大作业/
├── frontend/              # Next.js 15（App Router, TSX, TailwindCSS）
│   ├── app/
│   │   ├── (display)/     # SSR 展示页：首页、赛程、积分榜、淘汰赛图
│   │   ├── (interactive)/ # Client 交互页：用户中心、登录、注册
│   │   ├── api/           # BFF 路由，代理后端接口
│   │   └── matches/[id]/  # 混合渲染：SSR 骨架 + Client 交互组件
│   ├── lib/               # API 客户端，OpenAPI 类型生成
│   ├── components/        # 可复用 UI 组件
│   └── __tests__/         # 组件测试
├── backend/               # Midway.js（Controller/Service/Entity/Middleware）
│   ├── src/
│   │   ├── controller/    # REST 接口
│   │   ├── service/       # 业务逻辑
│   │   ├── entity/        # TypeORM 实体
│   │   ├── middleware/    # 认证（JWT）、错误处理
│   │   └── migration/     # 数据库迁移
│   ├── test/              # 服务测试 + 契约测试 + 并发测试
│   └── data/              # 种子数据（经过验证的世界杯数据）
├── mcp-server/            # MCP 服务器，接入 WorkBuddy
├── docs/                  # 规格文档、OpenAPI schema
└── README.md
```

### 2.2 数据流

```
用户浏览器
    ↓ fetch /api/*
Next.js 前端（端口 3000）
    ├── SSR 页面 → 服务端通过 BFF 路由获取数据
    ├── Client 组件 → 通过 BFF 路由获取数据
    └── BFF 路由（app/api/*）→ 代理到后端
                ↓ HTTP
Midway.js 后端（端口 3001）
    ├── Controller → Service → Entity
    └── SQLite 数据库（文件型）
                ↓ HTTP
MCP 服务器（端口 3002）
    └── 向 WorkBuddy 暴露工具
```

### 2.3 技术栈

| 组件 | 技术 |
|------|------|
| 前端 | Next.js 15, React 19, TailwindCSS 4, TypeScript, App Router |
| 后端 | Midway.js, TypeORM, SQLite（better-sqlite3）, JWT |
| MCP 服务器 | @modelcontextprotocol/sdk, Node.js |
| 测试 | Vitest（后端）, React Testing Library（前端） |
| API 契约 | OpenAPI 3.0，由后端自动生成 |

---

## 3. 数据模型

### 3.1 实体定义

#### Tournament（赛事）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | integer (PK) | 自增主键 |
| name | string | 如 "2022 FIFA World Cup Qatar" |
| year | integer | 2014, 2018, 2022, 2026 |
| hostCountry | string | 如 "Qatar" |
| startDate | date | 赛事开始日期 |
| endDate | date | 赛事结束日期 |
| status | enum | upcoming / ongoing / completed |

#### Team（球队）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | integer (PK) | 自增主键 |
| name | string | 如 "Argentina" |
| code | string | 三字母代码，如 "ARG" |
| flagUrl | string | 国旗图片 URL |

#### TournamentTeam（赛事-球队关联）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | integer (PK) | 自增主键 |
| tournamentId | integer (FK) | → Tournament |
| teamId | integer (FK) | → Team |
| groupName | string | 如 "A", "B", ... "L"（2026年有12个小组） |

#### Match（比赛）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | integer (PK) | 自增主键 |
| tournamentId | integer (FK) | → Tournament |
| stage | enum | group / round32 / round16 / quarterfinal / semifinal / thirdPlace / final（round32 仅用于2026年48队赛制） |
| groupName | string (nullable) | 仅小组赛阶段使用 |
| homeTeamId | integer (FK) | → Team |
| awayTeamId | integer (FK) | → Team |
| matchDate | datetime | 开赛时间 |
| venue | string | 比赛场馆 |
| status | enum | scheduled / ongoing / completed |
| homeScore | integer (nullable) | 比赛结束前为 null |
| awayScore | integer (nullable) | 比赛结束前为 null |

#### User（用户）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | integer (PK) | 自增主键 |
| username | string | 唯一 |
| email | string | 唯一 |
| passwordHash | string | bcrypt 哈希 |
| role | enum | user / admin |
| createdAt | datetime | |

#### Prediction（比分预测 — 并发关键实体）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | integer (PK) | 自增主键 |
| userId | integer (FK) | → User |
| matchId | integer (FK) | → Match |
| homeScore | integer | 预测主队比分 |
| awayScore | integer | 预测客队比分 |
| createdAt | datetime | |
| updatedAt | datetime | |

**约束：**
- `UNIQUE(userId, matchId)` — 每个用户每场比赛只能有一条预测
- 检查：插入/更新时 match.status 必须为 'scheduled'

#### Favorite（用户收藏）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | integer (PK) | 自增主键 |
| userId | integer (FK) | → User |
| teamId | integer (FK) | → Team |
| createdAt | datetime | |

**约束：**
- `UNIQUE(userId, teamId)` — 不可重复收藏

#### Comment（评论）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | integer (PK) | 自增主键 |
| userId | integer (FK) | → User |
| matchId | integer (FK) | → Match |
| content | text | 评论内容 |
| parentId | integer (nullable, FK) | → Comment（用于嵌套回复） |
| createdAt | datetime | |

### 3.2 积分榜计算

小组积分榜从已完成的小组赛比赛动态计算，无需单独的积分榜实体。计算逻辑：

1. 给定赛事 + 小组，获取该组所有球队
2. 对每支球队，获取其参与的所有已完成小组赛比赛
3. 计算：已赛、胜、平、负、进球、失球、净胜球、积分
4. 排序规则：积分降序 → 净胜球降序 → 进球数降序

---

## 4. API 设计

### 4.1 RESTful 接口（后端，端口 3001）

所有接口前缀为 `/api/v1`。OpenAPI 3.0 规格自动生成。

#### 认证接口
| 方法 | 路径 | 鉴权 | 说明 |
|------|------|------|------|
| POST | `/auth/register` | 无 | 注册：{username, email, password} → {token, user} |
| POST | `/auth/login` | 无 | 登录：{email, password} → {token, user} |
| GET | `/auth/me` | JWT | 获取当前用户信息 |

#### 赛事与球队接口
| 方法 | 路径 | 鉴权 | 说明 |
|------|------|------|------|
| GET | `/tournaments` | 无 | 获取所有赛事列表 |
| GET | `/tournaments/:id` | 无 | 获取赛事详情 |
| GET | `/tournaments/:id/teams` | 无 | 获取赛事中的球队（含分组信息） |
| GET | `/teams/:id` | 无 | 获取球队详情 |

#### 比赛与积分榜接口
| 方法 | 路径 | 鉴权 | 说明 |
|------|------|------|------|
| GET | `/tournaments/:id/matches` | 无 | 获取比赛列表（支持按阶段、小组筛选） |
| GET | `/matches/:id` | 无 | 获取比赛详情（含球队、比分） |
| GET | `/tournaments/:id/standings` | 无 | 获取小组积分榜（支持按小组筛选） |
| GET | `/tournaments/:id/bracket` | 无 | 获取淘汰赛对阵图 |

#### 预测接口（并发关键）
| 方法 | 路径 | 鉴权 | 说明 |
|------|------|------|------|
| POST | `/matches/:id/predictions` | JWT | 创建或更新预测 |
| GET | `/matches/:id/predictions` | JWT | 获取用户对该比赛的预测 |
| GET | `/predictions` | JWT | 获取用户的预测列表（支持按赛事筛选） |
| DELETE | `/matches/:id/predictions` | JWT | 删除预测（仅开赛前） |

#### 收藏接口
| 方法 | 路径 | 鉴权 | 说明 |
|------|------|------|------|
| POST | `/teams/:id/favorite` | JWT | 收藏球队 |
| DELETE | `/teams/:id/favorite` | JWT | 取消收藏 |
| GET | `/favorites` | JWT | 获取用户收藏列表 |

#### 评论接口
| 方法 | 路径 | 鉴权 | 说明 |
|------|------|------|------|
| GET | `/matches/:id/comments` | 无 | 获取比赛评论（含回复） |
| POST | `/matches/:id/comments` | JWT | 发表评论：{content, parentId?} |
| DELETE | `/comments/:id` | JWT | 删除自己的评论 |

#### 管理员接口（比赛结果录入）
| 方法 | 路径 | 鉴权 | 说明 |
|------|------|------|------|
| PATCH | `/matches/:id/result` | 管理员 JWT | 录入/更新比赛结果：{homeScore, awayScore} |

### 4.2 错误响应格式

```json
{
  "code": "PREDICTION_LOCKED",
  "message": "比赛已开始，预测已锁定",
  "details": { "matchId": 42, "status": "ongoing" }
}
```

常见错误码：
- `VALIDATION_ERROR` — 输入校验失败
- `UNAUTHORIZED` — 未提供/无效的 JWT
- `FORBIDDEN` — 权限不足
- `NOT_FOUND` — 资源不存在
- `PREDICTION_LOCKED` — 比赛已开始，预测已锁定
- `DUPLICATE_PREDICTION` — 并发竞争被唯一约束捕获

---

## 5. 并发一致性策略（必做：并发与一致性）

### 5.1 场景描述

用户对同一场比赛并发提交多次预测请求（如双击、网络重试、竞争条件）。系统必须：
1. 每个用户每场比赛只保留一条有效预测
2. 不产生重复记录
3. 开赛后拒绝修改

### 5.2 三层防护

**第一层：数据库唯一约束**
```sql
CREATE UNIQUE INDEX idx_prediction_user_match ON prediction(user_id, match_id);
```
即使两个并发事务通过了服务层检查，数据库也会拒绝重复插入。服务层捕获约束冲突错误并转为 upsert 操作。

**第二层：事务 + 行级锁检查**
```typescript
// PredictionService.createOrUpdate()
await this.entityManager.transaction(async (manager) => {
  // 锁定比赛行，防止事务期间状态变更
  const match = await manager
    .createQueryBuilder(Match, 'm')
    .setLock('pessimistic_write')
    .where('m.id = :matchId', { matchId })
    .getOne();

  if (match.status !== 'scheduled') {
    throw new BizError('PREDICTION_LOCKED', '比赛已开始，预测已锁定');
  }

  // upsert：存在则更新，不存在则插入
  await manager
    .createQueryBuilder()
    .insert()
    .into(Prediction)
    .values({ userId, matchId, homeScore, awayScore })
    .orUpdate(['home_score', 'away_score', 'updated_at'], ['user_id', 'match_id'])
    .execute();
});
```

**第三层：条件更新**
`orUpdate` 仅在比赛仍为 scheduled 状态时成功。开赛后，事务中的比赛状态检查会拒绝操作。

### 5.3 并发测试

```typescript
// test/concurrency.test.ts
it('并发请求不应产生重复预测记录', async () => {
  const user = await createTestUser();
  const match = await createTestScheduledMatch();
  const token = generateToken(user);

  // 发起 10 个并发预测请求
  const requests = Array(10).fill(0).map(() =>
    request(app.callback())
      .post(`/api/v1/matches/${match.id}/predictions`)
      .set('Authorization', `Bearer ${token}`)
      .send({ homeScore: 2, awayScore: 1 })
  );

  const results = await Promise.allSettled(requests);

  // 至少一个应成功
  const successes = results.filter(r => r.status === 'fulfilled' && r.value.status === 200);
  expect(successes.length).toBeGreaterThanOrEqual(1);

  // 数据库中应恰好存在一条预测记录
  const predictions = await predictionRepo.find({ where: { userId: user.id, matchId: match.id } });
  expect(predictions.length).toBe(1);
  expect(predictions[0].homeScore).toBe(2);
  expect(predictions[0].awayScore).toBe(1);
});
```

---

## 6. 前端设计

### 6.1 页面结构（Next.js App Router）

| 路由 | 渲染模式 | 说明 |
|------|----------|------|
| `/` | SSR | 首页：赛事卡片（2014/2018/2022/2026）、精选比赛 |
| `/tournaments/[id]` | SSR | 赛事概览，含导航标签 |
| `/tournaments/[id]/schedule` | SSR | 比赛列表，按阶段/小组筛选 |
| `/tournaments/[id]/standings` | SSR | 小组积分榜 |
| `/tournaments/[id]/bracket` | SSR | 淘汰赛对阵图可视化 |
| `/matches/[id]` | SSR + Client | 比赛详情 + 预测表单 + 评论 |
| `/teams/[id]` | SSR + Client | 球队信息 + 收藏按钮 |
| `/dashboard` | Client | 用户预测、收藏、预测准确率统计 |
| `/login` | Client | 登录表单 |
| `/register` | Client | 注册表单 |

### 6.2 BFF 模式

前端 API 路由位于 `app/api/`，代理到后端：
- `app/api/tournaments/route.ts` → GET `/api/v1/tournaments`
- `app/api/tournaments/[id]/route.ts` → GET `/api/v1/tournaments/:id`
- `app/api/matches/[id]/route.ts` → GET `/api/v1/matches/:id`
- `app/api/matches/[id]/predictions/route.ts` → POST/GET/DELETE 预测
- `app/api/matches/[id]/comments/route.ts` → GET/POST 评论
- 等等

Client 组件和 SSR 页面仅从 BFF 路由获取数据。后端 URL 通过环境变量 `BACKEND_URL` 配置。

### 6.3 四态 UI 组件

每个交互组件实现加载、空结果、错误、成功四种状态：

| 组件 | 加载态 | 空结果态 | 错误态 | 成功态 |
|------|--------|----------|--------|--------|
| PredictionForm | 加载中 | "暂无预测"表单 | 错误信息 + 重试 | "预测已保存" + 编辑 |
| CommentList | 骨架屏 | "暂无评论" | 错误 + 重试 | 评论列表 |
| StandingsTable | 骨架行 | "暂无已完赛比赛" | 错误 + 重试 | 积分表 |
| MatchList | 骨架卡片 | "未找到比赛" | 错误 + 重试 | 比赛卡片 |
| FavoriteButton | 禁用 | "☆ 收藏" | 错误提示 | "★ 已收藏" |
| TournamentCard | 骨架屏 | — | 错误 | 赛事信息 |

### 6.4 OpenAPI 类型生成

后端生成 `openapi.json`。前端使用 `openapi-typescript` 生成 TypeScript 类型：
```bash
npx openapi-typescript http://localhost:3001/openapi.json -o lib/api-types.ts
```

确保契约对齐，不耦合数据库结构。

---

## 7. MCP 服务器设计

### 7.1 概述

独立的 MCP（Model Context Protocol）服务器，向 WorkBuddy（腾讯 AI 助手）暴露世界杯平台能力。服务器通过 HTTP 与后端 API 通信。

### 7.2 MCP 工具

| 工具名称 | 参数 | 调用后端 API | 说明 |
|----------|------|-------------|------|
| `list_tournaments` | 无 | GET `/api/v1/tournaments` | 列出所有世界杯赛事 |
| `get_schedule` | tournamentId, stage? | GET `/api/v1/tournaments/:id/matches` | 获取赛程 |
| `get_standings` | tournamentId, group? | GET `/api/v1/tournaments/:id/standings` | 获取小组积分榜 |
| `get_bracket` | tournamentId | GET `/api/v1/tournaments/:id/bracket` | 获取淘汰赛对阵图 |
| `get_match_detail` | matchId | GET `/api/v1/matches/:id` | 获取比赛详情 |
| `make_prediction` | matchId, homeScore, awayScore, authToken | POST `/api/v1/matches/:id/predictions` | 提交预测 |
| `get_predictions` | authToken, tournamentId? | GET `/api/v1/predictions` | 获取用户预测列表 |

### 7.3 WorkBuddy 配置

MCP 服务器使用 stdio 传输。WorkBuddy 配置指向服务器进程：
```json
{
  "mcpServers": {
    "worldcup": {
      "command": "node",
      "args": ["mcp-server/dist/index.js"],
      "env": {
        "BACKEND_URL": "http://localhost:3001"
      }
    }
  }
}
```

---

## 8. 世界杯数据填充

### 8.1 数据范围

| 赛事 | 年份 | 球队数 | 比赛数 | 数据状态 |
|------|------|--------|--------|----------|
| 巴西世界杯 | 2014 | 32 | 64 | 完整（所有结果） |
| 俄罗斯世界杯 | 2018 | 32 | 64 | 完整（所有结果） |
| 卡塔尔世界杯 | 2022 | 32 | 64 | 完整（所有结果） |
| 北美世界杯 | 2026 | 48 | 104 | 部分（仅已完赛比赛；未赛比赛为 scheduled，比分为 null） |

### 8.2 数据验证

已结束赛事（2014、2018、2022）的种子数据将对照公开记录（维基百科、FIFA 档案）进行验证。关键数据点包括：
- 球队名称和代码
- 分组信息
- 比赛日期、场馆和比分
- 最终排名

对于 2026 年（进行中），仅包含截至填充日期已完赛的比赛及其比分。未赛比赛状态为 `scheduled`，比分为 null。不编造任何数据。

### 8.3 种子脚本

基于迁移的种子脚本（`backend/src/migration/seed.ts`）在首次运行时填充数据库。脚本幂等——多次运行产生相同状态。

---

## 9. 测试策略

### 9.1 后端测试

| 测试类型 | 范围 | 框架 |
|----------|------|------|
| 服务单元测试 | 积分榜计算、预测逻辑、认证 | Vitest |
| 契约测试 | HTTP 请求/响应结构 vs OpenAPI | Vitest + supertest |
| 并发测试 | 并发预测请求 → 单条记录 | Vitest + supertest |
| 迁移测试 | Schema 正确性 | Vitest |

### 9.2 前端测试

| 测试类型 | 范围 | 框架 |
|----------|------|------|
| 组件测试 | 关键组件四态覆盖 | React Testing Library + Vitest |
| BFF 路由测试 | 代理路由正确转发 | Vitest |

### 9.3 测试命令

```bash
# 后端
cd backend && npm run test

# 前端
cd frontend && npm run test
```

---

## 10. 安全设计

- 密码使用 bcrypt 哈希（绝不存储明文）
- JWT 令牌带过期时间用于认证
- 不硬编码密钥——所有密钥通过环境变量配置
- 管理员接口通过角色中间件保护
- 所有接口输入校验（class-validator）
- 通过 TypeORM 参数化查询防止 SQL 注入
- 通过 React 内置转义 + Content-Security-Policy 头防止 XSS

---

## 11. 部署方案

### 11.1 开发环境

```bash
# 后端
cd backend && npm run dev    # Midway.js，端口 3001

# 前端
cd frontend && npm run dev  # Next.js，端口 3000

# MCP 服务器
cd mcp-server && npm run dev  # stdio 模式
```

### 11.2 生产构建

```bash
# 后端
cd backend && npm run build && npm start

# 前端
cd frontend && npm run build && npm start

# MCP 服务器
cd mcp-server && npm run build
```

### 11.3 环境变量

**后端：**
- `PORT` — 服务端口（默认：3001）
- `DB_PATH` — SQLite 文件路径（默认：`./data/worldcup.db`）
- `JWT_SECRET` — JWT 签名密钥
- `JWT_EXPIRES_IN` — 令牌过期时间（默认：7d）
- `ADMIN_USERNAME` / `ADMIN_PASSWORD` — 初始管理员账号

**前端：**
- `BACKEND_URL` — 后端 API URL（默认：`http://localhost:3001`）

**MCP 服务器：**
- `BACKEND_URL` — 后端 API URL（默认：`http://localhost:3001`）
