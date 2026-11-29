import { describe, expect, it } from 'vitest'
import type { HuntRun } from '@/types'
import { getHuntSummary, sortHuntRuns } from './hunts'

function run(overrides: Partial<HuntRun> = {}): HuntRun {
  return {
    id: 'run-1',
    mode: 'guildHunt',
    boss: 'Wrizz',
    damage: 1000,
    date: '2026-11-20',
    createdAt: '2026-11-20T10:00:00.000Z',
    ...overrides,
  }
}

describe('sortHuntRuns', () => {
  it('orders by date and then by creation time, newest first', () => {
    const runs = [
      run({ id: 'old', date: '2026-11-18' }),
      run({ id: 'same-day-first', date: '2026-11-20', createdAt: '2026-11-20T08:00:00.000Z' }),
      run({ id: 'same-day-last', date: '2026-11-20', createdAt: '2026-11-20T12:00:00.000Z' }),
    ]

    expect(sortHuntRuns(runs).map((item) => item.id)).toEqual([
      'same-day-last',
      'same-day-first',
      'old',
    ])
    expect(runs[0].id).toBe('old')
  })
})

describe('getHuntSummary', () => {
  it('keeps the best damage of each mode and the latest date', () => {
    const summary = getHuntSummary([
      run({ id: 'a', damage: 900, date: '2026-11-18' }),
      run({ id: 'b', damage: 1400, date: '2026-11-20' }),
      run({ id: 'c', mode: 'cursedRealm', damage: 2500, date: '2026-11-19' }),
    ])

    expect(summary.total).toBe(3)
    expect(summary.best).toEqual({ guildHunt: 1400, cursedRealm: 2500 })
    expect(summary.lastDate).toBe('2026-11-20')
  })

  it('reports empty modes without runs', () => {
    const summary = getHuntSummary([])

    expect(summary).toEqual({
      total: 0,
      best: { guildHunt: null, cursedRealm: null },
      lastDate: null,
    })
  })
})
