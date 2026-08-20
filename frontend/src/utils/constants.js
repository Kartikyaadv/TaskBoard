export const TASK_STATUSES = [
  { value: 'pending', label: 'Pending' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'blocked', label: 'Blocked' },
]

export const TASK_PRIORITIES = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
]

export const STATUS_LABELS = Object.fromEntries(TASK_STATUSES.map((s) => [s.value, s.label]))
export const PRIORITY_LABELS = Object.fromEntries(TASK_PRIORITIES.map((p) => [p.value, p.label]))

export const CURRENT_USER_STORAGE_KEY = 'task-dashboard:current-user-id'
