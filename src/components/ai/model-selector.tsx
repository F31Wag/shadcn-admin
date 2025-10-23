/**
 * AI Model Selector Component
 *
 * Allows users to select which AI model to use for their requests
 */

import { Check, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { MODEL_CATEGORIES, MODEL_NAMES } from '@/lib/openrouter'
import { cn } from '@/lib/utils'

interface ModelSelectorProps {
  value: string
  onChange: (modelId: string) => void
  className?: string
}

export function ModelSelector({
  value,
  onChange,
  className,
}: ModelSelectorProps) {
  const [open, setOpen] = useState(false)

  const selectedModelName = MODEL_NAMES[value] || value

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant='outline'
          role='combobox'
          aria-expanded={open}
          className={cn('w-full justify-between', className)}
        >
          <span className='truncate'>{selectedModelName}</span>
          <ChevronDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-[300px] p-0'>
        <Command>
          <CommandInput placeholder='Search models...' />
          <CommandList>
            <CommandEmpty>No model found.</CommandEmpty>
            {Object.entries(MODEL_CATEGORIES).map(([category, models]) => (
              <CommandGroup key={category} heading={category}>
                {models.map((modelId) => (
                  <CommandItem
                    key={modelId}
                    value={modelId}
                    onSelect={() => {
                      onChange(modelId)
                      setOpen(false)
                    }}
                  >
                    <Check
                      className={cn(
                        'mr-2 h-4 w-4',
                        value === modelId ? 'opacity-100' : 'opacity-0'
                      )}
                    />
                    {MODEL_NAMES[modelId]}
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

// Add missing import
import { useState } from 'react'
