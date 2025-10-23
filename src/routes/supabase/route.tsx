import { createFileRoute, Outlet } from '@tanstack/react-router'
import { SupabaseAuthProvider } from '@/contexts/supabase-auth-context'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { IconInfoCircle } from '@tabler/icons-react'

export const Route = createFileRoute('/supabase')({
  component: RouteComponent,
})

function RouteComponent() {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    return (
      <div className='flex min-h-screen items-center justify-center p-4'>
        <Alert className='max-w-2xl'>
          <IconInfoCircle className='h-5 w-5' />
          <AlertTitle>Supabase Configuration Required</AlertTitle>
          <AlertDescription className='mt-2 space-y-2'>
            <p>
              To use Supabase authentication, you need to set up your
              environment variables:
            </p>
            <ol className='ml-4 list-decimal space-y-1'>
              <li>
                Create a Supabase project at{' '}
                <a
                  href='https://supabase.com'
                  target='_blank'
                  rel='noopener noreferrer'
                  className='font-medium underline'
                >
                  supabase.com
                </a>
              </li>
              <li>Add your project URL and anon key to .env file:</li>
            </ol>
            <pre className='mt-2 rounded bg-muted p-3 text-sm'>
              {`VITE_SUPABASE_URL=your-project-url\nVITE_SUPABASE_ANON_KEY=your-anon-key`}
            </pre>
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <SupabaseAuthProvider>
      <Outlet />
    </SupabaseAuthProvider>
  )
}
