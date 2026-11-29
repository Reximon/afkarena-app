import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import '@/i18n'
import { createDefaultHeroProgress, createEmptyAppData } from '@/features/persistence/defaults'
import { useAppStore } from '@/store/useAppStore'
import { TopTierPanel } from './TopTierPanel'

beforeEach(() => {
  localStorage.clear()
  useAppStore.setState(createEmptyAppData())
})

describe('TopTierPanel', () => {
  it('explains the average grade of the owned top-tier heroes', () => {
    useAppStore.getState().addHero(
      createDefaultHeroProgress('214', {
        ascension: 'ascended5',
        signatureItem: 40,
        furniture: 36,
        engraving: 80,
      }),
    )

    render(
      <MemoryRouter>
        <TopTierPanel />
      </MemoryRouter>,
    )

    expect(
      screen.getByTitle('Average optimization grade of the heroes you own in this top tier.'),
    ).toHaveTextContent('Avg S')
  })
})
