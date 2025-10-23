import { createFileRoute } from '@tanstack/react-router'
import { MCPServersList } from '@/features/mcp/components/mcp-servers-list'

export const Route = createFileRoute('/_authenticated/mcp-servers/')({
  component: MCPServersPage,
})

function MCPServersPage() {
  return (
    <div className='p-6'>
      <MCPServersList />
    </div>
  )
}
