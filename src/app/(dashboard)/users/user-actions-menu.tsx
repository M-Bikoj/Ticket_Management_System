'use client'

import { useTransition } from 'react'
import { toggleUserStatus } from '@/actions/users'
import { Button } from '@/components/ui/button'
import { Role } from '@/generated/prisma/client'

interface UserActionsMenuProps {
  userId: string
  isActive: boolean
  sessionRole: Role
}

export function UserActionsMenu({ userId, isActive, sessionRole }: UserActionsMenuProps) {
  const [isPending, startTransition] = useTransition()

  if (sessionRole === 'STAFF') return null

  return (
    <Button
      variant="ghost"
      size="sm"
      loading={isPending}
      onClick={() => startTransition(async () => { await toggleUserStatus(userId) })}
      className={isActive ? 'text-red-600 hover:text-red-700' : 'text-green-600 hover:text-green-700'}
    >
      {isActive ? 'Deactivate' : 'Activate'}
    </Button>
  )
}
