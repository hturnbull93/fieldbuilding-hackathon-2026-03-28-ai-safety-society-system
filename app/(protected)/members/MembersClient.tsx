'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { getSupabaseBrowserClient } from '@/lib/supabase/client'
import { Card, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'

interface MemberRow {
  id: string
  year: number
  is_active: boolean
  profile_id: string
  committee_role_id: string
}

interface ProfileRow {
  id: string
  display_name: string
}

interface RoleRow {
  id: string
  name: string
}

interface MembersClientProps {
  initialMembers: MemberRow[]
  roles: RoleRow[]
  profiles: ProfileRow[]
}

export function MembersClient({ initialMembers, roles, profiles }: MembersClientProps) {
  const router = useRouter()
  const supabase = getSupabaseBrowserClient()

  const [members, setMembers] = useState(initialMembers)
  const [showAddModal, setShowAddModal] = useState(false)
  const [removingMember, setRemovingMember] = useState<MemberRow | null>(null)
  const [selectedProfileId, setSelectedProfileId] = useState('')
  const [selectedRoleId, setSelectedRoleId] = useState('')
  const [year, setYear] = useState(new Date().getFullYear())
  const [saving, setSaving] = useState(false)
  const [removing, setRemoving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const profileMap = Object.fromEntries(profiles.map((p) => [p.id, p.display_name]))
  const roleMap = Object.fromEntries(roles.map((r) => [r.id, r.name]))

  async function handleAdd() {
    if (!selectedProfileId || !selectedRoleId) return
    setSaving(true)
    setError(null)

    const { data, error } = await supabase
      .from('members')
      .insert({ profile_id: selectedProfileId, committee_role_id: selectedRoleId, year, is_active: true })
      .select()
      .single()

    if (error) {
      setError(error.message)
      setSaving(false)
      return
    }

    setMembers((prev) => [...prev, data])
    setShowAddModal(false)
    setSelectedProfileId('')
    setSelectedRoleId('')
    setSaving(false)
    router.refresh()
  }

  async function handleRemove() {
    if (!removingMember) return
    setRemoving(true)

    const { error } = await supabase
      .from('members')
      .update({ is_active: false })
      .eq('id', removingMember.id)

    if (error) {
      setRemoving(false)
      return
    }

    setMembers((prev) => prev.filter((m) => m.id !== removingMember.id))
    setRemovingMember(null)
    setRemoving(false)
    router.refresh()
  }

  return (
    <>
      <div className="space-y-3">
        {members.length === 0 && (
          <Card className="border-dashed">
            <CardBody>
              <p className="text-sm text-gray-500 text-center py-4">
                No active members. Add a committee member to get started.
              </p>
            </CardBody>
          </Card>
        )}

        {members.map((member) => (
          <Card key={member.id}>
            <CardBody className="flex items-center gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900">
                  {profileMap[member.profile_id] ?? 'Unknown'}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge color="indigo">{roleMap[member.committee_role_id] ?? 'Unknown role'}</Badge>
                  <span className="text-xs text-gray-400">{member.year}</span>
                </div>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setRemovingMember(member)}
              >
                <span className="text-red-500">Remove</span>
              </Button>
            </CardBody>
          </Card>
        ))}

        <div className="pt-2">
          <Button onClick={() => setShowAddModal(true)}>+ Add member</Button>
        </div>
      </div>

      <Modal open={showAddModal} onClose={() => setShowAddModal(false)} title="Add committee member">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Member</label>
            <select
              value={selectedProfileId}
              onChange={(e) => setSelectedProfileId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
            >
              <option value="">Select a member…</option>
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>{p.display_name}</option>
              ))}
            </select>
            <p className="text-xs text-gray-400 mt-1">Only signed-up users appear here.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
            <select
              value={selectedRoleId}
              onChange={(e) => setSelectedRoleId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
            >
              <option value="">Select a role…</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              min={2000}
              max={2100}
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setShowAddModal(false)} disabled={saving}>
              Cancel
            </Button>
            <Button
              onClick={handleAdd}
              disabled={saving || !selectedProfileId || !selectedRoleId}
            >
              {saving ? 'Adding…' : 'Add member'}
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!removingMember}
        onClose={() => setRemovingMember(null)}
        onConfirm={handleRemove}
        title="Remove member"
        message={`Remove ${profileMap[removingMember?.profile_id ?? ''] ?? 'this member'} from the active committee?`}
        confirmLabel="Remove"
        loading={removing}
      />
    </>
  )
}
