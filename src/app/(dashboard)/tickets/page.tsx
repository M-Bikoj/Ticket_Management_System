import Link from 'next/link'
import { verifySession } from '@/lib/dal'
import { prisma } from '@/lib/prisma'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { statusColor, priorityColor, formatStatus, isSlaBreach } from '@/lib/utils'
import { formatDistanceToNow } from 'date-fns'
import { PlusCircle, AlertTriangle } from 'lucide-react'
import { TicketStatus, Priority } from '@/generated/prisma/client'

interface SearchParams {
  status?: string
  priority?: string
  category?: string
  search?: string
}

export default async function TicketsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const session = await verifySession()
  const params = await searchParams
  const isStaff = session.role === 'STAFF'

  const where: Record<string, unknown> = {
    ...(isStaff ? { createdById: session.userId } : {}),
    ...(params.status ? { status: params.status as TicketStatus } : {}),
    ...(params.priority ? { priority: params.priority as Priority } : {}),
    ...(params.category ? { category: params.category } : {}),
    ...(params.search
      ? {
          OR: [
            { title: { contains: params.search, mode: 'insensitive' } },
            { ticketNumber: { contains: params.search, mode: 'insensitive' } },
          ],
        }
      : {}),
  }

  const tickets = await prisma.ticket.findMany({
    where,
    include: {
      createdBy: { select: { name: true } },
      assignedTo: { select: { name: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  const statuses: TicketStatus[] = ['OPEN', 'IN_PROGRESS', 'PENDING', 'RESOLVED', 'CLOSED']
  const priorities: Priority[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tickets</h1>
          <p className="text-sm text-gray-500 mt-1">{tickets.length} ticket(s) found</p>
        </div>
        <Link href="/tickets/new">
          <Button>
            <PlusCircle className="h-4 w-4" />
            New Ticket
          </Button>
        </Link>
      </div>

      <Card>
        <form className="px-4 py-3 border-b border-gray-100 flex flex-wrap gap-3">
          <input
            name="search"
            defaultValue={params.search}
            placeholder="Search tickets..."
            className="flex-1 min-w-[200px] rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            name="status"
            defaultValue={params.status ?? ''}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Statuses</option>
            {statuses.map((s) => (
              <option key={s} value={s}>{formatStatus(s)}</option>
            ))}
          </select>
          <select
            name="priority"
            defaultValue={params.priority ?? ''}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Priorities</option>
            {priorities.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          <Button type="submit" variant="secondary" size="sm">Filter</Button>
          <Link href="/tickets">
            <Button variant="ghost" size="sm">Clear</Button>
          </Link>
        </form>

        <div className="divide-y divide-gray-100">
          {tickets.length === 0 && (
            <p className="px-6 py-12 text-center text-sm text-gray-400">No tickets found.</p>
          )}
          {tickets.map((ticket) => {
            const slaBreach = isSlaBreach(ticket.slaDeadline, ticket.status)
            return (
              <Link
                key={ticket.id}
                href={`/tickets/${ticket.id}`}
                className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs text-gray-400 font-mono">{ticket.ticketNumber}</span>
                    <span className="text-xs text-gray-400">Â·</span>
                    <span className="text-xs text-gray-400">{ticket.category}</span>
                    {slaBreach && (
                      <span className="text-xs font-medium text-red-600 flex items-center gap-1">
                        <AlertTriangle className="h-3 w-3" /> SLA Breach
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-gray-900 truncate">{ticket.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    By {ticket.createdBy.name}
                    {ticket.assignedTo ? ` Â· Assigned: ${ticket.assignedTo.name}` : ' Â· Unassigned'}
                    {' Â· '}{formatDistanceToNow(ticket.createdAt, { addSuffix: true })}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge className={priorityColor(ticket.priority)}>{ticket.priority}</Badge>
                  <Badge className={statusColor(ticket.status)}>{formatStatus(ticket.status)}</Badge>
                </div>
              </Link>
            )
          })}
        </div>
      </Card>
    </div>
  )
}
