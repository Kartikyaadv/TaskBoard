import { Link } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { Button } from '../components/Button'

export function NotFoundPage() {
  return (
    <EmptyState
      icon="🧭"
      title="Page not found"
      description="The page you're looking for doesn't exist."
      action={
        <Link to="/">
          <Button size="sm">Back to Dashboard</Button>
        </Link>
      }
    />
  )
}
