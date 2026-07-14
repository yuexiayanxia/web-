import { Controller, Post, Get, Body, Inject, REQUEST_CTX_KEY } from '@midwayjs/core';
import { AuthService } from '../service/auth.service';
import { AuthMiddleware } from '../middleware/auth.middleware';

@Controller('/api/v1/auth')
export class AuthController {
  @Inject()
  authService: AuthService;

  @Inject(REQUEST_CTX_KEY)
  ctx: any;

  @Post('/register')
  async register(@Body() body: { username: string; email: string; password: string }) {
    return this.authService.register(body.username, body.email, body.password);
  }

  @Post('/login')
  async login(@Body() body: { email: string; password: string }) {
    return this.authService.login(body.email, body.password);
  }

  @Get('/me', { middleware: [AuthMiddleware] })
  async me() {
    return await this.authService.getUserById(this.ctx.user.userId);
  }
}
