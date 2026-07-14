import { Configuration, App, IMidwayContainer } from '@midwayjs/core';
import * as koa from '@midwayjs/koa';
import * as typeorm from '@midwayjs/typeorm';
import * as validate from '@midwayjs/validate';
import * as jwt from '@midwayjs/jwt';
import * as swagger from '@midwayjs/swagger';
import { TypeORMDataSourceManager } from '@midwayjs/typeorm';
import { DataSource } from 'typeorm';
import { join } from 'path';
import { runSeed } from './migration/seed';
import { BizError } from './interface';
import './middleware/request-log.middleware';

@Configuration({
  imports: [
    koa,
    typeorm,
    validate,
    jwt,
    swagger,
  ],
  importConfigs: [join(__dirname, './config')],
})
export class ContainerLifeCycle {
  @App()
  app: any;

  async onReady(container: IMidwayContainer) {
    // Register global request-log & X-Request-Id middleware (outermost)
    const koaApp = this.app;
    koaApp.use(async (ctx: any, next: any) => {
      const crypto = await import('crypto');
      const requestId = (ctx.headers['x-request-id'] as string) || crypto.randomUUID();
      ctx.set('X-Request-Id', requestId);
      const start = Date.now();
      await next();
      const duration = Date.now() - start;
      const level = ctx.status >= 500 ? 'error' : ctx.status >= 400 ? 'warn' : 'info';
      console.log(JSON.stringify({ requestId, method: ctx.method, url: ctx.url, status: ctx.status, duration, level }));
    });

    try {
      const dsManager = container.get(TypeORMDataSourceManager);
      const dataSource = dsManager.getDataSource('default') as unknown as DataSource;
      if (dataSource) {
        await runSeed(dataSource);
        console.log('[Seed] 数据库初始化完成');
      } else {
        console.error('[Seed] DataSource 未找到');
      }
    } catch (err: any) {
      console.error('[Seed] 种子化失败:', err.message);
    }
  }
}
