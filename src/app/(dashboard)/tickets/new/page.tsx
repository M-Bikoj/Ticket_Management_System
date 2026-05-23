'use client'

import { useActionState } from 'react'
import { createTicket } from '@/actions/tickets'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TICKET_CATEGORIES } from '@/lib/utils'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

const priorityOptions = [
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
  { value: 'CRITICAL', label: 'Critical' },
]

export default function NewTicketPage() {
  const [state, action, pending] = useActionState(createTicket, undefined)

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/tickets" className="text-gray-400 hover:text-gray-600">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">New Ticket</h1>
          <p className="text-sm text-gray-500">Submit a new IT support request</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Ticket Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={action} className="space-y-5">
            <Input
              id="title"
              name="title"
              label="Title *"
              placeholder="Brief description of the issue"
              error={state?.errors?.title?.[0]}
            />

            <Textarea
              id="description"
              name="description"
              label="Description *"
              placeholder="Describe the issue in detail. Include steps to reproduce, error messages, and any other relevant information."
              rows={6}
              error={state?.errors?.description?.[0]}
            />

            <div className="grid grid-cols-2 gap-4">
              <Select
                id="category"
                name="category"
                label="Category *"
                placeholder="Select category"
                options={TICKET_CATEGORIES.map((c) => ({ value: c, label: c }))}
                error={state?.errors?.category?.[0]}
              />
              <Select
                id="priority"
                name="priority"
                label="Priority *"
                placeholder="Select priority"
                options={priorityOptions}
                defaultValue="MEDIUM"
                error={state?.errors?.priority?.[0]}
              />
            </div>

            {state?.message && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                {state.message}
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <Button type="submit" loading={pending}>Submit Ticket</Button>
              <Link href="/tickets">
                <Button type="button" variant="outline">Cancel</Button>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
