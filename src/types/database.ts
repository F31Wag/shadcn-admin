/**
 * Database Types
 *
 * TypeScript types for Supabase database tables
 */

export interface UserProfile {
  id: string
  full_name: string | null
  avatar_url: string | null
  bio: string | null
  preferences: Record<string, any>
  created_at: string
  updated_at: string
}

export interface AIModel {
  id: string
  provider: string
  model_id: string
  model_name: string
  description: string | null
  capabilities: {
    chat?: boolean
    vision?: boolean
    tools?: boolean
    streaming?: boolean
  }
  pricing: {
    input?: number
    output?: number
  }
  context_window: number | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Conversation {
  id: string
  user_id: string
  title: string
  model_id: string | null
  system_prompt: string | null
  metadata: Record<string, any>
  is_archived: boolean
  created_at: string
  updated_at: string
}

export interface Message {
  id: string
  conversation_id: string
  role: 'user' | 'assistant' | 'system' | 'tool'
  content: string | null
  tool_calls: any[] | null
  tool_results: any[] | null
  metadata: Record<string, any>
  created_at: string
}

export interface UIGeneration {
  id: string
  user_id: string
  conversation_id: string | null
  prompt: string
  model_id: string | null
  status: 'generating' | 'completed' | 'failed'
  error_message: string | null
  metadata: Record<string, any>
  created_at: string
  updated_at: string
}

export interface UIComponent {
  id: string
  generation_id: string
  component_type: string
  component_name: string | null
  code: string
  props: Record<string, any>
  dependencies: string[]
  preview_url: string | null
  order_index: number
  created_at: string
}

export interface Workflow {
  id: string
  user_id: string | null
  name: string
  description: string | null
  is_template: boolean
  is_public: boolean
  tags: string[]
  config: Record<string, any>
  version: number
  status: 'draft' | 'published' | 'archived'
  created_at: string
  updated_at: string
}

export interface WorkflowNode {
  id: string
  workflow_id: string
  node_type:
    | 'agent'
    | 'tool'
    | 'condition'
    | 'loop'
    | 'input'
    | 'output'
    | 'web_search'
    | 'rag_query'
  label: string
  config: Record<string, any>
  position: { x: number; y: number }
  created_at: string
  updated_at: string
}

export interface WorkflowEdge {
  id: string
  workflow_id: string
  source_node_id: string
  target_node_id: string
  condition: Record<string, any> | null
  created_at: string
}

export interface WorkflowExecution {
  id: string
  workflow_id: string
  user_id: string
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled'
  input: Record<string, any>
  output: Record<string, any> | null
  error_message: string | null
  execution_log: any[]
  started_at: string | null
  completed_at: string | null
  created_at: string
}

export interface AppIntegration {
  id: string
  user_id: string
  name: string
  type: string
  provider: string
  description: string | null
  config: Record<string, any>
  credentials: Record<string, any> | null
  capabilities: string[]
  is_enabled: boolean
  last_used_at: string | null
  created_at: string
  updated_at: string
}

export interface MCPServer {
  id: string
  user_id: string
  name: string
  description: string | null
  url: string
  auth_type: 'none' | 'api_key' | 'bearer' | 'oauth'
  auth_config: Record<string, any>
  capabilities: any[]
  is_enabled: boolean
  health_status: 'unknown' | 'healthy' | 'degraded' | 'down'
  last_health_check: string | null
  created_at: string
  updated_at: string
}

export interface RAGCollection {
  id: string
  user_id: string
  name: string
  description: string | null
  embedding_model: string
  metadata: Record<string, any>
  created_at: string
  updated_at: string
}

export interface RAGDocument {
  id: string
  collection_id: string
  content: string
  embedding: number[] | null
  metadata: Record<string, any>
  source_url: string | null
  created_at: string
}

export interface FileUpload {
  id: string
  user_id: string
  storage_path: string
  file_name: string
  file_size: number | null
  mime_type: string | null
  bucket_name: string
  metadata: Record<string, any>
  created_at: string
}
