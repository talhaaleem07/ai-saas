'use client'

import { useState, useTransition } from 'react'
import { FileText, AlignLeft, Code2, Mail, Sparkles, Trash2, type LucideIcon } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { GenerationModal, type GenerationItem } from '@/components/dashboard/generation-modal'
import { deleteGeneration } from '@/actions/history'
import toast from 'react-hot-toast'

const typeConfig: Record<string, { label: string; icon: LucideIcon }> = {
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

export function HistoryClient({
    initialGenerations,
}: {
    initialGenerations: GenerationItem[]
}) {
    const [generations, setGenerations] = useState<GenerationItem[]>(initialGenerations)
    const [selected, setSelected] = useState<GenerationItem | null>(null)
    const [deletingId, setDeletingId] = useState<string | null>(null)
    const [isPending, startTransition] = useTransition()

    function handleDeleted(id: string) {
        setGenerations((prev) => prev.filter((g) => g.id !== id))
    }

    function handleInlineDelete(e: React.MouseEvent, gen: GenerationItem) {
        e.stopPropagation()
        setDeletingId(gen.id)
        startTransition(async () => {
            const res = await deleteGeneration(gen.id)
            setDeletingId(null)
            if ('error' in res) {
                toast.error(res.error)
                return
            }
            toast.success('Generation deleted')
            setGenerations((prev) => prev.filter((g) => g.id !== gen.id))
        })
    }

    return (
        <>
            <div className="space-y-6 max-w-3xl pb-8">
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
                        {generations.map((gen) => {
                            const config = typeConfig[gen.type] ?? { label: gen.type, icon: Sparkles }
                            const Icon = config.icon
                            const isDeleting = deletingId === gen.id

                            return (
                                <Card
                                    key={gen.id}
                                    onClick={() => setSelected(gen)}
                                    className="cursor-pointer hover:ring-2 hover:ring-foreground/20 transition-all"
                                >
                                    <CardContent className="pt-4 pb-4">
                                        {/* Header row */}
                                        <div className="flex items-center gap-3 mb-3">
                                            <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted">
                                                <Icon size={14} className="text-muted-foreground" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium truncate">
                                                    {gen.prompt.length > 80
                                                        ? gen.prompt.slice(0, 80) + '…'
                                                        : gen.prompt}
                                                </p>
                                                <p className="text-xs text-muted-foreground mt-0.5">
                                                    {timeAgo(new Date(gen.createdAt))}
                                                </p>
                                            </div>
                                            {/* Badge */}
                                            <span className="shrink-0 inline-flex items-center rounded-full bg-secondary text-secondary-foreground px-2.5 py-0.5 text-xs font-medium">
                                                {config.label}
                                            </span>
                                            {/* Delete button */}
                                            <Button
                                                variant="ghost"
                                                size="icon-sm"
                                                disabled={isDeleting || isPending}
                                                onClick={(e) => handleInlineDelete(e, gen)}
                                                className="shrink-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                                            >
                                                <Trash2 size={13} />
                                                <span className="sr-only">Delete</span>
                                            </Button>
                                        </div>

                                        {/* Output preview — rendered markdown, clipped to 4 lines */}
                                        {/* Output preview — plain text, no markdown rendering */}
                                        <div className="rounded-lg bg-muted/40 border p-3 text-xs leading-relaxed text-muted-foreground line-clamp-3">
                                            {gen.result
                                                .replace(/#{1,6}\s+/g, '')
                                                .replace(/\*\*(.*?)\*\*/g, '$1')
                                                .replace(/\*(.*?)\*/g, '$1')
                                                .replace(/`{1,3}(.*?)`{1,3}/g, '$1')
                                                .trim()}
                                        </div>
                                    </CardContent>
                                </Card>
                            )
                        })}
                    </div>
                )}
            </div>

            {selected && (
                <GenerationModal
                    generation={selected}
                    open={!!selected}
                    onOpenChange={(open) => { if (!open) setSelected(null) }}
                    onDeleted={handleDeleted}
                    allowDelete={true}
                />
            )}
        </>
    )
}