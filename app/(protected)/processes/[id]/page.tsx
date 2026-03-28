import { notFound } from 'next/navigation'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { PageWrapper } from '@/components/layout/PageWrapper'
import { ProcessEditor } from './ProcessEditor'

export default async function ProcessDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await getSupabaseServerClient()

  const [{ data: process }, { data: assignments }, { data: roles }] = await Promise.all([
    supabase.from('processes').select('*').eq('id', id).single(),
    supabase.from('process_role_assignments').select('committee_role_id').eq('process_id', id),
    supabase.from('committee_roles').select('id, name').order('display_order'),
  ])

  if (!process) notFound()

  return (
    <PageWrapper title={process.title} description="Edit process details and instructions">
      <ProcessEditor
        process={process}
        assignedRoleIds={(assignments ?? []).map((a) => a.committee_role_id)}
        roles={roles ?? []}
      />
    </PageWrapper>
  )
}
