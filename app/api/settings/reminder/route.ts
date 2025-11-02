import { type NextRequest, NextResponse } from "next/server"
import { getUser, storeUser } from "@/lib/kv-storage"

export async function PUT(request: NextRequest) {
  try {
    const { extensionId, reminderMinutes } = await request.json()

    if (!extensionId || !reminderMinutes) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const user = await getUser(extensionId)
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    user.reminderMinutes = reminderMinutes
    await storeUser(extensionId, user)

    return NextResponse.json({ success: true, message: "Settings updated" }, { status: 200 })
  } catch (error) {
    console.error("[v0] Settings update error:", error)
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const extensionId = request.nextUrl.searchParams.get("extensionId")

    if (!extensionId) {
      return NextResponse.json({ error: "Missing extensionId" }, { status: 400 })
    }

    const user = await getUser(extensionId)
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, reminderMinutes: user.reminderMinutes }, { status: 200 })
  } catch (error) {
    console.error("[v0] Settings fetch error:", error)
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 })
  }
}
