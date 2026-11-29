import { useMemo } from 'react'
import { Gem, Minus, Plus, ScrollText, Target } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Field, Input, Select } from '@/components/ui/Input'
import { getAscensionCopyPlan } from '@/features/heroes/ascensionCost'
import { getHeroLevel } from '@/features/heroes/heroLevel'
import { getLinkableHeroGroups, heroCatalog } from '@/features/heroes/heroCatalog'
import { cn } from '@/lib/cn'
import type { HeroCatalogEntry, HeroProgress } from '@/types'
import { ProgressStepControl } from './ProgressStepControl'

const SIGNATURE_OPTIONS = [0, 10, 20, 30, 40] as const
const FURNITURE_OPTIONS = [0, 3, 9, 36] as const
const ENGRAVING_OPTIONS = [0, 30, 60, 80] as const

interface InvestmentPanelProps {
  entry: HeroCatalogEntry
  progress: HeroProgress
  heroes: Record<string, HeroProgress>
  crystalLevel: number
  commit: (patch: Partial<HeroProgress>) => void
}

export function InvestmentPanel({
  entry,
  progress,
  heroes,
  crystalLevel,
  commit,
}: InvestmentPanelProps) {
  const { t } = useTranslation()

  const linkedHeroGroups = useMemo(() => {
    if (entry.faction !== 'Dimensional') return []

    return getLinkableHeroGroups(new Set(Object.keys(heroes)))
  }, [entry.faction, heroes])

  const linkedHeroEntry = progress.linkedHeroId
    ? heroCatalog.find((hero) => hero.id === progress.linkedHeroId)
    : undefined
  const linkedHeroIsListed = linkedHeroGroups.some((group) =>
    group.heroes.some((hero) => hero.id === progress.linkedHeroId),
  )

  const level = getHeroLevel(progress, crystalLevel)
  const levelLocked = progress.inCrystal
  const copyPlan = getAscensionCopyPlan(entry, progress.ascension)
  const copyUnit =
    copyPlan.path === 'legendary' ? t('hero.copiesLegendaryUnit') : t('hero.copiesUnit')

  function stepLevel(delta: number) {
    commit({ level: Math.min(1000, Math.max(1, level + delta)) })
  }

  return (
    <section className="space-y-3">
      <div className="rounded-xl border border-gild/15 bg-abyss/40 px-3 py-2.5 shadow-[inset_0_2px_8px_rgba(0,0,0,0.35)]">
        <p className="font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
          {t('hero.level')}
        </p>
        <div className="mt-1.5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => stepLevel(-1)}
            disabled={levelLocked || level <= 1}
            aria-label={`${t('common.decrease')} ${t('hero.level')}`}
            className="icon-action rounded-lg border border-gild/20 bg-night/50 p-1.5 text-muted hover:border-gild/45 hover:text-parch disabled:opacity-40"
          >
            <Minus size={14} aria-hidden="true" />
          </button>
          <Input
            type="number"
            min={1}
            max={1000}
            value={level}
            onChange={(event) =>
              commit({ level: Math.min(1000, Math.max(1, Number(event.target.value) || 1)) })
            }
            disabled={levelLocked}
            aria-label={t('hero.level')}
            className="h-9 flex-1 text-center font-display text-lg disabled:opacity-60"
          />
          <button
            type="button"
            onClick={() => stepLevel(1)}
            disabled={levelLocked || level >= 1000}
            aria-label={`${t('common.increase')} ${t('hero.level')}`}
            className="icon-action rounded-lg border border-gild/20 bg-night/50 p-1.5 text-muted hover:border-gild/45 hover:text-parch disabled:opacity-40"
          >
            <Plus size={14} aria-hidden="true" />
          </button>
        </div>
        {levelLocked ? (
          <p className="mt-1.5 text-[10px] leading-snug text-muted">{t('hero.levelFromCrystal')}</p>
        ) : null}
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        <ProgressStepControl
          label={t('hero.signatureItem')}
          value={progress.signatureItem}
          options={SIGNATURE_OPTIONS}
          onChange={(signatureItem) => commit({ signatureItem })}
        />
        <ProgressStepControl
          label={t('hero.furniture')}
          value={progress.furniture}
          options={FURNITURE_OPTIONS}
          onChange={(furniture) => commit({ furniture })}
        />
        <ProgressStepControl
          label={t('hero.engraving')}
          value={progress.engraving}
          options={ENGRAVING_OPTIONS}
          onChange={(engraving) => commit({ engraving })}
        />
      </div>

      <section
        aria-label={t('hero.copies')}
        className="rounded-xl border border-gild/15 bg-abyss/40 px-3 py-2.5 shadow-[inset_0_2px_8px_rgba(0,0,0,0.35)]"
      >
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
            <ScrollText size={12} className="text-gild" aria-hidden="true" />
            {t('hero.copies')}
          </p>
          {copyPlan.path !== 'dimensional' ? (
            <span className="font-mono text-[10px] text-muted">{copyUnit}</span>
          ) : null}
        </div>

        {copyPlan.path === 'dimensional' ? (
          <p className="mt-1.5 text-[10px] leading-snug text-muted">{t('hero.copiesSoulFusion')}</p>
        ) : (
          <>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              <div className="flex items-baseline gap-1.5">
                <span className="stat-value text-xl text-parch">{copyPlan.toAscended}</span>
                <span className="text-[10px] text-muted">{t('hero.copiesToAscended')}</span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="stat-value text-xl text-parch">{copyPlan.toFiveStar}</span>
                <span className="text-[10px] text-muted">{t('hero.copiesToFiveStar')}</span>
              </div>
            </div>
            {copyPlan.path === 'faction' ? (
              <p className="mt-1 text-[10px] leading-snug text-muted">
                {t('hero.copiesFodderHint')}
              </p>
            ) : null}
          </>
        )}
      </section>

      <div className="grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          aria-pressed={progress.inCrystal}
          onClick={() => commit({ inCrystal: !progress.inCrystal })}
          className={cn(
            'flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors',
            progress.inCrystal
              ? 'border-arcane/50 bg-arcane/15 text-arcane shadow-[0_0_18px_rgba(120,200,181,0.12)]'
              : 'border-gild/15 bg-abyss/40 text-muted hover:border-arcane/40 hover:text-parch',
          )}
        >
          <Gem size={15} aria-hidden="true" />
          {t('hero.inCrystal')}
        </button>

        <button
          type="button"
          aria-pressed={Boolean(progress.priority)}
          title={t('hero.targetHint')}
          onClick={() => commit({ priority: !progress.priority })}
          className={cn(
            'flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors',
            progress.priority
              ? 'border-gild/50 bg-gild/10 text-gild-bright shadow-[0_0_18px_rgba(226,185,109,0.14)]'
              : 'border-gild/15 bg-abyss/40 text-muted hover:border-gild/40 hover:text-parch',
          )}
        >
          <Target size={15} aria-hidden="true" />
          {t('hero.target')}
        </button>
      </div>

      {entry.faction === 'Dimensional' ? (
        <Field label={t('hero.linkedHero')} hint={t('hero.linkedHeroHint')}>
          <Select
            value={progress.linkedHeroId ?? ''}
            onChange={(event) => commit({ linkedHeroId: event.target.value || undefined })}
          >
            <option value="">{t('common.none')}</option>
            {linkedHeroEntry && !linkedHeroIsListed ? (
              <option value={linkedHeroEntry.id}>{linkedHeroEntry.displayName}</option>
            ) : null}
            {linkedHeroGroups.map((group) => (
              <optgroup key={group.faction} label={t(`faction.${group.faction}`)}>
                {group.heroes.map((hero) => (
                  <option key={hero.id} value={hero.id}>
                    {hero.displayName}
                  </option>
                ))}
              </optgroup>
            ))}
          </Select>
        </Field>
      ) : null}
    </section>
  )
}
