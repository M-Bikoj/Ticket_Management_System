import { verifyRole } from '@/lib/dal'
import { prisma } from '@/lib/prisma'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatRole } from '@/lib/utils'
import { format } from 'date-fns'
import { CreateUserForm } from './create-user-form'
import { UserActionsMenu } from './user-actions-menu'
import { Role } from '@/generated/prisma/client'

export default async function UsersPage() {
  const session = await verifyRole('HEAD_OF_ICT', 'ADMIN')

  const users = await prisma.user.findMany({
    orderBy: [{ role: 'asc' }, { name: 'asc' }],
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      department: true,
      phone: true,
      isActive: true,
      createdAt: true,
      _count: { select: { createdTickets: true, assignedTickets: true } },
    },
  })

  const roleColors: Record<Role, string> = {
    HEAD_OF_ICT: 'bg-purple-100 text-purple-800',
    ADMIN: 'bg-blue-100 text-blue-800',
    STAFF: 'bg-gray-100 text-gray-700',
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Users</h1>
          <p className="text-sm text-gray-500">{users.length} user(s)</p>
        </div>
        <CreateUserForm sessionRole={session.role} />
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-6 py-3 font-medium text-gray-500">Name</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Email</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Role</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Department</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Tickets</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Status</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Joined</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
                        {user.name.charAt(0)}
                      </div>
                      <span className="font-medium text-gray-900">{user.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{user.email}</td>
                  <td className="px-6 py-4">
                    <Badge className={roleColors[user.role]}>{formatRole(user.role)}</Badge>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{user.department ?? 'â€”'}</td>
                  <td className="px-6 py-4 text-gray-600">
                    {user._count.createdTickets} created Â· {user._count.assignedTickets} assigned
                  </td>
                  <td className="px-6 py-4">
                    <Badge className={user.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>
                      {user.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-gray-500">{format(user.createdAt, 'dd MMM yyyy')}</td>
                  <td className="px-6 py-4">
                    <UserActionsMenu userId={user.id} isActive={user.isActive} sessionRole={session.role} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
