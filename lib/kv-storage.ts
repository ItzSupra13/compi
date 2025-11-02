import { kv } from "@vercel/kv"

interface User {
  extensionId: string
  googleAccessToken: string
  googleRefreshToken: string
  email: string
  reminderMinutes: number
  createdAt: string
  lastSync: string
}

interface SyncedContest {
  contestId: string
  contestName: string
  platform: string
  startTime: string
  calendarEventId: string
  userId: string
}

// Users
export async function storeUser(extensionId: string, user: User) {
  await kv.set(`user:${extensionId}`, JSON.stringify(user), { ex: 2592000 })
}

export async function getUser(extensionId: string): Promise<User | null> {
  const data = await kv.get(`user:${extensionId}`)
  return data ? JSON.parse(data as string) : null
}

export async function getAllUsers(): Promise<User[]> {
  const keys = await kv.keys("user:*")
  const users: User[] = []

  for (const key of keys) {
    const data = await kv.get(key)
    if (data) {
      users.push(JSON.parse(data as string))
    }
  }

  return users
}

export async function deleteUser(extensionId: string) {
  await kv.del(`user:${extensionId}`)
}

// Synced Contests
export async function storeSyncedContest(contest: SyncedContest) {
  const key = `synced:${contest.userId}:${contest.contestId}`
  await kv.set(key, JSON.stringify(contest), { ex: 7776000 })
}

export async function getSyncedContests(userId: string): Promise<SyncedContest[]> {
  const keys = await kv.keys(`synced:${userId}:*`)
  const contests: SyncedContest[] = []

  for (const key of keys) {
    const data = await kv.get(key)
    if (data) {
      contests.push(JSON.parse(data as string))
    }
  }

  return contests
}

// Sync Status
export async function setLastSyncTime(userId: string, timestamp: string) {
  await kv.set(`lastSync:${userId}`, timestamp)
}

export async function getLastSyncTime(userId: string): Promise<string | null> {
  return await kv.get(`lastSync:${userId}`)
}

export async function setGlobalSyncTime(timestamp: string) {
  await kv.set("globalSync", timestamp)
}

export async function getGlobalSyncTime(): Promise<string | null> {
  return await kv.get("globalSync")
}
