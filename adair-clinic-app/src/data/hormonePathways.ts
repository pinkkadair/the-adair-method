import type { OrganKey } from './organInfo';

/** Downstream signaling edges (organ → target) for pathway animation copy. */
export const PATHWAY_EDGES: Partial<Record<OrganKey, { target: OrganKey; signal: string }[]>> = {
  brain: [
    { target: 'pituitary', signal: 'Hypothalamic releasing hormones shape pituitary output' },
    { target: 'ovaries', signal: 'GnRH pulses → LH/FSH → ovarian hormones' },
    { target: 'thyroid', signal: 'TRH → TSH axis' },
    { target: 'adrenal', signal: 'CRH → ACTH → cortisol / DHEA' },
  ],
  pituitary: [
    { target: 'thyroid', signal: 'TSH → thyroid hormone synthesis & release' },
    { target: 'adrenal', signal: 'ACTH → cortisol / DHEA from adrenal cortex' },
    { target: 'ovaries', signal: 'FSH/LH → follicle maturation & ovulation' },
  ],
  pancreas: [
    { target: 'liver', signal: 'Insulin ↔ glucose storage, lipid handling' },
    { target: 'gut', signal: 'Incretin response with meals' },
    { target: 'adrenal', signal: 'Cortisol counter-regulation & insulin resistance' },
  ],
  thyroid: [
    { target: 'liver', signal: 'Metabolic rate, cholesterol handling, SHBG' },
    { target: 'heart', signal: 'Chronotropy & vascular tone (with estrogen cross-talk)' },
  ],
  adrenal: [
    { target: 'heart', signal: 'Cortisol & catecholamines → blood pressure, glucose' },
    { target: 'brain', signal: 'Feedback on HPA stress signaling' },
  ],
  liver: [
    { target: 'gut', signal: 'Phase I/II detox, bile → digestion & hormone clearance' },
    { target: 'brain', signal: 'Ammonia handling, neurotransmitter precursors' },
  ],
  gut: [
    { target: 'brain', signal: 'Estrobolome, serotonin precursor, vagal signaling' },
    { target: 'liver', signal: 'Portal nutrients & endotoxin load' },
  ],
  ovaries: [
    { target: 'uterus', signal: 'Estradiol/progesterone → cycle & lining' },
    { target: 'liver', signal: 'Hormone metabolism & SHBG dynamics' },
    { target: 'brain', signal: 'Feedback on GnRH / mood & thermoregulation' },
  ],
  uterus: [
    { target: 'ovaries', signal: 'Progesterone/estrogen interplay in cycle' },
    { target: 'brain', signal: 'Prostaglandins & pain signaling' },
  ],
  heart: [
    { target: 'brain', signal: 'Baroreflex & autonomic feedback' },
    { target: 'thyroid', signal: 'Metabolic demand ↔ thyroid tone' },
  ],
  bones: [
    { target: 'ovaries', signal: 'Estrogen ↔ osteoblast/osteoclast balance' },
    { target: 'thyroid', signal: 'Bone turnover & calcium homeostasis' },
  ],
  skin: [
    { target: 'liver', signal: 'Detox load & inflammation markers' },
    { target: 'ovaries', signal: 'Estrogen ↔ collagen & sebum' },
  ],
};

export function getPathwayEdges(organ: OrganKey) {
  return PATHWAY_EDGES[organ] ?? [];
}
