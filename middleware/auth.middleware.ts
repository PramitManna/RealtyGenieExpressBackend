import type { Request, Response, NextFunction } from 'express';
import { getAuth } from '@clerk/express';
import { UserModel } from '../models/user.model';
import { RealtorModel } from '../models/realtor.model';

export const requireAuthApi = async (req: Request, res: Response, next: NextFunction) => {
    const auth = getAuth(req);
    
    if (!auth.userId) {
        return res.status(401).json({
            error: 'Unauthorized',
            message: 'Authentication required to access this resource'
        });
    }
    
    const user = await UserModel.findOne({ clerkUserId: auth.userId });
    if (!user) {
        return res.status(401).json({
            error: 'Unauthorized',
            message: 'User profile not found'
        });
    }
    
    req.userId = auth.userId;
    req.user = user;
    next();
};

export const optionalAuth = (req: Request, res: Response, next: NextFunction) => {
    const auth = getAuth(req);
    if (auth.userId) {
        req.userId = auth.userId;
    }
    next();
};

export const requiredRealtorAuth = async (req: Request, res: Response, next: NextFunction) => {
    const auth = getAuth(req);
    
    if (!auth.userId) {
        return res.status(401).json({
            error: 'Unauthorized',
            message: 'Authentication required to access this resource'
        });
    }
    const user = await UserModel.findOne({ clerkUserId: auth.userId });;
    const realtor = await RealtorModel.findOne({ clerkUserId: auth.userId });
    
    if (!realtor) {
        return res.status(403).json({
            error: 'Forbidden',
            message: 'Realtor access required to access this resource'
        });
    }
    
    req.userId = auth.userId;
    req.user = user;
    req.realtor = realtor;
    next();
};

declare global {
    namespace Express {
        interface Request {
            userId?: string;
            user?: any;
            realtor?: any;
        }
    }
}