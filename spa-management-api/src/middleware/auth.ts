import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';

export interface AuthRequest extends Request {
    userId?: string;
}

export const isAuthenticated = (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const token = req.headers.authorization?.split(' ')[1]; // Bearer <token>

        if (!token) return res.sendStatus(401);

        const decoded = jwt.verify(token, `${process.env.SECRET_KEY}`) as JwtPayload;
        req.userId = decoded.userId;
        next();
    } catch (err) {
        return res.sendStatus(403);
    }
};