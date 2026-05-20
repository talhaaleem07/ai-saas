import Link from 'next/link'
import { FileText, AlignLeft, Code2, Mail, ArrowRight } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

const tools = [
  {
    label: 'Blog generator',
    description: 'Write full blog posts from a topic',
    href: '/dashboard/blog',
    icon: FileText,
  },
  {
    label: 'Summarizer',
    description: 'Condense long text into key points',
    href: '/dashboard/summarize',
    icon: AlignLeft,
  },
  {
    label: 'Code explainer',
    description: 'Understand any code snippet',
    href: '/dashboard/code',
    icon: Code2,
  },
  {
    label: 'Email writer',
    description: 'Draft professional emails fast',
    href: '/dashboard/email',
    icon: Mail,
  },
]

export function QuickActions() {
  return (
    <div>
      <h2 className="text-base font-semibold mb-3">AI tools</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tools.map((tool) => (
          <Link key={tool.href} href={tool.href} className="group block">
            <Card className="h-full transition-shadow hover:shadow-md">
              <CardContent className="flex flex-col gap-3 pt-4 pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10">
                    <tool.icon size={16} className="text-primary" />
                  </div>
                  <ArrowRight
                    size={14}
                    className="text-muted-foreground transition-transform group-hover:translate-x-0.5"
                  />
                </div>
                <div>
                  <p className="text-sm font-medium leading-tight">{tool.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-snug">
                    {tool.description}
                  </p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
