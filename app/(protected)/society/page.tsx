import { getSupabaseServerClient } from '@/lib/supabase/server'
import { PageWrapper } from '@/components/layout/PageWrapper'
import { SocietyEditor } from './SocietyEditor'

export default async function SocietyPage() {
  const supabase = await getSupabaseServerClient()
  const { data: society } = await supabase.from('society_info').select('*').single()

  return (
    <PageWrapper
      title="Society"
      description="Your society's identity and purpose document"
    >
      <SocietyEditor initialData={society ?? { id: '', name: '', purpose_text: '', updated_at: '', updated_by: null }} />
    </PageWrapper>
  )
}
