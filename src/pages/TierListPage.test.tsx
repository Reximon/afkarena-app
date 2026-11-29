import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import '@/i18n'
import { createDefaultHeroProgress, createEmptyAppData } from '@/features/persistence/defaults'
import { useAppStore } from '@/store/useAppStore'
import { TierListPage } from './TierListPage'
import type { GearSlot } from '@/types'

const SLOTS: GearSlot[] = ['weapon', 'helmet', 'chest', 'boots']

beforeEach(() => {
  localStorage.clear()
  useAppStore.setState(createEmptyAppData())
})

afterEach(() => {
  vi.useRealTimers()
})

function renderPage() {
  render(
    <MemoryRouter>
      <TierListPage />
    </MemoryRouter>,
  )
}

function addMaxedEnvydiel() {
  const gear = Object.fromEntries(
    SLOTS.map((slot) => [slot, { slot, tier: 't5' as const, stars: 5 as const }]),
  )

  useAppStore.getState().addHero(
    createDefaultHeroProgress('214', {
      ascension: 'ascended5',
      signatureItem: 40,
      furniture: 36,
      engraving: 80,
      gear,
    }),
  )
}

describe('TierListPage', () => {
  it('shows the overall ranking with an optimization grade on owned heroes', () => {
    addMaxedEnvydiel()
    renderPage()

    expect(screen.getByRole('tab', { name: /Overall/ })).toHaveAttribute('aria-selected', 'true')

    const tile = screen.getByRole('button', { name: 'View Awakened Envydiel' })
    expect(within(tile).getByTitle('Optimization 100%')).toHaveTextContent('S+')

    const ranking = screen.getByRole('tabpanel', { name: 'Overall' })
    expect(within(ranking).getByText('Liberta')).toBeInTheDocument()
  })

  it('reports top-tier meta coverage and the heroes still missing', () => {
    addMaxedEnvydiel()
    renderPage()

    const panel = screen.getByRole('region', { name: 'Meta coverage' })
    expect(within(panel).getByText('1 of 26 top-tier heroes')).toBeInTheDocument()
    expect(within(panel).getByText('S+ 1/15')).toBeInTheDocument()
    expect(within(panel).getByText('S 0/11')).toBeInTheDocument()
    expect(within(panel).queryByText('Awakened Envydiel')).not.toBeInTheDocument()
    expect(within(panel).getByText('+17')).toBeInTheDocument()
  })

  it('explains the average optimization badge', () => {
    addMaxedEnvydiel()
    renderPage()

    expect(
      screen.getByTitle('Average optimization grade of the heroes you own in this ranking.'),
    ).toHaveTextContent('Avg S+')
  })

  it('filters the ranking down to owned heroes', async () => {
    const user = userEvent.setup()
    addMaxedEnvydiel()
    renderPage()

    await user.click(screen.getByRole('button', { name: 'Owned only' }))

    expect(screen.getByRole('button', { name: 'View Awakened Envydiel' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'View Liberta' })).not.toBeInTheDocument()
    expect(
      within(screen.getByRole('tabpanel', { name: 'Overall' })).queryByText('Liberta'),
    ).not.toBeInTheDocument()
  })

  it('switches between game modes', async () => {
    const user = userEvent.setup()
    renderPage()

    const campaign = screen.getByRole('tab', { name: /Campaign/ })
    await user.click(campaign)

    expect(campaign).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: /Overall/ })).toHaveAttribute('aria-selected', 'false')
  })

  it('prompts to add heroes when the roster is empty', () => {
    renderPage()

    expect(
      screen.getByText('Add your heroes to see your optimization grade next to each ranking.'),
    ).toBeInTheDocument()
  })

  it('warns when the ranking data is older than 30 days', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2027-01-15T12:00:00Z'))
    renderPage()

    expect(screen.getByRole('note')).toHaveTextContent(
      'Rankings were updated 104 days ago and may be out of date.',
    )
  })

  it('stays quiet while the ranking data is fresh', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-10-20T12:00:00Z'))
    renderPage()

    expect(screen.queryByRole('note')).not.toBeInTheDocument()
  })
})
