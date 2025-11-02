"use client"

import { useEffect, useState } from "react"
import { chrome } from "chrome"

interface Contest {
  id: string
  name: string
  platform: string
  startTime: string
  durationMinutes: number
  url: string
}

interface User {
  email: string
  reminderMinutes: number
  lastSync: string
}

export default function Popup() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [contests, setContests] = useState<Contest[]>([])
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)

  useEffect(() => {
    checkLoginStatus()
    loadContests()
  }, [])

  const checkLoginStatus = async () => {
    const result = await chrome.storage.local.get(["user"])
    if (result.user) {
      setIsLoggedIn(true)
      setUser(result.user)
    }
    setLoading(false)
  }

  const loadContests = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL || "http://localhost:3000"}/api/contests`)
      const data = await response.json()
      if (data.contests) {
        setContests(data.contests.slice(0, 5))
      }
    } catch (error) {
      console.error("[v0] Failed to load contests:", error)
    }
  }

  const handleLogin = () => {
    const backendUrl = process.env.REACT_APP_BACKEND_URL || "http://localhost:3000"
    const extensionId = chrome.runtime.id
    window.open(
      `${backendUrl}/api/auth/google/start?extensionId=${extensionId}&redirect=${encodeURIComponent(chrome.runtime.getURL("options.html"))}`,
      "auth_window",
      "width=500,height=600",
    )
  }

  const handleSync = async () => {
    setSyncing(true)
    try {
      const result = await chrome.storage.local.get(["user"])
      if (!result.user) {
        alert("Please login first")
        return
      }

      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL || "http://localhost:3000"}/api/calendar/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userToken: result.user.googleAccessToken,
        }),
      })

      if (response.ok) {
        alert("Contests synced to calendar!")
        loadContests()
      }
    } catch (error) {
      console.error("[v0] Sync error:", error)
      alert("Sync failed")
    } finally {
      setSyncing(false)
    }
  }

  const handleSettings = () => {
    chrome.runtime.openOptionsPage()
  }

  return (
    <div className="popup-container">
      <div className="popup-header">
        <h1>Contest Reminders</h1>
      </div>

      {loading ? (
        <div className="popup-content">
          <p>Loading...</p>
        </div>
      ) : isLoggedIn ? (
        <div className="popup-content">
          <div className="user-info">
            <p>
              <strong>Logged in as:</strong>
            </p>
            <p>{user?.email}</p>
            <p>
              <small>Reminder: {user?.reminderMinutes} min before</small>
            </p>
          </div>

          <div className="contests-list">
            <h3>Upcoming Contests</h3>
            {contests.length > 0 ? (
              contests.map((contest) => (
                <div key={contest.id} className="contest-item">
                  <div className="contest-info">
                    <strong>{contest.name}</strong>
                    <small>{contest.platform}</small>
                    <small>{new Date(contest.startTime).toLocaleString()}</small>
                  </div>
                </div>
              ))
            ) : (
              <p className="no-contests">No contests available</p>
            )}
          </div>

          <div className="popup-actions">
            <button onClick={handleSync} disabled={syncing} className="btn btn-primary">
              {syncing ? "Syncing..." : "Sync to Calendar"}
            </button>
            <button onClick={handleSettings} className="btn btn-secondary">
              Settings
            </button>
            <button
              onClick={() => {
                chrome.storage.local.remove(["user"])
                setIsLoggedIn(false)
                setUser(null)
              }}
              className="btn btn-danger"
            >
              Logout
            </button>
          </div>
        </div>
      ) : (
        <div className="popup-content">
          <p className="login-message">Login with Google to get started</p>
          <button onClick={handleLogin} className="btn btn-primary">
            Login with Google
          </button>
        </div>
      )}
    </div>
  )
}
