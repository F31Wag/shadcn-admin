import { createFileRoute, Outlet } from '@tanstack/react-router'
import { IconBrandSupabase } from '@tabler/icons-react'

export const Route = createFileRoute('/supabase/(auth)')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className='container grid h-svh flex-col items-center justify-center bg-primary-foreground lg:max-w-none lg:px-0'>
      <div className='mx-auto flex w-full flex-col justify-center space-y-2 sm:w-[480px] lg:p-8'>
        <div className='mb-4 flex items-center justify-center gap-2'>
          <IconBrandSupabase className='h-8 w-8 text-primary' />
          <h1 className='text-xl font-medium'>Supabase Auth</h1>
        </div>
        <Outlet />
      </div>
    </div>
  )
}
