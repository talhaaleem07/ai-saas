import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { ToolPage } from '@/components/dashboard/tool-page'
import { FREE_GENERATION_LIMIT } from '@/lib/constants'

export default async function CodePage() {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { plan: true, _count: { select: { generations: true } } },
  })

  if (!user) redirect('/login')

  const isPro = user.plan === 'PRO'
  const remaining = isPro ? null : Math.max(0, FREE_GENERATION_LIMIT - user._count.generations)

  return (
    <ToolPage
      type="code"
      title="Code explainer"
      description="Paste any code snippet and get a plain-English explanation of exactly what it does."
      inputLabel="Code to explain"
      inputPlaceholder={`Paste your code here, e.g:\n\nconst result = arr.reduce((acc, val) => acc + val, 0)`}
      outputLabel="Explanation"
      inputRows={10}
      isPro={isPro}
      remainingGenerations={remaining}
    />
  )
}
