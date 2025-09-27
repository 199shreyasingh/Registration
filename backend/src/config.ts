import 'dotenv/config';
import { z } from 'zod';

const EnvSchema = z.object({
	JWT_SECRET: z.string().min(1),
	PORT: z.string().optional().default('4000'),
	DATABASE_URL: z.string().optional().default('./data/app.db'),
	RESET_TOKEN_TTL_MINUTES: z.string().optional().default('30'),
	FRONTEND_BASE_URL: z.string().optional().default('http://localhost:5173'),
});

const parsed = EnvSchema.safeParse(process.env);
if (!parsed.success) {
	// Fail early if required envs are missing
	/* eslint-disable no-console */
	console.error('Invalid environment configuration:', parsed.error.flatten());
	process.exit(1);
}

export const config = {
	jwtSecret: parsed.data.JWT_SECRET,
	port: Number(parsed.data.PORT) || 4000,
	databaseUrl: parsed.data.DATABASE_URL,
	resetTtlMinutes: Number(parsed.data.RESET_TOKEN_TTL_MINUTES),
	frontendBaseUrl: parsed.data.FRONTEND_BASE_URL,
};
