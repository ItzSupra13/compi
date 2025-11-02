import { type NextRequest, NextResponse } from "next/server"
import { initializeGoogleAuth, getGoogleAuthUrl } from "@/lib/google-calendar"
import { generateCsrfToken, encodeState } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const { extensionId } = await request.json()

    if (!extensionId) {
      return NextResponse.json({ error: "Missing extensionId" }, { status: 400 })
    }

    const oauth2Client = initializeGoogleAuth()
    const csrfToken = generateCsrfToken()
    const state = encodeState(extensionId, csrfToken)

    const authUrl = getGoogleAuthUrl(oauth2Client, state)

    return NextResponse.json({ authUrl, csrfToken }, { status: 200 })
  } catch (error) {
    console.error("[v0] Auth start error:", error)
    return NextResponse.json({ error: "Failed to start authentication" }, { status: 500 })
  }
}
