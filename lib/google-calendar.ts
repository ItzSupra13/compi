import { google } from "googleapis"

const calendar = google.calendar("v3")

interface CalendarEvent {
  summary: string
  description: string
  start: { dateTime: string; timeZone: string }
  end: { dateTime: string; timeZone: string }
  reminders: { useDefault: boolean; overrides?: Array<{ method: string; minutes: number }> }
}

export async function addContestToCalendar(
  accessToken: string,
  contestName: string,
  startTime: Date,
  endTime: Date,
  reminderMinutes: number,
  url: string,
): Promise<string | null> {
  try {
    const auth = new google.auth.OAuth2()
    auth.setCredentials({ access_token: accessToken })

    const event: CalendarEvent = {
      summary: `Contest: ${contestName}`,
      description: `Coding contest\n\nJoin: ${url}`,
      start: {
        dateTime: startTime.toISOString(),
        timeZone: "UTC",
      },
      end: {
        dateTime: endTime.toISOString(),
        timeZone: "UTC",
      },
      reminders: {
        useDefault: false,
        overrides: [
          { method: "notification", minutes: reminderMinutes },
          { method: "email", minutes: reminderMinutes },
        ],
      },
    }

    const response = await calendar.events.insert({
      auth,
      calendarId: "primary",
      requestBody: event,
    })

    return response.data.id || null
  } catch (error) {
    console.error("[v0] Google Calendar error:", error)
    return null
  }
}

export async function getCalendarEvents(accessToken: string, timeMin: Date, timeMax: Date): Promise<any[]> {
  try {
    const auth = new google.auth.OAuth2()
    auth.setCredentials({ access_token: accessToken })

    const response = await calendar.events.list({
      auth,
      calendarId: "primary",
      timeMin: timeMin.toISOString(),
      timeMax: timeMax.toISOString(),
      singleEvents: true,
      orderBy: "startTime",
    })

    return response.data.items || []
  } catch (error) {
    console.error("[v0] Error fetching calendar events:", error)
    return []
  }
}

export function initializeGoogleAuth() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI,
  )
}

export function getGoogleAuthUrl(oauth2Client: any, state: string): string {
  return oauth2Client.generateAuthUrl({
    access_type: "offline",
    scope: ["https://www.googleapis.com/auth/calendar"],
    state,
  })
}

export async function exchangeCodeForTokens(oauth2Client: any, code: string) {
  try {
    const { tokens } = await oauth2Client.getToken(code)
    return tokens
  } catch (error) {
    console.error("[v0] Error exchanging code for tokens:", error)
    return null
  }
}
