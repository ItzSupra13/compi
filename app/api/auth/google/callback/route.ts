import { type NextRequest, NextResponse } from "next/server"
import { initializeGoogleAuth, exchangeCodeForTokens } from "@/lib/google-calendar"
import { decodeState } from "@/lib/auth"
import { storeUser } from "@/lib/kv-storage"
import { google } from "googleapis"

export async function GET(request: NextRequest) {
  try {
    const code = request.nextUrl.searchParams.get("code")
    const state = request.nextUrl.searchParams.get("state")

    if (!code || !state) {
      return NextResponse.json({ error: "Missing code or state" }, { status: 400 })
    }

    const decodedState = decodeState(state)
    if (!decodedState) {
      return NextResponse.json({ error: "Invalid state" }, { status: 400 })
    }

    const oauth2Client = initializeGoogleAuth()
    const tokens = await exchangeCodeForTokens(oauth2Client, code)

    if (!tokens) {
      return NextResponse.json({ error: "Failed to exchange code for tokens" }, { status: 400 })
    }

    // Get user email
    oauth2Client.setCredentials(tokens)
    const people = google.people("v1")
    const userProfile = await people.people.get({
      auth: oauth2Client,
      resourceName: "people/me",
      personFields: "emailAddresses",
    })

    const email = userProfile.data.emailAddresses?.[0]?.value || "unknown"

    // Store user in KV
    await storeUser(decodedState.extensionId, {
      extensionId: decodedState.extensionId,
      googleAccessToken: tokens.access_token || "",
      googleRefreshToken: tokens.refresh_token || "",
      email,
      reminderMinutes: 30,
      createdAt: new Date().toISOString(),
      lastSync: new Date().toISOString(),
    })

    // Redirect back to extension
    const redirectUrl = `chrome-extension://${decodedState.extensionId}/callback.html?success=true&email=${email}`
    return NextResponse.redirect(redirectUrl)
  } catch (error) {
    console.error("[v0] Auth callback error:", error)
    return NextResponse.json({ error: "Authentication failed" }, { status: 500 })
  }
}
