const ROLES_ALLOWED_TO_DELETE = new Set(['admin', 'manager'])
const ROLES_ALLOWED_TO_MANAGE_USERS = new Set(['admin', 'manager'])

export function canDeleteTasks(user) {
  return Boolean(user && ROLES_ALLOWED_TO_DELETE.has(user.role))
}

export function canManageUsers(user) {
  return Boolean(user && ROLES_ALLOWED_TO_MANAGE_USERS.has(user.role))
}
