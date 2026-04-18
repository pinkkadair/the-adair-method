import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth';
import { requireRole } from '../middleware/requireRole';
import { prisma } from '../lib/prisma';

export const providerRoutes = Router();
providerRoutes.use(requireAuth, requireRole('PROVIDER', 'ADMIN'));

providerRoutes.get('/patients', async (_req, res) => {
  const patients = await prisma.user.findMany({
    where: { role: 'PATIENT' },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      fullName: true,
      email: true,
      createdAt: true,
      questionnaireRuns: {
        orderBy: { submittedAt: 'desc' },
        take: 1,
        select: {
          questionnaire: true,
          imbalanceScore: true,
          affectedSystems: true,
          submittedAt: true,
          completed: true,
        },
      },
    },
  });

  return res.status(200).json(
    patients.map((patient) => {
      const latestRun = patient.questionnaireRuns[0];
      return {
        id: patient.id,
        fullName: patient.fullName,
        email: patient.email,
        createdAt: patient.createdAt,
        latestRun: latestRun
          ? {
              ...latestRun,
              affectedSystems: JSON.parse(latestRun.affectedSystems) as string[],
            }
          : null,
      };
    }),
  );
});
