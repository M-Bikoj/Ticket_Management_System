'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { verifySession } from '@/lib/dal'
import { generateTicketNumber, computeSlaDeadline } from '@/lib/utils'
import { sendEmail, ticketCreatedEmail, ticketUpdatedEmail, ticketCommentEmail } from '@/lib/email'
import { TicketStatus, Priority } from '@/generated/prisma/client'

const TicketSchema = z.object({
  title: z.string().min(5, { error: 'Title must be at least 5 characters' }),
  description: z.string().min(10, { error: 'Description must be at least 10 characters' }),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
  category: z.string().min(1, { error: 'Category is required' }),
})

export type TicketState = {
  errors?: Record<string, string[]>
  message?: string
} | undefined

export async function createTicket(state: TicketState, formData: FormData): Promise<TicketState> {
  const session = await verifySession()

  if (session.role === 'ADMIN' || session.role === 'HEAD_OF_ICT') {
    return { message: 'Only staff members can create tickets' }
  }

  const validated = TicketSchema.safeParse({
    title: formData.get('title'),
    description: formData.get('description'),
    priority: formData.get('priority'),
    category: formData.get('category'),
  })

  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors }
  }

  const { title, description, priority, category } = validated.data
  const ticketNumber = generateTicketNumber()
  const slaDeadline = computeSlaDeadline(category)

  const ticket = await prisma.ticket.create({
    data: {
      ticketNumber,
      title,
      description,
      priority: priority as Priority,
      category,
      slaDeadline,
      slaHours: Math.round((slaDeadline.getTime() - Date.now()) / 3600000),
      createdById: session.userId,
    },
  })

  await prisma.notification.create({
    data: {
      type: 'TICKET_CREATED',
      message: `New ticket #${ticketNumber}: ${title}`,
      userId: session.userId,
      ticketId: ticket.id,
    },
  })

  revalidatePath('/tickets')
  redirect(`/tickets/${ticket.id}`)
}

export async function updateTicketStatus(ticketId: string, status: TicketStatus) {
  const session = await verifySession()

  const ticket = await prisma.ticket.findUnique({
    where: { id: ticketId },
    include: { createdBy: true, assignedTo: true },
  })

  if (!ticket) return { message: 'Ticket not found' }

  if (session.role !== 'ADMIN') {
    return { message: 'Only administrators can change ticket status' }
  }

  const data: Record<string, unknown> = { status }
  if (status === 'RESOLVED') data.resolvedAt = new Date()
  if (status === 'CLOSED') data.closedAt = new Date()

  await prisma.ticket.update({ where: { id: ticketId }, data })

  await prisma.notification.create({
    data: {
      type: 'STATUS_CHANGED',
      message: `Ticket #${ticket.ticketNumber} status changed to ${status}`,
      userId: ticket.createdById,
      ticketId,
    },
  })

  if (ticket.createdBy.email) {
    const { subject, html } = ticketUpdatedEmail(ticket.ticketNumber, ticket.title, status, ticket.createdBy.name)
    await sendEmail({ to: ticket.createdBy.email, subject, html })
  }

  revalidatePath(`/tickets/${ticketId}`)
  revalidatePath('/tickets')
}

export async function assignTicket(ticketId: string, assigneeId: string | null) {
  const session = await verifySession()

  if (session.role !== 'ADMIN' && session.role !== 'HEAD_OF_ICT') return { message: 'Unauthorized' }

  const ticket = await prisma.ticket.findUnique({
    where: { id: ticketId },
    include: { createdBy: true },
  })
  if (!ticket) return { message: 'Ticket not found' }

  const assignee = assigneeId ? await prisma.user.findUnique({ where: { id: assigneeId } }) : null

  await prisma.ticket.update({
    where: { id: ticketId },
    data: {
      assignedToId: assigneeId,
      status: assigneeId ? 'IN_PROGRESS' : 'OPEN',
    },
  })

  if (assignee) {
    await prisma.notification.create({
      data: {
        type: 'TICKET_ASSIGNED',
        message: `Ticket #${ticket.ticketNumber} assigned to you`,
        userId: assignee.id,
        ticketId,
      },
    })
    const { subject, html } = ticketCreatedEmail(ticket.ticketNumber, ticket.title, assignee.name)
    await sendEmail({ to: assignee.email, subject, html })
  }

  revalidatePath(`/tickets/${ticketId}`)
  revalidatePath('/tickets')
}

export async function addComment(ticketId: string, content: string, isInternal = false) {
  const session = await verifySession()

  const ticket = await prisma.ticket.findUnique({
    where: { id: ticketId },
    include: { createdBy: true, assignedTo: true },
  })
  if (!ticket) return { message: 'Ticket not found' }

  await prisma.comment.create({
    data: { content, isInternal, ticketId, userId: session.userId },
  })

  const notifyUserId = session.userId === ticket.createdById
    ? (ticket.assignedToId ?? null)
    : ticket.createdById

  if (notifyUserId && notifyUserId !== session.userId) {
    await prisma.notification.create({
      data: {
        type: 'COMMENT_ADDED',
        message: `New comment on ticket #${ticket.ticketNumber}`,
        userId: notifyUserId,
        ticketId,
      },
    })

    const notifyUser = notifyUserId === ticket.createdById ? ticket.createdBy : ticket.assignedTo
    if (notifyUser) {
      const { subject, html } = ticketCommentEmail(ticket.ticketNumber, ticket.title, session.name, content, notifyUser.name)
      await sendEmail({ to: notifyUser.email, subject, html })
    }
  }

  revalidatePath(`/tickets/${ticketId}`)
}

export async function markNotificationRead(notificationId: string) {
  const session = await verifySession()
  await prisma.notification.updateMany({
    where: { id: notificationId, userId: session.userId },
    data: { read: true },
  })
  revalidatePath('/', 'layout')
}

export async function markAllNotificationsRead() {
  const session = await verifySession()
  await prisma.notification.updateMany({
    where: { userId: session.userId, read: false },
    data: { read: true },
  })
  revalidatePath('/', 'layout')
}
