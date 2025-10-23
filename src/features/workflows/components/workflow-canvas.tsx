/**
 * Workflow Canvas Component
 *
 * Canvas for visually building workflows
 */

import { Card } from '@/components/ui/card'

export function WorkflowCanvas() {
  return (
    <div className='relative h-full w-full bg-muted/20 p-4' data-testid='workflow-canvas'>
      <div className='flex h-full items-center justify-center text-muted-foreground'>
        <div className='text-center'>
          <p className='mb-2 text-lg font-medium'>Workflow Canvas</p>
          <p className='text-sm'>
            Drag and drop nodes to build your workflow
          </p>
          <p className='mt-4 text-xs'>
            (Visual flow editor would be implemented here using a library like ReactFlow)
          </p>
        </div>
      </div>
    </div>
  )
}
