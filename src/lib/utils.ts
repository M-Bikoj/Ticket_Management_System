import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { Priority, Role, TicketStatus } from '@/generated/prisma/client'
import { addHours } from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function computeSlaDeadline(category: string, createdAt: Date = new Date()): Date {
  const slaHours: Record<string, number> = {
    'Core Banking': 4,
    'Network': 2,
    'Hardware': 8,
    'Software': 8,
    'Email': 4,
    'Security': 1,
    'Access Management': 4,
    'Other': 24,
  }
  const hours = slaHours[category] ?? 24
  return addHours(createdAt, hours)
}

export function getSlaHours(category: string): number {
  const slaHours: Record<string, number> = {
    'Core Banking': 4,
    'Network': 2,
    'Hardware': 8,
    'Software': 8,
    'Email': 4,
    'Security': 1,
    'Access Management': 4,
    'Other': 24,
  }
  return slaHours[category] ?? 24
}

export function isSlaBreach(slaDeadline: Date | null, status: TicketStatus): boolean {
  if (!slaDeadline) return false
  if (status === 'RESOLVED' || status === 'CLOSED') return false
  return new Date() > slaDeadline
}

export function generateTicketNumber(): string {
  const date = new Date()
  const year = date.getFullYear().toString().slice(-2)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const random = Math.floor(Math.random() * 9000 + 1000)
  return `TKT-${year}${month}-${random}`
}

export function formatRole(role: Role): string {
  const map: Record<Role, string> = {
    HEAD_OF_ICT: 'Head of ICT',
    ADMIN: 'Admin',
    STAFF: 'Staff',
  }
  return map[role]
}

export function statusColor(status: TicketStatus): string {
  const map: Record<TicketStatus, string> = {
    OPEN: 'bg-blue-100 text-blue-800',
    IN_PROGRESS: 'bg-yellow-100 text-yellow-800',
    PENDING: 'bg-orange-100 text-orange-800',
    RESOLVED: 'bg-green-100 text-green-800',
    CLOSED: 'bg-gray-100 text-gray-800',
  }
  return map[status]
}

export function priorityColor(priority: Priority): string {
  const map: Record<Priority, string> = {
    LOW: 'bg-gray-100 text-gray-700',
    MEDIUM: 'bg-blue-100 text-blue-700',
    HIGH: 'bg-orange-100 text-orange-700',
    CRITICAL: 'bg-red-100 text-red-700',
  }
  return map[priority]
}

export function formatStatus(status: TicketStatus): string {
  return status.replace(/_/g, ' ')
}

export const TICKET_CATEGORIES = [
  'Core Banking',
  'Network',
  'Hardware',
  'Software',
  'Email',
  'Security',
  'Access Management',
  'Other',
]
