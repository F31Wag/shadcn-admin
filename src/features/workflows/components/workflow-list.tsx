/**
 * Workflow List Component
 */

import { useQuery } from '@tanstack/react-query'
import { Network } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { supabase } from '@/lib/supabase'
import { cn } from '@/lib/utils'

interface WorkflowListProps {
  selectedId: string | null
  onSelect: (id: string) => void
}

export function WorkflowList({ selectedId, onSelect }: WorkflowListProps) {
  const { data: workflows, isLoading } = useQuery({
    queryKey: ['workflows'],
    queryFn: async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return []

      const { data } = await supabase
        .from('workflows')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false })

      return data || []
    },
  })

  if (isLoading) {
    return (
      <div className='space-y-2'>
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className='h-16 w-full' />
        ))}
      </div>
    )
  }

  if (!workflows?.length) {
    return (
      <div className='text-center text-sm text-muted-foreground'>
        No workflows yet
      </div>
    )
  }

  return (
    <ScrollArea className='h-[calc(100vh-200px)]'>
      <div className='space-y-2'>
        {workflows.map((workflow: any) => (
          <Button
            key={workflow.id}
            variant={selectedId === workflow.id ? 'secondary' : 'ghost'}
            className={cn(
              'h-auto w-full justify-start p-3 text-left',
              selectedId === workflow.id && 'bg-secondary'
            )}
            onClick={() => onSelect(workflow.id)}
          >
            <Network className='mr-2 h-4 w-4' />
            <span className='truncate'>{workflow.name}</span>
          </Button>
        ))}
      </div>
    </ScrollArea>
  )
}
