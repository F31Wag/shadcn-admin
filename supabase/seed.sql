-- ============================================================================
-- SEED DATA FOR SHADCN ADMIN AI
-- ============================================================================

-- ============================================================================
-- AI MODELS (OpenRouter Models)
-- ============================================================================

INSERT INTO public.ai_models (provider, model_id, model_name, description, capabilities, pricing, context_window, is_active) VALUES
-- Anthropic Models
('openrouter', 'anthropic/claude-3.5-sonnet', 'Claude 3.5 Sonnet', 'Most intelligent model with best performance on complex tasks',
 '{"chat": true, "vision": true, "tools": true, "streaming": true}'::jsonb,
 '{"input": 0.003, "output": 0.015}'::jsonb, 200000, true),

('openrouter', 'anthropic/claude-3-opus', 'Claude 3 Opus', 'Powerful model for complex analysis and creative tasks',
 '{"chat": true, "vision": true, "tools": true, "streaming": true}'::jsonb,
 '{"input": 0.015, "output": 0.075}'::jsonb, 200000, true),

('openrouter', 'anthropic/claude-3-sonnet', 'Claude 3 Sonnet', 'Balanced intelligence and speed',
 '{"chat": true, "vision": true, "tools": true, "streaming": true}'::jsonb,
 '{"input": 0.003, "output": 0.015}'::jsonb, 200000, true),

('openrouter', 'anthropic/claude-3-haiku', 'Claude 3 Haiku', 'Fast and cost-effective for simple tasks',
 '{"chat": true, "vision": true, "tools": true, "streaming": true}'::jsonb,
 '{"input": 0.00025, "output": 0.00125}'::jsonb, 200000, true),

-- OpenAI Models
('openrouter', 'openai/gpt-4-turbo', 'GPT-4 Turbo', 'Latest GPT-4 model with improved performance',
 '{"chat": true, "vision": true, "tools": true, "streaming": true}'::jsonb,
 '{"input": 0.01, "output": 0.03}'::jsonb, 128000, true),

('openrouter', 'openai/gpt-4o', 'GPT-4o', 'Multimodal flagship model with vision capabilities',
 '{"chat": true, "vision": true, "tools": true, "streaming": true}'::jsonb,
 '{"input": 0.005, "output": 0.015}'::jsonb, 128000, true),

('openrouter', 'openai/gpt-4o-mini', 'GPT-4o Mini', 'Affordable and fast small model',
 '{"chat": true, "tools": true, "streaming": true}'::jsonb,
 '{"input": 0.00015, "output": 0.0006}'::jsonb, 128000, true),

('openrouter', 'openai/gpt-3.5-turbo', 'GPT-3.5 Turbo', 'Fast and cost-effective model',
 '{"chat": true, "tools": true, "streaming": true}'::jsonb,
 '{"input": 0.0005, "output": 0.0015}'::jsonb, 16385, true),

-- Google Models
('openrouter', 'google/gemini-pro-1.5', 'Gemini Pro 1.5', 'Google\'s advanced multimodal model',
 '{"chat": true, "vision": true, "tools": true, "streaming": true}'::jsonb,
 '{"input": 0.00125, "output": 0.005}'::jsonb, 1000000, true),

('openrouter', 'google/gemini-flash-1.5', 'Gemini Flash 1.5', 'Fast and efficient multimodal model',
 '{"chat": true, "vision": true, "tools": true, "streaming": true}'::jsonb,
 '{"input": 0.000075, "output": 0.0003}'::jsonb, 1000000, true),

-- Meta Models
('openrouter', 'meta-llama/llama-3.1-405b-instruct', 'Llama 3.1 405B', 'Meta\'s largest open model',
 '{"chat": true, "tools": true, "streaming": true}'::jsonb,
 '{"input": 0.002, "output": 0.002}'::jsonb, 128000, true),

('openrouter', 'meta-llama/llama-3.1-70b-instruct', 'Llama 3.1 70B', 'Powerful open source model',
 '{"chat": true, "tools": true, "streaming": true}'::jsonb,
 '{"input": 0.0004, "output": 0.0004}'::jsonb, 128000, true),

-- Mistral Models
('openrouter', 'mistralai/mistral-large', 'Mistral Large', 'Flagship model for complex tasks',
 '{"chat": true, "tools": true, "streaming": true}'::jsonb,
 '{"input": 0.004, "output": 0.012}'::jsonb, 128000, true),

('openrouter', 'mistralai/mistral-small', 'Mistral Small', 'Cost-effective model for simple tasks',
 '{"chat": true, "tools": true, "streaming": true}'::jsonb,
 '{"input": 0.001, "output": 0.003}'::jsonb, 32000, true)

ON CONFLICT (provider, model_id) DO UPDATE SET
  model_name = EXCLUDED.model_name,
  description = EXCLUDED.description,
  capabilities = EXCLUDED.capabilities,
  pricing = EXCLUDED.pricing,
  context_window = EXCLUDED.context_window,
  is_active = EXCLUDED.is_active,
  updated_at = NOW();

-- ============================================================================
-- SAMPLE WORKFLOW TEMPLATES
-- ============================================================================

-- Note: These are templates that will be copied for each user
-- You can create your own workflows after signup

DO $$
DECLARE
  v_workflow_id UUID;
  v_input_node_id UUID;
  v_agent_node_id UUID;
  v_search_node_id UUID;
  v_output_node_id UUID;
BEGIN
  -- Create a sample public workflow template (not tied to any user initially)
  -- Users can clone this template when they sign up

  -- Research Assistant Workflow
  INSERT INTO public.workflows (
    user_id,
    name,
    description,
    is_template,
    is_public,
    tags,
    config,
    status
  ) VALUES (
    NULL, -- Template, no specific user
    'Research Assistant',
    'Multi-agent workflow for comprehensive research with web search and summarization',
    true,
    true,
    ARRAY['research', 'web-search', 'summarization'],
    '{"max_iterations": 5, "timeout_seconds": 300}'::jsonb,
    'published'
  ) RETURNING id INTO v_workflow_id;

  -- Create workflow nodes
  INSERT INTO public.workflow_nodes (workflow_id, node_type, label, config, position)
  VALUES
    (v_workflow_id, 'input', 'Research Topic',
     '{"schema": {"type": "object", "properties": {"topic": {"type": "string"}}}}'::jsonb,
     '{"x": 100, "y": 100}'::jsonb)
  RETURNING id INTO v_input_node_id;

  INSERT INTO public.workflow_nodes (workflow_id, node_type, label, config, position)
  VALUES
    (v_workflow_id, 'web_search', 'Search Web',
     '{"max_results": 10, "search_engine": "tavily"}'::jsonb,
     '{"x": 300, "y": 100}'::jsonb)
  RETURNING id INTO v_search_node_id;

  INSERT INTO public.workflow_nodes (workflow_id, node_type, label, config, position)
  VALUES
    (v_workflow_id, 'agent', 'Summarize Findings',
     '{"model": "anthropic/claude-3.5-sonnet", "system_prompt": "You are a research assistant. Summarize the search results concisely."}'::jsonb,
     '{"x": 500, "y": 100}'::jsonb)
  RETURNING id INTO v_agent_node_id;

  INSERT INTO public.workflow_nodes (workflow_id, node_type, label, config, position)
  VALUES
    (v_workflow_id, 'output', 'Final Report',
     '{"format": "markdown"}'::jsonb,
     '{"x": 700, "y": 100}'::jsonb)
  RETURNING id INTO v_output_node_id;

  -- Create edges
  INSERT INTO public.workflow_edges (workflow_id, source_node_id, target_node_id)
  VALUES
    (v_workflow_id, v_input_node_id, v_search_node_id),
    (v_workflow_id, v_search_node_id, v_agent_node_id),
    (v_workflow_id, v_agent_node_id, v_output_node_id);

END $$;

-- ============================================================================
-- SAMPLE APP INTEGRATIONS (TEMPLATES)
-- ============================================================================

-- Note: These are example integrations users can enable
-- Actual credentials must be added by each user

COMMENT ON TABLE public.app_integrations IS
'App integrations available for workflows. Users need to configure their own credentials.';

-- ============================================================================
-- SAMPLE RAG COLLECTION (For testing)
-- ============================================================================

COMMENT ON TABLE public.rag_collections IS
'RAG collections store document embeddings for semantic search in workflows.';

-- ============================================================================
-- END OF SEED DATA
-- ============================================================================
