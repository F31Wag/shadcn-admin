/**
 * Component Preview
 *
 * Renders generated React components in an isolated preview
 */

import { Card } from '@/components/ui/card'
import { AlertCircle } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface ComponentPreviewProps {
  code: string
}

export function ComponentPreview({ code }: ComponentPreviewProps) {
  // In a real implementation, this would use a sandboxed iframe
  // or a safe code execution environment to render the component
  // For now, we'll show the code with a note

  return (
    <div className='space-y-4'>
      <Alert>
        <AlertCircle className='h-4 w-4' />
        <AlertDescription>
          Component preview is displayed below. In production, this would render
          in a sandboxed environment.
        </AlertDescription>
      </Alert>

      <Card className='p-6'>
        <div className='rounded-md border bg-background p-4'>
          <pre className='text-sm'>
            <code>{code}</code>
          </pre>
        </div>
      </Card>
    </div>
  )
}
