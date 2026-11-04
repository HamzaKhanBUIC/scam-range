export function controlLabel(control: number) {
  if (control >= 85) return 'You kept control'
  if (control >= 60) return 'You have the upper hand'
  if (control > 40) return 'Tense: nobody leads'
  if (control > 15) return 'The scammer is winning'
  return 'The scammer has control'
}
