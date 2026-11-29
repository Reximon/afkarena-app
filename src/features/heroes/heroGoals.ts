import { ASCENSIONS, type HeroGoals, type HeroProgress } from '@/types'

export type HeroGoalKey = 'ascension' | 'signatureItem' | 'furniture' | 'engraving'

export interface HeroGoalGap {
  key: HeroGoalKey
  current: number
  target: number
  completed: boolean
}

type GoalSource = Pick<HeroProgress, 'ascension' | 'signatureItem' | 'furniture' | 'engraving'>

export function hasHeroGoals(goals: HeroGoals | undefined): boolean {
  return Boolean(goals && Object.keys(goals).length > 0)
}

export function getHeroGoalGaps(hero: GoalSource & Pick<HeroProgress, 'goals'>): HeroGoalGap[] {
  const goals = hero.goals
  if (!goals) return []

  const gaps: HeroGoalGap[] = []

  if (goals.ascension) {
    const current = ASCENSIONS.indexOf(hero.ascension)
    const target = ASCENSIONS.indexOf(goals.ascension)
    gaps.push({ key: 'ascension', current, target, completed: current >= target })
  }

  if (goals.signatureItem !== undefined) {
    gaps.push({
      key: 'signatureItem',
      current: hero.signatureItem,
      target: goals.signatureItem,
      completed: hero.signatureItem >= goals.signatureItem,
    })
  }

  if (goals.furniture !== undefined) {
    gaps.push({
      key: 'furniture',
      current: hero.furniture,
      target: goals.furniture,
      completed: hero.furniture >= goals.furniture,
    })
  }

  if (goals.engraving !== undefined) {
    gaps.push({
      key: 'engraving',
      current: hero.engraving,
      target: goals.engraving,
      completed: hero.engraving >= goals.engraving,
    })
  }

  return gaps
}

export function getUnmetGoalCount(hero: GoalSource & Pick<HeroProgress, 'goals'>): number {
  return getHeroGoalGaps(hero).filter((gap) => !gap.completed).length
}

export function pruneHeroGoals(goals: HeroGoals): HeroGoals | undefined {
  const pruned: HeroGoals = {
    ...(goals.ascension ? { ascension: goals.ascension } : {}),
    ...(goals.signatureItem !== undefined ? { signatureItem: goals.signatureItem } : {}),
    ...(goals.furniture !== undefined ? { furniture: goals.furniture } : {}),
    ...(goals.engraving !== undefined ? { engraving: goals.engraving } : {}),
  }

  return hasHeroGoals(pruned) ? pruned : undefined
}
