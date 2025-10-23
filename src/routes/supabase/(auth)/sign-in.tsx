import { createFileRoute } from '@tanstack/react-router'
import { Auth } from '@supabase/auth-ui-react'
import { ThemeSupa } from '@supabase/auth-ui-shared'
import { supabase } from '@/lib/supabase'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useEffect } from 'react'
import { useSupabaseAuth } from '@/contexts/supabase-auth-context'

export const Route = createFileRoute('/supabase/(auth)/sign-in')({
  component: SignInPage,
})

function SignInPage() {
  const { user } = useSupabaseAuth()
  const navigate = Route.useNavigate()

  useEffect(() => {
    if (user) {
      navigate({ to: '/supabase/user-management' })
    }
  }, [user, navigate])

  return (
    <Card className='w-full'>
      <CardHeader>
        <CardTitle>Sign in to your account</CardTitle>
      </CardHeader>
      <CardContent>
        <Auth
          supabaseClient={supabase}
          appearance={{ theme: ThemeSupa }}
          providers={[]}
          view='sign_in'
          showLinks={true}
          redirectTo={`${window.location.origin}/supabase/user-management`}
        />
      </CardContent>
    </Card>
  )
}
