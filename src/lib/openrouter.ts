/**
 * OpenRouter API Integration
 *
 * This module provides the OpenRouter AI provider configuration
 * for use with the Vercel AI SDK.
 */

import { createOpenAI } from '@ai-sdk/openai'

// Get environment variables
const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY
const OPENROUTER_BASE_URL =
  import.meta.env.VITE_OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1'

if (!OPENROUTER_API_KEY) {
  console.warn(
    '⚠️ VITE_OPENROUTER_API_KEY is not set. AI features will not work. Please add it to your .env file.'
  )
}

/**
 * OpenRouter AI provider instance
 * Compatible with OpenAI SDK format via Vercel AI SDK
 */
export const openrouter = createOpenAI({
  apiKey: OPENROUTER_API_KEY,
  baseURL: OPENROUTER_BASE_URL,
})

/**
 * Popular OpenRouter models
 */
export const OPENROUTER_MODELS = {
  // Anthropic
  CLAUDE_35_SONNET: 'anthropic/claude-3.5-sonnet',
  CLAUDE_3_OPUS: 'anthropic/claude-3-opus',
  CLAUDE_3_SONNET: 'anthropic/claude-3-sonnet',
  CLAUDE_3_HAIKU: 'anthropic/claude-3-haiku',

  // OpenAI
  GPT_4_TURBO: 'openai/gpt-4-turbo',
  GPT_4O: 'openai/gpt-4o',
  GPT_4O_MINI: 'openai/gpt-4o-mini',
  GPT_35_TURBO: 'openai/gpt-3.5-turbo',

  // Google
  GEMINI_PRO_15: 'google/gemini-pro-1.5',
  GEMINI_FLASH_15: 'google/gemini-flash-1.5',

  // Meta
  LLAMA_31_405B: 'meta-llama/llama-3.1-405b-instruct',
  LLAMA_31_70B: 'meta-llama/llama-3.1-70b-instruct',

  // Mistral
  MISTRAL_LARGE: 'mistralai/mistral-large',
  MISTRAL_SMALL: 'mistralai/mistral-small',
} as const

/**
 * Default model to use
 */
export const DEFAULT_MODEL =
  import.meta.env.VITE_DEFAULT_AI_MODEL || OPENROUTER_MODELS.CLAUDE_35_SONNET

/**
 * Get a model instance from OpenRouter
 */
export function getModel(modelId: string = DEFAULT_MODEL) {
  return openrouter(modelId)
}

/**
 * Model categories for UI organization
 */
export const MODEL_CATEGORIES = {
  'Anthropic Claude': [
    OPENROUTER_MODELS.CLAUDE_35_SONNET,
    OPENROUTER_MODELS.CLAUDE_3_OPUS,
    OPENROUTER_MODELS.CLAUDE_3_SONNET,
    OPENROUTER_MODELS.CLAUDE_3_HAIKU,
  ],
  'OpenAI GPT': [
    OPENROUTER_MODELS.GPT_4_TURBO,
    OPENROUTER_MODELS.GPT_4O,
    OPENROUTER_MODELS.GPT_4O_MINI,
    OPENROUTER_MODELS.GPT_35_TURBO,
  ],
  'Google Gemini': [
    OPENROUTER_MODELS.GEMINI_PRO_15,
    OPENROUTER_MODELS.GEMINI_FLASH_15,
  ],
  'Meta Llama': [
    OPENROUTER_MODELS.LLAMA_31_405B,
    OPENROUTER_MODELS.LLAMA_31_70B,
  ],
  Mistral: [OPENROUTER_MODELS.MISTRAL_LARGE, OPENROUTER_MODELS.MISTRAL_SMALL],
} as const

/**
 * Model display names
 */
export const MODEL_NAMES: Record<string, string> = {
  [OPENROUTER_MODELS.CLAUDE_35_SONNET]: 'Claude 3.5 Sonnet',
  [OPENROUTER_MODELS.CLAUDE_3_OPUS]: 'Claude 3 Opus',
  [OPENROUTER_MODELS.CLAUDE_3_SONNET]: 'Claude 3 Sonnet',
  [OPENROUTER_MODELS.CLAUDE_3_HAIKU]: 'Claude 3 Haiku',
  [OPENROUTER_MODELS.GPT_4_TURBO]: 'GPT-4 Turbo',
  [OPENROUTER_MODELS.GPT_4O]: 'GPT-4o',
  [OPENROUTER_MODELS.GPT_4O_MINI]: 'GPT-4o Mini',
  [OPENROUTER_MODELS.GPT_35_TURBO]: 'GPT-3.5 Turbo',
  [OPENROUTER_MODELS.GEMINI_PRO_15]: 'Gemini Pro 1.5',
  [OPENROUTER_MODELS.GEMINI_FLASH_15]: 'Gemini Flash 1.5',
  [OPENROUTER_MODELS.LLAMA_31_405B]: 'Llama 3.1 405B',
  [OPENROUTER_MODELS.LLAMA_31_70B]: 'Llama 3.1 70B',
  [OPENROUTER_MODELS.MISTRAL_LARGE]: 'Mistral Large',
  [OPENROUTER_MODELS.MISTRAL_SMALL]: 'Mistral Small',
}

/**
 * Check if OpenRouter is configured
 */
export function isOpenRouterConfigured(): boolean {
  return !!OPENROUTER_API_KEY
}
