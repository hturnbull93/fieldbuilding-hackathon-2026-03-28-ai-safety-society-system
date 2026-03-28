import Link from 'next/link'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { PageWrapper } from '@/components/layout/PageWrapper'
import { Card, CardBody } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { NewEventButton } from './NewEventButton'

export default async function EventsPage() {
  const supabase = await getSupabaseServerClient()

  const [{ data: events }, { data: instructions }] = await Promise.all([
    supabase.from('event_types').select('id, title, description, cadence, display_order').order('display_order'),
    supabase.from('event_type_role_instructions').select('event_type_id, committee_role_id'),
  ])

  const instructionCountByEvent = (instructions ?? []).reduce<Record<string, number>>((acc, i) => {
    acc[i.event_type_id] = (acc[i.event_type_id] ?? 0) + 1
    return acc
  }, {})

  return (
    <PageWrapper
      title="Event Types"
      description="Types of events your society runs and per-role instructions"
      actions={<NewEventButton />}
    >
      <div className="space-y-3">
        {(events ?? []).length === 0 && (
          <Card className="border-dashed">
            <CardBody>
              <p className="text-sm text-gray-500 text-center py-4">
                No event types yet. Create your first event type.
              </p>
            </CardBody>
          </Card>
        )}

        {(events ?? []).map((event) => (
          <Link key={event.id} href={`/events/${event.id}`}>
            <Card className="hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer">
              <CardBody>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900">{event.title}</p>
                    {event.description && (
                      <p className="text-sm text-gray-500 mt-0.5 line-clamp-2">{event.description}</p>
                    )}
                    <div className="flex items-center gap-1.5 mt-2">
                      {event.cadence && <Badge color="gray">{event.cadence}</Badge>}
                      {(instructionCountByEvent[event.id] ?? 0) > 0 && (
                        <Badge color="green">
                          {instructionCountByEvent[event.id]} role instruction{instructionCountByEvent[event.id] !== 1 ? 's' : ''}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <span className="text-gray-400 text-sm shrink-0">→</span>
                </div>
              </CardBody>
            </Card>
          </Link>
        ))}
      </div>
    </PageWrapper>
  )
}
