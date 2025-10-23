-- ============================================================================
-- SHADCN ADMIN AI - COMPREHENSIVE DATABASE SCHEMA
-- ============================================================================
-- This schema supports:
-- - Chat interface with message history
-- - Generative UI (v0 clone)
-- - Workflow/Agent builder
-- - App integrations
-- - MCP server connections
-- - User profiles and settings
-- ============================================================================

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- USER PROFILES
-- ============================================================================
-- Extends Supabase auth.users with additional profile information

CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  preferences JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- AI MODELS
-- ============================================================================
-- Available AI models from OpenRouter and other providers

CREATE TABLE IF NOT EXISTS public.ai_models (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  provider TEXT NOT NULL, -- 'openrouter', 'openai', 'anthropic', etc.
  model_id TEXT NOT NULL, -- e.g., 'anthropic/claude-3.5-sonnet'
  model_name TEXT NOT NULL,
  description TEXT,
  capabilities JSONB DEFAULT '{}'::jsonb, -- {chat: true, vision: true, tools: true}
  pricing JSONB DEFAULT '{}'::jsonb, -- {input: 0.003, output: 0.015}
  context_window INTEGER,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(provider, model_id)
);

-- User's preferred models
CREATE TABLE IF NOT EXISTS public.user_model_preferences (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  model_id UUID REFERENCES public.ai_models(id) ON DELETE CASCADE,
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, model_id)
);

-- ============================================================================
-- CONVERSATIONS & MESSAGES
-- ============================================================================
-- Chat interface data storage

CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'New Conversation',
  model_id UUID REFERENCES public.ai_models(id) ON DELETE SET NULL,
  system_prompt TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  is_archived BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID REFERENCES public.conversations(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system', 'tool')),
  content TEXT,
  tool_calls JSONB, -- Array of tool calls
  tool_results JSONB, -- Array of tool results
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- GENERATIVE UI
-- ============================================================================
-- v0 Clone - Store generated UI components

CREATE TABLE IF NOT EXISTS public.ui_generations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  conversation_id UUID REFERENCES public.conversations(id) ON DELETE SET NULL,
  prompt TEXT NOT NULL,
  model_id UUID REFERENCES public.ai_models(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'generating' CHECK (status IN ('generating', 'completed', 'failed')),
  error_message TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.ui_components (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  generation_id UUID REFERENCES public.ui_generations(id) ON DELETE CASCADE,
  component_type TEXT NOT NULL, -- 'react', 'html', 'markdown'
  component_name TEXT,
  code TEXT NOT NULL,
  props JSONB DEFAULT '{}'::jsonb,
  dependencies JSONB DEFAULT '[]'::jsonb, -- Array of npm packages needed
  preview_url TEXT,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- WORKFLOWS & AGENTS
-- ============================================================================
-- Workflow builder for creating multi-agent systems

CREATE TABLE IF NOT EXISTS public.workflows (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  is_template BOOLEAN DEFAULT false,
  is_public BOOLEAN DEFAULT false,
  tags TEXT[] DEFAULT '{}',
  config JSONB DEFAULT '{}'::jsonb, -- Global workflow configuration
  version INTEGER DEFAULT 1,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.workflow_nodes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workflow_id UUID REFERENCES public.workflows(id) ON DELETE CASCADE,
  node_type TEXT NOT NULL CHECK (node_type IN ('agent', 'tool', 'condition', 'loop', 'input', 'output', 'web_search', 'rag_query')),
  label TEXT NOT NULL,
  config JSONB DEFAULT '{}'::jsonb, -- Node-specific configuration
  position JSONB DEFAULT '{}'::jsonb, -- {x: 100, y: 200} for canvas positioning
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.workflow_edges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workflow_id UUID REFERENCES public.workflows(id) ON DELETE CASCADE,
  source_node_id UUID REFERENCES public.workflow_nodes(id) ON DELETE CASCADE,
  target_node_id UUID REFERENCES public.workflow_nodes(id) ON DELETE CASCADE,
  condition JSONB, -- Optional condition for conditional edges
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.workflow_executions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workflow_id UUID REFERENCES public.workflows(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'failed', 'cancelled')),
  input JSONB DEFAULT '{}'::jsonb,
  output JSONB,
  error_message TEXT,
  execution_log JSONB DEFAULT '[]'::jsonb, -- Array of execution steps
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.workflow_execution_steps (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  execution_id UUID REFERENCES public.workflow_executions(id) ON DELETE CASCADE,
  node_id UUID REFERENCES public.workflow_nodes(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('pending', 'running', 'completed', 'failed', 'skipped')),
  input JSONB,
  output JSONB,
  error_message TEXT,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- APP INTEGRATIONS
-- ============================================================================
-- Third-party app integrations for workflow tools

CREATE TABLE IF NOT EXISTS public.app_integrations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL, -- 'api', 'oauth', 'webhook'
  provider TEXT NOT NULL, -- 'github', 'slack', 'notion', etc.
  description TEXT,
  config JSONB DEFAULT '{}'::jsonb, -- Provider-specific configuration
  credentials JSONB, -- Encrypted credentials
  capabilities TEXT[] DEFAULT '{}', -- ['read', 'write', 'execute']
  is_enabled BOOLEAN DEFAULT true,
  last_used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, provider)
);

-- ============================================================================
-- MCP SERVERS
-- ============================================================================
-- Model Context Protocol server connections

CREATE TABLE IF NOT EXISTS public.mcp_servers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  url TEXT NOT NULL,
  auth_type TEXT DEFAULT 'none' CHECK (auth_type IN ('none', 'api_key', 'bearer', 'oauth')),
  auth_config JSONB DEFAULT '{}'::jsonb,
  capabilities JSONB DEFAULT '[]'::jsonb, -- Array of available tools/capabilities
  is_enabled BOOLEAN DEFAULT true,
  health_status TEXT DEFAULT 'unknown' CHECK (health_status IN ('unknown', 'healthy', 'degraded', 'down')),
  last_health_check TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.mcp_server_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mcp_server_id UUID REFERENCES public.mcp_servers(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL, -- 'request', 'response', 'error'
  request_data JSONB,
  response_data JSONB,
  error_message TEXT,
  duration_ms INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- RAG (Retrieval Augmented Generation) DOCUMENTS
-- ============================================================================
-- Document storage for RAG functionality in workflows

CREATE TABLE IF NOT EXISTS public.rag_collections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  embedding_model TEXT DEFAULT 'text-embedding-3-small',
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.rag_documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  collection_id UUID REFERENCES public.rag_collections(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  embedding vector(1536), -- OpenAI embedding dimension
  metadata JSONB DEFAULT '{}'::jsonb,
  source_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- FILE STORAGE METADATA
-- ============================================================================
-- Track files uploaded to Supabase Storage

CREATE TABLE IF NOT EXISTS public.file_uploads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size BIGINT,
  mime_type TEXT,
  bucket_name TEXT DEFAULT 'user-uploads',
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- INDEXES
-- ============================================================================

-- User profiles
CREATE INDEX idx_user_profiles_updated_at ON public.user_profiles(updated_at DESC);

-- Conversations
CREATE INDEX idx_conversations_user_id ON public.conversations(user_id);
CREATE INDEX idx_conversations_created_at ON public.conversations(created_at DESC);
CREATE INDEX idx_conversations_user_created ON public.conversations(user_id, created_at DESC);

-- Messages
CREATE INDEX idx_messages_conversation_id ON public.messages(conversation_id);
CREATE INDEX idx_messages_created_at ON public.messages(created_at DESC);
CREATE INDEX idx_messages_conversation_created ON public.messages(conversation_id, created_at ASC);

-- UI Generations
CREATE INDEX idx_ui_generations_user_id ON public.ui_generations(user_id);
CREATE INDEX idx_ui_generations_status ON public.ui_generations(status);
CREATE INDEX idx_ui_generations_created_at ON public.ui_generations(created_at DESC);

-- Workflows
CREATE INDEX idx_workflows_user_id ON public.workflows(user_id);
CREATE INDEX idx_workflows_status ON public.workflows(status);
CREATE INDEX idx_workflows_is_public ON public.workflows(is_public) WHERE is_public = true;
CREATE INDEX idx_workflows_tags ON public.workflows USING GIN(tags);

-- Workflow executions
CREATE INDEX idx_workflow_executions_workflow_id ON public.workflow_executions(workflow_id);
CREATE INDEX idx_workflow_executions_user_id ON public.workflow_executions(user_id);
CREATE INDEX idx_workflow_executions_status ON public.workflow_executions(status);
CREATE INDEX idx_workflow_executions_created_at ON public.workflow_executions(created_at DESC);

-- App integrations
CREATE INDEX idx_app_integrations_user_id ON public.app_integrations(user_id);
CREATE INDEX idx_app_integrations_provider ON public.app_integrations(provider);

-- MCP servers
CREATE INDEX idx_mcp_servers_user_id ON public.mcp_servers(user_id);
CREATE INDEX idx_mcp_servers_enabled ON public.mcp_servers(is_enabled) WHERE is_enabled = true;

-- RAG documents (for similarity search)
-- Note: Requires pgvector extension
-- CREATE INDEX idx_rag_documents_embedding ON public.rag_documents USING ivfflat (embedding vector_cosine_ops);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_models ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_model_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ui_generations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ui_components ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_edges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_executions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_execution_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mcp_servers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mcp_server_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rag_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rag_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.file_uploads ENABLE ROW LEVEL SECURITY;

-- User profiles: Users can only access their own profile
CREATE POLICY "Users can view their own profile" ON public.user_profiles
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON public.user_profiles
  FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert their own profile" ON public.user_profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- AI models: Everyone can read, only admins can modify
CREATE POLICY "Anyone can view active AI models" ON public.ai_models
  FOR SELECT USING (is_active = true);

-- User model preferences: Users manage their own preferences
CREATE POLICY "Users can manage their own model preferences" ON public.user_model_preferences
  FOR ALL USING (auth.uid() = user_id);

-- Conversations: Users can only access their own conversations
CREATE POLICY "Users can manage their own conversations" ON public.conversations
  FOR ALL USING (auth.uid() = user_id);

-- Messages: Users can access messages in their conversations
CREATE POLICY "Users can manage messages in their conversations" ON public.messages
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.conversations
      WHERE conversations.id = messages.conversation_id
      AND conversations.user_id = auth.uid()
    )
  );

-- UI Generations: Users can access their own generations
CREATE POLICY "Users can manage their own UI generations" ON public.ui_generations
  FOR ALL USING (auth.uid() = user_id);

-- UI Components: Users can access components from their generations
CREATE POLICY "Users can manage their own UI components" ON public.ui_components
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.ui_generations
      WHERE ui_generations.id = ui_components.generation_id
      AND ui_generations.user_id = auth.uid()
    )
  );

-- Workflows: Users can access their own workflows and public workflows
CREATE POLICY "Users can manage their own workflows" ON public.workflows
  FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can view public workflows" ON public.workflows
  FOR SELECT USING (is_public = true);

-- Workflow nodes: Users can access nodes in their workflows
CREATE POLICY "Users can manage nodes in their workflows" ON public.workflow_nodes
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.workflows
      WHERE workflows.id = workflow_nodes.workflow_id
      AND workflows.user_id = auth.uid()
    )
  );

-- Workflow edges: Users can access edges in their workflows
CREATE POLICY "Users can manage edges in their workflows" ON public.workflow_edges
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.workflows
      WHERE workflows.id = workflow_edges.workflow_id
      AND workflows.user_id = auth.uid()
    )
  );

-- Workflow executions: Users can access their own executions
CREATE POLICY "Users can manage their own workflow executions" ON public.workflow_executions
  FOR ALL USING (auth.uid() = user_id);

-- Workflow execution steps: Users can access steps in their executions
CREATE POLICY "Users can manage their execution steps" ON public.workflow_execution_steps
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.workflow_executions
      WHERE workflow_executions.id = workflow_execution_steps.execution_id
      AND workflow_executions.user_id = auth.uid()
    )
  );

-- App integrations: Users can only access their own integrations
CREATE POLICY "Users can manage their own app integrations" ON public.app_integrations
  FOR ALL USING (auth.uid() = user_id);

-- MCP servers: Users can only access their own MCP servers
CREATE POLICY "Users can manage their own MCP servers" ON public.mcp_servers
  FOR ALL USING (auth.uid() = user_id);

-- MCP server logs: Users can view logs for their servers
CREATE POLICY "Users can view their MCP server logs" ON public.mcp_server_logs
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.mcp_servers
      WHERE mcp_servers.id = mcp_server_logs.mcp_server_id
      AND mcp_servers.user_id = auth.uid()
    )
  );

-- RAG collections: Users can access their own collections
CREATE POLICY "Users can manage their own RAG collections" ON public.rag_collections
  FOR ALL USING (auth.uid() = user_id);

-- RAG documents: Users can access documents in their collections
CREATE POLICY "Users can manage documents in their collections" ON public.rag_documents
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.rag_collections
      WHERE rag_collections.id = rag_documents.collection_id
      AND rag_collections.user_id = auth.uid()
    )
  );

-- File uploads: Users can only access their own files
CREATE POLICY "Users can manage their own file uploads" ON public.file_uploads
  FOR ALL USING (auth.uid() = user_id);

-- ============================================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to relevant tables
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.ai_models
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.conversations
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.ui_generations
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.workflows
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.workflow_nodes
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.app_integrations
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.mcp_servers
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.rag_collections
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Function to auto-create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- END OF SCHEMA
-- ============================================================================
