import { describe, expect, it } from 'vitest'
import { getAscensionCopyPlan, getAscensionPath } from './ascensionCost'

describe('getAscensionPath', () => {
  it('routes each faction to its copy table', () => {
    expect(getAscensionPath('Lightbearer', 'elite')).toBe('faction')
    expect(getAscensionPath('Draconis', 'elite')).toBe('faction')
    expect(getAscensionPath('Celestial', 'elite')).toBe('celestial')
    expect(getAscensionPath('Hypogean', 'elite')).toBe('celestial')
    expect(getAscensionPath('Dimensional', 'elite')).toBe('dimensional')
    expect(getAscensionPath('Mauler', 'legendary')).toBe('legendary')
    expect(getAscensionPath('Celestial', 'legendary')).toBe('legendary')
  })
})

describe('getAscensionCopyPlan', () => {
  it('counts the own copies left for a main-faction hero', () => {
    const hero = { faction: 'Lightbearer', rarity: 'elite' } as const

    expect(getAscensionCopyPlan(hero, 'elite')).toEqual({
      path: 'faction',
      toAscended: 7,
      toFiveStar: 17,
    })
    expect(getAscensionCopyPlan(hero, 'elite+')).toMatchObject({ toAscended: 6, toFiveStar: 16 })
    expect(getAscensionCopyPlan(hero, 'ascended')).toEqual({
      path: 'faction',
      toAscended: 0,
      toFiveStar: 10,
    })
    expect(getAscensionCopyPlan(hero, 'ascended5')).toMatchObject({ toAscended: 0, toFiveStar: 0 })
  })

  it('uses the 14/24 table for Celestials and Hypogeans', () => {
    const hero = { faction: 'Celestial', rarity: 'elite' } as const

    expect(getAscensionCopyPlan(hero, 'mythic')).toEqual({
      path: 'celestial',
      toAscended: 6,
      toFiveStar: 16,
    })
  })

  it('uses Legendary copies for heroes that start at Legendary', () => {
    const hero = { faction: 'Draconis', rarity: 'legendary' } as const

    expect(getAscensionCopyPlan(hero, 'legendary')).toEqual({
      path: 'legendary',
      toAscended: 11,
      toFiveStar: 26,
    })
    expect(getAscensionCopyPlan(hero, 'legendary+')).toMatchObject({
      toAscended: 9,
      toFiveStar: 24,
    })
    expect(getAscensionCopyPlan(hero, 'ascended')).toMatchObject({ toAscended: 0, toFiveStar: 15 })
  })

  it('needs no copies from Dimensionals', () => {
    const hero = { faction: 'Dimensional', rarity: 'elite' } as const

    expect(getAscensionCopyPlan(hero, 'elite')).toEqual({
      path: 'dimensional',
      toAscended: 0,
      toFiveStar: 0,
    })
  })
})
