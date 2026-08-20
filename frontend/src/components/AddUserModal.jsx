import { useState } from 'react'
import { Modal } from './Modal'
import { Input } from './Input'
import { Select } from './Select'
import { Button } from './Button'

const ROLES = [
  { value: 'member', label: 'Member' },
  { value: 'manager', label: 'Manager' },
  { value: 'admin', label: 'Admin' },
]

export function AddUserModal({ open, onClose, onSubmit, submitting }) {
  const [form, setForm] = useState({ name: '', email: '', role: 'member' })
  const [error, setError] = useState(null)

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    try {
      await onSubmit(form)
      setForm({ name: '', email: '', role: 'member' })
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add Team Member"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="add-user-form" loading={submitting}>
            Add Member
          </Button>
        </>
      }
    >
      <form id="add-user-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="Name"
          value={form.name}
          onChange={(e) => update('name', e.target.value)}
          required
        />
        <Input
          label="Email"
          type="email"
          value={form.email}
          onChange={(e) => update('email', e.target.value)}
          required
        />
        <Select label="Role" options={ROLES} value={form.role} onChange={(e) => update('role', e.target.value)} />
        {error && <p className="text-xs text-red-600">{error}</p>}
      </form>
    </Modal>
  )
}
