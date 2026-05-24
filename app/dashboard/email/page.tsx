import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { ToolPage } from '@/components/dashboard/tool-page'
import { FREE_GENERATION_LIMIT, needsDailyReset } from '@/lib/constants'

export default async function EmailPage() {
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
      type="email"
      title="Email writer"
      description="Describe the email you need and get a polished, ready-to-send draft."
      inputLabel="Describe the email"
      inputPlaceholder="e.g. A follow-up email to a client after a demo call. Friendly but professional tone. Ask about their timeline and next steps."
      outputLabel="Your email"
      inputRows={5}
      isPro={isPro}
      remainingGenerations={remaining}
    />
  )
}
