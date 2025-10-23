/**
 * MCP Servers List Component
 *
 * CRUD interface for MCP server connections
 */

'use client'

import { useState } from 'react'
import { Plus, Server, Edit, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { MCPServer } from '@/types/database'

export function MCPServersList() {
  const { data: servers, isLoading } = useQuery({
    queryKey: ['mcp-servers'],
    queryFn: async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return []

      const { data } = await supabase
        .from('mcp_servers')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      return (data || []) as MCPServer[]
    },
  })

  return (
    <div data-testid='mcp-servers-list'>
      <div className='mb-6 flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold'>MCP Servers</h1>
          <p className='text-muted-foreground'>
            Manage Model Context Protocol server connections
          </p>
        </div>
        <Button>
          <Plus className='mr-2 h-4 w-4' />
          Add Server
        </Button>
      </div>

      <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-3'>
        {servers?.map((server) => (
          <Card key={server.id} className='p-6'>
            <div className='mb-4 flex items-start justify-between'>
              <div className='flex items-center gap-2'>
                <Server className='h-5 w-5 text-primary' />
                <h3 className='font-semibold'>{server.name}</h3>
              </div>
              <Badge
                variant={server.is_enabled ? 'default' : 'secondary'}
              >
                {server.is_enabled ? 'Enabled' : 'Disabled'}
              </Badge>
            </div>

            <p className='mb-4 text-sm text-muted-foreground'>
              {server.description || 'No description'}
            </p>

            <div className='mb-4 text-xs text-muted-foreground'>
              <p className='truncate'>URL: {server.url}</p>
              <p>Status: {server.health_status}</p>
            </div>

            <div className='flex gap-2'>
              <Button size='sm' variant='outline' className='flex-1'>
                <Edit className='mr-2 h-3 w-3' />
                Edit
              </Button>
              <Button size='sm' variant='outline'>
                <Trash2 className='h-3 w-3' />
              </Button>
            </div>
          </Card>
        ))}

        {!servers?.length && !isLoading && (
          <Card className='col-span-full p-12 text-center'>
            <Server className='mx-auto mb-4 h-12 w-12 text-muted-foreground' />
            <h3 className='mb-2 text-lg font-semibold'>No MCP servers yet</h3>
            <p className='mb-4 text-sm text-muted-foreground'>
              Add your first MCP server to get started
            </p>
            <Button>
              <Plus className='mr-2 h-4 w-4' />
              Add Server
            </Button>
          </Card>
        )}
      </div>
    </div>
  )
}
