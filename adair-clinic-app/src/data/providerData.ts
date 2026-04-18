import { SUPPLEMENT_DATA } from './generated/SUPPLEMENT_DATA';

export const PROVIDER_LABS = [
  'Estradiol (E2)',
  'Progesterone (P4)',
  'Total & Free Testosterone',
  'DHEA-S',
  'SHBG',
  'Cortisol AM',
  'Free T3 / Free T4',
  'Reverse T3',
  'TPO / TG Antibodies',
  'CMP',
  'Fasting Insulin + HOMA-IR',
  'HbA1c',
  'Lipid Panel + ApoB',
  'hsCRP',
  'Homocysteine',
  'Vitamin D 25-OH',
  'RBC Magnesium',
  'B12 / Folate',
  'Ferritin + Iron Panel',
  'CBC',
] as const;

export const CLINICAL_CHECKLIST_ITEMS = [
  'Reviewed initial hormone assessment',
  'Ordered targeted lab panel',
  'Discussed treatment options + risks',
  'Reviewed contraindications and history',
  'Initiated prescription protocol',
  'Scheduled follow-up appointment',
  'Reviewed lifestyle + nutrition factors',
  'Assessed supplement interactions',
  'Documented informed consent',
  'Reviewed safety monitoring plan',
  'Counseled on symptom timeline/expectations',
] as const;

export const FOLLOWUP_PERIODS = [
  '2 weeks',
  '4 weeks',
  '6 weeks',
  '8 weeks',
  '12 weeks',
  '4 months',
  '6 months',
  '9 months',
  '12 months',
  'Quarterly',
  'Semi-Annual',
  'PRN',
] as const;

export const PROVIDER_SUPPLEMENT_NAMES = SUPPLEMENT_DATA.map((s) => s.name);

export const ADAIR_NUTRITION = {
  foundations: {
    label: 'The Adair Method Foundation Diet',
    desc: 'Whole-food, anti-inflammatory eating pattern that supports liver detox, gut health, and hormone metabolism.',
    items: [
      { name: 'Phytoestrogen-Rich Foods', detail: 'Flaxseed (ground, 2 tbsp/day), edamame, tempeh, organic tofu — support estrogen receptor modulation', icon: '🌱' },
      { name: 'Cruciferous Vegetables Daily', detail: 'Broccoli, cauliflower, Brussels sprouts, kale, arugula — activate DIM pathway for estrogen clearance', icon: '🥦' },
      { name: 'Clean Protein (every meal)', detail: 'Wild-caught salmon, sardines, grass-fed beef, pastured eggs, organic chicken — stabilize blood sugar, support testosterone', icon: '🐟' },
      { name: 'Anti-Inflammatory Fats', detail: 'Avocado, EVOO, walnuts, chia seeds, fatty fish — reduce hsCRP, support cell membrane hormone receptor function', icon: '🥑' },
      { name: 'Fiber Target: 35g+/day', detail: 'Lentils, chickpeas, oats, berries, flaxseed — feeds estrobolome, reduces excess estrogen recirculation', icon: '🫘' },
      { name: 'Rainbow Vegetables', detail: 'Minimum 6–8 cups/day across all colors — polyphenols support liver Phase I + II detox pathways', icon: '🌈' },
    ],
  },
  bloodSugar: {
    label: 'Blood Sugar Stabilization Protocol',
    desc: 'Critical for cortisol regulation, progesterone production, and preventing insulin resistance.',
    items: [
      { name: 'Protein-First Eating', detail: 'Always eat protein before carbohydrates at every meal — blunts glucose spike, reduces cortisol response', icon: '🍳' },
      { name: 'Low-Glycemic Carbohydrates Only', detail: 'Sweet potato, quinoa, wild rice, lentils. Eliminate refined flour, white rice, white bread', icon: '🍠' },
      { name: 'No Snacking Between Meals', detail: 'Allow 4–5 hours between meals to allow insulin to fully clear. Prevents insulin resistance progression', icon: '⏱' },
      { name: 'Morning Cortisol Nutrition', detail: 'Eat within 60–90 min of waking. Include fat + protein + fiber — prevents cortisol spike and blood sugar crash', icon: '☀️' },
      { name: 'Eliminate Liquid Sugar', detail: 'No juice, sweetened coffee drinks, sports drinks, or soda — most significant single dietary intervention', icon: '🚫' },
    ],
  },
  avoid: {
    label: 'Foods & Exposures to Eliminate',
    desc: 'Endocrine disruptors and inflammatory foods that directly worsen hormone imbalance.',
    items: [
      { name: 'Conventional Dairy', detail: 'Conventional milk contains synthetic hormones and antibiotics. Switch to organic or eliminate entirely', icon: '🥛' },
      { name: 'Alcohol', detail: 'Impairs liver Phase I & II estrogen metabolism. Even 1 drink/day raises breast cancer risk and estrogen dominance', icon: '🍷' },
      { name: 'Soy (Conventional / GMO)', detail: 'Conventional soy disrupts thyroid function and estrogen signaling. Fermented organic soy only (tempeh, miso)', icon: '⚠️' },
      { name: 'Seed & Vegetable Oils', detail: 'Canola, corn, soybean, sunflower oils — high omega-6, promote systemic inflammation. Use EVOO, avocado oil, ghee', icon: '🫙' },
      { name: 'Gluten (if symptomatic)', detail: "For Hashimoto's, PCOS, or gut permeability — 90-day elimination trial strongly recommended", icon: '🌾' },
      { name: 'BPA & Plastic Exposure', detail: 'Avoid canned foods lined with BPA, plastic water bottles, plastic food storage — xenoestrogen disruptors', icon: '♻️' },
      { name: 'Caffeine (excess)', detail: 'Limit to 1 cup before noon. Excess caffeine raises cortisol, depletes progesterone, worsens adrenal dysfunction', icon: '☕' },
    ],
  },
  timing: {
    label: 'Hormone-Synced Eating Patterns',
    desc: 'Cycle-synced and circadian-aware nutrition strategies.',
    items: [
      { name: 'Follicular Phase (Day 1–14)', detail: 'Emphasize lighter proteins, sprouts, fermented foods, citrus. Support rising estrogen with cruciferous veg', icon: '🌱' },
      { name: 'Luteal Phase (Day 15–28)', detail: 'Complex carbs, dark chocolate (80%+), magnesium-rich foods, warming spices. Support progesterone with healthy fats', icon: '🌕' },
      { name: 'Intermittent Fasting Protocol', detail: 'For non-adrenal-fatigued patients: 14:10 window (finish eating by 7PM, break fast at 9AM). Not recommended with HPA axis dysfunction', icon: '⏰' },
      { name: 'Evening Meal Cutoff', detail: 'Stop eating 3 hours before bed — supports melatonin production, liver overnight detox, and growth hormone secretion', icon: '🌙' },
    ],
  },
} as const;

export type NutritionSectionKey = keyof typeof ADAIR_NUTRITION;
