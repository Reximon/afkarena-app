import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Target } from 'lucide-react'
import { FramedHeroIcon } from '@/components/heroes/FramedHeroIcon'
import { HeroDetailDialog } from '@/components/roster/HeroDetailDialog'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { buttonStyles } from '@/components/ui/buttonStyles'
import { getHeroCatalogEntry } from '@/features/heroes/heroCatalog'
import { getHeroGoalGaps, type HeroGoalGap } from '@/features/heroes/heroGoals'
import { useAppStore } from '@/store/useAppStore'
import { ASCENSIONS, type HeroCatalogEntry, type HeroProgress } from '@/types'

const GOAL_LABEL_KEYS = {
  ascension: 'hero.ascension',
  signatureItem: 'dashboard.goalSignature',
  furniture: 'dashboard.goalFurniture',
  engraving: 'dashboard.goalEngraving',
} as const

interface PlannedHero {
  hero: HeroProgress
  entry: HeroCatalogEntry
  pending: HeroGoalGap[]
}

export function GoalsPanel() {
  const { t } = useTranslation()
  const heroes = useAppStore((state) => state.heroes)
  const [detailHeroId, setDetailHeroId] = useState<string | null>(null)

  const planned = useMemo(
    () =>
      Object.values(heroes)
        .flatMap<PlannedHero>((hero) => {
          const entry = getHeroCatalogEntry(hero.heroId)
          const gaps = getHeroGoalGaps(hero)
          if (!entry || gaps.length === 0) return []

          return [{ hero, entry, pending: gaps.filter((gap) => !gap.completed) }]
        })
        .sort(
          (a, b) =>
            Number(Boolean(b.hero.priority)) - Number(Boolean(a.hero.priority)) ||
            b.pending.length - a.pending.length ||
            a.entry.displayName.localeCompare(b.entry.displayName),
        ),
    [heroes],
  )

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="panel-title text-2xl">{t('dashboard.goalsTitle')}</h2>
        <Badge variant="outline">{planned.length}</Badge>
      </div>

      {planned.length === 0 ? (
        <EmptyState
          icon={Target}
          title={t('dashboard.goalsEmptyTitle')}
          body={t('dashboard.goalsEmptyBody')}
          className="py-10"
          action={
            <Link to="/roster" className={buttonStyles({ variant: 'secondary' })}>
              {t('dashboard.goalsOpenRoster')}
            </Link>
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {planned.map(({ hero, entry, pending }) => (
            <article key={hero.heroId} className="codex-panel-soft flex gap-3 p-3">
              <button
                type="button"
                onClick={() => setDetailHeroId(hero.heroId)}
                aria-label={t('roster.viewHero', { name: entry.displayName })}
                className="w-12 shrink-0 self-start"
              >
                <FramedHeroIcon
                  heroId={entry.id}
                  ascension={hero.ascension}
                  signatureItem={hero.signatureItem}
                  furniture={hero.furniture}
                  engraving={hero.engraving}
                  alt={entry.displayName}
                  className="w-full"
                />
              </button>

              <div className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => setDetailHeroId(hero.heroId)}
                  className="block w-full truncate text-left text-sm font-semibold text-parch hover:text-gild-bright"
                >
                  {entry.displayName}
                </button>

                {pending.length === 0 ? (
                  <p className="mt-1.5 text-[11px] text-arcane">{t('dashboard.goalsCompleted')}</p>
                ) : (
                  <ul className="mt-1.5 space-y-1">
                    {pending.map((gap) => (
                      <li
                        key={gap.key}
                        className="flex items-baseline justify-between gap-2 text-[11px]"
                      >
                        <span className="truncate text-muted">{t(GOAL_LABEL_KEYS[gap.key])}</span>
                        <span className="shrink-0 font-mono text-[10px] text-parch">
                          {goalCurrentLabel(t, gap)} → {goalTargetLabel(t, gap)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {detailHeroId ? (
        <HeroDetailDialog heroId={detailHeroId} onClose={() => setDetailHeroId(null)} />
      ) : null}
    </section>
  )
}

type Translate = ReturnType<typeof useTranslation>['t']

function goalCurrentLabel(t: Translate, gap: HeroGoalGap): string {
  return gap.key === 'ascension' ? t(`ascension.${ASCENSIONS[gap.current]}`) : String(gap.current)
}

function goalTargetLabel(t: Translate, gap: HeroGoalGap): string {
  return gap.key === 'ascension' ? t(`ascension.${ASCENSIONS[gap.target]}`) : String(gap.target)
}
