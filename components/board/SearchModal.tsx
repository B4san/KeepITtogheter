'use client'

import { useState, useEffect, useRef } from 'react'
import { Note } from '@/store/board-store'

interface SearchModalProps {
  isOpen: boolean
  onClose: () => void
  boardId: string
  onSelectNote: (noteId: string) => void
}

export default function SearchModal({
  isOpen,
  onClose,
  boardId,
  onSelectNote,
}: SearchModalProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Note[]>([])
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  useEffect(() => {
    if (!query.trim()) {
      setResults([])
      return
    }

    const timeoutId = setTimeout(async () => {
      setLoading(true)
      try {
        const res = await fetch(
          `/api/search?boardId=${boardId}&q=${encodeURIComponent(query)}`
        )
        if (res.ok) {
          const data = await res.json()
          setResults(data.notes)
        }
      } catch (error) {
        console.error('Search error:', error)
      } finally {
        setLoading(false)
      }
    }, 300)

    return () => clearTimeout(timeoutId)
  }, [query, boardId])

  const handleSelectNote = (noteId: string) => {
    onSelectNote(noteId)
    onClose()
    setQuery('')
    setResults([])
  }

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-start justify-center pt-20 z-50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 border-b">
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar notas..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div className="max-h-96 overflow-auto">
          {loading ? (
            <div className="p-8 text-center text-gray-500">Buscando...</div>
          ) : results.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              {query.trim()
                ? 'No se encontraron notas'
                : 'Escribe para buscar'}
            </div>
          ) : (
            <div className="divide-y">
              {results.map((note) => (
                <button
                  key={note.id}
                  onClick={() => handleSelectNote(note.id)}
                  className="w-full p-4 text-left hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className="w-4 h-4 rounded mt-1 flex-shrink-0"
                      style={{ backgroundColor: note.color }}
                    />
                    <div className="flex-1 min-w-0">
                      {note.title && (
                        <h4 className="font-semibold text-sm mb-1 truncate">
                          {note.title}
                        </h4>
                      )}
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {note.content || 'Nota vacía'}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        Por {note.author?.name} •{' '}
                        {new Date(note.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="p-3 border-t bg-gray-50 text-xs text-gray-500 flex items-center justify-between">
          <span>Presiona ESC para cerrar</span>
          <span>{results.length} resultados</span>
        </div>
      </div>
    </div>
  )
}
