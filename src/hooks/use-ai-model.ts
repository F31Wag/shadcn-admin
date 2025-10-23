/**
 * Hook for managing AI model selection
 */

import { useState, useCallback, useEffect } from 'react'
import { DEFAULT_MODEL, MODEL_NAMES } from '@/lib/openrouter'

const MODEL_STORAGE_KEY = 'selected-ai-model'

export interface AIModelSelection {
  modelId: string
  modelName: string
}

export function useAIModel() {
  const [selectedModel, setSelectedModel] = useState<string>(() => {
    // Try to load from localStorage
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(MODEL_STORAGE_KEY)
      return saved || DEFAULT_MODEL
    }
    return DEFAULT_MODEL
  })

  // Save to localStorage when changed
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(MODEL_STORAGE_KEY, selectedModel)
    }
  }, [selectedModel])

  const changeModel = useCallback((modelId: string) => {
    setSelectedModel(modelId)
  }, [])

  const modelName = MODEL_NAMES[selectedModel] || selectedModel

  return {
    selectedModel,
    modelName,
    changeModel,
  }
}
