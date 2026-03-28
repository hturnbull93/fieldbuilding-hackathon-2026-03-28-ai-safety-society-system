import Link from 'next/link'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { PageWrapper } from '@/components/layout/PageWrapper'
import { Card, CardBody } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { NewProcessButton } from './NewProcessButton'

export default async function ProcessesPage() {
  const supabase = await getSupabaseServerClient()

  const [{ data: processes }, { data: roles }] = await Promise.all([
    supabase.from('processes').select('id, title, description, frequency, display_order').order('display_order'),
    supabase.from('committee_roles').select('id, name').order('display_order'),
  ])

  // Fetch role assignments for all processes
  const { data: assignments } = await supabase
    .from('process_role_assignments')
    .select('process_id, committee_role_id')

  const roleMap = Object.fromEntries((roles ?? []).map((r) => [r.id, r.name]))

  const assignmentsByProcess = (assignments ?? []).reduce<Record<string, string[]>>(
    (acc, a) => {
      if (!acc[a.process_id]) acc[a.process_id] = []
      acc[a.process_id].push(a.committee_role_id)
      return acc
    },
    {}
  )

  return (
    <PageWrapper
      title="Processes"
      description="Recurring tasks and responsibilities for your committee"
      actions={<NewProcessButton />}
    >
      <div className="space-y-3">
        {(processes ?? []).length === 0 && (
          <Card className="border-dashed">
            <CardBody>
              <p className="text-sm text-gray-500 text-center py-4">
                No processes yet. Create your first recurring process.
              </p>
            </CardBody>
          </Card>
        )}

        {(processes ?? []).map((process) => {
          const roleIds = assignmentsByProcess[process.id] ?? []
          return (
            <Link key={process.id} href={`/processes/${process.id}`}>
              <Card className="hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer">
                <CardBody>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900">{process.title}</p>
                      {process.description && (
                        <p className="text-sm text-gray-500 mt-0.5 line-clamp-2">{process.description}</p>
                      )}
                      <div className="flex flex-wrap items-center gap-1.5 mt-2">
                        {process.frequency && (
                          <Badge color="gray">{process.frequency}</Badge>
                        )}
                        {roleIds.map((rid) => (
                          <Badge key={rid} color="indigo">{roleMap[rid] ?? rid}</Badge>
                        ))}
                      </div>
                    </div>
                    <span className="text-gray-400 text-sm shrink-0">→</span>
                  </div>
                </CardBody>
              </Card>
            </Link>
          )
        })}
      </div>
    </PageWrapper>
  )
}
