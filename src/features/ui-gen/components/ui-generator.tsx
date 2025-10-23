/**
 * UI Generator Component (v0 Clone)
 *
 * Generates React UI components using AI
 */

'use client'

import { useState } from 'react'
import { Sparkles, Code, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ModelSelector } from '@/components/ai/model-selector'
import { useAIModel } from '@/hooks/use-ai-model'
import { GenerationHistory } from './generation-history'
import { ComponentPreview } from './component-preview'
import { useMutation } from '@tanstack/react-query'
import { cn } from '@/lib/utils'

interface UIGeneratorProps {
  className?: string
}

export function UIGenerator({ className }: UIGeneratorProps) {
  const { selectedModel, changeModel } = useAIModel()
  const [prompt, setPrompt] = useState('')
  const [generatedCode, setGeneratedCode] = useState('')
  const [activeTab, setActiveTab] = useState<'preview' | 'code'>('preview')

  const generateMutation = useMutation({
    mutationFn: async (prompt: string) => {
      const response = await fetch('/api/ui-generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, model: selectedModel }),
      })

      if (!response.ok) throw new Error('Generation failed')

      const data = await response.json()
      return data
    },
    onSuccess: (data) => {
      setGeneratedCode(data.code)
      setActiveTab('preview')
    },
  })

  const handleGenerate = () => {
    if (!prompt.trim()) return
    generateMutation.mutate(prompt)
  }

  return (
    <div
      className={cn('flex h-full gap-4', className)}
      data-testid='ui-generator'
    >
      {/* Sidebar with history */}
      <aside className='w-64 flex-shrink-0'>
        <Card className='h-full p-4'>
          <h2 className='mb-4 text-lg font-semibold'>Recent Generations</h2>
          <GenerationHistory onSelect={(code) => setGeneratedCode(code)} />
        </Card>
      </aside>

      {/* Main generation area */}
      <div className='flex flex-1 flex-col'>
        {/* Header with model selector */}
        <header className='mb-4 flex items-center justify-between'>
          <div className='flex items-center gap-2'>
            <Sparkles className='h-6 w-6 text-primary' />
            <h1 className='text-2xl font-bold'>UI Generator</h1>
          </div>
          <div className='w-64' data-testid='model-selector'>
            <ModelSelector value={selectedModel} onChange={changeModel} />
          </div>
        </header>

        {/* Input area */}
        <Card className='mb-4 p-4'>
          <Textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder='Describe the UI you want to generate... (e.g., "Create a card with a user profile including avatar, name, and bio")'
            className='mb-4 min-h-[100px] resize-none'
          />
          <Button
            onClick={handleGenerate}
            disabled={!prompt.trim() || generateMutation.isPending}
            className='w-full'
          >
            {generateMutation.isPending ? (
              <>Generating...</>
            ) : (
              <>
                <Sparkles className='mr-2 h-4 w-4' />
                Generate
              </>
            )}
          </Button>
        </Card>

        {/* Preview/Code tabs */}
        <Card className='flex-1' data-testid='preview-area'>
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
            <div className='border-b p-2'>
              <TabsList>
                <TabsTrigger value='preview'>
                  <Eye className='mr-2 h-4 w-4' />
                  Preview
                </TabsTrigger>
                <TabsTrigger value='code'>
                  <Code className='mr-2 h-4 w-4' />
                  Code
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value='preview' className='p-4'>
              {generatedCode ? (
                <ComponentPreview code={generatedCode} />
              ) : (
                <div className='flex h-full items-center justify-center text-muted-foreground'>
                  <p>Generated components will appear here</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value='code' className='p-4'>
              {generatedCode ? (
                <pre className='overflow-auto rounded-md bg-muted p-4'>
                  <code>{generatedCode}</code>
                </pre>
              ) : (
                <div className='flex h-full items-center justify-center text-muted-foreground'>
                  <p>Generated code will appear here</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </div>
  )
}
