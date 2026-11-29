import { getTierHeroes } from '@/features/tierlist/tierlist'
import type { HeroCatalogEntry, HeroProgress, TierListMode } from '@/types'

export const META_TIER_KEYS = ['SS', 'S_PLUS', 'S'] as const

export interface MetaTierCoverage {
  tier: string
  owned: number
  total: number
}

export interface MetaCoverage {
  tiers: MetaTierCoverage[]
  owned: number
  total: number
  missing: HeroCatalogEntry[]
}

export function getMetaCoverage(
  mode: TierListMode,
  heroes: Record<string, HeroProgress>,
): MetaCoverage {
  const tiers: MetaTierCoverage[] = []
  const missing: HeroCatalogEntry[] = []

  for (const tier of mode.tiers) {
    if (!(META_TIER_KEYS as readonly string[]).includes(tier.tier)) continue

    const entries = getTierHeroes(tier)
    if (entries.length === 0) continue

    const tierMissing = entries.filter((entry) => !heroes[entry.id])
    missing.push(...tierMissing)
    tiers.push({
      tier: tier.tier,
      owned: entries.length - tierMissing.length,
      total: entries.length,
    })
  }

  return {
    tiers,
    owned: tiers.reduce((sum, tier) => sum + tier.owned, 0),
    total: tiers.reduce((sum, tier) => sum + tier.total, 0),
    missing,
  }
}
