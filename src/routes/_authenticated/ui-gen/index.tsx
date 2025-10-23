import { createFileRoute } from '@tanstack/react-router'
import { UIGenerator } from '@/features/ui-gen/components/ui-generator'

export const Route = createFileRoute('/_authenticated/ui-gen/')({
  component: UIGenPage,
})

function UIGenPage() {
  return (
    <div className='h-full p-6'>
      <UIGenerator />
    </div>
  )
}
