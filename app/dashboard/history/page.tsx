// app/dashboard/history/page.tsx
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { HistoryClient } from '@/components/dashboard/history-client'

export default async function HistoryPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const generations = await prisma.generation.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      type: true,
      prompt: true,
      result: true,
      createdAt: true,
    },
  })

  return (
    <div className="h-full w-full">
      <HistoryClient initialGenerations={generations} />
    </div>
  )
}