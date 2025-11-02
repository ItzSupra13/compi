// Centralized API client for backend communication

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3000"

interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

class ApiClient {
  private baseUrl: string

  constructor(baseUrl: string = BACKEND_URL) {
    this.baseUrl = baseUrl
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
    try {
      const url = `${this.baseUrl}${endpoint}`
      const response = await fetch(url, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options.headers,
        },
      })

      const data = await response.json()

      if (!response.ok) {
        return {
          success: false,
          error: data.error || `HTTP ${response.status}`,
        }
      }

      return {
        success: true,
        data,
      }
    } catch (error) {
      console.error("[v0] API request failed:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  // Contests endpoints
  async getContests() {
    return this.request("/api/contests")
  }

  async getContestsFromDb() {
    return this.request("/api/contests/db")
  }

  // Auth endpoints
  async startOAuth(extensionId: string) {
    return this.request("/api/auth/google/start", {
      method: "POST",
      body: JSON.stringify({ extensionId }),
    })
  }

  // Calendar endpoints
  async addToCalendar(contestData: {
    extensionId: string
    userToken: string
    contestName: string
    startTime: string
    durationMinutes: number
    reminderMinutes: number
    url: string
  }) {
    return this.request("/api/calendar/add", {
      method: "POST",
      body: JSON.stringify(contestData),
    })
  }

  // Settings endpoints
  async getReminderSettings(extensionId: string) {
    return this.request(`/api/settings/reminder?extensionId=${extensionId}`)
  }

  async updateReminderSettings(extensionId: string, reminderMinutes: number) {
    return this.request("/api/settings/reminder", {
      method: "PUT",
      body: JSON.stringify({ extensionId, reminderMinutes }),
    })
  }

  // Health check
  async healthCheck() {
    return this.request("/api/health")
  }

  // Cron sync
  async triggerSync(cronSecret: string) {
    return this.request("/api/cron/sync", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cronSecret}`,
      },
    })
  }
}

export const apiClient = new ApiClient()
