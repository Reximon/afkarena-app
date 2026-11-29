import { useMemo, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Flame, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyState } from '@/components/ui/EmptyState'
import { Field, Input, Select } from '@/components/ui/Input'
import { PageHeader } from '@/components/ui/PageHeader'
import { GUILD_HUNT_BOSSES, getHuntSummary, sortHuntRuns } from '@/features/hunts/hunts'
import { useAppStore } from '@/store/useAppStore'
import { HUNT_MODES, type HuntMode, type HuntRun } from '@/types'

function todayIso(): string {
  const now = new Date()
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
}

export function HuntsPage() {
  const { t, i18n } = useTranslation()
  const runs = useAppStore((state) => state.hunts)
  const teams = useAppStore((state) => state.teams)
  const addHuntRun = useAppStore((state) => state.addHuntRun)
  const removeHuntRun = useAppStore((state) => state.removeHuntRun)
  const [mode, setMode] = useState<HuntMode>('guildHunt')
  const [boss, setBoss] = useState('')
  const [teamId, setTeamId] = useState('')
  const [damage, setDamage] = useState('')
  const [date, setDate] = useState(todayIso)
  const [removeTarget, setRemoveTarget] = useState<HuntRun | null>(null)

  const sortedRuns = useMemo(() => sortHuntRuns(runs), [runs])
  const summary = useMemo(() => getHuntSummary(runs), [runs])
  const teamName = (id: string | undefined) =>
    id ? (teams.find((team) => team.id === id)?.name ?? t('hunts.unknownTeam')) : t('hunts.noTeam')
  const formatDamage = (value: number) => value.toLocaleString(i18n.language)
  const formatDate = (value: string) =>
    new Date(`${value}T00:00:00`).toLocaleDateString(i18n.language, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })

  function logRun(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmedBoss = boss.trim()
    const damageValue = Number(damage)
    if (!trimmedBoss || !date || !Number.isFinite(damageValue) || damageValue <= 0) return

    addHuntRun({
      mode,
      boss: trimmedBoss,
      teamId: teamId || undefined,
      damage: Math.round(damageValue),
      date,
    })
    setBoss('')
    setDamage('')
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={t('app.game')}
        title={t('hunts.title')}
        subtitle={t('hunts.subtitle')}
        className="sm:flex-col sm:items-start sm:justify-start"
        actions={
          <Badge variant="gold" aria-label={t('hunts.totalRuns')}>
            {summary.total}
          </Badge>
        }
      />

      <section className="codex-panel space-y-4 p-4">
        <h2 className="panel-title text-lg">{t('hunts.logTitle')}</h2>
        <form onSubmit={logRun} className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <Field label={t('hunts.mode')}>
            <Select value={mode} onChange={(event) => setMode(event.target.value as HuntMode)}>
              {HUNT_MODES.map((value) => (
                <option key={value} value={value}>
                  {t(`hunts.modes.${value}`)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t('hunts.boss')}>
            <Input
              value={boss}
              onChange={(event) => setBoss(event.target.value)}
              list={mode === 'guildHunt' ? 'guild-hunt-bosses' : undefined}
              maxLength={40}
              required
            />
          </Field>
          <datalist id="guild-hunt-bosses">
            {GUILD_HUNT_BOSSES.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
          <Field label={t('hunts.team')}>
            <Select value={teamId} onChange={(event) => setTeamId(event.target.value)}>
              <option value="">{t('hunts.noTeam')}</option>
              {teams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t('hunts.damage')}>
            <Input
              type="number"
              min={0}
              step={1}
              inputMode="numeric"
              value={damage}
              onChange={(event) => setDamage(event.target.value)}
              required
            />
          </Field>
          <Field label={t('hunts.date')}>
            <Input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
            />
          </Field>
          <Button type="submit">{t('hunts.log')}</Button>
        </form>
      </section>

      <div className="grid gap-3 sm:grid-cols-3">
        {HUNT_MODES.map((value) => {
          const best = summary.best[value]
          return (
            <div key={value} className="codex-panel-soft p-4">
              <p className="font-mono text-[9px] tracking-[0.16em] text-muted uppercase">
                {t('hunts.bestDamage')} · {t(`hunts.modes.${value}`)}
              </p>
              <p className="stat-value mt-1 text-2xl leading-none">
                {best === null ? '—' : formatDamage(best)}
              </p>
            </div>
          )
        })}
        <div className="codex-panel-soft p-4">
          <p className="font-mono text-[9px] tracking-[0.16em] text-muted uppercase">
            {t('hunts.lastRun')}
          </p>
          <p className="stat-value mt-1 text-2xl leading-none">
            {summary.lastDate ? formatDate(summary.lastDate) : '—'}
          </p>
        </div>
      </div>

      {sortedRuns.length === 0 ? (
        <EmptyState icon={Flame} title={t('hunts.emptyTitle')} body={t('hunts.emptyBody')} />
      ) : (
        <section className="codex-panel overflow-hidden" aria-label={t('hunts.history')}>
          <div className="flex items-center justify-between gap-2 p-4">
            <h2 className="panel-title text-lg">{t('hunts.history')}</h2>
            <Badge variant="outline">{sortedRuns.length}</Badge>
          </div>
          {sortedRuns.map((run) => (
            <div
              key={run.id}
              className="flex flex-wrap items-center gap-3 border-t border-gild/10 px-4 py-3"
            >
              <span className="w-24 shrink-0 font-mono text-[11px] text-muted">
                {formatDate(run.date)}
              </span>
              <Badge variant={run.mode === 'guildHunt' ? 'gold' : 'rose'}>
                {t(`hunts.modes.${run.mode}`)}
              </Badge>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-parch">{run.boss}</p>
                <p className="truncate text-[11px] text-muted">{teamName(run.teamId)}</p>
              </div>
              <span className="stat-value text-lg leading-none">{formatDamage(run.damage)}</span>
              <button
                type="button"
                onClick={() => setRemoveTarget(run)}
                aria-label={t('hunts.deleteRun', { boss: run.boss })}
                className="icon-action rounded-lg p-1.5 text-muted hover:bg-ember/15 hover:text-ember"
              >
                <Trash2 size={14} aria-hidden="true" />
              </button>
            </div>
          ))}
        </section>
      )}

      <ConfirmDialog
        open={Boolean(removeTarget)}
        onOpenChange={(open) => {
          if (!open) setRemoveTarget(null)
        }}
        title={t('hunts.removeTitle')}
        body={t('hunts.removeBody', {
          boss: removeTarget?.boss ?? '',
          date: removeTarget ? formatDate(removeTarget.date) : '',
        })}
        onConfirm={() => {
          if (removeTarget) removeHuntRun(removeTarget.id)
        }}
      />
    </div>
  )
}
