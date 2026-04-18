export const SCREENER_SECTIONS = [
  {
    id: 'energy',
    title: 'Energy & Mind',
    questions: [
      { text: 'Do you feel persistently exhausted, even after a full night of sleep?', systems: ['brain', 'pituitary', 'thyroid', 'adrenal', 'pancreas'] },
      { text: 'Have you experienced brain fog, memory lapses, or difficulty thinking clearly?', systems: ['brain', 'pituitary', 'thyroid'] },
      { text: 'Do you struggle with mood changes, anxiety, or feeling unlike yourself?', systems: ['brain', 'pituitary', 'adrenal', 'ovaries'] },
    ],
  },
  {
    id: 'cycles',
    title: 'Body & Cycles',
    questions: [
      { text: 'Have your menstrual cycles become irregular, heavier, lighter, or more painful?', systems: ['ovaries', 'uterus'] },
      { text: 'Do you experience hot flashes, night sweats, or sudden temperature changes?', systems: ['ovaries', 'adrenal', 'brain', 'pituitary'] },
      {
        text: 'Are you noticing changes in hair thickness, skin clarity, or weight despite no lifestyle changes?',
        systems: ['thyroid', 'ovaries', 'skin'],
      },
    ],
  },
  {
    id: 'vitality',
    title: 'Vitality & Desire',
    questions: [
      { text: 'Has your sexual desire decreased or disappeared?', systems: ['ovaries', 'brain', 'pituitary', 'adrenal'] },
      { text: 'Do you experience unexplained joint pain, stiffness, or inflammation?', systems: ['bones', 'liver'] },
      { text: 'Do you feel bloated, have digestive discomfort, or notice worsening gut symptoms?', systems: ['gut', 'liver', 'pancreas'] },
    ],
  },
  {
    id: 'history',
    title: 'Family & History',
    questions: [
      {
        text: 'Does your mother, sister, or grandmother have a history of PCOS, endometriosis, fibroids, or early menopause?',
        systems: ['ovaries', 'uterus'],
        yesno: true,
      },
      {
        text: 'Does your family have a history of thyroid disease, adrenal disorders, or autoimmune conditions?',
        systems: ['thyroid', 'adrenal'],
        yesno: true,
      },
      { text: 'Have you been experiencing these symptoms for 6 months or longer?', systems: ['brain', 'pituitary', 'ovaries', 'thyroid'], yesno: true },
    ],
  },
] as const;
