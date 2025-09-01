import { NextFunction, Request, Response } from 'express';
export interface JWTPayload {
    userId: string;
    email: string;
    iat?: number;
    exp?: number;
}
export interface AuthenticatedRequest extends Request {
    user?: {
        id: string;
        email: string;
        name: string;
        level: number;
        exp: number;
    };
}
export declare const verifyToken: (token: string) => JWTPayload;
export declare const generateToken: (payload: Omit<JWTPayload, "iat" | "exp">) => string;
export declare const authenticateToken: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
export declare const optionalAuth: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
export declare const requireRole: (roles: string[]) => (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
export declare const rateLimitByUser: (maxRequests: number, windowMs: number) => (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
//# sourceMappingURL=auth.d.ts.map