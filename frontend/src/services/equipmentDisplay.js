export const equipmentSlots = ['Weapon', 'Armor', 'Helmet', 'Shield']

export const statLabels = {
  maxHp: 'HP', attack: 'Attack', defense: 'Defense', accuracy: 'Accuracy',
  evasion: 'Evasion', critical: 'Critical Chance', block: 'Block Chance',
}

const percentStats = ['accuracy', 'evasion', 'critical', 'block']

export function formatStat(key, value) {
  return `${value}${percentStats.includes(key) ? '%' : ''}`
}

export function describeBonuses(bonuses) {
  return Object.entries(bonuses).map(([key, value]) => `${statLabels[key]} ${value > 0 ? '+' : ''}${formatStat(key, value)}`)
}
