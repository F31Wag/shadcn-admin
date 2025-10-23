import { createFileRoute } from '@tanstack/react-router'
import { WorkflowBuilder } from '@/features/workflows/components/workflow-builder'

export const Route = createFileRoute('/_authenticated/workflows/')({
  component: WorkflowsPage,
})

function WorkflowsPage() {
  return (
    <div className='h-full p-6'>
      <WorkflowBuilder />
    </div>
  )
}
