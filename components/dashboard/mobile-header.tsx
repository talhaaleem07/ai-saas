'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { signOut } from 'next-auth/react'
import {
  Menu,
  X,
  Zap,
  LayoutDashboard,
  FileText,
  AlignLeft,
  Code2,
  Mail,
  Settings,
  CreditCard,
  LogOut,
  History,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { APP_NAME } from '@/lib/constants'

const allNavItems = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Blog generator', href: '/dashboard/blog', icon: FileText },
  { label: 'Summarizer', href: '/dashboard/summarize', icon: AlignLeft },
  { label: 'Code explainer', href: '/dashboard/code', icon: Code2 },
  { label: 'Email writer', href: '/dashboard/email', icon: Mail },
  { label: 'History', href: '/dashboard/history', icon: History },
  { label: 'Settings', href: '/dashboard/settings', icon: Settings },
  { label: 'Upgrade', href: '/pricing', icon: CreditCard },
]

type MobileHeaderUser = {
  name: string | null
  email: string | null
  image: string | null
  plan: 'FREE' | 'PRO'
}

function getInitials(name: string | null, email: string | null) {
  if (name) return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
  return email?.[0]?.toUpperCase() ?? 'U'
}

export function MobileHeader({ user }: { user: MobileHeaderUser }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()

  return (
    <>
      <header className="flex md:hidden h-14 items-center justify-between border-b bg-sidebar px-4 shrink-0">
        <Link
          href="/dashboard"
          onClick={() => { setOpen(false); router.refresh() }}
          className="flex items-center gap-2"
        >
          <div className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Zap size={14} />
          </div>
          <span className="font-semibold text-sm">{APP_NAME}</span>
        </Link>
        <div className="flex items-center gap-2">
          <Avatar>
            <AvatarImage src={user.image ?? undefined} />
            <AvatarFallback>{getInitials(user.name, user.email)}</AvatarFallback>
          </Avatar>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </Button>
        </div>
      </header>

      {/* Mobile drawer */}
      {open && (
        <div className="md:hidden fixed inset-0 z-50 flex flex-col bg-sidebar">
          {/* Add this close button row at the top of the drawer */}
          <div className="flex items-center justify-between px-4 py-2 border-b">
            <span className="text-sm font-medium text-sidebar-foreground">Menu</span>
            <button
              onClick={() => setOpen(false)}
              className="flex size-8 items-center justify-center rounded-md hover:bg-sidebar-accent/50 transition-colors"
              aria-label="Close menu"
            >
              <X size={18} className="text-sidebar-foreground" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
            {allNavItems.map((item) => {
              const isActive =
                item.href === '/dashboard'
                  ? pathname === '/dashboard'
                  : pathname.startsWith(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    'flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors',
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

          <div className="border-t p-4 space-y-3">
            <div className="flex items-center gap-3">
              <Avatar>
                <AvatarImage src={user.image ?? undefined} />
                <AvatarFallback>{getInitials(user.name, user.email)}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user.name ?? 'User'}</p>
                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              </div>
              <Badge variant={user.plan === 'PRO' ? 'default' : 'secondary'} className="text-[10px] h-4 px-1.5">
                {user.plan}
              </Badge>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start text-destructive hover:text-destructive gap-2"
              onClick={() => signOut({ callbackUrl: '/login' })}
            >
              <LogOut size={14} />
              Sign out
            </Button>
          </div>
        </div>
      )}
    </>
  )
}