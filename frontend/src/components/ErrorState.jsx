import { Button } from './Button'

export function ErrorState({ message = 'Something went wrong.', onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-red-200 bg-red-50 py-16 text-center dark:border-red-500/30 dark:bg-red-500/10">
      <span className="text-3xl" aria-hidden="true">
        ⚠️
      </span>
      <p className="max-w-sm text-sm text-red-700 dark:text-red-400">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}
