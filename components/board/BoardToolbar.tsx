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
    <div className="flex items-center gap-2">
      <div className="flex gap-1 border-r pr-2">
        {NOTE_COLORS.map((color) => (
          <button
            key={color.value}
            onClick={() => onCreateNote(color.value)}
            className="w-8 h-8 rounded border-2 border-gray-300 hover:border-gray-500 transition-colors"
            style={{ backgroundColor: color.value }}
            title={`Nueva nota ${color.name}`}
          />
        ))}
      </div>

      <button
        onClick={() => onCreateNote()}
        disabled={creating}
        className="px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 disabled:opacity-50 transition-colors"
      >
        + Nueva nota (N)
      </button>

      <button
        onClick={onSearch}
        className="px-3 py-2 text-sm border rounded hover:bg-gray-50 transition-colors"
        title="Buscar (Ctrl+K)"
      >
        🔍
      </button>

      {isOwner && (
        <button
          onClick={onShare}
          className="px-3 py-2 text-sm border rounded hover:bg-gray-50 transition-colors"
          title="Compartir tablero"
        >
          👥 Compartir
        </button>
      )}

      <div className="flex gap-1 border-l pl-2">
        <button
          onClick={onZoomOut}
          className="px-3 py-2 text-sm border rounded hover:bg-gray-50 transition-colors"
          title="Alejar (-)"
        >
          −
        </button>
        <button
          onClick={onResetZoom}
          className="px-3 py-2 text-sm border rounded hover:bg-gray-50 transition-colors"
          title="Reset zoom (0)"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          onClick={onZoomIn}
          className="px-3 py-2 text-sm border rounded hover:bg-gray-50 transition-colors"
          title="Acercar (+)"
        >
          +
        </button>
      </div>
    </div>
  )
}
