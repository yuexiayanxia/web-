import { Middleware, IMiddleware } from '@midwayjs/core';
import { randomUUID } from 'crypto';

@Middleware()
export class RequestLogMiddleware implements IMiddleware<any, any> {
  static getName(): string {
    return 'REQUEST_LOG';
  }

  resolve() {
    return async (ctx: any, next: any) => {
      const requestId = ctx.headers['x-request-id'] || randomUUID();
      ctx.requestId = requestId;
      ctx.set('X-Request-Id', requestId);

      const start = Date.now();
      const { method, url } = ctx;

      try {
        await next();
      } finally {
        const duration = Date.now() - start;
        const status = ctx.status;
        const level = status >= 500 ? 'error' : status >= 400 ? 'warn' : 'info';
        const msg = `${method} ${url} ${status} ${duration}ms`;
        if (level === 'error') {
          console.error(JSON.stringify({
            requestId, method, url, status, duration, level: 'error'
          }));
        } else if (level === 'warn') {
          console.warn(JSON.stringify({
            requestId, method, url, status, duration, level: 'warn'
          }));
        } else {
          console.log(JSON.stringify({
            requestId, method, url, status, duration, level: 'info'
          }));
        }
      }
    };
  }
}
