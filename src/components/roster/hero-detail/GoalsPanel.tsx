import { useTranslation } from 'react-i18next'
import { Target } from 'lucide-react'
import { Field, Select } from '@/components/ui/Input'
import { pruneHeroGoals } from '@/features/heroes/heroGoals'
import { ASCENSIONS, type HeroGoals, type HeroProgress } from '@/types'

const SIGNATURE_TARGETS = [10, 20, 30, 40] as const
const FURNITURE_TARGETS = [3, 9, 36] as const
const ENGRAVING_TARGETS = [30, 60, 80] as const

interface GoalsPanelProps {
  progress: HeroProgress
  commit: (patch: Partial<HeroProgress>) => void
}

export function GoalsPanel({ progress, commit }: GoalsPanelProps) {
  const { t } = useTranslation()
  const goals = progress.goals ?? {}
  const ascensionIndex = ASCENSIONS.indexOf(progress.ascension)

  function updateGoals(patch: Partial<HeroGoals>) {
    commit({ goals: pruneHeroGoals({ ...goals, ...patch }) })
  }

  function numberOrUndefined(value: string): number | undefined {
    return value ? Number(value) : undefined
  }

  return (
    <section className="rounded-xl border border-gild/15 bg-abyss/40 p-4 shadow-[inset_0_2px_8px_rgba(0,0,0,0.35)]">
      <div className="flex items-center gap-2">
        <Target size={15} className="text-gild" aria-hidden="true" />
        <h3 className="panel-title text-lg">{t('hero.goals')}</h3>
      </div>
      <p className="mt-1 text-[11px] leading-relaxed text-muted">{t('hero.goalsHint')}</p>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <Field label={t('hero.ascension')}>
          <Select
            value={goals.ascension ?? ''}
            aria-label={t('hero.goalAscension')}
            onChange={(event) =>
              updateGoals({
                ascension: (event.target.value || undefined) as HeroGoals['ascension'],
              })
            }
          >
            <option value="">{t('common.none')}</option>
            {ASCENSIONS.map((value, index) =>
              index > ascensionIndex || value === goals.ascension ? (
                <option key={value} value={value}>
                  {t(`ascension.${value}`)}
                </option>
              ) : null,
            )}
          </Select>
        </Field>

        <Field label={t('hero.signatureItem')}>
          <Select
            value={goals.signatureItem ?? ''}
            aria-label={t('hero.goalSignatureItem')}
            onChange={(event) =>
              updateGoals({ signatureItem: numberOrUndefined(event.target.value) })
            }
          >
            <option value="">{t('common.none')}</option>
            {SIGNATURE_TARGETS.map((value) => (
              <option
                key={value}
                value={value}
                disabled={value <= progress.signatureItem && value !== goals.signatureItem}
              >
                {value}
              </option>
            ))}
          </Select>
        </Field>

        <Field label={t('hero.furniture')}>
          <Select
            value={goals.furniture ?? ''}
            aria-label={t('hero.goalFurniture')}
            onChange={(event) =>
              updateGoals({
                furniture: numberOrUndefined(event.target.value) as HeroGoals['furniture'],
              })
            }
          >
            <option value="">{t('common.none')}</option>
            {FURNITURE_TARGETS.map((value) => (
              <option
                key={value}
                value={value}
                disabled={value <= progress.furniture && value !== goals.furniture}
              >
                {value}
              </option>
            ))}
          </Select>
        </Field>

        <Field label={t('hero.engraving')}>
          <Select
            value={goals.engraving ?? ''}
            aria-label={t('hero.goalEngraving')}
            onChange={(event) =>
              updateGoals({
                engraving: numberOrUndefined(event.target.value) as HeroGoals['engraving'],
              })
            }
          >
            <option value="">{t('common.none')}</option>
            {ENGRAVING_TARGETS.map((value) => (
              <option
                key={value}
                value={value}
                disabled={value <= progress.engraving && value !== goals.engraving}
              >
                {value}
              </option>
            ))}
          </Select>
        </Field>
      </div>
    </section>
  )
}
