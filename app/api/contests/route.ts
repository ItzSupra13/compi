import { type NextRequest, NextResponse } from "next/server"
import { fetchAllContests } from "@/lib/contest-fetcher"

export const revalidate = 3600 // Cache for 1 hour

export async function GET(request: NextRequest) {
  try {
    const contests = await fetchAllContests()

    return NextResponse.json(
      {
        success: true,
        count: contests.length,
        contests,
        fetchedAt: new Date().toISOString(),
      },
      { status: 200 },
    )
  } catch (error) {
    console.error("[v0] Contests fetch error:", error)
    return NextResponse.json({ error: "Failed to fetch contests" }, { status: 500 })
  }
}
