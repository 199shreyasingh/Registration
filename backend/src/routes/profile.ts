import { Router } from 'express';
import { db } from '../db';
import { requireAuth, AuthRequest } from '../middleware/auth';
import { z } from 'zod';

const router = Router();

router.get('/', requireAuth, (req: AuthRequest, res) => {
	db.get('SELECT id, email, full_name, created_at FROM users WHERE id = ?', [req.user!.id], (err, row) => {
		if (err) return res.status(500).json({ error: 'Database error' });
		return res.json(row);
	});
});

const UpdateSchema = z.object({ full_name: z.string().min(1).max(100) });

router.put('/', requireAuth, (req: AuthRequest, res) => {
	const parse = UpdateSchema.safeParse(req.body);
	if (!parse.success) return res.status(400).json({ error: 'Invalid input', details: parse.error.flatten() });
	db.run('UPDATE users SET full_name = ? WHERE id = ?', [parse.data.full_name, req.user!.id], (err) => {
		if (err) return res.status(500).json({ error: 'Database error' });
		return res.json({ success: true });
	});
});

export default router;
