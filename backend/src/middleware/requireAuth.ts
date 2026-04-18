import type { NextFunction, Request, Response } from 'express';
import { verifyAccessToken } from '../lib/tokens';

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const headerValue = req.headers.authorization;
  if (!headerValue || !headerValue.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Missing bearer token' });
  }

  const token = headerValue.slice('Bearer '.length).trim();
  try {
    const payload = verifyAccessToken(token);
    req.authUser = {
      userId: payload.sub,
      email: payload.email,
      role: payload.role,
    };
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid access token' });
  }
}
