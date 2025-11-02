import { type NextRequest, NextResponse } from "next/server"
import { addContestToCalendar } from "@/lib/google-calendar"
import { storeSyncedContest, getUser } from "@/lib/kv-storage"

export async function POST(request: NextRequest) {
  try {
    const { extensionId, contestId, contestName, startTime, durationMinutes, url } = await request.json()

    if (!extensionId || !contestId || !contestName || !startTime) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const user = await getUser(extensionId)
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const start = new Date(startTime)
    const end = new Date(start.getTime() + (durationMinutes || 120) * 60000)

    const calendarEventId = await addContestToCalendar(
      user.googleAccessToken,
      contestName,
      start,
      end,
      user.reminderMinutes,
      url,
    )

    if (calendarEventId) {
      await storeSyncedContest({
        contestId,
        contestName,
        platform: contestName.split(":")[0] || "Unknown",
        startTime: startTime,
        calendarEventId,
        userId: extensionId,
      })

      return NextResponse.json(
        { success: true, calendarEventId, message: "Contest added to calendar" },
        { status: 200 },
      )
    } else {
      return NextResponse.json({ error: "Failed to add contest to calendar" }, { status: 500 })
    }
  } catch (error) {
    console.error("[v0] Add calendar error:", error)
    return NextResponse.json({ error: "Failed to add calendar event" }, { status: 500 })
  }
}
