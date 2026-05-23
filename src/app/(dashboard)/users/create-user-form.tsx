'use client'

import { useActionState, useState } from 'react'
import { createUser } from '@/actions/users'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Role } from '@/generated/prisma/client'
import { X, UserPlus } from 'lucide-react'

interface CreateUserFormProps {
  sessionRole: Role
}

export function CreateUserForm({ sessionRole }: CreateUserFormProps) {
  const [open, setOpen] = useState(false)
  const [state, action, pending] = useActionState(createUser, undefined)

  if (state?.success && open) setOpen(false)

  const roleOptions = [
    { value: 'STAFF', label: 'Staff' },
    { value: 'ADMIN', label: 'Admin' },
    ...(sessionRole === 'HEAD_OF_ICT' ? [{ value: 'HEAD_OF_ICT', label: 'Head of ICT' }] : []),
  ]

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <UserPlus className="h-4 w-4" />
        Add User
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-lg font-semibold">Create New User</h2>
              <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form action={action} className="px-6 py-5 space-y-4">
              <Input id="name" name="name" label="Full Name *" placeholder="John Doe" error={state?.errors?.name?.[0]} />
              <Input id="email" name="email" type="email" label="Email *" placeholder="john@chicfinance.rw" error={state?.errors?.email?.[0]} />
              <Input id="password" name="password" type="password" label="Password *" placeholder="Min 8 characters" error={state?.errors?.password?.[0]} />
              <Select id="role" name="role" label="Role *" options={roleOptions} placeholder="Select role" error={state?.errors?.role?.[0]} />
              <Input id="department" name="department" label="Department" placeholder="e.g. Finance, Operations" />
              <Input id="phone" name="phone" label="Phone" placeholder="+250 78 xxx xxxx" />

              {state?.message && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                  {state.message}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <Button type="submit" loading={pending} className="flex-1">Create User</Button>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
