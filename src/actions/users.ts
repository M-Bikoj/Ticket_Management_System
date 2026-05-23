'use server'

import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { verifySession } from '@/lib/dal'
import { Role } from '@/generated/prisma/client'

const CreateUserSchema = z.object({
  name: z.string().min(2, { error: 'Name must be at least 2 characters' }),
  email: z.email('Invalid email'),
  password: z.string().min(8, { error: 'Password must be at least 8 characters' }),
  role: z.enum(['HEAD_OF_ICT', 'ADMIN', 'STAFF']),
  department: z.string().optional(),
  phone: z.string().optional(),
})

export type UserState = {
  errors?: Record<string, string[]>
  message?: string
  success?: boolean
} | undefined

export async function createUser(state: UserState, formData: FormData): Promise<UserState> {
  const session = await verifySession()
  if (session.role === 'STAFF') return { message: 'Unauthorized' }

  const validated = CreateUserSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    password: formData.get('password'),
    role: formData.get('role'),
    department: formData.get('department') || undefined,
    phone: formData.get('phone') || undefined,
  })

  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors }
  }

  const { name, email, password, role, department, phone } = validated.data

  const exists = await prisma.user.findUnique({ where: { email } })
  if (exists) return { message: 'A user with this email already exists.' }

  if (role === 'HEAD_OF_ICT' && session.role !== 'HEAD_OF_ICT') {
    return { message: 'Only Head of ICT can create Head of ICT accounts.' }
  }

  const hashedPassword = await bcrypt.hash(password, 12)

  await prisma.user.create({
    data: { name, email, password: hashedPassword, role: role as Role, department, phone },
  })

  revalidatePath('/users')
  return { success: true }
}

export async function toggleUserStatus(userId: string) {
  const session = await verifySession()
  if (session.role === 'STAFF') return { message: 'Unauthorized' }
  if (session.userId === userId) return { message: 'Cannot deactivate yourself.' }

  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) return { message: 'User not found.' }

  await prisma.user.update({ where: { id: userId }, data: { isActive: !user.isActive } })
  revalidatePath('/users')
}

export async function resetUserPassword(userId: string, newPassword: string) {
  const session = await verifySession()
  if (session.role === 'STAFF') return { message: 'Unauthorized' }

  const hashedPassword = await bcrypt.hash(newPassword, 12)
  await prisma.user.update({ where: { id: userId }, data: { password: hashedPassword } })
  revalidatePath('/users')
}
