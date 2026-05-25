import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Check, Zap } from 'lucide-react'
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { createCheckoutSession, createPortalSession } from '@/actions/stripe'
import { APP_NAME, FREE_GENERATION_LIMIT } from '@/lib/constants'

const freeFeatures = [
  `${FREE_GENERATION_LIMIT} AI generations total`,
  'Blog generator',
  'Text summarizer',
  'Code explainer',
  'Email writer',
  'Save generation history',
]

const proFeatures = [
  'Unlimited AI generations',
  'Blog generator',
  'Text summarizer',
  'Code explainer',
  'Email writer',
  'Save generation history',
  'Priority support',
  'Early access to new tools',
]

export const dynamic = 'force-dynamic'

export default async function PricingPage() {
  const session = await auth()

  let userPlan: 'FREE' | 'PRO' = 'FREE'

  if (session?.user?.id) {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { plan: true },
    })
    if (user) userPlan = user.plan
  }

  const isPro = userPlan === 'PRO'

  return (
    <div className="min-h-screen overflow-auto bg-background">
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Zap size={20} />
            </div>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight mb-3">
            Simple, transparent pricing
          </h1>
          <p className="text-muted-foreground text-base max-w-md mx-auto">
            Start free, upgrade when you need more. No hidden fees.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 max-w-3xl mx-auto">
          {/* Free plan */}
          <Card className={isPro ? '' : 'ring-2 ring-primary'}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Free</CardTitle>
                {!isPro && <Badge variant="secondary">Current plan</Badge>}
              </div>
              <CardDescription>Perfect for trying out {APP_NAME}</CardDescription>
              <div className="mt-2">
                <span className="text-3xl font-bold">$0</span>
                <span className="text-muted-foreground text-sm"> / forever</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {freeFeatures.map((feature) => (
                <div key={feature} className="flex items-center gap-2 text-sm">
                  <Check size={14} className="text-primary shrink-0" />
                  <span>{feature}</span>
                </div>
              ))}
            </CardContent>
            <CardFooter>
              {session ? (
                isPro ? (
                  <form action={createPortalSession} className="w-full">
                    <button type="submit" className="w-full h-8 px-2.5 inline-flex items-center justify-center rounded-lg border border-border bg-background hover:bg-muted text-sm font-medium transition-all">
                      Manage subscription
                    </button>
                  </form>
                ) : (
                  <div className="w-full h-8 inline-flex items-center justify-center rounded-lg border border-border bg-muted text-sm font-medium text-muted-foreground cursor-default">
                    Current plan
                  </div>
                )
              ) : (
                <a href="/register" className="w-full h-8 px-2.5 inline-flex items-center justify-center rounded-lg border border-border bg-background hover:bg-muted text-sm font-medium transition-all">
                  Get started free
                </a>
              )}
            </CardFooter>
          </Card>

          {/* Pro plan */}
          <Card className={isPro ? 'ring-2 ring-primary' : ''}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Pro</CardTitle>
                {isPro ? (
                  <Badge>Current plan</Badge>
                ) : (
                  <Badge variant="secondary">Most popular</Badge>
                )}
              </div>
              <CardDescription>For power users who need more</CardDescription>
              <div className="mt-2">
                <span className="text-3xl font-bold">$9</span>
                <span className="text-muted-foreground text-sm"> / month</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {proFeatures.map((feature) => (
                <div key={feature} className="flex items-center gap-2 text-sm">
                  <Check size={14} className="text-primary shrink-0" />
                  <span>{feature}</span>
                </div>
              ))}
            </CardContent>
            <CardFooter>
              {isPro ? (
                <form action={createPortalSession} className="w-full">
                  <button type="submit" className="w-full h-8 px-2.5 inline-flex items-center justify-center rounded-lg bg-primary text-primary-foreground text-sm font-medium transition-all hover:bg-primary/90">
                    Manage subscription
                  </button>
                </form>
              ) : session ? (
                <form action={createCheckoutSession} className="w-full">
                  <button type="submit" className="w-full h-8 px-2.5 inline-flex items-center justify-center rounded-lg bg-primary text-primary-foreground text-sm font-medium transition-all hover:bg-primary/90">
                    Upgrade to Pro
                  </button>
                </form>
              ) : (
                <a href="/register" className="w-full h-8 px-2.5 inline-flex items-center justify-center rounded-lg bg-primary text-primary-foreground text-sm font-medium transition-all hover:bg-primary/90">
                  Get started
                </a>
              )}
            </CardFooter>
          </Card>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-10">
          Payments processed securely by Stripe. Cancel anytime.
          Test card: <span className="font-mono">4242 4242 4242 4242</span>
        </p>
      </div>
    </div>
  )
}