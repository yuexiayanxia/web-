import { Middleware, IMiddleware, Inject } from '@midwayjs/core';
import { JwtService } from '@midwayjs/jwt';
import { JwtPayload, BizError } from '../interface';

@Middleware()
export class AuthMiddleware implements IMiddleware<any, any> {
  @Inject()
  jwtService: JwtService;

  static getName(): string {
    return 'AUTH';
  }

  resolve() {
    return async (ctx: any, next: any) => {
      const authHeader = ctx.headers['authorization'];
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new BizError('UNAUTHORIZED', '未提供认证令牌');
      }
      const token = authHeader.substring(7);
      try {
        const payload = await this.jwtService.verify(token);
        ctx.user = payload as unknown as JwtPayload;
      } catch (err) {
        throw new BizError('UNAUTHORIZED', '认证令牌无效或已过期');
      }
      await next();
    };
  }
}

@Middleware()
export class AdminMiddleware implements IMiddleware<any, any> {
  resolve() {
    return async (ctx: any, next: any) => {
      if (!ctx.user || ctx.user.role !== 'admin') {
        throw new BizError('FORBIDDEN', '权限不足，需要管理员权限');
      }
      await next();
    };
  }
}
