import { Sparkles, Crown, Clock, CalendarDays } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { FREE_GENERATION_LIMIT } from '@/lib/constants'

type StatsCardsProps = {
  todayCount: number
  isPro: boolean
  remaining: number | null
  memberSince: Date
}

export function StatsCards({
  todayCount,
  isPro,
  remaining,
  memberSince,
}: StatsCardsProps) {
  const usagePercent = isPro
    ? 0
    : Math.min(100, (todayCount / FREE_GENERATION_LIMIT) * 100)

  const formattedDate = memberSince.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  })

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* Today's usage */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Today&apos;s generations
            </CardTitle>
            <div className="flex size-8 items-center justify-center rounded-md bg-primary/10">
              <Sparkles size={14} className="text-primary" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-semibold">{todayCount}</p>
          <p className="text-xs text-muted-foreground mt-1">
            {isPro ? 'Unlimited plan' : `of ${FREE_GENERATION_LIMIT} today`}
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
            {isPro ? 'Unlimited generations' : `${FREE_GENERATION_LIMIT} per day`}
          </p>
        </CardContent>
      </Card>

      {/* Daily limit / usage */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {isPro ? 'Daily usage' : 'Remaining today'}
            </CardTitle>
            <div className="flex size-8 items-center justify-center rounded-md bg-primary/10">
              <Clock size={14} className="text-primary" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-semibold">
            {isPro ? '∞' : remaining}
          </p>
          {!isPro && (
            <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${usagePercent}%` }}
              />
            </div>
          )}
          <p className="text-xs text-muted-foreground mt-1">
            {isPro
              ? `Used ${todayCount} today`
              : `${todayCount} / ${FREE_GENERATION_LIMIT} used · resets at midnight PKT`}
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
            Resets daily at 12:00 AM PKT
          </p>
        </CardContent>
      </Card>
    </div>
  )
}