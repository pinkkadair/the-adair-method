export const ORGAN_INFO = {
  brain: {
    name: 'Brain / Hypothalamus',
    hormones: 'GnRH, Dopamine, Serotonin, Melatonin',
    what: 'Your hypothalamus is the master conductor of your endocrine system. It releases GnRH in precise pulses to signal the pituitary, which orchestrates your ovaries, thyroid, and adrenal glands. When estrogen drops, hypothalamic function is disrupted — explaining why hormone imbalance affects mood, memory, sleep, and cognition simultaneously.',
    meaning:
      'Neurotransmitters like serotonin and dopamine are estrogen-dependent, which is why you may feel depressed, anxious, or "not like yourself."',
  },
  pituitary: {
    name: 'Pituitary Gland',
    hormones: 'FSH, LH, ACTH, TSH, Prolactin, GH',
    what: 'The pituitary is the “master gland”: it translates hypothalamic signals into hormones that drive the thyroid (TSH), adrenals (ACTH), and ovaries (FSH/LH). Stress, inflammation, or estrogen shifts can change how strongly it pulses these hormones.',
    meaning:
      'When upstream signaling is off, downstream systems (cycle, metabolism, stress response) often move together — which is why symptoms can cluster across several organs.',
  },
  pancreas: {
    name: 'Pancreas (Endocrine)',
    hormones: 'Insulin, Glucagon, Somatostatin',
    what: 'Your pancreas regulates blood glucose through insulin and glucagon. It works in constant dialogue with cortisol, thyroid hormone, and sex hormones — insulin resistance often rises when stress or inflammation are high.',
    meaning:
      'Metabolic symptoms (crashes, cravings, weight pattern changes) can reflect pancreas–liver–adrenal crosstalk, not only diet.',
  },
  thyroid: {
    name: 'Thyroid',
    hormones: 'T3 (triiodothyronine), T4 (thyroxine), TSH, Reverse T3',
    what: 'Your thyroid regulates the metabolic rate of every cell in your body. Estrogen and progesterone directly influence thyroid hormone binding — when sex hormones shift, thyroid function often follows. Thyroid disease is 7x more common in women than men.',
    meaning:
      'Many women experience thyroid-like symptoms during perimenopause even with "normal" TSH levels. True thyroid evaluation requires Free T3, Free T4, and Reverse T3.',
  },
  adrenal: {
    name: 'Adrenal Glands',
    hormones: 'Cortisol, DHEA, Epinephrine, Aldosterone',
    what: 'Your adrenal glands produce cortisol (stress hormone), DHEA (a sex hormone precursor), and epinephrine. In chronic stress, cortisol remains elevated — this suppresses progesterone production because cortisol and progesterone compete for the same receptor sites.',
    meaning:
      'This cascade creates: anxiety, insomnia, mid-section weight gain, and blood sugar instability. DHEA production naturally declines after age 35.',
  },
  heart: {
    name: 'Heart',
    hormones: 'Estrogen (cardioprotective), Progesterone, Testosterone',
    what: 'Estrogen is profoundly cardioprotective. It maintains arterial flexibility, regulates cholesterol, reduces vascular inflammation, and supports healthy blood pressure. When estrogen declines in perimenopause and menopause, cardiovascular risk increases significantly.',
    meaning:
      "Hot flashes are vascular events — the hypothalamus, misreading body temperature without estrogen's stabilizing influence, triggers vasodilation. Women's heart disease risk surges after menopause.",
  },
  liver: {
    name: 'Liver',
    hormones: 'Phase I & II Detox Pathways, SHBG, Glucuronidation',
    what: 'Your liver is your hormone recycling center. It processes estrogen through two detox pathways: Phase I converts estrogens into metabolites, and Phase II packages them for elimination. When liver detox is impaired, estrogen recirculates in its more potent or carcinogenic forms.',
    meaning:
      'The liver also produces SHBG (sex hormone binding globulin), which controls how much free testosterone and estrogen reach your cells. Impairment contributes to estrogen dominance.',
  },
  gut: {
    name: 'Gut Microbiome',
    hormones: 'Estrobolome, Beta-glucuronidase, Short-chain fatty acids',
    what: 'Your gut contains the estrobolome — specialized bacteria that directly regulate estrogen metabolism. They produce beta-glucuronidase, an enzyme that deconjugates estrogen in the gut.',
    meaning:
      'When gut dysbiosis occurs, excessive beta-glucuronidase increases estrogen reabsorption, contributing to estrogen dominance. 90% of serotonin is made in your gut — gut health is brain health.',
  },
  ovaries: {
    name: 'Ovaries',
    hormones: 'Estradiol (E2), Estrone (E1), Estriol (E3), Progesterone, Testosterone, Inhibin',
    what: 'Your ovaries are your primary sex hormone factories. Each month, follicles develop and produce estradiol to trigger ovulation. After ovulation, the corpus luteum produces progesterone for the luteal phase.',
    meaning:
      'As perimenopause approaches, follicle quality declines — ovulation becomes irregular and progesterone drops first. The ratio between estrogen and progesterone matters as much as absolute levels.',
  },
  uterus: {
    name: 'Uterus / Endometrium',
    hormones: "Estrogen-receptive tissue, Progesterone (balances estrogen's proliferative effect)",
    what: 'The endometrium is the most estrogen-sensitive tissue in your body. Estrogen causes endometrial lining thickening; progesterone then stabilizes and prepares it for either implantation or shedding.',
    meaning:
      'When progesterone is insufficient relative to estrogen, the endometrium can proliferate excessively — causing heavy periods, spotting, pain, fibroids, and endometrial hyperplasia.',
  },
  bones: {
    name: 'Bones / Joints',
    hormones: 'Estrogen (osteoblast-stimulating), Testosterone (bone matrix), Vitamin D, Magnesium',
    what: 'Estrogen regulates osteoblasts (cells that build bone) and suppresses osteoclasts (cells that break bone down). When estrogen declines, bone turnover accelerates. Women can lose 20% of bone density in the 5–7 years following menopause.',
    meaning:
      'Joint pain often begins years before menopause because estrogen is powerfully anti-inflammatory. Protecting bones starts with protecting hormones.',
  },
  skin: {
    name: 'Skin',
    hormones: 'Estrogen (collagen synthesis), Progesterone, Testosterone (sebum)',
    what: "Estrogen drives collagen production — responsible for skin's firmness, elasticity, and hydration. Progesterone reduces sebum production and has anti-inflammatory effects. Testosterone affects oil gland activity.",
    meaning:
      'When estrogen declines, collagen drops by up to 30% in the first 5 years of menopause. Acne, dryness, rosacea, and thinning skin are all hormone signals.',
  },
} as const;

export type OrganKey = keyof typeof ORGAN_INFO;

export const ORGAN_SYMPTOMS: Record<
  OrganKey,
  { color: string; symptoms: string[]; description: string }
> = {
  brain: {
    color: '#D4A5C9',
    symptoms: ['Brain fog', 'Memory lapses', 'Mood swings', 'Anxiety', 'Poor sleep architecture', 'Migraine headaches'],
    description:
      'The hypothalamus-pituitary axis coordinates all hormonal signaling. When disrupted, cognitive and emotional symptoms emerge first.',
  },
  pituitary: {
    color: '#E8B8E8',
    symptoms: ['Cycle changes', 'Fatigue', 'Low libido', 'Cold intolerance', 'Galactorrhea', 'Cortisol swings'],
    description:
      'Pituitary hormones set the tempo for thyroid, adrenal, and ovarian output — small changes in signaling can affect multiple systems.',
  },
  pancreas: {
    color: '#E8D060',
    symptoms: ['Sugar crashes', 'Strong carb cravings', 'Shakiness', 'Weight gain around midsection', 'Hunger after meals', 'Prediabetes concerns'],
    description:
      'Endocrine pancreas function intertwines with stress hormones and liver metabolism — not only food intake.',
  },
  thyroid: {
    color: '#A8D8B9',
    symptoms: ['Fatigue', 'Weight gain', 'Cold intolerance', 'Hair thinning', 'Constipation', 'Low metabolism'],
    description:
      'The thyroid controls metabolic rate for every cell. Perimenopause dysregulates thyroid binding, mimicking hypothyroidism even with normal TSH.',
  },
  heart: {
    color: '#E87070',
    symptoms: ['Palpitations', 'Hot flashes', 'Cardiovascular risk', 'Poor circulation', 'Blood pressure changes'],
    description:
      'Estrogen protects arterial flexibility and cholesterol balance. Loss of estrogen accelerates atherosclerosis and vascular events.',
  },
  adrenal: {
    color: '#F4B942',
    symptoms: ['Chronic fatigue', 'Insomnia', 'Blood sugar crashes', 'Anxiety', 'Mid-section weight gain', 'Low DHEA'],
    description:
      'Chronic stress keeps cortisol elevated, which competes with progesterone and suppresses thyroid and sex hormone production.',
  },
  liver: {
    color: '#C87941',
    symptoms: ['Estrogen dominance', 'PMS', 'High cholesterol', 'Skin breakouts', 'Chemical sensitivities', 'Sluggish digestion'],
    description:
      'The liver detoxifies and recycles hormones. Impaired phase I/II detox allows potent or carcinogenic estrogen metabolites to recirculate.',
  },
  gut: {
    color: '#E8A87C',
    symptoms: ['Bloating', 'IBS', 'Food sensitivities', 'Estrogen reabsorption', 'Mood disruption', 'Nutrient malabsorption'],
    description:
      'The estrobolome — gut bacteria that regulate estrogen — determine how much hormone gets reabsorbed vs. eliminated.',
  },
  ovaries: {
    color: '#F4A7B9',
    symptoms: ['Irregular cycles', 'Low libido', 'Hot flashes', 'Infertility', 'PMS', 'Perimenopause symptoms'],
    description:
      'The ovaries produce the majority of estradiol and progesterone. Follicle quality and quantity decline with age, disrupting the entire hormonal cascade.',
  },
  uterus: {
    color: '#E8789A',
    symptoms: ['Heavy periods', 'Spotting', 'Cramping', 'Fibroids', 'Endometriosis', 'Painful intercourse'],
    description:
      'The endometrium is highly estrogen-sensitive. Without adequate progesterone balance, proliferative growth leads to pain, bleeding, and structural changes.',
  },
  bones: {
    color: '#B8D4E8',
    symptoms: ['Joint pain', 'Morning stiffness', 'Fracture risk', 'Loss of height', 'Decreased bone density', 'Inflammation'],
    description:
      'Estrogen stimulates osteoblasts (bone builders). Declining estrogen shifts the balance toward bone resorption, accelerating osteoporosis risk.',
  },
  skin: {
    color: '#F0C4A0',
    symptoms: ['Collagen loss', 'Dryness', 'Acne', 'Rosacea', 'Thinning skin', 'Slow wound healing'],
    description:
      'Estrogen drives collagen synthesis. Declining levels cause rapid collagen loss — up to 30% in the first 5 years of menopause.',
  },
};
