import { FULL_CATEGORIES } from '../data/fullCategories';
import { ORGAN_INFO, type OrganKey } from '../data/organInfo';
import { SCREENER_SECTIONS } from '../data/screenerSections';
import {
  fullQuestionnaireMaxWeighted,
  getFullExpectedKeys,
  getScreenerExpectedKeys,
  screenerMaxWeighted,
  countAnswered,
} from './questionnaireMeta';

export type ScoreResult = {
  systemScores: Record<OrganKey, number>;
  affectedSystems: OrganKey[];
  totalSymptoms: number;
  /** Symptom burden vs maximum possible for the questionnaire type (full vs screener). */
  imbalanceScore: number;
  answeredCount: number;
  expectedCount: number;
  questionnaireComplete: boolean;
};

function usesFullQuestionnaire(responses: Record<string, number>): boolean {
  return Object.keys(responses).some((k) => k.startsWith('full-'));
}

export function calculateScores(responses: Record<string, number>): ScoreResult {
  const systemScores = {} as Record<OrganKey, number>;
  (Object.keys(ORGAN_INFO) as OrganKey[]).forEach((key) => {
    systemScores[key] = 0;
  });

  let weightedSum = 0;

  Object.entries(responses).forEach(([responseKey, value]) => {
    const parts = responseKey.split('-');
    const type = parts[0];
    const localIdx = parseInt(parts[parts.length - 1], 10);
    if (Number.isNaN(localIdx)) return;

    if (type === 'screener') {
      const sectionIdx = parseInt(parts[1], 10);
      const section = SCREENER_SECTIONS[sectionIdx];
      if (!section || !section.questions[localIdx]) return;
      const q = section.questions[localIdx];
      const isHistorySection = sectionIdx === 3;
      const weight = isHistorySection ? 0.35 : 1.0;
      weightedSum += value * weight;
      q.systems.forEach((sys) => {
        if (sys in ORGAN_INFO) systemScores[sys as OrganKey] += value * weight;
      });
    } else if (type === 'full') {
      const categoryId = parts.slice(1, -1).join('-');
      const category = FULL_CATEGORIES.find((c) => c.id === categoryId);
      if (!category || !category.questions[localIdx]) return;
      const q = category.questions[localIdx];
      const isFamily = categoryId === 'family';
      const isBinary = 'yesno' in q && q.yesno;
      let weight: number;
      if (isFamily) {
        weight = 0.35;
      } else if (isBinary) {
        weight = 0.8;
      } else {
        weight = 1.0;
      }
      weightedSum += value * weight;
      q.systems.forEach((sys) => {
        if (sys in ORGAN_INFO) systemScores[sys as OrganKey] += value * weight;
      });
    }
  });

  const affectedSystems = (Object.entries(systemScores) as [OrganKey, number][])
    .filter(([, s]) => s > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([system]) => system);

  const fullMode = usesFullQuestionnaire(responses);
  const expectedKeys = fullMode ? getFullExpectedKeys() : getScreenerExpectedKeys();
  const answeredCount = countAnswered(expectedKeys, responses);
  const expectedCount = expectedKeys.length;
  const questionnaireComplete = expectedCount > 0 && answeredCount === expectedCount;

  const weightedMaxPossible = fullMode ? fullQuestionnaireMaxWeighted() : screenerMaxWeighted();

  const imbalanceScore =
    weightedMaxPossible > 0
      ? Math.min(100, Math.round((weightedSum / weightedMaxPossible) * 100))
      : 0;

  const totalSymptoms = Object.values(responses).filter((v) => v > 0).length;

  return {
    systemScores,
    affectedSystems,
    totalSymptoms,
    imbalanceScore,
    answeredCount,
    expectedCount,
    questionnaireComplete,
  };
}
