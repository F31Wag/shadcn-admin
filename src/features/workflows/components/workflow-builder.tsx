/**
 * Workflow Builder Component
 *
 * Visual workflow builder for creating multi-agent systems
 */

'use client'

import { useState } from 'react'
import { Plus, Play, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { WorkflowCanvas } from './workflow-canvas'
import { WorkflowList } from './workflow-list'
import { cn } from '@/lib/utils'

interface WorkflowBuilderProps {
  className?: string
}

export function WorkflowBuilder({ className }: WorkflowBuilderProps) {
  const [selectedWorkflow, setSelectedWorkflow] = useState<string | null>(null)
  const [workflowName, setWorkflowName] = useState('New Workflow')

  return (
    <div
      className={cn('flex h-full gap-4', className)}
      data-testid='workflow-builder'
    >
      {/* Sidebar */}
      <aside className='w-64 flex-shrink-0'>
        <Card className='h-full p-4'>
          <div className='mb-4 flex items-center justify-between'>
            <h2 className='text-lg font-semibold'>Workflows</h2>
            <Button size='icon' variant='ghost' aria-label='New workflow'>
              <Plus className='h-4 w-4' />
            </Button>
          </div>
          <WorkflowList
            selectedId={selectedWorkflow}
            onSelect={setSelectedWorkflow}
          />
        </Card>
      </aside>

      {/* Main area */}
      <div className='flex flex-1 flex-col'>
        {/* Header */}
        <header className='mb-4 flex items-center gap-4'>
          <div className='flex-1'>
            <Label htmlFor='workflow-name'>Workflow Name</Label>
            <Input
              id='workflow-name'
              value={workflowName}
              onChange={(e) => setWorkflowName(e.target.value)}
              placeholder='Enter workflow name'
            />
          </div>
          <div className='flex gap-2 pt-6'>
            <Button variant='outline'>
              <Save className='mr-2 h-4 w-4' />
              Save
            </Button>
            <Button>
              <Play className='mr-2 h-4 w-4' />
              Run
            </Button>
          </div>
        </header>

        {/* Canvas */}
        <Card className='flex-1'>
          <WorkflowCanvas />
        </Card>
      </div>
    </div>
  )
}
