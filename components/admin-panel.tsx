"use client"

import type React from "react"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"

interface Contest {
  id: string
  name: string
  platform: string
  start_time: string
  duration_minutes: number
  url: string
  synced_by_cron: boolean
}

export default function AdminPanel({ contests }: { contests: Contest[] }) {
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [newContest, setNewContest] = useState({
    name: "",
    platform: "Codeforces",
    startTime: "",
    durationMinutes: 120,
    url: "",
  })

  const handleAddContest = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const { error } = await supabase.from("contests").insert({
        id: `manual-${Date.now()}`,
        name: newContest.name,
        platform: newContest.platform,
        start_time: newContest.startTime,
        duration_minutes: newContest.durationMinutes,
        url: newContest.url,
        synced_by_cron: false,
      })

      if (error) throw error

      setNewContest({
        name: "",
        platform: "Codeforces",
        startTime: "",
        durationMinutes: 120,
        url: "",
      })

      alert("Contest added successfully!")
    } catch (error) {
      console.error("[v0] Error adding contest:", error)
      alert("Failed to add contest")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Add Contest Form */}
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h2 className="text-2xl font-bold text-white mb-6">Add New Contest</h2>
        <form onSubmit={handleAddContest} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Contest Name"
              value={newContest.name}
              onChange={(e) => setNewContest({ ...newContest, name: e.target.value })}
              className="px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-blue-500 outline-none"
              required
            />
            <select
              value={newContest.platform}
              onChange={(e) => setNewContest({ ...newContest, platform: e.target.value })}
              className="px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-blue-500 outline-none"
            >
              <option>Codeforces</option>
              <option>LeetCode</option>
              <option>AtCoder</option>
            </select>
          </div>
          <input
            type="datetime-local"
            value={newContest.startTime}
            onChange={(e) => setNewContest({ ...newContest, startTime: e.target.value })}
            className="w-full px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-blue-500 outline-none"
            required
          />
          <input
            type="number"
            placeholder="Duration (minutes)"
            value={newContest.durationMinutes}
            onChange={(e) =>
              setNewContest({
                ...newContest,
                durationMinutes: Number.parseInt(e.target.value),
              })
            }
            className="w-full px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-blue-500 outline-none"
          />
          <input
            type="url"
            placeholder="Contest URL"
            value={newContest.url}
            onChange={(e) => setNewContest({ ...newContest, url: e.target.value })}
            className="w-full px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-blue-500 outline-none"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition disabled:opacity-50"
          >
            {loading ? "Adding..." : "Add Contest"}
          </button>
        </form>
      </div>

      {/* Contests List */}
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h2 className="text-2xl font-bold text-white mb-6">All Contests</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-700">
              <tr>
                <th className="text-left py-3 px-4 font-semibold text-slate-300">Name</th>
                <th className="text-left py-3 px-4 font-semibold text-slate-300">Platform</th>
                <th className="text-left py-3 px-4 font-semibold text-slate-300">Start Time</th>
                <th className="text-left py-3 px-4 font-semibold text-slate-300">Duration</th>
                <th className="text-left py-3 px-4 font-semibold text-slate-300">Source</th>
              </tr>
            </thead>
            <tbody>
              {contests.map((contest) => (
                <tr key={contest.id} className="border-b border-slate-700 hover:bg-slate-700 transition">
                  <td className="py-3 px-4 text-white">{contest.name}</td>
                  <td className="py-3 px-4 text-slate-400">{contest.platform}</td>
                  <td className="py-3 px-4 text-slate-400">{new Date(contest.start_time).toLocaleDateString()}</td>
                  <td className="py-3 px-4 text-slate-400">{contest.duration_minutes}m</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${
                        contest.synced_by_cron ? "bg-green-900 text-green-200" : "bg-blue-900 text-blue-200"
                      }`}
                    >
                      {contest.synced_by_cron ? "Cron" : "Manual"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
