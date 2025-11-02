import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import AdminPanel from "@/components/admin-panel"

export default async function AdminPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/")
  }

  // Check if user is admin (for now, just check if they exist)
  const { data: userRecord } = await supabase.from("users").select("*").eq("id", user.id).single()

  if (!userRecord) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Access Denied</h1>
          <p className="text-slate-400">You do not have admin access</p>
        </div>
      </div>
    )
  }

  // Fetch all contests
  const { data: contests } = await supabase.from("contests").select("*").order("start_time", { ascending: false })

  // Fetch stats
  const { count: totalUsers } = await supabase.from("users").select("*", { count: "exact", head: true })

  const { count: syncedEvents } = await supabase.from("synced_events").select("*", { count: "exact", head: true })

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      <header className="bg-slate-900 border-b border-slate-700 shadow-lg">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-white">Admin Panel</h1>
          <p className="text-slate-400 mt-1">Manage contests and view analytics</p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <h3 className="text-slate-400 text-sm font-semibold mb-2">Total Users</h3>
            <p className="text-3xl font-bold text-white">{totalUsers || 0}</p>
          </div>
          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <h3 className="text-slate-400 text-sm font-semibold mb-2">Contests</h3>
            <p className="text-3xl font-bold text-white">{contests?.length || 0}</p>
          </div>
          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <h3 className="text-slate-400 text-sm font-semibold mb-2">Synced Events</h3>
            <p className="text-3xl font-bold text-white">{syncedEvents || 0}</p>
          </div>
        </div>

        {/* Admin Panel */}
        <AdminPanel contests={contests || []} />
      </main>
    </div>
  )
}
