import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import '@/i18n'
import { createEmptyAppData } from '@/features/persistence/defaults'
import { useAppStore } from '@/store/useAppStore'
import { HuntsPage } from './HuntsPage'

beforeEach(() => {
  localStorage.clear()
  useAppStore.setState(createEmptyAppData())
})

function renderPage() {
  render(
    <MemoryRouter>
      <HuntsPage />
    </MemoryRouter>,
  )
}

describe('HuntsPage', () => {
  it('starts with an empty history', () => {
    renderPage()

    expect(screen.getByText('No runs logged')).toBeInTheDocument()
    expect(screen.getByLabelText('Runs')).toHaveTextContent('0')
  })

  it('logs a run with its mode, boss, team, damage and date', async () => {
    const user = userEvent.setup()
    const teamId = useAppStore.getState().createTeam({ name: 'Boss squad' })
    renderPage()

    await user.type(screen.getByLabelText('Boss'), 'Wrizz')
    await user.selectOptions(screen.getByLabelText('Team'), teamId)
    await user.type(screen.getByLabelText('Damage'), '1500')
    await user.click(screen.getByRole('button', { name: 'Log run' }))

    const [run] = useAppStore.getState().hunts
    expect(run).toMatchObject({
      mode: 'guildHunt',
      boss: 'Wrizz',
      teamId,
      damage: 1500,
    })

    const history = screen.getByRole('region', { name: 'History' })
    expect(within(history).getByText('Wrizz')).toBeInTheDocument()
    expect(within(history).getByText('Boss squad')).toBeInTheDocument()
    expect(screen.getByLabelText('Runs')).toHaveTextContent('1')
    expect(screen.getAllByText('1,500')).toHaveLength(2)
  })

  it('keeps the mode while clearing the boss and damage after logging', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.selectOptions(screen.getByLabelText('Mode'), 'cursedRealm')
    await user.type(screen.getByLabelText('Boss'), 'Frost Titan')
    await user.type(screen.getByLabelText('Damage'), '2500')
    await user.click(screen.getByRole('button', { name: 'Log run' }))

    expect(screen.getByLabelText('Mode')).toHaveValue('cursedRealm')
    expect(screen.getByLabelText('Boss')).toHaveValue('')
    expect(screen.getByLabelText('Damage')).toHaveValue(null)
    expect(useAppStore.getState().hunts[0]).toMatchObject({
      mode: 'cursedRealm',
      boss: 'Frost Titan',
    })
  })

  it('deletes a run after confirmation', async () => {
    const user = userEvent.setup()
    useAppStore.getState().addHuntRun({
      mode: 'guildHunt',
      boss: 'Soren',
      damage: 900,
      date: '2026-11-20',
    })
    renderPage()

    await user.click(screen.getByRole('button', { name: 'Delete Soren run' }))
    await user.click(screen.getByRole('button', { name: 'Delete' }))

    expect(useAppStore.getState().hunts).toEqual([])
    expect(screen.getByText('No runs logged')).toBeInTheDocument()
  })
})
