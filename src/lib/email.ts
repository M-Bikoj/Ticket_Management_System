import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
})

type EmailPayload = {
  to: string
  subject: string
  html: string
}

export async function sendEmail({ to, subject, html }: EmailPayload) {
  if (!process.env.SMTP_USER) return
  try {
    await transporter.sendMail({ from: process.env.SMTP_FROM, to, subject, html })
  } catch (err) {
    console.error('Email send failed:', err)
  }
}

export function ticketCreatedEmail(ticketNumber: string, title: string, assigneeName: string) {
  return {
    subject: `[Ticket #${ticketNumber}] New ticket assigned to you`,
    html: `
      <h2>New Ticket Assigned</h2>
      <p>Hi ${assigneeName},</p>
      <p>A new ticket has been assigned to you:</p>
      <ul>
        <li><strong>Ticket #:</strong> ${ticketNumber}</li>
        <li><strong>Title:</strong> ${title}</li>
      </ul>
      <p>Please log in to the ICT Helpdesk portal to view and respond to this ticket.</p>
    `,
  }
}

export function ticketUpdatedEmail(ticketNumber: string, title: string, status: string, userName: string) {
  return {
    subject: `[Ticket #${ticketNumber}] Status updated to ${status}`,
    html: `
      <h2>Ticket Status Update</h2>
      <p>Hi ${userName},</p>
      <p>Your ticket status has been updated:</p>
      <ul>
        <li><strong>Ticket #:</strong> ${ticketNumber}</li>
        <li><strong>Title:</strong> ${title}</li>
        <li><strong>New Status:</strong> ${status}</li>
      </ul>
      <p>Log in to the ICT Helpdesk portal to view the full details.</p>
    `,
  }
}

export function ticketCommentEmail(ticketNumber: string, title: string, commenterName: string, comment: string, userName: string) {
  return {
    subject: `[Ticket #${ticketNumber}] New comment from ${commenterName}`,
    html: `
      <h2>New Comment on Your Ticket</h2>
      <p>Hi ${userName},</p>
      <p>${commenterName} added a comment to ticket <strong>#${ticketNumber}: ${title}</strong>:</p>
      <blockquote style="border-left:4px solid #ccc;padding-left:12px;color:#555">${comment}</blockquote>
      <p>Log in to reply or view the full thread.</p>
    `,
  }
}
