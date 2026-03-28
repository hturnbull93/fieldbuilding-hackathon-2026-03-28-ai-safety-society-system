import { notFound } from 'next/navigation'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { PageWrapper } from '@/components/layout/PageWrapper'
import { EventEditor } from './EventEditor'

export default async function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await getSupabaseServerClient()

  const [{ data: event }, { data: instructions }, { data: roles }] = await Promise.all([
    supabase.from('event_types').select('*').eq('id', id).single(),
    supabase
      .from('event_type_role_instructions')
      .select('id, committee_role_id, instructions_markdown')
      .eq('event_type_id', id),
    supabase.from('committee_roles').select('id, name').order('display_order'),
  ])

  if (!event) notFound()

  return (
    <PageWrapper title={event.title} description="Edit event type details and per-role instructions">
      <EventEditor
        event={event}
        instructions={instructions ?? []}
        roles={roles ?? []}
      />
    </PageWrapper>
  )
}
