import { HUNT_MODES, type HuntMode, type HuntRun } from '@/types'

export const GUILD_HUNT_BOSSES = ['Wrizz', 'Soren'] as const

export interface HuntSummary {
  total: number
  best: Record<HuntMode, number | null>
  lastDate: string | null
}

export function sortHuntRuns(runs: HuntRun[]): HuntRun[] {
  return [...runs].sort(
    (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt),
  )
}

export function getHuntSummary(runs: HuntRun[]): HuntSummary {
  const best = Object.fromEntries(HUNT_MODES.map((mode) => [mode, null])) as Record<
    HuntMode,
    number | null
  >
  let lastDate: string | null = null

  for (const run of runs) {
    const current = best[run.mode]
    if (current === null || run.damage > current) best[run.mode] = run.damage
    if (lastDate === null || run.date > lastDate) lastDate = run.date
  }

  return { total: runs.length, best, lastDate }
}
