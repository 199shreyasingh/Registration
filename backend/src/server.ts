import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { initDb } from './db';
import { config } from './config';
import authRouter from './routes/auth';
import profileRouter from './routes/profile';

initDb();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/profile', profileRouter);

// Serve frontend build if present
app.use(express.static(path.join(process.cwd(), '..', 'frontend', 'dist')));
app.get('*', (_req, res) => {
  res.sendFile(path.join(process.cwd(), '..', 'frontend', 'dist', 'index.html'));
});

app.listen(config.port, () => {
  console.log(`Server listening on ${config.port}`);
});
