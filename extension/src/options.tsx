"use client"

import { useEffect, useState } from "react"
import { chrome } from "chrome-extension-apis"

export default function Options() {
  const [reminderMinutes, setReminderMinutes] = useState(30)
  const [loading, setLoading] = useState(true)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    chrome.storage.local.get(["reminderMinutes"], (result) => {
      if (result.reminderMinutes) {
        setReminderMinutes(result.reminderMinutes)
      }
      setLoading(false)
    })
  }, [])

  const handleSave = () => {
    chrome.storage.local.set({ reminderMinutes }, () => {
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    })
  }

  if (loading) {
    return <div className="options-container">Loading...</div>
  }

  return (
    <div className="options-container">
      <div className="options-card">
        <h1>Contest Reminders Settings</h1>

        <div className="settings-section">
          <label htmlFor="reminder-minutes">Reminder Time (minutes before contest)</label>
          <div className="input-group">
            <input
              id="reminder-minutes"
              type="number"
              min="5"
              max="1440"
              value={reminderMinutes}
              onChange={(e) => setReminderMinutes(Number(e.target.value))}
            />
            <small>Set between 5 and 1440 minutes (24 hours)</small>
          </div>
        </div>

        <div className="button-group">
          <button onClick={handleSave} className="btn btn-primary">
            Save Settings
          </button>
        </div>

        {saved && <p className="success-message">Settings saved successfully!</p>}

        <div className="info-section">
          <h3>How it works</h3>
          <ul>
            <li>Connect your Google account to get started</li>
            <li>The extension automatically syncs programming contests to your calendar</li>
            <li>Contests from Codeforces, LeetCode, and AtCoder are supported</li>
            <li>Set your reminder time to get notified before each contest</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
