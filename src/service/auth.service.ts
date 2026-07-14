import { Provide, Scope, ScopeEnum, Inject } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@midwayjs/jwt';
import { User } from '../entity/user.entity';
import { BizError, JwtPayload } from '../interface';

@Provide()
@Scope(ScopeEnum.Request)
export class AuthService {
  @InjectEntityModel(User)
  userModel: Repository<User>;

  @Inject()
  jwtService: JwtService;

  async register(username: string, email: string, password: string) {
    // Validate required fields
    if (!username || !email || !password) {
      throw new BizError('VALIDATION_ERROR', '用户名、邮箱和密码为必填项');
    }

    const existing = await this.userModel.findOne({
      where: [{ username }, { email }],
    });
    if (existing) {
      throw new BizError('VALIDATION_ERROR', '用户名或邮箱已存在');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = this.userModel.create({ username, email, passwordHash, role: 'user' });

    try {
      const saved = await this.userModel.save(user);
      const token = await this.generateToken(saved);
      return { token, user: { id: saved.id, username: saved.username, email: saved.email, role: saved.role } };
    } catch (err: any) {
      if (err.message?.includes('UNIQUE constraint failed')) {
        throw new BizError('VALIDATION_ERROR', '用户名或邮箱已存在');
      }
      throw err;
    }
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
