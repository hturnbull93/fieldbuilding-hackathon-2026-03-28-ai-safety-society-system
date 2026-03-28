'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { getSupabaseBrowserClient } from '@/lib/supabase/client'
import { Database } from '@/types/database'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { MarkdownEditor } from '@/components/shared/MarkdownEditor'

type SocietyInfo = Database['public']['Tables']['society_info']['Row']

export function SocietyEditor({ initialData }: { initialData: SocietyInfo }) {
  const router = useRouter()
  const supabase = getSupabaseBrowserClient()

  const [name, setName] = useState(initialData.name)
  const [purposeText, setPurposeText] = useState(initialData.purpose_text)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isDirty = name !== initialData.name || purposeText !== initialData.purpose_text

  async function handleSave() {
    setSaving(true)
    setError(null)
    setSaved(false)

    const { error } = await supabase
      .from('society_info')
      .update({ name: name.trim(), purpose_text: purposeText })
      .eq('id', initialData.id)

    if (error) {
      setError(error.message)
      setSaving(false)
      return
    }

    setSaved(true)
    setSaving(false)
    router.refresh()
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold text-gray-700">Society name</h2>
        </CardHeader>
        <CardBody>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            placeholder="e.g. Drama Society"
          />
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-gray-700">Purpose &amp; mission</h2>
              <p className="text-xs text-gray-400 mt-0.5">Supports Markdown formatting</p>
            </div>
          </div>
        </CardHeader>
        <CardBody>
          <MarkdownEditor
            value={purposeText}
            onChange={setPurposeText}
            placeholder="Describe what your society is about, its goals, and its values…"
            rows={12}
          />
        </CardBody>
      </Card>

      <div className="flex items-center gap-3">
        <Button onClick={handleSave} disabled={saving || !isDirty}>
          {saving ? 'Saving…' : 'Save changes'}
        </Button>
        {saved && <p className="text-sm text-green-600">Saved!</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    </div>
  )
}
