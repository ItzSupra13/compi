"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"

interface Contest {
  id: string
  name: string
  platform: string
  start_time: string
  duration_minutes: number
  url: string
}

interface ContestListProps {
  contests: Contest[]
  syncedContestIds: Set<string>
  userId: string
}

export default function ContestList({ contests, syncedContestIds, userId }: ContestListProps) {
  const supabase = createClient()
  const [syncing, setSyncing] = useState<Set<string>>(new Set())

  const handleSyncContest = async (contest: Contest) => {
    setSyncing((prev) => new Set(prev).add(contest.id))

    try {
      const { error } = await supabase.from("synced_events").insert({
        user_id: userId,
        contest_id: contest.id,
        calendar_event_id: `event-${contest.id}`,
      })

      if (error) throw error
    } catch (error) {
      console.error("[v0] Error syncing contest:", error)
    } finally {
      setSyncing((prev) => {
        const next = new Set(prev)
        next.delete(contest.id)
        return next
      })
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getPlatformColor = (platform: string) => {
    const colors: Record<string, string> = {
      Codeforces: "bg-red-900 text-red-200",
      LeetCode: "bg-yellow-900 text-yellow-200",
      AtCoder: "bg-blue-900 text-blue-200",
    }
    return colors[platform] || "bg-slate-700 text-slate-200"
  }

  return (
    <div className="grid gap-4">
      {contests.map((contest) => (
        <div
          key={contest.id}
          className="bg-slate-800 rounded-lg p-6 border border-slate-700 hover:border-slate-600 transition"
        >
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <span className={`px-3 py-1 rounded text-sm font-semibold ${getPlatformColor(contest.platform)}`}>
                  {contest.platform}
                </span>
                {syncedContestIds.has(contest.id) && (
                  <span className="px-3 py-1 rounded text-sm font-semibold bg-green-900 text-green-200">Synced</span>
                )}
              </div>
              <h3 className="text-xl font-bold text-white mb-2">{contest.name}</h3>
              <div className="space-y-1 text-slate-300">
                <p>📅 {formatDate(contest.start_time)}</p>
                {contest.duration_minutes && <p>⏱️ Duration: {contest.duration_minutes} minutes</p>}
              </div>
            </div>
            <div className="flex gap-2">
              <a
                href={contest.url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
              >
                Join
              </a>
              {!syncedContestIds.has(contest.id) && (
                <button
                  onClick={() => handleSyncContest(contest)}
                  disabled={syncing.has(contest.id)}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition disabled:opacity-50"
                >
                  {syncing.has(contest.id) ? "Syncing..." : "Add to Calendar"}
                </button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
