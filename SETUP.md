# ICT Helpdesk Setup Guide — Chic Finance PLC

## Prerequisites
- Node.js 20+
- PostgreSQL database
- SMTP credentials for email notifications

## 1. Configure environment variables

Edit `.env.local` with your actual values:

```
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/ticket_system?schema=public"
SESSION_SECRET="generate-a-strong-random-secret-here"
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@domain.com"
SMTP_PASS="your-app-password"
SMTP_FROM="ICT Helpdesk <helpdesk@chicfinance.rw>"
```

Also update `.env` (used by Prisma CLI for migrations):
```
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/ticket_system?schema=public"
```

## 2. Run database migration

```bash
npm run db:migrate    # creates tables in PostgreSQL
```

## 3. Seed initial data (test accounts)

```bash
npm run db:seed
```

This creates 5 test accounts, all with password `Password123!`:

| Role        | Email                       |
|-------------|----------------------------|
| Head of ICT | head.ict@chicfinance.rw    |
| Admin       | admin.ict@chicfinance.rw   |
| Staff       | staff1@chicfinance.rw      |
| Staff       | staff2@chicfinance.rw      |
| Staff       | staff3@chicfinance.rw      |

## 4. Start the development server

```bash
npm run dev
```

Open http://localhost:3000

## Role permissions

| Feature                    | Staff | Admin | Head of ICT |
|---------------------------|-------|-------|-------------|
| Create ticket             | ✅    | ✅    | ✅          |
| View own tickets          | ✅    | ✅    | ✅          |
| View all tickets          | ❌    | ✅    | ✅          |
| Assign tickets            | ❌    | ✅    | ✅          |
| Change ticket status      | ✅*   | ✅    | ✅          |
| Add internal notes        | ❌    | ✅    | ✅          |
| Manage users              | ❌    | ✅    | ✅          |
| Create HEAD_OF_ICT users  | ❌    | ❌    | ✅          |
| View reports              | ❌    | ✅    | ✅          |

*Staff can only change status of their own tickets.

## SLA configuration

Configured in `src/lib/utils.ts` → `computeSlaDeadline()`:

| Category          | SLA Hours |
|------------------|-----------|
| Security         | 1 hour    |
| Network          | 2 hours   |
| Core Banking     | 4 hours   |
| Email            | 4 hours   |
| Access Mgmt      | 4 hours   |
| Hardware         | 8 hours   |
| Software         | 8 hours   |
| Other            | 24 hours  |

## File structure

```
src/
├── actions/          # Server Actions (auth, tickets, users)
├── app/
│   ├── login/        # Login page
│   └── (dashboard)/  # Protected pages
│       ├── dashboard/
│       ├── tickets/
│       ├── users/
│       ├── reports/
│       └── notifications/
├── components/
│   ├── layout/       # Sidebar, Header
│   └── ui/           # Reusable UI components
├── generated/prisma/ # Auto-generated Prisma client
└── lib/
    ├── dal.ts         # Data Access Layer
    ├── email.ts       # Email service
    ├── prisma.ts      # Prisma client
    ├── session.ts     # JWT session management
    └── utils.ts       # Helpers and constants
```

## Production checklist

- [ ] Change `SESSION_SECRET` to a strong random value
- [ ] Set `DATABASE_URL` to production PostgreSQL
- [ ] Configure SMTP credentials
- [ ] Set `NODE_ENV=production`
- [ ] Run `npm run build` before deploying
