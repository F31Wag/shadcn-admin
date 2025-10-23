/**
 * Chat Interface Component
 *
 * Full-featured chat interface using Vercel AI SDK
 * Based on: https://ai-sdk.dev/elements/examples/chatbot
 */

'use client'

import { useState } from 'react'
import { useChat } from 'ai/react'
import { Send, Square, RefreshCw, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Card } from '@/components/ui/card'
import { ModelSelector } from '@/components/ai/model-selector'
import { useAIModel } from '@/hooks/use-ai-model'
import { ChatMessage } from './chat-message'
import { ConversationList } from './conversation-list'
import { cn } from '@/lib/utils'

interface ChatInterfaceProps {
  className?: string
  conversationId?: string
}

export function ChatInterface({
  className,
  conversationId,
}: ChatInterfaceProps) {
  const { selectedModel, changeModel } = useAIModel()
  const [currentConversationId, setCurrentConversationId] = useState<
    string | undefined
  >(conversationId)

  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    isLoading,
    error,
    reload,
    stop,
    setMessages,
  } = useChat({
    api: '/api/chat',
    body: {
      model: selectedModel,
      conversationId: currentConversationId,
    },
    onFinish: (message) => {
      // Message finished, could save to Supabase here
      console.log('Message finished:', message)
    },
    onError: (error) => {
      console.error('Chat error:', error)
    },
  })

  const handleNewChat = () => {
    setCurrentConversationId(undefined)
    setMessages([])
  }

  const handleConversationSelect = (id: string) => {
    setCurrentConversationId(id)
    // Load conversation messages from Supabase
    // This would be implemented with React Query
  }

  return (
    <div
      className={cn('flex h-full gap-4', className)}
      data-testid='chat-interface'
    >
      {/* Sidebar with conversations */}
      <aside className='w-64 flex-shrink-0'>
        <Card className='h-full p-4'>
          <div className='mb-4 flex items-center justify-between'>
            <h2 className='text-lg font-semibold'>Conversations</h2>
            <Button
              size='icon'
              variant='ghost'
              onClick={handleNewChat}
              aria-label='New chat'
            >
              <Plus className='h-4 w-4' />
            </Button>
          </div>
          <ConversationList
            selectedId={currentConversationId}
            onSelect={handleConversationSelect}
          />
        </Card>
      </aside>

      {/* Main chat area */}
      <div className='flex flex-1 flex-col'>
        {/* Header with model selector */}
        <header className='mb-4 flex items-center justify-between'>
          <h1 className='text-2xl font-bold'>Chat</h1>
          <div className='w-64' data-testid='model-selector'>
            <ModelSelector value={selectedModel} onChange={changeModel} />
          </div>
        </header>

        {/* Messages */}
        <Card className='mb-4 flex-1'>
          <ScrollArea className='h-full p-4'>
            {messages.length === 0 ? (
              <div className='flex h-full items-center justify-center text-muted-foreground'>
                <p>Start a conversation by typing a message below</p>
              </div>
            ) : (
              <div className='space-y-4'>
                {messages.map((message) => (
                  <ChatMessage key={message.id} message={message} />
                ))}
                {isLoading && (
                  <div data-testid='chat-loading'>
                    <ChatMessage
                      message={{
                        id: 'loading',
                        role: 'assistant',
                        content: '...',
                      }}
                      isLoading
                    />
                  </div>
                )}
              </div>
            )}
          </ScrollArea>
        </Card>

        {/* Input area */}
        <Card className='p-4'>
          {error && (
            <div className='mb-2 rounded-md bg-destructive/10 p-2 text-sm text-destructive'>
              <p>Error: {error.message}</p>
              <Button
                size='sm'
                variant='ghost'
                onClick={() => reload()}
                className='mt-1'
              >
                <RefreshCw className='mr-2 h-3 w-3' />
                Retry
              </Button>
            </div>
          )}

          <form onSubmit={handleSubmit} className='flex gap-2'>
            <Textarea
              value={input}
              onChange={handleInputChange}
              placeholder='Type your message here...'
              className='min-h-[60px] flex-1 resize-none'
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSubmit(e)
                }
              }}
            />
            <div className='flex flex-col gap-2'>
              {isLoading ? (
                <Button
                  type='button'
                  size='icon'
                  variant='destructive'
                  onClick={stop}
                  aria-label='Stop'
                >
                  <Square className='h-4 w-4' />
                </Button>
              ) : (
                <Button
                  type='submit'
                  size='icon'
                  disabled={!input.trim()}
                  aria-label='Send'
                >
                  <Send className='h-4 w-4' />
                </Button>
              )}
            </div>
          </form>
        </Card>
      </div>
    </div>
  )
}
