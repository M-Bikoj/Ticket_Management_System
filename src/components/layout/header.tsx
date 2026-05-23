import Link from 'next/link'
import { Bell } from 'lucide-react'
import { prisma } from '@/lib/prisma'
import { SessionPayload } from '@/lib/session'

interface HeaderProps {
  session: SessionPayload
}

export async function Header({ session }: HeaderProps) {
  const unreadCount = await prisma.notification.count({
    where: { userId: session.userId, read: false },
  })

  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0">
      <div />
      <div className="flex items-center gap-4">
        <Link
          href="/notifications"
          className="relative p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center font-bold">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Link>
        <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold">
          {session.name.charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  )
}
