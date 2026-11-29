import { useTranslation } from 'react-i18next'
import { Check, Palette } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { cn } from '@/lib/cn'
import type { HeroCatalogEntry, HeroProgress } from '@/types'

interface SkinsPanelProps {
  entry: HeroCatalogEntry
  progress: HeroProgress
  commit: (patch: Partial<HeroProgress>) => void
}

export function SkinsPanel({ entry, progress, commit }: SkinsPanelProps) {
  const { t } = useTranslation()
  const owned = new Set(progress.skins ?? [])

  if (entry.skins.length === 0) return null

  function toggle(skinId: number) {
    const next = new Set(owned)
    if (next.has(skinId)) {
      next.delete(skinId)
    } else {
      next.add(skinId)
    }

    const skins = [...next].sort((a, b) => a - b)
    commit({ skins: skins.length > 0 ? skins : undefined })
  }

  return (
    <section className="rounded-xl border border-gild/15 bg-abyss/40 p-4 shadow-[inset_0_2px_8px_rgba(0,0,0,0.35)]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Palette size={15} className="text-gild" aria-hidden="true" />
          <h3 className="panel-title text-lg">{t('hero.skins')}</h3>
        </div>
        <Badge variant="outline">
          {owned.size} / {entry.skins.length}
        </Badge>
      </div>
      <p className="mt-1 text-[11px] leading-relaxed text-muted">{t('hero.skinsHint')}</p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {entry.skins.map((skin) => {
          const isOwned = owned.has(skin.id)

          return (
            <button
              key={skin.id}
              type="button"
              aria-pressed={isOwned}
              onClick={() => toggle(skin.id)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[10px] tracking-[0.1em] uppercase transition-colors',
                isOwned
                  ? 'border-gild/50 bg-gild/10 text-gild'
                  : 'border-line bg-night/40 text-muted hover:border-gild/40 hover:text-parch',
              )}
            >
              {isOwned ? <Check size={11} aria-hidden="true" /> : null}
              {skin.name}
            </button>
          )
        })}
      </div>
    </section>
  )
}
