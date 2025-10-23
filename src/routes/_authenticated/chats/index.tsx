import { createFileRoute } from '@tanstack/react-router'
import { ChatInterface } from '@/features/chat/components/chat-interface'

export const Route = createFileRoute('/_authenticated/chats/')({
  component: ChatPage,
})

function ChatPage() {
  return (
    <div className='h-full p-6'>
      <ChatInterface />
    </div>
  )
}
