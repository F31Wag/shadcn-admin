/**
 * UI Generation API Route
 *
 * Generates React UI components using AI
 */

import { generateText } from 'ai'
import { getModel } from '@/lib/openrouter'

export interface UIGenerateRequest {
  prompt: string
  model?: string
}

const SYSTEM_PROMPT = `You are an expert React developer. Generate clean, functional React components based on user descriptions.

Rules:
- Use TypeScript
- Use Tailwind CSS for styling
- Use shadcn/ui components when appropriate
- Make components self-contained and functional
- Include proper TypeScript types
- Follow React best practices
- Return ONLY the component code, no explanations

Available shadcn/ui components: Button, Card, Input, Label, Textarea, etc.`

export async function POST(request: Request) {
  try {
    const body: UIGenerateRequest = await request.json()
    const { prompt, model: modelId } = body

    if (!prompt) {
      return new Response(JSON.stringify({ error: 'Prompt is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const model = getModel(modelId)

    const { text } = await generateText({
      model,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: `Generate a React component: ${prompt}`,
        },
      ],
      temperature: 0.7,
    })

    // Extract code from markdown code blocks if present
    let code = text
    const codeBlockMatch = text.match(/```(?:tsx?|jsx?)?\n([\s\S]*?)```/)
    if (codeBlockMatch) {
      code = codeBlockMatch[1].trim()
    }

    return new Response(
      JSON.stringify({
        code,
        prompt,
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }
    )
  } catch (error) {
    console.error('UI generation error:', error)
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
