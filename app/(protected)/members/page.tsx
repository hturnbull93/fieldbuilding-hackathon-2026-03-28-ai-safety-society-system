import { getSupabaseServerClient } from '@/lib/supabase/server'
import { PageWrapper } from '@/components/layout/PageWrapper'
import { MembersClient } from './MembersClient'

export default async function MembersPage() {
  const supabase = await getSupabaseServerClient()

  const [{ data: members }, { data: roles }, { data: profiles }] = await Promise.all([
    supabase
      .from('members')
      .select('id, year, is_active, profile_id, committee_role_id')
      .eq('is_active', true)
      .order('created_at'),
    supabase.from('committee_roles').select('id, name').order('display_order'),
    supabase.from('profiles').select('id, display_name').order('display_name'),
  ])

  return (
    <PageWrapper
      title="Members"
      description="Active committee members and their roles"
    >
      <MembersClient
        initialMembers={members ?? []}
        roles={roles ?? []}
        profiles={profiles ?? []}
      />
    </PageWrapper>
  )
}
