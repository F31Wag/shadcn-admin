/**
 * Chat API Route Handler
 *
 * Handles streaming chat completions using Vercel AI SDK
 * Compatible with Vite through API middleware
 */

import { streamText } from 'ai'
import { getModel } from '@/lib/openrouter'

export interface ChatRequest {
  messages: Array<{
    role: 'user' | 'assistant' | 'system'
    content: string
  }>
  model?: string
  conversationId?: string
}

export async function POST(request: Request) {
  try {
    const body: ChatRequest = await request.json()
    const { messages, model: modelId, conversationId } = body

    // Get the AI model
    const model = getModel(modelId)

    // Create streaming response
    const result = await streamText({
      model,
      messages,
      async onFinish({ text, finishReason, usage }) {
        // Save message to Supabase
        console.log('Message finished:', {
          text,
          finishReason,
          usage,
          conversationId,
        })

        // TODO: Implement Supabase saving logic
        // This would save both user message and assistant response
      },
    })

    // Return streaming response
    return result.toDataStreamResponse()
  } catch (error) {
    console.error('Chat API error:', error)
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Unknown error',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    )
  }
}
