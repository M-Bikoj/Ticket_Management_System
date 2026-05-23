'use client'

import { useActionState } from 'react'
import { login } from '@/actions/auth'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Server } from 'lucide-react'

export default function LoginPage() {
  const [state, action, pending] = useActionState(login, undefined)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-600 rounded-2xl mb-4">
              <Server className="h-7 w-7 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">ICT Helpdesk</h1>
            <p className="text-sm text-gray-500 mt-1">Chic Finance PLC â€” Staff Portal</p>
          </div>

          <form action={action} className="space-y-5">
            <Input
              id="email"
              name="email"
              type="email"
              label="Email address"
              placeholder="you@chicfinance.rw"
              autoComplete="email"
              required
              error={state?.errors?.email?.[0]}
            />
            <Input
              id="password"
              name="password"
              type="password"
              label="Password"
              placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
              autoComplete="current-password"
              required
              error={state?.errors?.password?.[0]}
            />

            {state?.message && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                {state.message}
              </div>
            )}

            <Button type="submit" loading={pending} className="w-full" size="lg">
              Sign in
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
