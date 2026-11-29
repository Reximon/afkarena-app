import { useTranslation } from 'react-i18next'
import type { HeroOptimization, OptimizationGrade } from '@/features/heroes/heroOptimization'

const GRADE_FILL: Record<OptimizationGrade, string> = {
  'S+': '#f7dfa4',
  S: '#e2b96d',
  A: '#78c8b5',
  B: '#cdb692',
  C: '#98866c',
  D: '#e26a43',
}

export function OptimizationBadge({ optimization }: { optimization?: HeroOptimization }) {
  const { t } = useTranslation()

  if (!optimization) {
    return (
      <span
        title={t('tierList.notOwned')}
        className="inline-flex min-w-[1.65rem] justify-center rounded-[4px] border border-line px-1 font-mono text-[9px] leading-4 font-bold text-muted"
      >
        —
      </span>
    )
  }

  return (
    <span
      title={t('tierList.gradeTitle', { score: optimization.score })}
      className="inline-flex min-w-[1.65rem] justify-center rounded-[4px] px-1 font-mono text-[9px] leading-4 font-bold text-[#241406]"
      style={{ backgroundColor: GRADE_FILL[optimization.grade] }}
    >
      {optimization.grade}
    </span>
  )
}
