'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  FileText,
  AlignLeft,
  Code2,
  Mail,
  Settings,
  Zap,
  CreditCard,
  History,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { APP_NAME } from '@/lib/constants'
import { UserMenu } from '@/components/dashboard/user-menu'

const navItems = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'Blog generator',
    href: '/dashboard/blog',
    icon: FileText,
  },
  {
    label: 'Summarizer',
    href: '/dashboard/summarize',
    icon: AlignLeft,
  },
  {
    label: 'Code explainer',
    href: '/dashboard/code',
    icon: Code2,
  },
  {
    label: 'Email writer',
    href: '/dashboard/email',
    icon: Mail,
  },
  {
    label: 'History',       
    href: '/dashboard/history',
    icon: History,
  },
]

const bottomNavItems = [
  {
    label: 'Settings',
    href: '/dashboard/settings',
    icon: Settings,
  },
  {
    label: 'Upgrade',
    href: '/pricing',
    icon: CreditCard,
    proOnly: false,
  },
]

type SidebarUser = {
  id: string
  name: string | null
  email: string | null
  image: string | null
  plan: 'FREE' | 'PRO'
  _count: { generations: number }
}

export function Sidebar({ user }: { user: SidebarUser }) {
  const pathname = usePathname()
  const router = useRouter()

  return (
    <aside className="hidden md:flex w-60 flex-col border-r bg-sidebar shrink-0">
{/* Logo */}
<div className="flex h-14 items-center gap-2 px-4 border-b">
<Link href="/dashboard" className="flex items-center gap-2 flex-1 min-w-0" onClick={() => router.refresh()}>
    <div className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground shrink-0">
      <Zap size={14} />
    </div>
    <span className="font-semibold text-sm text-sidebar-foreground truncate">
      {APP_NAME}
    </span>
  </Link>
  {user.plan === 'PRO' && (
    <Badge className="ml-auto text-[10px] h-4 px-1.5 shrink-0">PRO</Badge>
  )}
</div>
      {/* Main nav */}
      <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-0.5">
        {navItems.map((item) => {
          const isActive =
            item.href === '/dashboard'
              ? pathname === '/dashboard'
              : pathname.startsWith(item.href)

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
                isActive
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                  : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
              )}
            >
              <item.icon size={16} />
              {item.label}
            </Link>
          )
        })}

        <div className="my-2 border-t" />

        {bottomNavItems.map((item) => {
          if (item.proOnly && user.plan === 'PRO') return null
          const isActive = pathname.startsWith(item.href)

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
                isActive
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                  : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
              )}
            >
              <item.icon size={16} />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* User menu at bottom */}
      <div className="border-t p-2">
        <UserMenu user={user} />
      </div>
    </aside>
  )
}
