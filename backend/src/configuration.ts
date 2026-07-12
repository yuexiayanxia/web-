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

  onError(err: Error, ctx: any) {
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
