import { createFileRoute } from '@tanstack/react-router'
import { useSupabaseAuth } from '@/contexts/supabase-auth-context'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { IconBrandSupabase, IconLoader2, IconLogout } from '@tabler/icons-react'

export const Route = createFileRoute('/supabase/_authenticated/user-management')(
  {
    component: UserManagementPage,
  }
)

function UserManagementPage() {
  const { user, loading, signOut } = useSupabaseAuth()
  const navigate = Route.useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate({ to: '/supabase/sign-in' })
  }

  if (loading) {
    return (
      <div className='flex min-h-[400px] items-center justify-center'>
        <IconLoader2 className='h-8 w-8 animate-spin text-muted-foreground' />
      </div>
    )
  }

  if (!user) {
    navigate({ to: '/supabase/sign-in' })
    return null
  }

  const initials =
    user.email
      ?.split('@')[0]
      .slice(0, 2)
      .toUpperCase() || 'U'

  return (
    <div className='flex flex-1 flex-col gap-4 p-4 pt-0'>
      <div className='flex items-center justify-between'>
        <div />
        <div className='ml-auto flex items-center space-x-4'>
          <Button variant='destructive' size='sm' onClick={handleSignOut}>
            <IconLogout className='mr-2 h-4 w-4' />
            Sign Out
          </Button>
        </div>
      </div>
      <div>
        <div className='mb-2 flex items-center justify-between space-y-2'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>
              User Management
            </h1>
            <p className='text-muted-foreground'>
              Manage your account with Supabase Authentication
            </p>
          </div>
        </div>
        <Separator className='my-4' />

        <div className='space-y-4'>
          <Card>
            <CardHeader>
              <div className='flex items-center gap-4'>
                <Avatar className='h-16 w-16'>
                  <AvatarFallback className='text-lg'>
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle>Your Account</CardTitle>
                  <CardDescription>
                    Authenticated with Supabase
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='grid gap-2'>
                <div className='text-sm font-medium text-muted-foreground'>
                  Email
                </div>
                <div className='text-sm'>{user.email}</div>
              </div>
              <div className='grid gap-2'>
                <div className='text-sm font-medium text-muted-foreground'>
                  User ID
                </div>
                <div className='font-mono text-xs'>{user.id}</div>
              </div>
              <div className='grid gap-2'>
                <div className='text-sm font-medium text-muted-foreground'>
                  Created At
                </div>
                <div className='text-sm'>
                  {new Date(user.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className='flex items-center gap-2'>
                <IconBrandSupabase className='h-5 w-5 text-primary' />
                <CardTitle>About Supabase Auth</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className='text-sm text-muted-foreground'>
                This demo uses Supabase Authentication with the Supabase Auth UI
                component library. Supabase provides a complete authentication
                system with support for email/password, magic links, OAuth
                providers, and more.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
