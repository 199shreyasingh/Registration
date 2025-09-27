import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import { config } from '../config';

export interface AuthRequest extends Request {
	user?: { id: number; email: string };
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
	const auth = req.headers.authorization;
	if (!auth?.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorized' });
	const token = auth.slice(7);
	try {
		const payload = jwt.verify(token, config.jwtSecret);
		if (typeof payload === 'object' && 'id' in payload && 'email' in payload) {
			req.user = { id: (payload as any).id, email: (payload as any).email };
			return next();
		}
		return res.status(401).json({ error: 'Invalid token' });
	} catch {
		return res.status(401).json({ error: 'Invalid token' });
	}
}
