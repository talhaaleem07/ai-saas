import Link from 'next/link'
import { Zap, FileText, AlignLeft, Code2, Mail, Check } from 'lucide-react'
import { APP_NAME, APP_DESCRIPTION, FREE_GENERATION_LIMIT } from '@/lib/constants'

const tools = [
  { icon: FileText, label: 'Blog generator', description: 'Full blog posts from a topic in seconds' },
  { icon: AlignLeft, label: 'Text summarizer', description: 'Condense long text into key points' },
  { icon: Code2, label: 'Code explainer', description: 'Plain-English explanations of any code' },
  { icon: Mail, label: 'Email writer', description: 'Polished emails drafted instantly' },
]

export default function HomePage() {
  return (
    <div className="min-h-screen overflow-auto bg-background">
      <nav className="border-b">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 flex h-14 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Zap size={14} />
            </div>
            <span className="font-semibold text-sm">{APP_NAME}</span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/login" className="h-8 px-3 inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors">
              Sign in
            </Link>
            <Link href="/register" className="h-8 px-3 inline-flex items-center rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors">
              Get started free
            </Link>
          </div>
        </div>
      </nav>

      <section className="mx-auto max-w-3xl px-4 sm:px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full border bg-muted/50 px-3 py-1 text-xs text-muted-foreground mb-6">
          <Zap size={10} className="text-primary" />
          Powered by Gemini AI
        </div>
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight mb-4 leading-tight">
          Generate AI content <span className="text-primary">in seconds</span>
        </h1>
        <p className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto">
          {APP_DESCRIPTION}. Start free with {FREE_GENERATION_LIMIT} generations per day, upgrade for unlimited access.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/register" className="h-10 px-6 inline-flex items-center rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors">
            Start for free
          </Link>
          <Link href="/pricing" className="h-10 px-6 inline-flex items-center rounded-lg border hover:bg-muted transition-colors text-sm">
            View pricing
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 sm:px-6 pb-16">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tools.map((tool) => (
            <div key={tool.label} className="rounded-xl border bg-card p-4 ring-1 ring-foreground/10">
              <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 mb-3">
                <tool.icon size={16} className="text-primary" />
              </div>
              <p className="font-medium text-sm mb-1">{tool.label}</p>
              <p className="text-xs text-muted-foreground leading-snug">{tool.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12 text-center">
          <h2 className="text-xl font-semibold mb-6">Everything you need</h2>
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-3">
            {['Free to start', 'No credit card required', 'Saves your history', 'Cancel anytime', '4 AI tools included', 'Secure & private'].map((item) => (
              <div key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
                <Check size={13} className="text-primary" />
                {item}
              </div>
            ))}
          </div>
          <div className="mt-8">
            <Link href="/register" className="h-10 px-8 inline-flex items-center rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors">
              Create free account
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}