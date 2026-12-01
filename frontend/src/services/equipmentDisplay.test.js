import { describe, expect, it } from 'vitest'
import { describeBonuses } from './equipmentDisplay.js'

describe('describeBonuses', () => {
  it('labels positive flat bonuses and preserves their input order', () => {
    const bonuses = { attack: 8, defense: 2, maxHp: 10 }

    const result = describeBonuses(bonuses)

    expect(result).toEqual(['Attack +8', 'Defense +2', 'HP +10'])
  })

  it('formats positive and negative percentages and a negative flat bonus', () => {
    const bonuses = { accuracy: -5, evasion: -4, critical: 1, block: 8, defense: -2 }

    const result = describeBonuses(bonuses)

    expect(result).toEqual(['Accuracy -5%', 'Evasion -4%', 'Critical Chance +1%', 'Block Chance +8%', 'Defense -2'])
  })

  it('formats zero without a sign while retaining percentage units', () => {
    const bonuses = { attack: 0, block: 0 }

    const result = describeBonuses(bonuses)

    expect(result).toEqual(['Attack 0', 'Block Chance 0%'])
  })

  it('returns no descriptions when an item has no bonuses', () => {
    const bonuses = {}

    const result = describeBonuses(bonuses)

    expect(result).toEqual([])
  })
})
