import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import ContestList from "@/components/contest-list"
import Link from "next/link"

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/")
  }

  // Fetch contests from Supabase
  const { data: contests } = await supabase
    .from("contests")
    .select("*")
    .gte("start_time", new Date().toISOString())
    .order("start_time", { ascending: true })
    .limit(50)

  // Fetch user's synced events
  const { data: syncedEvents } = await supabase.from("synced_events").select("contest_id").eq("user_id", user.id)

  const syncedContestIds = new Set(syncedEvents?.map((e) => e.contest_id) || [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      <header className="bg-slate-900 border-b border-slate-700 shadow-lg">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-white">Contest Reminders</h1>
              <p className="text-slate-400 mt-1">
                Logged in as: <span className="text-blue-400">{user.email}</span>
              </p>
            </div>
            <div className="flex gap-3">
              <Link
                href="/settings"
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition"
              >
                Settings
              </Link>
              <form action="/auth/signout" method="post" className="inline">
                <button
                  type="submit"
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition"
                >
                  Sign Out
                </button>
              </form>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">Upcoming Contests</h2>
          <p className="text-slate-300">{contests?.length || 0} contests scheduled for the next 30 days</p>
        </div>

        {contests && contests.length > 0 ? (
          <ContestList contests={contests} syncedContestIds={syncedContestIds} userId={user.id} />
        ) : (
          <div className="text-center py-12">
            <p className="text-slate-400 text-lg">No contests scheduled</p>
          </div>
        )}
      </main>
    </div>
  )
}
