'use client'

import { signOut } from 'next-auth/react'
import { LogOut, Settings, CreditCard } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import Link from 'next/link'

type UserMenuUser = {
  name: string | null
  email: string | null
  image: string | null
  plan: 'FREE' | 'PRO'
}

function getInitials(name: string | null, email: string | null): string {
  if (name) {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }
  return email?.[0]?.toUpperCase() ?? 'U'
}

export function UserMenu({ user }: { user: UserMenuUser }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-sm transition-colors hover:bg-sidebar-accent/50 outline-none">
          <Avatar size="sm">
            <AvatarImage src={user.image ?? undefined} alt={user.name ?? ''} />
            <AvatarFallback>
              {getInitials(user.name, user.email)}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-1 flex-col items-start min-w-0">
            <span className="truncate text-xs font-medium text-sidebar-foreground leading-tight">
              {user.name ?? 'User'}
            </span>
            <span className="truncate text-[11px] text-sidebar-foreground/50 leading-tight">
              {user.email}
            </span>
          </div>
          <Badge
            variant={user.plan === 'PRO' ? 'default' : 'secondary'}
            className="text-[10px] h-4 px-1.5 shrink-0"
          >
            {user.plan}
          </Badge>
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" side="top" className="w-52">
        <DropdownMenuLabel className="flex flex-col gap-0.5">
          <span className="font-medium">{user.name ?? 'User'}</span>
          <span className="text-xs font-normal text-muted-foreground truncate">
            {user.email}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/dashboard/settings">
            <Settings size={14} />
            Settings
          </Link>
        </DropdownMenuItem>
        {user.plan === 'FREE' && (
          <DropdownMenuItem asChild>
            <Link href="/pricing">
              <CreditCard size={14} />
              Upgrade to Pro
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="text-destructive focus:text-destructive"
          onSelect={() => signOut({ callbackUrl: '/login' })}
        >
          <LogOut size={14} />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
