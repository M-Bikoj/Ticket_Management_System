import { PrismaClient } from '../src/generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import bcrypt from 'bcryptjs'
import 'dotenv/config'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! })
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('Seeding database...')

  // Clean existing data
  await prisma.notification.deleteMany()
  await prisma.comment.deleteMany()
  await prisma.attachment.deleteMany()
  await prisma.ticket.deleteMany()
  await prisma.user.deleteMany()

  const password = await bcrypt.hash('Password123!', 12)

  const eric = await prisma.user.create({
    data: {
      name: 'Masengesho Eric',
      email: 'emasengesho@chicfinance.co.rw',
      password,
      role: 'HEAD_OF_ICT',
      department: 'ICT',
      phone: '+250 78 100 0001',
    },
  })

  const charlotte = await prisma.user.create({
    data: {
      name: 'Ngwinondebe Charlotte',
      email: 'cngwinondebe@chicfinance.co.rw',
      password,
      role: 'ADMIN',
      department: 'ICT',
      phone: '+250 78 100 0002',
    },
  })

  const patrick = await prisma.user.create({
    data: {
      name: 'Ishimwe Patrick',
      email: 'pishimwe@chicfinance.co.rw',
      password,
      role: 'STAFF',
      department: 'ICT',
      phone: '+250 78 100 0003',
    },
  })

  await prisma.ticket.createMany({
    data: [
      {
        ticketNumber: 'TKT-2605-1001',
        title: 'Core banking system login failure',
        description: 'Unable to log into the CBS system since this morning. Error: "Session timeout" appears immediately after entering credentials.',
        status: 'IN_PROGRESS',
        priority: 'CRITICAL',
        category: 'Core Banking',
        slaHours: 4,
        slaDeadline: new Date(Date.now() + 2 * 60 * 60 * 1000),
        createdById: patrick.id,
        assignedToId: charlotte.id,
      },
      {
        ticketNumber: 'TKT-2605-1002',
        title: 'Internet connectivity issue in operations room',
        description: 'The Wi-Fi is extremely slow in the operations department. Affects all 12 computers. Started after the power outage yesterday.',
        status: 'OPEN',
        priority: 'HIGH',
        category: 'Network',
        slaHours: 2,
        slaDeadline: new Date(Date.now() + 1 * 60 * 60 * 1000),
        createdById: patrick.id,
      },
      {
        ticketNumber: 'TKT-2605-1003',
        title: 'Printer not working — Finance department',
        description: 'The HP LaserJet printer on floor 2 shows "offline" status. We have important documents to print for the audit.',
        status: 'RESOLVED',
        priority: 'MEDIUM',
        category: 'Hardware',
        slaHours: 8,
        slaDeadline: new Date(Date.now() - 3 * 60 * 60 * 1000),
        resolvedAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
        createdById: patrick.id,
        assignedToId: patrick.id,
      },
      {
        ticketNumber: 'TKT-2605-1004',
        title: 'Email access blocked for new employee',
        description: 'New staff member cannot access her company email. Please set up her mailbox.',
        status: 'OPEN',
        priority: 'MEDIUM',
        category: 'Email',
        slaHours: 4,
        slaDeadline: new Date(Date.now() + 3 * 60 * 60 * 1000),
        createdById: patrick.id,
      },
      {
        ticketNumber: 'TKT-2605-1005',
        title: 'Suspicious login attempt on admin account',
        description: 'Received an alert about multiple failed login attempts from an unknown IP address (196.x.x.x) on the admin portal at 02:30 AM.',
        status: 'IN_PROGRESS',
        priority: 'CRITICAL',
        category: 'Security',
        slaHours: 1,
        slaDeadline: new Date(Date.now() + 30 * 60 * 1000),
        createdById: patrick.id,
        assignedToId: charlotte.id,
      },
    ],
  })

  console.log('✅ Seed complete!')
  console.log('')
  console.log('Test accounts (all use password: Password123!):')
  console.log('  Head of ICT: emasengesho@chicfinance.co.rw')
  console.log('  Admin:       cngwinondebe@chicfinance.co.rw')
  console.log('  IT Officer:  pishimwe@chicfinance.co.rw')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
