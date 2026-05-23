import { verifySession } from '@/lib/dal'
import { prisma } from '@/lib/prisma'
import { Card } from '@/components/ui/card'
import { formatDistanceToNow } from 'date-fns'
import { MarkAllReadButton } from './mark-all-read'
import Link from 'next/link'
import { Bell } from 'lucide-react'

export default async function NotificationsPage() {
  const session = await verifySession()

  const notifications = await prisma.notification.findMany({
    where: { userId: session.userId },
    include: { ticket: { select: { id: true, ticketNumber: true } } },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          <p className="text-sm text-gray-500">{notifications.filter((n) => !n.read).length} unread</p>
        </div>
        <MarkAllReadButton />
      </div>

      <Card>
        <div className="divide-y divide-gray-100">
          {notifications.length === 0 && (
            <div className="px-6 py-12 text-center">
              <Bell className="h-8 w-8 text-gray-300 mx-auto mb-3" />
              <p className="text-sm text-gray-400">No notifications yet.</p>
            </div>
          )}
          {notifications.map((n) => (
            <div key={n.id} className={`px-6 py-4 flex items-start gap-3 ${n.read ? '' : 'bg-blue-50'}`}>
              <div className={`mt-1 h-2 w-2 rounded-full shrink-0 ${n.read ? 'bg-gray-200' : 'bg-blue-500'}`} />
              <div className="flex-1">
                <p className="text-sm text-gray-900">{n.message}</p>
                {n.ticket && (
                  <Link
                    href={`/tickets/${n.ticket.id}`}
                    className="text-xs text-blue-600 hover:underline mt-0.5 block"
                  >
                    View {n.ticket.ticketNumber}
                  </Link>
                )}
                <p className="text-xs text-gray-400 mt-1">
                  {formatDistanceToNow(n.createdAt, { addSuffix: true })}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
