'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { getSupabaseBrowserClient } from '@/lib/supabase/client'
import { Database } from '@/types/database'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { MarkdownEditor } from '@/components/shared/MarkdownEditor'
import { MarkdownRenderer } from '@/components/shared/MarkdownRenderer'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { clsx } from 'clsx'

type EventType = Database['public']['Tables']['event_types']['Row']
type Instruction = { id: string; committee_role_id: string; instructions_markdown: string }
type Role = { id: string; name: string }

interface EventEditorProps {
  event: EventType
  instructions: Instruction[]
  roles: Role[]
}

export function EventEditor({ event, instructions, roles }: EventEditorProps) {
  const router = useRouter()
  const supabase = getSupabaseBrowserClient()

  const [title, setTitle] = useState(event.title)
  const [description, setDescription] = useState(event.description)
  const [cadence, setCadence] = useState(event.cadence)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [showDelete, setShowDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Per-role instructions state: roleId -> markdown
  const [roleInstructions, setRoleInstructions] = useState<Record<string, string>>(
    Object.fromEntries(instructions.map((i) => [i.committee_role_id, i.instructions_markdown]))
  )
  const [activeRoleId, setActiveRoleId] = useState<string>(roles[0]?.id ?? '')
  const [savingRole, setSavingRole] = useState(false)
  const [savedRole, setSavedRole] = useState<string | null>(null)

  async function handleSaveDetails() {
    setSaving(true)
    setError(null)
    setSaved(false)

    const { error } = await supabase
      .from('event_types')
      .update({ title: title.trim(), description, cadence })
      .eq('id', event.id)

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

  async function handleSaveRoleInstructions(roleId: string) {
    setSavingRole(true)
    setSavedRole(null)
    const markdown = roleInstructions[roleId] ?? ''

    const existing = instructions.find((i) => i.committee_role_id === roleId)

    if (existing) {
      await supabase
        .from('event_type_role_instructions')
        .update({ instructions_markdown: markdown })
        .eq('id', existing.id)
    } else {
      await supabase.from('event_type_role_instructions').insert({
        event_type_id: event.id,
        committee_role_id: roleId,
        instructions_markdown: markdown,
      })
    }

    setSavedRole(roleId)
    setSavingRole(false)
    router.refresh()
    setTimeout(() => setSavedRole(null), 3000)
  }

  async function handleDelete() {
    setDeleting(true)
    const { error } = await supabase.from('event_types').delete().eq('id', event.id)
    if (error) {
      setError(error.message)
      setDeleting(false)
      return
    }
    router.push('/events')
    router.refresh()
  }

  return (
    <div className="space-y-6">
      {/* Details */}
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
              placeholder="Brief description of this event type"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Cadence</label>
            <input
              type="text"
              value={cadence}
              onChange={(e) => setCadence(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="e.g. Annual, Monthly, Each semester"
            />
          </div>
        </CardBody>
      </Card>

      <div className="flex items-center gap-3">
        <Button onClick={handleSaveDetails} disabled={saving}>
          {saving ? 'Saving…' : 'Save details'}
        </Button>
        {saved && <p className="text-sm text-green-600">Saved!</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>

      {/* Per-role instructions */}
      {roles.length > 0 && (
        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold text-gray-700">Role instructions</h2>
            <p className="text-xs text-gray-400 mt-0.5">What each role needs to do for this event</p>
          </CardHeader>
          <CardBody className="p-0">
            {/* Tab bar */}
            <div className="flex border-b border-gray-100 overflow-x-auto">
              {roles.map((role) => (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setActiveRoleId(role.id)}
                  className={clsx(
                    'px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors',
                    activeRoleId === role.id
                      ? 'border-indigo-600 text-indigo-700'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  )}
                >
                  {role.name}
                  {roleInstructions[role.id] ? ' ✓' : ''}
                </button>
              ))}
            </div>

            {/* Active role editor */}
            {activeRoleId && (
              <div className="p-6 space-y-4">
                <MarkdownEditor
                  value={roleInstructions[activeRoleId] ?? ''}
                  onChange={(v) =>
                    setRoleInstructions((prev) => ({ ...prev, [activeRoleId]: v }))
                  }
                  placeholder={`Instructions for the ${roles.find((r) => r.id === activeRoleId)?.name ?? 'role'} during this event…`}
                  rows={10}
                />
                <div className="flex items-center gap-3">
                  <Button
                    size="sm"
                    onClick={() => handleSaveRoleInstructions(activeRoleId)}
                    disabled={savingRole}
                  >
                    {savingRole ? 'Saving…' : 'Save instructions'}
                  </Button>
                  {savedRole === activeRoleId && (
                    <p className="text-sm text-green-600">Saved!</p>
                  )}
                </div>
              </div>
            )}
          </CardBody>
        </Card>
      )}

      {roles.length === 0 && (
        <Card className="border-dashed">
          <CardBody>
            <p className="text-sm text-gray-500 text-center py-2">
              Create committee roles first, then you can add per-role instructions here.
            </p>
          </CardBody>
        </Card>
      )}

      <div className="flex justify-end">
        <Button variant="ghost" onClick={() => setShowDelete(true)}>
          <span className="text-red-500">Delete event type</span>
        </Button>
      </div>

      <ConfirmDialog
        open={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleDelete}
        title="Delete event type"
        message={`Are you sure you want to delete "${title}"? This cannot be undone.`}
        loading={deleting}
      />
    </div>
  )
}
