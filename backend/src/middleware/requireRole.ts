import type { UserRole } from '@prisma/client';
import type { NextFunction, Request, Response } from 'express';

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.authUser) {
      return res.status(401).json({ message: 'Unauthenticated request' });
    }

    if (!allowedRoles.includes(req.authUser.role)) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }

    return next();
  };
}
