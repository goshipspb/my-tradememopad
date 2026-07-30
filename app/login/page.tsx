import type { Metadata } from 'next'

import { LoginForm } from '@/components/login-form'

export const metadata: Metadata = {
  title: '로그인',
}

export default function LoginPage() {
  return (
    <main className="flex min-h-svh w-full items-center justify-center p-4 sm:p-6">
      <LoginForm />
    </main>
  )
}
