# 世界杯赛事信息与互动预测平台 — 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个全栈世界杯赛事信息与互动预测平台，包含后端 API、前端界面和 MCP 服务器

**Architecture:** 三组件 Monorepo — backend/（Midway.js + TypeORM + SQLite）、frontend/（Next.js + React + TailwindCSS）、mcp-server/（MCP 工具服务器）。前端通过 BFF 路由消费后端 API，MCP 服务器包装后端能力接入 WorkBuddy。

**Tech Stack:** Midway.js, TypeORM, SQLite (better-sqlite3), JWT, Next.js 15, React 19, TailwindCSS 4, TypeScript, Vitest, React Testing Library, @modelcontextprotocol/sdk

## 全局约束

- Node.js >= 18（当前环境 v24.18.0）
- 所有代码使用 TypeScript
- 不硬编码密钥，所有密钥通过环境变量配置
- 前端不直接访问数据库，仅通过 /api/* 和 OpenAPI
- 赛事数据必须准确，不捏造；已结束赛事确保数据正确，未结束赛事不编造数据
- 核心交互流程覆盖加载、空结果、错误、成功四态
- 并发场景：同一用户同一比赛仅一条有效预测，并发提交不产生重复，开赛后禁止修改

---

## 阶段一：后端基础（项目初始化 + 实体 + 迁移 + 种子数据）

### Task 1: 初始化 Midway.js 后端项目

**Files:**
- Create: `backend/package.json`
- Create: `backend/tsconfig.json`
- Create: `backend/midway.config.json`
- Create: `backend/src/app.ts`
- Create: `backend/src/configuration.ts`
- Create: `backend/.env`
- Create: `backend/.gitignore`

- [ ] **Step 1: 创建项目目录并初始化 package.json**

```bash
cd "C:\Users\yuexi\Desktop\web开发大作业"
mkdir backend
cd backend
npm init -y
```

- [ ] **Step 2: 安装依赖**

```bash
cd backend
npm install @midwayjs/core @midwayjs/http-server @midwayjs/validate @midwayjs/typeorm @midwayjs/jwt @midwayjs/swagger @midwayjs/info typeorm better-sqlite3 bcryptjs class-validator reflect-metadata
npm install --save-dev @types/better-sqlite3 @types/bcryptjs typescript @midwayjs/mock ts-node vitest supertest @types/supertest
```

- [ ] **Step 3: 创建 tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "moduleResolution": "node",
    "esModuleInterop": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "declaration": false,
    "outDir": "./dist",
    "strict": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "baseUrl": "./",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "test"]
}
```

- [ ] **Step 4: 创建 midway.config.json**

```json
{
  "development": {
    "tsConfigPath": "tsconfig.json"
  }
}
```

- [ ] **Step 5: 创建 .env 文件**

```
PORT=3001
DB_PATH=./data/worldcup.db
JWT_SECRET=worldcup-platform-jwt-secret-2026
JWT_EXPIRES_IN=7d
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123456
```

- [ ] **Step 6: 创建 .gitignore**

```
node_modules/
dist/
data/
.env
*.log
```

- [ ] **Step 7: 创建入口文件 src/app.ts**

```typescript
import { join } from 'path';
import { Bootstrap } from '@midwayjs/bootstrap';

process.env.NODE_PATH = join(__dirname, '..');
require('module').Module._initPaths();

Bootstrap.run();
```

- [ ] **Step 8: 创建 src/configuration.ts**

```typescript
import { Configuration, App } from '@midwayjs/core';
import * as bodyParser from '@midwayjs/bodyparser';
import { TypeORMModule } from '@midwayjs/typeorm';
import { ValidateModule } from '@midwayjs/validate';
import { JWTModule } from '@midwayjs/jwt';
import { SwaggerModule } from '@midwayjs/swagger';
import { join } from 'path';

@Configuration({
  imports: [
    bodyParser,
    TypeORMModule,
    ValidateModule,
    JWTModule,
    SwaggerModule,
  ],
  importConfigs: [join(__dirname, './config')],
})
export class ContainerLifeCycle {
  @App()
  app;

  async onReady() {}
}
```

- [ ] **Step 9: 更新 package.json scripts**

在 package.json 中添加：
```json
{
  "scripts": {
    "dev": "midway-bin dev --ts",
    "build": "midway-bin build",
    "start": "node ./bootstrap.js",
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

- [ ] **Step 10: 提交**

```bash
cd "C:\Users\yuexi\Desktop\web开发大作业"
git add backend/
git commit -m "feat(backend): 初始化 Midway.js 项目结构"
```

---

### Task 2: 配置 TypeORM + SQLite

**Files:**
- Create: `backend/src/config/config.default.ts`
- Create: `backend/src/config/config.local.ts`

- [ ] **Step 1: 创建默认配置 src/config/config.default.ts**

```typescript
import { MidwayConfigService, MidwayAppInfo } from '@midwayjs/core';
import { join } from 'path';

export default {
  keys: 'worldcup-platform-secret-keys-2026',
  koa: {
    port: Number(process.env.PORT) || 3001,
  },
  typeorm: {
    dataSource: {
      default: {
        type: 'sqlite',
        database: process.env.DB_PATH || join(__dirname, '../../data/worldcup.db'),
        synchronize: false,
        logging: false,
        entities: [join(__dirname, '../entity/*{.ts,.js}')],
        migrations: [join(__dirname, '../migration/*{.ts,.js}')],
      },
    },
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'default-secret',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  swagger: {
    title: 'World Cup Platform API',
    description: '世界杯赛事信息与互动预测平台 API',
    version: '1.0.0',
  },
  bcrypt: {
    saltRounds: 10,
  },
} as any;
```

- [ ] **Step 2: 创建本地配置 src/config/config.local.ts**

```typescript
export default {
  typeorm: {
    dataSource: {
      default: {
        synchronize: true,
        logging: true,
      },
    },
  },
};
```

- [ ] **Step 3: 提交**

```bash
git add backend/src/config/
git commit -m "feat(backend): 配置 TypeORM + SQLite"
```

---

### Task 3: 创建实体 — 赛事、球队、赛事球队关联、比赛

**Files:**
- Create: `backend/src/entity/tournament.entity.ts`
- Create: `backend/src/entity/team.entity.ts`
- Create: `backend/src/entity/tournament-team.entity.ts`
- Create: `backend/src/entity/match.entity.ts`

- [ ] **Step 1: 创建 Tournament 实体**

```typescript
// backend/src/entity/tournament.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('tournament')
export class Tournament {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'int' })
  year: number;

  @Column({ name: 'host_country', type: 'varchar', length: 100 })
  hostCountry: string;

  @Column({ name: 'start_date', type: 'date' })
  startDate: string;

  @Column({ name: 'end_date', type: 'date' })
  endDate: string;

  @Column({ type: 'varchar', length: 20 })
  status: 'upcoming' | 'ongoing' | 'completed';

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
```

- [ ] **Step 2: 创建 Team 实体**

```typescript
// backend/src/entity/team.entity.ts
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('team')
export class Team {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 3 })
  code: string;

  @Column({ name: 'flag_url', type: 'varchar', length: 255, nullable: true })
  flagUrl: string;
}
```

- [ ] **Step 3: 创建 TournamentTeam 关联实体**

```typescript
// backend/src/entity/tournament-team.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Tournament } from './tournament.entity';
import { Team } from './team.entity';

@Entity('tournament_team')
export class TournamentTeam {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'tournament_id', type: 'int' })
  tournamentId: number;

  @Column({ name: 'team_id', type: 'int' })
  teamId: number;

  @Column({ name: 'group_name', type: 'varchar', length: 5 })
  groupName: string;

  @ManyToOne(() => Tournament)
  @JoinColumn({ name: 'tournament_id' })
  tournament: Tournament;

  @ManyToOne(() => Team)
  @JoinColumn({ name: 'team_id' })
  team: Team;
}
```

- [ ] **Step 4: 创建 Match 实体**

```typescript
// backend/src/entity/match.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Tournament } from './tournament.entity';
import { Team } from './team.entity';

@Entity('match')
export class Match {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'tournament_id', type: 'int' })
  tournamentId: number;

  @Column({ type: 'varchar', length: 20 })
  stage: 'group' | 'round32' | 'round16' | 'quarterfinal' | 'semifinal' | 'thirdPlace' | 'final';

  @Column({ name: 'group_name', type: 'varchar', length: 5, nullable: true })
  groupName: string;

  @Column({ name: 'home_team_id', type: 'int' })
  homeTeamId: number;

  @Column({ name: 'away_team_id', type: 'int' })
  awayTeamId: number;

  @Column({ name: 'match_date', type: 'datetime' })
  matchDate: Date;

  @Column({ type: 'varchar', length: 200 })
  venue: string;

  @Column({ type: 'varchar', length: 20 })
  status: 'scheduled' | 'ongoing' | 'completed';

  @Column({ name: 'home_score', type: 'int', nullable: true })
  homeScore: number;

  @Column({ name: 'away_score', type: 'int', nullable: true })
  awayScore: number;

  @ManyToOne(() => Tournament)
  @JoinColumn({ name: 'tournament_id' })
  tournament: Tournament;

  @ManyToOne(() => Team)
  @JoinColumn({ name: 'home_team_id' })
  homeTeam: Team;

  @ManyToOne(() => Team)
  @JoinColumn({ name: 'away_team_id' })
  awayTeam: Team;
}
```

- [ ] **Step 5: 提交**

```bash
git add backend/src/entity/
git commit -m "feat(backend): 创建赛事、球队、关联、比赛实体"
```

---

### Task 4: 创建实体 — 用户、预测、收藏、评论

**Files:**
- Create: `backend/src/entity/user.entity.ts`
- Create: `backend/src/entity/prediction.entity.ts`
- Create: `backend/src/entity/favorite.entity.ts`
- Create: `backend/src/entity/comment.entity.ts`

- [ ] **Step 1: 创建 User 实体**

```typescript
// backend/src/entity/user.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('user')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 50, unique: true })
  username: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  email: string;

  @Column({ name: 'password_hash', type: 'varchar', length: 255 })
  passwordHash: string;

  @Column({ type: 'varchar', length: 20, default: 'user' })
  role: 'user' | 'admin';

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
```

- [ ] **Step 2: 创建 Prediction 实体（含唯一约束）**

```typescript
// backend/src/entity/prediction.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity('prediction')
@Index('idx_prediction_user_match', ['userId', 'matchId'], { unique: true })
export class Prediction {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id', type: 'int' })
  userId: number;

  @Column({ name: 'match_id', type: 'int' })
  matchId: number;

  @Column({ name: 'home_score', type: 'int' })
  homeScore: number;

  @Column({ name: 'away_score', type: 'int' })
  awayScore: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
```

- [ ] **Step 3: 创建 Favorite 实体**

```typescript
// backend/src/entity/favorite.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from 'typeorm';

@Entity('favorite')
@Index('idx_favorite_user_team', ['userId', 'teamId'], { unique: true })
export class Favorite {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id', type: 'int' })
  userId: number;

  @Column({ name: 'team_id', type: 'int' })
  teamId: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
```

- [ ] **Step 4: 创建 Comment 实体**

```typescript
// backend/src/entity/comment.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('comment')
export class Comment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id', type: 'int' })
  userId: number;

  @Column({ name: 'match_id', type: 'int' })
  matchId: number;

  @Column({ type: 'text' })
  content: string;

  @Column({ name: 'parent_id', type: 'int', nullable: true })
  parentId: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
```

- [ ] **Step 5: 提交**

```bash
git add backend/src/entity/
git commit -m "feat(backend): 创建用户、预测、收藏、评论实体"
```

---

### Task 5: 创建种子数据 — 2014/2018/2022 世界杯

**Files:**
- Create: `backend/src/migration/seed-data.ts`
- Create: `backend/src/migration/seed-2014.ts`
- Create: `backend/src/migration/seed-2018.ts`
- Create: `backend/src/migration/seed-2022.ts`

**Interfaces:**
- Produces: 种子数据函数，供 seed.ts 调用

- [ ] **Step 1: 创建种子数据类型定义和主入口 seed-data.ts**

种子数据包含 2014、2018、2022 三届完整世界杯数据。每届包含：赛事信息、32 支球队、8 个小组、64 场比赛（含真实比分）。

数据来源：FIFA 官方记录和维基百科公开数据，确保准确性。

```typescript
// backend/src/migration/seed-data.ts
export interface SeedTournament {
  name: string;
  year: number;
  hostCountry: string;
  startDate: string;
  endDate: string;
  status: 'completed';
}

export interface SeedTeam {
  name: string;
  code: string;
  flagUrl: string;
}

export interface SeedTournamentTeam {
  teamCode: string;
  groupName: string;
}

export interface SeedMatch {
  stage: string;
  groupName: string | null;
  homeTeamCode: string;
  awayTeamCode: string;
  matchDate: string;
  venue: string;
  status: 'completed';
  homeScore: number;
  awayScore: number;
}

export interface SeedData {
  tournament: SeedTournament;
  teams: SeedTeam[];
  tournamentTeams: SeedTournamentTeam[];
  matches: SeedMatch[];
}

export { seed2014 } from './seed-2014';
export { seed2018 } from './seed-2018';
export { seed2022 } from './seed-2022';
```

- [ ] **Step 2: 创建 2014 巴西世界杯种子数据 seed-2014.ts**

包含 32 支球队、8 个小组（A-H）、64 场比赛的真实数据。
- 冠军：德国
- 决赛：德国 1-0 阿根廷（加时）
- 小组赛 48 场 + 淘汰赛 16 场 = 64 场

（完整数据见文件实现，所有比分均为真实历史数据）

- [ ] **Step 3: 创建 2018 俄罗斯世界杯种子数据 seed-2018.ts**

包含 32 支球队、8 个小组（A-H）、64 场比赛的真实数据。
- 冠军：法国
- 决赛：法国 4-2 克罗地亚
- 小组赛 48 场 + 淘汰赛 16 场 = 64 场

（完整数据见文件实现，所有比分均为真实历史数据）

- [ ] **Step 4: 创建 2022 卡塔尔世界杯种子数据 seed-2022.ts**

包含 32 支球队、8 个小组（A-H）、64 场比赛的真实数据。
- 冠军：阿根廷
- 决赛：阿根廷 4-2 法国（点球，常规时间 2-2）
- 小组赛 48 场 + 淘汰赛 16 场 = 64 场

（完整数据见文件实现，所有比分均为真实历史数据）

- [ ] **Step 5: 提交**

```bash
git add backend/src/migration/
git commit -m "feat(backend): 添加 2014/2018/2022 世界杯种子数据"
```

---

### Task 6: 创建种子数据 — 2026 世界杯（部分）

**Files:**
- Create: `backend/src/migration/seed-2026.ts`

- [ ] **Step 1: 创建 2026 北美世界杯种子数据**

2026 世界杯为 48 队、12 组（A-L）赛制。由于赛事进行中，仅包含已完赛比赛的真实比分，未赛比赛状态为 scheduled，比分为 null。不编造任何数据。

```typescript
// backend/src/migration/seed-2026.ts
import { SeedData } from './seed-data';

export const seed2026: SeedData = {
  tournament: {
    name: '2026 FIFA World Cup North America',
    year: 2026,
    hostCountry: 'USA, Canada, Mexico',
    startDate: '2026-06-11',
    endDate: '2026-07-19',
    status: 'ongoing',
  },
  teams: [
    // 48 支球队数据（根据实际参赛队伍）
    // ...
  ],
  tournamentTeams: [
    // 12 个小组的球队分配
    // ...
  ],
  matches: [
    // 仅包含已完赛的比赛，未赛比赛 status='scheduled', homeScore=null, awayScore=null
    // ...
  ],
};
```

注意：2026 数据需要根据实际已完赛比赛填充。未赛比赛仅记录赛程安排（日期、场馆、对阵），不记录比分。

- [ ] **Step 2: 提交**

```bash
git add backend/src/migration/seed-2026.ts
git commit -m "feat(backend): 添加 2026 世界杯种子数据（部分，仅已完赛）"
```

---

### Task 7: 创建种子脚本

**Files:**
- Create: `backend/src/migration/seed.ts`

- [ ] **Step 1: 创建种子脚本 seed.ts**

```typescript
// backend/src/migration/seed.ts
import { DataSource } from 'typeorm';
import { Tournament } from '../entity/tournament.entity';
import { Team } from '../entity/team.entity';
import { TournamentTeam } from '../entity/tournament-team.entity';
import { Match } from '../entity/match.entity';
import { User } from '../entity/user.entity';
import { seed2014, seed2018, seed2022 } from './seed-data';
import { seed2026 } from './seed-2026';
import * as bcrypt from 'bcryptjs';

export async function runSeed(dataSource: DataSource) {
  const tournamentRepo = dataSource.getRepository(Tournament);
  const teamRepo = dataSource.getRepository(Team);
  const tournamentTeamRepo = dataSource.getRepository(TournamentTeam);
  const matchRepo = dataSource.getRepository(Match);
  const userRepo = dataSource.getRepository(User);

  // 检查是否已种子化
  const existing = await tournamentRepo.count();
  if (existing > 0) {
    console.log('数据库已有数据，跳过种子化');
    return;
  }

  const allSeeds = [seed2014, seed2018, seed2022, seed2026];
  const teamCodeMap = new Map<string, number>();

  for (const seed of allSeeds) {
    // 创建赛事
    const tournament = tournamentRepo.create(seed.tournament);
    const savedTournament = await tournamentRepo.save(tournament);

    // 创建球队（去重）
    for (const seedTeam of seed.teams) {
      if (!teamCodeMap.has(seedTeam.code)) {
        const team = teamRepo.create(seedTeam);
        const savedTeam = await teamRepo.save(team);
        teamCodeMap.set(seedTeam.code, savedTeam.id);
      }
    }

    // 创建赛事-球队关联
    for (const tt of seed.tournamentTeams) {
      const teamId = teamCodeMap.get(tt.teamCode);
      if (teamId) {
        const tournamentTeam = tournamentTeamRepo.create({
          tournamentId: savedTournament.id,
          teamId,
          groupName: tt.groupName,
        });
        await tournamentTeamRepo.save(tournamentTeam);
      }
    }

    // 创建比赛
    for (const seedMatch of seed.matches) {
      const homeTeamId = teamCodeMap.get(seedMatch.homeTeamCode);
      const awayTeamId = teamCodeMap.get(seedMatch.awayTeamCode);
      if (homeTeamId && awayTeamId) {
        const match = matchRepo.create({
          tournamentId: savedTournament.id,
          stage: seedMatch.stage,
          groupName: seedMatch.groupName,
          homeTeamId,
          awayTeamId,
          matchDate: new Date(seedMatch.matchDate),
          venue: seedMatch.venue,
          status: seedMatch.status,
          homeScore: seedMatch.homeScore,
          awayScore: seedMatch.awayScore,
        });
        await matchRepo.save(match);
      }
    }
  }

  // 创建管理员账户
  const adminUsername = process.env.ADMIN_USERNAME || 'admin';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123456';
  const passwordHash = await bcrypt.hash(adminPassword, 10);
  const admin = userRepo.create({
    username: adminUsername,
    email: 'admin@worldcup.com',
    passwordHash,
    role: 'admin',
  });
  await userRepo.save(admin);

  console.log('种子化完成');
}
```

- [ ] **Step 2: 提交**

```bash
git add backend/src/migration/seed.ts
git commit -m "feat(backend): 创建种子脚本"
```

---

## 阶段二：后端 API（中间件 + 控制器 + 服务）

### Task 8: 创建认证中间件

**Files:**
- Create: `backend/src/middleware/auth.middleware.ts`
- Create: `backend/src/interface/index.ts`

**Interfaces:**
- Produces: `AuthMiddleware` — JWT 验证中间件，将 `ctx.user` 设为用户信息
- Produces: `AdminMiddleware` — 管理员权限中间件

- [ ] **Step 1: 创建接口定义 src/interface/index.ts**

```typescript
// backend/src/interface/index.ts
export interface JwtPayload {
  userId: number;
  username: string;
  role: 'user' | 'admin';
}

export interface AuthContext {
  user?: JwtPayload;
}

export interface ApiResponse<T = any> {
  code: string;
  message: string;
  data?: T;
  details?: any;
}

export class BizError extends Error {
  code: string;
  details?: any;
  constructor(code: string, message: string, details?: any) {
    super(message);
    this.code = code;
    this.details = details;
  }
}
```

- [ ] **Step 2: 创建认证中间件 src/middleware/auth.middleware.ts**

```typescript
// backend/src/middleware/auth.middleware.ts
import { Middleware, IMiddleware } from '@midwayjs/core';
import { Context, Next } from '@midwayjs/core';
import { JWTService } from '@midwayjs/jwt';
import { JwtPayload, BizError } from '../interface';

@Middleware()
export class AuthMiddleware implements IMiddleware<Context, Next> {
  @Inject()
  jwtService: JWTService;

  static getName(): string {
    return 'AUTH';
  }

  resolve() {
    return async (ctx: Context, next: Next) => {
      const authHeader = ctx.headers['authorization'];
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new BizError('UNAUTHORIZED', '未提供认证令牌');
      }
      const token = authHeader.substring(7);
      try {
        const payload = await this.jwtService.verify(token);
        ctx.user = payload as JwtPayload;
      } catch (err) {
        throw new BizError('UNAUTHORIZED', '认证令牌无效或已过期');
      }
      await next();
    };
  }
}

@Middleware()
export class AdminMiddleware implements IMiddleware<Context, Next> {
  resolve() {
    return async (ctx: Context, next: Next) => {
      if (!ctx.user || ctx.user.role !== 'admin') {
        throw new BizError('FORBIDDEN', '权限不足，需要管理员权限');
      }
      await next();
    };
  }
}
```

注意：需要添加 `@Inject` 导入。修正后的导入：
```typescript
import { Middleware, IMiddleware, Inject, Context, Next } from '@midwayjs/core';
```

- [ ] **Step 3: 在 configuration.ts 中注册中间件**

```typescript
// 在 configuration.ts 的 imports 中添加中间件
// 在 onReady 中注册全局错误处理
```

- [ ] **Step 4: 提交**

```bash
git add backend/src/middleware/ backend/src/interface/
git commit -m "feat(backend): 创建认证中间件和接口定义"
```

---

### Task 9: 创建认证服务与控制器

**Files:**
- Create: `backend/src/service/auth.service.ts`
- Create: `backend/src/controller/auth.controller.ts`

**Interfaces:**
- Produces: `AuthService.register(dto) → {token, user}`
- Produces: `AuthService.login(dto) → {token, user}`
- Produces: `AuthService.getUserById(id) → user`

- [ ] **Step 1: 创建 AuthService**

```typescript
// backend/src/service/auth.service.ts
import { Provide, Scope, ScopeEnum, Inject } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { JWTService } from '@midwayjs/jwt';
import { User } from '../entity/user.entity';
import { BizError, JwtPayload } from '../interface';

@Provide()
@Scope(ScopeEnum.Request)
export class AuthService {
  @InjectEntityModel(User)
  userModel: Repository<User>;

  @Inject()
  jwtService: JWTService;

  async register(username: string, email: string, password: string) {
    const existing = await this.userModel.findOne({
      where: [{ username }, { email }],
    });
    if (existing) {
      throw new BizError('VALIDATION_ERROR', '用户名或邮箱已存在');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = this.userModel.create({ username, email, passwordHash, role: 'user' });
    const saved = await this.userModel.save(user);

    const token = await this.generateToken(saved);
    return { token, user: { id: saved.id, username: saved.username, email: saved.email, role: saved.role } };
  }

  async login(email: string, password: string) {
    const user = await this.userModel.findOne({ where: { email } });
    if (!user) {
      throw new BizError('UNAUTHORIZED', '邮箱或密码错误');
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw new BizError('UNAUTHORIZED', '邮箱或密码错误');
    }
    const token = await this.generateToken(user);
    return { token, user: { id: user.id, username: user.username, email: user.email, role: user.role } };
  }

  async getUserById(id: number) {
    const user = await this.userModel.findOne({ where: { id } });
    if (!user) {
      throw new BizError('NOT_FOUND', '用户不存在');
    }
    return { id: user.id, username: user.username, email: user.email, role: user.role };
  }

  private async generateToken(user: User): Promise<string> {
    const payload: JwtPayload = {
      userId: user.id,
      username: user.username,
      role: user.role,
    };
    return this.jwtService.sign(payload);
  }
}
```

- [ ] **Step 2: 创建 AuthController**

```typescript
// backend/src/controller/auth.controller.ts
import { Controller, Post, Get, Body, Context } from '@midwayjs/core';
import { AuthService } from '../service/auth.service';
import { AuthMiddleware } from '../middleware/auth.middleware';

@Controller('/api/v1/auth')
export class AuthController {
  @Inject()
  authService: AuthService;

  @Post('/register')
  async register(@Body() body: { username: string; email: string; password: string }) {
    const result = await this.authService.register(body.username, body.email, body.password);
    return result;
  }

  @Post('/login')
  async login(@Body() body: { email: string; password: string }) {
    const result = await this.authService.login(body.email, body.password);
    return result;
  }

  @Get('/me', { middleware: [AuthMiddleware] })
  async me(@Context() ctx) {
    return await this.authService.getUserById(ctx.user.userId);
  }
}
```

- [ ] **Step 3: 提交**

```bash
git add backend/src/service/auth.service.ts backend/src/controller/auth.controller.ts
git commit -m "feat(backend): 创建认证服务与控制器"
```

---

### Task 10: 创建赛事、球队、比赛服务与控制器

**Files:**
- Create: `backend/src/service/tournament.service.ts`
- Create: `backend/src/service/team.service.ts`
- Create: `backend/src/service/match.service.ts`
- Create: `backend/src/controller/tournament.controller.ts`
- Create: `backend/src/controller/team.controller.ts`
- Create: `backend/src/controller/match.controller.ts`

- [ ] **Step 1: 创建 TournamentService**

```typescript
// backend/src/service/tournament.service.ts
import { Provide, InjectEntityModel } from '@midwayjs/core';
import { Repository } from 'typeorm';
import { Tournament } from '../entity/tournament.entity';
import { TournamentTeam } from '../entity/tournament-team.entity';
import { Team } from '../entity/team.entity';
import { BizError } from '../interface';

@Provide()
export class TournamentService {
  @InjectEntityModel(Tournament)
  tournamentModel: Repository<Tournament>;

  @InjectEntityModel(TournamentTeam)
  tournamentTeamModel: Repository<TournamentTeam>;

  @InjectEntityModel(Team)
  teamModel: Repository<Team>;

  async findAll() {
    return this.tournamentModel.find({ order: { year: 'DESC' } });
  }

  async findById(id: number) {
    const tournament = await this.tournamentModel.findOne({ where: { id } });
    if (!tournament) throw new BizError('NOT_FOUND', '赛事不存在');
    return tournament;
  }

  async findTeams(tournamentId: number) {
    const tournamentTeams = await this.tournamentTeamModel.find({
      where: { tournamentId },
      relations: ['team'],
    });
    return tournamentTeams.map(tt => ({
      ...tt.team,
      groupName: tt.groupName,
    }));
  }
}
```

- [ ] **Step 2: 创建 TeamService**

```typescript
// backend/src/service/team.service.ts
import { Provide, InjectEntityModel } from '@midwayjs/core';
import { Repository } from 'typeorm';
import { Team } from '../entity/team.entity';
import { TournamentTeam } from '../entity/tournament-team.entity';
import { Match } from '../entity/match.entity';
import { BizError } from '../interface';

@Provide()
export class TeamService {
  @InjectEntityModel(Team)
  teamModel: Repository<Team>;

  @InjectEntityModel(TournamentTeam)
  tournamentTeamModel: Repository<TournamentTeam>;

  @InjectEntityModel(Match)
  matchModel: Repository<Match>;

  async findById(id: number) {
    const team = await this.teamModel.findOne({ where: { id } });
    if (!team) throw new BizError('NOT_FOUND', '球队不存在');
    
    const tournamentTeams = await this.tournamentTeamModel.find({
      where: { teamId: id },
      relations: ['tournament'],
    });
    
    return {
      ...team,
      tournaments: tournamentTeams.map(tt => ({
        id: tt.tournament.id,
        name: tt.tournament.name,
        year: tt.tournament.year,
        groupName: tt.groupName,
      })),
    };
  }
}
```

- [ ] **Step 3: 创建 MatchService**

```typescript
// backend/src/service/match.service.ts
import { Provide, InjectEntityModel } from '@midwayjs/core';
import { Repository } from 'typeorm';
import { Match } from '../entity/match.entity';
import { BizError } from '../interface';

@Provide()
export class MatchService {
  @InjectEntityModel(Match)
  matchModel: Repository<Match>;

  async findByTournament(tournamentId: number, stage?: string, group?: string) {
    const where: any = { tournamentId };
    if (stage) where.stage = stage;
    if (group) where.groupName = group;
    return this.matchModel.find({
      where,
      relations: ['homeTeam', 'awayTeam'],
      order: { matchDate: 'ASC' },
    });
  }

  async findById(id: number) {
    const match = await this.matchModel.findOne({
      where: { id },
      relations: ['homeTeam', 'awayTeam', 'tournament'],
    });
    if (!match) throw new BizError('NOT_FOUND', '比赛不存在');
    return match;
  }
}
```

- [ ] **Step 4: 创建 TournamentController**

```typescript
// backend/src/controller/tournament.controller.ts
import { Controller, Get, Param, Query } from '@midwayjs/core';
import { TournamentService } from '../service/tournament.service';

@Controller('/api/v1/tournaments')
export class TournamentController {
  @Inject()
  tournamentService: TournamentService;

  @Get('/')
  async findAll() {
    return this.tournamentService.findAll();
  }

  @Get('/:id')
  async findById(@Param('id') id: number) {
    return this.tournamentService.findById(id);
  }

  @Get('/:id/teams')
  async findTeams(@Param('id') id: number) {
    return this.tournamentService.findTeams(id);
  }
}
```

- [ ] **Step 5: 创建 TeamController 和 MatchController**

```typescript
// backend/src/controller/team.controller.ts
import { Controller, Get, Param } from '@midwayjs/core';
import { TeamService } from '../service/team.service';

@Controller('/api/v1/teams')
export class TeamController {
  @Inject()
  teamService: TeamService;

  @Get('/:id')
  async findById(@Param('id') id: number) {
    return this.teamService.findById(id);
  }
}
```

```typescript
// backend/src/controller/match.controller.ts
import { Controller, Get, Param, Query } from '@midwayjs/core';
import { MatchService } from '../service/match.service';

@Controller('/api/v1')
export class MatchController {
  @Inject()
  matchService: MatchService;

  @Get('/tournaments/:id/matches')
  async findByTournament(
    @Param('id') id: number,
    @Query('stage') stage?: string,
    @Query('group') group?: string
  ) {
    return this.matchService.findByTournament(id, stage, group);
  }

  @Get('/matches/:id')
  async findById(@Param('id') id: number) {
    return this.matchService.findById(id);
  }
}
```

- [ ] **Step 6: 提交**

```bash
git add backend/src/service/ backend/src/controller/
git commit -m "feat(backend): 创建赛事、球队、比赛服务与控制器"
```

---

### Task 11: 创建积分榜服务与控制器

**Files:**
- Create: `backend/src/service/standings.service.ts`
- Create: `backend/src/controller/standings.controller.ts`

- [ ] **Step 1: 创建 StandingsService（动态计算积分榜）**

```typescript
// backend/src/service/standings.service.ts
import { Provide, InjectEntityModel } from '@midwayjs/core';
import { Repository } from 'typeorm';
import { Match } from '../entity/match.entity';
import { TournamentTeam } from '../entity/tournament-team.entity';
import { BizError } from '../interface';

@Provide()
export class StandingsService {
  @InjectEntityModel(Match)
  matchModel: Repository<Match>;

  @InjectEntityModel(TournamentTeam)
  tournamentTeamModel: Repository<TournamentTeam>;

  async getStandings(tournamentId: number, groupName?: string) {
    // 获取小组球队
    const where: any = { tournamentId };
    if (groupName) where.groupName = groupName;
    const tournamentTeams = await this.tournamentTeamModel.find({
      where,
      relations: ['team'],
    });

    // 按小组分组
    const groups = new Map<string, typeof tournamentTeams>();
    for (const tt of tournamentTeams) {
      if (!groups.has(tt.groupName)) {
        groups.set(tt.groupName, []);
      }
      groups.get(tt.groupName).push(tt);
    }

    const result = [];
    for (const [gName, teams] of groups) {
      // 获取该组所有已完成比赛
      const matches = await this.matchModel.find({
        where: { tournamentId, groupName: gName, stage: 'group', status: 'completed' },
        relations: ['homeTeam', 'awayTeam'],
      });

      const standings = teams.map(tt => {
        const teamId = tt.teamId;
        let played = 0, won = 0, drawn = 0, lost = 0, goalsFor = 0, goalsAgainst = 0;
        
        for (const match of matches) {
          if (match.homeTeamId === teamId) {
            played++;
            goalsFor += match.homeScore;
            goalsAgainst += match.awayScore;
            if (match.homeScore > match.awayScore) won++;
            else if (match.homeScore === match.awayScore) drawn++;
            else lost++;
          } else if (match.awayTeamId === teamId) {
            played++;
            goalsFor += match.awayScore;
            goalsAgainst += match.homeScore;
            if (match.awayScore > match.homeScore) won++;
            else if (match.awayScore === match.homeScore) drawn++;
            else lost++;
          }
        }
        
        const goalDifference = goalsFor - goalsAgainst;
        const points = won * 3 + drawn;
        
        return {
          teamId,
          teamName: tt.team.name,
          teamCode: tt.team.code,
          flagUrl: tt.team.flagUrl,
          played, won, drawn, lost, goalsFor, goalsAgainst, goalDifference, points,
        };
      });

      // 排序：积分降序 → 净胜球降序 → 进球数降序
      standings.sort((a, b) => 
        b.points - a.points || 
        b.goalDifference - a.goalDifference || 
        b.goalsFor - a.goalsFor
      );

      result.push({ groupName: gName, standings });
    }

    return result;
  }
}
```

- [ ] **Step 2: 创建 StandingsController**

```typescript
// backend/src/controller/standings.controller.ts
import { Controller, Get, Param, Query } from '@midwayjs/core';
import { StandingsService } from '../service/standings.service';

@Controller('/api/v1/tournaments')
export class StandingsController {
  @Inject()
  standingsService: StandingsService;

  @Get('/:id/standings')
  async getStandings(@Param('id') id: number, @Query('group') group?: string) {
    return this.standingsService.getStandings(id, group);
  }
}
```

- [ ] **Step 3: 提交**

```bash
git add backend/src/service/standings.service.ts backend/src/controller/standings.controller.ts
git commit -m "feat(backend): 创建积分榜服务与控制器（动态计算）"
```

---

### Task 12: 创建淘汰赛对阵图服务与控制器

**Files:**
- Create: `backend/src/service/bracket.service.ts`
- Create: `backend/src/controller/bracket.controller.ts`

- [ ] **Step 1: 创建 BracketService**

```typescript
// backend/src/service/bracket.service.ts
import { Provide, InjectEntityModel } from '@midwayjs/core';
import { Repository } from 'typeorm';
import { Match } from '../entity/match.entity';

@Provide()
export class BracketService {
  @InjectEntityModel(Match)
  matchModel: Repository<Match>;

  async getBracket(tournamentId: number) {
    const knockoutStages = ['round32', 'round16', 'quarterfinal', 'semifinal', 'thirdPlace', 'final'];
    const matches = await this.matchModel.find({
      where: { tournamentId, stage: knockoutStages as any },
      relations: ['homeTeam', 'awayTeam'],
      order: { matchDate: 'ASC' },
    });

    const bracket = {};
    for (const stage of knockoutStages) {
      bracket[stage] = matches.filter(m => m.stage === stage);
    }
    return bracket;
  }
}
```

- [ ] **Step 2: 创建 BracketController**

```typescript
// backend/src/controller/bracket.controller.ts
import { Controller, Get, Param } from '@midwayjs/core';
import { BracketService } from '../service/bracket.service';

@Controller('/api/v1/tournaments')
export class BracketController {
  @Inject()
  bracketService: BracketService;

  @Get('/:id/bracket')
  async getBracket(@Param('id') id: number) {
    return this.bracketService.getBracket(id);
  }
}
```

- [ ] **Step 3: 提交**

```bash
git add backend/src/service/bracket.service.ts backend/src/controller/bracket.controller.ts
git commit -m "feat(backend): 创建淘汰赛对阵图服务与控制器"
```

---

### Task 13: 创建预测服务与控制器（并发关键）

**Files:**
- Create: `backend/src/service/prediction.service.ts`
- Create: `backend/src/controller/prediction.controller.ts`

**Interfaces:**
- Consumes: `AuthMiddleware`（JWT 认证）
- Produces: `PredictionService.createOrUpdate(userId, matchId, homeScore, awayScore)` — 并发安全的预测创建/更新

- [ ] **Step 1: 创建 PredictionService（含三层并发防护）**

```typescript
// backend/src/service/prediction.service.ts
import { Provide, Scope, ScopeEnum, Inject } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository, DataSource, QueryFailedError } from 'typeorm';
import { Prediction } from '../entity/prediction.entity';
import { Match } from '../entity/match.entity';
import { BizError } from '../interface';

@Provide()
@Scope(ScopeEnum.Request)
export class PredictionService {
  @InjectEntityModel(Prediction)
  predictionModel: Repository<Prediction>;

  @InjectEntityModel(Match)
  matchModel: Repository<Match>;

  @Inject()
  dataSource: DataSource;

  async createOrUpdate(userId: number, matchId: number, homeScore: number, awayScore: number) {
    // 使用事务 + 行锁 + 条件更新
    return this.dataSource.transaction(async (manager) => {
      // 第二层：锁定比赛行，检查状态
      const match = await manager
        .createQueryBuilder(Match, 'm')
        .setLock('pessimistic_write')
        .where('m.id = :matchId', { matchId })
        .getOne();

      if (!match) {
        throw new BizError('NOT_FOUND', '比赛不存在');
      }

      if (match.status !== 'scheduled') {
        throw new BizError('PREDICTION_LOCKED', '比赛已开始，预测已锁定', { matchId, status: match.status });
      }

      // 第三层 + 第一层：upsert，唯一约束保证不重复
      try {
        await manager
          .createQueryBuilder()
          .insert()
          .into(Prediction)
          .values({ userId, matchId, homeScore, awayScore })
          .orUpdate(['home_score', 'away_score', 'updated_at'], ['user_id', 'match_id'])
          .execute();
      } catch (err) {
        if (err instanceof QueryFailedError && err.message.includes('UNIQUE')) {
          // 唯一约束冲突，说明并发请求已处理
          throw new BizError('DUPLICATE_PREDICTION', '预测已存在，请勿重复提交');
        }
        throw err;
      }

      // 返回最终预测记录
      const prediction = await manager.findOne(Prediction, {
        where: { userId, matchId },
      });
      return prediction;
    });
  }

  async findByMatch(userId: number, matchId: number) {
    return this.predictionModel.findOne({ where: { userId, matchId } });
  }

  async findByUser(userId: number, tournamentId?: number) {
    const qb = this.predictionModel.createQueryBuilder('p')
      .leftJoinAndSelect('p.match', 'm')
      .leftJoinAndSelect('m.homeTeam', 'ht')
      .leftJoinAndSelect('m.awayTeam', 'at')
      .where('p.user_id = :userId', { userId });
    
    if (tournamentId) {
      qb.andWhere('m.tournament_id = :tournamentId', { tournamentId });
    }
    
    return qb.getMany();
  }

  async delete(userId: number, matchId: number) {
    const match = await this.matchModel.findOne({ where: { id: matchId } });
    if (!match) throw new BizError('NOT_FOUND', '比赛不存在');
    if (match.status !== 'scheduled') {
      throw new BizError('PREDICTION_LOCKED', '比赛已开始，无法删除预测');
    }
    await this.predictionModel.delete({ userId, matchId });
    return { success: true };
  }
}
```

- [ ] **Step 2: 创建 PredictionController**

```typescript
// backend/src/controller/prediction.controller.ts
import { Controller, Post, Get, Delete, Param, Body, Query, Context } from '@midwayjs/core';
import { PredictionService } from '../service/prediction.service';
import { AuthMiddleware } from '../middleware/auth.middleware';

@Controller('/api/v1')
export class PredictionController {
  @Inject()
  predictionService: PredictionService;

  @Post('/matches/:id/predictions', { middleware: [AuthMiddleware] })
  async createOrUpdate(
    @Param('id') matchId: number,
    @Body() body: { homeScore: number; awayScore: number },
    @Context() ctx
  ) {
    return this.predictionService.createOrUpdate(
      ctx.user.userId,
      matchId,
      body.homeScore,
      body.awayScore
    );
  }

  @Get('/matches/:id/predictions', { middleware: [AuthMiddleware] })
  async findByMatch(@Param('id') matchId: number, @Context() ctx) {
    return this.predictionService.findByMatch(ctx.user.userId, matchId);
  }

  @Get('/predictions', { middleware: [AuthMiddleware] })
  async findByUser(@Context() ctx, @Query('tournamentId') tournamentId?: number) {
    return this.predictionService.findByUser(ctx.user.userId, tournamentId ? Number(tournamentId) : undefined);
  }

  @Delete('/matches/:id/predictions', { middleware: [AuthMiddleware] })
  async delete(@Param('id') matchId: number, @Context() ctx) {
    return this.predictionService.delete(ctx.user.userId, matchId);
  }
}
```

- [ ] **Step 3: 提交**

```bash
git add backend/src/service/prediction.service.ts backend/src/controller/prediction.controller.ts
git commit -m "feat(backend): 创建预测服务与控制器（三层并发防护）"
```

---

### Task 14: 创建收藏与评论服务及控制器

**Files:**
- Create: `backend/src/service/favorite.service.ts`
- Create: `backend/src/service/comment.service.ts`
- Create: `backend/src/controller/favorite.controller.ts`
- Create: `backend/src/controller/comment.controller.ts`

- [ ] **Step 1: 创建 FavoriteService 和 FavoriteController**

```typescript
// backend/src/service/favorite.service.ts
import { Provide, InjectEntityModel } from '@midwayjs/core';
import { Repository } from 'typeorm';
import { Favorite } from '../entity/favorite.entity';
import { Team } from '../entity/team.entity';

@Provide()
export class FavoriteService {
  @InjectEntityModel(Favorite)
  favoriteModel: Repository<Favorite>;

  @InjectEntityModel(Team)
  teamModel: Repository<Team>;

  async add(userId: number, teamId: number) {
    const existing = await this.favoriteModel.findOne({ where: { userId, teamId } });
    if (existing) return { success: true, message: '已收藏' };
    const favorite = this.favoriteModel.create({ userId, teamId });
    await this.favoriteModel.save(favorite);
    return { success: true };
  }

  async remove(userId: number, teamId: number) {
    await this.favoriteModel.delete({ userId, teamId });
    return { success: true };
  }

  async findByUser(userId: number) {
    const favorites = await this.favoriteModel.find({
      where: { userId },
      relations: ['team'],
    });
    return favorites.map(f => f.team);
  }
}
```

```typescript
// backend/src/controller/favorite.controller.ts
import { Controller, Post, Delete, Get, Param, Context } from '@midwayjs/core';
import { FavoriteService } from '../service/favorite.service';
import { AuthMiddleware } from '../middleware/auth.middleware';

@Controller('/api/v1')
export class FavoriteController {
  @Inject()
  favoriteService: FavoriteService;

  @Post('/teams/:id/favorite', { middleware: [AuthMiddleware] })
  async add(@Param('id') teamId: number, @Context() ctx) {
    return this.favoriteService.add(ctx.user.userId, teamId);
  }

  @Delete('/teams/:id/favorite', { middleware: [AuthMiddleware] })
  async remove(@Param('id') teamId: number, @Context() ctx) {
    return this.favoriteService.remove(ctx.user.userId, teamId);
  }

  @Get('/favorites', { middleware: [AuthMiddleware] })
  async findByUser(@Context() ctx) {
    return this.favoriteService.findByUser(ctx.user.userId);
  }
}
```

- [ ] **Step 2: 创建 CommentService 和 CommentController**

```typescript
// backend/src/service/comment.service.ts
import { Provide, InjectEntityModel } from '@midwayjs/core';
import { Repository } from 'typeorm';
import { Comment } from '../entity/comment.entity';
import { User } from '../entity/user.entity';
import { BizError } from '../interface';

@Provide()
export class CommentService {
  @InjectEntityModel(Comment)
  commentModel: Repository<Comment>;

  @InjectEntityModel(User)
  userModel: Repository<User>;

  async findByMatch(matchId: number) {
    const comments = await this.commentModel.find({
      where: { matchId },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
    // 构建评论树
    const commentMap = new Map<number, any>();
    const roots = [];
    for (const c of comments) {
      commentMap.set(c.id, { ...c, replies: [] });
    }
    for (const c of comments) {
      const node = commentMap.get(c.id);
      if (c.parentId && commentMap.has(c.parentId)) {
        commentMap.get(c.parentId).replies.push(node);
      } else {
        roots.push(node);
      }
    }
    return roots;
  }

  async create(userId: number, matchId: number, content: string, parentId?: number) {
    const comment = this.commentModel.create({ userId, matchId, content, parentId: parentId || null });
    const saved = await this.commentModel.save(comment);
    return this.commentModel.findOne({ where: { id: saved.id }, relations: ['user'] });
  }

  async delete(userId: number, commentId: number) {
    const comment = await this.commentModel.findOne({ where: { id: commentId } });
    if (!comment) throw new BizError('NOT_FOUND', '评论不存在');
    if (comment.userId !== userId) throw new BizError('FORBIDDEN', '只能删除自己的评论');
    await this.commentModel.delete(commentId);
    return { success: true };
  }
}
```

```typescript
// backend/src/controller/comment.controller.ts
import { Controller, Get, Post, Delete, Param, Body, Context } from '@midwayjs/core';
import { CommentService } from '../service/comment.service';
import { AuthMiddleware } from '../middleware/auth.middleware';

@Controller('/api/v1')
export class CommentController {
  @Inject()
  commentService: CommentService;

  @Get('/matches/:id/comments')
  async findByMatch(@Param('id') matchId: number) {
    return this.commentService.findByMatch(matchId);
  }

  @Post('/matches/:id/comments', { middleware: [AuthMiddleware] })
  async create(
    @Param('id') matchId: number,
    @Body() body: { content: string; parentId?: number },
    @Context() ctx
  ) {
    return this.commentService.create(ctx.user.userId, matchId, body.content, body.parentId);
  }

  @Delete('/comments/:id', { middleware: [AuthMiddleware] })
  async delete(@Param('id') commentId: number, @Context() ctx) {
    return this.commentService.delete(ctx.user.userId, commentId);
  }
}
```

- [ ] **Step 3: 提交**

```bash
git add backend/src/service/favorite.service.ts backend/src/service/comment.service.ts backend/src/controller/favorite.controller.ts backend/src/controller/comment.controller.ts
git commit -m "feat(backend): 创建收藏与评论服务及控制器"
```

---

### Task 15: 创建管理员比赛结果录入接口

**Files:**
- Create: `backend/src/controller/admin.controller.ts`

- [ ] **Step 1: 创建 AdminController**

```typescript
// backend/src/controller/admin.controller.ts
import { Controller, Patch, Param, Body, InjectEntityModel } from '@midwayjs/core';
import { Repository } from 'typeorm';
import { Match } from '../entity/match.entity';
import { AuthMiddleware, AdminMiddleware } from '../middleware/auth.middleware';
import { BizError } from '../interface';

@Controller('/api/v1')
export class AdminController {
  @InjectEntityModel(Match)
  matchModel: Repository<Match>;

  @Patch('/matches/:id/result', { middleware: [AuthMiddleware, AdminMiddleware] })
  async updateResult(
    @Param('id') matchId: number,
    @Body() body: { homeScore: number; awayScore: number }
  ) {
    const match = await this.matchModel.findOne({ where: { id: matchId } });
    if (!match) throw new BizError('NOT_FOUND', '比赛不存在');
    
    match.homeScore = body.homeScore;
    match.awayScore = body.awayScore;
    match.status = 'completed';
    await this.matchModel.save(match);
    
    return { success: true, match };
  }
}
```

- [ ] **Step 2: 提交**

```bash
git add backend/src/controller/admin.controller.ts
git commit -m "feat(backend): 创建管理员比赛结果录入接口"
```

---

### Task 16: 创建全局错误处理和启动种子化

**Files:**
- Modify: `backend/src/configuration.ts`

- [ ] **Step 1: 添加全局错误处理和种子化到 configuration.ts**

```typescript
// backend/src/configuration.ts
import { Configuration, App, IMidwayContainer } from '@midwayjs/core';
import { join } from 'path';
import { DataSource } from 'typeorm';
import { runSeed } from './migration/seed';
import { BizError } from './interface';

@Configuration({
  imports: [
    require('@midwayjs/bodyparser'),
    require('@midwayjs/typeorm'),
    require('@midwayjs/validate'),
    require('@midwayjs/jwt'),
    require('@midwayjs/swagger'),
  ],
  importConfigs: [join(__dirname, './config')],
})
export class ContainerLifeCycle {
  @App()
  app;

  async onReady(container: IMidwayContainer) {
    // 运行种子化
    const dataSource = container.get(DataSource);
    await dataSource.synchronize(true); // 开发环境自动建表
    await runSeed(dataSource);
    console.log('数据库初始化完成');
  }

  onError(err: Error, ctx) {
    if (err instanceof BizError) {
      ctx.status = 400;
      ctx.body = {
        code: err.code,
        message: err.message,
        details: err.details,
      };
    } else {
      ctx.status = 500;
      ctx.body = {
        code: 'INTERNAL_ERROR',
        message: '服务器内部错误',
      };
      console.error(err);
    }
  }
}
```

- [ ] **Step 2: 提交**

```bash
git add backend/src/configuration.ts
git commit -m "feat(backend): 添加全局错误处理和启动种子化"
```

---

## 阶段三：后端测试

### Task 17: 创建并发测试（必做）

**Files:**
- Create: `backend/test/concurrency.test.ts`

- [ ] **Step 1: 创建并发测试**

```typescript
// backend/test/concurrency.test.ts
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createApp, closeApp } from '@midwayjs/mock';
import { DataSource, Repository } from 'typeorm';
import { Prediction } from '../src/entity/prediction.entity';
import { Match } from '../src/entity/match.entity';
import { User } from '../src/entity/user.entity';
import * as bcrypt from 'bcryptjs';
import { JwtPayload } from '../src/interface';
import * as jwt from 'jsonwebtoken';

describe('并发预测测试', () => {
  let app;
  let dataSource: DataSource;
  let predictionRepo: Repository<Prediction>;
  let matchRepo: Repository<Match>;
  let userRepo: Repository<User>;
  let testUser: User;
  let testMatch: Match;
  let token: string;

  beforeAll(async () => {
    app = await createApp('base-app', { baseDir: join(__dirname, '../src') });
    dataSource = app.getApplicationContext().get(DataSource);
    predictionRepo = dataSource.getRepository(Prediction);
    matchRepo = dataSource.getRepository(Match);
    userRepo = dataSource.getRepository(User);

    // 创建测试用户
    const passwordHash = await bcrypt.hash('test123', 10);
    testUser = userRepo.create({
      username: 'concurrent_tester',
      email: 'concurrent@test.com',
      passwordHash,
      role: 'user',
    });
    await userRepo.save(testUser);

    // 创建测试比赛（scheduled 状态）
    testMatch = matchRepo.create({
      tournamentId: 1,
      stage: 'group',
      groupName: 'A',
      homeTeamId: 1,
      awayTeamId: 2,
      matchDate: new Date(Date.now() + 86400000), // 明天
      venue: 'Test Stadium',
      status: 'scheduled',
      homeScore: null,
      awayScore: null,
    });
    await matchRepo.save(testMatch);

    // 生成 JWT
    const payload: JwtPayload = {
      userId: testUser.id,
      username: testUser.username,
      role: testUser.role,
    };
    token = jwt.sign(payload, process.env.JWT_SECRET || 'default-secret');
  });

  afterAll(async () => {
    await closeApp(app);
  });

  it('并发请求不应产生重复预测记录', async () => {
    // 发起 10 个并发预测请求
    const requests = Array(10).fill(0).map((_, i) =>
      fetch(`http://localhost:3001/api/v1/matches/${testMatch.id}/predictions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ homeScore: 2, awayScore: 1 }),
      })
    );

    const results = await Promise.allSettled(requests);

    // 至少一个应成功
    const successes = results.filter(r => r.status === 'fulfilled' && r.value.ok);
    expect(successes.length).toBeGreaterThanOrEqual(1);

    // 数据库中应恰好存在一条预测记录
    const predictions = await predictionRepo.find({
      where: { userId: testUser.id, matchId: testMatch.id },
    });
    expect(predictions.length).toBe(1);
    expect(predictions[0].homeScore).toBe(2);
    expect(predictions[0].awayScore).toBe(1);
  });

  it('开赛后应拒绝预测修改', async () => {
    // 将比赛状态改为 ongoing
    testMatch.status = 'ongoing';
    await matchRepo.save(testMatch);

    const response = await fetch(
      `http://localhost:3001/api/v1/matches/${testMatch.id}/predictions`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ homeScore: 3, awayScore: 0 }),
      }
    );

    const body = await response.json();
    expect(response.status).toBe(400);
    expect(body.code).toBe('PREDICTION_LOCKED');
  });
});
```

- [ ] **Step 2: 运行测试验证**

```bash
cd backend && npm run test
```

- [ ] **Step 3: 提交**

```bash
git add backend/test/concurrency.test.ts
git commit -m "test(backend): 添加并发预测测试（必做项）"
```

---

### Task 18: 创建服务单元测试

**Files:**
- Create: `backend/test/standings.service.test.ts`
- Create: `backend/test/auth.service.test.ts`

- [ ] **Step 1: 创建积分榜计算测试**

```typescript
// backend/test/standings.service.test.ts
import { describe, it, expect } from 'vitest';

describe('积分榜计算', () => {
  it('应正确计算小组积分', () => {
    // 模拟积分榜计算逻辑
    const matches = [
      { homeTeamId: 1, awayTeamId: 2, homeScore: 2, awayScore: 1 },
      { homeTeamId: 3, awayTeamId: 4, homeScore: 0, awayScore: 0 },
      { homeTeamId: 1, awayTeamId: 3, homeScore: 1, awayScore: 1 },
      { homeTeamId: 2, awayTeamId: 4, homeScore: 3, awayScore: 0 },
    ];

    const calculateStanding = (teamId: number) => {
      let played = 0, won = 0, drawn = 0, lost = 0, goalsFor = 0, goalsAgainst = 0;
      for (const m of matches) {
        if (m.homeTeamId === teamId) {
          played++;
          goalsFor += m.homeScore;
          goalsAgainst += m.awayScore;
          if (m.homeScore > m.awayScore) won++;
          else if (m.homeScore === m.awayScore) drawn++;
          else lost++;
        } else if (m.awayTeamId === teamId) {
          played++;
          goalsFor += m.awayScore;
          goalsAgainst += m.homeScore;
          if (m.awayScore > m.homeScore) won++;
          else if (m.awayScore === m.homeScore) drawn++;
          else lost++;
        }
      }
      return {
        played, won, drawn, lost, goalsFor, goalsAgainst,
        goalDifference: goalsFor - goalsAgainst,
        points: won * 3 + drawn,
      };
    };

    const team1 = calculateStanding(1);
    expect(team1.played).toBe(2);
    expect(team1.won).toBe(1);
    expect(team1.drawn).toBe(1);
    expect(team1.points).toBe(4);

    const team2 = calculateStanding(2);
    expect(team2.played).toBe(2);
    expect(team2.won).toBe(1);
    expect(team2.lost).toBe(1);
    expect(team2.points).toBe(3);
  });
});
```

- [ ] **Step 2: 提交**

```bash
git add backend/test/
git commit -m "test(backend): 添加服务单元测试"
```

---

## 阶段四：前端基础

### Task 19: 初始化 Next.js 前端项目

**Files:**
- Create: `frontend/` (整个项目结构)

- [ ] **Step 1: 创建 Next.js 项目**

```bash
cd "C:\Users\yuexi\Desktop\web开发大作业"
npx create-next-app@latest frontend --typescript --tailwind --app --no-src-dir --import-alias "@/*"
```

- [ ] **Step 2: 安装额外依赖**

```bash
cd frontend
npm install openapi-typescript
npm install --save-dev @testing-library/react @testing-library/jest-dom vitest @vitejs/plugin-react jsdom
```

- [ ] **Step 3: 创建 .env.local**

```
BACKEND_URL=http://localhost:3001
```

- [ ] **Step 4: 创建 .gitignore（Next.js 默认已创建，确认包含）**

- [ ] **Step 5: 提交**

```bash
cd "C:\Users\yuexi\Desktop\web开发大作业"
git add frontend/
git commit -m "feat(frontend): 初始化 Next.js 项目"
```

---

### Task 20: 创建 BFF API 客户端和类型生成

**Files:**
- Create: `frontend/lib/api-client.ts`
- Create: `frontend/lib/api-types.ts`（从 OpenAPI 生成）
- Create: `frontend/lib/bff.ts`

- [ ] **Step 1: 创建 API 客户端 lib/api-client.ts**

```typescript
// frontend/lib/api-client.ts
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001';

export async function apiClient<T>(
  path: string,
  options?: RequestInit & { token?: string }
): Promise<T> {
  const { token, ...init } = options || {};
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...init.headers,
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const response = await fetch(`${BACKEND_URL}${path}`, {
    ...init,
    headers,
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: '请求失败' }));
    throw new Error(error.message || `HTTP ${response.status}`);
  }
  
  return response.json();
}
```

- [ ] **Step 2: 创建 BFF 工具函数 lib/bff.ts**

```typescript
// frontend/lib/bff.ts
import { apiClient } from './api-client';

// 赛事
export const fetchTournaments = () => apiClient('/api/v1/tournaments');
export const fetchTournament = (id: number) => apiClient(`/api/v1/tournaments/${id}`);
export const fetchTournamentTeams = (id: number) => apiClient(`/api/v1/tournaments/${id}/teams`);

// 比赛
export const fetchMatches = (tournamentId: number, stage?: string, group?: string) => {
  const params = new URLSearchParams();
  if (stage) params.set('stage', stage);
  if (group) params.set('group', group);
  const query = params.toString();
  return apiClient(`/api/v1/tournaments/${tournamentId}/matches${query ? '?' + query : ''}`);
};
export const fetchMatch = (id: number) => apiClient(`/api/v1/matches/${id}`);

// 积分榜
export const fetchStandings = (tournamentId: number, group?: string) => {
  const query = group ? `?group=${group}` : '';
  return apiClient(`/api/v1/tournaments/${tournamentId}/standings${query}`);
};

// 对阵图
export const fetchBracket = (tournamentId: number) => apiClient(`/api/v1/tournaments/${tournamentId}/bracket`);

// 球队
export const fetchTeam = (id: number) => apiClient(`/api/v1/teams/${id}`);

// 认证
export const login = (email: string, password: string) =>
  apiClient('/api/v1/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
export const register = (username: string, email: string, password: string) =>
  apiClient('/api/v1/auth/register', { method: 'POST', body: JSON.stringify({ username, email, password }) });

// 预测
export const createPrediction = (matchId: number, homeScore: number, awayScore: number, token: string) =>
  apiClient(`/api/v1/matches/${matchId}/predictions`, {
    method: 'POST',
    body: JSON.stringify({ homeScore, awayScore }),
    token,
  });
export const fetchPrediction = (matchId: number, token: string) =>
  apiClient(`/api/v1/matches/${matchId}/predictions`, { token });
export const fetchUserPredictions = (token: string, tournamentId?: number) =>
  apiClient(`/api/v1/predictions${tournamentId ? '?tournamentId=' + tournamentId : ''}`, { token });
export const deletePrediction = (matchId: number, token: string) =>
  apiClient(`/api/v1/matches/${matchId}/predictions`, { method: 'DELETE', token });

// 收藏
export const addFavorite = (teamId: number, token: string) =>
  apiClient(`/api/v1/teams/${teamId}/favorite`, { method: 'POST', token });
export const removeFavorite = (teamId: number, token: string) =>
  apiClient(`/api/v1/teams/${teamId}/favorite`, { method: 'DELETE', token });
export const fetchFavorites = (token: string) =>
  apiClient('/api/v1/favorites', { token });

// 评论
export const fetchComments = (matchId: number) =>
  apiClient(`/api/v1/matches/${matchId}/comments`);
export const createComment = (matchId: number, content: string, token: string, parentId?: number) =>
  apiClient(`/api/v1/matches/${matchId}/comments`, {
    method: 'POST',
    body: JSON.stringify({ content, parentId }),
    token,
  });
export const deleteComment = (commentId: number, token: string) =>
  apiClient(`/api/v1/comments/${commentId}`, { method: 'DELETE', token });
```

- [ ] **Step 3: 提交**

```bash
git add frontend/lib/
git commit -m "feat(frontend): 创建 BFF API 客户端"
```

---

### Task 21: 创建 BFF API 路由

**Files:**
- Create: `frontend/app/api/tournaments/route.ts`
- Create: `frontend/app/api/tournaments/[id]/route.ts`
- Create: `frontend/app/api/matches/[id]/route.ts`
- Create: `frontend/app/api/matches/[id]/predictions/route.ts`
- Create: `frontend/app/api/matches/[id]/comments/route.ts`
- Create: `frontend/app/api/teams/[id]/route.ts`
- Create: `frontend/app/api/teams/[id]/favorite/route.ts`
- Create: `frontend/app/api/auth/login/route.ts`
- Create: `frontend/app/api/auth/register/route.ts`
- Create: `frontend/app/api/auth/me/route.ts`
- Create: `frontend/app/api/predictions/route.ts`
- Create: `frontend/app/api/favorites/route.ts`

- [ ] **Step 1: 创建赛事 BFF 路由**

```typescript
// frontend/app/api/tournaments/route.ts
import { NextResponse } from 'next/server';
import { fetchTournaments } from '@/lib/bff';

export async function GET() {
  try {
    const tournaments = await fetchTournaments();
    return NextResponse.json(tournaments);
  } catch (error) {
    return NextResponse.json({ error: '获取赛事列表失败' }, { status: 500 });
  }
}
```

```typescript
// frontend/app/api/tournaments/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { fetchTournament } from '@/lib/bff';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const tournament = await fetchTournament(Number(params.id));
    return NextResponse.json(tournament);
  } catch (error) {
    return NextResponse.json({ error: '获取赛事详情失败' }, { status: 500 });
  }
}
```

- [ ] **Step 2: 创建比赛 BFF 路由**

```typescript
// frontend/app/api/matches/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { fetchMatch } from '@/lib/bff';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const match = await fetchMatch(Number(params.id));
    return NextResponse.json(match);
  } catch (error) {
    return NextResponse.json({ error: '获取比赛详情失败' }, { status: 500 });
  }
}
```

- [ ] **Step 3: 创建预测 BFF 路由**

```typescript
// frontend/app/api/matches/[id]/predictions/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createPrediction, fetchPrediction, deletePrediction } from '@/lib/bff';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  if (!token) return NextResponse.json({ error: '未认证' }, { status: 401 });
  try {
    const prediction = await fetchPrediction(Number(params.id), token);
    return NextResponse.json(prediction);
  } catch (error) {
    return NextResponse.json({ error: '获取预测失败' }, { status: 500 });
  }
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  if (!token) return NextResponse.json({ error: '未认证' }, { status: 401 });
  try {
    const body = await request.json();
    const prediction = await createPrediction(Number(params.id), body.homeScore, body.awayScore, token);
    return NextResponse.json(prediction);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  if (!token) return NextResponse.json({ error: '未认证' }, { status: 401 });
  try {
    await deletePrediction(Number(params.id), token);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
```

- [ ] **Step 4: 创建评论 BFF 路由**

```typescript
// frontend/app/api/matches/[id]/comments/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { fetchComments, createComment } from '@/lib/bff';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const comments = await fetchComments(Number(params.id));
    return NextResponse.json(comments);
  } catch (error) {
    return NextResponse.json({ error: '获取评论失败' }, { status: 500 });
  }
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  if (!token) return NextResponse.json({ error: '未认证' }, { status: 401 });
  try {
    const body = await request.json();
    const comment = await createComment(Number(params.id), body.content, token, body.parentId);
    return NextResponse.json(comment);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
```

- [ ] **Step 5: 创建认证 BFF 路由**

```typescript
// frontend/app/api/auth/login/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { login } from '@/lib/bff';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = await login(body.email, body.password);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
```

```typescript
// frontend/app/api/auth/register/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { register } from '@/lib/bff';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = await register(body.username, body.email, body.password);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
```

- [ ] **Step 6: 创建收藏 BFF 路由**

```typescript
// frontend/app/api/teams/[id]/favorite/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { addFavorite, removeFavorite } from '@/lib/bff';

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  if (!token) return NextResponse.json({ error: '未认证' }, { status: 401 });
  try {
    await addFavorite(Number(params.id), token);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  if (!token) return NextResponse.json({ error: '未认证' }, { status: 401 });
  try {
    await removeFavorite(Number(params.id), token);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
```

- [ ] **Step 7: 提交**

```bash
git add frontend/app/api/
git commit -m "feat(frontend): 创建 BFF API 路由"
```

---

## 阶段五：前端页面

### Task 22: 创建首页和赛事页面

**Files:**
- Create: `frontend/app/page.tsx`
- Create: `frontend/app/tournaments/[id]/page.tsx`
- Create: `frontend/app/tournaments/[id]/schedule/page.tsx`
- Create: `frontend/app/tournaments/[id]/standings/page.tsx`
- Create: `frontend/app/tournaments/[id]/bracket/page.tsx`

- [ ] **Step 1: 创建首页 app/page.tsx（SSR）**

```tsx
// frontend/app/page.tsx
import { fetchTournaments } from '@/lib/bff';

export default async function HomePage() {
  let tournaments = [];
  let error = null;
  try {
    tournaments = await fetchTournaments();
  } catch (e) {
    error = e.message;
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-600 mb-2">加载失败</h2>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!tournaments || tournaments.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-600 mb-2">暂无赛事数据</h2>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">世界杯赛事平台</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {tournaments.map((t: any) => (
            <a
              key={t.id}
              href={`/tournaments/${t.id}`}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <h3 className="text-lg font-bold text-gray-900">{t.name}</h3>
              <p className="text-sm text-gray-600 mt-2">主办国：{t.hostCountry}</p>
              <p className="text-sm text-gray-600">年份：{t.year}</p>
              <span className={`inline-block mt-3 px-2 py-1 text-xs rounded-full ${
                t.status === 'completed' ? 'bg-green-100 text-green-800' :
                t.status === 'ongoing' ? 'bg-blue-100 text-blue-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {t.status === 'completed' ? '已结束' : t.status === 'ongoing' ? '进行中' : '未开始'}
              </span>
            </a>
          ))}
        </div>
      </div>
    </main>
  );
}
```

- [ ] **Step 2: 创建赛事详情页 app/tournaments/[id]/page.tsx（SSR）**

```tsx
// frontend/app/tournaments/[id]/page.tsx
import { fetchTournament } from '@/lib/bff';

export default async function TournamentPage({ params }: { params: { id: string } }) {
  let tournament = null;
  let error = null;
  try {
    tournament = await fetchTournament(Number(params.id));
  } catch (e) {
    error = e.message;
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-600 mb-2">加载失败</h2>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!tournament) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h2 className="text-xl font-bold text-gray-600">赛事不存在</h2>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900">{tournament.name}</h1>
        <p className="text-gray-600 mt-2">主办国：{tournament.hostCountry}</p>
        <div className="mt-6 flex gap-4">
          <a href={`/tournaments/${tournament.id}/schedule`} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">赛程</a>
          <a href={`/tournaments/${tournament.id}/standings`} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">积分榜</a>
          <a href={`/tournaments/${tournament.id}/bracket`} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">淘汰赛</a>
        </div>
      </div>
    </main>
  );
}
```

- [ ] **Step 3: 创建赛程页 app/tournaments/[id]/schedule/page.tsx（SSR）**

```tsx
// frontend/app/tournaments/[id]/schedule/page.tsx
import { fetchMatches } from '@/lib/bff';

export default async function SchedulePage({ params }: { params: { id: string } }) {
  let matches = [];
  let error = null;
  try {
    matches = await fetchMatches(Number(params.id));
  } catch (e) {
    error = e.message;
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-600 mb-2">加载失败</h2>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!matches || matches.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h2 className="text-xl font-bold text-gray-600">暂无赛程数据</h2>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">赛程</h1>
        <div className="space-y-3">
          {matches.map((m: any) => (
            <a key={m.id} href={`/matches/${m.id}`} className="block bg-white rounded-lg shadow p-4 hover:shadow-md transition">
              <div className="flex items-center justify-between">
                <div className="flex-1 text-right pr-4">
                  <span className="font-semibold">{m.homeTeam?.name}</span>
                </div>
                <div className="px-4 py-2 bg-gray-100 rounded">
                  {m.status === 'completed' ? (
                    <span className="font-bold">{m.homeScore} - {m.awayScore}</span>
                  ) : (
                    <span className="text-gray-500 text-sm">VS</span>
                  )}
                </div>
                <div className="flex-1 pl-4">
                  <span className="font-semibold">{m.awayTeam?.name}</span>
                </div>
              </div>
              <div className="text-center text-xs text-gray-500 mt-2">
                {new Date(m.matchDate).toLocaleString('zh-CN')} · {m.venue}
              </div>
            </a>
          ))}
        </div>
      </div>
    </main>
  );
}
```

- [ ] **Step 4: 创建积分榜页 app/tournaments/[id]/standings/page.tsx（SSR）**

```tsx
// frontend/app/tournaments/[id]/standings/page.tsx
import { fetchStandings } from '@/lib/bff';

export default async function StandingsPage({ params }: { params: { id: string } }) {
  let groups = [];
  let error = null;
  try {
    groups = await fetchStandings(Number(params.id));
  } catch (e) {
    error = e.message;
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-600 mb-2">加载失败</h2>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!groups || groups.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h2 className="text-xl font-bold text-gray-600">暂无积分数据</h2>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">小组积分榜</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {groups.map((g: any) => (
            <div key={g.groupName} className="bg-white rounded-lg shadow overflow-hidden">
              <div className="bg-blue-600 text-white px-4 py-2 font-semibold">小组 {g.groupName}</div>
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-2 text-left">球队</th>
                    <th className="px-2 py-2">赛</th>
                    <th className="px-2 py-2">胜</th>
                    <th className="px-2 py-2">平</th>
                    <th className="px-2 py-2">负</th>
                    <th className="px-2 py-2">进球</th>
                    <th className="px-2 py-2">失球</th>
                    <th className="px-2 py-2">净胜</th>
                    <th className="px-2 py-2 font-bold">分</th>
                  </tr>
                </thead>
                <tbody>
                  {g.standings.map((s: any, i: number) => (
                    <tr key={s.teamId} className={i < 2 ? 'bg-green-50' : ''}>
                      <td className="px-3 py-2 font-medium">{s.teamName}</td>
                      <td className="px-2 py-2 text-center">{s.played}</td>
                      <td className="px-2 py-2 text-center">{s.won}</td>
                      <td className="px-2 py-2 text-center">{s.drawn}</td>
                      <td className="px-2 py-2 text-center">{s.lost}</td>
                      <td className="px-2 py-2 text-center">{s.goalsFor}</td>
                      <td className="px-2 py-2 text-center">{s.goalsAgainst}</td>
                      <td className="px-2 py-2 text-center">{s.goalDifference}</td>
                      <td className="px-2 py-2 text-center font-bold">{s.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
```

- [ ] **Step 5: 创建淘汰赛页 app/tournaments/[id]/bracket/page.tsx（SSR）**

```tsx
// frontend/app/tournaments/[id]/bracket/page.tsx
import { fetchBracket } from '@/lib/bff';

const stageNames: Record<string, string> = {
  round32: '1/16 决赛',
  round16: '1/8 决赛',
  quarterfinal: '1/4 决赛',
  semifinal: '半决赛',
  thirdPlace: '季军赛',
  final: '决赛',
};

export default async function BracketPage({ params }: { params: { id: string } }) {
  let bracket = null;
  let error = null;
  try {
    bracket = await fetchBracket(Number(params.id));
  } catch (e) {
    error = e.message;
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-600 mb-2">加载失败</h2>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!bracket || Object.keys(bracket).length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h2 className="text-xl font-bold text-gray-600">暂无淘汰赛数据</h2>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">淘汰赛对阵图</h1>
        <div className="space-y-8">
          {Object.entries(bracket).map(([stage, matches]: [string, any]) => (
            <div key={stage}>
              <h2 className="text-lg font-semibold mb-3">{stageNames[stage] || stage}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {matches.map((m: any) => (
                  <a key={m.id} href={`/matches/${m.id}`} className="bg-white rounded-lg shadow p-4 hover:shadow-md transition">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium">{m.homeTeam?.name}</span>
                      <span className="font-bold">{m.homeScore ?? '-'}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-medium">{m.awayTeam?.name}</span>
                      <span className="font-bold">{m.awayScore ?? '-'}</span>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
```

- [ ] **Step 6: 提交**

```bash
git add frontend/app/
git commit -m "feat(frontend): 创建首页、赛事详情、赛程、积分榜、淘汰赛页面"
```

---

### Task 23: 创建比赛详情页（SSR + Client 组件）

**Files:**
- Create: `frontend/app/matches/[id]/page.tsx`
- Create: `frontend/components/PredictionForm.tsx`
- Create: `frontend/components/CommentList.tsx`

- [ ] **Step 1: 创建比赛详情页 app/matches/[id]/page.tsx**

```tsx
// frontend/app/matches/[id]/page.tsx
import { fetchMatch } from '@/lib/bff';
import { PredictionForm } from '@/components/PredictionForm';
import { CommentList } from '@/components/CommentList';

export default async function MatchPage({ params }: { params: { id: string } }) {
  let match = null;
  let error = null;
  try {
    match = await fetchMatch(Number(params.id));
  } catch (e) {
    error = e.message;
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-600 mb-2">加载失败</h2>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!match) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h2 className="text-xl font-bold text-gray-600">比赛不存在</h2>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* 比赛信息 */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex-1 text-center">
              <h2 className="text-xl font-bold">{match.homeTeam?.name}</h2>
            </div>
            <div className="px-8">
              {match.status === 'completed' ? (
                <div className="text-3xl font-bold">{match.homeScore} - {match.awayScore}</div>
              ) : (
                <div className="text-gray-500">VS</div>
              )}
            </div>
            <div className="flex-1 text-center">
              <h2 className="text-xl font-bold">{match.awayTeam?.name}</h2>
            </div>
          </div>
          <div className="text-center text-sm text-gray-500 mt-4">
            {new Date(match.matchDate).toLocaleString('zh-CN')} · {match.venue}
          </div>
        </div>

        {/* 预测表单（Client 组件） */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h3 className="text-lg font-bold mb-4">比分预测</h3>
          <PredictionForm matchId={match.id} matchStatus={match.status} />
        </div>

        {/* 评论列表（Client 组件） */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-bold mb-4">评论互动</h3>
          <CommentList matchId={match.id} />
        </div>
      </div>
    </main>
  );
}
```

- [ ] **Step 2: 提交**

```bash
git add frontend/app/matches/ frontend/components/
git commit -m "feat(frontend): 创建比赛详情页（SSR + Client 组件）"
```

---

## 阶段六：前端交互组件（四态覆盖）

### Task 24: 创建 PredictionForm 组件（四态）

**Files:**
- Create: `frontend/components/PredictionForm.tsx`

- [ ] **Step 1: 创建 PredictionForm 组件**

```tsx
// frontend/components/PredictionForm.tsx
'use client';

import { useState, useEffect } from 'react';

interface PredictionFormProps {
  matchId: number;
  matchStatus: string;
}

export function PredictionForm({ matchId, matchStatus }: PredictionFormProps) {
  const [loading, setLoading] = useState(true);
  const [prediction, setPrediction] = useState<{ homeScore: number; awayScore: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [homeScore, setHomeScore] = useState('');
  const [awayScore, setAwayScore] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // 获取 token
  const getToken = () => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('token');
  };

  // 加载用户预测
  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    fetch(`/api/matches/${matchId}/predictions`, {
      headers: { 'Authorization': `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(data => {
        if (data && data.id) {
          setPrediction(data);
          setHomeScore(String(data.homeScore));
          setAwayScore(String(data.awayScore));
        }
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [matchId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = getToken();
    if (!token) {
      setError('请先登录');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/matches/${matchId}/predictions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ homeScore: Number(homeScore), awayScore: Number(awayScore) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '提交失败');
      setPrediction(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    const token = getToken();
    if (!token) return;
    try {
      await fetch(`/api/matches/${matchId}/predictions`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      setPrediction(null);
      setHomeScore('');
      setAwayScore('');
    } catch (err) {
      setError(err.message);
    }
  };

  // 加载态
  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // 未登录
  if (!getToken()) {
    return (
      <div className="text-center py-4">
        <p className="text-gray-600">请先<a href="/login" className="text-blue-600 underline">登录</a>后进行预测</p>
      </div>
    );
  }

  // 比赛已开始
  if (matchStatus !== 'scheduled') {
    return (
      <div className="text-center py-4">
        <p className="text-gray-600">比赛已开始，预测已锁定</p>
        {prediction && (
          <p className="mt-2 text-sm">你的预测：{prediction.homeScore} - {prediction.awayScore}</p>
        )}
      </div>
    );
  }

  // 错误态
  if (error) {
    return (
      <div className="text-center py-4">
        <p className="text-red-600 mb-2">{error}</p>
        <button onClick={() => setError(null)} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
          重试
        </button>
      </div>
    );
  }

  // 成功态（有预测）
  if (prediction) {
    return (
      <div>
        <div className="flex items-center gap-4 mb-4">
          <span className="text-lg font-bold">{prediction.homeScore}</span>
          <span className="text-gray-500">-</span>
          <span className="text-lg font-bold">{prediction.awayScore}</span>
          <span className="text-green-600 text-sm ml-2">✓ 已提交</span>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { setPrediction(null); }} className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300">
            修改
          </button>
          <button onClick={handleDelete} className="px-4 py-2 bg-red-100 text-red-700 rounded hover:bg-red-200">
            删除
          </button>
        </div>
      </div>
    );
  }

  // 空态（无预测，显示表单）
  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-4">
      <input
        type="number"
        min="0"
        max="20"
        value={homeScore}
        onChange={e => setHomeScore(e.target.value)}
        placeholder="主队"
        required
        className="w-20 px-3 py-2 border rounded text-center"
      />
      <span className="text-gray-500">-</span>
      <input
        type="number"
        min="0"
        max="20"
        value={awayScore}
        onChange={e => setAwayScore(e.target.value)}
        placeholder="客队"
        required
        className="w-20 px-3 py-2 border rounded text-center"
      />
      <button
        type="submit"
        disabled={submitting}
        className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
      >
        {submitting ? '提交中...' : '提交预测'}
      </button>
    </form>
  );
}
```

- [ ] **Step 2: 提交**

```bash
git add frontend/components/PredictionForm.tsx
git commit -m "feat(frontend): 创建 PredictionForm 组件（四态覆盖）"
```

---

### Task 25: 创建 CommentList 组件（四态）

**Files:**
- Create: `frontend/components/CommentList.tsx`

- [ ] **Step 1: 创建 CommentList 组件**

```tsx
// frontend/components/CommentList.tsx
'use client';

import { useState, useEffect } from 'react';

interface CommentListProps {
  matchId: number;
}

interface Comment {
  id: number;
  content: string;
  userId: number;
  username?: string;
  parentId: number | null;
  replies: Comment[];
  createdAt: string;
}

export function CommentList({ matchId }: CommentListProps) {
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState<Comment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const getToken = () => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('token');
  };

  const loadComments = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/matches/${matchId}/comments`);
      const data = await res.json();
      setComments(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComments();
  }, [matchId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = getToken();
    if (!token) {
      setError('请先登录');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/matches/${matchId}/comments`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '发表失败');
      setContent('');
      await loadComments();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId: number) => {
    const token = getToken();
    if (!token) return;
    try {
      await fetch(`/api/comments/${commentId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      await loadComments();
    } catch (err) {
      setError(err.message);
    }
  };

  const renderComment = (comment: Comment, isReply = false) => (
    <div key={comment.id} className={`${isReply ? 'ml-8 mt-3' : 'mt-4'} border-l-2 border-gray-200 pl-4`}>
      <div className="flex items-center gap-2 mb-1">
        <span className="font-medium text-sm">{comment.username || `用户${comment.userId}`}</span>
        <span className="text-xs text-gray-400">{new Date(comment.createdAt).toLocaleString('zh-CN')}</span>
      </div>
      <p className="text-gray-700 text-sm">{comment.content}</p>
      <button
        onClick={() => handleDelete(comment.id)}
        className="text-xs text-red-500 mt-1 hover:underline"
      >
        删除
      </button>
      {comment.replies && comment.replies.length > 0 && (
        <div>{comment.replies.map(r => renderComment(r, true))}</div>
      )}
    </div>
  );

  // 加载态
  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map(i => (
          <div key={i} className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          </div>
        ))}
      </div>
    );
  }

  // 错误态
  if (error) {
    return (
      <div className="text-center py-4">
        <p className="text-red-600 mb-2">{error}</p>
        <button onClick={loadComments} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
          重试
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* 评论输入框 */}
      {getToken() ? (
        <form onSubmit={handleSubmit} className="mb-6">
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="发表评论..."
            required
            className="w-full px-3 py-2 border rounded resize-none"
            rows={3}
          />
          <button
            type="submit"
            disabled={submitting}
            className="mt-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? '发表中...' : '发表'}
          </button>
        </form>
      ) : (
        <p className="text-gray-600 mb-4">请先<a href="/login" className="text-blue-600 underline">登录</a>后评论</p>
      )}

      {/* 空态 */}
      {comments.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500">暂无评论，快来发表第一条评论吧！</p>
        </div>
      ) : (
        /* 成功态 */
        <div>{comments.map(c => renderComment(c))}</div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: 提交**

```bash
git add frontend/components/CommentList.tsx
git commit -m "feat(frontend): 创建 CommentList 组件（四态覆盖）"
```

---

### Task 26: 创建 FavoriteButton 组件（四态）

**Files:**
- Create: `frontend/components/FavoriteButton.tsx`

- [ ] **Step 1: 创建 FavoriteButton 组件**

```tsx
// frontend/components/FavoriteButton.tsx
'use client';

import { useState, useEffect } from 'react';

interface FavoriteButtonProps {
  teamId: number;
}

export function FavoriteButton({ teamId }: FavoriteButtonProps) {
  const [loading, setLoading] = useState(true);
  const [favorited, setFavorited] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getToken = () => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('token');
  };

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    // 检查是否已收藏（通过获取收藏列表）
    fetch('/api/favorites', {
      headers: { 'Authorization': `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setFavorited(data.some((t: any) => t.id === teamId));
        }
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [teamId]);

  const toggleFavorite = async () => {
    const token = getToken();
    if (!token) {
      setError('请先登录');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      if (favorited) {
        await fetch(`/api/teams/${teamId}/favorite`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` },
        });
        setFavorited(false);
      } else {
        await fetch(`/api/teams/${teamId}/favorite`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` },
        });
        setFavorited(true);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (error) {
    return (
      <div>
        <button onClick={() => setError(null)} className="text-sm text-red-500 hover:underline">
          {error}（点击重试）
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={toggleFavorite}
      disabled={loading}
      className={`px-4 py-2 rounded font-medium transition ${
        favorited
          ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
      } disabled:opacity-50`}
    >
      {loading ? '...' : favorited ? '★ 已收藏' : '☆ 收藏'}
    </button>
  );
}
```

- [ ] **Step 2: 提交**

```bash
git add frontend/components/FavoriteButton.tsx
git commit -m "feat(frontend): 创建 FavoriteButton 组件（四态覆盖）"
```

---

### Task 27: 创建球队详情页、用户中心、登录注册页

**Files:**
- Create: `frontend/app/teams/[id]/page.tsx`
- Create: `frontend/app/dashboard/page.tsx`
- Create: `frontend/app/login/page.tsx`
- Create: `frontend/app/register/page.tsx`

- [ ] **Step 1: 创建球队详情页 app/teams/[id]/page.tsx**

```tsx
// frontend/app/teams/[id]/page.tsx
import { fetchTeam } from '@/lib/bff';
import { FavoriteButton } from '@/components/FavoriteButton';

export default async function TeamPage({ params }: { params: { id: string } }) {
  let team = null;
  let error = null;
  try {
    team = await fetchTeam(Number(params.id));
  } catch (e) {
    error = e.message;
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-600 mb-2">加载失败</h2>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!team) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h2 className="text-xl font-bold text-gray-600">球队不存在</h2>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">{team.name}</h1>
              <p className="text-gray-600 mt-1">代码：{team.code}</p>
            </div>
            <FavoriteButton teamId={team.id} />
          </div>
          {team.tournaments && team.tournaments.length > 0 && (
            <div className="mt-6">
              <h2 className="text-lg font-semibold mb-3">参赛记录</h2>
              <div className="space-y-2">
                {team.tournaments.map((t: any) => (
                  <a key={t.id} href={`/tournaments/${t.id}`} className="block p-3 bg-gray-50 rounded hover:bg-gray-100">
                    <span className="font-medium">{t.name}</span>
                    <span className="text-sm text-gray-500 ml-2">小组 {t.groupName}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
```

- [ ] **Step 2: 创建登录页 app/login/page.tsx**

```tsx
// frontend/app/login/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '登录失败');
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      router.push('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white rounded-lg shadow p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold mb-6 text-center">登录</h1>
        {error && <div className="bg-red-50 text-red-600 p-3 rounded mb-4">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">邮箱</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
              className="w-full px-3 py-2 border rounded" />
          </div>
          <div className="mb-6">
            <label className="block text-sm font-medium mb-1">密码</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required
              className="w-full px-3 py-2 border rounded" />
          </div>
          <button type="submit" disabled={loading}
            className="w-full py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50">
            {loading ? '登录中...' : '登录'}
          </button>
        </form>
        <p className="text-center mt-4 text-sm text-gray-600">
          没有账号？<a href="/register" className="text-blue-600 underline">注册</a>
        </p>
      </div>
    </main>
  );
}
```

- [ ] **Step 3: 创建注册页 app/register/page.tsx**

```tsx
// frontend/app/register/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '注册失败');
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      router.push('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white rounded-lg shadow p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold mb-6 text-center">注册</h1>
        {error && <div className="bg-red-50 text-red-600 p-3 rounded mb-4">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">用户名</label>
            <input type="text" value={username} onChange={e => setUsername(e.target.value)} required
              className="w-full px-3 py-2 border rounded" />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">邮箱</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
              className="w-full px-3 py-2 border rounded" />
          </div>
          <div className="mb-6">
            <label className="block text-sm font-medium mb-1">密码</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required
              className="w-full px-3 py-2 border rounded" />
          </div>
          <button type="submit" disabled={loading}
            className="w-full py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50">
            {loading ? '注册中...' : '注册'}
          </button>
        </form>
        <p className="text-center mt-4 text-sm text-gray-600">
          已有账号？<a href="/login" className="text-blue-600 underline">登录</a>
        </p>
      </div>
    </main>
  );
}
```

- [ ] **Step 4: 创建用户中心页 app/dashboard/page.tsx**

```tsx
// frontend/app/dashboard/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const [user, setUser] = useState(null);
  const [predictions, setPredictions] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    if (!token || !userStr) {
      router.push('/login');
      return;
    }
    setUser(JSON.parse(userStr));

    Promise.all([
      fetch('/api/predictions', { headers: { 'Authorization': `Bearer ${token}` } })
        .then(res => res.json()),
      fetch('/api/favorites', { headers: { 'Authorization': `Bearer ${token}` } })
        .then(res => res.json()),
    ])
      .then(([preds, favs]) => {
        setPredictions(preds);
        setFavorites(favs);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-2">{error}</p>
          <button onClick={() => window.location.reload()} className="px-4 py-2 bg-blue-600 text-white rounded">
            重试
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">用户中心</h1>
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-lg font-semibold mb-3">我的预测 ({predictions.length})</h2>
          {predictions.length === 0 ? (
            <p className="text-gray-500">暂无预测记录</p>
          ) : (
            <div className="space-y-2">
              {predictions.map((p: any) => (
                <div key={p.id} className="flex justify-between p-3 bg-gray-50 rounded">
                  <span>{p.match?.homeTeam?.name} vs {p.match?.awayTeam?.name}</span>
                  <span className="font-bold">{p.homeScore} - {p.awayScore}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-3">我的收藏 ({favorites.length})</h2>
          {favorites.length === 0 ? (
            <p className="text-gray-500">暂无收藏球队</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {favorites.map((t: any) => (
                <a key={t.id} href={`/teams/${t.id}`} className="p-3 bg-gray-50 rounded text-center hover:bg-gray-100">
                  {t.name}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
```

- [ ] **Step 5: 提交**

```bash
git add frontend/app/teams/ frontend/app/dashboard/ frontend/app/login/ frontend/app/register/
git commit -m "feat(frontend): 创建球队详情、用户中心、登录注册页面"
```

---

## 阶段七：MCP 服务器

### Task 28: 初始化 MCP 服务器项目

**Files:**
- Create: `mcp-server/package.json`
- Create: `mcp-server/tsconfig.json`
- Create: `mcp-server/src/index.ts`

- [ ] **Step 1: 创建项目并安装依赖**

```bash
cd "C:\Users\yuexi\Desktop\web开发大作业"
mkdir mcp-server
cd mcp-server
npm init -y
npm install @modelcontextprotocol/sdk
npm install --save-dev typescript @types/node
```

- [ ] **Step 2: 创建 tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "moduleResolution": "node",
    "esModuleInterop": true,
    "outDir": "./dist",
    "strict": true,
    "skipLibCheck": true,
    "resolveJsonModule": true
  },
  "include": ["src/**/*"]
}
```

- [ ] **Step 3: 提交**

```bash
git add mcp-server/
git commit -m "feat(mcp): 初始化 MCP 服务器项目"
```

---

### Task 29: 实现 MCP 工具

**Files:**
- Create: `mcp-server/src/index.ts`

- [ ] **Step 1: 创建 MCP 服务器主文件**

```typescript
// mcp-server/src/index.ts
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001';

async function apiCall(path: string, options?: RequestInit & { token?: string }) {
  const { token, ...init } = options || {};
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...init?.headers,
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${BACKEND_URL}${path}`, { ...init, headers });
  return res.json();
}

const tools = [
  {
    name: 'list_tournaments',
    description: '列出所有世界杯赛事',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'get_schedule',
    description: '获取赛事赛程',
    inputSchema: {
      type: 'object',
      properties: {
        tournamentId: { type: 'number' },
        stage: { type: 'string' },
      },
      required: ['tournamentId'],
    },
  },
  {
    name: 'get_standings',
    description: '获取小组积分榜',
    inputSchema: {
      type: 'object',
      properties: {
        tournamentId: { type: 'number' },
        group: { type: 'string' },
      },
      required: ['tournamentId'],
    },
  },
  {
    name: 'get_bracket',
    description: '获取淘汰赛对阵图',
    inputSchema: {
      type: 'object',
      properties: { tournamentId: { type: 'number' } },
      required: ['tournamentId'],
    },
  },
  {
    name: 'get_match_detail',
    description: '获取比赛详情',
    inputSchema: {
      type: 'object',
      properties: { matchId: { type: 'number' } },
      required: ['matchId'],
    },
  },
  {
    name: 'make_prediction',
    description: '提交比分预测',
    inputSchema: {
      type: 'object',
      properties: {
        matchId: { type: 'number' },
        homeScore: { type: 'number' },
        awayScore: { type: 'number' },
        authToken: { type: 'string' },
      },
      required: ['matchId', 'homeScore', 'awayScore', 'authToken'],
    },
  },
  {
    name: 'get_predictions',
    description: '获取用户预测列表',
    inputSchema: {
      type: 'object',
      properties: {
        authToken: { type: 'string' },
        tournamentId: { type: 'number' },
      },
      required: ['authToken'],
    },
  },
];

const server = new Server(
  { name: 'worldcup-mcp', version: '1.0.0' },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools }));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  try {
    let result;
    switch (name) {
      case 'list_tournaments':
        result = await apiCall('/api/v1/tournaments');
        break;
      case 'get_schedule':
        result = await apiCall(`/api/v1/tournaments/${args.tournamentId}/matches${args.stage ? '?stage=' + args.stage : ''}`);
        break;
      case 'get_standings':
        result = await apiCall(`/api/v1/tournaments/${args.tournamentId}/standings${args.group ? '?group=' + args.group : ''}`);
        break;
      case 'get_bracket':
        result = await apiCall(`/api/v1/tournaments/${args.tournamentId}/bracket`);
        break;
      case 'get_match_detail':
        result = await apiCall(`/api/v1/matches/${args.matchId}`);
        break;
      case 'make_prediction':
        result = await apiCall(`/api/v1/matches/${args.matchId}/predictions`, {
          method: 'POST',
          body: JSON.stringify({ homeScore: args.homeScore, awayScore: args.awayScore }),
          token: args.authToken,
        });
        break;
      case 'get_predictions':
        result = await apiCall(`/api/v1/predictions${args.tournamentId ? '?tournamentId=' + args.tournamentId : ''}`, {
          token: args.authToken,
        });
        break;
      default:
        throw new Error(`未知工具: ${name}`);
    }
    return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
  } catch (error) {
    return { content: [{ type: 'text', text: `错误: ${error.message}` }] };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('World Cup MCP Server running on stdio');
}

main().catch(console.error);
```

- [ ] **Step 2: 更新 package.json scripts**

```json
{
  "scripts": {
    "build": "tsc",
    "dev": "tsc && node dist/index.js",
    "start": "node dist/index.js"
  }
}
```

- [ ] **Step 3: 提交**

```bash
git add mcp-server/
git commit -m "feat(mcp): 实现 MCP 工具（7个工具接入 WorkBuddy）"
```

---

## 阶段八：集成与最终验证

### Task 30: 创建 README 和启动脚本

**Files:**
- Create: `README.md`
- Create: `start-dev.sh` / `start-dev.ps1`

- [ ] **Step 1: 创建 README.md**

```markdown
# 世界杯赛事信息与互动预测平台

## 项目结构
- `frontend/` — Next.js 前端（端口 3000）
- `backend/` — Midway.js 后端（端口 3001）
- `mcp-server/` — MCP 服务器（接入 WorkBuddy）

## 快速启动

### 后端
cd backend && npm install && npm run dev

### 前端
cd frontend && npm install && npm run dev

### MCP 服务器
cd mcp-server && npm install && npm run build

## WorkBuddy 配置
在 WorkBuddy 中添加 MCP 服务器配置：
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

- [ ] **Step 2: 提交**

```bash
git add README.md
git commit -m "docs: 创建项目 README"
```

---

### Task 31: 最终验证

- [ ] **Step 1: 启动后端，验证 API**

```bash
cd backend && npm run dev
# 验证 http://localhost:3001/api/v1/tournaments 返回赛事数据
# 验证 http://localhost:3001/openapi 返回 OpenAPI spec
```

- [ ] **Step 2: 启动前端，验证页面**

```bash
cd frontend && npm run dev
# 验证首页、赛程、积分榜、淘汰赛页面正常渲染
# 验证预测表单、评论、收藏四态覆盖
```

- [ ] **Step 3: 运行后端测试**

```bash
cd backend && npm run test
# 验证并发测试通过
```

- [ ] **Step 4: 构建 MCP 服务器并验证**

```bash
cd mcp-server && npm run build
# 验证 MCP 服务器可启动
```

- [ ] **Step 5: 最终提交**

```bash
git add -A
git commit -m "chore: 最终验证完成"
```
