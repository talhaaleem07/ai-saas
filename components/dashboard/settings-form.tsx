'use client'

import { useState, useTransition, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { updateName, updatePassword } from '@/actions/settings'
import { uploadAvatar } from '@/actions/uploadAvatar'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Camera, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

type SettingsFormProps = {
  user: {
    name: string | null
    email: string | null
    image: string | null
    plan: 'FREE' | 'PRO'
    hasPassword: boolean
  }
}

function getInitials(name: string | null, email: string | null): string {
  if (name) return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
  return email?.[0]?.toUpperCase() ?? 'U'
}

export function SettingsForm({ user }: SettingsFormProps) {
  const [name, setName] = useState(user.name ?? '')
  const [avatarUrl, setAvatarUrl] = useState(user.image)
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' })
  const [isNamePending, startNameTransition] = useTransition()
  const [isPasswordPending, startPasswordTransition] = useTransition()
  const [isAvatarPending, startAvatarTransition] = useTransition()
  const fileInputRef = useRef<HTMLInputElement>(null)

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    const formData = new FormData()
    formData.append('avatar', file)

    startAvatarTransition(async () => {
      const result = await uploadAvatar(formData)
      if ('error' in result) {
        toast.error(result.error!)
      } else {
        setAvatarUrl(result.url!)
        toast.success('Avatar updated!')
      }
    })
  }

  function handleNameSubmit(e: React.FormEvent) {
    e.preventDefault()
    startNameTransition(async () => {
      const result = await updateName({ name })
      if ('error' in result) {
        toast.error(result.error!)
      } else {
        toast.success('Name updated successfully')
      }
    })
  }

  function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault()
    startPasswordTransition(async () => {
      const result = await updatePassword(passwords)
      if ('error' in result) {
        toast.error(result.error!)
      } else {
        toast.success('Password updated successfully')
        setPasswords({ currentPassword: '', newPassword: '' })
      }
    })
  }

  return (
    <div className="space-y-4">
      {/* Avatar */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Profile picture</CardTitle>
          <CardDescription>Click the avatar to upload a new photo</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isAvatarPending}
              className="relative group shrink-0"
            >
              <div className="size-16 rounded-full overflow-hidden bg-muted flex items-center justify-center ring-1 ring-foreground/10">
                {avatarUrl ? (
                  <Image
                    src={avatarUrl}
                    alt="Avatar"
                    width={64}
                    height={64}
                    className="object-cover size-full"
                  />
                ) : (
                  <span className="text-lg font-medium text-muted-foreground">
                    {getInitials(user.name, user.email)}
                  </span>
                )}
              </div>
              <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                {isAvatarPending ? (
                  <Loader2 size={16} className="text-white animate-spin" />
                ) : (
                  <Camera size={16} className="text-white" />
                )}
              </div>
            </button>
            <div>
              <p className="text-sm font-medium">{user.name ?? 'User'}</p>
              <p className="text-xs text-muted-foreground">{user.email}</p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isAvatarPending}
                className="text-xs text-primary hover:underline mt-1 disabled:opacity-50"
              >
                {isAvatarPending ? 'Uploading…' : 'Change photo'}
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>
        </CardContent>
      </Card>

      {/* Account info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Account information</CardTitle>
          <CardDescription>Update your display name</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label>Email</Label>
            <Input value={user.email ?? ''} disabled />
            <p className="text-xs text-muted-foreground">Email cannot be changed</p>
          </div>

          <Separator />

          <form onSubmit={handleNameSubmit} className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="name">Display name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
              />
            </div>
            <Button type="submit" size="sm" disabled={isNamePending || name === user.name}>
              {isNamePending ? 'Saving…' : 'Save name'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Subscription */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Subscription</CardTitle>
          <CardDescription>Your current plan and billing</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">
              {user.plan === 'PRO' ? 'Pro plan' : 'Free plan'}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {user.plan === 'PRO' ? 'Unlimited AI generations' : 'Up to 5 AI generations'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={user.plan === 'PRO' ? 'default' : 'secondary'}>
              {user.plan}
            </Badge>
            {user.plan === 'FREE' && (
              <Link
                href="/pricing"
                className="h-7 px-2.5 inline-flex items-center rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-colors"
              >
                Upgrade
              </Link>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Password */}
      {user.hasPassword && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Change password</CardTitle>
            <CardDescription>Update your password to keep your account secure</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordSubmit} className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="currentPassword">Current password</Label>
                <Input
                  id="currentPassword"
                  type="password"
                  value={passwords.currentPassword}
                  onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                  placeholder="Enter current password"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="newPassword">New password</Label>
                <Input
                  id="newPassword"
                  type="password"
                  value={passwords.newPassword}
                  onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                  placeholder="Min 8 characters"
                />
              </div>
              <Button
                type="submit"
                size="sm"
                disabled={isPasswordPending || !passwords.currentPassword || !passwords.newPassword}
              >
                {isPasswordPending ? 'Updating…' : 'Update password'}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  )
}