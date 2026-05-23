'use client'

import { useTransition } from 'react'
import { markAllNotificationsRead } from '@/actions/tickets'
import { Button } from '@/components/ui/button'

export function MarkAllReadButton() {
  const [isPending, startTransition] = useTransition()
  return (
    <Button
      variant="outline"
      size="sm"
      loading={isPending}
      onClick={() => startTransition(markAllNotificationsRead)}
    >
      Mark all read
    </Button>
  )
}
