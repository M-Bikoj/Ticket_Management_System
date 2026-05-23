'use client'

import { useTransition, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { assignTicket, updateTicketStatus, addComment } from '@/actions/tickets'
import { TicketStatus, Role } from '@/generated/prisma/client'
import { formatStatus } from '@/lib/utils'

interface TicketActionsProps {
  ticket: { id: string; status: TicketStatus; assignedToId: string | null }
  session: { role: Role; userId: string }
  staff: { id: string; name: string; role: Role }[]
}

const nextStatuses: Partial<Record<TicketStatus, TicketStatus[]>> = {
  OPEN: ['IN_PROGRESS', 'PENDING', 'RESOLVED', 'CLOSED'],
  IN_PROGRESS: ['PENDING', 'RESOLVED', 'CLOSED'],
  PENDING: ['IN_PROGRESS', 'RESOLVED', 'CLOSED'],
  RESOLVED: ['CLOSED', 'OPEN'],
  CLOSED: ['OPEN'],
}

export function TicketActions({ ticket, session, staff }: TicketActionsProps) {
  const [isPending, startTransition] = useTransition()
  const [comment, setComment] = useState('')
  const [isInternal, setIsInternal] = useState(false)
  const [assigneeId, setAssigneeId] = useState(ticket.assignedToId ?? '')

  const isAdmin = session.role === 'ADMIN'
  const canAssign = session.role === 'ADMIN' || session.role === 'HEAD_OF_ICT'
  const canInternalNote = session.role !== 'STAFF'
  const statuses = isAdmin ? (nextStatuses[ticket.status] ?? []) : []

  function handleStatusChange(status: TicketStatus) {
    startTransition(async () => { await updateTicketStatus(ticket.id, status) })
  }

  function handleAssign() {
    startTransition(async () => { await assignTicket(ticket.id, assigneeId || null) })
  }

  function handleComment() {
    if (!comment.trim()) return
    startTransition(async () => {
      await addComment(ticket.id, comment.trim(), isInternal)
      setComment('')
    })
  }

  return (
    <div className="space-y-4">
      {canAssign && (
        <Card>
          <CardHeader><CardTitle>Assign</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <select
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">— Unassigned —</option>
              {staff.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <Button
              size="sm"
              variant="secondary"
              onClick={handleAssign}
              loading={isPending}
              className="w-full"
            >
              Update Assignment
            </Button>
          </CardContent>
        </Card>
      )}

      {statuses.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Change Status</CardTitle></CardHeader>
          <CardContent className="flex flex-col gap-2">
            {statuses.map((s) => (
              <Button
                key={s}
                variant="outline"
                size="sm"
                onClick={() => handleStatusChange(s)}
                loading={isPending}
              >
                Mark {formatStatus(s)}
              </Button>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle>Add Comment</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Add a comment or update..."
            rows={4}
          />
          {canInternalNote && (
            <label className="flex items-center gap-2 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={isInternal}
                onChange={(e) => setIsInternal(e.target.checked)}
                className="rounded border-gray-300"
              />
              Internal note (not visible to staff)
            </label>
          )}
          <Button
            size="sm"
            onClick={handleComment}
            loading={isPending}
            disabled={!comment.trim()}
          >
            Post Comment
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
