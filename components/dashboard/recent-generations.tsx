// components/dashboard/recent-generations.tsx
'use client'

import { useState } from 'react'
import { FileText, AlignLeft, Code2, Mail, Sparkles, type LucideIcon } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { GenerationModal, type GenerationItem } from '@/components/dashboard/generation-modal'

type Generation = {
  id: string
  type: string
  prompt: string
  result: string
  createdAt: Date
}

type TypeConfig = {
  label: string
  icon: LucideIcon
  variant: 'default' | 'secondary' | 'outline'
}

const typeConfig: Record<string, TypeConfig> = {
  blog:      { label: 'Blog',    icon: FileText,  variant: 'secondary' },
  summarize: { label: 'Summary', icon: AlignLeft, variant: 'secondary' },
  code:      { label: 'Code',    icon: Code2,     variant: 'secondary' },
  email:     { label: 'Email',   icon: Mail,      variant: 'secondary' },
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

export function RecentGenerations({
  generations,
}: {
  generations: Generation[]
}) {
  const [selected, setSelected] = useState<GenerationItem | null>(null)

  return (
    <>
      <div>
        <h2 className="text-base font-semibold mb-3">Today&apos;s generations</h2>
        <Card>
          {generations.length === 0 ? (
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <div className="flex size-12 items-center justify-center rounded-full bg-muted mb-3">
                <Sparkles size={20} className="text-muted-foreground" />
              </div>
              <p className="text-sm font-medium">No generations today</p>
              <p className="text-xs text-muted-foreground mt-1">
                Use one of the AI tools above to get started
              </p>
            </CardContent>
          ) : (
            <CardContent className="p-0">
              <ul className="divide-y">
                {generations.map((gen) => {
                  const config: TypeConfig = typeConfig[gen.type] ?? {
                    label: gen.type,
                    icon: Sparkles,
                    variant: 'outline' as const,
                  }
                  const Icon = config.icon
                  return (
                    <li
                      key={gen.id}
                      onClick={() => setSelected(gen)}
                      className="flex items-center gap-4 px-4 py-3 text-sm cursor-pointer hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted">
                        <Icon size={14} className="text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate leading-tight">
                          {gen.prompt.length > 72
                            ? gen.prompt.slice(0, 72) + '…'
                            : gen.prompt}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {timeAgo(gen.createdAt)}
                        </p>
                      </div>
                      <Badge variant={config.variant} className="shrink-0">
                        {config.label}
                      </Badge>
                    </li>
                  )
                })}
              </ul>
            </CardContent>
          )}
        </Card>
      </div>

      {selected && (
        <GenerationModal
          generation={selected}
          open={!!selected}
          onOpenChange={(open) => { if (!open) setSelected(null) }}
          allowDelete={false}
        />
      )}
    </>
  )
}