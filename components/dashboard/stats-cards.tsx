import { Sparkles, Crown, Clock, CalendarDays } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { FREE_GENERATION_LIMIT } from '@/lib/constants'

type StatsCardsProps = {
  totalGenerations: number
  isPro: boolean
  remaining: number | null
  memberSince: Date
}

export function StatsCards({
  totalGenerations,
  isPro,
  remaining,
  memberSince,
}: StatsCardsProps) {
  const usagePercent = isPro
    ? 100
    : Math.min(100, (totalGenerations / FREE_GENERATION_LIMIT) * 100)

  const formattedDate = memberSince.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  })

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* Total generations */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total generations
            </CardTitle>
            <div className="flex size-8 items-center justify-center rounded-md bg-primary/10">
              <Sparkles size={14} className="text-primary" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-semibold">{totalGenerations}</p>
          <p className="text-xs text-muted-foreground mt-1">
            AI content created
          </p>
        </CardContent>
      </Card>

      {/* Current plan */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Current plan
            </CardTitle>
            <div className="flex size-8 items-center justify-center rounded-md bg-primary/10">
              <Crown size={14} className="text-primary" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2">
            <p className="text-2xl font-semibold">{isPro ? 'Pro' : 'Free'}</p>
            <Badge variant={isPro ? 'default' : 'secondary'}>
              {isPro ? 'PRO' : 'FREE'}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {isPro ? 'Unlimited generations' : 'Up to 5 generations'}
          </p>
        </CardContent>
      </Card>

      {/* Usage / remaining */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {isPro ? 'Usage this month' : 'Remaining'}
            </CardTitle>
            <div className="flex size-8 items-center justify-center rounded-md bg-primary/10">
              <Clock size={14} className="text-primary" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-semibold">
            {isPro ? totalGenerations : remaining}
          </p>
          <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${usagePercent}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {isPro
              ? 'Unlimited plan'
              : `${totalGenerations} / ${FREE_GENERATION_LIMIT} used`}
          </p>
        </CardContent>
      </Card>

      {/* Member since */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Member since
            </CardTitle>
            <div className="flex size-8 items-center justify-center rounded-md bg-primary/10">
              <CalendarDays size={14} className="text-primary" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-semibold">{formattedDate}</p>
          <p className="text-xs text-muted-foreground mt-1">
            Account created
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
