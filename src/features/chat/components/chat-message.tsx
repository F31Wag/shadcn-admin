/**
 * Chat Message Component
 *
 * Displays a single message in the chat interface
 */

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'
import ReactMarkdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'

interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
}

interface ChatMessageProps {
  message: Message
  isLoading?: boolean
}

export function ChatMessage({ message, isLoading = false }: ChatMessageProps) {
  const isUser = message.role === 'user'
  const isSystem = message.role === 'system'

  if (isSystem) {
    return (
      <div className='flex justify-center'>
        <div className='rounded-md bg-muted px-3 py-1 text-xs text-muted-foreground'>
          {message.content}
        </div>
      </div>
    )
  }

  return (
    <div
      className={cn('flex gap-3', isUser && 'flex-row-reverse')}
      data-testid='chat-message'
    >
      <Avatar className='h-8 w-8'>
        {isUser ? (
          <>
            <AvatarFallback>U</AvatarFallback>
          </>
        ) : (
          <>
            <AvatarFallback>AI</AvatarFallback>
          </>
        )}
      </Avatar>

      <div
        className={cn(
          'max-w-[80%] rounded-lg px-4 py-2',
          isUser
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted text-foreground',
          isLoading && 'animate-pulse'
        )}
      >
        {isLoading ? (
          <div className='flex gap-1'>
            <div className='h-2 w-2 animate-bounce rounded-full bg-current [animation-delay:-0.3s]'></div>
            <div className='h-2 w-2 animate-bounce rounded-full bg-current [animation-delay:-0.15s]'></div>
            <div className='h-2 w-2 animate-bounce rounded-full bg-current'></div>
          </div>
        ) : (
          <div className='prose prose-sm dark:prose-invert max-w-none'>
            <ReactMarkdown
              components={{
                code({ node, className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || '')
                  const inline = !match

                  return inline ? (
                    <code
                      className='rounded bg-muted px-1 py-0.5 font-mono text-sm'
                      {...props}
                    >
                      {children}
                    </code>
                  ) : (
                    <SyntaxHighlighter
                      style={oneDark}
                      language={match[1]}
                      PreTag='div'
                      {...(props as any)}
                    >
                      {String(children).replace(/\n$/, '')}
                    </SyntaxHighlighter>
                  )
                },
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  )
}
