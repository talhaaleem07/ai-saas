// actions/history.ts
'use server'

import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function deleteGeneration(
  id: string
): Promise<{ success: true } | { error: string }> {
  const session = await auth()
  if (!session?.user?.id) {
    return { error: 'You must be signed in.' }
  }

  // Confirm the generation belongs to this user before deleting
  const generation = await prisma.generation.findUnique({
    where: { id },
    select: { userId: true },
  })

  if (!generation) {
    return { error: 'Generation not found.' }
  }

  if (generation.userId !== session.user.id) {
    return { error: 'Not authorized.' }
  }

  await prisma.generation.delete({ where: { id } })

  // Revalidate both pages so the UI refreshes server-side data
  revalidatePath('/dashboard')
  revalidatePath('/dashboard/history')

  return { success: true }
} 