import type { Ascension, Faction, HeroCatalogEntry, HeroRarity } from '@/types'

export type AscensionPath = 'faction' | 'celestial' | 'legendary' | 'dimensional'

export interface AscensionCopyPlan {
  path: AscensionPath
  toAscended: number
  toFiveStar: number
}

const FACTION_COPIES: Record<Ascension, number> = {
  common: 1,
  rare: 1,
  'rare+': 1,
  elite: 1,
  'elite+': 2,
  legendary: 2,
  'legendary+': 4,
  mythic: 4,
  'mythic+': 4,
  ascended: 8,
  ascended1: 10,
  ascended2: 12,
  ascended3: 14,
  ascended4: 16,
  ascended5: 18,
}

const CELESTIAL_COPIES: Record<Ascension, number> = {
  common: 1,
  rare: 1,
  'rare+': 1,
  elite: 1,
  'elite+': 2,
  legendary: 4,
  'legendary+': 6,
  mythic: 8,
  'mythic+': 10,
  ascended: 14,
  ascended1: 16,
  ascended2: 18,
  ascended3: 20,
  ascended4: 22,
  ascended5: 24,
}

const LEGENDARY_COPIES: Record<Ascension, number> = {
  common: 1,
  rare: 1,
  'rare+': 1,
  elite: 1,
  'elite+': 1,
  legendary: 1,
  'legendary+': 3,
  mythic: 6,
  'mythic+': 9,
  ascended: 12,
  ascended1: 15,
  ascended2: 18,
  ascended3: 21,
  ascended4: 24,
  ascended5: 27,
}

const DIMENSIONAL_COPIES: Record<Ascension, number> = {
  common: 0,
  rare: 0,
  'rare+': 0,
  elite: 0,
  'elite+': 0,
  legendary: 0,
  'legendary+': 0,
  mythic: 0,
  'mythic+': 0,
  ascended: 0,
  ascended1: 0,
  ascended2: 0,
  ascended3: 0,
  ascended4: 0,
  ascended5: 0,
}

const COPIES: Record<AscensionPath, Record<Ascension, number>> = {
  faction: FACTION_COPIES,
  celestial: CELESTIAL_COPIES,
  legendary: LEGENDARY_COPIES,
  dimensional: DIMENSIONAL_COPIES,
}

const CELESTIAL_FACTIONS: readonly Faction[] = ['Celestial', 'Hypogean']

export function getAscensionPath(faction: Faction, rarity: HeroRarity): AscensionPath {
  if (faction === 'Dimensional') return 'dimensional'
  if (rarity === 'legendary') return 'legendary'
  if (CELESTIAL_FACTIONS.includes(faction)) return 'celestial'
  return 'faction'
}

export function getAscensionCopyPlan(
  entry: Pick<HeroCatalogEntry, 'faction' | 'rarity'>,
  ascension: Ascension,
): AscensionCopyPlan {
  const path = getAscensionPath(entry.faction, entry.rarity)
  const used = COPIES[path][ascension]

  return {
    path,
    toAscended: Math.max(0, COPIES[path].ascended - used),
    toFiveStar: Math.max(0, COPIES[path].ascended5 - used),
  }
}
