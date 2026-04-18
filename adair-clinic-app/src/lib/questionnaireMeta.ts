import { FULL_CATEGORIES } from '../data/fullCategories';
import { SCREENER_SECTIONS } from '../data/screenerSections';

/** Max possible weighted sum for the full questionnaire (every answer at max severity). */
export function fullQuestionnaireMaxWeighted(): number {
  let total = 0;
  for (const category of FULL_CATEGORIES) {
    const isFamily = category.id === 'family';
    for (const q of category.questions) {
      const isBinary = 'yesno' in q && q.yesno;
      let weight: number;
      let qMax: number;
      if (isFamily) {
        weight = 0.35;
        qMax = 2;
      } else if (isBinary) {
        weight = 0.8;
        qMax = 2;
      } else {
        weight = 1.0;
        qMax = 4;
      }
      total += qMax * weight;
    }
  }
  return total;
}

/** Max possible weighted sum for the screener (every answer = max value). */
export function screenerMaxWeighted(): number {
  let total = 0;
  SCREENER_SECTIONS.forEach((section, sectionIdx) => {
    const isHistorySection = sectionIdx === 3;
    const weight = isHistorySection ? 0.35 : 1.0;
    const qMax = 2;
    total += section.questions.length * qMax * weight;
  });
  return total;
}

export function getScreenerExpectedKeys(): string[] {
  const keys: string[] = [];
  SCREENER_SECTIONS.forEach((section, sectionIdx) => {
    section.questions.forEach((_, localIdx) => {
      keys.push(`screener-${sectionIdx}-${localIdx}`);
    });
  });
  return keys;
}

export function getFullExpectedKeys(): string[] {
  const keys: string[] = [];
  for (const category of FULL_CATEGORIES) {
    category.questions.forEach((_, localIdx) => {
      keys.push(`full-${category.id}-${localIdx}`);
    });
  }
  return keys;
}

export function countAnswered(expectedKeys: string[], responses: Record<string, number>): number {
  let n = 0;
  for (const k of expectedKeys) {
    if (Object.prototype.hasOwnProperty.call(responses, k)) n += 1;
  }
  return n;
}

export function isScreenerComplete(responses: Record<string, number>): boolean {
  return countAnswered(getScreenerExpectedKeys(), responses) === getScreenerExpectedKeys().length;
}

export function isFullQuestionnaireComplete(responses: Record<string, number>): boolean {
  return countAnswered(getFullExpectedKeys(), responses) === getFullExpectedKeys().length;
}
