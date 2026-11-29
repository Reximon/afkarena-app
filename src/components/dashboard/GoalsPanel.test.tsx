import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import '@/i18n'
import { createDefaultHeroProgress, createEmptyAppData } from '@/features/persistence/defaults'
import { useAppStore } from '@/store/useAppStore'
import { GoalsPanel } from './GoalsPanel'

beforeEach(() => {
  localStorage.clear()
  useAppStore.setState(createEmptyAppData())
})

function renderPanel() {
  return render(
    <MemoryRouter>
      <GoalsPanel />
    </MemoryRouter>,
  )
}

describe('GoalsPanel', () => {
  it('lists the pending investments for each planned hero', () => {
    useAppStore.getState().addHero(
      createDefaultHeroProgress('182', {
        ascension: 'elite',
        signatureItem: 10,
        furniture: 3,
        goals: { ascension: 'ascended', signatureItem: 30, furniture: 9 },
      }),
    )

    renderPanel()

    expect(screen.getByRole('heading', { name: 'Investment plan' })).toBeInTheDocument()
    expect(screen.getByText('Adrian & Elyse')).toBeInTheDocument()

    const signatureRow = screen.getByText('SI').closest('li')
    expect(signatureRow).toHaveTextContent('10 → 30')

    const furnitureRow = screen.getByText('Furniture').closest('li')
    expect(furnitureRow).toHaveTextContent('3 → 9')
  })

  it('marks a hero whose goals are all met', () => {
    useAppStore.getState().addHero(
      createDefaultHeroProgress('182', {
        ascension: 'ascended5',
        signatureItem: 40,
        goals: { ascension: 'ascended', signatureItem: 30 },
      }),
    )

    renderPanel()

    expect(screen.getByText('All goals met')).toBeInTheDocument()
    expect(screen.queryByText('SI')).not.toBeInTheDocument()
  })

  it('opens the hero detail from a planned card', async () => {
    const user = userEvent.setup()
    useAppStore
      .getState()
      .addHero(createDefaultHeroProgress('182', { goals: { signatureItem: 30 } }))

    renderPanel()

    await user.click(screen.getByRole('button', { name: 'View Adrian & Elyse' }))

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Adrian & Elyse' })).toBeInTheDocument()
  })

  it('shows an empty state when no hero has goals', () => {
    useAppStore.getState().addHero(createDefaultHeroProgress('182'))

    renderPanel()

    expect(screen.getByText('No goals yet')).toBeInTheDocument()
  })
})
