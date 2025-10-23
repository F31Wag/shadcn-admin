/**
 * UI Generator Tests (v0 Clone)
 *
 * TDD approach - tests first
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { UIGenerator } from '../components/ui-generator'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

// Mock Supabase
vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      getUser: vi.fn(() =>
        Promise.resolve({ data: { user: { id: 'test-user' } } })
      ),
    },
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          order: vi.fn(() => ({
            limit: vi.fn(() => ({
              data: [],
              error: null,
            })),
          })),
        })),
      })),
      insert: vi.fn(() => ({
        select: vi.fn(() => ({
          single: vi.fn(() => ({
            data: { id: 'test-generation-id' },
            error: null,
          })),
        })),
      })),
    })),
  },
}))

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })

  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

describe('UIGenerator', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should render UI generator interface', () => {
    render(<UIGenerator />, { wrapper: createWrapper() })

    expect(screen.getByTestId('ui-generator')).toBeInTheDocument()
  })

  it('should have a prompt input', () => {
    render(<UIGenerator />, { wrapper: createWrapper() })

    expect(
      screen.getByPlaceholderText(/describe the UI you want to generate/i)
    ).toBeInTheDocument()
  })

  it('should have a generate button', () => {
    render(<UIGenerator />, { wrapper: createWrapper() })

    expect(screen.getByRole('button', { name: /generate/i })).toBeInTheDocument()
  })

  it('should allow typing in prompt', async () => {
    const user = userEvent.setup()
    render(<UIGenerator />, { wrapper: createWrapper() })

    const input = screen.getByPlaceholderText(
      /describe the UI you want to generate/i
    )
    await user.type(input, 'Create a button')

    expect(input).toHaveValue('Create a button')
  })

  it('should show model selector', () => {
    render(<UIGenerator />, { wrapper: createWrapper() })

    expect(screen.getByTestId('model-selector')).toBeInTheDocument()
  })

  it('should display generation history', () => {
    render(<UIGenerator />, { wrapper: createWrapper() })

    expect(screen.getByText(/recent generations/i)).toBeInTheDocument()
  })

  it('should show preview area', () => {
    render(<UIGenerator />, { wrapper: createWrapper() })

    expect(screen.getByTestId('preview-area')).toBeInTheDocument()
  })
})
