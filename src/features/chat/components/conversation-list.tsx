/**
 * Conversation List Component
 *
 * Displays list of user's conversations
 */

import { useQuery } from '@tanstack/react-query'
import { MessageSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { supabase } from '@/lib/supabase'
import type { Conversation } from '@/types/database'
import { formatDistanceToNow } from 'date-fns'

interface ConversationListProps {
  selectedId?: string
  onSelect: (id: string) => void
}

export function ConversationList({
  selectedId,
  onSelect,
}: ConversationListProps) {
  const { data: conversations, isLoading } = useQuery({
    queryKey: ['conversations'],
    queryFn: async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .from('conversations')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_archived', false)
        .order('updated_at', { ascending: false })
        .limit(20)

      if (error) throw error
      return data as Conversation[]
    },
  })

  if (isLoading) {
    return (
      <div className='space-y-2'>
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className='h-16 w-full' />
        ))}
      </div>
    )
  }

  if (!conversations?.length) {
    return (
      <div className='flex h-full items-center justify-center text-center text-sm text-muted-foreground'>
        <p>No conversations yet</p>
      </div>
    )
  }

  return (
    <ScrollArea className='h-[calc(100vh-200px)]'>
      <div className='space-y-2'>
        {conversations.map((conversation) => (
          <Button
            key={conversation.id}
            variant={selectedId === conversation.id ? 'secondary' : 'ghost'}
            className={cn(
              'h-auto w-full justify-start p-3 text-left',
              selectedId === conversation.id && 'bg-secondary'
            )}
            onClick={() => onSelect(conversation.id)}
          >
            <MessageSquare className='mr-2 h-4 w-4 flex-shrink-0' />
            <div className='flex-1 overflow-hidden'>
              <p className='truncate font-medium'>{conversation.title}</p>
              <p className='text-xs text-muted-foreground'>
                {formatDistanceToNow(new Date(conversation.updated_at), {
                  addSuffix: true,
                })}
              </p>
            </div>
          </Button>
        ))}
      </div>
    </ScrollArea>
  )
}
