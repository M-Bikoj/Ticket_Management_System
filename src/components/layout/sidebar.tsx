'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Role } from '@/generated/prisma/client'
import {
  LayoutDashboard,
  Ticket,
  Users,
  BarChart3,
  PlusCircle,
  LogOut,
  Server,
} from 'lucide-react'
import { logout } from '@/actions/auth'

type NavItem = {
  label: string
  href: string
  icon: React.ElementType
  roles?: Role[]
}

const navItems: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'All Tickets', href: '/tickets', icon: Ticket },
  { label: 'New Ticket', href: '/tickets/new', icon: PlusCircle, roles: ['STAFF'] },
  { label: 'Users', href: '/users', icon: Users, roles: ['HEAD_OF_ICT', 'ADMIN'] },
  { label: 'Reports', href: '/reports', icon: BarChart3, roles: ['HEAD_OF_ICT', 'ADMIN'] },
]

interface SidebarProps {
  role: Role
  name: string
}

export function Sidebar({ role, name }: SidebarProps) {
  const pathname = usePathname()

  const visibleItems = navItems.filter((item) => !item.roles || item.roles.includes(role))

  return (
    <aside className="flex flex-col w-64 bg-slate-900 text-white min-h-screen shrink-0">
      <div className="px-6 py-5 border-b border-slate-700">
        <div className="flex items-center gap-2">
          <Server className="h-6 w-6 text-blue-400" />
          <div>
            <p className="font-bold text-sm leading-tight">Chic Finance</p>
            <p className="text-xs text-slate-400">ICT Helpdesk</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {visibleItems.map((item) => {
          const Icon = item.icon
          const active = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                active
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="px-3 py-4 border-t border-slate-700">
        <div className="px-3 py-2 mb-2">
          <p className="text-sm font-medium text-white truncate">{name}</p>
          <p className="text-xs text-slate-400">{role.replace(/_/g, ' ')}</p>
        </div>
        <form action={logout}>
          <button
            type="submit"
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </form>
      </div>
    </aside>
  )
}
