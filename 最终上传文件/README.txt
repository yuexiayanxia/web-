================================================================================
  世界杯赛事信息与互动预测平台 — README.txt
================================================================================


仓库地址
================================================================================

  https://github.com/yuexiayanxia/web-

镜像启动方式
================================================================================

  前置条件：安装 Docker Desktop，平台 linux/amd64

  步骤：
    1. 将"2-X64运行产物包"文件夹中的所有文件复制到仓库根目录
    2. 在仓库根目录执行：
         chmod +x 启动.sh
         ./启动.sh

  或手动执行：
     docker compose up -d --build

  启动后：
    前端:       http://localhost:3000
    后端 API:   http://localhost:3001/api/v1/tournaments
    Swagger UI: http://localhost:3001/swagger-ui

  管理员账户：admin / admin123456

  停止服务：docker compose down

  本地开发（不使用 Docker）：
    终端1: cd backend  && npm install && npm run dev    # 端口 3001
    终端2: cd frontend && npm install && npm run dev    # 端口 3000

  自动化验证：
    cd backend  && npm run check    # typecheck + build + test (65/65 passed)
    cd frontend && npm run check    # format+lint+typecheck+test+build (9/9, 0 errors)

课程印象最深内容
================================================================================

  一、并发一致性的三层防护设计

    比分预测是一个典型的有限资源并发场景：同一用户对同一场比赛只能保留
    一条有效预测，且开赛后禁止修改。

    在 sql.js 不支持悲观锁 (SELECT FOR UPDATE) 的限制下，设计了三层防护：

      第一层（数据库）: prediction 表设置 UNIQUE(user_id, match_id) 复合索引，
      从数据库层面杜绝重复记录。

      第二层（服务层）: 使用 EntityManager.transaction() 将"检查比赛状态→
      插入/更新预测"包装为原子操作。

      第三层（业务层）: match.status !== 'scheduled' 时抛出 PREDICTION_LOCKED，
      开赛后禁止任何修改。

    通过 vitest 的 Promise.all 模拟 10 并发请求，验证真实 HTTP 场景下的并发
    行为。这让我理解了乐观并发控制与悲观锁的工程权衡，以及数据库约束作为
    最后一道防线的设计价值。


  二、MidwayJS 依赖注入的作用域限制

    PredictionService 标注了 @Scope(Request)（请求作用域），同时通过
    @Inject() 注入 DataSource。但 DataSource 在 IoC 容器中是单例
    (Singleton)，不能注入到请求作用域的服务中。排查过程中通过添加调试
    日志逐层确认：服务已实例化→DataSource 属性为 undefined→DI 链中断。
    最终用 Repository.manager.transaction() 替代直接 DataSource 注入，
    避免跨作用域依赖。这是对 IoC 容器作用域规则的深刻实践。


  三、Koa-router 路由匹配冲突排查

    GET /matches/:id/predictions 返回 404，而 POST 同路径正常返回 200。
    通过逐条测试 + stderr 日志追踪，发现 MidwayJS 的 WebRouterService 在
    注册 GET /matches/:id 和 GET /matches/:id/predictions 时存在匹配优先
    权问题。将 GET 路由参数改为 :matchId 解决冲突。同时发现 MidwayJS 将
    控制器返回的 null 默认为 404，需显式设置 ctx.body = JSON.stringify(null)。
