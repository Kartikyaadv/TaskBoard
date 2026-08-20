import { useEffect, useState } from 'react'
import { Modal } from './Modal'
import { Input, Textarea } from './Input'
import { Select } from './Select'
import { Button } from './Button'
import { TASK_PRIORITIES, TASK_STATUSES } from '../utils/constants'

const EMPTY_FORM = {
  title: '',
  description: '',
  status: 'pending',
  priority: 'medium',
  assigned_to: '',
  due_date: '',
}

// Pass `task` to edit, omit it to create.
export function TaskFormModal({ open, onClose, onSubmit, task, users, submitting }) {
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (!open) return
    setErrors({})
    setForm(
      task
        ? {
            title: task.title,
            description: task.description ?? '',
            status: task.status,
            priority: task.priority,
            assigned_to: task.assignee?.id ?? '',
            due_date: task.due_date ?? '',
          }
        : EMPTY_FORM
    )
  }, [open, task])

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  function validate() {
    const next = {}
    if (!form.title.trim()) next.title = 'Title is required'
    if (form.title.length > 200) next.title = 'Title must be 200 characters or fewer'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    onSubmit({
      title: form.title.trim(),
      description: form.description.trim() || null,
      status: form.status,
      priority: form.priority,
      assigned_to: form.assigned_to ? Number(form.assigned_to) : null,
      due_date: form.due_date || null,
    })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={task ? 'Edit Task' : 'Create Task'}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="task-form" loading={submitting}>
            {task ? 'Save Changes' : 'Create Task'}
          </Button>
        </>
      }
    >
      <form id="task-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="Title"
          value={form.title}
          onChange={(e) => update('title', e.target.value)}
          error={errors.title}
          maxLength={200}
          required
        />
        <Textarea
          label="Description"
          value={form.description}
          onChange={(e) => update('description', e.target.value)}
          rows={4}
          maxLength={5000}
        />
        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Status"
            options={TASK_STATUSES}
            value={form.status}
            onChange={(e) => update('status', e.target.value)}
          />
          <Select
            label="Priority"
            options={TASK_PRIORITIES}
            value={form.priority}
            onChange={(e) => update('priority', e.target.value)}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Assignee"
            placeholder="Unassigned"
            options={users.map((u) => ({ value: u.id, label: u.name }))}
            value={form.assigned_to}
            onChange={(e) => update('assigned_to', e.target.value)}
          />
          <Input
            label="Due Date"
            type="date"
            value={form.due_date}
            onChange={(e) => update('due_date', e.target.value)}
          />
        </div>
      </form>
    </Modal>
  )
}
