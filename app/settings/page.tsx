import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import SettingsForm from "@/components/settings-form"

export default async function SettingsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/")
  }

  // Fetch user settings
  const { data: settings } = await supabase.from("user_settings").select("*").eq("user_id", user.id).single()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      <header className="bg-slate-900 border-b border-slate-700 shadow-lg">
        <div className="max-w-2xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-white">Settings</h1>
          <p className="text-slate-400 mt-1">Manage your preferences</p>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        <SettingsForm initialSettings={settings} userId={user.id} />
      </main>
    </div>
  )
}
