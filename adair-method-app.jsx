import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { ChevronRight, ChevronLeft, Phone, Menu, X, Check, Calendar, FileText, Activity, Heart, Droplets, Brain, Zap, Star, Shield, ArrowRight } from 'lucide-react';
import { AreaChart, Area, LineChart, Line, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

const gold = '#C9A96E';
const dark = { background: '#0F0F1A', minHeight: '100vh' };
const card = { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(201,169,110,0.15)', borderRadius: '16px' };

const ORGAN_INFO = {
  brain: {
    name: 'Brain / Hypothalamus-Pituitary',
    hormones: 'GnRH, FSH, LH, Dopamine, Serotonin',
    what: 'Your hypothalamus is the master conductor of your endocrine system. It releases GnRH in precise pulses to signal the pituitary, which orchestrates your ovaries, thyroid, and adrenal glands. When estrogen drops, hypothalamic function is disrupted — explaining why hormone imbalance affects mood, memory, sleep, and cognition simultaneously.',
    meaning: 'Neurotransmitters like serotonin and dopamine are estrogen-dependent, which is why you may feel depressed, anxious, or "not like yourself."',
  },
  thyroid: {
    name: 'Thyroid',
    hormones: 'T3 (triiodothyronine), T4 (thyroxine), TSH, Reverse T3',
    what: 'Your thyroid regulates the metabolic rate of every cell in your body. Estrogen and progesterone directly influence thyroid hormone binding — when sex hormones shift, thyroid function often follows. Thyroid disease is 7x more common in women than men.',
    meaning: 'Many women experience thyroid-like symptoms during perimenopause even with "normal" TSH levels. True thyroid evaluation requires Free T3, Free T4, and Reverse T3.',
  },
  adrenal: {
    name: 'Adrenal Glands',
    hormones: 'Cortisol, DHEA, Epinephrine, Aldosterone',
    what: 'Your adrenal glands produce cortisol (stress hormone), DHEA (a sex hormone precursor), and epinephrine. In chronic stress, cortisol remains elevated — this suppresses progesterone production because cortisol and progesterone compete for the same receptor sites.',
    meaning: 'This cascade creates: anxiety, insomnia, mid-section weight gain, and blood sugar instability. DHEA production naturally declines after age 35.',
  },
  heart: {
    name: 'Heart',
    hormones: 'Estrogen (cardioprotective), Progesterone, Testosterone',
    what: 'Estrogen is profoundly cardioprotective. It maintains arterial flexibility, regulates cholesterol, reduces vascular inflammation, and supports healthy blood pressure. When estrogen declines in perimenopause and menopause, cardiovascular risk increases significantly.',
    meaning: 'Hot flashes are vascular events — the hypothalamus, misreading body temperature without estrogen\'s stabilizing influence, triggers vasodilation. Women\'s heart disease risk surges after menopause.',
  },
  liver: {
    name: 'Liver',
    hormones: 'Phase I & II Detox Pathways, SHBG, Glucuronidation',
    what: 'Your liver is your hormone recycling center. It processes estrogen through two detox pathways: Phase I converts estrogens into metabolites, and Phase II packages them for elimination. When liver detox is impaired, estrogen recirculates in its more potent or carcinogenic forms.',
    meaning: 'The liver also produces SHBG (sex hormone binding globulin), which controls how much free testosterone and estrogen reach your cells. Impairment contributes to estrogen dominance.',
  },
  gut: {
    name: 'Gut Microbiome',
    hormones: 'Estrobolome, Beta-glucuronidase, Short-chain fatty acids',
    what: 'Your gut contains the estrobolome — specialized bacteria that directly regulate estrogen metabolism. They produce beta-glucuronidase, an enzyme that deconjugates estrogen in the gut.',
    meaning: 'When gut dysbiosis occurs, excessive beta-glucuronidase increases estrogen reabsorption, contributing to estrogen dominance. 90% of serotonin is made in your gut — gut health is brain health.',
  },
  ovaries: {
    name: 'Ovaries',
    hormones: 'Estradiol (E2), Estrone (E1), Estriol (E3), Progesterone, Testosterone, Inhibin',
    what: 'Your ovaries are your primary sex hormone factories. Each month, follicles develop and produce estradiol to trigger ovulation. After ovulation, the corpus luteum produces progesterone for the luteal phase.',
    meaning: 'As perimenopause approaches, follicle quality declines — ovulation becomes irregular and progesterone drops first. The ratio between estrogen and progesterone matters as much as absolute levels.',
  },
  uterus: {
    name: 'Uterus / Endometrium',
    hormones: 'Estrogen-receptive tissue, Progesterone (balances estrogen\'s proliferative effect)',
    what: 'The endometrium is the most estrogen-sensitive tissue in your body. Estrogen causes endometrial lining thickening; progesterone then stabilizes and prepares it for either implantation or shedding.',
    meaning: 'When progesterone is insufficient relative to estrogen, the endometrium can proliferate excessively — causing heavy periods, spotting, pain, fibroids, and endometrial hyperplasia.',
  },
  bones: {
    name: 'Bones / Joints',
    hormones: 'Estrogen (osteoblast-stimulating), Testosterone (bone matrix), Vitamin D, Magnesium',
    what: 'Estrogen regulates osteoblasts (cells that build bone) and suppresses osteoclasts (cells that break bone down). When estrogen declines, bone turnover accelerates. Women can lose 20% of bone density in the 5–7 years following menopause.',
    meaning: 'Joint pain often begins years before menopause because estrogen is powerfully anti-inflammatory. Protecting bones starts with protecting hormones.',
  },
  skin: {
    name: 'Skin',
    hormones: 'Estrogen (collagen synthesis), Progesterone, Testosterone (sebum)',
    what: 'Estrogen drives collagen production — responsible for skin\'s firmness, elasticity, and hydration. Progesterone reduces sebum production and has anti-inflammatory effects. Testosterone affects oil gland activity.',
    meaning: 'When estrogen declines, collagen drops by up to 30% in the first 5 years of menopause. Acne, dryness, rosacea, and thinning skin are all hormone signals.',
  },
};

const ORGAN_SYMPTOMS = {
  brain: { color: '#D4A5C9', symptoms: ['Brain fog', 'Memory lapses', 'Mood swings', 'Anxiety', 'Poor sleep architecture', 'Migraine headaches'], description: 'The hypothalamus-pituitary axis coordinates all hormonal signaling. When disrupted, cognitive and emotional symptoms emerge first.' },
  thyroid: { color: '#A8D8B9', symptoms: ['Fatigue', 'Weight gain', 'Cold intolerance', 'Hair thinning', 'Constipation', 'Low metabolism'], description: 'The thyroid controls metabolic rate for every cell. Perimenopause dysregulates thyroid binding, mimicking hypothyroidism even with normal TSH.' },
  heart: { color: '#E87070', symptoms: ['Palpitations', 'Hot flashes', 'Cardiovascular risk', 'Poor circulation', 'Blood pressure changes'], description: 'Estrogen protects arterial flexibility and cholesterol balance. Loss of estrogen accelerates atherosclerosis and vascular events.' },
  adrenal: { color: '#F4B942', symptoms: ['Chronic fatigue', 'Insomnia', 'Blood sugar crashes', 'Anxiety', 'Mid-section weight gain', 'Low DHEA'], description: 'Chronic stress keeps cortisol elevated, which competes with progesterone and suppresses thyroid and sex hormone production.' },
  liver: { color: '#C87941', symptoms: ['Estrogen dominance', 'PMS', 'High cholesterol', 'Skin breakouts', 'Chemical sensitivities', 'Sluggish digestion'], description: 'The liver detoxifies and recycles hormones. Impaired phase I/II detox allows potent or carcinogenic estrogen metabolites to recirculate.' },
  gut: { color: '#E8A87C', symptoms: ['Bloating', 'IBS', 'Food sensitivities', 'Estrogen reabsorption', 'Mood disruption', 'Nutrient malabsorption'], description: 'The estrobolome — gut bacteria that regulate estrogen — determine how much hormone gets reabsorbed vs. eliminated.' },
  ovaries: { color: '#F4A7B9', symptoms: ['Irregular cycles', 'Low libido', 'Hot flashes', 'Infertility', 'PMS', 'Perimenopause symptoms'], description: 'Ovaries produce the majority of estradiol and progesterone. Follicle quality and quantity decline with age, disrupting the entire hormonal cascade.' },
  uterus: { color: '#E8789A', symptoms: ['Heavy periods', 'Spotting', 'Cramping', 'Fibroids', 'Endometriosis', 'Painful intercourse'], description: 'The endometrium is highly estrogen-sensitive. Without adequate progesterone balance, proliferative growth leads to pain, bleeding, and structural changes.' },
  bones: { color: '#B8D4E8', symptoms: ['Joint pain', 'Morning stiffness', 'Fracture risk', 'Loss of height', 'Decreased bone density', 'Inflammation'], description: 'Estrogen stimulates osteoblasts (bone builders). Declining estrogen shifts the balance toward bone resorption, accelerating osteoporosis risk.' },
  skin: { color: '#F0C4A0', symptoms: ['Collagen loss', 'Dryness', 'Acne', 'Rosacea', 'Thinning skin', 'Slow wound healing'], description: 'Estrogen drives collagen synthesis. Declining levels cause rapid collagen loss — up to 30% in the first 5 years of menopause.' },
};


const SCREENER_SECTIONS = [
  {
    id: 'energy',
    title: 'Energy & Mind',
    questions: [
      { text: 'Do you feel persistently exhausted, even after a full night of sleep?', systems: ['brain', 'thyroid', 'adrenal'] },
      { text: 'Have you experienced brain fog, memory lapses, or difficulty thinking clearly?', systems: ['brain', 'thyroid'] },
      { text: 'Do you struggle with mood changes, anxiety, or feeling unlike yourself?', systems: ['brain', 'adrenal', 'ovaries'] },
    ]
  },
  {
    id: 'cycles',
    title: 'Body & Cycles',
    questions: [
      { text: 'Have your menstrual cycles become irregular, heavier, lighter, or more painful?', systems: ['ovaries', 'uterus'] },
      { text: 'Do you experience hot flashes, night sweats, or sudden temperature changes?', systems: ['ovaries', 'adrenal', 'brain'] },
      { text: 'Are you noticing changes in hair thickness, skin clarity, or weight despite no lifestyle changes?', systems: ['thyroid', 'ovaries', 'skin'] },
    ]
  },
  {
    id: 'vitality',
    title: 'Vitality & Desire',
    questions: [
      { text: 'Has your sexual desire decreased or disappeared?', systems: ['ovaries', 'brain', 'adrenal'] },
      { text: 'Do you experience unexplained joint pain, stiffness, or inflammation?', systems: ['bones', 'liver'] },
      { text: 'Do you feel bloated, have digestive discomfort, or notice worsening gut symptoms?', systems: ['gut', 'liver'] },
    ]
  },
  {
    id: 'history',
    title: 'Family & History',
    questions: [
      { text: 'Does your mother, sister, or grandmother have a history of PCOS, endometriosis, fibroids, or early menopause?', systems: ['ovaries', 'uterus'], yesno: true },
      { text: 'Does your family have a history of thyroid disease, adrenal disorders, or autoimmune conditions?', systems: ['thyroid', 'adrenal'], yesno: true },
      { text: 'Have you been experiencing these symptoms for 6 months or longer?', systems: ['brain', 'ovaries', 'thyroid'], yesno: true },
    ]
  }
];

const FULL_CATEGORIES = [
  {
    id: 'general',
    title: 'I. General Symptoms',
    type: 'severity',
    questions: [
      { text: 'Rate the severity of your persistent fatigue or low energy', systems: ['brain', 'thyroid', 'adrenal'] },
      { text: 'Rate your difficulty losing weight or unexplained weight gain despite diet/exercise', systems: ['thyroid', 'liver'] },
      { text: 'Rate sleep disturbances: insomnia, waking at night, or non-restorative sleep', systems: ['brain', 'adrenal'] },
      { text: 'Rate brain fog and difficulty concentrating', systems: ['brain', 'thyroid', 'liver'] },
      { text: 'Rate mood changes, irritability, or emotional sensitivity unlike your baseline', systems: ['brain', 'ovaries'] },
      { text: 'Rate feelings of being overwhelmed or inability to cope with normal stress', systems: ['adrenal', 'brain'] },
      { text: 'Rate your level of general inflammation — joint stiffness, puffiness, or swelling', systems: ['gut', 'liver'] },
    ]
  },
  {
    id: 'reproductive',
    title: 'II. Reproductive & Menstrual Health',
    type: 'severity',
    questions: [
      { text: 'Rate irregular, unpredictable, or shifting menstrual cycles', systems: ['ovaries', 'uterus'] },
      { text: 'Rate heavy or prolonged menstrual bleeding (soaking through protection)', systems: ['uterus', 'ovaries'] },
      { text: 'Rate very light periods, spotting, or missed cycles', systems: ['ovaries', 'uterus', 'thyroid'] },
      { text: 'Rate severe PMS: bloating, breast tenderness, cramping, mood swings in days before period', systems: ['ovaries', 'brain', 'liver'] },
      { text: 'Rate decreased sexual desire or complete loss of libido', systems: ['ovaries', 'brain', 'adrenal'] },
      { text: 'Rate vaginal dryness, pain with intercourse, or reduced lubrication', systems: ['ovaries', 'uterus'] },
      { text: 'Have you been diagnosed with, or do you suspect, uterine fibroids?', systems: ['uterus', 'ovaries', 'liver'], yesno: true },
      { text: 'Have you been diagnosed with, or do you suspect, endometriosis?', systems: ['uterus', 'ovaries', 'gut'], yesno: true },
      { text: 'Have you been diagnosed with, or do you suspect, PCOS (Polycystic Ovarian Syndrome)?', systems: ['ovaries', 'adrenal', 'liver'], yesno: true },
    ]
  },
  {
    id: 'physical',
    title: 'III. Physical Symptoms',
    type: 'severity',
    questions: [
      { text: 'Rate hair thinning, hair loss, or changes in hair texture', systems: ['thyroid', 'ovaries', 'skin'] },
      { text: 'Rate acne (especially jawline/chin), dry skin patches, or sudden rosacea', systems: ['ovaries', 'liver', 'skin'] },
      { text: 'Rate hot flash severity — sudden waves of heat, flushing, or sweating', systems: ['ovaries', 'adrenal', 'brain'] },
      { text: 'Rate night sweats — waking drenched requiring clothing or sheet changes', systems: ['ovaries', 'adrenal', 'brain'] },
      { text: 'Rate joint pain, stiffness, or inflammation (especially morning stiffness)', systems: ['bones', 'liver'] },
      { text: 'Rate frequency and severity of headaches or menstrual migraines', systems: ['brain', 'ovaries', 'adrenal'] },
      { text: 'Rate bloating, digestive discomfort, or IBS-like symptoms', systems: ['gut', 'liver', 'ovaries'] },
      { text: 'Rate breast tenderness, fullness, or fibrocystic breast changes', systems: ['ovaries', 'liver'] },
    ]
  },
  {
    id: 'emotional',
    title: 'IV. Emotional & Cognitive',
    type: 'severity',
    questions: [
      { text: 'Rate anxiety, racing thoughts, or panic attacks', systems: ['brain', 'adrenal'] },
      { text: 'Rate depression, persistent sadness, or loss of interest in things you loved', systems: ['brain', 'ovaries'] },
      { text: 'Rate emotional volatility — sudden rage, tearfulness, or mood swings that feel out of proportion', systems: ['brain', 'adrenal', 'ovaries'] },
      { text: 'Rate memory problems — forgetting words, names, or recent events', systems: ['brain', 'thyroid'] },
      { text: 'Rate difficulty with focus, task completion, or executive function', systems: ['brain', 'thyroid', 'adrenal'] },
    ]
  },
  {
    id: 'systemic',
    title: 'V. Metabolic & Systemic',
    type: 'severity',
    questions: [
      { text: 'Rate blood sugar crashes, intense carb or sugar cravings, or reactive hypoglycemia', systems: ['adrenal', 'liver', 'thyroid'] },
      { text: 'Rate changes in cholesterol or triglycerides without major dietary change', systems: ['liver', 'ovaries'] },
      { text: 'Rate chronic inflammation, autoimmune flares, or joint swelling', systems: ['gut', 'liver'] },
      { text: 'Rate metabolism feeling "broken" — cold intolerance, extreme fatigue, inability to lose weight', systems: ['thyroid', 'liver'] },
      { text: 'Rate puffiness, water retention, or unexplained facial swelling', systems: ['thyroid', 'liver', 'adrenal'] },
    ]
  },
  {
    id: 'family',
    title: 'VI. Family History F.A.M.I.L.Y.',
    type: 'binary',
    questions: [
      { text: 'F — Female: Mother, sister, or grandmother with PCOS, endometriosis, fibroids, or early menopause?', systems: ['ovaries', 'uterus'], yesno: true },
      { text: 'A — Adrenal/Thyroid: Family history of thyroid disease, Hashimoto\'s, or adrenal conditions?', systems: ['thyroid', 'adrenal'], yesno: true },
      { text: 'M — Metabolic: Family history of diabetes, obesity, or metabolic syndrome?', systems: ['thyroid', 'liver'], yesno: true },
      { text: 'I — Instances of HRT: Mother or grandmother used hormone therapy or had surgical menopause?', systems: ['ovaries', 'brain'], yesno: true },
      { text: 'L — Longevity: Have you been experiencing these symptoms for 6+ months?', systems: ['brain', 'ovaries', 'thyroid'], yesno: true },
      { text: 'Y — Your patterns: Hysterectomies, oophorectomies, breast cancer, or ovarian cancer in family?', systems: ['ovaries', 'uterus', 'brain'], yesno: true },
    ]
  }
];

const mockPatients = [
  { id: 1, name: 'Sarah M.', age: 42, date: '2024-03-10', score: 78, systems: ['ovaries', 'brain', 'adrenal'], primaryConcern: 'Irregular cycles, mood swings', status: 'Under Care', urgent: false },
  { id: 2, name: 'Jessica K.', age: 38, date: '2024-03-08', score: 65, systems: ['thyroid', 'gut'], primaryConcern: 'Brain fog, weight gain', status: 'Awaiting Labs', urgent: true },
  { id: 3, name: 'Amanda R.', age: 45, date: '2024-03-05', score: 82, systems: ['ovaries', 'liver', 'bones'], primaryConcern: 'Night sweats, joint pain', status: 'Under Care', urgent: false },
  { id: 4, name: 'Michelle T.', age: 39, date: '2024-03-01', score: 71, systems: ['brain', 'adrenal'], primaryConcern: 'Anxiety, insomnia', status: 'New Patient', urgent: false },
  { id: 5, name: 'Nicole L.', age: 41, date: '2024-02-28', score: 88, systems: ['ovaries', 'uterus', 'brain'], primaryConcern: 'Heavy periods, depression', status: 'Protocol Started', urgent: true },
  { id: 6, name: 'Rachel S.', age: 44, date: '2024-02-25', score: 76, systems: ['thyroid', 'adrenal', 'liver'], primaryConcern: 'Fatigue, metabolism', status: 'Under Care', urgent: false },
];

const labData = [
  { month: 'Aug', estradiol: 120, progesterone: 8, cortisol: 18, tsh: 2.1 },
  { month: 'Sep', estradiol: 115, progesterone: 7.5, cortisol: 19, tsh: 2.3 },
  { month: 'Oct', estradiol: 125, progesterone: 10, cortisol: 16, tsh: 2.0 },
  { month: 'Nov', estradiol: 130, progesterone: 11, cortisol: 15, tsh: 1.9 },
  { month: 'Dec', estradiol: 128, progesterone: 9.5, cortisol: 14, tsh: 1.8 },
  { month: 'Jan', estradiol: 135, progesterone: 12, cortisol: 13, tsh: 1.7 },
];

const symptomData = [
  { month: 'Week 1', severity: 78 },
  { month: 'Week 2', severity: 75 },
  { month: 'Week 3', severity: 68 },
  { month: 'Week 4', severity: 62 },
  { month: 'Week 5', severity: 55 },
  { month: 'Week 6', severity: 48 },
];

const useAnimationCSS = () => {
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      * { box-sizing: border-box; }
      body { margin: 0; font-family: system-ui, -apple-system, sans-serif; }
      h1, h2, h3, h4 { font-family: 'Georgia', 'Times New Roman', serif; margin: 0; }

      @keyframes meshBlob1 {
        0% { transform: translate(0, 0) scale(1); }
        33% { transform: translate(30px, -50px) scale(1.1); }
        66% { transform: translate(-20px, 30px) scale(0.9); }
        100% { transform: translate(0, 0) scale(1); }
      }
      @keyframes meshBlob2 {
        0% { transform: translate(0, 0) scale(1); }
        33% { transform: translate(-40px, 20px) scale(0.95); }
        66% { transform: translate(50px, -40px) scale(1.05); }
        100% { transform: translate(0, 0) scale(1); }
      }
      @keyframes meshBlob3 {
        0% { transform: translate(0, 0) scale(1); }
        33% { transform: translate(20px, 40px) scale(1.02); }
        66% { transform: translate(-30px, -20px) scale(0.98); }
        100% { transform: translate(0, 0) scale(1); }
      }

      .mesh-blob {
        position: fixed;
        border-radius: 45% 55% 60% 40% / 55% 45% 55% 60%;
        filter: blur(40px);
        pointer-events: none;
        z-index: 0;
      }
      .mesh-blob-1 { top: 10%; left: 10%; width: 400px; height: 400px; background: rgba(201, 169, 110, 0.15); animation: meshBlob1 12s ease-in-out infinite; }
      .mesh-blob-2 { top: 50%; right: 5%; width: 350px; height: 350px; background: rgba(201, 169, 110, 0.1); animation: meshBlob2 14s ease-in-out infinite; }
      .mesh-blob-3 { bottom: 10%; left: 50%; width: 300px; height: 300px; background: rgba(201, 169, 110, 0.12); animation: meshBlob3 16s ease-in-out infinite; }

      @keyframes organGlow {
        0%, 100% { filter: drop-shadow(0 0 10px rgba(201,169,110,0.4)); }
        50% { filter: drop-shadow(0 0 20px rgba(201,169,110,0.8)); }
      }

      @keyframes shimmerText {
        0% { background-position: 0% center; }
        100% { background-position: 200% center; }
      }

      @keyframes staggerIn {
        0% { opacity: 0; transform: translateY(20px); }
        100% { opacity: 1; transform: translateY(0); }
      }

      @keyframes heartbeat {
        0%, 100% { transform: scale(1); }
        25% { transform: scale(1.1); }
        50% { transform: scale(1); }
      }

      @keyframes gentleFloat {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-8px); }
      }

      @keyframes orbitCW {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }

      @keyframes ringFill {
        0% { stroke-dashoffset: 502; }
        100% { stroke-dashoffset: 0; }
      }

      @keyframes btnPulse {
        0%, 100% { box-shadow: 0 0 0 0 rgba(201,169,110,0.7); }
        50% { box-shadow: 0 0 0 10px rgba(201,169,110,0); }
      }

      .tilt-card {
        transition: transform 0.15s ease-out, box-shadow 0.15s ease-out;
        transform-style: preserve-3d;
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);
};

const useTilt = () => {
  const ref = useRef(null);
  const handleMouseMove = useCallback((e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const rotateX = (e.clientY - centerY) / 10;
    const rotateY = -(e.clientX - centerX) / 10;
    ref.current.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    ref.current.style.boxShadow = `0 20px 40px rgba(201,169,110,0.2)`;
  }, []);
  const handleMouseLeave = useCallback(() => {
    if (!ref.current) return;
    ref.current.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg)';
    ref.current.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
  }, []);
  return { ref, onMouseMove: handleMouseMove, onMouseLeave: handleMouseLeave };
};

const MeshBackground = ({ dark: darkMode = false }) => (
  <>
    <div className="mesh-blob mesh-blob-1" style={{ background: darkMode ? 'rgba(201, 169, 110, 0.08)' : 'rgba(201, 169, 110, 0.15)' }} />
    <div className="mesh-blob mesh-blob-2" style={{ background: darkMode ? 'rgba(201, 169, 110, 0.05)' : 'rgba(201, 169, 110, 0.1)' }} />
    <div className="mesh-blob mesh-blob-3" style={{ background: darkMode ? 'rgba(201, 169, 110, 0.06)' : 'rgba(201, 169, 110, 0.12)' }} />
  </>
);

const calculateScores = (responses) => {
  const systemScores = {};
  Object.keys(ORGAN_INFO).forEach(key => systemScores[key] = 0);

  // Clinically weighted scoring:
  //  - Active symptom severity (0–4 scale): full weight 1.0, max = 4
  //  - Active binary yes/no (non-family): weight 0.8, max = 2 (lower resolution than scale)
  //  - Family history binary: weight 0.35, max = 2 (predictive risk, not active symptom)
  //  - Screener questions (0–2): weight 1.0, max = 2
  let weightedSum = 0, weightedMax = 0;

  Object.entries(responses).forEach(([key, value]) => {
    const parts = key.split('-');
    const type = parts[0];
    const localIdx = parseInt(parts[parts.length - 1]);
    if (isNaN(localIdx)) return;

    if (type === 'screener') {
      const sectionIdx = parseInt(parts[1]);
      const section = SCREENER_SECTIONS[sectionIdx];
      if (!section || !section.questions[localIdx]) return;
      const q = section.questions[localIdx];
      const isHistorySection = sectionIdx === 3; // 'history' section
      const weight = isHistorySection ? 0.35 : 1.0;
      const qMax = 2;
      weightedSum += value * weight;
      weightedMax += qMax * weight;
      q.systems.forEach(sys => { if (ORGAN_INFO[sys]) systemScores[sys] += value * weight; });

    } else if (type === 'full') {
      const categoryId = parts.slice(1, -1).join('-');
      const category = FULL_CATEGORIES.find(c => c.id === categoryId);
      if (!category || !category.questions[localIdx]) return;
      const q = category.questions[localIdx];
      const isFamily = categoryId === 'family';
      const isBinary = !!q.yesno;
      let weight, qMax;
      if (isFamily)       { weight = 0.35; qMax = 2; }
      else if (isBinary)  { weight = 0.8;  qMax = 2; }
      else                { weight = 1.0;  qMax = 4; }
      weightedSum += value * weight;
      weightedMax += qMax * weight;
      q.systems.forEach(sys => { if (ORGAN_INFO[sys]) systemScores[sys] += value * weight; });
    }
  });

  const affectedSystems = Object.entries(systemScores)
    .filter(([, s]) => s > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([system]) => system);

  const imbalanceScore = weightedMax > 0
    ? Math.min(100, Math.round((weightedSum / weightedMax) * 100))
    : 0;

  const totalSymptoms = Object.values(responses).filter(v => v > 0).length;

  return { systemScores, affectedSystems, totalSymptoms, imbalanceScore };
};


const HORMONE_LAB_DATA = {
  estradiol: {
    name: 'Estradiol (E2)',
    unit: 'pg/mL',
    color: '#E8956D',
    optimalMin: 80,
    optimalMax: 200,
    normalMin: 30,
    normalMax: 400,
    description: 'Primary estrogen — drives brain, bone, heart, and reproductive function',
    low: 'Brain fog, hot flashes, bone loss, dry skin, poor sleep',
    high: 'Breast tenderness, bloating, heavy periods, mood swings',
    data: [
      { month: 'Month 1', value: 28, target: 120 },
      { month: 'Month 2', value: 45, target: 125 },
      { month: 'Month 3', value: 72, target: 130 },
      { month: 'Month 4', value: 98, target: 135 },
      { month: 'Month 5', value: 118, target: 140 },
      { month: 'Month 6', value: 131, target: 140 },
    ],
  },
  progesterone: {
    name: 'Progesterone (P4)',
    unit: 'ng/mL',
    color: '#7BBFAA',
    optimalMin: 10,
    optimalMax: 25,
    normalMin: 1,
    normalMax: 30,
    description: 'The calming hormone — balances estrogen, promotes sleep, reduces anxiety',
    low: 'Insomnia, anxiety, PMS, heavy periods, estrogen dominance',
    high: 'Drowsiness, breast tenderness (rare at physiologic doses)',
    data: [
      { month: 'Month 1', value: 0.8, target: 12 },
      { month: 'Month 2', value: 2.1, target: 13 },
      { month: 'Month 3', value: 5.4, target: 14 },
      { month: 'Month 4', value: 8.2, target: 15 },
      { month: 'Month 5', value: 10.5, target: 15 },
      { month: 'Month 6', value: 12.8, target: 15 },
    ],
  },
  testosterone: {
    name: 'Testosterone (T)',
    unit: 'ng/dL',
    color: '#A0C4FF',
    optimalMin: 25,
    optimalMax: 60,
    normalMin: 8,
    normalMax: 80,
    description: 'Vitality hormone — drives libido, energy, muscle tone, and cognitive drive',
    low: 'Low libido, fatigue, muscle loss, poor motivation, brain fog',
    high: 'Acne, hair loss, irritability (at supraphysiologic levels)',
    data: [
      { month: 'Month 1', value: 9, target: 40 },
      { month: 'Month 2', value: 14, target: 42 },
      { month: 'Month 3', value: 21, target: 44 },
      { month: 'Month 4', value: 29, target: 45 },
      { month: 'Month 5', value: 36, target: 46 },
      { month: 'Month 6', value: 42, target: 46 },
    ],
  },
  cortisol: {
    name: 'Cortisol (AM)',
    unit: 'µg/dL',
    color: '#FFD166',
    optimalMin: 10,
    optimalMax: 18,
    normalMin: 6,
    normalMax: 25,
    description: 'Stress hormone — when chronically elevated, suppresses all sex hormones',
    low: 'Fatigue, low blood pressure, poor stress response',
    high: 'Anxiety, weight gain, thyroid suppression, progesterone steal',
    data: [
      { month: 'Month 1', value: 24, target: 14 },
      { month: 'Month 2', value: 22, target: 14 },
      { month: 'Month 3', value: 20, target: 14 },
      { month: 'Month 4', value: 18, target: 14 },
      { month: 'Month 5', value: 16, target: 14 },
      { month: 'Month 6', value: 14, target: 14 },
    ],
  },
};

const SUPPLEMENT_DATA = [
  {
    name: 'Pregnenolone',
    category: 'Compounded Hormone Precursor',
    color: '#D4A5C9',
    dose: '25–100mg (custom compounded)',
    timing: 'Morning with food',
    description: 'The "mother hormone" — pregnenolone is the precursor from which all other steroid hormones are synthesized, including estrogen, progesterone, testosterone, DHEA, and cortisol. Prescribed and compounded to precise therapeutic doses at a licensed compounding pharmacy.',
    benefits: ['Enhances memory and cognitive function', 'Supports mood and reduces anxiety', 'Precursor to DHEA and sex hormones', 'Neuroprotective effects', 'Supports adrenal function', 'Custom compounded for individual dosing precision'],
    evidence: 'Well-documented in adrenal insufficiency and cognitive support. Synthesized from cholesterol in the mitochondria. Compounding allows dosing not available in commercial products.',
    caution: 'Compounded prescription. Start low; can convert to cortisol or estrogen. Monitor hormone levels at 6–8 weeks.',
  },
  {
    name: 'Vaginal Suppository (Lubrication)',
    category: 'Compounded — Vaginal Health',
    color: '#F4A7B9',
    dose: 'Custom compounded (per Rx)',
    timing: 'Nightly × 2 weeks, then 2–3x/week',
    description: 'Custom-compounded vaginal suppositories restore tissue integrity, moisture, and elasticity to vaginal tissue affected by estrogen decline (genitourinary syndrome of menopause). Formulations may include topical estradiol, estriol (E3), DHEA, hyaluronic acid, or vitamin E in a cocoa butter or glycerin base.',
    benefits: ['Restores vaginal mucosal thickness and moisture', 'Reduces dyspareunia (painful intercourse)', 'Improves urinary urgency and recurrent UTI risk', 'Topical delivery = minimal systemic absorption', 'Improves microbiome pH and Lactobacillus colonization', 'Available without uterine progesterone coverage (topical E3)'],
    evidence: 'Vaginal estrogen is the gold standard for genitourinary syndrome of menopause (GSM). Compounded estriol (E3) has an excellent safety profile. DHEA (prasterone) FDA-approved for dyspareunia.',
    caution: 'If using estradiol, discuss need for systemic progesterone coverage. Avoid petroleum-based products. Partner absorption minimal but noted.',
  },
  {
    name: 'Libido Stimulating Suppository',
    category: 'Compounded — Sexual Health',
    color: '#E8789A',
    dose: 'Custom compounded (per Rx)',
    timing: 'As directed — typically 30–60 min prior to intimacy',
    description: 'A proprietary compounded formula designed to enhance female sexual response through localized blood flow and tissue sensitivity. May include a combination of DHEA, testosterone, aminophylline, ergoloid mesylate, or PGE1 analogs in a specialized base for enhanced mucosal absorption.',
    benefits: ['Increases localized blood flow to genital tissue', 'Enhances arousal and lubrication response', 'May reduce time to arousal', 'Improves clitoral and labial sensitivity', 'Addresses hypoactive sexual desire and FSAD', 'Non-systemic, targeted delivery'],
    evidence: 'Compounded sexual health suppositories are widely used in functional and integrative medicine. Individual formulations vary — efficacy depends on underlying hormonal status and formulation.',
    caution: 'Prescription only. Not for use during pregnancy. Discuss with provider before use with systemic hormone therapy. Individual response varies.',
  },
  {
    name: 'Low Dose Naltrexone (LDN)',
    category: 'Compounded — Immune Modulator',
    color: '#A0C4FF',
    dose: '1.5–4.5mg (compounded)',
    timing: 'Bedtime (10 PM – midnight)',
    description: 'At sub-pharmacologic doses (1.5–4.5mg vs. 50mg addiction dose), naltrexone transiently blocks opioid receptors, triggering a rebound upregulation of endorphins and enkephalins. This produces powerful anti-inflammatory, immune-modulating, and hormonal benefits particularly relevant for autoimmune thyroid disease, chronic inflammation, and fibromyalgia.',
    benefits: ['Reduces neuroinflammation and microglial activation', 'Modulates Th1/Th2 immune balance (Hashimoto\'s, lupus)', 'Reduces fatigue and brain fog in autoimmune conditions', 'Lowers thyroid antibody titers (TPO/TG)', 'Supports endogenous endorphin production', 'Emerging evidence for fibromyalgia and endometriosis pain'],
    evidence: 'Growing body of evidence across > 30 conditions. Compounded at specialized pharmacies since commercial low-dose formulation is not available. Must be prescribed and monitored by qualified practitioner.',
    caution: 'Do NOT use if taking opioid medications — will precipitate withdrawal. Take at bedtime only. Start at 1.5mg and titrate. May cause vivid dreams initially (resolves in 2 weeks).',
  },
  {
    name: 'GHK-Cu Peptide',
    category: 'Compounded Peptide',
    color: '#7BBFAA',
    dose: '1–2mg subcutaneous or topical cream',
    timing: 'Daily SC injection or topical AM + PM',
    description: 'Copper peptide GHK-Cu (glycine-histidine-lysine copper) is a naturally occurring tripeptide that declines significantly with age. It exerts powerful tissue repair, anti-inflammatory, and collagen-stimulating effects throughout the body. Particularly relevant in women experiencing hormone-related skin aging, hair thinning, and oxidative tissue damage.',
    benefits: ['Stimulates collagen and elastin synthesis in skin', 'Promotes wound healing and tissue regeneration', 'Reduces inflammatory gene expression (TNF-α, IL-6)', 'Reverses hair follicle miniaturization (hair loss)', 'Supports nerve repair and myelin regeneration', 'Antioxidant — chelates and neutralizes free copper ions'],
    evidence: 'Extensive preclinical evidence. Topical GHK-Cu well-studied for skin aging and wound healing. Subcutaneous peptide protocols used in functional medicine for systemic regenerative benefit. Compounded for precise dosing.',
    caution: 'Compounded peptide — refrigerate. Use sterile injection technique for SC form. May cause mild injection site reaction. Use topical form if needle-averse.',
  },
  {
    name: 'Vitamin D3 + K2',
    category: 'Hormone Modulator',
    color: '#F4B942',
    dose: '5,000–10,000 IU D3 / 200mcg K2',
    timing: 'With largest meal (fat-soluble)',
    description: 'Vitamin D functions as a steroid hormone, not a vitamin. Its receptor is present in virtually every tissue including ovaries, uterus, breast, and brain. Deficiency is epidemic and directly impairs hormone production.',
    benefits: ['Regulates estrogen and testosterone production', 'Reduces breast cancer risk', 'Supports bone density (with K2)', 'Improves insulin sensitivity', 'Reduces inflammatory cytokines', 'Essential for thyroid function'],
    evidence: 'Optimal level: 60–80 ng/mL. K2 directs calcium to bones, preventing arterial calcification. Most patients need 5,000–8,000 IU to maintain optimal levels.',
    caution: 'Recheck serum level in 90 days. Toxicity is rare but possible at extreme doses.',
  },
  {
    name: 'GLP-1 Support',
    category: 'Metabolic',
    color: '#A0C4FF',
    dose: 'As prescribed (semaglutide/tirzepatide)',
    timing: 'Weekly injection per protocol',
    description: 'GLP-1 receptor agonists (like semaglutide) profoundly interact with the female hormonal system. They reduce insulin resistance, support weight management, and have emerging evidence for PCOS and perimenopause metabolic dysregulation.',
    benefits: ['Reduces insulin resistance (key in PCOS)', 'Supports weight management around menopause', 'Reduces inflammation and oxidative stress', 'Improves gut motility and estrobolome function', 'Cardioprotective in metabolic syndrome', 'May reduce hot flash severity'],
    evidence: 'Semaglutide (Ozempic/Wegovy) and tirzepatide (Mounjaro/Zepbound) are FDA-approved. Emerging evidence for hormonal benefits beyond weight loss.',
    caution: 'Requires prescription. Monitor for GI side effects. Must pair with adequate protein intake.',
  },
  {
    name: 'Glutathione',
    category: 'Antioxidant / Detox',
    color: '#7BBFAA',
    dose: '500–1,000mg (IV: 600–1,200mg)',
    timing: 'Morning, or IV weekly per protocol',
    description: 'The master antioxidant — glutathione is produced by every cell and is essential for Phase II liver detoxification of estrogen metabolites. Low glutathione accelerates estrogen dominance and oxidative damage to ovarian follicles.',
    benefits: ['Supports liver Phase II estrogen detox', 'Protects ovarian reserve from oxidative damage', 'Reduces estrogen-driven inflammation', 'Skin brightening and anti-aging effects', 'Supports mitochondrial energy production', 'Enhances immune regulation'],
    evidence: 'IV glutathione is the most bioavailable form. Oral liposomal glutathione is a reasonable alternative. N-Acetyl-Cysteine (NAC) is a precursor and effective oral option.',
    caution: 'Extremely safe. Some patients experience detox reactions initially.',
  },
  {
    name: 'Low-Dose Thyroid (T3/T4)',
    category: 'Thyroid Support',
    color: '#A8D8B9',
    dose: 'As prescribed (LDN/desiccated/compounded)',
    timing: 'Morning, 30–60 min before food',
    description: 'Conventional medicine often treats TSH alone. Functional medicine evaluates Free T3, Free T4, and Reverse T3. Desiccated thyroid (NDT) provides both T4 and the active T3, better addressing the T4→T3 conversion failure common in perimenopause.',
    benefits: ['Restores metabolic rate and energy', 'Eliminates cold intolerance', 'Reverses hair thinning from thyroid cause', 'Improves cognition and mood', 'Supports weight loss when thyroid is the driver', 'Addresses rT3 pooling from cortisol excess'],
    evidence: 'NDT (Armour/NP Thyroid) and compounded T3/T4 combinations outperform T4-only (Synthroid) in patient-reported outcomes in multiple studies.',
    caution: 'Must be monitored. Can worsen adrenal insufficiency if cortisol is not addressed first. Requires lab monitoring every 6–8 weeks during optimization.',
  },
  {
    name: 'B-Complex (Methylated)',
    category: 'Methylation Support',
    color: '#E8956D',
    dose: 'B-complex with methyl-B12 + methylfolate',
    timing: 'Morning with breakfast',
    description: 'B vitamins are essential cofactors for estrogen methylation and detoxification. Methylated forms (5-MTHF, methylcobalamin) are critical for women with MTHFR gene variants who cannot convert synthetic B vitamins.',
    benefits: ['Supports COMT enzyme for estrogen methylation', 'Reduces homocysteine (cardiovascular protection)', 'Essential for neurotransmitter synthesis (serotonin, dopamine)', 'Supports adrenal function and cortisol balance', 'Required for folate cycle and DNA repair', 'Improves energy at the cellular level'],
    evidence: 'B6 reduces PMS symptoms (pyridoxine at 50–100mg). B12 deficiency is common on metformin/GLP-1. Methylated forms required for MTHFR variants.',
    caution: 'Use methylated forms only. High-dose B6 (>500mg) can cause peripheral neuropathy.',
  },
  {
    name: 'Magnesium Glycinate',
    category: 'Essential Mineral',
    color: '#B8D4E8',
    dose: '400–600mg elemental',
    timing: 'Evening (promotes sleep)',
    description: 'Magnesium is required for over 300 enzymatic reactions including cortisol regulation, insulin signaling, estrogen binding, and progesterone receptor function. Most women are deficient.',
    benefits: ['Reduces cortisol and HPA axis hyperactivity', 'Improves sleep quality and depth', 'Reduces menstrual cramping and PMS', 'Supports thyroid hormone conversion', 'Improves insulin sensitivity', 'Natural muscle relaxant and migraine prevention'],
    evidence: 'Glycinate form is best absorbed and least likely to cause GI distress. Malate is preferred for fibromyalgia/fatigue. Target serum RBC magnesium (not serum) >5.5 mg/dL.',
    caution: 'Start with 200mg and titrate up. High doses may cause loose stools.',
  },
  {
    name: 'Omega-3 (EPA/DHA)',
    category: 'Anti-Inflammatory',
    color: '#F0C4A0',
    dose: '2–4g EPA+DHA combined',
    timing: 'With meals (divided doses)',
    description: 'High-dose pharmaceutical-grade omega-3 fatty acids reduce the systemic inflammation that drives hormone receptor resistance, supports brain hormone signaling, and is cardioprotective in the post-estrogen period.',
    benefits: ['Reduces systemic inflammation affecting hormone receptors', 'Supports brain estrogen receptor sensitivity', 'Cardioprotective: reduces triglycerides and arterial inflammation', 'Reduces hot flash frequency and severity', 'Supports mood and reduces depression risk', 'Anti-estrogenic in breast tissue (cancer protective)'],
    evidence: 'Pharmaceutical-grade (triglyceride form) only. EPA is most anti-inflammatory; DHA is most brain-supportive. IFOS-certified for purity.',
    caution: 'Blood-thinning at high doses. Pause before surgery. Refrigerate to prevent oxidation.',
  },
  {
    name: 'Vitex (Chaste Tree)',
    category: 'Hormone Balancer',
    color: '#D4A5C9',
    dose: '400–500mg standardized extract',
    timing: 'Morning (empty stomach)',
    description: 'Vitex agnus-castus acts on the pituitary to increase LH and promote progesterone production in the luteal phase. It is clinically validated for PMS, luteal phase deficiency, and irregular cycles.',
    benefits: ['Increases progesterone in luteal phase', 'Reduces PMS symptoms (bloating, mood, breast tenderness)', 'Regulates irregular cycles', 'Reduces prolactin levels', 'Supports cycle regularity in PCOS', 'Useful during perimenopause transition'],
    evidence: 'Multiple RCTs confirm efficacy for PMS and cycle regulation. Effects begin at 3 months. Not a substitute for bioidentical progesterone in significant deficiency.',
    caution: 'Do not combine with oral contraceptives or dopamine-modulating medications. Not for use with dopamine antagonists.',
  },
];


const ScreenerQuestionnaireView = ({ currentSection, onNext, onPrev, onAnswer, responses }) => {
  const section = SCREENER_SECTIONS[currentSection];
  const screenerTotal = useMemo(() => SCREENER_SECTIONS.reduce((sum, s) => sum + s.questions.length, 0), []);

  return (
    <div style={{ ...dark, padding: '40px 20px', position: 'relative', zIndex: 1 }}>
      <MeshBackground dark />
      <div style={{ maxWidth: '600px', margin: '0 auto', position: 'relative', zIndex: 2 }}>
        <div style={{ marginBottom: '40px' }}>
          <h2 style={{ color: gold, fontSize: '14px', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '8px' }}>
            Section {currentSection + 1} of 4
          </h2>
          <h1 style={{ color: '#F9EDDC', fontSize: '40px', marginBottom: '20px' }}>{section.title}</h1>
          <div style={{ height: '4px', background: 'rgba(201,169,110,0.2)', borderRadius: '2px', overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              background: gold,
              width: `${((currentSection + 1) / 4) * 100}%`,
              transition: 'width 0.3s ease'
            }} />
          </div>
        </div>

        <div style={{ marginBottom: '40px' }}>
          {section.questions.map((q, idx) => (
            <div key={idx} style={{ marginBottom: '32px', animation: `staggerIn 0.5s ease-out ${idx * 0.1}s both` }}>
              <p style={{ color: '#F9EDDC', fontSize: '18px', fontWeight: '500', marginBottom: '16px' }}>{q.text}</p>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                {(() => {
                  const options = q.yesno ? ['Yes', 'Unsure', 'No'] : ['Yes', 'Sometimes', 'No'];
                  const severities = [2, 1, 0];
                  return options.map((label, i) => {
                    const isSelected = responses && responses[`screener-${currentSection}-${idx}`] === severities[i];
                    return (
                      <button
                        key={label}
                        onClick={() => onAnswer(currentSection, idx, severities[i])}
                      style={{
                        flex: '1',
                        minWidth: '100px',
                        padding: '14px 20px',
                        border: `2px solid ${gold}`,
                        background: isSelected ? gold : 'transparent',
                        color: isSelected ? '#0F0F1A' : gold,
                        fontSize: '16px',
                        fontWeight: '600',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        transform: isSelected ? 'scale(1.03)' : 'scale(1)',
                        boxShadow: isSelected ? `0 4px 16px rgba(201,169,110,0.4)` : 'none'
                      }}
                      onMouseEnter={(e) => {
                        if (!isSelected) {
                          e.target.style.background = gold;
                          e.target.style.color = '#0F0F1A';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isSelected) {
                          e.target.style.background = 'transparent';
                          e.target.style.color = gold;
                        }
                      }}
                    >
                      {label}
                    </button>
                    );
                  });
                })()}
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '16px', justifyContent: 'space-between' }}>
          <button
            onClick={onPrev}
            disabled={currentSection === 0}
            style={{
              padding: '12px 24px',
              background: currentSection === 0 ? 'rgba(201,169,110,0.2)' : gold,
              color: currentSection === 0 ? 'rgba(201,169,110,0.4)' : '#0F0F1A',
              border: 'none',
              borderRadius: '8px',
              cursor: currentSection === 0 ? 'not-allowed' : 'pointer',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <ChevronLeft size={20} /> Previous
          </button>
          <button
            onClick={onNext}
            style={{
              padding: '12px 24px',
              background: gold,
              color: '#0F0F1A',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            {currentSection === 3 ? 'See Results' : 'Next'} <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};


const getScoreInterpretation = (score) => {
  if (score <= 20) return { label: 'Minimal', color: '#4CAF82', desc: 'Your hormone systems appear relatively balanced.' };
  if (score <= 40) return { label: 'Mild Imbalance', color: '#7BBFAA', desc: 'Some hormonal disruption is present.' };
  if (score <= 60) return { label: 'Moderate Imbalance', color: '#C9A96E', desc: 'Multiple systems are showing stress.' };
  if (score <= 80) return { label: 'Significant Imbalance', color: '#E8956D', desc: 'Your hormones need attention.' };
  return { label: 'Severe Imbalance', color: '#E05252', desc: 'Comprehensive hormone support is strongly recommended.' };
};

const LabAnalyticsPanel = () => {
  const [activeHormone, setActiveHormone] = useState('estradiol');
  const [hoveredPoint, setHoveredPoint] = useState(null);
  
  const hormone = HORMONE_LAB_DATA[activeHormone];
  const latest = hormone.data[hormone.data.length - 1];
  const isOnTrack = activeHormone === 'cortisol'
    ? latest.value <= hormone.optimalMax
    : latest.value >= hormone.optimalMin;
  const pctToOptimal = activeHormone === 'cortisol'
    ? Math.max(0, Math.min(100, ((hormone.optimalMax * 2 - latest.value) / (hormone.optimalMax * 2)) * 100))
    : Math.max(0, Math.min(100, (latest.value / hormone.optimalMax) * 100));
  
  const normalize = (val, min, max) => Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100));
  
  return (
    <div style={{ animation: 'staggerIn 0.3s ease-out' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ color: '#F9EDDC', fontSize: '24px', fontFamily: 'Georgia, serif', marginBottom: '4px' }}>
          Hormone Analytics
        </h2>
        <p style={{ color: 'rgba(249,237,232,0.5)', fontSize: '14px' }}>
          6-month treatment trajectory — tracking your path to hormonal balance
        </p>
      </div>
      
      {/* Hormone selector tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
        {Object.entries(HORMONE_LAB_DATA).map(([key, h]) => {
          const isActive = activeHormone === key;
          const lat = h.data[h.data.length - 1];
          const onTrack = key === 'cortisol' ? lat.value <= h.optimalMax : lat.value >= h.optimalMin;
          return (
            <button
              key={key}
              onClick={() => setActiveHormone(key)}
              style={{
                padding: '10px 20px',
                borderRadius: '24px',
                border: `2px solid ${isActive ? h.color : 'rgba(255,255,255,0.1)'}`,
                background: isActive ? `rgba(${h.color === '#E8956D' ? '232,149,109' : h.color === '#7BBFAA' ? '123,191,170' : h.color === '#A0C4FF' ? '160,196,255' : '255,209,102'},0.15)` : 'transparent',
                color: isActive ? h.color : 'rgba(249,237,232,0.5)',
                fontWeight: isActive ? '700' : '500',
                fontSize: '13px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: onTrack ? '#4CAF82' : '#E8956D', display: 'inline-block' }} />
              {h.name.split(' (')[0]}
            </button>
          );
        })}
      </div>
      
      {/* Status row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
        <div style={{ ...card, padding: '20px', borderColor: hormone.color }}>
          <div style={{ color: 'rgba(249,237,232,0.5)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>Current Level</div>
          <div style={{ color: hormone.color, fontSize: '32px', fontWeight: '700' }}>{latest.value}<span style={{ fontSize: '14px', marginLeft: '4px', color: 'rgba(249,237,232,0.5)' }}>{hormone.unit}</span></div>
          <div style={{ color: isOnTrack ? '#4CAF82' : '#E8956D', fontSize: '13px', fontWeight: '600', marginTop: '4px' }}>{isOnTrack ? '✓ In Range' : '↑ Needs Attention'}</div>
        </div>
        <div style={{ ...card, padding: '20px' }}>
          <div style={{ color: 'rgba(249,237,232,0.5)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>Optimal Range</div>
          <div style={{ color: '#F9EDDC', fontSize: '22px', fontWeight: '600' }}>{hormone.optimalMin}–{hormone.optimalMax}</div>
          <div style={{ color: 'rgba(249,237,232,0.4)', fontSize: '13px', marginTop: '4px' }}>{hormone.unit}</div>
        </div>
        <div style={{ ...card, padding: '20px' }}>
          <div style={{ color: 'rgba(249,237,232,0.5)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>Target (Month 6)</div>
          <div style={{ color: gold, fontSize: '22px', fontWeight: '600' }}>{latest.target}</div>
          <div style={{ color: 'rgba(249,237,232,0.4)', fontSize: '13px', marginTop: '4px' }}>{hormone.unit}</div>
        </div>
      </div>
      
      {/* Progress toward optimal — animated bar */}
      <div style={{ ...card, padding: '20px', marginBottom: '24px', borderColor: 'rgba(201,169,110,0.2)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
          <span style={{ color: 'rgba(249,237,232,0.7)', fontSize: '14px', fontWeight: '600' }}>Progress Toward Optimal</span>
          <span style={{ color: hormone.color, fontWeight: '700' }}>{Math.round(pctToOptimal)}%</span>
        </div>
        <div style={{ height: '10px', background: 'rgba(255,255,255,0.08)', borderRadius: '5px', overflow: 'hidden' }}>
          <div style={{
            height: '100%',
            width: `${pctToOptimal}%`,
            background: `linear-gradient(90deg, ${hormone.color}88, ${hormone.color})`,
            borderRadius: '5px',
            transition: 'width 1s ease',
            animation: 'ringFill 1.5s ease-out',
            boxShadow: `0 0 10px ${hormone.color}66`,
          }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px' }}>
          <span style={{ color: 'rgba(249,237,232,0.3)', fontSize: '11px' }}>Starting Point</span>
          <span style={{ color: 'rgba(249,237,232,0.3)', fontSize: '11px' }}>Optimal Zone</span>
        </div>
      </div>
      
      {/* Custom SVG Chart — trend line with reference zones */}
      <div style={{ ...card, padding: '24px', marginBottom: '24px', borderColor: 'rgba(201,169,110,0.2)', overflow: 'hidden' }}>
        <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h3 style={{ color: '#F9EDDC', fontSize: '16px', fontWeight: '600', marginBottom: '4px' }}>6-Month Treatment Trajectory</h3>
            <p style={{ color: 'rgba(249,237,232,0.4)', fontSize: '12px' }}>Your actual values vs. target protocol</p>
          </div>
          <div style={{ display: 'flex', gap: '16px', fontSize: '11px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><div style={{ width: '20px', height: '2px', background: hormone.color }} /><span style={{ color: 'rgba(249,237,232,0.5)' }}>Your Results</span></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><div style={{ width: '20px', height: '2px', background: 'rgba(255,255,255,0.3)', borderTop: '2px dashed rgba(255,255,255,0.3)' }} /><span style={{ color: 'rgba(249,237,232,0.5)' }}>Target</span></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><div style={{ width: '16px', height: '10px', background: `${hormone.color}22`, border: `1px solid ${hormone.color}44`, borderRadius: '2px' }} /><span style={{ color: 'rgba(249,237,232,0.5)' }}>Optimal Zone</span></div>
          </div>
        </div>
        
        {/* SVG chart */}
        {(() => {
          const chartW = 540, chartH = 200;
          const pad = { top: 20, right: 20, bottom: 30, left: 50 };
          const innerW = chartW - pad.left - pad.right;
          const innerH = chartH - pad.top - pad.bottom;
          const dataMin = hormone.normalMin;
          const dataMax = hormone.normalMax * 1.1;
          const toY = (v) => pad.top + innerH - ((v - dataMin) / (dataMax - dataMin)) * innerH;
          const toX = (i) => pad.left + (i / (hormone.data.length - 1)) * innerW;
          
          const actualPath = hormone.data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${toX(i)} ${toY(d.value)}`).join(' ');
          const targetPath = hormone.data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${toX(i)} ${toY(d.target)}`).join(' ');
          
          const optZoneTop = toY(hormone.optimalMax);
          const optZoneBot = toY(hormone.optimalMin);
          
          return (
            <svg viewBox={`0 0 ${chartW} ${chartH}`} style={{ width: '100%', overflow: 'visible' }}>
              {/* Optimal zone band */}
              <rect x={pad.left} y={optZoneTop} width={innerW} height={optZoneBot - optZoneTop}
                fill={hormone.color} fillOpacity="0.1" />
              <line x1={pad.left} y1={optZoneTop} x2={pad.left + innerW} y2={optZoneTop}
                stroke={hormone.color} strokeWidth="1" strokeDasharray="4 3" opacity="0.4" />
              <line x1={pad.left} y1={optZoneBot} x2={pad.left + innerW} y2={optZoneBot}
                stroke={hormone.color} strokeWidth="1" strokeDasharray="4 3" opacity="0.4" />
              <text x={pad.left + innerW + 4} y={optZoneTop + 4} style={{ fontSize: '9px', fill: hormone.color, opacity: 0.6 }}>Optimal Max</text>
              <text x={pad.left + innerW + 4} y={optZoneBot + 10} style={{ fontSize: '9px', fill: hormone.color, opacity: 0.6 }}>Optimal Min</text>
              
              {/* Y-axis gridlines */}
              {[0.25, 0.5, 0.75].map((pct, i) => {
                const yPos = pad.top + innerH * (1 - pct);
                const val = Math.round(dataMin + (dataMax - dataMin) * pct);
                return (
                  <g key={i}>
                    <line x1={pad.left} y1={yPos} x2={pad.left + innerW} y2={yPos} stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                    <text x={pad.left - 6} y={yPos + 4} textAnchor="end" style={{ fontSize: '10px', fill: 'rgba(249,237,232,0.3)' }}>{val}</text>
                  </g>
                );
              })}
              
              {/* X-axis labels */}
              {hormone.data.map((d, i) => (
                <text key={i} x={toX(i)} y={chartH - 4} textAnchor="middle" style={{ fontSize: '10px', fill: 'rgba(249,237,232,0.4)' }}>{d.month}</text>
              ))}
              
              {/* Target line (dashed) */}
              <path d={targetPath} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" strokeDasharray="5 4" />
              
              {/* Actual line (solid, animated) */}
              <path d={actualPath} fill="none" stroke={hormone.color} strokeWidth="2.5"
                strokeLinecap="round" strokeLinejoin="round"
                style={{ filter: `drop-shadow(0 0 4px ${hormone.color}88)`, animation: 'flowDash 3s linear' }}
              />
              
              {/* Data points */}
              {hormone.data.map((d, i) => (
                <g key={i} onMouseEnter={() => setHoveredPoint(i)} onMouseLeave={() => setHoveredPoint(null)} style={{ cursor: 'pointer' }}>
                  <circle cx={toX(i)} cy={toY(d.value)} r={hoveredPoint === i ? 7 : 4}
                    fill={hormone.color} stroke="#0F0F1A" strokeWidth="2"
                    style={{ transition: 'r 0.2s ease', filter: hoveredPoint === i ? `drop-shadow(0 0 8px ${hormone.color})` : 'none' }}
                  />
                  {hoveredPoint === i && (
                    <g>
                      <rect x={toX(i) - 35} y={toY(d.value) - 32} width="70" height="24" rx="4"
                        fill="#1A1A2E" stroke={hormone.color} strokeWidth="1" />
                      <text x={toX(i)} y={toY(d.value) - 16} textAnchor="middle"
                        style={{ fontSize: '11px', fill: hormone.color, fontWeight: '700' }}>
                        {d.value} {hormone.unit}
                      </text>
                    </g>
                  )}
                </g>
              ))}
            </svg>
          );
        })()}
      </div>
      
      {/* Info cards — what this hormone does + what symptoms mean */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
        <div style={{ ...card, padding: '20px', borderColor: `${hormone.color}44` }}>
          <div style={{ color: hormone.color, fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px', fontWeight: '600' }}>What It Does</div>
          <p style={{ color: 'rgba(249,237,232,0.75)', fontSize: '14px', lineHeight: 1.6 }}>{hormone.description}</p>
        </div>
        <div style={{ ...card, padding: '20px', borderColor: 'rgba(232,149,109,0.3)' }}>
          <div style={{ color: '#E8956D', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px', fontWeight: '600' }}>When Low</div>
          <p style={{ color: 'rgba(249,237,232,0.75)', fontSize: '14px', lineHeight: 1.6 }}>{hormone.low}</p>
        </div>
      </div>
      
      {/* Track status summary */}
      <div style={{ ...card, padding: '20px', background: isOnTrack ? 'rgba(76,175,130,0.08)' : 'rgba(232,149,109,0.08)', borderColor: isOnTrack ? '#4CAF82' : '#E8956D' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: isOnTrack ? '#4CAF82' : '#E8956D', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', flexShrink: 0 }}>
            {isOnTrack ? '✓' : '↑'}
          </div>
          <div>
            <div style={{ color: isOnTrack ? '#4CAF82' : '#E8956D', fontWeight: '700', fontSize: '15px' }}>
              {isOnTrack ? 'On Track' : 'Needs Continued Support'}
            </div>
            <div style={{ color: 'rgba(249,237,232,0.6)', fontSize: '13px', marginTop: '2px' }}>
              {isOnTrack
                ? `Your ${hormone.name.split(' (')[0]} is now within the optimal range. Continue your current protocol.`
                : `Your ${hormone.name.split(' (')[0]} is still below optimal. Your protocol is working — continue for results.`}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


const ScreenerResultsView = ({ scores, onContinue, onSubmitAccount, showModal, onModalChange, accountForm }) => {
  return (
    <div style={{ ...dark, padding: '40px 20px', position: 'relative', zIndex: 1, minHeight: '100vh' }}>
      <MeshBackground dark />
      <div style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center', position: 'relative', zIndex: 2 }}>
        <div style={{ marginBottom: '40px' }}>
          <svg width="160" height="160" viewBox="0 0 160 160" style={{ margin: '0 auto', display: 'block' }}>
            <circle cx="80" cy="80" r="70" fill="none" stroke="rgba(201,169,110,0.2)" strokeWidth="8" />
            <circle
              cx="80"
              cy="80"
              r="70"
              fill="none"
              stroke={gold}
              strokeWidth="8"
              strokeDasharray="502"
              strokeDashoffset={502 - (scores.imbalanceScore / 100) * 502}
              strokeLinecap="round"
              transform="rotate(-90 80 80)"
              style={{ animation: `ringFill 2s ease-out` }}
            />
            <text x="80" y="95" textAnchor="middle" style={{ fontSize: '48px', fontWeight: 'bold', fill: gold }}>
              {scores.imbalanceScore}
            </text>
            <text x="80" y="115" textAnchor="middle" style={{ fontSize: '14px', fill: 'rgba(249,237,232,0.6)' }}>
              Imbalance Score
            </text>
          </svg>
        </div>

        {(() => {
          const interp = getScoreInterpretation(scores.imbalanceScore);
          return (
            <div style={{ marginBottom: '32px', textAlign: 'center' }}>
              <div style={{ display: 'inline-block', padding: '12px 24px', background: `${interp.color}22`, border: `1px solid ${interp.color}`, borderRadius: '24px', marginBottom: '12px' }}>
                <span style={{ color: interp.color, fontSize: '14px', fontWeight: '700' }}>{interp.label}</span>
              </div>
              <p style={{ color: 'rgba(249,237,232,0.7)', fontSize: '16px' }}>{interp.desc}</p>
            </div>
          );
        })()}

        <h1 style={{ color: '#F9EDDC', fontSize: '36px', marginBottom: '16px' }}>Assessment Complete</h1>
        <p style={{ color: 'rgba(249,237,232,0.8)', fontSize: '18px', marginBottom: '32px' }}>
          Your assessment reveals patterns consistent with hormone imbalance affecting your {scores.affectedSystems.slice(0, 2).map(s => ORGAN_INFO[s]?.name || s).join(' and ')}.
        </p>

        <div style={{ background: 'rgba(201,169,110,0.08)', padding: '24px', borderRadius: '12px', marginBottom: '32px', border: `1px solid ${gold}` }}>
          <p style={{ color: gold, fontSize: '14px', fontWeight: '600', marginBottom: '8px', textTransform: 'uppercase' }}>Systems Identified</p>
          <p style={{ color: '#F9EDDC', fontSize: '16px' }}>
            {scores.affectedSystems.map(s => ORGAN_INFO[s]?.name || s).join(', ')}
          </p>
        </div>

        <button
          onClick={onContinue}
          style={{
            width: '100%',
            padding: '16px 24px',
            background: gold,
            color: '#0F0F1A',
            border: 'none',
            borderRadius: '8px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer',
            marginBottom: '16px',
            animation: `btnPulse 2s infinite`
          }}
        >
          Create Account & Continue Investigation
        </button>

        {showModal && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}>
            <div style={{
              background: '#1A1A2E',
              padding: '40px',
              borderRadius: '16px',
              maxWidth: '400px',
              width: '90%',
              border: `1px solid ${gold}`,
              animation: `staggerIn 0.3s ease-out`
            }}>
              <h2 style={{ color: '#F9EDDC', fontSize: '28px', marginBottom: '24px' }}>Create Your Account</h2>
              <input
                type="text"
                placeholder="Your name"
                value={accountForm.name}
                onChange={(e) => onModalChange({ ...accountForm, name: e.target.value })}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  background: 'rgba(255,255,255,0.05)',
                  border: `1px solid ${gold}`,
                  color: '#F9EDDC',
                  borderRadius: '8px',
                  marginBottom: '16px',
                  fontSize: '16px'
                }}
              />
              <input
                type="email"
                placeholder="Your email"
                value={accountForm.email}
                onChange={(e) => onModalChange({ ...accountForm, email: e.target.value })}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  background: 'rgba(255,255,255,0.05)',
                  border: `1px solid ${gold}`,
                  color: '#F9EDDC',
                  borderRadius: '8px',
                  marginBottom: '24px',
                  fontSize: '16px'
                }}
              />
              <button
                onClick={onSubmitAccount}
                style={{
                  width: '100%',
                  padding: '12px 24px',
                  background: gold,
                  color: '#0F0F1A',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Continue Your Investigation
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const FullQuestionnaireView = ({ currentCategory, onNext, onPrev, onAnswer, patientName, responses }) => {
  const category = FULL_CATEGORIES[currentCategory];
  const isBinary = category.type === 'binary';

  return (
    <div style={{ ...dark, padding: '40px 20px', position: 'relative', zIndex: 1 }}>
      <MeshBackground dark />
      <div style={{ maxWidth: '700px', margin: '0 auto', position: 'relative', zIndex: 2 }}>
        <div style={{ marginBottom: '8px', color: gold, fontSize: '14px', fontWeight: '600' }}>
          Category {currentCategory + 1} of 6
        </div>
        <h1 style={{ color: '#F9EDDC', fontSize: '36px', marginBottom: '8px' }}>{category.title}</h1>
        {patientName && <p style={{ color: 'rgba(249,237,232,0.6)', marginBottom: '32px' }}>Welcome back, {patientName}! Your screener results are pre-loaded.</p>}

        <div style={{ height: '4px', background: 'rgba(201,169,110,0.2)', borderRadius: '2px', overflow: 'hidden', marginBottom: '40px' }}>
          <div style={{
            height: '100%',
            background: gold,
            width: `${((currentCategory + 1) / 6) * 100}%`,
            transition: 'width 0.3s ease'
          }} />
        </div>

        <div style={{ marginBottom: '40px' }}>
          {category.questions.map((q, idx) => (
            <div key={idx} style={{ marginBottom: '36px', animation: `staggerIn 0.5s ease-out ${idx * 0.1}s both` }}>
              <p style={{ color: '#F9EDDC', fontSize: '18px', fontWeight: '500', marginBottom: '16px' }}>{q.text}</p>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                {(q.yesno || isBinary) ? (
                  ['Yes', 'Unsure', 'No'].map((label, i) => {
                    const isSelected = responses && responses[`full-${currentCategory}-${idx}`] === (i === 0 ? 2 : i === 1 ? 1 : 0);
                    return (
                      <button
                        key={label}
                        onClick={() => onAnswer(currentCategory, idx, i === 0 ? 2 : i === 1 ? 1 : 0)}
                        style={{
                          flex: '1',
                          minWidth: '100px',
                          padding: '12px 16px',
                          border: `2px solid ${gold}`,
                          background: isSelected ? gold : 'transparent',
                          color: isSelected ? '#0F0F1A' : gold,
                          fontSize: '14px',
                          fontWeight: '600',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          transform: isSelected ? 'scale(1.03)' : 'scale(1)',
                          boxShadow: isSelected ? `0 4px 16px rgba(201,169,110,0.4)` : 'none'
                        }}
                        onMouseEnter={(e) => {
                          if (!isSelected) {
                            e.target.style.background = gold;
                            e.target.style.color = '#0F0F1A';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isSelected) {
                            e.target.style.background = 'transparent';
                            e.target.style.color = gold;
                          }
                        }}
                      >
                        {label}
                      </button>
                    );
                  })
                ) : (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ color: 'rgba(201,169,110,0.5)', fontSize: '11px' }}>← No symptoms</span>
                      <span style={{ color: 'rgba(201,169,110,0.5)', fontSize: '11px' }}>Most severe →</span>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {[0, 1, 2, 3, 4].map((val) => {
                        const severityLabels = ['None', 'Mild', 'Moderate', 'Significant', 'Severe'];
                        const isSelected = responses && responses[`full-${currentCategory}-${idx}`] === val;
                        return (
                          <button
                            key={val}
                            onClick={() => onAnswer(currentCategory, idx, val)}
                            style={{
                              flex: '1',
                              minWidth: '70px',
                              padding: '12px 8px',
                              border: `2px solid ${gold}`,
                              background: isSelected ? gold : 'transparent',
                              color: isSelected ? '#0F0F1A' : gold,
                              fontSize: '14px',
                              fontWeight: '600',
                              borderRadius: '8px',
                              cursor: 'pointer',
                              transition: 'all 0.2s ease',
                              transform: isSelected ? 'scale(1.03)' : 'scale(1)',
                              boxShadow: isSelected ? `0 4px 16px rgba(201,169,110,0.4)` : 'none'
                            }}
                            onMouseEnter={(e) => {
                              if (!isSelected) {
                                e.target.style.background = gold;
                                e.target.style.color = '#0F0F1A';
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (!isSelected) {
                                e.target.style.background = 'transparent';
                                e.target.style.color = gold;
                              }
                            }}
                            title={severityLabels[val]}
                          >
                            {severityLabels[val]}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '16px', justifyContent: 'space-between' }}>
          <button
            onClick={onPrev}
            disabled={currentCategory === 0}
            style={{
              padding: '12px 24px',
              background: currentCategory === 0 ? 'rgba(201,169,110,0.2)' : gold,
              color: currentCategory === 0 ? 'rgba(201,169,110,0.4)' : '#0F0F1A',
              border: 'none',
              borderRadius: '8px',
              cursor: currentCategory === 0 ? 'not-allowed' : 'pointer',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <ChevronLeft size={20} /> Previous
          </button>
          <button
            onClick={onNext}
            style={{
              padding: '12px 24px',
              background: gold,
              color: '#0F0F1A',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            {currentCategory === 5 ? 'See Visualization' : 'Next'} <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Provider Population Brain (labeled anatomy + patient mapping) ──────────
// ─── Shared HormoneFigure body component for both brain visualizations ────────
// ══════════════════════════════════════════════════════════════════════════════
//  ORGAN SYSTEM MAP — coordinates calibrated to the 800×1400 HormoneFigure SVG
//  Body center ≈ x:405  |  Head top: y:116  |  Feet: y:1350
//  Each entry: [cx, cy, rx, ry, labelX, labelY, labelAnchor, lineToX, lineToY]
// ══════════════════════════════════════════════════════════════════════════════
// ══════════════════════════════════════════════════════════════════════════
//  FEMALE BODY ATLAS — data from user's design
//  viewBox: 0 0 800 1450
// ══════════════════════════════════════════════════════════════════════════
const organData = [
  {
    id:'brain', label:'Brain / Hypothalamus', systemId:'brain', color:'#ff5fd2',
    cx:400, cy:198, rx:80, ry:90,
    paths:[
      'M357 114c-18 2-33 12-41 28-18 0-33 11-40 27-8 18-6 38 6 53-6 20 2 40 21 51 13 8 29 9 43 5 13 12 32 18 50 14 17-4 31-15 39-30 16 2 31-3 42-14 13-12 20-29 18-47-1-10-5-19-11-27 7-13 9-30 4-45-8-21-28-35-50-35-12-10-26-15-42-15-14 0-27 5-39 13z',
      'M319 155c20 4 35 15 46 32','M380 138c-9 16-13 33-11 51',
      'M440 153c-18 7-31 20-39 37','M300 198c18 0 34 5 48 15',
      'M347 223c20 3 37 12 51 27','M402 219c18 2 34 9 47 21',
      'M331 258c16-3 32-1 46 6','M392 258c15-2 30 1 43 9'
    ]
  },
  {
    id:'pituitary', label:'Pituitary Gland', systemId:'brain', color:'#ff9cf0',
    cx:393, cy:244, rx:22, ry:14,
    paths:['M385 238c10-4 18 0 22 9 1 7-5 14-14 16-10 1-18-4-18-12 0-6 3-10 10-13z']
  },
  {
    id:'thyroid', label:'Thyroid', systemId:'thyroid', color:'#65e7ff',
    cx:400, cy:383, rx:55, ry:30,
    paths:[
      'M357 365c10-20 29-25 44-12 7 6 11 15 12 26-1 14-8 26-20 33-12 5-23 0-31-13-6-12-8-24-5-34z',
      'M444 365c-10-20-29-25-44-12-7 6-11 15-12 26 1 14 8 26 20 33 12 5 23 0 31-13 6-12 8-24 5-34z'
    ]
  },
  {
    id:'heart', label:'Heart', systemId:'heart', color:'#FF7B9C',
    cx:318, cy:455, rx:44, ry:44,
    paths:['M318 418 C 296 398 268 398 266 416 C 264 434 292 458 318 480 C 344 458 372 434 370 416 C 368 398 340 398 318 418 Z']
  },
  {
    id:'liver', label:'Liver', systemId:'liver', color:'#ff4c34',
    cx:420, cy:521, rx:95, ry:52,
    paths:['M292 487c30-33 82-50 153-51 68-1 125 13 170 41 16 10 23 27 18 48-7 24-25 41-52 49-46 15-104 20-173 16-65-4-114-16-146-35-33-20-39-47-18-68 13-13 28-13 48 0z']
  },
  {
    id:'adrenals', label:'Adrenal Glands', systemId:'adrenal', color:'#ffc52f',
    cx:400, cy:585, rx:80, ry:35,
    paths:[
      'M338 573c24-7 45-1 61 18 13 16 17 35 12 56-22 7-43 2-61-14-18-17-25-37-21-60 2 0 5 0 9 0z',
      'M463 552c22-10 44-9 65 4 18 12 29 30 33 53-22 11-44 10-64-2-21-13-33-31-36-54 0 0 1 0 2 0z'
    ]
  },
  {
    id:'intestines', label:'Gut / Microbiome', systemId:'gut', color:'#ff6a4c',
    cx:400, cy:748, rx:105, ry:95,
    paths:[
      'M338 624c-37 15-55 46-52 91-5 44 6 83 33 117 20 25 50 40 90 45 55 7 108 0 158-21 39-16 61-47 66-92 5-45-10-85-44-118-35-33-81-50-139-51-42-1-79 9-112 29z',
      'M322 692c18-14 39-20 61-18 22 2 40 11 54 28 15 18 18 40 9 66-10 26-28 41-54 45-27 4-50-3-69-21-18-18-27-40-25-66 2-14 10-26 24-34z',
      'M438 670c18-12 38-16 58-10 20 6 35 18 44 37 10 21 10 42 1 63-10 22-27 35-49 40-25 4-47-2-64-18-18-17-26-37-24-62 2-21 13-38 34-50z',
      'M372 782c16-8 33-10 50-5 18 4 31 15 39 31 8 16 8 33 0 49-9 17-23 28-41 33-19 4-37 1-53-8-17-10-28-24-32-43-5-22 1-40 17-57 6-1 13-1 20 0z'
    ]
  },
  {
    id:'uterus', label:'Uterus', systemId:'uterus', color:'#ff5a93',
    cx:400, cy:945, rx:52, ry:65,
    paths:[
      'M361 905c11-20 28-34 50-43 19-8 39-8 58 0 22 9 39 23 50 43 5 10 7 19 5 29-3 12-10 22-21 30-10 7-22 10-36 10h-8v52c0 30-11 56-34 78-8 7-16 11-24 11s-16-4-24-11c-23-22-34-48-34-78v-52h-8c-14 0-26-3-36-10-11-8-18-18-21-30-2-10 0-19 5-29z',
      'M353 903c-29 0-55 8-78 24-25 18-39 40-43 68 20 5 39 2 57-9 19-10 34-25 45-44 8-14 14-27 19-39z',
      'M447 903c29 0 55 8 78 24 25 18 39 40 43 68-20 5-39 2-57-9-19-10-34-25-45-44-8-14-14-27-19-39z'
    ]
  },
  {
    id:'ovaries', label:'Ovaries', systemId:'ovaries', color:'#ffb3f2',
    cx:400, cy:978, rx:100, ry:35,
    paths:[
      'M291 964c15-17 34-23 57-18 18 4 31 16 39 35 5 17 2 33-8 48-10 15-25 24-44 27-19 2-35-3-48-16-12-13-18-28-17-45 1-12 8-23 21-31z',
      'M509 964c-15-17-34-23-57-18-18 4-31 16-39 35-5 17-2 33 8 48 10 15 25 24 44 27 19 2 35-3 48-16 12-13 18-28 17-45-1-12-8-23-21-31z'
    ]
  },
  {
    id:'bones', label:'Spine / Bones', systemId:'bones', color:'#c8e6ff',
    cx:400, cy:690, rx:16, ry:200,
    paths:[
      'M400 292 L400 1098',
      'M263 918c38 27 71 41 100 42','M537 918c-38 27-71 41-100 42',
      'M328 982 L292 1112','M472 982 L508 1112',
      'M292 1112 L259 1268','M508 1112 L541 1268'
    ]
  }
];

const bodyNodes = [
  [400,72],[357,85],[444,85],[321,111],[479,111],[292,150],[509,148],[270,210],[531,209],[262,286],[539,286],
  [243,359],[557,359],[225,438],[575,438],[214,519],[586,519],[209,604],[591,604],[214,692],[586,692],[225,784],[575,784],
  [241,878],[559,878],[269,969],[531,969],[301,1058],[499,1058],[328,1160],[472,1160],[352,1261],[448,1261],
  [366,1360],[434,1360],[338,1299],[462,1299],[308,1211],[492,1211],[280,1094],[520,1094],[254,992],[546,992],
  [233,892],[567,892],[217,799],[583,799],[208,706],[592,706],[207,616],[593,616],[214,528],[586,528],[228,444],[572,444],
  [249,369],[551,369],[278,303],[522,303],[307,243],[493,243],[337,188],[463,188],[364,137],[436,137],
  [400,171],[400,252],[400,338],[400,425],[400,514],[400,602],[400,692],[400,783],[400,877],[400,970],[400,1062],[400,1156],
  [310,416],[490,416],[286,536],[514,536],[281,660],[519,660],[302,809],[498,809],[323,942],[477,942],[350,1092],[450,1092],
  [182,515],[618,515],[176,632],[624,632],[182,752],[618,752],[196,877],[604,877],[220,1007],[580,1007],[249,1140],[551,1140]
];

const bodyLinks = [
  [0,1],[0,2],[1,3],[2,4],[3,5],[4,6],[5,7],[6,8],[7,9],[8,10],[9,11],[10,12],[11,13],[12,14],[13,15],[14,16],
  [15,17],[16,18],[17,19],[18,20],[19,21],[20,22],[21,23],[22,24],[23,25],[24,26],[25,27],[26,28],[27,29],[28,30],
  [29,31],[30,32],[31,33],[32,34],[33,35],[34,36],[35,37],[36,38],[37,39],[38,40],[39,41],[40,42],[41,43],[42,44],
  [43,45],[44,46],[45,47],[46,48],[47,49],[48,50],[49,51],[50,52],[51,53],[52,54],[53,55],[54,56],[55,57],[56,58],
  [57,59],[58,60],[59,61],[60,62],[61,63],[62,64],[63,65],[64,66],[65,67],[66,68],[67,69],[68,70],[69,71],[70,72],
  [71,73],[72,74],[73,75],[74,76],[75,77],[76,78],[77,79],[78,80],[79,81],[80,82],[81,83],
  [1,84],[2,84],[5,86],[6,87],[11,96],[12,97],[17,102],[18,103],[23,108],[24,109],[31,114],[32,115],[37,118],[38,119],
  [84,85],[85,86],[86,87],[87,88],[88,89],[89,90],[90,91],[91,92],[92,93],[93,94],[94,95],[95,96],[96,97],[97,98],
  [98,99],[99,100],[100,101],[101,102],[102,103],[103,104],[104,105],[105,106],[106,107],[107,108],[108,109],[109,110],
  [110,111],[111,112],[112,113],[113,114],[114,115],[115,116],[116,117],[117,118],[118,119],
  [96,84],[97,84],[98,85],[99,86],[100,87],[101,88],[102,89],[103,90],[104,91],[105,92],[106,93],[107,94],[108,95],
  [109,96],[110,97],[111,98],[112,99],[113,100],[114,101],[115,102],[116,103],[117,104],[118,105],[119,106],
  [120,11],[120,96],[121,12],[121,97],[122,17],[122,102],[123,18],[123,103],[124,23],[124,108],[125,24],[125,109],
  [126,31],[126,114],[127,32],[127,115],[128,37],[128,118],[129,38],[129,119]
];

// Map our 10 hormone system IDs → organData IDs
const SYSTEM_TO_ORGANS = {
  brain:   ['brain','pituitary'],
  thyroid: ['thyroid'],
  heart:   ['heart'],
  liver:   ['liver'],
  adrenal: ['adrenals'],
  gut:     ['intestines'],
  ovaries: ['ovaries'],
  uterus:  ['uterus'],
  bones:   ['bones'],
  skin:    [],
};
// Reverse: organData id → system id
const ORGAN_TO_SYSTEM = {};
Object.entries(SYSTEM_TO_ORGANS).forEach(([sys, ids]) => ids.forEach(id => { ORGAN_TO_SYSTEM[id] = sys; }));

// ORGAN_MAP: center coords for each system (800×1450 viewBox)
const ORGAN_MAP = {
  brain:   { cx:400, cy:198, rx:80,  ry:90,  lx:550, ly:160, anchor:'start', lox:478, loy:175, label:'Brain / Hypothalamus' },
  thyroid: { cx:400, cy:383, rx:55,  ry:30,  lx:552, ly:375, anchor:'start', lox:452, loy:378, label:'Thyroid'               },
  heart:   { cx:318, cy:455, rx:44,  ry:44,  lx:165, ly:448, anchor:'end',   lox:278, loy:450, label:'Heart'                 },
  liver:   { cx:420, cy:521, rx:95,  ry:52,  lx:560, ly:498, anchor:'start', lox:513, loy:508, label:'Liver'                 },
  adrenal: { cx:400, cy:585, rx:80,  ry:35,  lx:165, ly:578, anchor:'end',   lox:322, loy:580, label:'Adrenal Glands'        },
  gut:     { cx:400, cy:748, rx:105, ry:95,  lx:550, ly:710, anchor:'start', lox:500, loy:720, label:'Gut / Microbiome'      },
  ovaries: { cx:400, cy:978, rx:100, ry:35,  lx:165, ly:970, anchor:'end',   lox:298, loy:972, label:'Ovaries'               },
  uterus:  { cx:400, cy:945, rx:52,  ry:65,  lx:560, ly:930, anchor:'start', lox:450, loy:936, label:'Uterus'                },
  bones:   { cx:400, cy:690, rx:16,  ry:200, lx:560, ly:680, anchor:'start', lox:416, loy:680, label:'Spine / Bones'         },
  skin:    { cx:400, cy:600, rx:0,   ry:0,   lx:0,   ly:0,   anchor:'start', lox:0,   loy:0,   label:'Skin'                  },
};

// ── FemaleBodyAtlas: shared premium body component ─────────────────────────

// Organ theme colors for severity-based rendering
// ─── Organ color palette ───────────────────────────────────────────────────
const ORGAN_COLORS = {
  brain: '#B8A0FF', thyroid: '#80D4C8', adrenal: '#E8956D',
  heart: '#FF7B9C', liver: '#C9A96E', gut: '#98C9A3',
  ovaries: '#E8789A', uterus: '#D4A5C9', bones: '#A8D8FF', skin: '#F4D4A0',
};
const ORGAN_CONNECTIONS = [
  ['brain','ovaries'],['brain','adrenal'],['brain','thyroid'],
  ['ovaries','liver'],['liver','gut'],['gut','brain'],
  ['adrenal','heart'],['thyroid','liver'],
];

// ─── Full-size interactive body — uses custom HormoneFigure SVG paths ─────
const VisualizationView = ({ scores, onNavigate }) => {
  const [selectedOrgan, setSelectedOrgan] = useState(null);
  const [hoveredOrgan,  setHoveredOrgan]  = useState(null);
  const [pulse, setPulse] = useState(0);
  useEffect(()=>{ const iv=setInterval(()=>setPulse(p=>(p+1)%120),55); return()=>clearInterval(iv); },[]);

  const getSev = useCallback((organ) => {
    if (!organ) return 'none';
    const s = scores.systemScores?.[organ] || 0;
    return s>=8?'critical':s>=4?'moderate':s>=1?'mild':'none';
  },[scores]);

  const selectOrgan = useCallback((sys) => {
    setSelectedOrgan(prev => prev===sys ? null : sys);
  },[]);

  return (
    <div style={{ ...dark, minHeight:'100vh', position:'relative' }}>
      <MeshBackground dark/>
      <div style={{ maxWidth:'1400px', margin:'0 auto', padding:'28px 16px', position:'relative', zIndex:2 }}>

        {/* Header */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'18px', flexWrap:'wrap', gap:'12px' }}>
          <div>
            <h1 style={{ color:'#F9EDDC', fontSize:'32px', fontFamily:'Georgia,serif', margin:0 }}>Your Hormone Map</h1>
            <p style={{ color:'rgba(249,237,232,0.45)', fontSize:'13px', marginTop:'6px' }}>
              {scores.affectedSystems.length>0
                ? `${scores.affectedSystems.length} systems showing hormone impact · ${scores.totalSymptoms} symptoms identified`
                : 'Complete your assessment to reveal your personalized hormone map'}
            </p>
          </div>
          {/* Score ring */}
          <svg width="110" height="110" viewBox="0 0 110 110" style={{ flexShrink:0 }}>
            <defs>
              <linearGradient id="scoreGradViz" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4CAF82"/><stop offset="45%" stopColor={gold}/><stop offset="100%" stopColor="#E8456D"/>
              </linearGradient>
            </defs>
            <circle cx="55" cy="55" r="48" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.06)" strokeWidth="9"/>
            <circle cx="55" cy="55" r="48" fill="none" stroke="url(#scoreGradViz)" strokeWidth="9"
              strokeDasharray={`${(scores.imbalanceScore/100)*302} 1000`} strokeLinecap="round"
              transform="rotate(-90 55 55)" style={{ animation:'ringFill 2.5s cubic-bezier(.22,1,.36,1)' }}/>
            <text x="55" y="51" textAnchor="middle" style={{ fontSize:'25px', fontWeight:'800', fill:scores.imbalanceScore>=60?'#E8956D':gold, fontFamily:'Georgia,serif' }}>{scores.imbalanceScore}</text>
            <text x="55" y="63" textAnchor="middle" style={{ fontSize:'8px', fill:'rgba(249,237,232,0.4)', letterSpacing:'1.5px' }}>IMBALANCE</text>
            <text x="55" y="74" textAnchor="middle" style={{ fontSize:'7.5px', fill:scores.imbalanceScore>=60?'#E8956D':gold, fontWeight:'700' }}>
              {scores.imbalanceScore>=75?'SIGNIFICANT':scores.imbalanceScore>=50?'MODERATE':scores.imbalanceScore>=25?'MILD':'MINIMAL'}
            </text>
          </svg>
        </div>

        {/* Instruction */}
        <div style={{ display:'flex', alignItems:'center', gap:'10px', background:'rgba(139,233,255,0.05)', border:'1px solid rgba(139,233,255,0.15)', borderRadius:'10px', padding:'11px 18px', marginBottom:'22px' }}>
          <span style={{ fontSize:'18px' }}>👆</span>
          <p style={{ color:'rgba(249,237,232,0.6)', fontSize:'13px', margin:0 }}>
            <strong style={{ color:'#8BE9FF' }}>Click any glowing organ</strong> to reveal how that system is disrupting your hormones. Brighter glow = more severe impact.
          </p>
        </div>

        {/* Main layout */}
        <div style={{ display:'grid', gridTemplateColumns:'185px 1fr 345px', gap:'20px', alignItems:'start' }}>

          {/* Left: system list */}
          <div style={{ display:'flex', flexDirection:'column', gap:'5px', position:'sticky', top:'20px' }}>
            <div style={{ color:'rgba(249,237,232,0.3)', fontSize:'9px', textTransform:'uppercase', letterSpacing:'2px', marginBottom:'8px' }}>Hormone Systems</div>
            {Object.keys(ORGAN_COLORS).map(organ => {
              const sev = getSev(organ);
              const col = ORGAN_COLORS[organ];
              const orgEntry = organData.find(o=>o.systemId===organ);
              const dispColor = orgEntry?.color || col;
              const isActive = selectedOrgan===organ;
              return (
                <button key={organ} onClick={()=>selectOrgan(organ)}
                  onMouseEnter={()=>setHoveredOrgan(organ)} onMouseLeave={()=>setHoveredOrgan(null)}
                  style={{ display:'flex', alignItems:'center', gap:'8px', padding:'9px 12px', background:isActive?`${dispColor}18`:'rgba(255,255,255,0.025)', border:`1px solid ${isActive?dispColor:sev!=='none'?`${dispColor}44`:'rgba(255,255,255,0.07)'}`, borderRadius:'9px', cursor:'pointer', transition:'all 0.15s', textAlign:'left' }}>
                  <div style={{ width:'9px', height:'9px', borderRadius:'50%', flexShrink:0, background:sev==='none'?'rgba(249,237,232,0.12)':dispColor, boxShadow:sev!=='none'?`0 0 ${sev==='critical'?8:sev==='moderate'?5:3}px ${dispColor}`:'none' }}/>
                  <span style={{ color:isActive?dispColor:sev!=='none'?'rgba(249,237,232,0.85)':'rgba(249,237,232,0.3)', fontSize:'11px', fontWeight:isActive?'700':'500', textTransform:'capitalize' }}>
                    {organ==='gut'?'Gut Microbiome':organ==='adrenal'?'Adrenal Glands':organ}
                  </span>
                  {sev!=='none'&&<span style={{ marginLeft:'auto', fontSize:'9px', color:sev==='critical'?'#E8456D':sev==='moderate'?'#E8956D':gold, fontWeight:'800' }}>
                    {sev==='critical'?'●●●':sev==='moderate'?'●●':'●'}
                  </span>}
                </button>
              );
            })}
            {/* Severity legend */}
            <div style={{ marginTop:'14px', padding:'10px 12px', background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.05)', borderRadius:'9px' }}>
              <div style={{ color:'rgba(249,237,232,0.25)', fontSize:'8px', textTransform:'uppercase', letterSpacing:'1.5px', marginBottom:'7px' }}>Severity</div>
              {[['Critical','#E8456D','●●●'],['Moderate','#E8956D','●●'],['Mild',gold,'●'],['Balanced','rgba(249,237,232,0.2)','○']].map(([label,c,dot])=>(
                <div key={label} style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'4px' }}>
                  <span style={{ color:c, fontSize:'11px' }}>{dot}</span>
                  <span style={{ color:'rgba(249,237,232,0.4)', fontSize:'11px' }}>{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Center: FemaleBodyAtlas */}
          <div style={{ display:'flex', flexDirection:'column', alignItems:'center' }}>
            <FemaleBodyAtlas
              maxWidth="460px"
              activeOrganSystem={selectedOrgan}
              hoveredOrganSystem={hoveredOrgan}
              pulse={pulse}
              getSev={getSev}
              showLabels={true}
              onOrganClick={selectOrgan}
              onOrganHover={sys=>setHoveredOrgan(sys)}
            />
          </div>

          {/* Right: detail panel */}
          <div style={{ position:'sticky', top:'20px' }}>
            {selectedOrgan&&ORGAN_INFO[selectedOrgan] ? (
              <div style={{ ...card, padding:'26px', borderColor:organData.find(o=>o.systemId===selectedOrgan)?.color||ORGAN_COLORS[selectedOrgan]||gold, background:`${organData.find(o=>o.systemId===selectedOrgan)?.color||ORGAN_COLORS[selectedOrgan]||gold}08`, animation:'staggerIn 0.22s ease-out' }}>
                {getSev(selectedOrgan)!=='none' && (() => {
                  const col = organData.find(o=>o.systemId===selectedOrgan)?.color||ORGAN_COLORS[selectedOrgan]||gold;
                  return (
                    <div style={{ display:'inline-flex', alignItems:'center', gap:'6px', background:`${col}22`, border:`1px solid ${col}55`, borderRadius:'20px', padding:'4px 12px', marginBottom:'14px' }}>
                      <div style={{ width:'7px', height:'7px', borderRadius:'50%', background:col, boxShadow:`0 0 6px ${col}` }}/>
                      <span style={{ color:col, fontSize:'11px', fontWeight:'800', textTransform:'uppercase', letterSpacing:'1px' }}>
                        {getSev(selectedOrgan)} imbalance detected
                      </span>
                    </div>
                  );
                })()}
                {(() => {
                  const col = organData.find(o=>o.systemId===selectedOrgan)?.color||ORGAN_COLORS[selectedOrgan]||gold;
                  return (
                    <>
                      <h2 style={{ color:'#F9EDDC', fontSize:'20px', fontFamily:'Georgia,serif', marginBottom:'4px', lineHeight:1.3 }}>{ORGAN_INFO[selectedOrgan].name}</h2>
                      <p style={{ color:col, fontSize:'11px', marginBottom:'18px', fontWeight:'500', lineHeight:1.5 }}>{ORGAN_INFO[selectedOrgan].hormones}</p>
                      <div style={{ marginBottom:'16px', padding:'14px', background:'rgba(255,255,255,0.025)', borderRadius:'10px', borderLeft:`3px solid ${col}` }}>
                        <div style={{ color:'#F9EDDC', fontSize:'10px', fontWeight:'800', textTransform:'uppercase', letterSpacing:'1px', marginBottom:'8px' }}>What's Happening</div>
                        <p style={{ color:'rgba(249,237,232,0.7)', fontSize:'13px', lineHeight:'1.7', margin:0 }}>{ORGAN_INFO[selectedOrgan].what}</p>
                      </div>
                      <div style={{ padding:'14px', background:'rgba(255,255,255,0.025)', borderRadius:'10px', borderLeft:'3px solid rgba(249,237,232,0.12)', marginBottom:'14px' }}>
                        <div style={{ color:'#F9EDDC', fontSize:'10px', fontWeight:'800', textTransform:'uppercase', letterSpacing:'1px', marginBottom:'8px' }}>What This Means For You</div>
                        <p style={{ color:'rgba(249,237,232,0.7)', fontSize:'13px', lineHeight:'1.7', margin:0 }}>{ORGAN_INFO[selectedOrgan].meaning}</p>
                      </div>
                      {ORGAN_SYMPTOMS[selectedOrgan] && (
                        <div style={{ marginBottom:'14px' }}>
                          <div style={{ fontSize:'10px', color:'rgba(249,237,232,0.3)', textTransform:'uppercase', letterSpacing:'1.5px', marginBottom:'7px' }}>Symptoms</div>
                          <div style={{ display:'flex', flexWrap:'wrap', gap:'5px' }}>
                            {ORGAN_SYMPTOMS[selectedOrgan].symptoms.map((s,i)=>(
                              <span key={i} style={{ background:`${col}18`, border:`1px solid ${col}33`, borderRadius:'20px', padding:'3px 10px', fontSize:'11px', color:'rgba(249,237,232,0.65)' }}>{s}</span>
                            ))}
                          </div>
                        </div>
                      )}
                      <button onClick={()=>setSelectedOrgan(null)} style={{ width:'100%', padding:'8px', background:'transparent', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'7px', color:'rgba(249,237,232,0.35)', fontSize:'12px', cursor:'pointer' }}>✕ Close</button>
                    </>
                  );
                })()}
              </div>
            ):(
              <div style={{ ...card, padding:'28px', textAlign:'center', borderColor:'rgba(139,233,255,0.08)', background:'rgba(139,233,255,0.02)' }}>
                <div style={{ fontSize:'40px', marginBottom:'14px', opacity:0.4 }}>◎</div>
                <p style={{ color:'rgba(249,237,232,0.5)', fontSize:'15px', marginBottom:'8px' }}>Select any organ to explore</p>
                <p style={{ color:'rgba(249,237,232,0.28)', fontSize:'12px', lineHeight:1.65 }}>Glowing organs have active hormone impact. Brighter = more severe. Click any organ for your full clinical explanation.</p>
                {scores.affectedSystems.length>0&&(
                  <div style={{ marginTop:'20px', display:'flex', flexDirection:'column', gap:'7px' }}>
                    <div style={{ color:'rgba(249,237,232,0.28)', fontSize:'9px', textTransform:'uppercase', letterSpacing:'1px', marginBottom:'4px' }}>Your top impacted systems</div>
                    {scores.affectedSystems.slice(0,4).map(s=>{
                      const col = organData.find(o=>o.systemId===s)?.color||ORGAN_COLORS[s]||gold;
                      return (
                        <button key={s} onClick={()=>selectOrgan(s)}
                          style={{ padding:'10px 14px', background:`${col}12`, border:`1px solid ${col}40`, borderRadius:'8px', color:col, fontSize:'12px', fontWeight:'600', cursor:'pointer', transition:'all 0.15s', textAlign:'left', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                          <span>▸ {ORGAN_INFO[s]?.name||s}</span>
                          <span style={{ fontSize:'9px', opacity:0.5 }}>EXPLORE →</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div style={{ marginTop:'48px', textAlign:'center' }}>
          <button onClick={()=>onNavigate('results')} style={{ padding:'16px 52px', background:gold, color:'#0F0F1A', border:'none', borderRadius:'8px', fontSize:'16px', fontWeight:'700', cursor:'pointer', display:'inline-flex', alignItems:'center', gap:'12px', animation:'btnPulse 2s infinite', boxShadow:`0 0 30px ${gold}44` }}>
            See Your Treatment Pathways <ArrowRight size={20}/>
          </button>
        </div>
      </div>
    </div>
  );
};

const ResultsView = ({ scores, onNavigate }) => {
  const getImbalanceType = () => {
    const { affectedSystems } = scores;
    if (affectedSystems.includes('ovaries') && affectedSystems.includes('brain') && affectedSystems.includes('adrenal')) {
      return 'Estrogen-Progesterone Imbalance';
    } else if (affectedSystems.includes('thyroid') && affectedSystems.includes('liver')) {
      return 'Thyroid-Metabolic Dysfunction';
    } else if (affectedSystems.includes('adrenal')) {
      return 'HPA Axis Dysregulation';
    } else if (affectedSystems.includes('ovaries') && affectedSystems.includes('bones') && affectedSystems.includes('brain')) {
      return 'Menopausal Transition';
    }
    return 'Hormone Imbalance';
  };

  const pathways = [
    {
      title: 'Start Your Complete Investigation',
      subtitle: 'New Patient',
      items: [
        '12 comprehensive custom labs',
        '90-minute consultation',
        'Personalized protocol design',
        'First follow-up included'
      ],
      cta: 'Book Your Investigation'
    },
    {
      title: 'Second Opinion & Optimization',
      subtitle: 'Established/Out-of-State',
      items: [
        'Currently on HRT but unclear',
        'Independent second opinion',
        'Optimization assessment',
        'Virtual consultation available'
      ],
      cta: 'Request Consultation'
    },
    {
      title: 'Hormone Risk Assessment',
      subtitle: 'Prevention & Longevity',
      items: [
        'Cardiovascular risk profiling',
        'Bone density assessment',
        'Cancer risk screening',
        'Longevity optimization'
      ],
      cta: 'Schedule Risk Assessment'
    }
  ];

  return (
    <div style={{ ...dark, padding: '40px 20px', position: 'relative', zIndex: 1 }}>
      <MeshBackground dark />
      <div style={{ maxWidth: '1200px', margin: '0 auto', position: 'relative', zIndex: 2 }}>
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <h1 style={{
            color: '#F9EDDC',
            fontSize: '48px',
            marginBottom: '16px',
            background: `linear-gradient(90deg, rgba(201,169,110,1) 0%, ${gold} 50%, rgba(201,169,110,0.7) 100%)`,
            backgroundSize: '200% center',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            animation: `shimmerText 3s ease-in-out infinite`
          }}>
            Your Hormone Investigation Results
          </h1>
          <p style={{ color: 'rgba(249,237,232,0.7)', fontSize: '20px', marginBottom: '32px' }}>
            Preliminary Assessment: <strong style={{ color: gold }}>{getImbalanceType()}</strong>
          </p>
          <svg width="140" height="140" viewBox="0 0 160 160" style={{ margin: '0 auto', display: 'block' }}>
            <circle cx="80" cy="80" r="70" fill="none" stroke="rgba(201,169,110,0.2)" strokeWidth="8" />
            <circle
              cx="80"
              cy="80"
              r="70"
              fill="none"
              stroke={gold}
              strokeWidth="8"
              strokeDasharray="502"
              strokeDashoffset={502 - (scores.imbalanceScore / 100) * 502}
              strokeLinecap="round"
              transform="rotate(-90 80 80)"
              style={{ animation: `ringFill 2s ease-out` }}
            />
            <text x="80" y="95" textAnchor="middle" style={{ fontSize: '40px', fontWeight: 'bold', fill: gold }}>
              {scores.imbalanceScore}
            </text>
          </svg>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '32px', marginBottom: '60px' }}>
          {pathways.map((pathway, idx) => (
            <div
              key={idx}
              className="tilt-card"
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
                const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
                e.currentTarget.style.transform = `perspective(800px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg) scale(1.02)`;
              }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = ''; }}
              style={{
                ...card,
                padding: '32px',
                borderColor: gold,
                animation: `staggerIn 0.5s ease-out ${idx * 0.1}s both`
              }}
              >
                <h3 style={{ color: gold, fontSize: '14px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>
                  {pathway.subtitle}
                </h3>
                <h2 style={{ color: '#F9EDDC', fontSize: '24px', marginBottom: '20px' }}>{pathway.title}</h2>
                <ul style={{ marginBottom: '24px', paddingLeft: 0 }}>
                  {pathway.items.map((item, i) => (
                    <li key={i} style={{ color: 'rgba(249,237,232,0.7)', fontSize: '14px', marginBottom: '12px', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                      <Check size={18} style={{ color: gold, flexShrink: 0, marginTop: '2px' }} />
                      {item}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => onNavigate('booking')}
                  style={{
                    width: '100%',
                    padding: '12px 20px',
                    background: gold,
                    color: '#0F0F1A',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = `0 8px 20px rgba(201,169,110,0.4)`;
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = 'none';
                  }}
                >
                  {pathway.cta}
                </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const HORMONE_NETWORK = [
  {
    id: 'estrogen',
    name: 'Estrogen',
    symbol: 'E2',
    color: '#E8956D',
    position: { x: 200, y: 60 },
    angle: 270,
    systems: ['brain', 'heart', 'bones', 'skin', 'uterus'],
    description: 'The master female hormone — drives brain function, protects the heart, builds bone density, and maintains skin collagen. Estrogen receptors are found in virtually every tissue of the female body.',
    effect: 'Low estrogen → hot flashes, mood changes, bone loss, vaginal dryness, brain fog',
  },
  {
    id: 'progesterone',
    name: 'Progesterone',
    symbol: 'P4',
    color: '#7BBFAA',
    position: { x: 340, y: 200 },
    angle: 0,
    systems: ['brain', 'uterus', 'adrenal', 'gut'],
    description: 'The calming, balancing hormone — counters estrogen\'s proliferative effects, promotes deep sleep, reduces anxiety, and protects the uterine lining. Progesterone is the first hormone to decline in perimenopause.',
    effect: 'Low progesterone → insomnia, anxiety, heavy periods, PMS, estrogen dominance',
  },
  {
    id: 'testosterone',
    name: 'Testosterone',
    symbol: 'T',
    color: '#A0C4FF',
    position: { x: 200, y: 340 },
    angle: 90,
    systems: ['brain', 'bones', 'skin', 'ovaries', 'adrenal'],
    description: 'Essential for libido, energy, motivation, muscle tone, and cognitive drive in women. Produced in the ovaries and adrenal glands, testosterone is critical for vitality at every stage of life.',
    effect: 'Low testosterone → low libido, fatigue, muscle loss, poor motivation, brain fog',
  },
  {
    id: 'cortisol',
    name: 'Cortisol',
    symbol: 'C',
    color: '#FFD166',
    position: { x: 60, y: 200 },
    angle: 180,
    systems: ['brain', 'thyroid', 'adrenal', 'gut', 'ovaries'],
    description: 'Your primary stress hormone — produced by the adrenal glands in response to stress. When chronically elevated, cortisol steals from sex hormone production, suppresses thyroid function, and disrupts the entire endocrine system.',
    effect: 'High cortisol → weight gain, thyroid suppression, progesterone steal, blood sugar dysregulation',
  }
];

const SYSTEM_NODES = {
  brain:    { x: 200, y: 65,  label: 'Brain' },
  heart:    { x: 225, y: 148, label: 'Heart' },
  thyroid:  { x: 175, y: 145, label: 'Thyroid' },
  adrenal:  { x: 200, y: 218, label: 'Adrenal' },
  ovaries:  { x: 200, y: 285, label: 'Ovaries' },
  uterus:   { x: 200, y: 310, label: 'Uterus' },
  bones:    { x: 230, y: 240, label: 'Bones' },
  gut:      { x: 170, y: 240, label: 'Gut' },
  skin:     { x: 245, y: 180, label: 'Skin' },
};

const HormoneNetwork = () => {
  const [activeHormone, setActiveHormone] = useState(null);

  const hormone = activeHormone ? HORMONE_NETWORK.find(h => h.id === activeHormone) : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px' }}>
      <svg viewBox="0 0 400 400" style={{ width: '100%', maxWidth: '420px' }}>
        <circle cx="200" cy="200" r="155" fill="none" stroke="rgba(201,169,110,0.12)" strokeWidth="1" />
        <circle cx="200" cy="200" r="100" fill="none" stroke="rgba(201,169,110,0.08)" strokeWidth="1" />
        <circle cx="200" cy="200" r="50"  fill="none" stroke="rgba(201,169,110,0.06)" strokeWidth="1" />

        <circle cx="200" cy="200" r="12" fill={gold} opacity="0.9" />
        <text x="200" y="195" textAnchor="middle" style={{ fontSize: '7px', fill: '#0F0F1A', fontWeight: '700' }}>HPO</text>
        <text x="200" y="204" textAnchor="middle" style={{ fontSize: '6px', fill: '#0F0F1A' }}>AXIS</text>

        {HORMONE_NETWORK.map(h => (
          <line key={h.id}
            x1="200" y1="200" x2={h.position.x} y2={h.position.y}
            stroke={h.color} strokeWidth="1" opacity="0.15"
          />
        ))}

        {hormone && hormone.systems.map(sys => {
          const node = SYSTEM_NODES[sys];
          if (!node) return null;
          return (
            <line key={sys}
              x1={hormone.position.x} y1={hormone.position.y}
              x2={node.x} y2={node.y}
              stroke={hormone.color} strokeWidth="2" opacity="0.7"
              strokeDasharray="4 3"
              style={{ animation: 'flowDash 1s linear infinite' }}
            />
          );
        })}

        {Object.entries(SYSTEM_NODES).map(([sys, node]) => {
          const isAffected = hormone && hormone.systems.includes(sys);
          return (
            <g key={sys}>
              {isAffected && (
                <circle cx={node.x} cy={node.y} r="14"
                  fill={hormone.color} opacity="0.15"
                  style={{ animation: 'organGlow 1.5s ease-in-out infinite' }}
                />
              )}
              <circle cx={node.x} cy={node.y} r="7"
                fill={isAffected ? hormone.color : 'rgba(201,169,110,0.3)'}
                stroke={isAffected ? hormone.color : 'rgba(201,169,110,0.4)'}
                strokeWidth="1.5"
                style={isAffected ? { animation: 'organGlow 1.5s ease-in-out infinite' } : {}}
              />
              <text x={node.x} y={node.y + 18}
                textAnchor="middle"
                style={{ fontSize: '8px', fill: isAffected ? hormone.color : 'rgba(249,237,232,0.4)', fontWeight: isAffected ? '700' : '400' }}
              >
                {node.label}
              </text>
            </g>
          );
        })}

        {HORMONE_NETWORK.map(h => {
          const isActive = activeHormone === h.id;
          const isDimmed = activeHormone && activeHormone !== h.id;
          return (
            <g key={h.id} onClick={() => setActiveHormone(isActive ? null : h.id)} style={{ cursor: 'pointer' }}>
              {isActive && (
                <circle cx={h.position.x} cy={h.position.y} r="44"
                  fill={h.color} opacity="0.12"
                  style={{ animation: 'organGlow 1.5s ease-in-out infinite' }}
                />
              )}
              <circle
                cx={h.position.x} cy={h.position.y} r={isActive ? 32 : 26}
                fill={isActive ? h.color : 'rgba(15,15,26,0.9)'}
                stroke={h.color}
                strokeWidth={isActive ? 2.5 : 1.5}
                opacity={isDimmed ? 0.4 : 1}
                style={{ transition: 'all 0.3s ease', animation: isActive ? 'gentleFloat 3s ease-in-out infinite' : 'none' }}
              />
              <text x={h.position.x} y={h.position.y - 4}
                textAnchor="middle"
                style={{ fontSize: isActive ? '13px' : '11px', fill: isActive ? '#0F0F1A' : h.color, fontWeight: '700', transition: 'all 0.3s ease' }}
              >
                {h.symbol}
              </text>
              <text x={h.position.x} y={h.position.y + 8}
                textAnchor="middle"
                style={{ fontSize: '7px', fill: isActive ? '#0F0F1A' : h.color, fontWeight: '600', transition: 'all 0.3s ease' }}
              >
                {h.name}
              </text>
            </g>
          );
        })}
      </svg>

      {hormone ? (
        <div style={{
          maxWidth: '420px', width: '100%',
          background: `rgba(${hormone.id === 'estrogen' ? '232,149,109' : hormone.id === 'progesterone' ? '123,191,170' : hormone.id === 'testosterone' ? '160,196,255' : '255,209,102'},0.08)`,
          border: `1px solid ${hormone.color}`,
          borderRadius: '12px', padding: '20px',
          animation: 'staggerIn 0.3s ease-out both'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: hormone.color }} />
            <span style={{ color: hormone.color, fontWeight: '700', fontSize: '16px', fontFamily: 'Georgia, serif' }}>{hormone.name}</span>
          </div>
          <p style={{ color: 'rgba(249,237,232,0.85)', fontSize: '14px', lineHeight: '1.6', marginBottom: '10px' }}>
            {hormone.description}
          </p>
          <p style={{ color: hormone.color, fontSize: '13px', fontStyle: 'italic' }}>
            {hormone.effect}
          </p>
        </div>
      ) : (
        <p style={{ color: 'rgba(249,237,232,0.4)', fontSize: '14px', textAlign: 'center', maxWidth: '300px' }}>
          Click a hormone to see how it signals through your body
        </p>
      )}
    </div>
  );
};

const CHECK_IN_QUESTIONS = [
  { id: 'energy',    label: 'Energy Level',      desc: 'How would you rate your overall energy today?',              scale: '1 = Exhausted · 10 = Vibrant', icon: '⚡' },
  { id: 'sleep',     label: 'Sleep Quality',      desc: 'How restorative was your sleep this past week?',            scale: '1 = Poor/fragmented · 10 = Deep & refreshing', icon: '🌙' },
  { id: 'mood',      label: 'Mood Stability',     desc: 'How stable has your mood been — minimal swings or anxiety?', scale: '1 = Very unstable · 10 = Calm & steady', icon: '🧠' },
  { id: 'hotflash',  label: 'Hot Flash Severity', desc: 'Rate your hot flash/night sweat burden this week.',         scale: '1 = Severe & frequent · 10 = None at all', icon: '🌡' },
  { id: 'libido',    label: 'Libido & Desire',    desc: 'How present has your sense of desire or vitality been?',   scale: '1 = Absent · 10 = Fully present', icon: '💗' },
  { id: 'cognition', label: 'Cognitive Clarity',  desc: 'How sharp has your thinking, focus, and memory felt?',     scale: '1 = Severe fog · 10 = Crystal clear', icon: '✨' },
  { id: 'overall',   label: 'Overall Wellbeing',  desc: 'How would you rate your overall sense of wellbeing?',       scale: '1 = Very poor · 10 = Excellent', icon: '🌸' },
];

const MOCK_MESSAGES = [
  { id: 1, from: 'provider', sender: 'Kris Adair, FNP-BC', text: 'Hi! Your Week 6 labs just came in — your estradiol is trending up beautifully. I\'ve updated your progesterone dose slightly. Please check your updated care plan.', time: 'Mon 9:14 AM', read: true },
  { id: 2, from: 'patient', sender: 'You', text: 'Thank you! I\'ve been feeling so much better this week. The night sweats have really decreased. Do I still need to take the progesterone at night?', time: 'Mon 10:32 AM', read: true },
  { id: 3, from: 'provider', sender: 'Kris Adair, FNP-BC', text: 'Yes — always take progesterone at bedtime. It has a natural sedative effect that actually helps with sleep quality. Keep it consistent! 🌙', time: 'Mon 11:05 AM', read: true },
  { id: 4, from: 'patient', sender: 'You', text: 'Perfect. One more question — should I take my supplements with food or on an empty stomach?', time: 'Tue 8:47 AM', read: true },
  { id: 5, from: 'provider', sender: 'Kris Adair, FNP-BC', text: 'Great question. Fat-soluble vitamins (D3+K2, Omega-3) and Magnesium should be taken WITH food. B-Complex and NAC can be taken on an empty stomach if tolerated. Pregnenolone is best taken in the morning with a small fat source.', time: 'Tue 9:22 AM', read: true },
];

const PortalView = ({ activeTab, onTabChange, onNavigate }) => {
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [checkInAnswers, setCheckInAnswers] = useState({});
  const [checkInSubmitted, setCheckInSubmitted] = useState(false);
  const [messages, setMessages] = useState(MOCK_MESSAGES);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef(null);

  const checkInHistory = [
    { week: 'Week 5', date: 'Apr 7', scores: { energy: 6, sleep: 7, mood: 7, hotflash: 7, libido: 5, cognition: 6, overall: 6 } },
    { week: 'Week 4', date: 'Mar 31', scores: { energy: 5, sleep: 6, mood: 6, hotflash: 5, libido: 4, cognition: 5, overall: 5 } },
    { week: 'Week 3', date: 'Mar 24', scores: { energy: 4, sleep: 5, mood: 5, hotflash: 4, libido: 3, cognition: 4, overall: 4 } },
  ];

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;
    setMessages(prev => [...prev, { id: prev.length + 1, from: 'patient', sender: 'You', text: newMessage.trim(), time: 'Just now', read: true }]);
    setNewMessage('');
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const handleCheckInSubmit = () => {
    if (Object.keys(checkInAnswers).length < CHECK_IN_QUESTIONS.length) return;
    setCheckInSubmitted(true);
  };

  const upcoming = [
    { date: '2024-04-15 10:00', provider: 'Kris Adair, FNP-BC', type: 'Initial Consultation', location: 'Virtual' },
    { date: '2024-05-02 14:00', provider: 'Kris Adair, FNP-BC', type: 'Lab Review & Protocol', location: 'Virtual' },
  ];

  return (
    <div style={{ ...dark, minHeight: '100vh', position: 'relative', zIndex: 1 }}>
      <MeshBackground dark />
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px', position: 'relative', zIndex: 2 }}>
        <h1 style={{ color: '#F9EDDC', fontSize: '40px', marginBottom: '40px' }}>Your Hormone Portal</h1>

        <div style={{ display: 'flex', gap: '4px', marginBottom: '40px', borderBottom: `1px solid rgba(201,169,110,0.2)`, overflowX: 'auto', paddingBottom: '2px' }}>
          {[
            { key: 'dashboard', label: 'Dashboard' },
            { key: 'check-in', label: '📋 Weekly Check-In', badge: !checkInSubmitted ? '!' : null },
            { key: 'messages', label: '💬 Messages', badge: '1' },
            { key: 'labs', label: 'Labs' },
            { key: 'treatment', label: 'Treatment' },
            { key: 'supplements', label: 'Supplements' },
            { key: 'appointments', label: 'Appointments' },
            { key: 'progress', label: 'Progress' },
          ].map(({ key, label, badge }) => (
            <button key={key} onClick={() => onTabChange(key)} style={{ position: 'relative', padding: '12px 18px', background: activeTab === key ? gold : 'transparent', color: activeTab === key ? '#0F0F1A' : 'rgba(201,169,110,0.8)', border: 'none', cursor: 'pointer', fontWeight: '600', fontSize: '13px', borderBottom: activeTab === key ? `3px solid ${gold}` : '3px solid transparent', transition: 'all 0.2s ease', whiteSpace: 'nowrap', borderRadius: '6px 6px 0 0' }}>
              {label}
              {badge && <span style={{ position: 'absolute', top: '6px', right: '6px', background: '#E8456D', color: '#fff', borderRadius: '9px', padding: '0px 5px', fontSize: '10px', fontWeight: '800', lineHeight: '16px' }}>{badge}</span>}
            </button>
          ))}
        </div>

        {activeTab === 'dashboard' && (
          <div style={{ animation: `staggerIn 0.3s ease-out` }}>
            <div style={{ ...card, padding: '28px', marginBottom: '24px', borderColor: gold, background: 'rgba(201,169,110,0.03)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
                <div>
                  <h2 style={{ color: '#F9EDDC', fontSize: '26px', fontFamily: 'Georgia, serif', marginBottom: '4px' }}>Welcome back!</h2>
                  <p style={{ color: 'rgba(249,237,232,0.55)', fontSize: '14px', lineHeight: 1.5 }}>
                    Your next appointment is in 2 weeks. <span style={{ color: gold, fontWeight: '600' }}>Don't forget your Sunday check-in!</span>
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <a href="https://www.adairclinic.com" target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 14px', background: 'rgba(201,169,110,0.08)', border: `1px solid ${gold}44`, borderRadius: '8px', color: gold, fontSize: '12px', textDecoration: 'none', fontWeight: '600' }}>🌐 adairclinic.com</a>
                  <a href="tel:6025677856" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 14px', background: 'rgba(201,169,110,0.08)', border: `1px solid ${gold}44`, borderRadius: '8px', color: gold, fontSize: '12px', textDecoration: 'none', fontWeight: '600' }}>📞 602-567-7856</a>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '14px' }}>
                {[
                  { label: 'Current Status', val: 'Day 12 of Protocol', color: gold },
                  { label: 'Symptom Improvement', val: '+25%', color: '#4CAF82' },
                  { label: 'Next Labs', val: 'May 15', color: '#A0C4FF' },
                  { label: 'Check-Ins Logged', val: '5 of 6', color: '#D4A5C9' },
                ].map((s, i) => (
                  <div key={i} style={{ ...card, padding: '16px', textAlign: 'center', borderColor: `${s.color}33` }}>
                    <p style={{ color: 'rgba(249,237,232,0.5)', fontSize: '12px', marginBottom: '6px' }}>{s.label}</p>
                    <p style={{ color: s.color, fontSize: '20px', fontWeight: '700', margin: 0 }}>{s.val}</p>
                  </div>
                ))}
              </div>
            </div>
            {/* Community Brain */}
            <CommunityBrain currentPatientSystems={['ovaries', 'brain', 'adrenal']} />
          </div>
        )}

        {activeTab === 'labs' && <LabAnalyticsPanel />}

        {activeTab === 'treatment' && (
          <div style={{ animation: `staggerIn 0.3s ease-out` }}>
            <div style={{ marginBottom: '24px' }}>
              <h2 style={{ color: '#F9EDDC', fontSize: '24px', fontFamily: 'Georgia, serif', marginBottom: '4px' }}>Your Treatment Protocol</h2>
              <p style={{ color: 'rgba(249,237,232,0.5)', fontSize: '14px' }}>Personalized by Kris Adair, FNP-BC · Updated March 2024</p>
            </div>

            {/* Bioidentical HRT */}
            <div style={{ ...card, padding: '28px', borderColor: '#E8956D55', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#E8956D' }} />
                <div>
                  <div style={{ color: '#E8956D', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: '600' }}>Phase I — Foundation</div>
                  <h3 style={{ color: '#F9EDDC', fontSize: '20px', fontWeight: '700' }}>Bioidentical Hormone Replacement</h3>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                {[
                  { name: 'Estradiol Patch', dose: '0.1mg/day transdermal', timing: 'Change 2x/week', note: 'Plant-derived 17β-estradiol. Identical to your body\'s natural estrogen. Transdermal route bypasses liver for safer lipid and clotting profile.' },
                  { name: 'Micronized Progesterone', dose: '100mg oral', timing: 'Nightly, days 1–28', note: 'Prometrium® or compounded. Bioidentical to ovarian progesterone. Promotes sleep via GABA-A receptor. Protects uterine lining.' },
                  { name: 'Testosterone Cream', dose: '0.5mg topical', timing: 'Daily (inner wrist)', note: 'Compounded low-dose. Restores libido, cognitive drive, muscle tone, and energy. Applied to non-facial, non-breast skin.' },
                  { name: 'DHEA', dose: '10mg daily', timing: 'Morning with food', note: 'Precursor to estrogen and testosterone. Supports adrenal function, immune regulation, and bone density. Recheck levels at 90 days.' },
                ].map((rx, i) => (
                  <div key={i} style={{ background: 'rgba(232,149,109,0.06)', borderRadius: '12px', padding: '16px', border: '1px solid rgba(232,149,109,0.2)' }}>
                    <div style={{ color: '#E8956D', fontWeight: '700', fontSize: '15px', marginBottom: '4px' }}>{rx.name}</div>
                    <div style={{ color: gold, fontWeight: '600', fontSize: '13px', marginBottom: '2px' }}>{rx.dose}</div>
                    <div style={{ color: 'rgba(249,237,232,0.45)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>{rx.timing}</div>
                    <p style={{ color: 'rgba(249,237,232,0.65)', fontSize: '12px', lineHeight: 1.5 }}>{rx.note}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Thyroid Support */}
            <div style={{ ...card, padding: '28px', borderColor: '#A8D8B955', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#A8D8B9' }} />
                <div>
                  <div style={{ color: '#A8D8B9', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: '600' }}>Phase II — Metabolic</div>
                  <h3 style={{ color: '#F9EDDC', fontSize: '20px', fontWeight: '700' }}>Thyroid Optimization</h3>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                {[
                  { name: 'Desiccated Thyroid (NDT)', dose: '60mg (1 grain)', timing: 'Morning, 30 min before food', note: 'NP Thyroid® or Armour®. Provides both T4 and active T3. Addresses T4→T3 conversion failure common in perimenopause and high-cortisol states.' },
                  { name: 'Selenium (SeMet)', dose: '200mcg selenomethionine', timing: 'With largest meal', note: 'Essential cofactor for T4→T3 conversion via deiodinase enzymes. Also reduces thyroid antibodies in Hashimoto\'s. Recheck at 90 days — toxicity possible at high doses.' },
                ].map((rx, i) => (
                  <div key={i} style={{ background: 'rgba(168,216,185,0.06)', borderRadius: '12px', padding: '16px', border: '1px solid rgba(168,216,185,0.2)' }}>
                    <div style={{ color: '#A8D8B9', fontWeight: '700', fontSize: '15px', marginBottom: '4px' }}>{rx.name}</div>
                    <div style={{ color: gold, fontWeight: '600', fontSize: '13px', marginBottom: '2px' }}>{rx.dose}</div>
                    <div style={{ color: 'rgba(249,237,232,0.45)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>{rx.timing}</div>
                    <p style={{ color: 'rgba(249,237,232,0.65)', fontSize: '12px', lineHeight: 1.5 }}>{rx.note}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Metabolic / GLP-1 */}
            <div style={{ ...card, padding: '28px', borderColor: '#A0C4FF55', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#A0C4FF' }} />
                <div>
                  <div style={{ color: '#A0C4FF', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: '600' }}>Phase III — Metabolic Reset</div>
                  <h3 style={{ color: '#F9EDDC', fontSize: '20px', fontWeight: '700' }}>GLP-1 & Metabolic Support</h3>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                {[
                  { name: 'Semaglutide (Ozempic®)', dose: '0.25mg → 1mg titration', timing: 'Weekly subcutaneous injection', note: 'FDA-approved GLP-1 receptor agonist. Reduces insulin resistance, supports menopausal weight management, reduces hot flash severity. Start low, titrate over 16 weeks.' },
                  { name: 'Berberine HCl', dose: '500mg 2x daily', timing: 'With meals (lunch + dinner)', note: 'Insulin sensitizer and GLP-1 amplifier. Acts via AMPK pathway. Comparable to metformin in insulin resistance. Supports estrobolome diversity. Monitor for GI adaptation.' },
                ].map((rx, i) => (
                  <div key={i} style={{ background: 'rgba(160,196,255,0.06)', borderRadius: '12px', padding: '16px', border: '1px solid rgba(160,196,255,0.2)' }}>
                    <div style={{ color: '#A0C4FF', fontWeight: '700', fontSize: '15px', marginBottom: '4px' }}>{rx.name}</div>
                    <div style={{ color: gold, fontWeight: '600', fontSize: '13px', marginBottom: '2px' }}>{rx.dose}</div>
                    <div style={{ color: 'rgba(249,237,232,0.45)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>{rx.timing}</div>
                    <p style={{ color: 'rgba(249,237,232,0.65)', fontSize: '12px', lineHeight: 1.5 }}>{rx.note}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Detox / Glutathione */}
            <div style={{ ...card, padding: '28px', borderColor: '#7BBFAA55', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#7BBFAA' }} />
                <div>
                  <div style={{ color: '#7BBFAA', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: '600' }}>Phase IV — Detox & Repair</div>
                  <h3 style={{ color: '#F9EDDC', fontSize: '20px', fontWeight: '700' }}>Glutathione IV & Detox Protocol</h3>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                {[
                  { name: 'Glutathione IV', dose: '1,200mg IV push', timing: 'Weekly × 8 weeks, then monthly', note: 'The master antioxidant. IV delivery bypasses gut absorption barriers. Directly supports Phase II liver estrogen detox, protects ovarian follicles from oxidative damage, and promotes skin luminosity.' },
                  { name: 'N-Acetyl-Cysteine (NAC)', dose: '600mg 2x daily', timing: 'Morning + evening', note: 'Glutathione precursor for oral support between IV sessions. Breaks up biofilms, reduces liver oxidative stress. Particularly important during progesterone and thyroid optimization phases.' },
                ].map((rx, i) => (
                  <div key={i} style={{ background: 'rgba(123,191,170,0.06)', borderRadius: '12px', padding: '16px', border: '1px solid rgba(123,191,170,0.2)' }}>
                    <div style={{ color: '#7BBFAA', fontWeight: '700', fontSize: '15px', marginBottom: '4px' }}>{rx.name}</div>
                    <div style={{ color: gold, fontWeight: '600', fontSize: '13px', marginBottom: '2px' }}>{rx.dose}</div>
                    <div style={{ color: 'rgba(249,237,232,0.45)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>{rx.timing}</div>
                    <p style={{ color: 'rgba(249,237,232,0.65)', fontSize: '12px', lineHeight: 1.5 }}>{rx.note}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Glutathione Induction Therapy — Signature Program */}
            <div style={{ ...card, padding: '28px', borderLeft: '4px solid #7BBFAA', marginBottom: '20px', background: 'rgba(123,191,170,0.04)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#7BBFAA' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ color: '#7BBFAA', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: '600' }}>Adair Clinic Signature Program</div>
                  <h3 style={{ color: '#F9EDDC', fontSize: '20px', fontWeight: '700' }}>Glutathione Induction Therapy</h3>
                </div>
                <div style={{ padding: '6px 14px', background: 'rgba(123,191,170,0.15)', border: '1px solid #7BBFAA', borderRadius: '20px' }}>
                  <span style={{ color: '#7BBFAA', fontSize: '12px', fontWeight: '700' }}>5-Week In-Office Program</span>
                </div>
              </div>
              <p style={{ color: 'rgba(249,237,232,0.75)', fontSize: '14px', lineHeight: 1.7, marginBottom: '20px' }}>
                A structured, clinically supervised 5-week in-office IV glutathione protocol designed to achieve deep hepatic detoxification, systemic inflammation reduction, and visible skin rejuvenation. Unlike one-time IV sessions, Glutathione Induction Therapy uses progressive dosing to fully saturate intracellular stores and initiate lasting antioxidant upregulation.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '20px' }}>
                {[
                  { week: 'Week 1–2', title: 'Loading Phase', desc: '600–900mg IV, 2x/week. Establishes baseline intracellular glutathione saturation. Liver enzyme support and NAC oral prep begins.', color: '#A8D8B9' },
                  { week: 'Week 3–4', title: 'Induction Phase', desc: '1,200mg IV, 2x/week. Peak tissue saturation. Patients commonly report skin brightness, energy increase, and reduced brain fog within this window.', color: '#7BBFAA' },
                  { week: 'Week 5', title: 'Maintenance & Seal', desc: '1,200mg IV push + oral liposomal glutathione protocol initiated for home maintenance. Repeat liver panel obtained.', color: '#5AAFA0' },
                ].map((ph, i) => (
                  <div key={i} style={{ background: `rgba(123,191,170,0.06)`, borderRadius: '10px', padding: '16px', border: `1px solid ${ph.color}44` }}>
                    <div style={{ color: ph.color, fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: '700', marginBottom: '4px' }}>{ph.week}</div>
                    <div style={{ color: '#F9EDDC', fontWeight: '700', fontSize: '15px', marginBottom: '6px' }}>{ph.title}</div>
                    <p style={{ color: 'rgba(249,237,232,0.6)', fontSize: '12px', lineHeight: 1.5, margin: 0 }}>{ph.desc}</p>
                  </div>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px' }}>
                {[
                  { icon: '🫁', label: 'Liver Detox', desc: 'Restores Phase II conjugation pathways — estrogen metabolite clearance' },
                  { icon: '🔥', label: 'Inflammation', desc: 'Reduces IL-6, TNF-α, and NF-κB driven inflammatory signaling' },
                  { icon: '✨', label: 'Skin Hydration', desc: 'Melanin inhibition, collagen protection, dermis hydration' },
                  { icon: '⚡', label: 'Mitochondria', desc: 'ATP production optimization via oxidative stress reduction' },
                ].map((b, i) => (
                  <div key={i} style={{ background: 'rgba(123,191,170,0.05)', borderRadius: '8px', padding: '12px', border: '1px solid rgba(123,191,170,0.15)', textAlign: 'center' }}>
                    <div style={{ fontSize: '22px', marginBottom: '6px' }}>{b.icon}</div>
                    <div style={{ color: '#7BBFAA', fontWeight: '700', fontSize: '13px', marginBottom: '4px' }}>{b.label}</div>
                    <div style={{ color: 'rgba(249,237,232,0.5)', fontSize: '11px', lineHeight: 1.4 }}>{b.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Monitoring Labs */}
            <div style={{ ...card, padding: '28px', borderColor: `${gold}44` }}>
              <h3 style={{ color: gold, fontSize: '17px', fontWeight: '700', marginBottom: '4px' }}>Monitoring Labs — 90-Day Panel</h3>
              <p style={{ color: 'rgba(249,237,232,0.5)', fontSize: '13px', marginBottom: '20px' }}>Comprehensive re-evaluation at 90 days includes:</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px' }}>
                {[
                  'Estradiol (E2)', 'Progesterone (P4)', 'Total & Free Testosterone', 'DHEA-S', 'SHBG', 'Cortisol AM',
                  'Free T3 / Free T4', 'Reverse T3', 'Thyroid Antibodies (TPO/TG)', 'Comprehensive Metabolic Panel',
                  'Fasting Insulin + HOMA-IR', 'HbA1c', 'Lipid Panel + ApoB', 'hsCRP', 'Homocysteine',
                  'Vitamin D 25-OH', 'RBC Magnesium', 'B12 / Folate', 'Ferritin + Iron Panel', 'CBC'
                ].map((lab, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', background: 'rgba(201,169,110,0.05)', borderRadius: '6px', border: '1px solid rgba(201,169,110,0.12)' }}>
                    <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: gold, flexShrink: 0 }} />
                    <span style={{ color: 'rgba(249,237,232,0.75)', fontSize: '13px' }}>{lab}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'supplements' && (
          <div style={{ animation: `staggerIn 0.3s ease-out` }}>
            <div style={{ marginBottom: '24px' }}>
              <h2 style={{ color: '#F9EDDC', fontSize: '24px', fontFamily: 'Georgia, serif', marginBottom: '4px' }}>
                Your Supplement Protocol
              </h2>
              <p style={{ color: 'rgba(249,237,232,0.5)', fontSize: '14px' }}>
                Click any supplement to expand dosing, benefits, and clinical evidence
              </p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '16px' }}>
              {SUPPLEMENT_DATA.map((supp, idx) => (
                <SupplementCard key={supp.name} supp={supp} idx={idx} />
              ))}
            </div>
          </div>
        )}

        {activeTab === 'appointments' && (
          <div style={{ animation: `staggerIn 0.3s ease-out` }}>
            <div style={{ ...card, padding: '32px', borderColor: gold }}>
              <h2 style={{ color: '#F9EDDC', fontSize: '24px', marginBottom: '24px' }}>Upcoming Appointments</h2>
              {upcoming.map((appt, idx) => (
                <div
                  key={idx}
                  onClick={() => setSelectedAppt(selectedAppt === idx ? null : idx)}
                  style={{
                    ...card,
                    padding: '20px',
                    borderColor: 'rgba(201,169,110,0.3)',
                    marginBottom: '16px',
                    cursor: 'pointer',
                    animation: `staggerIn 0.5s ease-out ${idx * 0.1}s both`
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <p style={{ color: gold, fontWeight: '600', marginBottom: '4px' }}>{appt.type}</p>
                      <p style={{ color: 'rgba(249,237,232,0.7)', fontSize: '14px' }}>{appt.date} with {appt.provider}</p>
                      {selectedAppt === idx && <p style={{ color: 'rgba(249,237,232,0.6)', fontSize: '14px', marginTop: '8px' }}>{appt.location}</p>}
                    </div>
                    <Calendar size={24} color={gold} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'progress' && (
          <div style={{ animation: `staggerIn 0.3s ease-out` }}>
            {/* Overall Wellness Score */}
            <div style={{ ...card, padding: '28px', borderColor: gold, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '32px', flexWrap: 'wrap' }}>
              <div style={{ textAlign: 'center' }}>
                <svg width="110" height="110" viewBox="0 0 110 110">
                  <circle cx="55" cy="55" r="48" fill="none" stroke="rgba(201,169,110,0.15)" strokeWidth="7" />
                  <circle cx="55" cy="55" r="48" fill="none" stroke={gold} strokeWidth="7"
                    strokeDasharray="301" strokeDashoffset={301 - 0.62 * 301}
                    strokeLinecap="round" transform="rotate(-90 55 55)"
                    style={{ animation: 'ringFill 2s ease-out' }}
                  />
                  <text x="55" y="62" textAnchor="middle" style={{ fontSize: '26px', fontWeight: '700', fill: gold }}>62</text>
                </svg>
                <div style={{ color: gold, fontWeight: '700', fontSize: '13px' }}>Wellness Score</div>
                <div style={{ color: 'rgba(249,237,232,0.4)', fontSize: '11px' }}>Week 6 of 24</div>
              </div>
              <div style={{ flex: 1, minWidth: '200px' }}>
                <h2 style={{ color: '#F9EDDC', fontSize: '22px', fontFamily: 'Georgia, serif', marginBottom: '6px' }}>You're Making Real Progress</h2>
                <p style={{ color: 'rgba(249,237,232,0.65)', fontSize: '14px', lineHeight: 1.6 }}>
                  Your symptom burden has decreased by <span style={{ color: '#4CAF82', fontWeight: '700' }}>38%</span> since starting your protocol. Hormone levels are trending toward optimal range. Most patients see full symptom resolution at 16–24 weeks.
                </p>
                <div style={{ display: 'flex', gap: '16px', marginTop: '14px' }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ color: '#4CAF82', fontSize: '20px', fontWeight: '700' }}>↓38%</div>
                    <div style={{ color: 'rgba(249,237,232,0.4)', fontSize: '11px' }}>Symptom Burden</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ color: gold, fontSize: '20px', fontWeight: '700' }}>Day 42</div>
                    <div style={{ color: 'rgba(249,237,232,0.4)', fontSize: '11px' }}>On Protocol</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ color: '#A0C4FF', fontSize: '20px', fontWeight: '700' }}>3</div>
                    <div style={{ color: 'rgba(249,237,232,0.4)', fontSize: '11px' }}>Milestones Hit</div>
                  </div>
                </div>
              </div>
            </div>

            {/* 6 Symptom Metric Cards */}
            <div style={{ ...card, padding: '14px 20px', marginBottom: '16px', borderColor: 'rgba(201,169,110,0.2)', background: 'rgba(201,169,110,0.04)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '14px' }}>📋</span>
                <span style={{ color: 'rgba(249,237,232,0.65)', fontSize: '13px' }}>
                  <strong style={{ color: gold }}>How we measure:</strong> All symptom scores are captured via your weekly Patient Check-In — a standardized 7-question self-report submitted in your portal every Sunday. Clinically validated scales are used: <em>Sleep</em> via PSQI-adapted items (0–10 restorative quality), <em>Mood</em> via PHQ-9 adapted affect stability (10 = fully stable), <em>Cognitive</em> via MoCA-derived self-assessment (memory + focus composite).
                </span>
              </div>
            </div>
            {(() => {
              const metrics = [
                { label: 'Energy Level', icon: '⚡', current: 6.5, start: 3.2, unit: '/10', color: '#FFD166', sparkData: [3.2, 3.8, 4.2, 5.0, 5.8, 6.5], measured: 'Weekly check-in: fatigue/energy self-rating' },
                { label: 'Sleep Quality', icon: '🌙', current: 7.1, start: 4.0, unit: '/10', color: '#A0C4FF', sparkData: [4.0, 4.5, 5.2, 5.8, 6.5, 7.1], measured: 'PSQI-adapted: restorative quality, 0–10' },
                { label: 'Mood Stability', icon: '🧠', current: 6.8, start: 3.5, unit: '/10', color: '#D4A5C9', sparkData: [3.5, 4.0, 4.8, 5.5, 6.2, 6.8], measured: 'PHQ-9 adapted: affect stability score' },
                { label: 'Libido', icon: '💗', current: 5.2, start: 2.1, unit: '/10', color: '#E8789A', sparkData: [2.1, 2.5, 3.0, 3.8, 4.5, 5.2], measured: 'FSFI-adapted: desire & satisfaction scale' },
                { label: 'Hot Flashes', icon: '🌡', current: 2.8, start: 7.5, unit: '/day', color: '#E8956D', sparkData: [7.5, 6.5, 5.8, 4.5, 3.5, 2.8], decreasing: true, measured: 'Daily symptom log: frequency count' },
                { label: 'Cognitive Clarity', icon: '✨', current: 7.0, start: 4.2, unit: '/10', color: '#7BBFAA', sparkData: [4.2, 4.8, 5.5, 6.0, 6.5, 7.0], measured: 'MoCA-adapted: memory + focus composite' },
              ];
              return (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '24px' }}>
                  {metrics.map((m, idx) => {
                    const improving = m.decreasing ? m.current < m.start : m.current > m.start;
                    const changePct = Math.round(Math.abs((m.current - m.start) / m.start) * 100);
                    const sparkW = 160, sparkH = 48;
                    const vals = m.sparkData;
                    const minV = Math.min(...vals), maxV = Math.max(...vals);
                    const toSparkY = v => sparkH - 6 - ((v - minV) / (maxV - minV + 0.01)) * (sparkH - 12);
                    const toSparkX = i => (i / (vals.length - 1)) * sparkW;
                    const sparkPath = vals.map((v, i) => `${i === 0 ? 'M' : 'L'} ${toSparkX(i)} ${toSparkY(v)}`).join(' ');
                    return (
                      <div key={idx} style={{ ...card, padding: '18px', borderColor: `${m.color}44`, animation: `staggerIn 0.5s ease-out ${idx * 0.07}s both` }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                          <div>
                            <div style={{ fontSize: '20px', marginBottom: '4px' }}>{m.icon}</div>
                            <div style={{ color: 'rgba(249,237,232,0.6)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px' }}>{m.label}</div>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <div style={{ color: m.color, fontSize: '22px', fontWeight: '700' }}>{m.current}</div>
                            <div style={{ color: 'rgba(249,237,232,0.3)', fontSize: '10px' }}>{m.unit}</div>
                          </div>
                        </div>
                        <svg viewBox={`0 0 ${sparkW} ${sparkH}`} style={{ width: '100%', height: '48px', display: 'block', marginBottom: '6px' }}>
                          <path d={sparkPath} fill="none" stroke={m.color} strokeWidth="2" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 3px ${m.color}88)` }} />
                          <circle cx={toSparkX(vals.length - 1)} cy={toSparkY(vals[vals.length - 1])} r="3" fill={m.color} />
                        </svg>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                          <span style={{ color: 'rgba(249,237,232,0.35)', fontSize: '11px' }}>Start: {m.start}</span>
                          <span style={{ color: improving ? '#4CAF82' : '#E8956D', fontSize: '12px', fontWeight: '700' }}>
                            {improving ? '↑' : '↓'} {changePct}%
                          </span>
                        </div>
                        <div style={{ color: 'rgba(249,237,232,0.3)', fontSize: '10px', fontStyle: 'italic', lineHeight: 1.3 }}>{m.measured}</div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}

            {/* Symptom Trend Area Chart */}
            <div style={{ ...card, padding: '28px', borderColor: 'rgba(201,169,110,0.2)', marginBottom: '24px' }}>
              <h3 style={{ color: '#F9EDDC', fontSize: '18px', fontWeight: '600', marginBottom: '4px' }}>Overall Symptom Severity — 6-Week Trend</h3>
              <p style={{ color: 'rgba(249,237,232,0.4)', fontSize: '13px', marginBottom: '20px' }}>Lower is better — tracking your path from imbalance to restoration</p>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={symptomData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                  <defs>
                    <linearGradient id="symptomGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={gold} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={gold} stopOpacity={0.03} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(201,169,110,0.1)" />
                  <XAxis dataKey="month" stroke="rgba(249,237,232,0.4)" tick={{ fontSize: 12 }} />
                  <YAxis stroke="rgba(249,237,232,0.4)" tick={{ fontSize: 12 }} domain={[30, 90]} />
                  <Tooltip contentStyle={{ background: '#1A1A2E', border: `1px solid ${gold}`, color: '#F9EDDC', borderRadius: '8px' }}
                    formatter={(v) => [`${v}%`, 'Symptom Severity']} />
                  <Area type="monotone" dataKey="severity" stroke={gold} strokeWidth={2.5} fill="url(#symptomGradient)" dot={{ fill: gold, r: 4 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Milestone Timeline */}
            <div style={{ ...card, padding: '28px', borderColor: 'rgba(201,169,110,0.2)' }}>
              <h3 style={{ color: '#F9EDDC', fontSize: '18px', fontWeight: '600', marginBottom: '20px' }}>Protocol Milestones</h3>
              {[
                { week: 'Week 1–2', title: 'Protocol Initiated', desc: 'Hormone therapy started. Initial titration phase — some adjustment symptoms are normal.', done: true },
                { week: 'Week 3–4', title: 'Sleep Improvement', desc: 'Progesterone optimizing GABA-A activity. Most patients notice improved sleep depth by week 4.', done: true },
                { week: 'Week 5–6', title: 'Energy Returning', desc: 'Thyroid + estradiol working synergistically. Hot flash frequency beginning to reduce.', done: true },
                { week: 'Week 8', title: 'Libido & Cognitive Lift', desc: 'Testosterone reaching therapeutic levels. Brain fog clearing, motivation improving.', done: false },
                { week: 'Week 12', title: '90-Day Lab Panel', desc: 'Comprehensive re-evaluation — hormone levels, metabolic panel, thyroid, nutrient repletion.', done: false },
                { week: 'Week 24', title: 'Full Protocol Optimization', desc: 'Most patients achieve full symptom resolution and optimal hormone balance.', done: false },
              ].map((milestone, i) => (
                <div key={i} style={{ display: 'flex', gap: '16px', marginBottom: i < 5 ? '20px' : 0 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                    <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: milestone.done ? gold : 'rgba(201,169,110,0.15)', border: `2px solid ${milestone.done ? gold : 'rgba(201,169,110,0.3)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', color: milestone.done ? '#0F0F1A' : 'rgba(201,169,110,0.4)', fontWeight: '700' }}>
                      {milestone.done ? '✓' : '○'}
                    </div>
                    {i < 5 && <div style={{ width: '2px', flex: 1, background: milestone.done ? `${gold}44` : 'rgba(201,169,110,0.1)', marginTop: '4px', minHeight: '30px' }} />}
                  </div>
                  <div style={{ paddingBottom: i < 5 ? '16px' : 0 }}>
                    <div style={{ color: 'rgba(249,237,232,0.4)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '2px' }}>{milestone.week}</div>
                    <div style={{ color: milestone.done ? gold : '#F9EDDC', fontWeight: '600', fontSize: '15px', marginBottom: '4px' }}>{milestone.title}</div>
                    <p style={{ color: 'rgba(249,237,232,0.55)', fontSize: '13px', lineHeight: 1.5, margin: 0 }}>{milestone.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ═══ WEEKLY CHECK-IN TAB ═══ */}
        {activeTab === 'check-in' && (
          <div style={{ animation: 'staggerIn 0.3s ease-out' }}>
            {checkInSubmitted ? (
              <div style={{ ...card, padding: '48px', textAlign: 'center', borderColor: '#4CAF82' }}>
                <div style={{ fontSize: '56px', marginBottom: '16px' }}>✅</div>
                <h2 style={{ color: '#4CAF82', fontSize: '28px', fontFamily: 'Georgia, serif', marginBottom: '8px' }}>Check-In Submitted!</h2>
                <p style={{ color: 'rgba(249,237,232,0.65)', fontSize: '15px', maxWidth: '440px', margin: '0 auto 24px', lineHeight: 1.7 }}>
                  Thank you. Your responses have been sent to Kris Adair, FNP-BC and will be reviewed before your next appointment. Your progress chart has been updated.
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '12px', maxWidth: '560px', margin: '0 auto 28px' }}>
                  {CHECK_IN_QUESTIONS.map(q => (
                    <div key={q.id} style={{ ...card, padding: '14px 10px', textAlign: 'center', borderColor: 'rgba(76,175,130,0.25)' }}>
                      <div style={{ fontSize: '20px', marginBottom: '4px' }}>{q.icon}</div>
                      <div style={{ color: 'rgba(249,237,232,0.45)', fontSize: '10px', marginBottom: '4px' }}>{q.label}</div>
                      <div style={{ color: '#4CAF82', fontSize: '22px', fontWeight: '700' }}>{checkInAnswers[q.id]}<span style={{ fontSize: '11px', color: 'rgba(249,237,232,0.3)' }}>/10</span></div>
                    </div>
                  ))}
                </div>
                <button onClick={() => { setCheckInSubmitted(false); setCheckInAnswers({}); }}
                  style={{ padding: '10px 24px', background: 'transparent', border: `1px solid ${gold}`, borderRadius: '6px', color: gold, fontSize: '13px', cursor: 'pointer', fontWeight: '600' }}>
                  Submit Another
                </button>
              </div>
            ) : (
              <>
                <div style={{ marginBottom: '28px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                    <h2 style={{ color: '#F9EDDC', fontSize: '26px', fontFamily: 'Georgia, serif', margin: 0 }}>Weekly Symptom Check-In</h2>
                    <span style={{ background: 'rgba(232,69,109,0.15)', border: '1px solid rgba(232,69,109,0.4)', borderRadius: '12px', padding: '3px 10px', color: '#E8456D', fontSize: '12px', fontWeight: '700' }}>DUE SUNDAY</span>
                  </div>
                  <p style={{ color: 'rgba(249,237,232,0.5)', fontSize: '14px', lineHeight: 1.6, maxWidth: '600px' }}>
                    This 7-question check-in takes under 2 minutes. Your responses are sent directly to Kris Adair and become part of your clinical record — they drive the progress charts in your portal and help your provider fine-tune your protocol.
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '28px' }}>
                  {CHECK_IN_QUESTIONS.map((q, qi) => (
                    <div key={q.id} style={{ ...card, padding: '22px 26px', borderColor: checkInAnswers[q.id] ? `${gold}55` : 'rgba(201,169,110,0.1)', background: checkInAnswers[q.id] ? 'rgba(201,169,110,0.03)' : 'rgba(255,255,255,0.02)', transition: 'all 0.2s' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', marginBottom: '16px' }}>
                        <span style={{ fontSize: '24px', flexShrink: 0 }}>{q.icon}</span>
                        <div>
                          <div style={{ color: '#F9EDDC', fontWeight: '600', fontSize: '15px', marginBottom: '3px' }}>{q.label}</div>
                          <div style={{ color: 'rgba(249,237,232,0.5)', fontSize: '13px' }}>{q.desc}</div>
                        </div>
                        {checkInAnswers[q.id] && (
                          <div style={{ marginLeft: 'auto', color: gold, fontSize: '28px', fontWeight: '800', flexShrink: 0 }}>{checkInAnswers[q.id]}</div>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {[1,2,3,4,5,6,7,8,9,10].map(n => (
                          <button key={n} onClick={() => setCheckInAnswers(prev => ({ ...prev, [q.id]: n }))}
                            style={{ width: '38px', height: '38px', borderRadius: '8px', border: `1.5px solid ${checkInAnswers[q.id] === n ? gold : 'rgba(201,169,110,0.2)'}`, background: checkInAnswers[q.id] === n ? gold : 'rgba(255,255,255,0.03)', color: checkInAnswers[q.id] === n ? '#0F0F1A' : 'rgba(249,237,232,0.6)', fontSize: '13px', fontWeight: '700', cursor: 'pointer', transition: 'all 0.15s', boxShadow: checkInAnswers[q.id] === n ? `0 0 12px ${gold}66` : 'none' }}>
                            {n}
                          </button>
                        ))}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                        <span style={{ color: 'rgba(249,237,232,0.25)', fontSize: '10px' }}>{q.scale.split('·')[0]?.trim()}</span>
                        <span style={{ color: 'rgba(249,237,232,0.25)', fontSize: '10px' }}>{q.scale.split('·')[1]?.trim()}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', ...card, padding: '20px 24px', borderColor: Object.keys(checkInAnswers).length === 7 ? gold : 'rgba(201,169,110,0.15)' }}>
                  <span style={{ color: 'rgba(249,237,232,0.5)', fontSize: '13px' }}>{Object.keys(checkInAnswers).length}/7 questions answered</span>
                  <button onClick={handleCheckInSubmit} disabled={Object.keys(checkInAnswers).length < 7}
                    style={{ padding: '13px 32px', background: Object.keys(checkInAnswers).length === 7 ? gold : 'rgba(201,169,110,0.15)', color: Object.keys(checkInAnswers).length === 7 ? '#0F0F1A' : 'rgba(201,169,110,0.4)', border: 'none', borderRadius: '8px', fontWeight: '700', fontSize: '15px', cursor: Object.keys(checkInAnswers).length === 7 ? 'pointer' : 'not-allowed', transition: 'all 0.2s', boxShadow: Object.keys(checkInAnswers).length === 7 ? `0 0 20px ${gold}44` : 'none' }}>
                    Submit to Care Team →
                  </button>
                </div>

                {/* Past check-ins */}
                {checkInHistory.length > 0 && (
                  <div style={{ marginTop: '32px' }}>
                    <h3 style={{ color: 'rgba(249,237,232,0.5)', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '16px' }}>Previous Check-Ins</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
                      {checkInHistory.map((ci, i) => (
                        <div key={i} style={{ ...card, padding: '18px', borderColor: 'rgba(201,169,110,0.1)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                            <span style={{ color: gold, fontWeight: '700', fontSize: '13px' }}>{ci.week}</span>
                            <span style={{ color: 'rgba(249,237,232,0.35)', fontSize: '12px' }}>{ci.date}</span>
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                            {CHECK_IN_QUESTIONS.map(q => (
                              <div key={q.id} title={q.label} style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'rgba(255,255,255,0.03)', padding: '3px 8px', borderRadius: '6px' }}>
                                <span style={{ fontSize: '12px' }}>{q.icon}</span>
                                <span style={{ color: ci.scores[q.id] >= 7 ? '#4CAF82' : ci.scores[q.id] >= 5 ? gold : '#E8956D', fontSize: '12px', fontWeight: '700' }}>{ci.scores[q.id]}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* ═══ MESSAGES TAB ═══ */}
        {activeTab === 'messages' && (
          <div style={{ animation: 'staggerIn 0.3s ease-out' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h2 style={{ color: '#F9EDDC', fontSize: '24px', fontFamily: 'Georgia, serif', margin: 0 }}>Secure Messages</h2>
                <p style={{ color: 'rgba(249,237,232,0.4)', fontSize: '13px', marginTop: '4px' }}>Direct line to your care team · Non-urgent questions only · Response within 1 business day</p>
              </div>
              <div style={{ background: 'rgba(76,175,130,0.12)', border: '1px solid rgba(76,175,130,0.3)', borderRadius: '8px', padding: '6px 14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#4CAF82', boxShadow: '0 0 6px #4CAF82' }} />
                <span style={{ color: '#4CAF82', fontSize: '12px', fontWeight: '600' }}>Care Team Online</span>
              </div>
            </div>

            {/* Message thread */}
            <div style={{ ...card, borderColor: 'rgba(201,169,110,0.2)', borderRadius: '16px', overflow: 'hidden', marginBottom: '16px' }}>
              <div style={{ background: 'rgba(201,169,110,0.05)', padding: '14px 20px', borderBottom: '1px solid rgba(201,169,110,0.1)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: `linear-gradient(135deg, ${gold}, rgba(201,169,110,0.5))`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: '700', color: '#0F0F1A' }}>K</div>
                <div>
                  <div style={{ color: '#F9EDDC', fontWeight: '700', fontSize: '14px' }}>Kris Adair, FNP-BC</div>
                  <div style={{ color: 'rgba(249,237,232,0.4)', fontSize: '11px' }}>Adair Clinic · Your Primary Provider</div>
                </div>
              </div>

              <div style={{ height: '380px', overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {messages.map((msg) => (
                  <div key={msg.id} style={{ display: 'flex', flexDirection: msg.from === 'patient' ? 'row-reverse' : 'row', gap: '10px', alignItems: 'flex-end' }}>
                    {msg.from === 'provider' && (
                      <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: `linear-gradient(135deg, ${gold}, rgba(201,169,110,0.4))`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: '700', color: '#0F0F1A', flexShrink: 0 }}>K</div>
                    )}
                    <div style={{ maxWidth: '70%' }}>
                      <div style={{ background: msg.from === 'patient' ? gold : 'rgba(255,255,255,0.06)', borderRadius: msg.from === 'patient' ? '18px 18px 4px 18px' : '18px 18px 18px 4px', padding: '12px 16px', border: msg.from === 'patient' ? 'none' : '1px solid rgba(201,169,110,0.15)' }}>
                        <p style={{ color: msg.from === 'patient' ? '#0F0F1A' : '#F9EDDC', fontSize: '14px', margin: 0, lineHeight: 1.55 }}>{msg.text}</p>
                      </div>
                      <div style={{ color: 'rgba(249,237,232,0.3)', fontSize: '10px', marginTop: '4px', textAlign: msg.from === 'patient' ? 'right' : 'left' }}>{msg.time}</div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Message input */}
              <div style={{ borderTop: '1px solid rgba(201,169,110,0.1)', padding: '16px 20px', display: 'flex', gap: '12px', alignItems: 'flex-end', background: 'rgba(255,255,255,0.01)' }}>
                <textarea
                  value={newMessage}
                  onChange={e => setNewMessage(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); } }}
                  placeholder="Type your message to Kris Adair… (Enter to send)"
                  style={{ flex: 1, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(201,169,110,0.25)', borderRadius: '12px', padding: '12px 16px', color: '#F9EDDC', fontSize: '14px', resize: 'none', minHeight: '48px', maxHeight: '120px', outline: 'none', fontFamily: 'inherit', lineHeight: 1.5 }}
                />
                <button onClick={handleSendMessage} disabled={!newMessage.trim()}
                  style={{ padding: '12px 20px', background: newMessage.trim() ? gold : 'rgba(201,169,110,0.15)', color: newMessage.trim() ? '#0F0F1A' : 'rgba(201,169,110,0.3)', border: 'none', borderRadius: '12px', fontWeight: '700', fontSize: '14px', cursor: newMessage.trim() ? 'pointer' : 'not-allowed', transition: 'all 0.2s', whiteSpace: 'nowrap' }}>
                  Send ↑
                </button>
              </div>
            </div>

            <div style={{ ...card, padding: '14px 20px', borderColor: 'rgba(201,169,110,0.1)', display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
              {[['🚨 Urgent / Emergency', 'Call 911 or go to nearest ER'], ['☎️ Same-Day Concern', 'Call: 602-567-7856'], ['📋 Prescription Refill', 'Allow 2–3 business days'], ['💊 Side Effect?', 'Message us — we respond within 24h']].map(([label, val], i) => (
                <div key={i}>
                  <div style={{ color: gold, fontSize: '12px', fontWeight: '700' }}>{label}</div>
                  <div style={{ color: 'rgba(249,237,232,0.4)', fontSize: '11px' }}>{val}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const BookingView = ({ onNavigate }) => {
  const [selectedType, setSelectedType] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [bookingStep, setBookingStep] = useState(1);
  const [form, setForm] = useState({ name: '', phone: '', reason: '' });
  const [submitted, setSubmitted] = useState(false);

  const apptTypes = [
    { id: 'investigation', label: 'Complete Hormone Investigation', duration: '90 min', desc: 'Comprehensive initial consultation with full hormone panel', price: 'From $450' },
    { id: 'consult', label: 'Second Opinion & Optimization', duration: '60 min', desc: 'Review your current treatment and optimize your protocol', price: 'From $295' },
    { id: 'risk', label: 'Hormone Risk Assessment', duration: '45 min', desc: 'Cardiovascular, bone density, and cancer risk profiling', price: 'From $225' },
    { id: 'followup', label: 'Follow-Up Visit', duration: '30 min', desc: 'Progress review and protocol adjustment', price: 'From $150' },
  ];

  const availableDates = ['Mon, Apr 21', 'Tue, Apr 22', 'Thu, Apr 24', 'Mon, Apr 28', 'Tue, Apr 29', 'Wed, Apr 30'];
  const availableTimes = ['9:00 AM', '10:30 AM', '1:00 PM', '2:30 PM', '4:00 PM'];

  if (submitted) {
    return (
      <div style={{ ...dark, minHeight: '100vh', padding: '80px 20px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <MeshBackground dark />
        <div style={{ maxWidth: '500px', textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(76,175,130,0.2)', border: '2px solid #4CAF82', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', fontSize: '36px' }}>✓</div>
          <h1 style={{ color: '#F9EDDC', fontFamily: 'Georgia, serif', fontSize: '36px', marginBottom: '16px' }}>Appointment Requested</h1>
          <p style={{ color: 'rgba(249,237,232,0.7)', fontSize: '16px', lineHeight: 1.6, marginBottom: '8px' }}>Thank you, {form.name || 'there'}. A member of the Adair Clinic team will confirm your appointment within 2 business hours.</p>
          <p style={{ color: gold, fontSize: '14px', marginBottom: '32px' }}>{selectedDate} at {selectedTime}</p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
            <button onClick={() => onNavigate('portal')} style={{ padding: '12px 28px', background: gold, color: '#0F0F1A', border: 'none', borderRadius: '8px', fontWeight: '700', cursor: 'pointer' }}>Go to My Portal</button>
            <button onClick={() => onNavigate('landing')} style={{ padding: '12px 28px', background: 'transparent', color: gold, border: `1px solid ${gold}`, borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}>Home</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ ...dark, minHeight: '100vh', padding: '80px 20px', position: 'relative' }}>
      <MeshBackground dark />
      <div style={{ maxWidth: '700px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
        <button onClick={() => onNavigate('results')} style={{ background: 'none', border: 'none', color: 'rgba(249,237,232,0.5)', cursor: 'pointer', fontSize: '14px', marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '8px' }}>← Back to Results</button>
        <div style={{ display: 'inline-block', padding: '5px 14px', background: 'rgba(201,169,110,0.1)', border: `1px solid ${gold}`, borderRadius: '16px', marginBottom: '20px' }}><span style={{ color: gold, fontSize: '12px', textTransform: 'uppercase', letterSpacing: '2px' }}>Adair Clinic · Scottsdale, AZ · www.adairclinic.com</span></div>
        <h1 style={{ color: '#F9EDDC', fontFamily: 'Georgia, serif', fontSize: '40px', marginBottom: '8px' }}>Book Your Appointment</h1>
        <p style={{ color: 'rgba(249,237,232,0.6)', fontSize: '16px', marginBottom: '40px' }}>Kris Adair, FNP-BC · Board-Certified Family Nurse Practitioner</p>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '40px' }}>{['Visit Type', 'Date & Time', 'Your Info', 'Confirm'].map((step, i) => (<div key={i} style={{ flex: 1, textAlign: 'center' }}><div style={{ height: '3px', borderRadius: '2px', background: bookingStep > i ? gold : 'rgba(201,169,110,0.2)', marginBottom: '6px' }} /><span style={{ fontSize: '11px', color: bookingStep > i ? gold : 'rgba(249,237,232,0.3)', fontWeight: bookingStep === i + 1 ? '700' : '400' }}>{step}</span></div>))}</div>
        {bookingStep === 1 && (<div style={{ animation: 'staggerIn 0.3s ease-out' }}><h2 style={{ color: gold, fontSize: '18px', marginBottom: '20px' }}>Select Visit Type</h2><div style={{ display: 'grid', gap: '12px' }}>{apptTypes.map(type => (<div key={type.id} onClick={() => setSelectedType(type.id)} style={{ ...card, padding: '20px', cursor: 'pointer', borderColor: selectedType === type.id ? gold : 'rgba(201,169,110,0.15)', background: selectedType === type.id ? 'rgba(201,169,110,0.08)' : 'rgba(255,255,255,0.04)', transition: 'all 0.2s' }}><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}><div><div style={{ color: '#F9EDDC', fontWeight: '700', marginBottom: '4px' }}>{type.label}</div><div style={{ color: 'rgba(249,237,232,0.6)', fontSize: '13px', marginBottom: '4px' }}>{type.desc}</div><div style={{ color: 'rgba(249,237,232,0.4)', fontSize: '12px' }}>{type.duration}</div></div><div style={{ color: gold, fontWeight: '700', fontSize: '15px', whiteSpace: 'nowrap', marginLeft: '16px' }}>{type.price}</div></div></div>))}</div><button disabled={!selectedType} onClick={() => setBookingStep(2)} style={{ marginTop: '24px', width: '100%', padding: '14px', background: selectedType ? gold : 'rgba(201,169,110,0.3)', color: '#0F0F1A', border: 'none', borderRadius: '8px', fontWeight: '700', fontSize: '16px', cursor: selectedType ? 'pointer' : 'not-allowed' }}>Next →</button></div>)}
        {bookingStep === 2 && (<div><h2 style={{ color: gold }}>Select Date & Time</h2><div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '32px' }}>{availableDates.map(d => (<button key={d} onClick={() => setSelectedDate(d)} style={{ padding: '12px', background: selectedDate === d ? gold : 'rgba(255,255,255,0.04)', border: `1px solid ${selectedDate === d ? gold : 'rgba(201,169,110,0.2)'}`, borderRadius: '8px', color: selectedDate === d ? '#0F0F1A' : 'rgba(249,237,232,0.8)', cursor: 'pointer', fontWeight: selectedDate === d ? '700' : '400', transition: 'all 0.2s' }}>{d}</button>))}</div>{selectedDate && (<div><div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '32px' }}>{availableTimes.map(t => (<button key={t} onClick={() => setSelectedTime(t)} style={{ padding: '10px 20px', background: selectedTime === t ? gold : 'rgba(255,255,255,0.04)', border: `1px solid ${selectedTime === t ? gold : 'rgba(201,169,110,0.2)'}`, borderRadius: '8px', color: selectedTime === t ? '#0F0F1A' : 'rgba(249,237,232,0.8)', cursor: 'pointer', fontWeight: selectedTime === t ? '700' : '400', transition: 'all 0.2s' }}>{t}</button>))}</div></div>)}<div style={{ display: 'flex', gap: '12px' }}><button onClick={() => setBookingStep(1)} style={{ flex: 1, padding: '14px', background: 'transparent', border: `1px solid ${gold}`, borderRadius: '8px', color: gold, fontWeight: '600', cursor: 'pointer' }}>← Back</button><button disabled={!selectedDate || !selectedTime} onClick={() => setBookingStep(3)} style={{ flex: 2, padding: '14px', background: (selectedDate && selectedTime) ? gold : 'rgba(201,169,110,0.3)', color: '#0F0F1A', border: 'none', borderRadius: '8px', fontWeight: '700', cursor: (selectedDate && selectedTime) ? 'pointer' : 'not-allowed' }}>Next →</button></div></div>)}
        {bookingStep === 3 && (<div><h2 style={{ color: gold }}>Your Information</h2>{[{ key: 'name', label: 'Full Name', type: 'text', placeholder: 'Jane Smith' }, { key: 'phone', label: 'Phone', type: 'tel', placeholder: '(555) 000-0000' }].map(f => (<div key={f.key} style={{ marginBottom: '20px' }}><label style={{ color: 'rgba(249,237,232,0.7)', fontSize: '14px', fontWeight: '600', display: 'block', marginBottom: '8px' }}>{f.label}</label><input type={f.type} placeholder={f.placeholder} value={form[f.key]} onChange={(e) => setForm(prev => ({ ...prev, [f.key]: e.target.value }))} style={{ width: '100%', padding: '12px 16px', background: 'rgba(255,255,255,0.05)', border: `1px solid rgba(201,169,110,0.3)`, borderRadius: '8px', color: '#F9EDDC', fontSize: '15px', boxSizing: 'border-box' }} /></div>))}<div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}><button onClick={() => setBookingStep(2)} style={{ flex: 1, padding: '14px', background: 'transparent', border: `1px solid ${gold}`, borderRadius: '8px', color: gold, fontWeight: '600', cursor: 'pointer' }}>← Back</button><button disabled={!form.name || !form.phone} onClick={() => setBookingStep(4)} style={{ flex: 2, padding: '14px', background: (form.name && form.phone) ? gold : 'rgba(201,169,110,0.3)', color: '#0F0F1A', border: 'none', borderRadius: '8px', fontWeight: '700', cursor: (form.name && form.phone) ? 'pointer' : 'not-allowed' }}>Review →</button></div></div>)}
        {bookingStep === 4 && (<div><h2 style={{ color: gold, marginBottom: '24px' }}>Confirm</h2><div style={{ ...card, padding: '28px', borderColor: gold, marginBottom: '24px' }}>{[{ label: 'Visit Type', value: apptTypes.find(t => t.id === selectedType)?.label }, { label: 'Date', value: selectedDate }, { label: 'Time', value: selectedTime }, { label: 'Name', value: form.name }, { label: 'Phone', value: form.phone }].map((item, i) => (<div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: i < 4 ? '1px solid rgba(201,169,110,0.1)' : 'none' }}><span style={{ color: 'rgba(249,237,232,0.5)', fontSize: '14px' }}>{item.label}</span><span style={{ color: '#F9EDDC', fontWeight: '600', fontSize: '14px' }}>{item.value}</span></div>))}</div><div style={{ display: 'flex', gap: '12px' }}><button onClick={() => setBookingStep(3)} style={{ flex: 1, padding: '14px', background: 'transparent', border: `1px solid ${gold}`, borderRadius: '8px', color: gold, fontWeight: '600', cursor: 'pointer' }}>← Edit</button><button onClick={() => setSubmitted(true)} style={{ flex: 2, padding: '14px', background: gold, color: '#0F0F1A', border: 'none', borderRadius: '8px', fontWeight: '700', cursor: 'pointer' }}>Request ✓</button></div></div>)}
      </div>
    </div>
  );
};

const SupplementCard = ({ supp, idx }) => {
  const [expanded, setExpanded] = useState(false);
  return (
    <div onClick={() => setExpanded(!expanded)} style={{ ...card, padding: '20px', borderColor: `${supp.color}44`, cursor: 'pointer', transition: 'all 0.3s ease', animation: `staggerIn 0.5s ease-out ${idx * 0.06}s both` }} onMouseLeave={(e) => { e.currentTarget.style.transform = ''; }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: supp.color, flexShrink: 0 }} />
            <span style={{ color: supp.color, fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: '600' }}>{supp.category}</span>
          </div>
          <h3 style={{ color: '#F9EDDC', fontSize: '18px', fontWeight: '700' }}>{supp.name}</h3>
        </div>
        <span style={{ color: 'rgba(249,237,232,0.3)', fontSize: '18px' }}>{expanded ? '▲' : '▼'}</span>
      </div>
      <div style={{ display: 'flex', gap: '16px', marginBottom: '12px' }}>
        <div><div style={{ color: 'rgba(249,237,232,0.4)', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1px' }}>Dose</div><div style={{ color: supp.color, fontWeight: '600', fontSize: '13px' }}>{supp.dose}</div></div>
        <div><div style={{ color: 'rgba(249,237,232,0.4)', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1px' }}>Timing</div><div style={{ color: supp.color, fontWeight: '600', fontSize: '13px' }}>{supp.timing}</div></div>
      </div>
      <p style={{ color: 'rgba(249,237,232,0.65)', fontSize: '13px', lineHeight: 1.5, marginBottom: expanded ? '16px' : 0 }}>{supp.description.slice(0, expanded ? undefined : 100)}{!expanded && '...'}</p>
      {expanded && (<div style={{ animation: 'staggerIn 0.2s ease-out' }}><div style={{ marginBottom: '16px' }}><div style={{ color: supp.color, fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: '600', marginBottom: '8px' }}>Benefits</div>{supp.benefits.map((b, i) => (<div key={i} style={{ display: 'flex', gap: '8px', marginBottom: '4px' }}><span style={{ color: supp.color, flexShrink: 0 }}>✓</span><span style={{ color: 'rgba(249,237,232,0.7)', fontSize: '13px' }}>{b}</span></div>))}</div><div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '8px', padding: '12px', marginBottom: '12px' }}><div style={{ color: 'rgba(249,237,232,0.4)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>Evidence</div><p style={{ color: 'rgba(249,237,232,0.6)', fontSize: '12px', lineHeight: 1.5 }}>{supp.evidence}</p></div></div>)}
    </div>
  );
};


// ─── Hormone Brain Region data ─────────────────────────────────────────────
// Maps functional brain regions to hormone systems and affected symptoms
const BRAIN_REGIONS = [
  {
    id: 'hypothalamus', label: 'Hypothalamus', abbr: 'HYP',
    x: 210, y: 148, rx: 22, ry: 14,
    systems: ['brain','ovaries','adrenal','thyroid'],
    hormones: 'GnRH, CRH, TRH, Oxytocin, Vasopressin',
    role: 'Master regulator — signals the pituitary to release FSH, LH, TSH, ACTH. First organ disrupted when estrogen drops.',
    symptoms: ['Hot flashes','Night sweats','Sleep disruption','Appetite changes','Temperature dysregulation'],
    color: '#B8A0FF',
  },
  {
    id: 'pituitary', label: 'Pituitary', abbr: 'PIT',
    x: 210, y: 170, rx: 12, ry: 9,
    systems: ['ovaries','thyroid','adrenal','brain'],
    hormones: 'FSH, LH, TSH, ACTH, GH, Prolactin',
    role: 'The "master gland" — orchestrates ovarian, thyroid, and adrenal function from a single control center.',
    symptoms: ['Irregular cycles','Infertility','Low thyroid','Fatigue','Low libido'],
    color: '#D4A5C9',
  },
  {
    id: 'frontal', label: 'Frontal Lobe', abbr: 'FL',
    x: 205, y: 80, rx: 40, ry: 30,
    systems: ['brain','adrenal'],
    hormones: 'Estrogen, Progesterone, Cortisol',
    role: 'Executive function, decision-making, impulse control, and personality — all estrogen-dependent. Progesterone deficiency causes anxiety and rage.',
    symptoms: ['Brain fog','Poor focus','Mood swings','Irritability','Poor decisions'],
    color: '#B8A0FF',
  },
  {
    id: 'temporal', label: 'Temporal Lobe', abbr: 'TL',
    x: 155, y: 125, rx: 28, ry: 20,
    systems: ['brain','thyroid'],
    hormones: 'Estrogen, T3/T4',
    role: 'Memory formation, language, and emotional memory. Estradiol is neuroprotective here — its decline accelerates memory loss.',
    symptoms: ['Word retrieval','Short-term memory','Emotional over-reactivity','Language recall'],
    color: '#80D4C8',
  },
  {
    id: 'temporal_r', label: '', abbr: '',
    x: 265, y: 125, rx: 28, ry: 20,
    systems: ['brain','thyroid'], hormones: '', role: '', symptoms: [], color: '#80D4C8',
  },
  {
    id: 'limbic', label: 'Limbic System', abbr: 'LS',
    x: 210, y: 130, rx: 24, ry: 18,
    systems: ['brain','adrenal','ovaries'],
    hormones: 'Estrogen, Progesterone, Cortisol, Dopamine, Serotonin',
    role: 'Emotional regulation, fear response, and reward pathways. The amygdala here directly modulates cortisol and sex hormones.',
    symptoms: ['Anxiety','Depression','Panic attacks','Emotional flooding','Loss of joy'],
    color: '#E8789A',
  },
  {
    id: 'parietal', label: 'Parietal Lobe', abbr: 'PL',
    x: 210, y: 95, rx: 35, ry: 22,
    systems: ['brain','bones'],
    hormones: 'Estrogen, Vitamin D',
    role: 'Spatial awareness, sensory processing, and body awareness. Estrogen deficiency causes sensory hypersensitivity and joint pain perception.',
    symptoms: ['Joint pain sensitivity','Sensory overload','Spatial disorientation','Touch hypersensitivity'],
    color: '#A8D8FF',
  },
  {
    id: 'cerebellum', label: 'Cerebellum', abbr: 'CB',
    x: 210, y: 194, rx: 28, ry: 16,
    systems: ['brain','gut'],
    hormones: 'Estrogen, Serotonin, GABA',
    role: 'Balance, coordination, and motor control. Contains abundant estrogen receptors — deficiency disrupts GABA signaling causing restlessness.',
    symptoms: ['Balance issues','Restless legs','Poor coordination','Dizziness','Shakiness'],
    color: '#98C9A3',
  },
  {
    id: 'brainstem', label: 'Brain Stem', abbr: 'BS',
    x: 210, y: 218, rx: 14, ry: 12,
    systems: ['brain','adrenal','heart'],
    hormones: 'Progesterone, Cortisol, Epinephrine',
    role: 'Autonomic control — heart rate, breathing, blood pressure, and the sleep-wake cycle. Progesterone calms the brainstem; deficiency causes insomnia.',
    symptoms: ['Insomnia','Heart palpitations','Shortness of breath','High blood pressure','Fatigue'],
    color: '#E8956D',
  },
const FemaleBodyAtlas = ({
  maxWidth = '420px',
  activeOrganSystem = null,
  hoveredOrganSystem = null,
  pulse = 0,
  getSev,
  onOrganClick,
  onOrganHover,
  showLabels = true,
  extraChildren,
}) => {
  // Which organData IDs are active/hovered
  const activeOrgIds   = activeOrganSystem   ? (SYSTEM_TO_ORGANS[activeOrganSystem]  || []) : [];
  const hoveredOrgIds  = hoveredOrganSystem  ? (SYSTEM_TO_ORGANS[hoveredOrganSystem] || []) : [];

  const getOrganAlpha = (orgId) => {
    const sys = ORGAN_TO_SYSTEM[orgId];
    const sev = getSev ? getSev(sys) : 'none';
    const isActive  = activeOrgIds.includes(orgId) || hoveredOrgIds.includes(orgId);
    if (sev === 'critical') return isActive ? 1.0 : 0.85;
    if (sev === 'moderate') return isActive ? 1.0 : 0.75;
    if (sev === 'mild')     return isActive ? 0.95 : 0.60;
    return isActive ? 0.80 : 0.22; // none severity — dim but still visible
  };

  const isPath = d => !d.startsWith('M') || d.includes('c') || d.includes('C') || d.includes('Z') || d.includes('v') || d.includes('H');

  return (
    <svg viewBox="0 0 800 1450" style={{ width:'100%', maxWidth, display:'block', margin:'0 auto' }}
      role="img" aria-label="Female hormone body atlas">
      <defs>
        <filter id="atlasGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="blur1"/>
          <feMerge><feMergeNode in="blur1"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <filter id="organGlowFilter" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="10" result="blur1"/>
          <feMerge><feMergeNode in="blur1"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <filter id="organGlowStrong" x="-70%" y="-70%" width="240%" height="240%">
          <feGaussianBlur stdDeviation="16" result="blur1"/>
          <feMerge><feMergeNode in="blur1"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <radialGradient id="bodyAura2" cx="50%" cy="32%" r="65%">
          <stop offset="0%"   stopColor="rgba(150,190,255,0.18)"/>
          <stop offset="60%"  stopColor="rgba(95,145,255,0.08)"/>
          <stop offset="100%" stopColor="rgba(0,0,0,0)"/>
        </radialGradient>
        <linearGradient id="bodyShell2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor="rgba(240,250,255,0.10)"/>
          <stop offset="50%"  stopColor="rgba(160,210,255,0.06)"/>
          <stop offset="100%" stopColor="rgba(120,170,255,0.04)"/>
        </linearGradient>
      </defs>

      {/* Background */}
      <rect width="800" height="1450" fill="#030712"/>
      <ellipse cx="400" cy="690" rx="285" ry="610" fill="url(#bodyAura2)"/>

      {/* Body silhouette */}
      <path d="M400 62 C346 62 300 85 270 127 C241 167 232 219 243 273 C215 313 194 364 181 427 C168 492 165 561 171 636 C176 716 189 796 210 877 C230 953 258 1030 292 1109 C317 1167 328 1228 325 1290 C323 1327 322 1361 322 1394 L478 1394 C478 1361 477 1327 475 1290 C472 1228 483 1167 508 1109 C542 1030 570 953 590 877 C611 796 624 716 629 636 C635 561 632 492 619 427 C606 364 585 313 557 273 C568 219 559 167 530 127 C500 85 454 62 400 62 Z"
        fill="url(#bodyShell2)" stroke="rgba(170,210,255,0.34)" strokeWidth="2"/>

      {/* Neural network links */}
      <g stroke="rgba(148,180,255,0.22)" strokeWidth="1.2" filter="url(#atlasGlow)">
        {bodyLinks.map(([a,b],i) => {
          const [x1,y1] = bodyNodes[a], [x2,y2] = bodyNodes[b];
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}/>;
        })}
      </g>

      {/* Neural network nodes */}
      <g filter="url(#atlasGlow)">
        {bodyNodes.map(([x,y],i) => (
          <circle key={i} cx={x} cy={y}
            r={i%7===0?4.5:i%5===0?3.2:2.2}
            fill={i%6===0?'#f3f8ff':i%4===0?'#85c6ff':'#6fa9ff'}
            opacity={i%8===0?0.9:0.55}/>
        ))}
      </g>

      {/* Pelvis bones */}
      <g stroke="rgba(255,255,255,0.18)" strokeWidth="2" fill="none" opacity="0.55">
        <path d="M273 918c20 17 40 30 61 39"/>
        <path d="M527 918c-20 17-40 30-61 39"/>
        <path d="M328 1161c-14 44-26 89-34 134"/>
        <path d="M472 1161c14 44 26 89 34 134"/>
      </g>

      {/* ── ORGANS ── */}
      {organData.map(organ => {
        const sys      = ORGAN_TO_SYSTEM[organ.id];
        const sev      = getSev ? getSev(sys) : 'none';
        const alpha    = getOrganAlpha(organ.id);
        const isActive = activeOrgIds.includes(organ.id) || hoveredOrgIds.includes(organ.id);
        const glow     = sev==='critical'?'url(#organGlowStrong)':sev==='moderate'||isActive?'url(#organGlowFilter)':'none';
        return (
          <g key={organ.id}
            onClick={onOrganClick ? ()=>onOrganClick(sys) : undefined}
            onMouseEnter={onOrganHover ? ()=>onOrganHover(sys) : undefined}
            onMouseLeave={onOrganHover ? ()=>onOrganHover(null) : undefined}
            style={{ cursor: onOrganClick ? 'pointer' : 'default', opacity: alpha, transition:'opacity 0.2s' }}>
            {organ.paths.map((d,idx) => {
              const isLine = d.includes(' L') && !d.toLowerCase().includes('c') && !d.includes('Z');
              return (
                <path key={idx} d={d}
                  fill={isLine ? 'none' : organ.color}
                  stroke={organ.color}
                  strokeWidth={isLine ? 3 : 1.5}
                  strokeLinecap="round" strokeLinejoin="round"
                  filter={glow}
                  style={sev!=='none'&&!isLine?{animation:`organGlow ${sev==='critical'?'1.5s':'2.5s'} ease-in-out infinite`}:{}}/>
              );
            })}
            {/* Pulsing ring on active organ */}
            {isActive && (
              <ellipse cx={organ.cx} cy={organ.cy}
                rx={organ.rx + 18 + (pulse%16)} ry={organ.ry + 18 + (pulse%16)}
                fill="none" stroke={organ.color} strokeWidth="1.5"
                opacity={Math.max(0, 0.55-(pulse%16)*0.034)}/>
            )}
          </g>
        );
      })}

      {/* ── CALLOUT LABELS ── */}
      {showLabels && Object.entries(ORGAN_MAP).map(([sys, m]) => {
        if (!m.lx || sys==='skin' || sys==='bones') return null;
        const sev = getSev ? getSev(sys) : 'none';
        const col = organData.find(o=>o.systemId===sys)?.color || gold;
        const isActive = sys===activeOrganSystem||sys===hoveredOrganSystem;
        if (sev==='none' && !isActive) return null;
        return (
          <g key={`lbl-${sys}`} style={{ pointerEvents:'none' }}>
            <line x1={m.lox} y1={m.loy} x2={m.lx+(m.anchor==='end'?14:-14)} y2={m.ly}
              stroke={col} strokeWidth="1.5" strokeOpacity="0.55" strokeDasharray="5 6"/>
            <circle cx={m.lox} cy={m.loy} r="4.5" fill={col} opacity="0.8"/>
            <text x={m.lx} y={m.ly+8} textAnchor={m.anchor}
              style={{ fontSize:'24px', fill:col, fontWeight:'800', fontFamily:'Georgia,serif', letterSpacing:'0.2px' }}>
              {m.label}
            </text>
          </g>
        );
      })}

      {/* Bones label */}
      {getSev && getSev('bones')!=='none' && (
        <text x="552" y="685" textAnchor="start"
          style={{ fontSize:'22px', fill:'#c8e6ff', fontWeight:'800', fontFamily:'Georgia,serif', pointerEvents:'none' }}>
          Spine / Bones
        </text>
      )}

      {/* Extra content (patient dots, community dots, etc.) */}
      {extraChildren}
    </svg>
  );
};

// ─── Provider Population Brain ─────────────────────────────────────────────
const PopulationBrain = ({ patients, onSelectPatient }) => {
  const [hoveredOrgan,   setHoveredOrgan]   = useState(null);
  const [selectedOrgan,  setSelectedOrgan]  = useState(null);
  const [hoveredPatient, setHoveredPatient] = useState(null);
  const [pulse, setPulse]   = useState(0);
  const [filterSev, setFilterSev] = useState('all');
  useEffect(()=>{ const iv=setInterval(()=>setPulse(p=>(p+1)%120),55); return()=>clearInterval(iv); },[]);

  const getSev = useCallback((organ) => {
    if (!organ) return 'none';
    const pct = patients.filter(p=>p.systems.includes(organ)).length / Math.max(1,patients.length);
    return pct>=0.6?'critical':pct>=0.35?'moderate':pct>0?'mild':'none';
  },[patients]);

  const scoreColor = s => s>=75?'#E8456D':s>=55?'#E8956D':s>=35?gold:'#4CAF82';
  const systemCounts = {};
  Object.keys(ORGAN_COLORS).forEach(k=>systemCounts[k]=0);
  patients.forEach(p=>p.systems.forEach(s=>{ if(s in systemCounts) systemCounts[s]++; }));

  const displayPatients = filterSev==='all'?patients
    :filterSev==='critical'?patients.filter(p=>p.score>=75)
    :filterSev==='high'?patients.filter(p=>p.score>=55&&p.score<75)
    :patients.filter(p=>p.score<55);

  // Place each patient dot near their primary organ location
  const patientDots = displayPatients.map((p,idx)=>{
    const m = ORGAN_MAP[p.systems[0]] || ORGAN_MAP['brain'];
    const angle = idx*2.399*Math.PI;
    const spread = Math.min(m.rx*0.55, 52);
    const sy = Math.max(m.ry*0.55, 22);
    return { ...p, dotX: m.cx + Math.cos(angle)*spread, dotY: m.cy + Math.sin(angle)*sy };
  });

  const activeOrgan = selectedOrgan||hoveredOrgan;

  return (
    <div style={{ ...card, padding:'22px', borderColor:`${gold}33`, marginBottom:'24px', background:'rgba(3,7,18,0.99)' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'16px', flexWrap:'wrap', gap:'10px' }}>
        <div>
          <h2 style={{ color:'#F9EDDC', fontSize:'18px', fontFamily:'Georgia,serif', margin:0 }}>Patient Body Atlas</h2>
          <p style={{ color:'rgba(249,237,232,0.4)', fontSize:'11px', margin:'3px 0 0' }}>
            Score dots placed at each patient's primary affected organ · Click to open patient detail
          </p>
        </div>
        <div style={{ display:'flex', gap:'4px' }}>
          {[['all','All'],['critical','75+'],['high','55–74'],['low','<55']].map(([k,l])=>(
            <button key={k} onClick={()=>setFilterSev(k)}
              style={{ padding:'4px 9px', borderRadius:'5px', border:`1px solid ${filterSev===k?gold:'rgba(201,169,110,0.2)'}`, background:filterSev===k?`${gold}18`:'transparent', color:filterSev===k?gold:'rgba(249,237,232,0.4)', fontSize:'10px', fontWeight:'600', cursor:'pointer' }}>
              {l}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'195px 1fr', gap:'18px', alignItems:'start' }}>
        {/* Stats */}
        <div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'6px', marginBottom:'12px' }}>
            {[{icon:'👩',l:'Patients',v:patients.length,c:gold},{icon:'📊',l:'Avg Score',v:Math.round(patients.reduce((s,p)=>s+p.score,0)/Math.max(1,patients.length)),c:'#E8956D',s:'/100'},{icon:'💊',l:'Active Rx',v:patients.filter(p=>p.status==='Under Care'||p.status==='Protocol Started').length,c:'#4CAF82'},{icon:'⚠️',l:'Urgent',v:patients.filter(p=>p.urgent).length,c:'#E8456D'}].map((s,i)=>(
              <div key={i} style={{ background:`${s.c}0C`, border:`1px solid ${s.c}22`, borderRadius:'7px', padding:'7px', textAlign:'center' }}>
                <div>{s.icon}</div>
                <div style={{ color:s.c, fontSize:'17px', fontWeight:'800' }}>{s.v}{s.s||''}</div>
                <div style={{ color:'rgba(249,237,232,0.3)', fontSize:'8px', textTransform:'uppercase' }}>{s.l}</div>
              </div>
            ))}
          </div>

          {/* Active organ detail */}
          {activeOrgan ? (
            <div style={{ background:`${ORGAN_COLORS[activeOrgan]||gold}10`, border:`1px solid ${ORGAN_COLORS[activeOrgan]||gold}44`, borderRadius:'9px', padding:'11px', marginBottom:'10px', animation:'staggerIn 0.18s ease-out' }}>
              <div style={{ color:ORGAN_COLORS[activeOrgan]||gold, fontWeight:'700', fontSize:'13px', marginBottom:'4px' }}>{ORGAN_MAP[activeOrgan]?.label}</div>
              <div style={{ color:'rgba(249,237,232,0.5)', fontSize:'10px', marginBottom:'6px', lineHeight:1.5 }}>{ORGAN_INFO[activeOrgan]?.hormones}</div>
              <div style={{ color:ORGAN_COLORS[activeOrgan]||gold, fontSize:'11px', fontWeight:'600', marginBottom:'7px' }}>
                {systemCounts[activeOrgan]} of {patients.length} patients
              </div>
              <div style={{ display:'flex', flexWrap:'wrap', gap:'3px' }}>
                {patients.filter(p=>p.systems.includes(activeOrgan)).map(p=>(
                  <button key={p.id} onClick={()=>onSelectPatient(p)}
                    style={{ padding:'2px 7px', borderRadius:'4px', background:`${scoreColor(p.score)}18`, border:`1px solid ${scoreColor(p.score)}44`, color:scoreColor(p.score), fontSize:'10px', fontWeight:'700', cursor:'pointer' }}>
                    {p.name.split(' ')[0]} {p.score}
                  </button>
                ))}
              </div>
            </div>
          ):(
            <div style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.05)', borderRadius:'9px', padding:'11px', marginBottom:'10px' }}>
              <p style={{ color:'rgba(249,237,232,0.3)', fontSize:'10px', margin:0, lineHeight:1.6 }}>Click any organ or patient dot. Brighter organ = more patients affected there.</p>
            </div>
          )}

          {/* System bars */}
          <div style={{ marginBottom:'10px' }}>
            <div style={{ color:'rgba(249,237,232,0.28)', fontSize:'8px', textTransform:'uppercase', letterSpacing:'1.5px', marginBottom:'7px' }}>By System</div>
            {Object.entries(systemCounts).filter(([,c])=>c>0).sort((a,b)=>b[1]-a[1]).map(([sys,cnt])=>{
              const col=ORGAN_COLORS[sys]||gold;
              return (
                <div key={sys} style={{ marginBottom:'4px', cursor:'pointer' }} onClick={()=>setSelectedOrgan(selectedOrgan===sys?null:sys)}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'2px' }}>
                    <span style={{ color:selectedOrgan===sys?col:'rgba(249,237,232,0.5)', fontSize:'9px' }}>{ORGAN_MAP[sys]?.label||sys}</span>
                    <span style={{ color:col, fontSize:'9px', fontWeight:'700' }}>{cnt}</span>
                  </div>
                  <div style={{ height:'3px', borderRadius:'2px', background:'rgba(255,255,255,0.04)' }}>
                    <div style={{ height:'100%', width:`${(cnt/patients.length)*100}%`, borderRadius:'2px', background:col, boxShadow:`0 0 4px ${col}66` }}/>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Score tiers */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'4px' }}>
            {[['75+','#E8456D',patients.filter(p=>p.score>=75)],['55–74','#E8956D',patients.filter(p=>p.score>=55&&p.score<75)],['35–54',gold,patients.filter(p=>p.score>=35&&p.score<55)],['<35','#4CAF82',patients.filter(p=>p.score<35)]].map(([l,c,g])=>(
              <div key={l} style={{ background:`${c}10`, border:`1px solid ${c}28`, borderRadius:'6px', padding:'6px', textAlign:'center' }}>
                <div style={{ color:c, fontSize:'16px', fontWeight:'800' }}>{g.length}</div>
                <div style={{ color:'rgba(249,237,232,0.35)', fontSize:'8px' }}>Score {l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Atlas */}
        <div style={{ position:'relative' }}>
          {hoveredPatient && (
            <div style={{ position:'absolute', top:0, left:'50%', transform:'translateX(-50%)', background:'rgba(3,7,18,0.97)', border:`1px solid ${scoreColor(hoveredPatient.score)}`, borderRadius:'8px', padding:'7px 13px', zIndex:50, pointerEvents:'none', whiteSpace:'nowrap', boxShadow:'0 8px 24px rgba(0,0,0,0.8)' }}>
              <div style={{ color:'#F9EDDC', fontWeight:'700', fontSize:'12px' }}>{hoveredPatient.name}, {hoveredPatient.age}</div>
              <div style={{ color:scoreColor(hoveredPatient.score), fontSize:'11px' }}>Score {hoveredPatient.score} · {hoveredPatient.primaryConcern}</div>
            </div>
          )}
          <FemaleBodyAtlas
            maxWidth="340px"
            activeOrganSystem={selectedOrgan}
            hoveredOrganSystem={hoveredOrgan}
            pulse={pulse}
            getSev={getSev}
            showLabels={true}
            onOrganClick={sys=>setSelectedOrgan(selectedOrgan===sys?null:sys)}
            onOrganHover={sys=>setHoveredOrgan(sys)}
            extraChildren={
              <>
                {/* Patient dots */}
                {patientDots.map(p=>{
                  const col=scoreColor(p.score); const isHov=hoveredPatient?.id===p.id;
                  return (
                    <g key={p.id} style={{ cursor:'pointer' }}
                      onMouseEnter={()=>setHoveredPatient(p)} onMouseLeave={()=>setHoveredPatient(null)}
                      onClick={()=>onSelectPatient(p)}>
                      {p.urgent&&<circle cx={p.dotX} cy={p.dotY} r="22" fill="none" stroke="#E8456D" strokeWidth="2" opacity="0.5" style={{ animation:'organGlow 1s ease-in-out infinite' }}/>}
                      <circle cx={p.dotX} cy={p.dotY} r={isHov?19:14} fill={col} fillOpacity={isHov?1:0.92}
                        style={{ filter:`drop-shadow(0 0 ${isHov?16:7}px ${col})`, transition:'r 0.1s' }}/>
                      <text x={p.dotX} y={p.dotY+5} textAnchor="middle" style={{ fontSize:'13px',fill:'#030712',fontWeight:'800',pointerEvents:'none' }}>{p.score}</text>
                      {isHov&&<text x={p.dotX} y={p.dotY-23} textAnchor="middle" style={{ fontSize:'14px',fill:'#F9EDDC',fontWeight:'700',pointerEvents:'none' }}>{p.name.split(' ')[0]}</text>}
                    </g>
                  );
                })}
              </>
            }
          />
          <div style={{ display:'flex', justifyContent:'center', gap:'12px', marginTop:'6px', flexWrap:'wrap' }}>
            {[['75+','#E8456D'],['55–74','#E8956D'],['35–54',gold],['<35','#4CAF82']].map(([l,c])=>(
              <div key={l} style={{ display:'flex', alignItems:'center', gap:'4px' }}>
                <div style={{ width:'9px', height:'9px', borderRadius:'50%', background:c, boxShadow:`0 0 4px ${c}` }}/>
                <span style={{ color:'rgba(249,237,232,0.4)', fontSize:'10px' }}>Score {l}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Patient Community Brain ───────────────────────────────────────────────
const CommunityBrain = ({ currentPatientSystems }) => {
  const [hoveredOrgan,  setHoveredOrgan]  = useState(null);
  const [selectedOrgan, setSelectedOrgan] = useState(null);
  const [pulse, setPulse] = useState(0);
  useEffect(()=>{ const iv=setInterval(()=>setPulse(p=>(p+1)%120),60); return()=>clearInterval(iv); },[]);

  const communityData = [
    ...mockPatients,
    {systems:['ovaries','brain']},{systems:['thyroid','liver']},{systems:['adrenal','brain']},
    {systems:['ovaries','uterus']},{systems:['gut','liver']},{systems:['thyroid','adrenal']},
    {systems:['brain','adrenal','ovaries']},{systems:['ovaries','bones']},{systems:['thyroid']},
    {systems:['gut','ovaries']},{systems:['brain','heart']},{systems:['liver','gut']},
  ];
  const totalCommunity = communityData.length + 241;
  const systemCounts = {};
  Object.keys(ORGAN_COLORS).forEach(k=>systemCounts[k]=0);
  communityData.forEach(p=>{ if(p.systems) p.systems.forEach(s=>{ if(s in systemCounts) systemCounts[s]++; }); });

  const getSev = useCallback((organ) => {
    if (!organ) return 'none';
    const pct = (systemCounts[organ]||0)/Math.max(1,communityData.length);
    return pct>=0.55?'critical':pct>=0.28?'moderate':pct>0?'mild':'none';
  },[]);

  const isMyZone  = organ => currentPatientSystems?.includes(organ);
  const activeOrgan = selectedOrgan||hoveredOrgan;
  const topSystems  = Object.entries(systemCounts).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]).slice(0,4);

  // Community woman dots at organ positions
  const communityDots = communityData.slice(0,24).map((p,idx)=>{
    if(!p.systems||!p.systems[0]) return null;
    const m = ORGAN_MAP[p.systems[0]]||ORGAN_MAP['brain'];
    const angle=idx*2.399*Math.PI, spread=Math.min(m.rx*0.45,40), sy=Math.max(m.ry*0.45,18);
    return { x:m.cx+Math.cos(angle)*spread, y:m.cy+Math.sin(angle)*sy, sys:p.systems[0], idx };
  }).filter(Boolean);

  return (
    <div style={{ ...card, padding:'22px', marginBottom:'24px', borderColor:'rgba(184,160,255,0.2)', background:'rgba(3,7,18,0.99)' }}>
      <div style={{ display:'flex', alignItems:'flex-start', gap:'12px', marginBottom:'16px' }}>
        <div style={{ width:'34px', height:'34px', borderRadius:'50%', background:'linear-gradient(135deg,rgba(184,160,255,0.4),rgba(201,169,110,0.3))', border:'1px solid rgba(184,160,255,0.4)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'18px', flexShrink:0 }}>💜</div>
        <div>
          <h2 style={{ color:'#F9EDDC', fontSize:'18px', fontFamily:'Georgia,serif', margin:0 }}>You Are Not Alone</h2>
          <p style={{ color:'rgba(249,237,232,0.45)', fontSize:'12px', margin:'3px 0 0', lineHeight:1.5 }}>
            <strong style={{ color:'rgba(184,160,255,0.85)' }}>{totalCommunity.toLocaleString()} women</strong> are on this journey. Click any organ to learn what it controls — <strong style={{ color:gold }}>✦ gold = your zones.</strong>
          </p>
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'205px 1fr', gap:'18px', alignItems:'start' }}>
        {/* Left */}
        <div>
          {activeOrgan ? (
            <div style={{ background:`${ORGAN_COLORS[activeOrgan]||gold}0E`, border:`1px solid ${ORGAN_COLORS[activeOrgan]||gold}44`, borderRadius:'9px', padding:'13px', marginBottom:'12px', animation:'staggerIn 0.18s ease-out' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'7px' }}>
                <div>
                  <div style={{ display:'flex', alignItems:'center', gap:'5px', marginBottom:'2px' }}>
                    <span style={{ color:ORGAN_COLORS[activeOrgan]||gold, fontWeight:'700', fontSize:'14px' }}>{ORGAN_MAP[activeOrgan]?.label}</span>
                    {isMyZone(activeOrgan)&&<span style={{ background:`${gold}22`, border:`1px solid ${gold}55`, borderRadius:'10px', padding:'1px 6px', fontSize:'9px', color:gold, fontWeight:'800' }}>YOUR ZONE ✦</span>}
                  </div>
                  <div style={{ color:ORGAN_COLORS[activeOrgan]||gold, fontSize:'10px' }}>{ORGAN_INFO[activeOrgan]?.hormones}</div>
                </div>
                <div style={{ textAlign:'right' }}>
                  <div style={{ color:ORGAN_COLORS[activeOrgan]||gold, fontSize:'20px', fontWeight:'800' }}>{Math.round((systemCounts[activeOrgan]||0)/communityData.length*100)}%</div>
                  <div style={{ color:'rgba(249,237,232,0.3)', fontSize:'9px' }}>of women</div>
                </div>
              </div>
              <p style={{ color:'rgba(249,237,232,0.55)', fontSize:'11px', lineHeight:1.6, margin:'0 0 8px' }}>{ORGAN_INFO[activeOrgan]?.what?.slice(0,160)}...</p>
              {isMyZone(activeOrgan)&&(
                <div style={{ background:`${gold}12`, border:`1px solid ${gold}33`, borderRadius:'6px', padding:'7px 9px' }}>
                  <span style={{ color:gold, fontSize:'10px', lineHeight:1.5 }}>✦ <strong>Your zone.</strong> {Math.round((systemCounts[activeOrgan]||0)/communityData.length*100)}% of women share this.</span>
                </div>
              )}
            </div>
          ):(
            <div style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.04)', borderRadius:'9px', padding:'12px', marginBottom:'12px' }}>
              <p style={{ color:'rgba(249,237,232,0.35)', fontSize:'11px', margin:0, lineHeight:1.65 }}>
                Click any glowing organ on the body. <strong style={{ color:gold }}>Gold ✦ stars mark your zones.</strong> Small dots = other women in the community.
              </p>
            </div>
          )}

          {topSystems.map(([sys,cnt])=>{
            const col=ORGAN_COLORS[sys]||gold, pct=Math.round(cnt/communityData.length*100), my=isMyZone(sys);
            return (
              <div key={sys} style={{ marginBottom:'7px', cursor:'pointer', padding:'8px 10px', background:my?`${col}08`:'rgba(255,255,255,0.02)', border:`1px solid ${my?`${col}33`:'rgba(255,255,255,0.05)'}`, borderRadius:'8px' }}
                onClick={()=>setSelectedOrgan(selectedOrgan===sys?null:sys)}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'3px' }}>
                  <span style={{ color:'#F9EDDC', fontSize:'11px', fontWeight:'600' }}>{ORGAN_MAP[sys]?.label||sys}</span>
                  <div style={{ display:'flex', alignItems:'center', gap:'5px' }}>
                    {my&&<span style={{ color:gold, fontSize:'8px', fontWeight:'800' }}>YOUR ZONE</span>}
                    <span style={{ color:col, fontSize:'11px', fontWeight:'700' }}>{pct}%</span>
                  </div>
                </div>
                <div style={{ height:'3px', background:'rgba(255,255,255,0.05)', borderRadius:'2px' }}>
                  <div style={{ height:'100%', width:`${pct}%`, background:col, borderRadius:'2px', boxShadow:`0 0 3px ${col}88` }}/>
                </div>
              </div>
            );
          })}

          <div style={{ background:'rgba(184,160,255,0.05)', border:'1px solid rgba(184,160,255,0.15)', borderRadius:'9px', padding:'11px', marginTop:'8px' }}>
            <div style={{ color:'rgba(184,160,255,0.7)', fontSize:'9px', fontWeight:'700', marginBottom:'4px' }}>💜 FROM KRIS ADAIR, FNP-BC</div>
            <p style={{ color:'rgba(249,237,232,0.5)', fontSize:'11px', lineHeight:1.65, margin:0, fontStyle:'italic' }}>
              "Every glowing organ on this figure represents a real woman who found answers here. Your symptoms are measurable, real, and treatable."
            </p>
            <div style={{ color:'rgba(201,169,110,0.4)', fontSize:'10px', marginTop:'5px' }}>
              <a href="https://www.adairclinic.com" target="_blank" rel="noopener noreferrer" style={{ color:'rgba(201,169,110,0.4)',textDecoration:'none' }}>www.adairclinic.com</a> · 602-567-7856
            </div>
          </div>
        </div>

        {/* Atlas */}
        <div>
          <FemaleBodyAtlas
            maxWidth="310px"
            activeOrganSystem={selectedOrgan}
            hoveredOrganSystem={hoveredOrgan}
            pulse={pulse}
            getSev={getSev}
            showLabels={true}
            onOrganClick={sys=>setSelectedOrgan(selectedOrgan===sys?null:sys)}
            onOrganHover={sys=>setHoveredOrgan(sys)}
            extraChildren={
              <>
                {/* Gold star for patient's zones */}
                {currentPatientSystems && currentPatientSystems.map(sys=>{
                  const m = ORGAN_MAP[sys];
                  if (!m||!m.cx) return null;
                  return <text key={sys} x={m.cx} y={m.cy - m.ry - 18} textAnchor="middle" style={{ fontSize:'28px', fill:gold, filter:`drop-shadow(0 0 6px ${gold})`, pointerEvents:'none' }}>✦</text>;
                })}
                {/* Community woman dots */}
                {communityDots.map(dot=>{
                  const col=ORGAN_COLORS[dot.sys]||gold;
                  const r=3+Math.sin(pulse*0.05+dot.idx*0.7)*0.8;
                  return <circle key={dot.idx} cx={dot.x} cy={dot.y} r={r} fill={col} fillOpacity="0.55" style={{ filter:`drop-shadow(0 0 2px ${col})` }}/>;
                })}
              </>
            }
          />
          <p style={{ color:'rgba(249,237,232,0.22)', fontSize:'10px', textAlign:'center', marginTop:'6px' }}>
            Glowing organs = most impacted · ✦ Gold = your zones · Dots = community women
          </p>
        </div>
      </div>
    </div>
  );
};

const PROVIDER_LABS = ['Estradiol (E2)', 'Progesterone (P4)', 'Total & Free Testosterone', 'DHEA-S', 'SHBG', 'Cortisol AM', 'Free T3 / Free T4', 'Reverse T3', 'TPO / TG Antibodies', 'CMP', 'Fasting Insulin + HOMA-IR', 'HbA1c', 'Lipid Panel + ApoB', 'hsCRP', 'Homocysteine', 'Vitamin D 25-OH', 'RBC Magnesium', 'B12 / Folate', 'Ferritin + Iron Panel', 'CBC'];

// ─── Adair Method Nutrition Protocol ─────────────────────────────────────────
const ADAIR_NUTRITION = {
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
    ]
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
    ]
  },
  avoid: {
    label: 'Foods & Exposures to Eliminate',
    desc: 'Endocrine disruptors and inflammatory foods that directly worsen hormone imbalance.',
    items: [
      { name: 'Conventional Dairy', detail: 'Conventional milk contains synthetic hormones and antibiotics. Switch to organic or eliminate entirely', icon: '🥛' },
      { name: 'Alcohol', detail: 'Impairs liver Phase I & II estrogen metabolism. Even 1 drink/day raises breast cancer risk and estrogen dominance', icon: '🍷' },
      { name: 'Soy (Conventional / GMO)', detail: 'Conventional soy disrupts thyroid function and estrogen signaling. Fermented organic soy only (tempeh, miso)', icon: '⚠️' },
      { name: 'Seed & Vegetable Oils', detail: 'Canola, corn, soybean, sunflower oils — high omega-6, promote systemic inflammation. Use EVOO, avocado oil, ghee', icon: '🫙' },
      { name: 'Gluten (if symptomatic)', detail: 'For Hashimoto\'s, PCOS, or gut permeability — 90-day elimination trial strongly recommended', icon: '🌾' },
      { name: 'BPA & Plastic Exposure', detail: 'Avoid canned foods lined with BPA, plastic water bottles, plastic food storage — xenoestrogen disruptors', icon: '♻️' },
      { name: 'Caffeine (excess)', detail: 'Limit to 1 cup before noon. Excess caffeine raises cortisol, depletes progesterone, worsens adrenal dysfunction', icon: '☕' },
    ]
  },
  timing: {
    label: 'Hormone-Synced Eating Patterns',
    desc: 'Cycle-synced and circadian-aware nutrition strategies.',
    items: [
      { name: 'Follicular Phase (Day 1–14)', detail: 'Emphasize lighter proteins, sprouts, fermented foods, citrus. Support rising estrogen with cruciferous veg', icon: '🌱' },
      { name: 'Luteal Phase (Day 15–28)', detail: 'Complex carbs, dark chocolate (80%+), magnesium-rich foods, warming spices. Support progesterone with healthy fats', icon: '🌕' },
      { name: 'Intermittent Fasting Protocol', detail: 'For non-adrenal-fatigued patients: 14:10 window (finish eating by 7PM, break fast at 9AM). Not recommended with HPA axis dysfunction', icon: '⏰' },
      { name: 'Evening Meal Cutoff', detail: 'Stop eating 3 hours before bed — supports melatonin production, liver overnight detox, and growth hormone secretion', icon: '🌙' },
    ]
  },
};

const printPatientCarePlan = (text, patientName) => {
  const win = window.open('', '_blank');
  if (!win) return;
  win.document.write(`<!DOCTYPE html><html><head><title>Care Plan — ${patientName}</title><style>
    body{font-family:'Georgia',serif;background:#fff;color:#1a1a2e;max-width:680px;margin:40px auto;padding:0 24px;font-size:14px;line-height:1.7}
    h1{font-size:26px;color:#1a1a2e;border-bottom:2px solid #C9A96E;padding-bottom:12px;margin-bottom:8px}
    .subtitle{color:#888;font-size:13px;margin-bottom:32px}
    pre{font-family:'Georgia',serif;white-space:pre-wrap;font-size:14px;line-height:1.75;color:#2a2a3e}
    .footer{border-top:1px solid #ddd;margin-top:40px;padding-top:16px;color:#888;font-size:12px;text-align:center}
    @media print{body{margin:0}button{display:none!important}}
  </style></head><body>
    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:24px">
      <div><h1>Adair Clinic</h1><div class="subtitle">Kris Adair, FNP-BC &nbsp;·&nbsp; Hormone Health &nbsp;·&nbsp; Scottsdale, AZ</div></div>
      <div style="text-align:right;color:#888;font-size:12px">Printed: ${new Date().toLocaleDateString()}</div>
    </div>
    <pre>${text}</pre>
    <div class="footer">Adair Clinic &nbsp;·&nbsp; 602-567-7856 &nbsp;·&nbsp; www.adairclinic.com &nbsp;·&nbsp; This document is confidential</div>
    <script>window.onload=()=>window.print();</script>
  </body></html>`);
  win.document.close();
};

const ProviderView = ({ selectedPatient, setSelectedPatient }) => {
  const [provView, setProvView] = useState('queue');
  const [activeDetailTab, setActiveDetailTab] = useState('checklist');
  const [checklistItems, setChecklistItems] = useState({});
  const [selectedSupps, setSelectedSupps] = useState({});
  const [selectedLabs, setSelectedLabs] = useState({});
  const [selectedFollowup, setSelectedFollowup] = useState(null);
  const [rxForm, setRxForm] = useState({ estrogen: '', progesterone: '', testosterone: '', dhea: '', other: '', notes: '' });
  const [providerCarePlan, setProviderCarePlan] = useState('');
  const [patientCarePlan, setPatientCarePlan] = useState('');
  const [carePlanView, setCarePlanView] = useState('provider');
  const [selectedNutrition, setSelectedNutrition] = useState({});
  const [provMessages, setProvMessages] = useState(MOCK_MESSAGES);
  const [provNewMsg, setProvNewMsg] = useState('');
  const [activeNutritionSection, setActiveNutritionSection] = useState('foundations');
  const [showIntakeInfo, setShowIntakeInfo] = useState(false);
  const provMsgEndRef = useRef(null);

  const toggleChecklist = (item) => setChecklistItems(prev => ({ ...prev, [item]: !prev[item] }));
  const toggleSupp = (supp) => setSelectedSupps(prev => ({ ...prev, [supp]: !prev[supp] }));
  const toggleLab = (lab) => setSelectedLabs(prev => ({ ...prev, [lab]: !prev[lab] }));
  const toggleNutrition = (key) => setSelectedNutrition(prev => ({ ...prev, [key]: !prev[key] }));

  const activeSupps = Object.entries(selectedSupps).filter(([, v]) => v).map(([k]) => k);
  const activeLabs = Object.entries(selectedLabs).filter(([, v]) => v).map(([k]) => k);
  const activeNutritionItems = Object.entries(selectedNutrition).filter(([, v]) => v).map(([k]) => k);

  const handleProvSend = () => {
    if (!provNewMsg.trim()) return;
    setProvMessages(prev => [...prev, { id: prev.length + 1, from: 'provider', sender: 'Kris Adair, FNP-BC', text: provNewMsg.trim(), time: 'Just now', read: true }]);
    setProvNewMsg('');
    setTimeout(() => provMsgEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const generateCarePlans = () => {
    if (!selectedPatient) return;
    const rxLines = [
      rxForm.estrogen && `• Estrogen: ${rxForm.estrogen}`,
      rxForm.progesterone && `• Progesterone: ${rxForm.progesterone}`,
      rxForm.testosterone && `• Testosterone: ${rxForm.testosterone}`,
      rxForm.dhea && `• DHEA: ${rxForm.dhea}`,
      rxForm.other && `• Other: ${rxForm.other}`,
    ].filter(Boolean).join('\n');
    const suppLines = activeSupps.length ? activeSupps.map(s => `• ${s}`).join('\n') : '• None selected';
    const labLines = activeLabs.length ? activeLabs.map(l => `• ${l}`).join('\n') : '• None selected';
    const followupLine = selectedFollowup || 'Not specified';
    const nutritionLines = activeNutritionItems.length ? activeNutritionItems.map(k => `• ${k}`).join('\n') : '• Standard Adair Method Foundation Diet (see patient handout)';

    setProviderCarePlan(
`━━━ CLINICAL CARE PLAN — PROVIDER COPY ━━━
PATIENT: ${selectedPatient.name} (Age ${selectedPatient.age})
DATE: ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
PROVIDER: Kris Adair, FNP-BC
PRIMARY CONCERN: ${selectedPatient.primaryConcern}
IMBALANCE SCORE: ${selectedPatient.score}/100
AFFECTED SYSTEMS: ${selectedPatient.systems.map(s => ORGAN_INFO[s]?.name || s).join(', ')}

PRESCRIPTION HORMONES:
${rxLines || '• None prescribed'}

SUPPLEMENTS ORDERED:
${suppLines}

NUTRITION PROTOCOL ASSIGNED:
${nutritionLines}

LABS ORDERED:
${labLines}

FOLLOW-UP: ${followupLine}

CLINICAL NOTES:
${rxForm.notes || '(No notes entered)'}

CHECKLIST COMPLETED: ${Object.entries(checklistItems).filter(([,v]) => v).length}/11 items
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`
    );

    setPatientCarePlan(
`━━━ YOUR PERSONAL CARE PLAN ━━━
Prepared by: Kris Adair, FNP-BC · Adair Clinic
Date: ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
For: ${selectedPatient.name}

Hello ${selectedPatient.name.split(' ')[0]},

Thank you for choosing the Adair Clinic. Based on your comprehensive hormone evaluation, we have designed a personalized plan to restore your balance and vitality. Please read this carefully and bring it to your next appointment.

YOUR HORMONE MEDICATIONS:
${rxLines ? rxLines.replace(/^•/gm, '→') : '→ Your prescription details will be sent to your pharmacy within 24 hours.'}

WHAT TO EXPECT:
→ Weeks 1–2: Your body begins adjusting. Some mild breast tenderness or light spotting may occur — this is normal and temporary.
→ Weeks 3–4: Most patients notice improved sleep and reduced anxiety as progesterone takes effect.
→ Weeks 6–8: Energy returns, hot flashes reduce significantly, and libido begins improving.
→ Week 12: We will recheck your labs and fine-tune your doses based on how you feel and your levels.

YOUR SUPPLEMENTS:
${activeSupps.length ? activeSupps.map(s => `→ ${s}`).join('\n') : '→ Your supplement list will be provided at your next visit.'}

YOUR NUTRITION PLAN:
${activeNutritionItems.length ? activeNutritionItems.map(k => `→ ${k}`).join('\n') : '→ Follow the Adair Method Foundation Diet (see handout). Emphasize cruciferous vegetables, clean protein, and anti-inflammatory fats daily.'}

YOUR WEEKLY CHECK-IN:
→ Every Sunday, log into your patient portal and complete the 7-question Weekly Check-In.
→ This takes less than 2 minutes and is how we track your progress between appointments.
→ Your check-in responses are reviewed by your care team each Monday.

YOUR FOLLOW-UP APPOINTMENT:
→ We would like to see you in ${followupLine}. You will receive a reminder via text and email.

CONTACT US:
→ Non-urgent questions: Message us through your patient portal (response within 1 business day)
→ General questions: Call or text 602-567-7856
→ Urgent concerns: Do not hesitate to call or go to your nearest urgent care.

With care and commitment to your wellbeing,

Kris Adair, FNP-BC
Board-Certified Family Nurse Practitioner
Adair Clinic · Scottsdale, AZ · www.adairclinic.com
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`
    );
  };

  const inputStyle = { width: '100%', padding: '9px 12px', background: 'rgba(255,255,255,0.05)', border: `1px solid rgba(201,169,110,0.4)`, color: '#F9EDDC', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box', outline: 'none' };

  return (
    <div style={{ ...dark, minHeight: '100vh', position: 'relative', zIndex: 1 }}>
      <MeshBackground dark />
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '40px 20px', position: 'relative', zIndex: 2 }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h1 style={{ color: '#F9EDDC', fontSize: '36px', margin: 0 }}>Provider Dashboard</h1>
            <p style={{ color: 'rgba(249,237,232,0.45)', fontSize: '13px', marginTop: '4px' }}>Kris Adair, FNP-BC · Adair Clinic · <a href="https://www.adairclinic.com" target="_blank" rel="noopener noreferrer" style={{ color: 'rgba(201,169,110,0.5)', textDecoration: 'none' }}>www.adairclinic.com</a></p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            {['queue', 'detail'].map(v => (
              <button key={v} onClick={() => v === 'detail' && !selectedPatient ? null : setProvView(v)}
                style={{ padding: '10px 22px', background: provView === v ? gold : 'transparent', color: provView === v ? '#0F0F1A' : gold, border: `1px solid ${gold}`, borderRadius: '6px', cursor: v === 'detail' && !selectedPatient ? 'not-allowed' : 'pointer', fontWeight: '600', opacity: v === 'detail' && !selectedPatient ? 0.4 : 1 }}>
                {v === 'queue' ? 'Patient Queue' : `Patient Detail${selectedPatient ? ` — ${selectedPatient.name.split(' ')[0]}` : ''}`}
              </button>
            ))}
          </div>
        </div>

        {/* Queue View */}
        {provView === 'queue' && (
          <div style={{ animation: `staggerIn 0.3s ease-out` }}>
            {/* Population Brain */}
            <PopulationBrain patients={mockPatients} onSelectPatient={(p) => { setSelectedPatient(p); setProvView('detail'); setActiveDetailTab('checklist'); setChecklistItems({}); setSelectedSupps({}); setSelectedLabs({}); setSelectedFollowup(null); setRxForm({ estrogen: '', progesterone: '', testosterone: '', dhea: '', other: '', notes: '' }); setProviderCarePlan(''); setPatientCarePlan(''); }} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '32px' }}>
              {[{ label: 'Total Patients', val: mockPatients.length, color: gold }, { label: 'Active Protocols', val: mockPatients.filter(p => p.status === 'Under Care' || p.status === 'Protocol Started').length, color: '#4CAF82' }, { label: 'Awaiting Labs', val: mockPatients.filter(p => p.status === 'Awaiting Labs').length, color: '#FFD166' }, { label: 'Urgent Reviews', val: mockPatients.filter(p => p.urgent).length, color: '#E8956D' }].map((stat, i) => (
                <div key={i} style={{ ...card, padding: '18px 20px', borderColor: `${stat.color}44` }}>
                  <div style={{ color: 'rgba(249,237,232,0.5)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>{stat.label}</div>
                  <div style={{ color: stat.color, fontSize: '32px', fontWeight: '700' }}>{stat.val}</div>
                </div>
              ))}
            </div>
            <div style={{ ...card, padding: '0', borderColor: gold, overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'rgba(201,169,110,0.08)', borderBottom: `1px solid rgba(201,169,110,0.3)` }}>
                    {['Patient', 'Age', 'Score', 'Systems', 'Status', 'Action'].map(h => (
                      <th key={h} style={{ padding: '14px 16px', textAlign: 'left', color: gold, fontWeight: '600', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {mockPatients.map((patient) => (
                    <tr key={patient.id} style={{ borderBottom: `1px solid rgba(201,169,110,0.08)`, transition: 'background 0.15s' }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(201,169,110,0.04)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '14px 16px', color: '#F9EDDC', fontWeight: '600' }}>{patient.name}</td>
                      <td style={{ padding: '14px 16px', color: 'rgba(249,237,232,0.6)' }}>{patient.age}</td>
                      <td style={{ padding: '14px 16px' }}>
                        <span style={{ color: patient.score >= 75 ? '#E8956D' : patient.score >= 50 ? gold : '#4CAF82', fontWeight: '700' }}>{patient.score}</span>
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                          {patient.systems.map(s => <span key={s} style={{ background: 'rgba(201,169,110,0.1)', padding: '2px 7px', borderRadius: '10px', fontSize: '11px', color: gold }}>{ORGAN_INFO[s]?.name?.split('/')[0] || s}</span>)}
                        </div>
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <span style={{ background: patient.urgent ? 'rgba(232,149,109,0.15)' : 'rgba(76,175,130,0.15)', padding: '4px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: '600', color: patient.urgent ? '#E8956D' : '#4CAF82', border: `1px solid ${patient.urgent ? '#E8956D44' : '#4CAF8244'}` }}>
                          {patient.status}
                        </span>
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <button onClick={() => { setSelectedPatient(patient); setProvView('detail'); setActiveDetailTab('checklist'); setChecklistItems({}); setSelectedSupps({}); setSelectedLabs({}); setSelectedFollowup(null); setRxForm({ estrogen: '', progesterone: '', testosterone: '', dhea: '', other: '', notes: '' }); setProviderCarePlan(''); setPatientCarePlan(''); }}
                          style={{ padding: '7px 16px', background: gold, color: '#0F0F1A', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '700', fontSize: '12px' }}>
                          Review →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Detail View */}
        {provView === 'detail' && selectedPatient && (
          <div style={{ animation: `staggerIn 0.3s ease-out` }}>
            {/* Patient Header */}
            <div style={{ ...card, padding: '20px 24px', borderColor: gold, marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h2 style={{ color: '#F9EDDC', fontSize: '26px', margin: 0 }}>{selectedPatient.name}, {selectedPatient.age}</h2>
                <p style={{ color: 'rgba(249,237,232,0.55)', fontSize: '14px', margin: '4px 0 0' }}>{selectedPatient.primaryConcern} · Assessment score: <span style={{ color: gold, fontWeight: '700' }}>{selectedPatient.score}/100</span></p>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                {selectedPatient.systems.map(s => (
                  <span key={s} style={{ background: 'rgba(201,169,110,0.1)', border: '1px solid rgba(201,169,110,0.3)', padding: '4px 10px', borderRadius: '12px', fontSize: '12px', color: gold }}>{ORGAN_INFO[s]?.name?.split('/')[0] || s}</span>
                ))}
              </div>
            </div>

            {/* Detail Tab Nav */}
            <div style={{ display: 'flex', gap: '4px', marginBottom: '24px', background: 'rgba(255,255,255,0.02)', padding: '4px', borderRadius: '10px', border: '1px solid rgba(201,169,110,0.15)', overflowX: 'auto' }}>
              {[
                { key: 'checklist', label: 'Checklist' },
                { key: 'rx', label: 'Rx' },
                { key: 'supplements', label: 'Supplements', count: activeSupps.length, countColor: gold },
                { key: 'nutrition', label: '🥦 Nutrition', count: activeNutritionItems.length, countColor: '#98C9A3' },
                { key: 'labs', label: 'Labs', count: activeLabs.length, countColor: '#A0C4FF' },
                { key: 'followup', label: 'Follow-Up' },
                { key: 'messages', label: '💬 Messages' },
                { key: 'care-plan', label: 'Care Plans' },
              ].map(({ key, label, count, countColor }) => (
                <button key={key} onClick={() => setActiveDetailTab(key)} style={{ padding: '9px 16px', borderRadius: '7px', border: 'none', background: activeDetailTab === key ? gold : 'transparent', color: activeDetailTab === key ? '#0F0F1A' : 'rgba(249,237,232,0.55)', fontWeight: activeDetailTab === key ? '700' : '500', fontSize: '12px', cursor: 'pointer', transition: 'all 0.2s', whiteSpace: 'nowrap' }}>
                  {label}
                  {count > 0 && <span style={{ marginLeft: '5px', background: countColor, color: '#0F0F1A', borderRadius: '9px', padding: '1px 6px', fontSize: '10px', fontWeight: '700' }}>{count}</span>}
                </button>
              ))}
            </div>

            {/* Checklist Tab */}
            {activeDetailTab === 'checklist' && (
              <div style={{ ...card, padding: '24px', borderColor: gold }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h3 style={{ color: gold, fontSize: '16px', textTransform: 'uppercase', margin: 0 }}>Clinical Visit Checklist</h3>
                  <span style={{ color: 'rgba(249,237,232,0.5)', fontSize: '13px' }}>{Object.values(checklistItems).filter(Boolean).length}/11 complete</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  {['Reviewed initial hormone assessment', 'Ordered targeted lab panel', 'Discussed treatment options + risks', 'Reviewed contraindications and history', 'Initiated prescription protocol', 'Scheduled follow-up appointment', 'Reviewed lifestyle + nutrition factors', 'Assessed supplement interactions', 'Documented informed consent', 'Reviewed safety monitoring plan', 'Counseled on symptom timeline/expectations'].map((item, idx) => (
                    <label key={idx} onClick={() => toggleChecklist(item)} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '12px 14px', borderRadius: '8px', cursor: 'pointer', background: checklistItems[item] ? 'rgba(76,175,130,0.08)' : 'rgba(255,255,255,0.02)', border: `1px solid ${checklistItems[item] ? '#4CAF8244' : 'rgba(201,169,110,0.1)'}`, transition: 'all 0.15s' }}>
                      <div style={{ width: '18px', height: '18px', borderRadius: '4px', border: `2px solid ${checklistItems[item] ? '#4CAF82' : 'rgba(201,169,110,0.4)'}`, background: checklistItems[item] ? '#4CAF82' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '1px', transition: 'all 0.15s' }}>
                        {checklistItems[item] && <span style={{ color: '#0F0F1A', fontSize: '12px', fontWeight: '700' }}>✓</span>}
                      </div>
                      <span style={{ color: checklistItems[item] ? 'rgba(249,237,232,0.5)' : '#F9EDDC', fontSize: '13px', lineHeight: 1.4, textDecoration: checklistItems[item] ? 'line-through' : 'none' }}>{item}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Prescriptions Tab */}
            {activeDetailTab === 'rx' && (
              <div style={{ ...card, padding: '24px', borderColor: gold }}>
                <h3 style={{ color: gold, fontSize: '16px', textTransform: 'uppercase', marginBottom: '20px' }}>Prescription Hormones</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  {[{ key: 'estrogen', label: 'Estrogen', placeholder: 'e.g., Estradiol 0.1mg/day patch, change 2×/wk' }, { key: 'progesterone', label: 'Progesterone', placeholder: 'e.g., Micronized Progesterone 100mg oral, nightly' }, { key: 'testosterone', label: 'Testosterone', placeholder: 'e.g., Compounded cream 0.5mg, inner wrist daily' }, { key: 'dhea', label: 'DHEA', placeholder: 'e.g., 10mg oral, morning / None' }, { key: 'other', label: 'Other Compounded', placeholder: 'e.g., Pregnenolone 50mg, LDN 3mg, GHK-Cu 1mg' }].map(f => (
                    <div key={f.key} style={{ gridColumn: f.key === 'other' ? '1 / -1' : 'auto' }}>
                      <label style={{ display: 'block', color: 'rgba(249,237,232,0.6)', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '7px' }}>{f.label}</label>
                      <input type="text" placeholder={f.placeholder} value={rxForm[f.key]} onChange={(e) => setRxForm(prev => ({ ...prev, [f.key]: e.target.value }))} style={inputStyle} />
                    </div>
                  ))}
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ display: 'block', color: 'rgba(249,237,232,0.6)', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '7px' }}>Clinical Notes</label>
                    <textarea placeholder="Assessment findings, patient concerns, monitoring instructions, contraindication notes..." value={rxForm.notes} onChange={(e) => setRxForm(prev => ({ ...prev, notes: e.target.value }))}
                      style={{ ...inputStyle, minHeight: '100px', resize: 'vertical', fontFamily: 'inherit', lineHeight: 1.5 }} />
                  </div>
                </div>
              </div>
            )}

            {/* Supplements Tab */}
            {activeDetailTab === 'supplements' && (
              <div style={{ ...card, padding: '24px', borderColor: gold }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h3 style={{ color: gold, fontSize: '16px', textTransform: 'uppercase', margin: 0 }}>Supplement Protocol</h3>
                  <span style={{ color: 'rgba(249,237,232,0.5)', fontSize: '13px' }}>{activeSupps.length} selected</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '8px' }}>
                  {PROVIDER_SUPPS.map((supp) => (
                    <label key={supp} onClick={() => toggleSupp(supp)} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', borderRadius: '8px', cursor: 'pointer', background: selectedSupps[supp] ? 'rgba(201,169,110,0.1)' : 'rgba(255,255,255,0.02)', border: `1px solid ${selectedSupps[supp] ? gold : 'rgba(201,169,110,0.15)'}`, transition: 'all 0.15s' }}>
                      <div style={{ width: '16px', height: '16px', borderRadius: '4px', border: `2px solid ${selectedSupps[supp] ? gold : 'rgba(201,169,110,0.35)'}`, background: selectedSupps[supp] ? gold : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.15s' }}>
                        {selectedSupps[supp] && <span style={{ color: '#0F0F1A', fontSize: '10px', fontWeight: '700' }}>✓</span>}
                      </div>
                      <span style={{ color: selectedSupps[supp] ? gold : 'rgba(249,237,232,0.75)', fontSize: '13px', fontWeight: selectedSupps[supp] ? '600' : '400' }}>
                        {supp.includes('compounded') ? <><span style={{ color: '#A8D8B9', fontSize: '10px', marginRight: '4px' }}>Rx</span>{supp}</> : supp}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Labs Tab */}
            {activeDetailTab === 'labs' && (
              <div style={{ ...card, padding: '24px', borderColor: gold }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h3 style={{ color: gold, fontSize: '16px', textTransform: 'uppercase', margin: 0 }}>Lab Orders</h3>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <span style={{ color: 'rgba(249,237,220,0.5)', fontSize: '13px' }}>{activeLabs.length} ordered</span>
                    <button onClick={() => { const all = {}; PROVIDER_LABS.forEach(l => all[l] = true); setSelectedLabs(all); }} style={{ padding: '5px 12px', background: 'transparent', border: `1px solid ${gold}`, borderRadius: '5px', color: gold, fontSize: '12px', cursor: 'pointer', fontWeight: '600' }}>Select All</button>
                    <button onClick={() => setSelectedLabs({})} style={{ padding: '5px 12px', background: 'transparent', border: '1px solid rgba(201,169,110,0.3)', borderRadius: '5px', color: 'rgba(249,237,232,0.4)', fontSize: '12px', cursor: 'pointer' }}>Clear</button>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px' }}>
                  {PROVIDER_LABS.map((lab) => (
                    <label key={lab} onClick={() => toggleLab(lab)} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', borderRadius: '8px', cursor: 'pointer', background: selectedLabs[lab] ? 'rgba(160,196,255,0.08)' : 'rgba(255,255,255,0.02)', border: `1px solid ${selectedLabs[lab] ? '#A0C4FF66' : 'rgba(201,169,110,0.12)'}`, transition: 'all 0.15s' }}>
                      <div style={{ width: '16px', height: '16px', borderRadius: '4px', border: `2px solid ${selectedLabs[lab] ? '#A0C4FF' : 'rgba(201,169,110,0.35)'}`, background: selectedLabs[lab] ? '#A0C4FF' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.15s' }}>
                        {selectedLabs[lab] && <span style={{ color: '#0F0F1A', fontSize: '10px', fontWeight: '700' }}>✓</span>}
                      </div>
                      <span style={{ color: selectedLabs[lab] ? '#A0C4FF' : 'rgba(249,237,232,0.75)', fontSize: '13px', fontWeight: selectedLabs[lab] ? '600' : '400' }}>{lab}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Follow-up Tab */}
            {activeDetailTab === 'followup' && (
              <div style={{ ...card, padding: '24px', borderColor: gold }}>
                <h3 style={{ color: gold, fontSize: '16px', textTransform: 'uppercase', marginBottom: '20px' }}>Follow-up Schedule</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px' }}>
                  {['2 weeks', '4 weeks', '6 weeks', '8 weeks', '12 weeks', '4 months', '6 months', '9 months', '12 months', 'Quarterly', 'Semi-Annual', 'PRN'].map((period) => (
                    <button key={period} onClick={() => setSelectedFollowup(period === selectedFollowup ? null : period)}
                      style={{ padding: '14px 16px', background: selectedFollowup === period ? gold : 'rgba(255,255,255,0.03)', border: `2px solid ${selectedFollowup === period ? gold : 'rgba(201,169,110,0.25)'}`, color: selectedFollowup === period ? '#0F0F1A' : gold, borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: selectedFollowup === period ? '700' : '500', transition: 'all 0.15s', textAlign: 'center' }}>
                      {period}
                      {selectedFollowup === period && <div style={{ fontSize: '11px', marginTop: '2px', fontWeight: '400' }}>✓ Selected</div>}
                    </button>
                  ))}
                </div>
                {selectedFollowup && (
                  <div style={{ marginTop: '20px', padding: '14px', background: 'rgba(201,169,110,0.06)', borderRadius: '8px', border: `1px solid ${gold}44` }}>
                    <span style={{ color: gold, fontWeight: '600' }}>Follow-up set for: {selectedFollowup}</span>
                    <span style={{ color: 'rgba(249,237,232,0.5)', fontSize: '13px', marginLeft: '12px' }}>This will be included in the patient's care plan.</span>
                  </div>
                )}
              </div>
            )}

            {/* Care Plans Tab */}
            {/* ─── Nutrition Tab ─── */}
            {activeDetailTab === 'nutrition' && (
              <div>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
                  {Object.entries(ADAIR_NUTRITION).map(([key, section]) => (
                    <button key={key} onClick={() => setActiveNutritionSection(key)}
                      style={{ padding: '8px 16px', borderRadius: '20px', border: `1px solid ${activeNutritionSection === key ? '#98C9A3' : 'rgba(152,201,163,0.25)'}`, background: activeNutritionSection === key ? 'rgba(152,201,163,0.12)' : 'transparent', color: activeNutritionSection === key ? '#98C9A3' : 'rgba(249,237,232,0.45)', fontSize: '12px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.15s' }}>
                      {section.label.split(' ').slice(0, 3).join(' ')}
                    </button>
                  ))}
                </div>
                {Object.entries(ADAIR_NUTRITION).map(([key, section]) => activeNutritionSection !== key ? null : (
                  <div key={key} style={{ ...card, padding: '24px', borderColor: 'rgba(152,201,163,0.25)' }}>
                    <h3 style={{ color: '#98C9A3', fontSize: '16px', fontWeight: '700', marginBottom: '4px' }}>{section.label}</h3>
                    <p style={{ color: 'rgba(249,237,232,0.45)', fontSize: '13px', marginBottom: '20px' }}>{section.desc}</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {section.items.map((item) => {
                        const itemKey = `${key}:${item.name}`;
                        const checked = selectedNutrition[itemKey];
                        return (
                          <label key={item.name} onClick={() => toggleNutrition(itemKey)}
                            style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '14px 16px', borderRadius: '10px', cursor: 'pointer', background: checked ? 'rgba(152,201,163,0.08)' : 'rgba(255,255,255,0.02)', border: `1px solid ${checked ? '#98C9A388' : 'rgba(255,255,255,0.06)'}`, transition: 'all 0.15s' }}>
                            <div style={{ width: '18px', height: '18px', borderRadius: '4px', border: `2px solid ${checked ? '#98C9A3' : 'rgba(152,201,163,0.3)'}`, background: checked ? '#98C9A3' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '2px' }}>
                              {checked && <span style={{ color: '#0F0F1A', fontSize: '11px', fontWeight: '800' }}>✓</span>}
                            </div>
                            <div style={{ flex: 1 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                                <span style={{ fontSize: '16px' }}>{item.icon}</span>
                                <span style={{ color: checked ? '#98C9A3' : '#F9EDDC', fontWeight: '600', fontSize: '14px' }}>{item.name}</span>
                              </div>
                              <p style={{ color: 'rgba(249,237,232,0.5)', fontSize: '12px', lineHeight: 1.5, margin: 0 }}>{item.detail}</p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                    <div style={{ marginTop: '16px', padding: '10px 16px', background: 'rgba(152,201,163,0.06)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: 'rgba(249,237,232,0.45)', fontSize: '12px' }}>{activeNutritionItems.length} recommendations selected across all sections</span>
                      <button onClick={() => { const all = {}; Object.entries(ADAIR_NUTRITION).forEach(([k, s]) => s.items.forEach(i => { all[`${k}:${i.name}`] = true; })); setSelectedNutrition(all); }}
                        style={{ padding: '5px 12px', background: 'transparent', border: '1px solid rgba(152,201,163,0.4)', borderRadius: '5px', color: '#98C9A3', fontSize: '11px', cursor: 'pointer', fontWeight: '600' }}>
                        Assign Full Protocol
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ─── Provider Messages Tab ─── */}
            {activeDetailTab === 'messages' && selectedPatient && (
              <div style={{ ...card, borderColor: 'rgba(201,169,110,0.2)', borderRadius: '16px', overflow: 'hidden' }}>
                <div style={{ background: 'rgba(201,169,110,0.05)', padding: '14px 20px', borderBottom: '1px solid rgba(201,169,110,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'rgba(201,169,110,0.15)', border: `1px solid ${gold}55`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: gold, fontWeight: '700' }}>{selectedPatient.name[0]}</div>
                    <div>
                      <div style={{ color: '#F9EDDC', fontWeight: '700', fontSize: '14px' }}>{selectedPatient.name}</div>
                      <div style={{ color: 'rgba(249,237,232,0.4)', fontSize: '11px' }}>Age {selectedPatient.age} · {selectedPatient.primaryConcern}</div>
                    </div>
                  </div>
                  <span style={{ background: 'rgba(76,175,130,0.12)', border: '1px solid rgba(76,175,130,0.3)', borderRadius: '6px', padding: '4px 10px', color: '#4CAF82', fontSize: '11px', fontWeight: '600' }}>Secure Channel</span>
                </div>
                <div style={{ height: '320px', overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {provMessages.map(msg => (
                    <div key={msg.id} style={{ display: 'flex', flexDirection: msg.from === 'provider' ? 'row-reverse' : 'row', gap: '8px', alignItems: 'flex-end' }}>
                      <div style={{ maxWidth: '72%' }}>
                        <div style={{ background: msg.from === 'provider' ? gold : 'rgba(255,255,255,0.05)', borderRadius: msg.from === 'provider' ? '16px 16px 4px 16px' : '16px 16px 16px 4px', padding: '10px 14px', border: msg.from === 'provider' ? 'none' : '1px solid rgba(201,169,110,0.15)' }}>
                          <p style={{ color: msg.from === 'provider' ? '#0F0F1A' : '#F9EDDC', fontSize: '13px', margin: 0, lineHeight: 1.55 }}>{msg.text}</p>
                        </div>
                        <div style={{ color: 'rgba(249,237,232,0.3)', fontSize: '10px', marginTop: '3px', textAlign: msg.from === 'provider' ? 'right' : 'left' }}>{msg.time}</div>
                      </div>
                    </div>
                  ))}
                  <div ref={provMsgEndRef} />
                </div>
                <div style={{ borderTop: '1px solid rgba(201,169,110,0.1)', padding: '14px 18px', display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
                  <textarea value={provNewMsg} onChange={e => setProvNewMsg(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleProvSend(); } }}
                    placeholder={`Message ${selectedPatient.name.split(' ')[0]}… (Enter to send)`}
                    style={{ flex: 1, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(201,169,110,0.2)', borderRadius: '10px', padding: '10px 14px', color: '#F9EDDC', fontSize: '13px', resize: 'none', minHeight: '44px', maxHeight: '100px', outline: 'none', fontFamily: 'inherit', lineHeight: 1.5 }} />
                  <button onClick={handleProvSend} disabled={!provNewMsg.trim()}
                    style={{ padding: '10px 18px', background: provNewMsg.trim() ? gold : 'rgba(201,169,110,0.1)', color: provNewMsg.trim() ? '#0F0F1A' : 'rgba(201,169,110,0.25)', border: 'none', borderRadius: '10px', fontWeight: '700', fontSize: '13px', cursor: provNewMsg.trim() ? 'pointer' : 'not-allowed', transition: 'all 0.2s' }}>
                    Send ↑
                  </button>
                </div>
              </div>
            )}

            {/* ─── Care Plans Tab (updated with Print + Text) ─── */}
            {activeDetailTab === 'care-plan' && (
              <div>
                <button onClick={generateCarePlans} style={{ width: '100%', padding: '15px 24px', background: gold, color: '#0F0F1A', border: 'none', borderRadius: '8px', fontWeight: '700', fontSize: '15px', cursor: 'pointer', marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', animation: 'btnPulse 2s infinite' }}>
                  ✦ Generate Both Care Plans
                </button>
                {(providerCarePlan || patientCarePlan) && (
                  <>
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
                      <button onClick={() => setCarePlanView('provider')} style={{ flex: 1, padding: '10px', background: carePlanView === 'provider' ? gold : 'transparent', color: carePlanView === 'provider' ? '#0F0F1A' : gold, border: `1px solid ${gold}`, borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '13px', minWidth: '140px' }}>
                        📋 Provider Clinical Summary
                      </button>
                      <button onClick={() => setCarePlanView('patient')} style={{ flex: 1, padding: '10px', background: carePlanView === 'patient' ? '#7BBFAA' : 'transparent', color: carePlanView === 'patient' ? '#0F0F1A' : '#7BBFAA', border: `1px solid #7BBFAA`, borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '13px', minWidth: '140px' }}>
                        💌 Patient Copy
                      </button>
                    </div>
                    <div style={{ ...card, padding: '24px', borderColor: carePlanView === 'provider' ? gold : '#7BBFAA', background: carePlanView === 'patient' ? 'rgba(123,191,170,0.04)' : 'rgba(201,169,110,0.03)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
                        <div style={{ color: carePlanView === 'provider' ? gold : '#7BBFAA', fontWeight: '700', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                          {carePlanView === 'provider' ? '⚕ Provider Clinical Record' : '💌 Patient Copy — Ready to Deliver'}
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button onClick={() => navigator.clipboard?.writeText(carePlanView === 'provider' ? providerCarePlan : patientCarePlan)}
                            style={{ padding: '6px 14px', background: 'transparent', border: '1px solid rgba(249,237,232,0.15)', borderRadius: '6px', color: 'rgba(249,237,232,0.5)', fontSize: '12px', cursor: 'pointer', fontWeight: '600' }}>
                            📋 Copy Text
                          </button>
                          {carePlanView === 'patient' && (
                            <>
                              <button onClick={() => printPatientCarePlan(patientCarePlan, selectedPatient.name)}
                                style={{ padding: '6px 14px', background: 'rgba(123,191,170,0.12)', border: '1px solid rgba(123,191,170,0.4)', borderRadius: '6px', color: '#7BBFAA', fontSize: '12px', cursor: 'pointer', fontWeight: '700' }}>
                                🖨 Print
                              </button>
                              <button onClick={() => { navigator.clipboard?.writeText(`Hi ${selectedPatient.name.split(' ')[0]}, here is your personalized care plan from Adair Clinic:\n\n${patientCarePlan}\n\nQuestions? Reply to this message or call 602-567-7856.`); alert('Care plan formatted for text/SMS and copied to clipboard!'); }}
                                style={{ padding: '6px 14px', background: 'rgba(160,196,255,0.12)', border: '1px solid rgba(160,196,255,0.4)', borderRadius: '6px', color: '#A0C4FF', fontSize: '12px', cursor: 'pointer', fontWeight: '700' }}>
                                📱 Copy for Text/SMS
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                      <pre style={{ color: 'rgba(249,237,232,0.75)', fontSize: '12px', whiteSpace: 'pre-wrap', fontFamily: '"Courier New", monospace', margin: 0, lineHeight: 1.65 }}>
                        {carePlanView === 'provider' ? providerCarePlan : patientCarePlan}
                      </pre>
                    </div>
                  </>
                )}
                {!providerCarePlan && (
                  <div style={{ ...card, padding: '40px', textAlign: 'center', borderColor: 'rgba(201,169,110,0.15)' }}>
                    <div style={{ fontSize: '40px', marginBottom: '12px', opacity: 0.4 }}>📋</div>
                    <p style={{ color: 'rgba(249,237,232,0.4)', fontSize: '15px' }}>Complete Prescriptions, Supplements, Nutrition, Labs, and Follow-up, then generate both care plans here.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Patient Intake Info Banner */}
        <div style={{ marginTop: '32px', ...card, padding: '20px 24px', borderColor: 'rgba(160,196,255,0.2)', background: 'rgba(160,196,255,0.03)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => setShowIntakeInfo(p => !p)}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '18px' }}>ℹ️</span>
              <span style={{ color: '#A0C4FF', fontWeight: '700', fontSize: '14px' }}>How Do Patients Enter the Queue?</span>
            </div>
            <span style={{ color: '#A0C4FF', fontSize: '18px' }}>{showIntakeInfo ? '▲' : '▼'}</span>
          </div>
          {showIntakeInfo && (
            <div style={{ marginTop: '16px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
              {[
                { step: '1', title: 'Patient Completes Screener', desc: 'From the landing page, patients click "Begin Your Assessment" and complete the hormone screener (12 questions, ~3 min).' },
                { step: '2', title: 'Account Creation', desc: 'After screener results, patients create a portal account with name, email, date of birth, and primary concern.' },
                { step: '3', title: 'Full Questionnaire (Optional)', desc: 'Patients may complete the 34-question full assessment for a deeper evaluation before their first appointment.' },
                { step: '4', title: 'Appears in Provider Queue', desc: 'Completed submissions auto-populate the patient queue here with name, age, score, affected systems, and urgency flag.' },
              ].map(({ step, title, desc }) => (
                <div key={step} style={{ background: 'rgba(160,196,255,0.04)', border: '1px solid rgba(160,196,255,0.12)', borderRadius: '10px', padding: '14px' }}>
                  <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#A0C4FF', color: '#0F0F1A', fontSize: '12px', fontWeight: '800', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '8px' }}>{step}</div>
                  <div style={{ color: '#A0C4FF', fontWeight: '700', fontSize: '13px', marginBottom: '4px' }}>{title}</div>
                  <p style={{ color: 'rgba(249,237,232,0.45)', fontSize: '12px', lineHeight: 1.5, margin: 0 }}>{desc}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const LandingPage = ({ onNavigate }) => {
  return (
    <div style={{ ...dark, minHeight: '100vh', position: 'relative' }}>
      <MeshBackground dark />
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '80px 20px', textAlign: 'center', position: 'relative', zIndex: 1 }}>
        <h1 style={{
          fontSize: '64px',
          color: '#F9EDDC',
          marginBottom: '16px',
          fontFamily: 'Georgia, serif',
          background: `linear-gradient(90deg, rgba(201,169,110,1) 0%, ${gold} 50%, rgba(201,169,110,0.7) 100%)`,
          backgroundSize: '200% center',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          animation: `shimmerText 3s ease-in-out infinite`
        }}>
          The Adair Method
        </h1>
        <p style={{
          fontSize: '24px',
          color: 'rgba(249,237,232,0.8)',
          marginBottom: '60px',
          fontFamily: 'Georgia, serif'
        }}>
          The First Precision Hormone Health System Designed for the Female Body
        </p>

        <HormoneNetwork />

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px', marginBottom: '60px' }}>
          {[
            {
              title: 'Precision Diagnostics',
              description: 'Advanced hormone analysis with 12+ specialized tests tailored to female physiology'
            },
            {
              title: 'Bioidentical HRT',
              description: 'Plant-derived hormones matched to your individual needs and physiology'
            },
            {
              title: 'Whole-System Approach',
              description: 'Address root causes across brain, thyroid, adrenal, liver, and reproductive systems'
            }
          ].map((pillar, idx) => (
            <div
              key={idx}
              className="tilt-card"
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
                const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
                e.currentTarget.style.transform = `perspective(800px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg) scale(1.02)`;
              }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = ''; }}
              style={{
                ...card,
                padding: '40px 24px',
                borderColor: gold,
                animation: `staggerIn 0.6s ease-out ${idx * 0.15}s both`
              }}
            >
              <Heart size={40} color={gold} style={{ marginBottom: '16px', margin: '0 auto 16px' }} />
              <h3 style={{ color: gold, fontSize: '20px', marginBottom: '12px', fontFamily: 'Georgia, serif' }}>
                {pillar.title}
              </h3>
              <p style={{ color: 'rgba(249,237,232,0.7)', fontSize: '16px', lineHeight: '1.6' }}>
                {pillar.description}
              </p>
            </div>
          ))}
        </div>

        <button
          onClick={() => onNavigate('screener')}
          style={{
            padding: '18px 48px',
            background: gold,
            color: '#0F0F1A',
            border: 'none',
            borderRadius: '8px',
            fontSize: '18px',
            fontWeight: '600',
            cursor: 'pointer',
            animation: `btnPulse 2s infinite`,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '12px'
          }}
        >
          Begin Free Assessment <ArrowRight size={24} />
        </button>
      </div>
    </div>
  );
};

const Header = ({ onNavigate, currentView }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      background: 'rgba(15,15,26,0.95)',
      backdropFilter: 'blur(8px)',
      borderBottom: `1px solid ${gold}`,
      padding: '16px 40px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      zIndex: 999
    }}>
      <h2 style={{
        color: '#F9EDDC',
        fontFamily: 'Georgia, serif',
        fontSize: '20px',
        margin: 0,
        cursor: 'pointer',
        background: `linear-gradient(90deg, rgba(201,169,110,1), ${gold})`,
        backgroundSize: '200% center',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        animation: `shimmerText 3s ease-in-out infinite`
      }} onClick={() => onNavigate('landing')}>
        The Adair Method
      </h2>

      <div style={{ display: 'flex', gap: '32px', alignItems: 'center' }}>
        <button onClick={() => onNavigate('landing')} style={{ background: 'none', border: 'none', color: currentView === 'landing' ? gold : 'rgba(249,237,232,0.7)', cursor: 'pointer', fontWeight: '600' }}>Home</button>
        <button onClick={() => onNavigate('screener')} style={{ background: 'none', border: 'none', color: currentView === 'screener' ? gold : 'rgba(249,237,232,0.7)', cursor: 'pointer', fontWeight: '600' }}>Assessment</button>
        <button onClick={() => onNavigate('portal')} style={{ background: 'none', border: 'none', color: currentView === 'portal' ? gold : 'rgba(249,237,232,0.7)', cursor: 'pointer', fontWeight: '600' }}>My Portal</button>
        <button onClick={() => onNavigate('provider')} style={{ background: 'none', border: 'none', color: currentView === 'provider' ? gold : 'rgba(249,237,232,0.7)', cursor: 'pointer', fontWeight: '600' }}>Provider</button>
      </div>

      <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'rgba(249,237,232,0.7)' }}>
            <Phone size={16} color={gold} />
            <span style={{ fontSize: '13px' }}>602-567-7856</span>
          </div>
          <a href="https://www.adairclinic.com" target="_blank" rel="noopener noreferrer" style={{ color: 'rgba(201,169,110,0.6)', fontSize: '11px', textDecoration: 'none', letterSpacing: '0.3px' }}>www.adairclinic.com</a>
        </div>
        <button onClick={() => onNavigate('screener')} style={{
          padding: '10px 24px',
          background: gold,
          color: '#0F0F1A',
          border: 'none',
          borderRadius: '6px',
          fontWeight: '600',
          cursor: 'pointer',
          animation: `btnPulse 2s infinite`
        }}>
          Book Now
        </button>
      </div>
    </nav>
  );
};

export default function AdairMethodApp() {
  useAnimationCSS();
  const [view, setView] = useState('landing');
  const [screenerStarted, setScreenerStarted] = useState(false);
  const [screenerResponses, setScreenerResponses] = useState({});
  const [fullResponses, setFullResponses] = useState({});
  const [currentSection, setCurrentSection] = useState(0);
  const [currentCategory, setCurrentCategory] = useState(0);
  const [patientName, setPatientName] = useState('');
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [accountForm, setAccountForm] = useState({ name: '', email: '' });
  const [activePortalTab, setActivePortalTab] = useState('dashboard');
  const [selectedPatient, setSelectedPatient] = useState(null);

  const scores = useMemo(() => {
    if (Object.keys(fullResponses).length > 0) {
      return calculateScores(fullResponses);
    } else if (Object.keys(screenerResponses).length > 0) {
      return calculateScores(screenerResponses);
    }
    return { systemScores: {}, affectedSystems: [], totalSymptoms: 0, imbalanceScore: 0 };
  }, [screenerResponses, fullResponses]);

  const handleScreenerAnswer = useCallback((section, questionIdx, severity) => {
    setScreenerResponses(prev => ({
      ...prev,
      [`screener-${section}-${questionIdx}`]: severity
    }));
  }, []);

  const handleFullAnswer = useCallback((category, questionIdx, severity) => {
    setFullResponses(prev => ({
      ...prev,
      [`full-${category}-${questionIdx}`]: severity
    }));
  }, []);

  const handleScreenerNext = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (currentSection < 3) {
      setCurrentSection(currentSection + 1);
    } else {
      setView('screener-results');
    }
  }, [currentSection]);

  const handleScreenerPrev = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (currentSection > 0) {
      setCurrentSection(currentSection - 1);
    }
  }, [currentSection]);

  const handleFullNext = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (currentCategory < 5) {
      setCurrentCategory(currentCategory + 1);
    } else {
      setView('visualization');
    }
  }, [currentCategory]);

  const handleFullPrev = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (currentCategory > 0) {
      setCurrentCategory(currentCategory - 1);
    }
  }, [currentCategory]);

  const handleContinueFromResults = useCallback(() => {
    if (accountForm.name && accountForm.email) {
      setPatientName(accountForm.name);
      setShowAccountModal(false);
      setAccountForm({ name: '', email: '' });
      setCurrentCategory(0);
      setView('questionnaire');
    }
  }, [accountForm]);

  const navigateTo = useCallback((newView) => {
    setView(newView);
    if (newView === 'screener') {
      setCurrentSection(0);
      setScreenerResponses({});
    } else if (newView === 'questionnaire') {
      setCurrentCategory(0);
    } else if (newView === 'portal') {
      setActivePortalTab('dashboard');
    }
  }, []);

  return (
    <div style={{ width: '100%', margin: 0, padding: 0 }}>
      <Header onNavigate={navigateTo} currentView={view} />
      <div style={{ paddingTop: '70px' }}>
        {view === 'landing' && <LandingPage onNavigate={navigateTo} />}
        {view === 'screener' && !screenerStarted && (
    <div style={{ ...dark, minHeight: '100vh', padding: '80px 20px', position: 'relative' }}>
      <MeshBackground dark />
      <div style={{ maxWidth: '560px', margin: '0 auto', position: 'relative', zIndex: 1, textAlign: 'center' }}>
        <div style={{ display: 'inline-block', padding: '6px 16px', background: 'rgba(201,169,110,0.12)', border: `1px solid ${gold}`, borderRadius: '20px', marginBottom: '24px' }}>
          <span style={{ color: gold, fontSize: '13px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '2px' }}>Free Hormone Screener</span>
        </div>
        <h1 style={{ color: '#F9EDDC', fontSize: '42px', fontFamily: 'Georgia, serif', marginBottom: '20px', lineHeight: 1.2 }}>
          Your 3-Minute Hormone Health Snapshot
        </h1>
        <p style={{ color: 'rgba(249,237,232,0.75)', fontSize: '17px', lineHeight: 1.7, marginBottom: '32px' }}>
          This 12-question screener evaluates four areas of your health — Energy & Mind, Body & Cycles, Vitality & Desire, and Family History — to identify patterns consistent with hormone imbalance. There are no right or wrong answers. Answer based on how you have been feeling over the past 3–6 months.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '40px', textAlign: 'left' }}>
          {[
            { icon: '⏱', label: '3 minutes', desc: 'to complete' },
            { icon: '🔒', label: 'Private', desc: 'your data is protected' },
            { icon: '📊', label: '12 questions', desc: 'across 4 sections' },
            { icon: '✓', label: 'Free', desc: 'no account required' },
          ].map((item, i) => (
            <div key={i} style={{ background: 'rgba(201,169,110,0.06)', border: '1px solid rgba(201,169,110,0.2)', borderRadius: '10px', padding: '16px', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <span style={{ fontSize: '22px' }}>{item.icon}</span>
              <div>
                <div style={{ color: gold, fontWeight: '700', fontSize: '15px' }}>{item.label}</div>
                <div style={{ color: 'rgba(249,237,232,0.5)', fontSize: '13px' }}>{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
        <button onClick={() => setScreenerStarted(true)} style={{ padding: '16px 48px', background: gold, color: '#0F0F1A', border: 'none', borderRadius: '8px', fontSize: '18px', fontWeight: '700', cursor: 'pointer', animation: 'btnPulse 2s infinite' }}>
          Begin Screener →
        </button>
        <p style={{ color: 'rgba(249,237,232,0.35)', fontSize: '13px', marginTop: '16px' }}>
          Results are for informational purposes only and do not constitute medical advice.
        </p>
      </div>
    </div>
  )}
  {view === 'screener' && screenerStarted && (
          <ScreenerQuestionnaireView
            currentSection={currentSection}
            onNext={handleScreenerNext}
            onPrev={handleScreenerPrev}
            onAnswer={handleScreenerAnswer}
            responses={screenerResponses}
          />
        )}
        {view === 'screener-results' && (
          <ScreenerResultsView
            scores={scores}
            onContinue={() => setShowAccountModal(true)}
            onSubmitAccount={handleContinueFromResults}
            showModal={showAccountModal}
            onModalChange={setAccountForm}
            accountForm={accountForm}
          />
        )}
        {view === 'questionnaire' && (
          <FullQuestionnaireView
            currentCategory={currentCategory}
            onNext={handleFullNext}
            onPrev={handleFullPrev}
            onAnswer={handleFullAnswer}
            patientName={patientName}
            responses={fullResponses}
          />
        )}
        {view === 'visualization' && (
          <VisualizationView scores={scores} onNavigate={navigateTo} />
        )}
        {view === 'results' && (
          <ResultsView scores={scores} onNavigate={navigateTo} />
        )}
        {view === 'portal' && (
          <PortalView activeTab={activePortalTab} onTabChange={setActivePortalTab} onNavigate={navigateTo} />
        )}
        {view === 'booking' && <BookingView onNavigate={navigateTo} />}
        {view === 'provider' && (
          <ProviderView selectedPatient={selectedPatient} setSelectedPatient={setSelectedPatient} />
        )}
      </div>
    </div>
  );
}
