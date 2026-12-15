import { Request,Response } from 'express';
import { Log } from '../schema/log';
import { AuthRequest } from '../middleware/auth';

export const createLog = async (req: AuthRequest, res: Response) => {
    try {
        const { level, message, metadata, sessionURL, route, adminEmail, role, clientName } = req.body;


        await Log.create({
            level,
            message,
            metadata,
            sessionURL,
            context: {
                userId:     req.userId,
                adminEmail: role === 'admin' ? adminEmail : undefined,
                clientName: clientName ?? undefined,
                role,
                route,
                userAgent:  req.headers['user-agent'],
            },
        });

        return res.status(201).json({ ok: true });
    } catch (err) {
        console.error('Log write failed:', err);
        return res.status(500).json({ ok: false });
    }
};

export const getLogs = async (req: AuthRequest, res: Response) => {
    try {
        const { role, search, page = 1, limit = 20 } = req.query;
        const query: Record<string, any> = {};

        if (role) query['context.role'] = role;
        if (search) {
            query.$or = [
                { message:              { $regex: search, $options: 'i' } },
                { 'context.route':      { $regex: search, $options: 'i' } },
                { 'context.adminEmail': { $regex: search, $options: 'i' } },
                { 'context.clientName':  { $regex: search, $options: 'i' } },
            ];
        }

        const [logs, total] = await Promise.all([
            Log.find(query)
                .populate('context.userId', 'firstname lastname email')  // ← add this
                .sort({ timestamp: -1 })
                .skip((Number(page) - 1) * Number(limit))
                .limit(Number(limit)),
            Log.countDocuments(query),
        ]);

        return res.json({ logs, totalPages: Math.ceil(total / Number(limit)) });
    } catch (err) {
        console.error('Failed to fetch logs:', err);
        return res.sendStatus(500);
    }
};
export const createAuthLog = async (req: Request, res: Response) => {
    try {
        const { level, message, metadata, route, role, adminEmail, clientName } = req.body;

        await Log.create({
            level,
            message,
            metadata,
            context: {
                adminEmail: role === 'admin' ? adminEmail : undefined,
                clientName: role === 'client' ? clientName : undefined,
                role,
                route,
                userAgent: req.headers['user-agent'],
            },
        });

        return res.status(201).json({ ok: true });
    } catch (err) {
        console.error('Auth log write failed:', err);
        return res.status(500).json({ ok: false });
    }
};