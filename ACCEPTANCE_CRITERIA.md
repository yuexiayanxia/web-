# 验收标准追踪表 (Acceptance Criteria Traceability)

每条核心功能对应 OpenAPI 契约中的 AC 编号，并通过自动化测试验证。

## 1. 用户认证 (Auth)

| AC 编号 | 功能 | 测试覆盖 | 状态 |
|---------|------|---------|------|
| AC-AUTH-01 | 注册新用户成功 | API Contract | ✅ |
| AC-AUTH-02 | 拒绝重复用户名 | API Contract | ✅ |
| AC-AUTH-03 | 拒绝缺少必填字段 | API Contract | ✅ |
| AC-AUTH-04 | 正确凭据登录成功 | API Contract | ✅ |
| AC-AUTH-05 | 拒绝错误密码 | API Contract | ✅ |
| AC-AUTH-06 | 拒绝不存在邮箱 | API Contract | ✅ |
| AC-AUTH-07 | 有效 Token 获取用户信息 | API Contract | ✅ |
| AC-AUTH-08 | 无 Token 被拒绝 | API Contract | ✅ |
| AC-AUTH-09 | 无效 Token 被拒绝 | API Contract | ✅ |

## 2. 赛事浏览 (Tournaments)

| AC 编号 | 功能 | 测试覆盖 | 状态 |
|---------|------|---------|------|
| AC-TOUR-01 | 获取赛事列表 | API Contract | ✅ |
| AC-TOUR-02 | 获取赛事详情 | API Contract | ✅ |
| AC-TOUR-03 | 不存在赛事返回 404 | API Contract | ✅ |
| AC-TOUR-04 | 获取赛事球队与分组 | API Contract | ✅ |

## 3. 比赛与赛程 (Matches)

| AC 编号 | 功能 | 测试覆盖 | 状态 |
|---------|------|---------|------|
| AC-MATCH-01 | 获取赛事比赛列表 | API Contract | ✅ |
| AC-MATCH-02 | 按阶段筛选比赛 | API Contract | ✅ |
| AC-MATCH-03 | 按小组筛选比赛 | API Contract | ✅ |
| AC-MATCH-04 | 获取比赛详情 | API Contract | ✅ |
| AC-MATCH-05 | 不存在比赛返回 404 | API Contract | ✅ |

## 4. 积分榜 (Standings)

| AC 编号 | 功能 | 测试覆盖 | 状态 |
|---------|------|---------|------|
| AC-STAND-01 | 获取积分榜 | API Contract | ✅ |
| AC-STAND-02 | 按小组筛选积分榜 | API Contract | ✅ |

## 5. 淘汰赛对阵图 (Bracket)

| AC 编号 | 功能 | 测试覆盖 | 状态 |
|---------|------|---------|------|
| AC-BRACKET-01 | 获取淘汰赛对阵图（含 bracketPosition 排序） | API Contract | ✅ |

## 6. 球队信息 (Teams)

| AC 编号 | 功能 | 测试覆盖 | 状态 |
|---------|------|---------|------|
| AC-TEAM-01 | 获取球队详情及参赛记录 | API Contract | ✅ |
| AC-TEAM-02 | 不存在球队返回 404 | API Contract | ✅ |

## 7. 比分预测 (Predictions) — 并发安全

| AC 编号 | 功能 | 测试覆盖 | 状态 |
|---------|------|---------|------|
| AC-PRED-01 | 未认证用户被拒绝 | API Contract | ✅ |
| AC-PRED-02 | 已开赛比赛拒绝预测 (PREDICTION_LOCKED) | API Contract | ✅ |
| AC-PRED-03 | 获取当前用户对某场比赛的预测 | API Contract | ✅ |
| AC-PRED-04 | 获取用户所有预测列表 | API Contract | ✅ |
| AC-PRED-05 | 无 Token 获取预测列表被拒 | API Contract | ✅ |
| AC-CONC-02 | 并发预测不产生重复记录 | Concurrency Test | ✅ |

## 8. 评论互动 (Comments)

| AC 编号 | 功能 | 测试覆盖 | 状态 |
|---------|------|---------|------|
| AC-COMMENT-01 | 已认证用户发表评论 | API Contract | ✅ |
| AC-COMMENT-02 | 未认证用户被拒绝 | API Contract | ✅ |
| AC-COMMENT-03 | 拒绝空内容评论 | API Contract | ✅ |
| AC-COMMENT-04 | 获取比赛评论列表 | API Contract | ✅ |
| AC-COMMENT-05 | 删除自己的评论 | API Contract | ✅ |
| AC-COMMENT-06 | 删除不存在评论返回错误 | API Contract | ✅ |
| AC-CONC-04 | 并发评论不丢失数据 | Concurrency Test | ✅ |

## 9. 收藏比赛 (Favorites)

| AC 编号 | 功能 | 测试覆盖 | 状态 |
|---------|------|---------|------|
| AC-FAV-01 | 收藏比赛 | API Contract | ✅ |
| AC-FAV-02 | 未认证用户被拒绝 | API Contract | ✅ |
| AC-FAV-03 | 获取收藏列表 | API Contract | ✅ |
| AC-FAV-04 | 取消收藏 | API Contract | ✅ |
| AC-CONC-01 | 并发收藏不产生重复记录 | Concurrency Test | ✅ |

## 10. 管理员功能 (Admin)

| AC 编号 | 功能 | 测试覆盖 | 状态 |
|---------|------|---------|------|
| AC-ADMIN-01 | 非管理员被拒绝 (403) | API Contract | ✅ |
| AC-ADMIN-02 | 未认证用户被拒绝 (401) | API Contract | ✅ |

## 11. 业务规则测试 (Service Tests)

| BR 编号 | 规则 | 测试覆盖 | 状态 |
|---------|------|---------|------|
| BR-AUTH-01-05 | 注册/登录边界条件 | Service Test | ✅ |
| BR-PRED-01-03 | 预测锁定/删除规则 | Service Test | ✅ |
| BR-COMMENT-01-04 | 评论所有权/嵌套回复 | Service Test | ✅ |
| BR-FAV-01-04 | 收藏幂等性/取消 | Service Test | ✅ |
| BR-ADMIN-01-02 | 管理员权限 | Service Test | ✅ |

## 12. 响应规范

| AC 编号 | 规范 | 测试覆盖 | 状态 |
|---------|------|---------|------|
| AC-HEADER-01 | Content-Type: application/json | API Contract | ✅ |
| AC-HEADER-02 | X-Request-Id 响应头 | API Contract | ✅ |
| AC-HEADER-03 | 回显自定义 X-Request-Id | API Contract | ✅ |
| AC-CONC-03 | 并发注册不产生重复 | Concurrency Test | ✅ |

---

**统计**：共 65 个自动化测试覆盖 12 个功能模块，所有测试通过 (65/65)。
