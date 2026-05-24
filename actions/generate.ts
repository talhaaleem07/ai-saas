'use server'

import { z } from 'zod'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { gemini } from '@/lib/gemini'
import { PROMPTS, type ToolType } from '@/lib/prompts'
import { FREE_GENERATION_LIMIT, needsDailyReset } from '@/lib/constants'

const GenerateSchema = z.object({
  prompt: z
    .string()
    .min(10, 'Please enter at least 10 characters')
    .max(4000, 'Input is too long (max 4000 characters)'),
  type: z.enum(['blog', 'summarize', 'code', 'email']),
})

export type GenerateResult =
  | { error: string }
  | { result: string; generationId: string }

export async function generate(formData: {
  prompt: string
  type: string
}): Promise<GenerateResult> {
  const session = await auth()
  if (!session?.user?.id) {
    return { error: 'You must be signed in to generate content.' }
  }

  const validated = GenerateSchema.safeParse(formData)
  if (!validated.success) {
    return { error: validated.error.issues[0].message }
  }

  const { prompt, type } = validated.data

  // Fetch user with daily counter fields
  let user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      plan: true,
      dailyGenerations: true,
      dailyResetAt: true,
    },
  })

  if (!user) {
    return { error: 'User not found.' }
  }

  // Auto-reset daily counter if PKT day has changed
  if (needsDailyReset(user.dailyResetAt)) {
    user = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        dailyGenerations: 0,
        dailyResetAt: new Date(),
      },
      select: {
        plan: true,
        dailyGenerations: true,
        dailyResetAt: true,
      },
    })
  }

  // Enforce free tier daily limit
  if (user.plan === 'FREE' && user.dailyGenerations >= FREE_GENERATION_LIMIT) {
    return {
      error: `You have used all ${FREE_GENERATION_LIMIT} free generations for today. Resets at midnight PKT. Upgrade to Pro for unlimited access.`,
    }
  }

  const config = PROMPTS[type as ToolType]
  let aiResult: string

  try {
    const model = gemini.getGenerativeModel({
      model: 'gemini-2.5-flash',
    })

    const response = await model.generateContent(
      `${config.system}\n\n${config.userPrefix}\n\n${prompt}`
    )

    aiResult = response.response.text()

    if (!aiResult) {
      return { error: 'The AI returned an empty response. Please try again.' }
    }
  } catch (err: unknown) {
    let status = 0
    let message = ''

    if (err instanceof Error) {
      message = err.message.toLowerCase()
      const statusMatch = err.message.match(/\[(\d{3})\s/)
      if (statusMatch) status = parseInt(statusMatch[1], 10)
    }

    if (typeof err === 'object' && err !== null) {
      const e = err as Record<string, unknown>
      if (typeof e.status === 'number') status = e.status
      if (typeof e.message === 'string') message = e.message.toLowerCase()
    }

    console.error('[Gemini error] status:', status, 'message:', message)

    if (status === 400 || message.includes('api key') || message.includes('invalid')) {
      return { error: 'Gemini API key is missing or invalid.' }
    }
    if (status === 403 || message.includes('permission') || message.includes('allowlist')) {
      return { error: 'API key is restricted. Create an unrestricted key in Google AI Studio.' }
    }
    if (status === 429 || message.includes('quota') || message.includes('resource_exhausted')) {
      return { error: 'Gemini quota exceeded. Please wait a moment and try again.' }
    }
    if (status === 404 || message.includes('not found') || message.includes('model')) {
      return { error: 'Gemini model not found. The model name may be incorrect.' }
    }
    if (status === 503 || message.includes('unavailable')) {
      return { error: 'Gemini is temporarily overloaded. Please try again.' }
    }

    return { error: `AI error (${status || 'unknown'}): ${message || 'Check the server console.'}` }
  }

  // Save generation + increment daily counter atomically
  try {
    const [saved] = await prisma.$transaction([
      prisma.generation.create({
        data: {
          prompt,
          result: aiResult,
          type,
          userId: session.user.id,
        },
        select: { id: true },
      }),
      prisma.user.update({
        where: { id: session.user.id },
        data: { dailyGenerations: { increment: 1 } },
      }),
    ])

    return { result: aiResult, generationId: saved.id }
  } catch (err) {
    console.error('[DB save error]', err)
    return { result: aiResult, generationId: '' }
  }
}