'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { getSupabaseBrowserClient } from '@/lib/supabase/client'
import { Database } from '@/types/database'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { MarkdownEditor } from '@/components/shared/MarkdownEditor'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'

type Process = Database['public']['Tables']['processes']['Row']
type Role = { id: string; name: string }

interface ProcessEditorProps {
  process: Process
  assignedRoleIds: string[]
  roles: Role[]
}

export function ProcessEditor({ process, assignedRoleIds, roles }: ProcessEditorProps) {
  const router = useRouter()
  const supabase = getSupabaseBrowserClient()

  const [title, setTitle] = useState(process.title)
  const [description, setDescription] = useState(process.description)
  const [frequency, setFrequency] = useState(process.frequency)
  const [instructions, setInstructions] = useState(process.instructions_markdown)
  const [selectedRoleIds, setSelectedRoleIds] = useState<Set<string>>(new Set(assignedRoleIds))
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [showDelete, setShowDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function toggleRole(id: string) {
    setSelectedRoleIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  async function handleSave() {
    setSaving(true)
    setError(null)
    setSaved(false)

    // Update process
    const { error: updateError } = await supabase
      .from('processes')
      .update({ title: title.trim(), description, frequency, instructions_markdown: instructions })
      .eq('id', process.id)

    if (updateError) {
      setError(updateError.message)
      setSaving(false)
      return
    }

    // Sync role assignments: delete all, re-insert
    await supabase.from('process_role_assignments').delete().eq('process_id', process.id)

    if (selectedRoleIds.size > 0) {
      const inserts = Array.from(selectedRoleIds).map((rid) => ({
        process_id: process.id,
        committee_role_id: rid,
      }))
      const { error: insertError } = await supabase.from('process_role_assignments').insert(inserts)
      if (insertError) {
        setError(insertError.message)
        setSaving(false)
        return
      }
    }

    setSaved(true)
    setSaving(false)
    router.refresh()
    setTimeout(() => setSaved(false), 3000)
  }

  async function handleDelete() {
    setDeleting(true)
    const { error } = await supabase.from('processes').delete().eq('id', process.id)
    if (error) {
      setError(error.message)
      setDeleting(false)
      return
    }
    router.push('/processes')
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><h2 className="text-sm font-semibold text-gray-700">Details</h2></CardHeader>
        <CardBody className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
              placeholder="Brief summary of this process"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Frequency / cadence</label>
            <input
              type="text"
              value={frequency}
              onChange={(e) => setFrequency(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="e.g. Weekly, Every semester, Ad-hoc"
            />
          </div>
        </CardBody>
      </Card>

      {roles.length > 0 && (
        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold text-gray-700">Responsible roles</h2>
          </CardHeader>
          <CardBody>
            <div className="flex flex-wrap gap-2">
              {roles.map((role) => (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => toggleRole(role.id)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                    selectedRoleIds.has(role.id)
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-indigo-300'
                  }`}
                >
                  {role.name}
                </button>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      <Card>
        <CardHeader>
          <div>
            <h2 className="text-sm font-semibold text-gray-700">Step-by-step instructions</h2>
            <p className="text-xs text-gray-400 mt-0.5">Supports Markdown formatting</p>
          </div>
        </CardHeader>
        <CardBody>
          <MarkdownEditor
            value={instructions}
            onChange={setInstructions}
            placeholder="Write step-by-step instructions for how to carry out this process…"
            rows={14}
          />
        </CardBody>
      </Card>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </Button>
          {saved && <p className="text-sm text-green-600">Saved!</p>}
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
        <Button variant="ghost" onClick={() => setShowDelete(true)}>
          <span className="text-red-500">Delete process</span>
        </Button>
      </div>

      <ConfirmDialog
        open={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleDelete}
        title="Delete process"
        message={`Are you sure you want to delete "${title}"? This cannot be undone.`}
        loading={deleting}
      />
    </div>
  )
}
