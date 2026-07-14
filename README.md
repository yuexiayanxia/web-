# 世界杯赛事信息与互动预测平台

面向足球赛事的信息服务平台，兼顾赛事数据展示与用户互动，形成从浏览、预测到赛后讨论的完整体验。

## 项目结构

```
├── frontend/          # Next.js 16 前端 (端口 3000)
│   ├── app/           # App Router 页面 + BFF 路由
│   ├── components/    # PredictionForm, CommentList, FavoriteButton
│   ├── lib/           # api-client (BFF→Backend), bff.ts
│   └── test/          # 组件测试 (vitest + RTL)
├── backend/           # Midway.js 后端 (端口 3001)
│   ├── src/
│   │   ├── controller/  # 7 个 REST 控制器
│   │   ├── service/     # 8 个业务服务
│   │   ├── entity/      # 8 个 TypeORM 实体
│   │   ├── middleware/  # Auth, Admin, RequestLog
│   │   ├── migration/   # 种子数据 (2014/2018/2022/2026)
│   │   └── config/      # 配置
│   └── test/          # 65 个自动化测试
├── mcp-server/        # MCP 服务器 (7 个工具, stdio)
├── contracts/         # OpenAPI 3.0.3 契约
├── docs/              # 设计 Spec 与实现计划
├── docker-compose.yml # 一键部署
└── .env.example       # 环境变量模板
```

## 快速启动

### Docker 部署（推荐）

```bash
# 一条命令构建并启动全部服务
docker compose up -d --build

# 访问
# 前端: http://localhost:3000
# 后端: http://localhost:3001
# Swagger: http://localhost:3001/swagger-ui
```

### 本地开发

```bash
# 终端 1 — 后端
cd backend && npm install && npm run dev    # :3001

# 终端 2 — 前端
cd frontend && npm install && npm run dev  # :3000

# 浏览器打开 http://localhost:3000
```

### 验证

```bash
# 后端测试 + 类型检查 + 构建
cd backend && npm run check   # 65/65 测试通过

# 前端 Lint + Format + 类型检查 + 测试 + 构建
cd frontend && npm run check  # 9/9 测试通过, 0 errors
```

## 功能列表

| 功能 | 前端 | 后端 | 状态 |
|------|------|------|------|
| 赛事浏览 | 首页 + 赛事详情页 (SSR) | TournamentService | ✅ |
| 赛程浏览 | 赛程页 (按阶段/小组筛选) | MatchService | ✅ |
| 球队信息 | 球队详情 + 参赛记录 | TeamService | ✅ |
| 积分榜 | 动态计算胜平负/净胜球/积分 | StandingsService | ✅ |
| 淘汰赛对阵图 | **树状图**（CSS flexbox 连线） | BracketService (bracketPosition 排序) | ✅ |
| 比分预测 | PredictionForm (四态) | PredictionService (事务+UNIQUE) | ✅ |
| 比赛结果录入 | — | AdminController (管理员) | ✅ |
| 收藏比赛 | FavoriteButton (比赛详情页) | FavoriteController | ✅ |
| 评论互动 | CommentList (嵌套回复树) | CommentService (所有权校验) | ✅ |
| 并发防护 | — | UNIQUE 约束 + 事务 + 并发测试 | ✅ |

## 数据来源

| 赛事 | 球队 | 比赛 | 状态 |
|------|------|------|------|
| 2014 巴西世界杯 | 32 | 64 (含全部比分) | completed |
| 2018 俄罗斯世界杯 | 32 | 64 (含全部比分) | completed |
| 2022 卡塔尔世界杯 | 32 | 64 (含全部比分) | completed |
| 2026 北美世界杯 | **48** | **104** (小组赛-QF有比分, SF-Final可预测) | ongoing |

## 技术栈

| 层 | 技术 |
|----|------|
| 前端 | Next.js 16 (App Router) + React 19 + TailwindCSS 4 + TypeScript |
| 后端 | Midway.js 3 + TypeORM + SQLite (sql.js) + JWT + bcryptjs |
| 契约 | OpenAPI 3.0.3 (contracts/openapi.yaml — 唯一事实来源) |
| Agent | @modelcontextprotocol/sdk (7 个 MCP 工具) |
| 测试 | Vitest + Supertest + React Testing Library |
| 部署 | Docker + docker-compose |

## 架构

```
浏览器 → Next.js (SSR/Client) → BFF (/api/*) → Midway.js REST API → SQLite
                                                      ↕
                                              MCP Server (stdio) → WorkBuddy
```

- **展示页**：Server Component，SSR 直出
- **交互区**：Client Component，四态覆盖（loading/empty/error/success）
- **BFF 代理**：前端只调 `/api/*`，不直连后端
- **认证**：JWT Bearer Token + AuthMiddleware + AdminMiddleware

## 数据库模型

8 个实体，TypeORM synchronize 自动建表：

| 实体 | 表 | 核心字段 |
|------|-----|---------|
| Tournament | tournament | name, year, hostCountry, status |
| Team | team | name, code, flagUrl |
| TournamentTeam | tournament_team | tournamentId→Tournament, teamId→Team, groupName |
| Match | match | tournamentId, stage, groupName, homeTeamId, awayTeamId, status, scores, **bracketPosition** |
| User | user | username (UNIQUE), email (UNIQUE), passwordHash, role |
| Prediction | prediction | userId, matchId (**UNIQUE** 复合约束), homeScore, awayScore |
| Comment | comment | userId, matchId, content, parentId (嵌套回复) |
| Favorite | favorite | userId, matchId (**UNIQUE** 复合约束) |

## 错误码与 HTTP 状态

| 错误码 | HTTP | 说明 |
|--------|------|------|
| VALIDATION_ERROR | 400 | 输入验证失败 |
| UNAUTHORIZED | 401 | 未认证 |
| FORBIDDEN | 403 | 无权限 |
| NOT_FOUND | 404 | 资源不存在 |
| PREDICTION_LOCKED | 400 | 比赛已开赛，禁止预测 |
| DUPLICATE_PREDICTION | 409 | 并发重复预测 |
| INTERNAL_ERROR | 500 | 服务器内部错误 |

## MCP 工具列表

| 工具 | 参数 | 说明 |
|------|------|------|
| list_tournaments | — | 列出所有世界杯赛事 |
| get_schedule | tournamentId, stage? | 获取赛程 |
| get_standings | tournamentId, group? | 获取积分榜 |
| get_bracket | tournamentId | 获取淘汰赛对阵 |
| get_match_detail | matchId | 获取比赛详情 |
| make_prediction | matchId, homeScore, awayScore, authToken | 提交预测 |
| get_predictions | authToken, tournamentId? | 获取用户预测 |

## 管理员账户

- 用户名：`admin`
- 密码：`admin123456`

## 并发一致性（必做项）

比分预测三层防护：
1. **数据库层**：`prediction` 表 `UNIQUE(user_id, match_id)` 复合索引
2. **服务层**：`EntityManager.transaction()` 事务包裹检查-插入
3. **业务层**：`match.status !== 'scheduled'` 开赛后禁止修改

并发测试：`backend/test/concurrency.spec.ts` (AC-CONC-01~04) — 10 并发收藏、10 并发预测、5 并发注册、5 并发评论，全部通过。

## 验收标准追踪

详见 [ACCEPTANCE_CRITERIA.md](./ACCEPTANCE_CRITERIA.md) — 65 条 AC 覆盖 12 个功能模块，每条均有自动化测试。

## WorkBuddy 配置

```json
{
  "mcpServers": {
    "worldcup": {
      "command": "node",
      "args": ["mcp-server/dist/index.js"],
      "env": { "BACKEND_URL": "http://localhost:3001" }
    }
  }
}
```

## 问题处理报告

### 预测服务 DI 失败
- **发现**：PredictionService 中使用 `@Inject() dataSource: DataSource`，在请求上下文中无法解析
- **定位**：MidwayJS 的 `DataSource` 是单例，不能注入到请求作用域的服务
- **解决**：改用 `Repository.manager.transaction()` 替代 `DataSource.transaction()`
- **验证**：所有 prediction 相关 API Contract 测试通过

### SQL.js 不支持行级锁
- **发现**：`setLock('pessimistic_write')` 在 SQL.js 驱动中不被支持，导致 500 错误
- **定位**：SQL.js 是纯 JavaScript 实现的 SQLite，不支持 `SELECT ... FOR UPDATE`
- **解决**：移除悲观锁，依赖数据库 UNIQUE 约束 + 应用层事务保证并发安全
- **验证**：并发测试 AC-CONC-02（10 并发预测无重复记录）通过

### 淘汰赛路由冲突
- **发现**：`GET /matches/:id/predictions` 返回 404，而 `POST` 同路径正常
- **定位**：MidwayJS 路由注册时 `GET /matches/:id` 与 `GET /matches/:id/predictions` 产生匹配冲突
- **解决**：GET 路由参数改名为 `:matchId` 避免冲突；返回 null 时显式设置 `ctx.body = JSON.stringify(null)` 防止 MidwayJS 误判为 404
- **验证**：API Contract 测试 AC-PRED-03（空预测返回 null）通过
