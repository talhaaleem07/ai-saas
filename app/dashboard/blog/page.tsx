import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { ToolPage } from '@/components/dashboard/tool-page'
import { FREE_GENERATION_LIMIT, needsDailyReset } from '@/lib/constants'

export default async function BlogPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { plan: true, dailyGenerations: true, dailyResetAt: true },
  })

  if (!user) redirect('/login')

  const isPro = user.plan === 'PRO'
  const todayCount = needsDailyReset(user.dailyResetAt) ? 0 : user.dailyGenerations
  const remaining = isPro ? null : Math.max(0, FREE_GENERATION_LIMIT - todayCount)

  return (
    <ToolPage
      type="blog"
      title="Blog generator"
      description="Turn any topic into a full, well-structured blog post in seconds."
      inputLabel="What should the blog post be about?"
      inputPlaceholder="e.g. The benefits of daily journaling for software developers"
      outputLabel="Your blog post"
      inputRows={4}
      isPro={isPro}
      remainingGenerations={remaining}
    />
  )
}
