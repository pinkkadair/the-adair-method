import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env';
import { HttpError } from '../lib/httpError';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../middleware/requireAuth';
import {
  loginUser,
  refreshAccessToken,
  registerStaffUser,
  registerUser,
  revokeRefreshToken,
} from '../services/authService';

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  fullName: z.string().min(2).max(100),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(10),
});

const bootstrapStaffSchema = z.object({
  secret: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  fullName: z.string().min(2).max(100),
  role: z.enum(['PROVIDER', 'ADMIN']),
});

export const authRoutes = Router();

authRoutes.post('/bootstrap-staff', async (req, res) => {
  if (!env.STAFF_BOOTSTRAP_SECRET) {
    return res.status(404).json({ message: 'Not found' });
  }
  const { secret, email, password, fullName, role } = bootstrapStaffSchema.parse(req.body);
  if (secret !== env.STAFF_BOOTSTRAP_SECRET) {
    throw new HttpError(403, 'Invalid bootstrap secret');
  }
  const result = await registerStaffUser({ email, password, fullName, role });
  return res.status(201).json(result);
});

authRoutes.post('/register', async (req, res) => {
  const payload = registerSchema.parse(req.body);
  const result = await registerUser(payload);
  return res.status(201).json(result);
});

authRoutes.post('/login', async (req, res) => {
  const payload = loginSchema.parse(req.body);
  const result = await loginUser(payload.email, payload.password);
  return res.status(200).json(result);
});

authRoutes.post('/refresh', async (req, res) => {
  const payload = refreshSchema.parse(req.body);
  const result = await refreshAccessToken(payload.refreshToken);
  return res.status(200).json(result);
});

authRoutes.post('/logout', async (req, res) => {
  const payload = refreshSchema.parse(req.body);
  await revokeRefreshToken(payload.refreshToken);
  return res.status(204).send();
});

authRoutes.get('/me', requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.authUser?.userId ?? '' },
    select: { id: true, email: true, fullName: true, role: true, createdAt: true },
  });

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  return res.status(200).json(user);
});
