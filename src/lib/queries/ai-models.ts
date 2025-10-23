/**
 * Supabase Queries for AI Models
 */

import { supabase } from '@/lib/supabase'
import type { AIModel } from '@/types/database'

/**
 * Get all active AI models
 */
export async function getAIModels() {
  const { data, error } = await supabase
    .from('ai_models')
    .select('*')
    .eq('is_active', true)
    .order('provider', { ascending: true })
    .order('model_name', { ascending: true })

  if (error) throw error
  return data as AIModel[]
}

/**
 * Get a specific AI model by ID
 */
export async function getAIModel(id: string) {
  const { data, error } = await supabase
    .from('ai_models')
    .select('*')
    .eq('id', id)
    .single()

  if (error) throw error
  return data as AIModel
}

/**
 * Get AI model by provider and model_id
 */
export async function getAIModelByProviderId(
  provider: string,
  modelId: string
) {
  const { data, error } = await supabase
    .from('ai_models')
    .select('*')
    .eq('provider', provider)
    .eq('model_id', modelId)
    .single()

  if (error) throw error
  return data as AIModel
}

/**
 * Get user's preferred models
 */
export async function getUserModelPreferences(userId: string) {
  const { data, error } = await supabase
    .from('user_model_preferences')
    .select(
      `
      *,
      ai_models (*)
    `
    )
    .eq('user_id', userId)

  if (error) throw error
  return data
}

/**
 * Set user's default model
 */
export async function setDefaultModel(userId: string, modelId: string) {
  // First, unset any existing default
  await supabase
    .from('user_model_preferences')
    .update({ is_default: false })
    .eq('user_id', userId)

  // Then set the new default
  const { data, error } = await supabase
    .from('user_model_preferences')
    .upsert(
      {
        user_id: userId,
        model_id: modelId,
        is_default: true,
      },
      {
        onConflict: 'user_id,model_id',
      }
    )
    .select()
    .single()

  if (error) throw error
  return data
}
