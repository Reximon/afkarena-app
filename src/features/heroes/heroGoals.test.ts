import { describe, expect, it } from 'vitest'
import { createDefaultHeroProgress } from '@/features/persistence/defaults'
import { getHeroGoalGaps, getUnmetGoalCount, pruneHeroGoals } from './heroGoals'

describe('heroGoals', () => {
  it('reports each goal as completed or pending', () => {
    const hero = createDefaultHeroProgress('9', {
      ascension: 'mythic',
      signatureItem: 30,
      furniture: 3,
      engraving: 0,
      goals: {
        ascension: 'ascended',
        signatureItem: 30,
        furniture: 9,
        engraving: 30,
      },
    })

    expect(getHeroGoalGaps(hero)).toEqual([
      { key: 'ascension', current: 7, target: 9, completed: false },
      { key: 'signatureItem', current: 30, target: 30, completed: true },
      { key: 'furniture', current: 3, target: 9, completed: false },
      { key: 'engraving', current: 0, target: 30, completed: false },
    ])
    expect(getUnmetGoalCount(hero)).toBe(3)
  })

  it('treats an ascension above the target as completed', () => {
    const hero = createDefaultHeroProgress('9', {
      ascension: 'ascended3',
      goals: { ascension: 'ascended' },
    })

    expect(getHeroGoalGaps(hero)).toEqual([
      { key: 'ascension', current: 12, target: 9, completed: true },
    ])
    expect(getUnmetGoalCount(hero)).toBe(0)
  })

  it('drops empty goals', () => {
    expect(pruneHeroGoals({})).toBeUndefined()
    expect(pruneHeroGoals({ signatureItem: undefined })).toBeUndefined()
    expect(pruneHeroGoals({ signatureItem: 30 })).toEqual({ signatureItem: 30 })
  })
})
