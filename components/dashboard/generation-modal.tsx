'use client'

import { useState, useTransition } from 'react'
import ReactMarkdown from 'react-markdown'
import { FileText, AlignLeft, Code2, Mail, Sparkles, Trash2, Copy, Check, type LucideIcon } from 'lucide-react'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { deleteGeneration } from '@/actions/history'
import toast from 'react-hot-toast'

export type GenerationItem = {
    id: string
    type: string
    prompt: string
    result: string
    createdAt: Date
}

const typeConfig: Record<string, { label: string; icon: LucideIcon }> = {
    blog:      { label: 'Blog',    icon: FileText  },
    summarize: { label: 'Summary', icon: AlignLeft },
    code:      { label: 'Code',    icon: Code2     },
    email:     { label: 'Email',   icon: Mail      },
}

type Props = {
    generation: GenerationItem
    open: boolean
    onOpenChange: (open: boolean) => void
    onDeleted?: (id: string) => void
    allowDelete?: boolean
}

export function GenerationModal({
    generation,
    open,
    onOpenChange,
    onDeleted,
    allowDelete = true,
}: Props) {
    const [copied, setCopied] = useState(false)
    const [isPending, startTransition] = useTransition()

    const config = typeConfig[generation.type] ?? { label: generation.type, icon: Sparkles }
    const Icon = config.icon

    function handleCopy() {
        navigator.clipboard.writeText(generation.result)
        setCopied(true)
        toast.success('Copied to clipboard')
        setTimeout(() => setCopied(false), 2000)
    }

    function handleDelete() {
        startTransition(async () => {
            const res = await deleteGeneration(generation.id)
            if ('error' in res) {
                toast.error(res.error)
                return
            }
            toast.success('Generation deleted')
            onOpenChange(false)
            onDeleted?.(generation.id)
        })
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col gap-0 p-0">

                {/* Header */}
                <DialogHeader className="px-5 pt-5 pb-4 border-b shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted">
                            <Icon size={14} className="text-muted-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <DialogTitle className="text-sm font-semibold leading-tight truncate">
                                {generation.prompt.length > 90
                                    ? generation.prompt.slice(0, 90) + '…'
                                    : generation.prompt}
                            </DialogTitle>
                            <p className="text-xs text-muted-foreground mt-0.5">
                                {new Date(generation.createdAt).toLocaleString()}
                            </p>
                        </div>
                        <Badge variant="secondary" className="shrink-0">
                            {config.label}
                        </Badge>
                    </div>
                </DialogHeader>

                {/* Scrollable body */}
                <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
                    {/* Input section */}
                    <div>
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                            Your input
                        </p>
                        <div className="rounded-lg border bg-muted/30 px-3 py-2.5 text-sm whitespace-pre-wrap leading-relaxed">
                            {generation.prompt}
                        </div>
                    </div>

                    {/* Output section */}
                    <div>
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                            Generated output
                        </p>
                        <div className="rounded-lg border bg-muted/30 px-3 py-2.5 text-sm leading-relaxed prose prose-sm prose-neutral dark:prose-invert max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
                            <ReactMarkdown>{generation.result}</ReactMarkdown>
                        </div>
                    </div>
                </div>

                {/* Footer — outside the scrollable div */}
                <DialogFooter className="px-5 py-3 border-t bg-muted/30 rounded-b-xl">
                    {allowDelete ? (
                        <Button
                            variant="destructive"
                            size="sm"
                            onClick={handleDelete}
                            disabled={isPending}
                            className="gap-1.5"
                        >
                            <Trash2 size={13} />
                            {isPending ? 'Deleting…' : 'Delete'}
                        </Button>
                    ) : (
                        <span />
                    )}
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCopy}
                        className="gap-1.5"
                    >
                        {copied ? <Check size={13} /> : <Copy size={13} />}
                        {copied ? 'Copied' : 'Copy output'}
                    </Button>
                </DialogFooter>

            </DialogContent>
        </Dialog>
    )
}