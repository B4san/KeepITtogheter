'use client'

import { NOTE_COLORS } from '@/lib/constants'

interface BoardToolbarProps {
  boardTitle: string
  onCreateNote: (color?: string) => void
  creating: boolean
  zoom: number
  onZoomIn: () => void
  onZoomOut: () => void
  onResetZoom: () => void
  onSearch: () => void
  onShare: () => void
  isOwner: boolean
}

export default function BoardToolbar({
  boardTitle,
  onCreateNote,
  creating,
  zoom,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onSearch,
  onShare,
  isOwner,
}: BoardToolbarProps) {
  return (
    <div className="flex items-center gap-3 p-2 glass-card rounded-full px-4">
      <div className="flex gap-2 border-r border-white/20 dark:border-white/10 pr-3">
        {NOTE_COLORS.map((color) => (
          <button
            key={color.value}
            onClick={() => onCreateNote(color.value)}
            className="w-6 h-6 rounded-full border border-black/5 dark:border-white/10 hover:scale-110 transition-transform shadow-sm"
            style={{ backgroundColor: color.value }}
            title={`Nueva nota ${color.name}`}
          />
        ))}
      </div>

      <button
        onClick={() => onCreateNote()}
        disabled={creating}
        className="px-4 py-1.5 bg-primary text-primary-foreground text-sm font-medium rounded-full hover:opacity-90 disabled:opacity-50 transition-all active:scale-95 shadow-sm"
      >
        + Nueva nota
      </button>

      <button
        onClick={onSearch}
        className="p-2 text-sm rounded-full hover:bg-white/20 transition-colors"
        title="Buscar (Ctrl+K)"
      >
        🔍
      </button>

      {isOwner && (
        <button
          onClick={onShare}
          className="px-4 py-1.5 text-sm font-medium rounded-full hover:bg-white/20 transition-colors border border-white/30 dark:border-white/10"
          title="Compartir tablero"
        >
          👥 Compartir
        </button>
      )}

      <div className="flex items-center gap-1 border-l border-white/20 dark:border-white/10 pl-3">
        <button
          onClick={onZoomOut}
          className="p-2 text-sm rounded-full hover:bg-white/20 transition-colors"
          title="Alejar (-)"
        >
          −
        </button>
        <button
          onClick={onResetZoom}
          className="px-2 py-1 text-xs font-semibold rounded-full hover:bg-white/20 transition-colors"
          title="Reset zoom (0)"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          onClick={onZoomIn}
          className="p-2 text-sm rounded-full hover:bg-white/20 transition-colors"
          title="Acercar (+)"
        >
          +
        </button>
      </div>
    </div>
  )
}
