import { verifyRole } from '@/lib/dal'
import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { statusColor, priorityColor, formatStatus } from '@/lib/utils'
import { subDays, startOfDay } from 'date-fns'

export default async function ReportsPage() {
  await verifyRole('HEAD_OF_ICT', 'ADMIN')

  const thirtyDaysAgo = startOfDay(subDays(new Date(), 30))

  const [
    totalTickets,
    byStatus,
    byPriority,
    byCategory,
    slaBreached,
    avgResolutionMs,
    topAssignees,
    recentActivity,
  ] = await Promise.all([
    prisma.ticket.count(),
    prisma.ticket.groupBy({ by: ['status'], _count: { id: true } }),
    prisma.ticket.groupBy({ by: ['priority'], _count: { id: true } }),
    prisma.ticket.groupBy({ by: ['category'], _count: { id: true }, orderBy: { _count: { id: 'desc' } }, take: 8 }),
    prisma.ticket.count({
      where: { status: { notIn: ['RESOLVED', 'CLOSED'] }, slaDeadline: { lt: new Date() } },
    }),
    prisma.ticket.aggregate({
      where: { resolvedAt: { not: null } },
      _avg: {
        // We can't compute duration in Prisma directly, so we'll get counts by period
        slaHours: true,
      },
    }),
    prisma.user.findMany({
      where: { assignedTickets: { some: {} } },
      select: {
        name: true,
        role: true,
        _count: { select: { assignedTickets: true } },
      },
      orderBy: { assignedTickets: { _count: 'desc' } },
      take: 5,
    }),
    prisma.ticket.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
  ])

  const slaPct = totalTickets > 0 ? Math.round(((totalTickets - slaBreached) / totalTickets) * 100) : 100

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
        <p className="text-sm text-gray-500">Overview of ICT helpdesk performance</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Tickets', value: totalTickets },
          { label: 'SLA Compliance', value: `${slaPct}%`, highlight: slaPct < 80 ? 'text-red-600' : 'text-green-600' },
          { label: 'SLA Breaches', value: slaBreached, highlight: slaBreached > 0 ? 'text-red-600' : '' },
          { label: 'Last 30 Days', value: recentActivity },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="py-5">
              <p className={`text-3xl font-bold ${s.highlight ?? 'text-gray-900'}`}>{s.value}</p>
              <p className="text-sm text-gray-500 mt-1">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Tickets by Status</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {byStatus.map((s) => (
              <div key={s.status} className="flex items-center justify-between">
                <Badge className={statusColor(s.status)}>{formatStatus(s.status)}</Badge>
                <div className="flex items-center gap-3 flex-1 ml-4">
                  <div className="flex-1 bg-gray-100 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{ width: `${(s._count.id / totalTickets) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-gray-700 w-6 text-right">{s._count.id}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Tickets by Priority</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {byPriority.map((p) => (
              <div key={p.priority} className="flex items-center justify-between">
                <Badge className={priorityColor(p.priority)}>{p.priority}</Badge>
                <div className="flex items-center gap-3 flex-1 ml-4">
                  <div className="flex-1 bg-gray-100 rounded-full h-2">
                    <div
                      className="bg-orange-400 h-2 rounded-full"
                      style={{ width: `${(p._count.id / totalTickets) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-gray-700 w-6 text-right">{p._count.id}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Tickets by Category</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {byCategory.map((c) => (
              <div key={c.category} className="flex items-center gap-3">
                <span className="text-sm text-gray-700 w-36 truncate">{c.category}</span>
                <div className="flex-1 bg-gray-100 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${(c._count.id / totalTickets) * 100}%` }}
                  />
                </div>
                <span className="text-sm font-semibold text-gray-700 w-6 text-right">{c._count.id}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Top Assignees</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {topAssignees.length === 0 && (
              <p className="text-sm text-gray-400">No assignments yet.</p>
            )}
            {topAssignees.map((u) => (
              <div key={u.name} className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
                  {u.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{u.name}</p>
                  <p className="text-xs text-gray-400">{u.role.replace(/_/g, ' ')}</p>
                </div>
                <span className="text-sm font-semibold text-gray-700">{u._count.assignedTickets} tickets</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
