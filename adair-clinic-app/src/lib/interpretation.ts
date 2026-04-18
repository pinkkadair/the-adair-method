export function getScoreInterpretation(score: number): {
  label: string;
  color: string;
  desc: string;
} {
  if (score <= 20)
    return { label: 'Minimal', color: '#4CAF82', desc: 'Your hormone systems appear relatively balanced.' };
  if (score <= 40)
    return { label: 'Mild Imbalance', color: '#7BBFAA', desc: 'Some hormonal disruption is present.' };
  if (score <= 60)
    return { label: 'Moderate Imbalance', color: '#C9A96E', desc: 'Multiple systems are showing stress.' };
  if (score <= 80)
    return { label: 'Significant Imbalance', color: '#E8956D', desc: 'Your hormones need attention.' };
  return {
    label: 'Severe Imbalance',
    color: '#E05252',
    desc: 'Comprehensive hormone support is strongly recommended.',
  };
}
