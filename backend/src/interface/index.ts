export interface JwtPayload {
  userId: number;
  username: string;
  role: 'user' | 'admin';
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
