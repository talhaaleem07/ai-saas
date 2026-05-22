'use client'

import { useState, useTransition, useRef } from 'react'
import { Loader2, Copy, Check, Sparkles, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { generate } from '@/actions/generate'
import toast from 'react-hot-toast'

type ToolPageProps = {
  type: 'blog' | 'summarize' | 'code' | 'email'
  title: string
  description: string
  inputLabel: string
  inputPlaceholder: string
  outputLabel: string
  inputRows?: number
  isPro: boolean
  remainingGenerations: number | null
}

export function ToolPage({
  type,
  title,
  description,
  inputLabel,
  inputPlaceholder,
  outputLabel,
  inputRows = 5,
  isPro,
  remainingGenerations,
}: ToolPageProps) {
  const [prompt, setPrompt] = useState('')
  const [result, setResult] = useState('')
  const [copied, setCopied] = useState(false)
  const [isPending, startTransition] = useTransition()
  const resultRef = useRef<HTMLDivElement>(null)

  const isAtLimit = !isPro && remainingGenerations !== null && remainingGenerations <= 0

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!prompt.trim() || isPending || isAtLimit) return

    startTransition(async () => {
      const res = await generate({ prompt: prompt.trim(), type })

      if ('error' in res) {
        toast.error(res.error)
        return
      }

      setResult(res.result)
      // Scroll result into view smoothly on mobile
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 100)
      toast.success('Generated successfully!')
    })
  }

  async function handleCopy() {
    if (!result) return
    await navigator.clipboard.writeText(result)
    setCopied(true)
    toast.success('Copied to clipboard')
    setTimeout(() => setCopied(false), 2000)
  }

  function handleReset() {
    setPrompt('')
    setResult('')
  }

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Page header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="text-sm text-muted-foreground mt-1">{description}</p>
        </div>
        {!isPro && remainingGenerations !== null && (
          <div className="shrink-0 text-right">
            <p className="text-xs text-muted-foreground">Free generations</p>
            <p
              className={cn(
                'text-sm font-semibold',
                remainingGenerations <= 1 ? 'text-destructive' : 'text-foreground'
              )}
            >
              {remainingGenerations} remaining
            </p>
          </div>
        )}
      </div>

      {/* Input card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Your input</CardTitle>
          {isAtLimit && (
            <CardDescription className="text-destructive">
              You&apos;ve used all your free generations.{' '}
              <a href="/pricing" className="underline font-medium">
                Upgrade to Pro
              </a>{' '}
              for unlimited access.
            </CardDescription>
          )}
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="prompt">{inputLabel}</Label>
              <textarea
                id="prompt"
                rows={inputRows}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={inputPlaceholder}
                disabled={isPending || isAtLimit}
                className={cn(
                  // Match your Input component's classes exactly
                  'w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-2 text-base transition-colors outline-none',
                  'placeholder:text-muted-foreground',
                  'focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50',
                  'disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50',
                  'dark:bg-input/30 dark:disabled:bg-input/80',
                  'resize-y md:text-sm',
                )}
              />
              <p className="text-xs text-muted-foreground text-right">
                {prompt.length} / 4000
              </p>
            </div>

            <div className="flex gap-2">
              <Button
                type="submit"
                disabled={
                  isPending ||
                  isAtLimit ||
                  prompt.trim().length < 10
                }
                className="gap-2"
              >
                {isPending ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    Generating…
                  </>
                ) : (
                  <>
                    <Sparkles size={14} />
                    Generate
                  </>
                )}
              </Button>

              {result && !isPending && (
                <Button
                  type="button"
                  variant="ghost"
                  size="default"
                  onClick={handleReset}
                  className="gap-2"
                >
                  <RotateCcw size={14} />
                  Reset
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Loading skeleton */}
      {isPending && (
        <Card>
          <CardContent className="py-6 space-y-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
              <Loader2 size={14} className="animate-spin" />
              <span>AI is writing your {type === 'summarize' ? 'summary' : type}…</span>
            </div>
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="h-3 rounded bg-muted animate-pulse"
                style={{ width: `${85 - i * 7}%` }}
              />
            ))}
          </CardContent>
        </Card>
      )}

      {/* Result card */}
      {result && !isPending && (
        <Card ref={resultRef}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">{outputLabel}</CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopy}
                className="gap-1.5 h-7 text-xs"
              >
                {copied ? (
                  <>
                    <Check size={12} />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy size={12} />
                    Copy
                  </>
                )}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg bg-muted/40 border p-4 text-sm leading-relaxed whitespace-pre-wrap font-mono">
              {result}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
