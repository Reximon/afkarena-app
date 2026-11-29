import { describe, expect, it } from 'vitest'
import { createDefaultHeroProgress } from '@/features/persistence/defaults'
import { getMetaCoverage } from './coverage'
import { getDefaultTierListMode, getTierListMode } from './tierlist'

const overall = getDefaultTierListMode()

describe('getMetaCoverage', () => {
  it('measures only the SS, S+ and S tiers of the mode', () => {
    const coverage = getMetaCoverage(overall, {})

    expect(coverage.tiers.map((tier) => tier.tier)).toEqual(['S_PLUS', 'S'])
    expect(coverage.total).toBe(26)
    expect(coverage.owned).toBe(0)
    expect(coverage.missing).toHaveLength(26)
    expect(coverage.missing.some((entry) => entry.id === '248')).toBe(false)
  })

  it('counts owned meta heroes and lists only the missing ones', () => {
    const coverage = getMetaCoverage(overall, {
      '214': createDefaultHeroProgress('214'),
      '248': createDefaultHeroProgress('248'),
    })

    expect(coverage.owned).toBe(1)
    expect(coverage.tiers[0]).toMatchObject({ owned: 1, total: 15 })
    expect(coverage.missing.some((entry) => entry.id === '214')).toBe(false)
    expect(coverage.missing).toHaveLength(25)
  })

  it('includes the SS tier when the mode has one', () => {
    const mode = getTierListMode('afk-arena-temporal-rift')
    if (!mode) throw new Error('Missing Temporal Rift mode')

    expect(getMetaCoverage(mode, {}).tiers.map((tier) => tier.tier)).toEqual(['SS', 'S_PLUS', 'S'])
  })
})
