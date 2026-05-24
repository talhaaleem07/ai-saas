import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { StatsCards } from '@/components/dashboard/stats-cards'
import { RecentGenerations } from '@/components/dashboard/recent-generations'
import { QuickActions } from '@/components/dashboard/quick-actions'
import { FREE_GENERATION_LIMIT, getPKTDayStart, needsDailyReset } from '@/lib/constants'

export default async function DashboardPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const todayStart = getPKTDayStart()

  const [user, todayGenerations] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        plan: true,
        createdAt: true,
        dailyGenerations: true,
        dailyResetAt: true,
      },
    }),
    prisma.generation.findMany({
      where: {
        userId: session.user.id,
        createdAt: { gte: todayStart },
      },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        type: true,
        prompt: true,
        result: true,
        createdAt: true,
      },
    }),
  ])

  if (!user) redirect('/login')

  const isPro = user.plan === 'PRO'
  // If counter needs reset, show 0; otherwise show stored counter
  const todayCount = needsDailyReset(user.dailyResetAt) ? 0 : user.dailyGenerations
  const remaining = isPro ? null : Math.max(0, FREE_GENERATION_LIMIT - todayCount)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Welcome back, {session.user.name?.split(' ')[0] ?? 'there'} 👋
        </p>
      </div>

      <StatsCards
        todayCount={todayCount}
        isPro={isPro}
        remaining={remaining}
        memberSince={user.createdAt}
      />

      <QuickActions />

      <RecentGenerations generations={todayGenerations} />
    </div>
  )
}