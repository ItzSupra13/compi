import axios from "axios"

export interface Contest {
  id: string
  name: string
  platform: string
  startTime: Date
  durationMinutes: number
  url: string
}

// Codeforces API
async function fetchCodeforcesContests(): Promise<Contest[]> {
  try {
    const response = await axios.get("https://codeforces.com/api/contest.list?gym=false", {
      timeout: 5000,
    })

    const now = Date.now()
    return response.data.result
      .filter((c: any) => c.phase === "BEFORE" && new Date(c.startTimeSeconds * 1000).getTime() > now)
      .slice(0, 5)
      .map((c: any) => ({
        id: `cf-${c.id}`,
        name: c.name,
        platform: "Codeforces",
        startTime: new Date(c.startTimeSeconds * 1000),
        durationMinutes: Math.floor(c.durationSeconds / 60),
        url: `https://codeforces.com/contests/${c.id}`,
      }))
  } catch (error) {
    console.error("[v0] Codeforces fetch error:", error)
    return []
  }
}

// LeetCode API
async function fetchLeetCodeContests(): Promise<Contest[]> {
  try {
    const response = await axios.get("https://leetcode.com/graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      data: {
        query: `{
          allContests {
            contests {
              id
              title
              startTime
              duration
              originStartTime
            }
          }
        }`,
      },
      timeout: 5000,
    })

    const contests = response.data.data?.allContests?.contests || []
    const now = Date.now() / 1000

    return contests
      .filter((c: any) => c.startTime > now)
      .slice(0, 5)
      .map((c: any) => ({
        id: `lc-${c.id}`,
        name: c.title,
        platform: "LeetCode",
        startTime: new Date(c.startTime * 1000),
        durationMinutes: Math.floor(c.duration / 60),
        url: `https://leetcode.com/contest/${c.id}`,
      }))
  } catch (error) {
    console.error("[v0] LeetCode fetch error:", error)
    return []
  }
}

// AtCoder API
async function fetchAtCoderContests(): Promise<Contest[]> {
  try {
    const response = await axios.get("https://atcoder.jp/api/v2/contests?lang=en", {
      timeout: 5000,
    })

    const now = new Date()
    return response.data
      .filter((c: any) => new Date(c.start_time) > now)
      .slice(0, 5)
      .map((c: any) => ({
        id: `ac-${c.id}`,
        name: c.title,
        platform: "AtCoder",
        startTime: new Date(c.start_time),
        durationMinutes: Math.floor((new Date(c.end_time).getTime() - new Date(c.start_time).getTime()) / 60000),
        url: `https://atcoder.jp/contests/${c.id}`,
      }))
  } catch (error) {
    console.error("[v0] AtCoder fetch error:", error)
    return []
  }
}

export async function fetchAllContests(): Promise<Contest[]> {
  try {
    const [codeforces, leetcode, atcoder] = await Promise.all([
      fetchCodeforcesContests(),
      fetchLeetCodeContests(),
      fetchAtCoderContests(),
    ])

    // Remove duplicates and sort by start time
    const allContests = [...codeforces, ...leetcode, ...atcoder]
    const uniqueContests = Array.from(new Map(allContests.map((c) => [c.id, c])).values()).sort(
      (a, b) => a.startTime.getTime() - b.startTime.getTime(),
    )

    return uniqueContests
  } catch (error) {
    console.error("[v0] Error fetching all contests:", error)
    return []
  }
}
