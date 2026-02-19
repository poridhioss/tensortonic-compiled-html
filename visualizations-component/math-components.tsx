'use client'

import React from 'react'
import { AlertCircle, AlertTriangle, Info, CheckCircle, Lightbulb } from 'lucide-react'

interface CalloutProps {
  type: 'info' | 'warning' | 'error' | 'success' | 'tip' | 'definition'
  title?: string
  children: React.ReactNode
}

export const Callout: React.FC<CalloutProps> = ({ type = 'info', title, children }) => {
  const styles = {
    info: { bg: 'bg-blue-500/10', border: 'border-blue-500/20', text: 'text-blue-400', icon: Info },
    warning: { bg: 'bg-yellow-500/10', border: 'border-yellow-500/20', text: 'text-yellow-400', icon: AlertTriangle },
    error: { bg: 'bg-red-500/10', border: 'border-red-500/20', text: 'text-red-400', icon: AlertCircle },
    success: { bg: 'bg-green-500/10', border: 'border-green-500/20', text: 'text-green-400', icon: CheckCircle },
    tip: { bg: 'bg-purple-500/10', border: 'border-purple-500/20', text: 'text-purple-400', icon: Lightbulb },
    definition: { bg: 'bg-zinc-800/50', border: 'border-zinc-700', text: 'text-zinc-300', icon: Info },
  }

  const style = styles[type] || styles.info
  const Icon = style.icon

  return (
    <div className={`my-6 p-4 rounded-lg border ${style.bg} ${style.border}`}>
      <div className="flex items-start gap-3">
        <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${style.text}`} />
        <div className="flex-1 space-y-2">
          {title && <h4 className={`font-semibold text-sm ${style.text}`}>{title}</h4>}
          <div className="text-sm text-zinc-300 leading-relaxed [&>p]:mb-0">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}

interface ExampleProps {
  title?: string
  children: React.ReactNode
}

export const Example: React.FC<ExampleProps> = ({ title = 'Example', children }) => {
  return (
    <div className="my-6 border-l-4 border-emerald-500 bg-emerald-950/10 pl-4 py-3 pr-4 rounded-r-lg">
      <h4 className="text-sm font-semibold text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-2">
        {title}
      </h4>
      <div className="text-sm text-zinc-300 leading-relaxed space-y-2 [&>p]:mb-2">
        {children}
      </div>
    </div>
  )
}

interface FormulaProps {
  name?: string
  children: React.ReactNode
}

export const Formula: React.FC<FormulaProps> = ({ name, children }) => {
  return (
    <div className="my-8 flex flex-col items-center">
      <div className="bg-[#121212] border border-zinc-800 rounded-xl px-8 py-6 shadow-lg relative min-w-[300px] text-center">
        {name && (
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-zinc-800 rounded-full text-[10px] text-zinc-400 font-mono uppercase tracking-widest border border-zinc-700">
            {name}
          </div>
        )}
        <div className="text-lg text-zinc-200 font-serif italic">
          {children}
        </div>
      </div>
    </div>
  )
}
