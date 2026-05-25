import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { Sidebar } from '@/components/dashboard/sidebar'
import { MobileHeader } from '@/components/dashboard/mobile-header'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  if (!session?.user) {
    redirect('/login')
  }

  // Fetch fresh user data (plan may have changed since JWT was issued)
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      plan: true,
      _count: { select: { generations: true } },
    },
  })

  if (!user) {
    redirect('/login')
  }

  return (
    <div className="dashboard-shell flex h-screen max-h-screen overflow-hidden bg-background">
      <style>{`html, body { overflow: hidden; height: 100%; }`}</style>
      <Sidebar user={user} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <MobileHeader user={user} />
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
