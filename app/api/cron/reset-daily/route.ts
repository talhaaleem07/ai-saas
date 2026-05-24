import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// This route is called by Vercel Cron at 19:00 UTC = 00:00 PKT
export async function GET(req: NextRequest) {
  // Verify the request is from Vercel Cron
  const authHeader = req.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const result = await prisma.user.updateMany({
      data: {
        dailyGenerations: 0,
        dailyResetAt: new Date(),
      },
    })

    console.log(`[Cron] Daily reset complete. Users reset: ${result.count}`)

    return NextResponse.json({
      success: true,
      usersReset: result.count,
      resetAt: new Date().toISOString(),
    })
  } catch (err) {
    console.error('[Cron] Daily reset failed:', err)
    return NextResponse.json({ error: 'Reset failed' }, { status: 500 })
  }
}