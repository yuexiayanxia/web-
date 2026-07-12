# 世界杯赛事信息与互动预测平台

## 项目结构
- `frontend/` — Next.js 前端（端口 3000）
- `backend/` — Midway.js 后端（端口 3001）
- `mcp-server/` — MCP 服务器（接入 WorkBuddy）

## 快速启动

### 1. 后端
```bash
cd backend
npm install
npx ts-node src/app.ts
```
后端运行在 http://localhost:3001

### 2. 前端
```bash
cd frontend
npm install
npm run dev
```
前端运行在 http://localhost:3000

### 3. MCP 服务器
```bash
cd mcp-server
npm install
npm run build
```

## WorkBuddy 配置

在 WorkBuddy 中添加 MCP 服务器配置：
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

## 功能列表
- 赛程浏览、球队信息
- 积分榜/淘汰赛图
- 比分预测（含并发防护）
- 比赛结果录入（管理员）
- 用户收藏
- 评论互动

## 数据来源
- 2014 巴西世界杯（完整数据，64 场比赛）
- 2018 俄罗斯世界杯（完整数据，64 场比赛）
- 2022 卡塔尔世界杯（完整数据，64 场比赛）
- 2026 北美世界杯（进行中，不编造数据）

## 技术栈
- 前端：Next.js 16 + React 19 + TailwindCSS 4 + TypeScript
- 后端：Midway.js + TypeORM + SQLite (sql.js) + JWT
- MCP：@modelcontextprotocol/sdk

## 管理员账户
- 用户名：admin
- 密码：admin123456
