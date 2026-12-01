import { describe, expect, it } from 'vitest'
import { getVisibleRankedGladiators, summarizeGladiators } from './leaderboard.js'

const fallen = Object.freeze({ id: 12, status: 'Dead', kills: 5 })
const firstLiving = Object.freeze({ id: 20, status: 'Alive', kills: 3 })
const secondLiving = Object.freeze({ id: 33, status: 'Alive', kills: 3 })

describe('getVisibleRankedGladiators', () => {
  it('includes dead gladiators by default in the original leaderboard order', () => {
    const gladiators = [fallen, firstLiving, secondLiving]

    const result = getVisibleRankedGladiators(gladiators)

    expect(result).toEqual([
      { gladiator: fallen, rank: 1 },
      { gladiator: firstLiving, rank: 2 },
      { gladiator: secondLiving, rank: 3 },
    ])
  })

  it('keeps original ranks and leaves the input unchanged when hiding the dead', () => {
    const gladiators = Object.freeze([fallen, firstLiving, secondLiving])

    const result = getVisibleRankedGladiators(gladiators, false)

    expect(result).toEqual([
      { gladiator: firstLiving, rank: 2 },
      { gladiator: secondLiving, rank: 3 },
    ])
    expect(gladiators).toEqual([fallen, firstLiving, secondLiving])
    expect(firstLiving).not.toHaveProperty('rank')
  })

  it('returns no rows when the only gladiator is dead and hidden', () => {
    const gladiators = [fallen]

    const result = getVisibleRankedGladiators(gladiators, false)

    expect(result).toEqual([])
  })

  it('returns no rows for an empty leaderboard', () => {
    const gladiators = []

    const result = getVisibleRankedGladiators(gladiators)

    expect(result).toEqual([])
  })
})

describe('summarizeGladiators', () => {
  it('counts living and deceased gladiators in a mixed roster', () => {
    const gladiators = [fallen, firstLiving, secondLiving]

    const result = summarizeGladiators(gladiators)

    expect(result).toEqual({ total: 3, living: 2, deceased: 1 })
  })

  it('reports no living gladiators when all are deceased', () => {
    const gladiators = [fallen, { id: 34, status: 'Dead' }]

    const result = summarizeGladiators(gladiators)

    expect(result).toEqual({ total: 2, living: 0, deceased: 2 })
  })

  it('reports no deceased gladiators when all are living', () => {
    const gladiators = [firstLiving, secondLiving]

    const result = summarizeGladiators(gladiators)

    expect(result).toEqual({ total: 2, living: 2, deceased: 0 })
  })

  it('returns zero totals for an empty roster', () => {
    const gladiators = []

    const result = summarizeGladiators(gladiators)

    expect(result).toEqual({ total: 0, living: 0, deceased: 0 })
  })
})
