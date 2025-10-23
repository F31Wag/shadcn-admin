/**
 * Chat Interface Tests
 *
 * Following TDD principles - write tests first, then implement
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ChatInterface } from '../components/chat-interface'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

// Mock the AI SDK hooks
vi.mock('ai/react', () => ({
  useChat: vi.fn(() => ({
    messages: [],
    input: '',
    handleInputChange: vi.fn(),
    handleSubmit: vi.fn(),
    isLoading: false,
    error: null,
    reload: vi.fn(),
    stop: vi.fn(),
    append: vi.fn(),
    setMessages: vi.fn(),
  })),
}))

// Mock Supabase
vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          order: vi.fn(() => ({
            data: [],
            error: null,
          })),
        })),
      })),
      insert: vi.fn(() => ({
        select: vi.fn(() => ({
          single: vi.fn(() => ({
            data: null,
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

describe('ChatInterface', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should render chat interface', () => {
    render(<ChatInterface />, { wrapper: createWrapper() })

    expect(screen.getByTestId('chat-interface')).toBeInTheDocument()
  })

  it('should display message input', () => {
    render(<ChatInterface />, { wrapper: createWrapper() })

    const input = screen.getByPlaceholderText(/type your message/i)
    expect(input).toBeInTheDocument()
  })

  it('should display send button', () => {
    render(<ChatInterface />, { wrapper: createWrapper() })

    const button = screen.getByRole('button', { name: /send/i })
    expect(button).toBeInTheDocument()
  })

  it('should allow typing in the input', async () => {
    const user = userEvent.setup()
    const handleInputChange = vi.fn()

    const { useChat } = await import('ai/react')
    vi.mocked(useChat).mockReturnValue({
      messages: [],
      input: '',
      handleInputChange,
      handleSubmit: vi.fn(),
      isLoading: false,
      error: null,
      reload: vi.fn(),
      stop: vi.fn(),
      append: vi.fn(),
      setMessages: vi.fn(),
    } as any)

    render(<ChatInterface />, { wrapper: createWrapper() })

    const input = screen.getByPlaceholderText(/type your message/i)
    await user.type(input, 'Hello AI')

    // Verify that handleInputChange was called during typing
    expect(handleInputChange).toHaveBeenCalled()
  })

  it('should display messages', async () => {
    const { useChat } = await import('ai/react')
    vi.mocked(useChat).mockReturnValue({
      messages: [
        { id: '1', role: 'user', content: 'Hello' },
        { id: '2', role: 'assistant', content: 'Hi there!' },
      ],
      input: '',
      handleInputChange: vi.fn(),
      handleSubmit: vi.fn(),
      isLoading: false,
      error: null,
      reload: vi.fn(),
      stop: vi.fn(),
      append: vi.fn(),
      setMessages: vi.fn(),
    } as any)

    render(<ChatInterface />, { wrapper: createWrapper() })

    await waitFor(() => {
      expect(screen.getByText('Hello')).toBeInTheDocument()
      expect(screen.getByText('Hi there!')).toBeInTheDocument()
    })
  })

  it('should show loading state', async () => {
    const { useChat } = await import('ai/react')
    vi.mocked(useChat).mockReturnValue({
      messages: [{ id: '1', role: 'user', content: 'Hello' }],
      input: '',
      handleInputChange: vi.fn(),
      handleSubmit: vi.fn(),
      isLoading: true,
      error: null,
      reload: vi.fn(),
      stop: vi.fn(),
      append: vi.fn(),
      setMessages: vi.fn(),
    } as any)

    render(<ChatInterface />, { wrapper: createWrapper() })

    // When loading, should show a stop button instead of send button
    await waitFor(() => {
      expect(screen.getByLabelText(/stop/i)).toBeInTheDocument()
    })
  })

  it('should display model selector', () => {
    render(<ChatInterface />, { wrapper: createWrapper() })

    expect(screen.getByTestId('model-selector')).toBeInTheDocument()
  })

  it('should handle conversation selection', async () => {
    const user = userEvent.setup()
    const setMessages = vi.fn()

    const { useChat } = await import('ai/react')
    vi.mocked(useChat).mockReturnValue({
      messages: [{ id: '1', role: 'user', content: 'Hello' }],
      input: '',
      handleInputChange: vi.fn(),
      handleSubmit: vi.fn(),
      isLoading: false,
      error: null,
      reload: vi.fn(),
      stop: vi.fn(),
      append: vi.fn(),
      setMessages,
    } as any)

    render(<ChatInterface />, { wrapper: createWrapper() })

    const newChatButton = screen.getByRole('button', { name: /new chat/i })
    await user.click(newChatButton)

    // Should clear messages by calling setMessages with empty array
    await waitFor(() => {
      expect(setMessages).toHaveBeenCalledWith([])
    })
  })
})
