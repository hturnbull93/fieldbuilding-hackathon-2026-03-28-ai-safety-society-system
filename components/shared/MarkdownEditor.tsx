'use client'

import { useState } from 'react'
import { MarkdownRenderer } from './MarkdownRenderer'
import { clsx } from 'clsx'

interface MarkdownEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  rows?: number
}

export function MarkdownEditor({ value, onChange, placeholder, rows = 10 }: MarkdownEditorProps) {
  const [preview, setPreview] = useState(false)

  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-transparent">
      <div className="flex border-b border-gray-200 bg-gray-50">
        <button
          type="button"
          onClick={() => setPreview(false)}
          className={clsx(
            'px-3 py-1.5 text-xs font-medium transition-colors',
            !preview ? 'text-indigo-700 bg-white border-b-2 border-indigo-600' : 'text-gray-500 hover:text-gray-700'
          )}
        >
          Write
        </button>
        <button
          type="button"
          onClick={() => setPreview(true)}
          className={clsx(
            'px-3 py-1.5 text-xs font-medium transition-colors',
            preview ? 'text-indigo-700 bg-white border-b-2 border-indigo-600' : 'text-gray-500 hover:text-gray-700'
          )}
        >
          Preview
        </button>
      </div>

      {preview ? (
        <div className="min-h-[120px] px-3 py-2 bg-white">
          {value ? (
            <MarkdownRenderer value={value} />
          ) : (
            <p className="text-sm text-gray-400 italic">Nothing to preview</p>
          )}
        </div>
      ) : (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={rows}
          placeholder={placeholder ?? 'Write markdown here…'}
          className="w-full px-3 py-2 text-sm font-mono bg-white resize-y focus:outline-none"
        />
      )}
    </div>
  )
}
