'use server'

import { z } from 'zod'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

const SettingsSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
})

const PasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters'),
})

export async function updateName(formData: { name: string }) {
  const session = await auth()
  if (!session?.user?.id) return { error: 'Not authenticated' }

  const validated = SettingsSchema.safeParse(formData)
  if (!validated.success) {
    return { error: validated.error.issues[0].message }
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: { name: validated.data.name },
  })

  return { success: true }
}

export async function updatePassword(formData: {
  currentPassword: string
  newPassword: string
}) {
  const session = await auth()
  if (!session?.user?.id) return { error: 'Not authenticated' }

  const validated = PasswordSchema.safeParse(formData)
  if (!validated.success) {
    return { error: validated.error.issues[0].message }
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { password: true },
  })

  if (!user?.password) {
    return { error: 'Password change is not available for Google accounts' }
  }

  const match = await bcrypt.compare(
    validated.data.currentPassword,
    user.password
  )

  if (!match) {
    return { error: 'Current password is incorrect' }
  }

  const hashed = await bcrypt.hash(validated.data.newPassword, 12)

  await prisma.user.update({
    where: { id: session.user.id },
    data: { password: hashed },
  })

  return { success: true }
}