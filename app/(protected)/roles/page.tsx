import { getSupabaseServerClient } from '@/lib/supabase/server'
import { PageWrapper } from '@/components/layout/PageWrapper'
import { RolesClient } from './RolesClient'

export default async function RolesPage() {
  const supabase = await getSupabaseServerClient()
  const { data: roles } = await supabase
    .from('committee_roles')
    .select('*')
    .order('display_order')

  return (
    <PageWrapper
      title="Committee Roles"
      description="Define the roles that make up your committee"
    >
      <RolesClient initialRoles={roles ?? []} />
    </PageWrapper>
  )
}
