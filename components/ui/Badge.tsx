import { clsx } from 'clsx'

type BadgeColor = 'indigo' | 'gray' | 'green' | 'red' | 'yellow'

interface BadgeProps {
  color?: BadgeColor
  children: React.ReactNode
  className?: string
}

const colorClasses: Record<BadgeColor, string> = {
  indigo: 'bg-indigo-50 text-indigo-700 ring-indigo-700/10',
  gray: 'bg-gray-50 text-gray-700 ring-gray-600/10',
  green: 'bg-green-50 text-green-700 ring-green-600/10',
  red: 'bg-red-50 text-red-700 ring-red-600/10',
  yellow: 'bg-yellow-50 text-yellow-700 ring-yellow-600/10',
}

export function Badge({ color = 'indigo', children, className }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset',
        colorClasses[color],
        className
      )}
    >
      {children}
    </span>
  )
}
