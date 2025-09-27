import { Router } from 'express';
import { db } from '../db';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import crypto from 'crypto';
import { config } from '../config';

const router = Router();

const RegisterSchema = z.object({
	email: z.string().email(),
	password: z.string().min(8),
	full_name: z.string().min(1).max(100).optional(),
});

router.post('/register', (req, res) => {
	const parse = RegisterSchema.safeParse(req.body);
	if (!parse.success) return res.status(400).json({ error: 'Invalid input', details: parse.error.flatten() });
	const { email, password, full_name } = parse.data;
	const passwordHash = bcrypt.hashSync(password, 10);
	db.run('INSERT INTO users (email, password_hash, full_name) VALUES (?, ?, ?)', [email, passwordHash, full_name || null], function (err) {
		if (err) {
			if (err.message.includes('UNIQUE')) return res.status(409).json({ error: 'Email already registered' });
			return res.status(500).json({ error: 'Database error' });
		}
		const token = jwt.sign({ id: this.lastID, email }, config.jwtSecret, { expiresIn: '1h' });
		return res.status(201).json({ token });
	});
});

const LoginSchema = z.object({
	email: z.string().email(),
	password: z.string().min(8),
});

router.post('/login', (req, res) => {
	const parse = LoginSchema.safeParse(req.body);
	if (!parse.success) return res.status(400).json({ error: 'Invalid input', details: parse.error.flatten() });
	const { email, password } = parse.data;
	db.get('SELECT id, password_hash FROM users WHERE email = ?', [email], (err, row: any) => {
		if (err) return res.status(500).json({ error: 'Database error' });
		if (!row) return res.status(401).json({ error: 'Invalid credentials' });
		const ok = bcrypt.compareSync(password, row.password_hash);
		if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
		const token = jwt.sign({ id: row.id, email }, config.jwtSecret, { expiresIn: '1h' });
		return res.json({ token });
	});
});

// Forgot password: request reset link
const ForgotSchema = z.object({ email: z.string().email() });
router.post('/forgot-password', (req, res) => {
	const parse = ForgotSchema.safeParse(req.body);
	if (!parse.success) return res.status(400).json({ error: 'Invalid input' });
	const { email } = parse.data;
	db.get('SELECT id FROM users WHERE email = ?', [email], (err, user: any) => {
		if (err) return res.status(500).json({ error: 'Database error' });
		if (!user) return res.status(200).json({ success: true }); // do not reveal
		const token = crypto.randomBytes(32).toString('hex');
		const expiresAt = new Date(Date.now() + config.resetTtlMinutes * 60 * 1000).toISOString();
		db.run('INSERT INTO reset_tokens (user_id, token, expires_at) VALUES (?, ?, ?)', [user.id, token, expiresAt], (e2) => {
			if (e2) return res.status(500).json({ error: 'Database error' });
			const link = `${config.frontendBaseUrl}/reset-password?token=${token}`;
			return res.json({ success: true, reset_link: link });
		});
	});
});

// Reset password with token
const ResetSchema = z.object({ token: z.string().min(10), password: z.string().min(8) });
router.post('/reset-password', (req, res) => {
	const parse = ResetSchema.safeParse(req.body);
	if (!parse.success) return res.status(400).json({ error: 'Invalid input' });
	const { token, password } = parse.data;
	db.get('SELECT id, user_id, expires_at, used FROM reset_tokens WHERE token = ?', [token], (err, row: any) => {
		if (err) return res.status(500).json({ error: 'Database error' });
		if (!row || row.used) return res.status(400).json({ error: 'Invalid or used token' });
		if (new Date(row.expires_at).getTime() < Date.now()) return res.status(400).json({ error: 'Token expired' });
		const passwordHash = bcrypt.hashSync(password, 10);
		db.run('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, row.user_id], (e2) => {
			if (e2) return res.status(500).json({ error: 'Database error' });
			db.run('UPDATE reset_tokens SET used = 1 WHERE id = ?', [row.id], (e3) => {
				if (e3) return res.status(500).json({ error: 'Database error' });
				return res.json({ success: true });
			});
		});
	});
});

export default router;
