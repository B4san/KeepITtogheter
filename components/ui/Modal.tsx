'use client'

import { ReactNode } from 'react'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  children: ReactNode
  footer?: ReactNode
}

export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  footer,
}: ModalProps) {
  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-all"
      onClick={onClose}
    >
      <div
        className="glass-card w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-white/20 dark:border-white/10">
          <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
        </div>

        <div className="p-6 overflow-auto flex-1">{children}</div>

        {footer && (
          <div className="p-4 border-t border-white/20 dark:border-white/10 bg-white/30 dark:bg-black/20 backdrop-blur-md flex justify-end gap-2">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
