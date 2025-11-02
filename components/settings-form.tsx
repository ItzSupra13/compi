"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import Link from "next/link"

interface SettingsFormProps {
  initialSettings: any
  userId: string
}

export default function SettingsForm({ initialSettings, userId }: SettingsFormProps) {
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [settings, setSettings] = useState({
    reminderMinutes: 30,
    autoSyncEnabled: true,
    emailReminders: true,
    platformFilter: ["Codeforces", "LeetCode", "AtCoder"],
  })

  useEffect(() => {
    if (initialSettings) {
      setSettings({
        reminderMinutes: initialSettings.reminder_minutes || 30,
        autoSyncEnabled: initialSettings.auto_sync_enabled ?? true,
        emailReminders: initialSettings.email_reminders ?? true,
        platformFilter: initialSettings.platform_filter || ["Codeforces", "LeetCode", "AtCoder"],
      })
    }
  }, [initialSettings])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setSaved(false)

    try {
      const { error } = await supabase
        .from("user_settings")
        .upsert({
          user_id: userId,
          reminder_minutes: settings.reminderMinutes,
          auto_sync_enabled: settings.autoSyncEnabled,
          email_reminders: settings.emailReminders,
          platform_filter: settings.platformFilter,
        })
        .eq("user_id", userId)

      if (error) throw error

      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (error) {
      console.error("[v0] Error saving settings:", error)
      alert("Failed to save settings")
    } finally {
      setLoading(false)
    }
  }

  const togglePlatform = (platform: string) => {
    setSettings((prev) => ({
      ...prev,
      platformFilter: prev.platformFilter.includes(platform)
        ? prev.platformFilter.filter((p) => p !== platform)
        : [...prev.platformFilter, platform],
    }))
  }

  return (
    <div className="bg-slate-800 rounded-lg p-6 border border-slate-700 shadow-lg">
      <form onSubmit={handleSave} className="space-y-6">
        {/* Reminder Time */}
        <div>
          <label className="block text-sm font-semibold text-slate-300 mb-3">
            Reminder Time (minutes before contest)
          </label>
          <input
            type="range"
            min="5"
            max="1440"
            step="5"
            value={settings.reminderMinutes}
            onChange={(e) =>
              setSettings({
                ...settings,
                reminderMinutes: Number.parseInt(e.target.value),
              })
            }
            className="w-full"
          />
          <p className="text-sm text-slate-400 mt-2">
            You will be reminded {settings.reminderMinutes} minutes before each contest
          </p>
        </div>

        {/* Platform Filter */}
        <div>
          <label className="block text-sm font-semibold text-slate-300 mb-3">Platforms to Track</label>
          <div className="space-y-2">
            {["Codeforces", "LeetCode", "AtCoder"].map((platform) => (
              <label key={platform} className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.platformFilter.includes(platform)}
                  onChange={() => togglePlatform(platform)}
                  className="w-4 h-4 rounded bg-slate-700 border border-slate-600"
                />
                <span className="text-slate-300">{platform}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Auto Sync */}
        <div>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.autoSyncEnabled}
              onChange={(e) => setSettings({ ...settings, autoSyncEnabled: e.target.checked })}
              className="w-4 h-4 rounded bg-slate-700 border border-slate-600"
            />
            <span className="text-slate-300 font-semibold">Auto-sync contests to Google Calendar</span>
          </label>
        </div>

        {/* Email Reminders */}
        <div>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.emailReminders}
              onChange={(e) => setSettings({ ...settings, emailReminders: e.target.checked })}
              className="w-4 h-4 rounded bg-slate-700 border border-slate-600"
            />
            <span className="text-slate-300 font-semibold">Send email reminders</span>
          </label>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-6">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition disabled:opacity-50"
          >
            {loading ? "Saving..." : "Save Settings"}
          </button>
          <Link
            href="/dashboard"
            className="flex-1 px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-semibold text-center transition"
          >
            Back to Dashboard
          </Link>
        </div>

        {saved && (
          <div className="p-4 bg-green-900 text-green-200 rounded-lg text-sm">Settings saved successfully!</div>
        )}
      </form>
    </div>
  )
}
