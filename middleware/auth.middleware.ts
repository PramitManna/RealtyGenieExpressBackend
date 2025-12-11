import type { Request, Response, NextFunction } from 'express';
import { getAuth } from '@clerk/express';

export const requireAuthApi = (req: Request, res: Response, next: NextFunction) => {
    const auth = getAuth(req);
    
    if (!auth.userId) {
        return res.status(401).json({
            error: 'Unauthorized',
            message: 'Authentication required to access this resource'
        });
    }
    
    req.userId = auth.userId;
    next();
};

export const optionalAuth = (req: Request, res: Response, next: NextFunction) => {
    const auth = getAuth(req);
    if (auth.userId) {
        req.userId = auth.userId;
    }
    next();
};

declare global {
    namespace Express {
        interface Request {
            userId?: string;
        }
    }
}