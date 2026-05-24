export const FREE_GENERATION_LIMIT = 5
export const APP_NAME = 'AI SaaS'
export const APP_DESCRIPTION = 'Generate blog posts, summaries, and more with AI'

// PKT is UTC+5 — midnight PKT = 19:00 UTC
// Returns the most recent midnight PKT as a UTC Date
export function getPKTDayStart(): Date {
  const now = new Date()
  const dayStart = new Date(now)
  dayStart.setUTCHours(19, 0, 0, 0)
  // If current UTC time is before 19:00, the PKT day started yesterday at 19:00 UTC
  if (now.getUTCHours() < 19) {
    dayStart.setUTCDate(dayStart.getUTCDate() - 1)
  }
  return dayStart
}

// Check if a user's daily counter needs resetting
export function needsDailyReset(dailyResetAt: Date): boolean {
  const pktDayStart = getPKTDayStart()
  return dailyResetAt < pktDayStart
}