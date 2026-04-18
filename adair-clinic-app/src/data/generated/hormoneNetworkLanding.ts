export const gold = '#C9A96E';

export const HORMONE_NETWORK = [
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

export const SYSTEM_NODES = {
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
