interface PageWrapperProps {
  title: string
  description?: string
  actions?: React.ReactNode
  children: React.ReactNode
}

export function PageWrapper({ title, description, actions, children }: PageWrapperProps) {
  return (
    <div className="flex-1 min-w-0 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-gray-900">{title}</h1>
            {description && <p className="text-sm text-gray-500 mt-0.5">{description}</p>}
          </div>
          {actions && <div className="flex items-center gap-2 ml-4 shrink-0">{actions}</div>}
        </div>
        {children}
      </div>
    </div>
  )
}
