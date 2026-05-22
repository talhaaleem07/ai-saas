import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { FileText, AlignLeft, Code2, Mail, Sparkles } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

type Generation = {
  id: string
  type: string
  prompt: string
  result: string
  createdAt: Date
}

const typeConfig: Record<string, { label: string; icon: React.ElementType }> = {
  blog: { label: 'Blog', icon: FileText },
  summarize: { label: 'Summary', icon: AlignLeft },
  code: { label: 'Code', icon: Code2 },
  email: { label: 'Email', icon: Mail },
}

function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

export default async function HistoryPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const generations: Generation[] = await prisma.generation.findMany({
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
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">History</h1>
        <p className="text-sm text-muted-foreground mt-1">
          All your AI generations — {generations.length} total
        </p>
      </div>

      {generations.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-muted mb-3">
              <Sparkles size={20} className="text-muted-foreground" />
            </div>
            <p className="text-sm font-medium">No generations yet</p>
            <p className="text-xs text-muted-foreground mt-1">
              Use any AI tool to get started
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {generations.map((gen: Generation) => {
            const config = typeConfig[gen.type] ?? { label: gen.type, icon: Sparkles }
            const Icon = config.icon
            return (
              <Card key={gen.id}>
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted">
                      <Icon size={14} className="text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {gen.prompt.length > 80 ? gen.prompt.slice(0, 80) + '…' : gen.prompt}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {timeAgo(gen.createdAt)}
                      </p>
                    </div>
                    <Badge variant="secondary" className="shrink-0">
                      {config.label}
                    </Badge>
                  </div>
                  <div className="rounded-lg bg-muted/40 border p-3 text-xs leading-relaxed text-muted-foreground whitespace-pre-wrap line-clamp-4">
                    {gen.result}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}