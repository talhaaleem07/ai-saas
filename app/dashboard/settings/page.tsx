import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { SettingsForm } from '@/components/dashboard/settings-form'

export default async function SettingsPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      name: true,
      email: true,
      image: true,
      plan: true,
      password: true,
      createdAt: true,
    },
  })

  if (!user) redirect('/login')

  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your account details
        </p>
      </div>

      <SettingsForm
        user={{
          name: user.name,
          email: user.email,
          image: user.image,
          plan: user.plan,
          hasPassword: !!user.password,
        }}
      />
    </div>
  )
}