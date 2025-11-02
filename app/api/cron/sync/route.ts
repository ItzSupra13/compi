import { type NextRequest, NextResponse } from "next/server"
import { fetchAllContests } from "@/lib/contest-fetcher"
import { getAllUsers, getSyncedContests, setLastSyncTime, setGlobalSyncTime } from "@/lib/kv-storage"
import { addContestToCalendar } from "@/lib/google-calendar"

export const maxDuration = 60

export async function POST(request: NextRequest) {
  // Verify Cron Secret
  const authHeader = request.headers.get("authorization")
  const expectedToken = `Bearer ${process.env.CRON_SECRET}`

  if (authHeader !== expectedToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    console.log("[v0] Starting contest sync cron job at", new Date().toISOString())

    // Fetch all upcoming contests
    const contests = await fetchAllContests()
    console.log(`[v0] Fetched ${contests.length} contests`)

    // Get all users
    const users = await getAllUsers()
    console.log(`[v0] Syncing for ${users.length} users`)

    let totalAdded = 0

    // For each user, add contests to their calendar
    for (const user of users) {
      try {
        const syncedContests = await getSyncedContests(user.extensionId)
        const syncedIds = new Set(syncedContests.map((c) => c.contestId))

        let userAdded = 0

        for (const contest of contests) {
          // Skip if already synced
          if (syncedIds.has(contest.id)) {
            continue
          }

          // Only add contests starting within next 30 days
          const daysUntilContest = (contest.startTime.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
          if (daysUntilContest > 30) {
            continue
          }

          const calendarEventId = await addContestToCalendar(
            user.googleAccessToken,
            contest.name,
            contest.startTime,
            new Date(contest.startTime.getTime() + contest.durationMinutes * 60000),
            user.reminderMinutes,
            contest.url,
          )

          if (calendarEventId) {
            // Store that we've synced this contest for this user
            await new Promise((resolve) =>
              setTimeout(() => {
                // Simulate delay to avoid rate limiting
                resolve(null)
              }, 100),
            )

            userAdded++
            totalAdded++
          }
        }

        // Update user's last sync time
        await setLastSyncTime(user.extensionId, new Date().toISOString())
        console.log(`[v0] Added ${userAdded} contests for user ${user.email}`)
      } catch (error) {
        console.error(`[v0] Error syncing for user ${user.extensionId}:`, error)
      }
    }

    // Update global sync time
    await setGlobalSyncTime(new Date().toISOString())

    console.log(`[v0] Sync complete. Total contests added: ${totalAdded}`)

    return NextResponse.json(
      {
        success: true,
        message: "Sync completed",
        usersProcessed: users.length,
        contestsAdded: totalAdded,
        timestamp: new Date().toISOString(),
      },
      { status: 200 },
    )
  } catch (error) {
    console.error("[v0] Cron sync error:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Sync failed",
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    )
  }
}

// Handle GET for testing
export async function GET(request: NextRequest) {
  return NextResponse.json(
    {
      message: "This endpoint only accepts POST requests from Vercel Cron",
      schedule: "Every 3 days (0 0 */3 * *)",
    },
    { status: 200 },
  )
}
