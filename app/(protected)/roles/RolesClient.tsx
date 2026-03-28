'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { getSupabaseBrowserClient } from '@/lib/supabase/client'
import { Database } from '@/types/database'
import { Card, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { Modal } from '@/components/ui/Modal'

type Role = Database['public']['Tables']['committee_roles']['Row']

interface RolesClientProps {
  initialRoles: Role[]
}

export function RolesClient({ initialRoles }: RolesClientProps) {
  const router = useRouter()
  const supabase = getSupabaseBrowserClient()

  const [roles, setRoles] = useState(initialRoles)
  const [editingRole, setEditingRole] = useState<Role | null>(null)
  const [deletingRole, setDeletingRole] = useState<Role | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [newName, setNewName] = useState('')
  const [newDescription, setNewDescription] = useState('')
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleAdd() {
    if (!newName.trim()) return
    setSaving(true)
    setError(null)

    const { data, error } = await supabase
      .from('committee_roles')
      .insert({ name: newName.trim(), description: newDescription.trim(), display_order: roles.length })
      .select()
      .single()

    if (error) {
      setError(error.message)
      setSaving(false)
      return
    }

    setRoles((prev) => [...prev, data])
    setNewName('')
    setNewDescription('')
    setShowAddModal(false)
    setSaving(false)
    router.refresh()
  }

  async function handleUpdate() {
    if (!editingRole) return
    setSaving(true)
    setError(null)

    const { error } = await supabase
      .from('committee_roles')
      .update({ name: editingRole.name, description: editingRole.description })
      .eq('id', editingRole.id)

    if (error) {
      setError(error.message)
      setSaving(false)
      return
    }

    setRoles((prev) => prev.map((r) => (r.id === editingRole.id ? editingRole : r)))
    setEditingRole(null)
    setSaving(false)
    router.refresh()
  }

  async function handleDelete() {
    if (!deletingRole) return
    setDeleting(true)

    const { error } = await supabase.from('committee_roles').delete().eq('id', deletingRole.id)

    if (error) {
      setError(error.message)
      setDeleting(false)
      return
    }

    setRoles((prev) => prev.filter((r) => r.id !== deletingRole.id))
    setDeletingRole(null)
    setDeleting(false)
    router.refresh()
  }

  return (
    <>
      <div className="space-y-3">
        {roles.length === 0 && (
          <Card className="border-dashed">
            <CardBody>
              <p className="text-sm text-gray-500 text-center py-4">
                No roles yet. Add your first committee role.
              </p>
            </CardBody>
          </Card>
        )}

        {roles.map((role) => (
          <Card key={role.id}>
            <CardBody className="flex items-start gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900">{role.name}</p>
                {role.description && (
                  <p className="text-sm text-gray-500 mt-0.5">{role.description}</p>
                )}
              </div>
              <div className="flex gap-1.5 shrink-0">
                <Button size="sm" variant="ghost" onClick={() => setEditingRole(role)}>
                  Edit
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setDeletingRole(role)}>
                  <span className="text-red-500">Delete</span>
                </Button>
              </div>
            </CardBody>
          </Card>
        ))}

        <div className="pt-2">
          <Button onClick={() => setShowAddModal(true)}>+ Add role</Button>
        </div>
      </div>

      {/* Add modal */}
      <Modal open={showAddModal} onClose={() => setShowAddModal(false)} title="Add committee role">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Role name</label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="e.g. President"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <textarea
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
              placeholder="Brief description of this role"
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setShowAddModal(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleAdd} disabled={saving || !newName.trim()}>
              {saving ? 'Saving…' : 'Add role'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Edit modal */}
      <Modal
        open={!!editingRole}
        onClose={() => setEditingRole(null)}
        title="Edit committee role"
      >
        {editingRole && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Role name</label>
              <input
                type="text"
                value={editingRole.name}
                onChange={(e) => setEditingRole({ ...editingRole, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={editingRole.description}
                onChange={(e) => setEditingRole({ ...editingRole, description: e.target.value })}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setEditingRole(null)} disabled={saving}>
                Cancel
              </Button>
              <Button onClick={handleUpdate} disabled={saving}>
                {saving ? 'Saving…' : 'Save changes'}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete confirm */}
      <ConfirmDialog
        open={!!deletingRole}
        onClose={() => setDeletingRole(null)}
        onConfirm={handleDelete}
        title="Delete role"
        message={`Are you sure you want to delete the "${deletingRole?.name}" role? This cannot be undone. Any members assigned this role must be reassigned first.`}
        loading={deleting}
      />
    </>
  )
}
