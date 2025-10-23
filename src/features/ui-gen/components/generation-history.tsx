/**
 * Generation History Component
 *
 * Displays list of previous UI generations
 */

import { useQuery } from '@tanstack/react-query'
import { Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { supabase } from '@/lib/supabase'
import type { UIGeneration } from '@/types/database'
import { formatDistanceToNow } from 'date-fns'

interface GenerationHistoryProps {
  onSelect: (code: string) => void
}

export function GenerationHistory({ onSelect }: GenerationHistoryProps) {
  const { data: generations, isLoading } = useQuery({
    queryKey: ['ui-generations'],
    queryFn: async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .from('ui_generations')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20)

      if (error) throw error
      return data as UIGeneration[]
    },
  })

  if (isLoading) {
    return (
      <div className='space-y-2'>
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className='h-20 w-full' />
        ))}
      </div>
    )
  }

  if (!generations?.length) {
    return (
      <div className='flex h-full items-center justify-center text-center text-sm text-muted-foreground'>
        <p>No generations yet</p>
      </div>
    )
  }

  return (
    <ScrollArea className='h-[calc(100vh-200px)]'>
      <div className='space-y-2'>
        {generations.map((generation) => (
          <Button
            key={generation.id}
            variant='ghost'
            className='h-auto w-full justify-start p-3 text-left'
            onClick={() => {
              // Load the component code
              // This would typically fetch from ui_components table
              onSelect('// Component code would be loaded here')
            }}
          >
            <Clock className='mr-2 h-4 w-4 flex-shrink-0' />
            <div className='flex-1 overflow-hidden'>
              <p className='truncate text-sm font-medium'>{generation.prompt}</p>
              <p className='text-xs text-muted-foreground'>
                {formatDistanceToNow(new Date(generation.created_at), {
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
