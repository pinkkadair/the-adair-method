import { Router } from 'express';
import { QuestionnaireType } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../middleware/requireAuth';

const responseSchema = z.object({
  questionnaire: z.nativeEnum(QuestionnaireType),
  responses: z.record(z.string(), z.number().int().min(0).max(4)),
  imbalanceScore: z.number().int().min(0).max(100),
  affectedSystems: z.array(z.string().min(1)).max(20),
  completed: z.boolean(),
});

export const questionnaireRoutes = Router();

questionnaireRoutes.use(requireAuth);

questionnaireRoutes.post('/submissions', async (req, res) => {
  const payload = responseSchema.parse(req.body);

  const createdSubmission = await prisma.questionnaireSubmission.create({
    data: {
      userId: req.authUser!.userId,
      questionnaire: payload.questionnaire,
      responsesJson: JSON.stringify(payload.responses),
      imbalanceScore: payload.imbalanceScore,
      affectedSystems: JSON.stringify(payload.affectedSystems),
      completed: payload.completed,
    },
  });

  return res.status(201).json({
    id: createdSubmission.id,
    submittedAt: createdSubmission.submittedAt,
  });
});

questionnaireRoutes.get('/submissions/latest', async (req, res) => {
  const latestSubmission = await prisma.questionnaireSubmission.findFirst({
    where: { userId: req.authUser!.userId },
    orderBy: { submittedAt: 'desc' },
  });

  if (!latestSubmission) {
    return res.status(404).json({ message: 'No submissions found' });
  }

  return res.status(200).json({
    id: latestSubmission.id,
    questionnaire: latestSubmission.questionnaire,
    responses: JSON.parse(latestSubmission.responsesJson) as Record<string, number>,
    imbalanceScore: latestSubmission.imbalanceScore,
    affectedSystems: JSON.parse(latestSubmission.affectedSystems) as string[],
    completed: latestSubmission.completed,
    submittedAt: latestSubmission.submittedAt,
  });
});
