import 'server-only'
import { cache } from 'react'
import { redirect } from 'next/navigation'
import { getSession } from './session'
import { Role } from '@/generated/prisma/client'

export const verifySession = cache(async () => {
  const session = await getSession()
  if (!session?.userId) {
    redirect('/login')
  }
  return session
})

export const verifyRole = cache(async (...allowedRoles: Role[]) => {
  const session = await verifySession()
  if (!allowedRoles.includes(session.role)) {
    redirect('/dashboard')
  }
  return session
})

export async function getOptionalSession() {
  const session = await getSession()
  return session
}
