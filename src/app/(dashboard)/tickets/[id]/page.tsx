import { notFound } from 'next/navigation'
import { verifySession } from '@/lib/dal'
import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { statusColor, priorityColor, formatStatus, isSlaBreach, formatRole } from '@/lib/utils'
import { format, formatDistanceToNow } from 'date-fns'
import { AlertTriangle, Paperclip, Clock } from 'lucide-react'
import { TicketActions } from './ticket-actions'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default async function TicketDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const session = await verifySession()

  const ticket = await prisma.ticket.findUnique({
    where: { id },
    include: {
      createdBy: { select: { id: true, name: true, email: true, department: true, role: true } },
      assignedTo: { select: { id: true, name: true, email: true, role: true } },
      comments: {
        include: { user: { select: { name: true, role: true } } },
        orderBy: { createdAt: 'asc' },
      },
      attachments: {
        include: { user: { select: { name: true } } },
        orderBy: { createdAt: 'desc' },
      },
    },
  })

  if (!ticket) notFound()

  if (
    session.role === 'STAFF' &&
    ticket.createdById !== session.userId &&
    ticket.assignedToId !== session.userId
  ) {
    notFound()
  }

  const staff =
    session.role !== 'STAFF'
      ? await prisma.user.findMany({
          where: { isActive: true, role: { in: ['ADMIN', 'STAFF'] } },
          select: { id: true, name: true, role: true },
          orderBy: { name: 'asc' },
        })
      : []

  const slaBreach = isSlaBreach(ticket.slaDeadline, ticket.status)

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/tickets" className="text-gray-400 hover:text-gray-600">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm text-gray-400 font-mono">{ticket.ticketNumber}</span>
            {slaBreach && (
              <span className="text-xs font-medium text-red-600 flex items-center gap-1">
                <AlertTriangle className="h-3 w-3" /> SLA Breach
              </span>
            )}
          </div>
          <h1 className="text-xl font-bold text-gray-900">{ticket.title}</h1>
        </div>
        <div className="flex gap-2">
          <Badge className={priorityColor(ticket.priority)}>{ticket.priority}</Badge>
          <Badge className={statusColor(ticket.status)}>{formatStatus(ticket.status)}</Badge>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <Card>
            <CardHeader><CardTitle>Description</CardTitle></CardHeader>
            <CardContent>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{ticket.description}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Comments ({ticket.comments.filter(c => !c.isInternal || session.role !== 'STAFF').length})</CardTitle></CardHeader>
            <div className="divide-y divide-gray-100">
              {ticket.comments
                .filter(c => !c.isInternal || session.role !== 'STAFF')
                .map((comment) => (
                  <div key={comment.id} className={`px-6 py-4 ${comment.isInternal ? 'bg-yellow-50' : ''}`}>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="h-6 w-6 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">
                        {comment.user.name.charAt(0)}
                      </div>
                      <span className="text-sm font-medium text-gray-900">{comment.user.name}</span>
                      <span className="text-xs text-gray-400">{formatRole(comment.user.role)}</span>
                      {comment.isInternal && (
                        <span className="text-xs bg-yellow-200 text-yellow-800 px-1.5 py-0.5 rounded">Internal</span>
                      )}
                      <span className="text-xs text-gray-400 ml-auto">
                        {formatDistanceToNow(comment.createdAt, { addSuffix: true })}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 ml-8 whitespace-pre-wrap">{comment.content}</p>
                  </div>
                ))}
              {ticket.comments.length === 0 && (
                <p className="px-6 py-6 text-sm text-gray-400 text-center">No comments yet.</p>
              )}
            </div>
          </Card>

          {ticket.attachments.length > 0 && (
            <Card>
              <CardHeader><CardTitle>Attachments ({ticket.attachments.length})</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {ticket.attachments.map((a) => (
                    <a
                      key={a.id}
                      href={a.fileUrl}
                      target="_blank"
                      className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                    >
                      <Paperclip className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{a.fileName}</p>
                        <p className="text-xs text-gray-400">
                          {(a.fileSize / 1024).toFixed(1)} KB · {a.user.name}
                        </p>
                      </div>
                    </a>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Details</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Category</p>
                <p className="font-medium">{ticket.category}</p>
              </div>
              <div>
                <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Created by</p>
                <p className="font-medium">{ticket.createdBy.name}</p>
                <p className="text-xs text-gray-400">{ticket.createdBy.department}</p>
              </div>
              <div>
                <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Assigned to</p>
                <p className="font-medium">{ticket.assignedTo?.name ?? '—'}</p>
              </div>
              <div>
                <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Created</p>
                <p className="font-medium">{format(ticket.createdAt, 'dd MMM yyyy HH:mm')}</p>
              </div>
              {ticket.slaDeadline && (
                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wider mb-1 flex items-center gap-1">
                    <Clock className="h-3 w-3" /> SLA Deadline
                  </p>
                  <p className={`font-medium ${slaBreach ? 'text-red-600' : ''}`}>
                    {format(ticket.slaDeadline, 'dd MMM yyyy HH:mm')}
                  </p>
                </div>
              )}
              {ticket.resolvedAt && (
                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Resolved</p>
                  <p className="font-medium text-green-600">{format(ticket.resolvedAt, 'dd MMM yyyy HH:mm')}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <TicketActions
            ticket={{
              id: ticket.id,
              status: ticket.status,
              assignedToId: ticket.assignedToId,
            }}
            session={{ role: session.role, userId: session.userId }}
            staff={staff}
          />
        </div>
      </div>
    </div>
  )
}
