// Background Service Worker for Contest Reminders Extension

// Declare the chrome variable
declare const chrome: any

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === "GET_EXTENSION_ID") {
    sendResponse({ extensionId: chrome.runtime.id })
  }

  if (request.type === "STORE_USER") {
    chrome.storage.local.set({ user: request.user }, () => {
      sendResponse({ success: true })
    })
    return true
  }

  if (request.type === "GET_USER") {
    chrome.storage.local.get(["user"], (result) => {
      sendResponse({ user: result.user || null })
    })
    return true
  }

  if (request.type === "LOGOUT") {
    chrome.storage.local.remove(["user"], () => {
      sendResponse({ success: true })
    })
    return true
  }
})

// Listen for OAuth callback
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === "AUTH_CALLBACK") {
    const { code, extensionId } = request

    // Exchange code for tokens via backend
    fetch(`${process.env.BACKEND_URL}/api/auth/google/callback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, extensionId }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          chrome.storage.local.set({ user: data.user }, () => {
            sendResponse({ success: true })
          })
        }
      })
      .catch((err) => {
        console.error("[v0] Auth callback error:", err)
        sendResponse({ success: false })
      })

    return true
  }
})

// Check for updates periodically
chrome.alarms.create("checkForUpdates", { periodInMinutes: 60 })

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "checkForUpdates") {
    console.log("[v0] Checking for contest updates")
    // Could trigger a sync check here
  }
})
