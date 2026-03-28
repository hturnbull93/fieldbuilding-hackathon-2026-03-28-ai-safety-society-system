import Link from 'next/link'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { PageWrapper } from '@/components/layout/PageWrapper'
import { Card, CardBody } from '@/components/ui/Card'

export default async function DashboardPage() {
  const supabase = await getSupabaseServerClient()

  const [
    { count: rolesCount },
    { count: membersCount },
    { count: processesCount },
    { count: eventsCount },
    { data: society },
  ] = await Promise.all([
    supabase.from('committee_roles').select('*', { count: 'exact', head: true }),
    supabase.from('members').select('*', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from('processes').select('*', { count: 'exact', head: true }),
    supabase.from('event_types').select('*', { count: 'exact', head: true }),
    supabase.from('society_info').select('name, purpose_text').single(),
  ])

  const stats = [
    { label: 'Committee Roles', value: rolesCount ?? 0, href: '/roles', icon: '👥' },
    { label: 'Active Members', value: membersCount ?? 0, href: '/members', icon: '🪪' },
    { label: 'Processes', value: processesCount ?? 0, href: '/processes', icon: '🔄' },
    { label: 'Event Types', value: eventsCount ?? 0, href: '/events', icon: '📅' },
  ]

  return (
    <PageWrapper
      title="Dashboard"
      description={society ? `${society.name} handover hub` : undefined}
    >
      <div className="grid grid-cols-2 gap-4 mb-8">
        {stats.map(({ label, value, href, icon }) => (
          <Link key={href} href={href}>
            <Card className="hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer">
              <CardBody>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{value}</p>
                    <p className="text-sm text-gray-500 mt-0.5">{label}</p>
                  </div>
                  <span className="text-3xl">{icon}</span>
                </div>
              </CardBody>
            </Card>
          </Link>
        ))}
      </div>

      {society?.purpose_text && (
        <Card>
          <CardBody>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-gray-700">Society Purpose</h2>
              <Link href="/society" className="text-xs text-indigo-600 hover:underline">
                Edit →
              </Link>
            </div>
            <p className="text-sm text-gray-600 line-clamp-3">{society.purpose_text}</p>
          </CardBody>
        </Card>
      )}

      {!society?.purpose_text && (
        <Card className="border-dashed">
          <CardBody>
            <div className="text-center py-4">
              <p className="text-sm text-gray-500">
                Get started by{' '}
                <Link href="/society" className="text-indigo-600 hover:underline">
                  adding your society&apos;s purpose
                </Link>
                , then create roles, members, processes, and event types.
              </p>
            </div>
          </CardBody>
        </Card>
      )}
    </PageWrapper>
  )
}
