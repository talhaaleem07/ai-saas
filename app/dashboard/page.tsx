import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { StatsCards } from '@/components/dashboard/stats-cards'
import { RecentGenerations } from '@/components/dashboard/recent-generations'
import { QuickActions } from '@/components/dashboard/quick-actions'
import { FREE_GENERATION_LIMIT } from '@/lib/constants'

export default async function DashboardPage() {
  const session = await auth()

  if (!session?.user) {
    redirect('/login')
  }

  const [user, recentGenerations] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        plan: true,
        createdAt: true,
        _count: { select: { generations: true } },
      },
    }),
    prisma.generation.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true,
        type: true,
        prompt: true,
        createdAt: true,
      },
    }),
  ])

  if (!user) redirect('/login')

  const totalGenerations = user._count.generations
  const isPro = user.plan === 'PRO'
  const remaining = isPro
    ? null
    : Math.max(0, FREE_GENERATION_LIMIT - totalGenerations)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Welcome back, {session.user.name?.split(' ')[0] ?? 'there'} 👋
        </p>
      </div>

      <StatsCards
        totalGenerations={totalGenerations}
        isPro={isPro}
        remaining={remaining}
        memberSince={user.createdAt}
      />

      <QuickActions />

      <RecentGenerations generations={recentGenerations} />
    </div>
  )
}
