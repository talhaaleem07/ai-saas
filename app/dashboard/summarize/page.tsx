import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { ToolPage } from '@/components/dashboard/tool-page'
import { FREE_GENERATION_LIMIT } from '@/lib/constants'

export default async function SummarizePage() {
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
      type="summarize"
      title="Text summarizer"
      description="Paste any long text and get a concise summary with key bullet points."
      inputLabel="Text to summarize"
      inputPlaceholder="Paste an article, report, essay, or any block of text here…"
      outputLabel="Summary"
      inputRows={8}
      isPro={isPro}
      remainingGenerations={remaining}
    />
  )
}
