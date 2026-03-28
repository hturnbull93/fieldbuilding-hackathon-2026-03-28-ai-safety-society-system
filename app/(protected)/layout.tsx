import { redirect } from 'next/navigation'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { Sidebar } from '@/components/layout/Sidebar'

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const supabase = await getSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: societyInfo } = await supabase
    .from('society_info')
    .select('name')
    .single()

  return (
    <div className="flex min-h-screen">
      <Sidebar societyName={societyInfo?.name ?? 'My Society'} />
      <main className="flex-1 min-w-0 flex flex-col">{children}</main>
    </div>
  )
}
