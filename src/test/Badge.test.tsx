import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { StatusBadge, SideBadge } from '@/components/ui/Badge'

describe('StatusBadge', () => {
  it.each(['Aberta', 'Parcial', 'Executada', 'Cancelada'] as const)(
    'renders status %s',
    (status) => {
      render(<StatusBadge status={status} />)
      expect(screen.getByText(status)).toBeDefined()
    },
  )
})

describe('SideBadge', () => {
  it('renders Compra', () => {
    render(<SideBadge side="Compra" />)
    expect(screen.getByText('Compra')).toBeDefined()
  })

  it('renders Venda', () => {
    render(<SideBadge side="Venda" />)
    expect(screen.getByText('Venda')).toBeDefined()
  })
})
