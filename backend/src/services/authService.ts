import bcrypt from 'bcryptjs';
import type { UserRole } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { HttpError } from '../lib/httpError';
import { hashToken, signAccessToken, signRefreshToken, verifyRefreshToken } from '../lib/tokens';
import { env } from '../config/env';

type RegisterInput = {
  email: string;
  password: string;
  fullName: string;
};

type StaffRole = Extract<UserRole, 'PROVIDER' | 'ADMIN'>;

export async function registerStaffUser(input: {
  email: string;
  password: string;
  fullName: string;
  role: StaffRole;
}) {
  const existingUser = await prisma.user.findUnique({ where: { email: input.email } });
  if (existingUser) {
    throw new HttpError(409, 'Email already registered');
  }

  const passwordHash = await bcrypt.hash(input.password, 12);
  const createdUser = await prisma.user.create({
    data: {
      email: input.email,
      fullName: input.fullName,
      passwordHash,
      role: input.role,
    },
  });

  return issueTokenPair(createdUser.id, createdUser.email, createdUser.role);
}

export async function registerUser(input: RegisterInput) {
  const existingUser = await prisma.user.findUnique({ where: { email: input.email } });
  if (existingUser) {
    throw new HttpError(409, 'Email already registered');
  }

  const passwordHash = await bcrypt.hash(input.password, 12);
  const createdUser = await prisma.user.create({
    data: {
      email: input.email,
      fullName: input.fullName,
      passwordHash,
      role: 'PATIENT',
    },
  });

  return issueTokenPair(createdUser.id, createdUser.email, createdUser.role);
}

export async function loginUser(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new HttpError(401, 'Invalid credentials');
  }

  const passwordMatch = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatch) {
    throw new HttpError(401, 'Invalid credentials');
  }

  return issueTokenPair(user.id, user.email, user.role);
}

async function issueTokenPair(userId: string, email: string, role: UserRole) {
  const accessToken = signAccessToken({ sub: userId, email, role });
  const refreshToken = signRefreshToken({ sub: userId, email, role });
  const expiryDate = new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);

  await prisma.refreshToken.create({
    data: {
      userId,
      tokenHash: hashToken(refreshToken),
      expiresAt: expiryDate,
    },
  });

  return {
    accessToken,
    refreshToken,
    user: {
      id: userId,
      email,
      role,
    },
  };
}

export async function refreshAccessToken(refreshToken: string) {
  let payload: { sub: string; email: string; role: UserRole };
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new HttpError(401, 'Refresh token invalid or expired');
  }
  const tokenHash = hashToken(refreshToken);
  const storedToken = await prisma.refreshToken.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (!storedToken || storedToken.revokedAt || storedToken.expiresAt.getTime() < Date.now()) {
    throw new HttpError(401, 'Refresh token invalid or expired');
  }

  const accessToken = signAccessToken({
    sub: payload.sub,
    email: payload.email,
    role: payload.role,
  });

  return { accessToken };
}

export async function revokeRefreshToken(refreshToken: string) {
  const tokenHash = hashToken(refreshToken);
  await prisma.refreshToken.updateMany({
    where: { tokenHash, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}
