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
  status: number;
  constructor(code: string, message: string, details?: any) {
    super(message);
    this.code = code;
    this.details = details;
    // Map error codes to HTTP status per OpenAPI contract
    switch (code) {
      case 'UNAUTHORIZED':        this.status = 401; break;
      case 'FORBIDDEN':           this.status = 403; break;
      case 'NOT_FOUND':           this.status = 404; break;
      case 'DUPLICATE_PREDICTION': this.status = 409; break;
      default:                    this.status = 400; break;
    }
  }
}
