import Link from 'next/link'
import { verifySession } from '@/lib/dal'
import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { statusColor, priorityColor, formatStatus, isSlaBreach } from '@/lib/utils'
import { formatDistanceToNow } from 'date-fns'
import { Ticket, Clock, CheckCircle, AlertTriangle, Users } from 'lucide-react'

export default async function DashboardPage() {
  const session = await verifySession()
  const isStaff = session.role === 'STAFF'

  const where = isStaff ? { createdById: session.userId } : {}

  const [total, open, inProgress, resolved, recent, slaBreached] = await Promise.all([
    prisma.ticket.count({ where }),
    prisma.ticket.count({ where: { ...where, status: 'OPEN' } }),
    prisma.ticket.count({ where: { ...where, status: 'IN_PROGRESS' } }),
    prisma.ticket.count({ where: { ...where, status: 'RESOLVED' } }),
    prisma.ticket.findMany({
      where,
      include: { createdBy: { select: { name: true } }, assignedTo: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
      take: 8,
    }),
    prisma.ticket.count({
      where: {
        ...where,
        status: { notIn: ['RESOLVED', 'CLOSED'] },
        slaDeadline: { lt: new Date() },
      },
    }),
  ])

  const stats = [
    { label: 'Total Tickets', value: total, icon: Ticket, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Open', value: open, icon: Clock, color: 'text-orange-600', bg: 'bg-orange-50' },
    { label: 'In Progress', value: inProgress, icon: Users, color: 'text-yellow-600', bg: 'bg-yellow-50' },
    { label: 'Resolved', value: resolved, icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' },
    ...(slaBreached > 0
      ? [{ label: 'SLA Breached', value: slaBreached, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50' }]
      : []),
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">
          Welcome back, {session.name}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.label}>
              <CardContent className="flex items-center gap-4 py-5">
                <div className={`p-2.5 rounded-lg ${stat.bg}`}>
                  <Icon className={`h-5 w-5 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-xs text-gray-500">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Tickets</CardTitle>
          <Link href="/tickets" className="text-sm text-blue-600 hover:underline">
            View all
          </Link>
        </CardHeader>
        <div className="divide-y divide-gray-100">
          {recent.length === 0 && (
            <p className="px-6 py-8 text-center text-sm text-gray-400">No tickets yet.</p>
          )}
          {recent.map((ticket) => {
            const slaBreach = isSlaBreach(ticket.slaDeadline, ticket.status)
            return (
              <Link
                key={ticket.id}
                href={`/tickets/${ticket.id}`}
                className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs text-gray-400 font-mono">{ticket.ticketNumber}</span>
                    {slaBreach && (
                      <span className="text-xs font-medium text-red-600 flex items-center gap-1">
                        <AlertTriangle className="h-3 w-3" /> SLA
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-medium text-gray-900 truncate">{ticket.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {ticket.createdBy.name} Â· {formatDistanceToNow(ticket.createdAt, { addSuffix: true })}
                    {ticket.assignedTo && ` Â· Assigned to ${ticket.assignedTo.name}`}
                  </p>
                </div>
                <div className="flex items-center gap-2 ml-4 shrink-0">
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
