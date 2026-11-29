import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Crosshair } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { getMetaCoverage } from '@/features/tierlist/coverage'
import { getTierLabel } from '@/features/tierlist/tierlist'
import type { HeroProgress, TierListMode } from '@/types'

const MISSING_LIMIT = 8

interface MetaCoveragePanelProps {
  mode: TierListMode
  heroes: Record<string, HeroProgress>
}

export function MetaCoveragePanel({ mode, heroes }: MetaCoveragePanelProps) {
  const { t } = useTranslation()
  const coverage = useMemo(() => getMetaCoverage(mode, heroes), [mode, heroes])

  if (coverage.total === 0) return null

  const percent = Math.round((coverage.owned / coverage.total) * 100)
  const shown = coverage.missing.slice(0, MISSING_LIMIT)
  const hidden = coverage.missing.length - shown.length

  return (
    <section
      role="region"
      aria-label={t('tierList.metaTitle')}
      className="codex-panel-soft space-y-3 p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="game-medallion size-8 shrink-0 text-gild">
            <Crosshair size={15} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <div>
            <h2 className="panel-title text-base">{t('tierList.metaTitle')}</h2>
            <p className="font-mono text-[9px] tracking-[0.14em] text-muted uppercase">
              {t('tierList.metaTierHint')}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={percent === 100 ? 'gold' : 'cyan'}>
            {t('tierList.metaCoverage', { owned: coverage.owned, total: coverage.total })}
          </Badge>
          <span className="stat-value text-xl leading-none">{percent}%</span>
        </div>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-night/70 shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)]">
        <div
          className="h-full rounded-full transition-[width] duration-500"
          style={{
            width: `${percent}%`,
            background: 'linear-gradient(90deg, #9a6b2a, #e2b96d 60%, #f7dfa4)',
          }}
        />
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {coverage.tiers.map((tier) => (
          <Badge key={tier.tier} variant="outline">
            {getTierLabel(tier.tier)} {tier.owned}/{tier.total}
          </Badge>
        ))}
      </div>

      {coverage.missing.length === 0 ? (
        <p className="text-sm text-muted">{t('tierList.metaComplete')}</p>
      ) : (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-[9px] tracking-[0.14em] text-muted uppercase">
            {t('tierList.metaMissing')}
          </span>
          {shown.map((entry) => (
            <Badge key={entry.id} variant="muted">
              {entry.displayName}
            </Badge>
          ))}
          {hidden > 0 ? <Badge variant="outline">+{hidden}</Badge> : null}
        </div>
      )}
    </section>
  )
}
