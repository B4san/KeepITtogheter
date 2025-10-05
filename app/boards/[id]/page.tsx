'use client'

import { useEffect, useState, use } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useBoardStore, Note } from '@/store/board-store'
import StickyNote from '@/components/note/StickyNote'
import BoardToolbar from '@/components/board/BoardToolbar'
import SearchModal from '@/components/board/SearchModal'
import ShareModal from '@/components/board/ShareModal'

interface Board {
  id: string
  title: string
  background: string
  ownerId: string
  notes: Note[]
  members: Array<{
    id: string
    role: string
    user: {
      id: string
      name: string
      email: string
    }
  }>
}

export default function BoardPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [board, setBoard] = useState<Board | null>(null)
  const [loading, setLoading] = useState(true)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const { notes, setNotes, addNote, updateNote, deleteNote, selectedNoteId, setSelectedNoteId, zoom, setZoom, resetView } = useBoardStore()
  const [creating, setCreating] = useState(false)
  const [showSearch, setShowSearch] = useState(false)
  const [showShare, setShowShare] = useState(false)

  useEffect(() => {
    fetchBoard()
    fetchCurrentUser()
  }, [id])

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Ignore if typing in input/textarea
      const target = e.target as HTMLElement
      const isTyping = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA'

      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        setShowSearch(true)
        return
      }

      if (e.key === 'Escape') {
        setShowSearch(false)
        setShowShare(false)
        setSelectedNoteId(null)
        return
      }

      if (isTyping) return

      if (e.key === 'n') {
        handleCreateNote()
      }
      if (e.key === 'Delete' && selectedNoteId) {
        handleDeleteNote(selectedNoteId)
      }
      if (e.key === '+' || e.key === '=') {
        setZoom(zoom + 0.1)
      }
      if (e.key === '-') {
        setZoom(zoom - 0.1)
      }
      if (e.key === '0') {
        resetView()
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [selectedNoteId, zoom, showSearch, showShare])

  const fetchCurrentUser = async () => {
    try {
      const res = await fetch('/api/auth/session')
      if (res.ok) {
        const data = await res.json()
        setCurrentUserId(data.user?.id)
      }
    } catch (error) {
      console.error('Error fetching user:', error)
    }
  }

  const fetchBoard = async () => {
    try {
      const res = await fetch(`/api/boards/${id}`)
      if (!res.ok) {
        if (res.status === 401) {
          router.push('/auth/login')
        }
        return
      }
      const data = await res.json()
      setBoard(data.board)
      setNotes(data.board.notes)
    } catch (error) {
      console.error('Error fetching board:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateNote = async (color?: string) => {
    if (creating) return
    setCreating(true)

    try {
      const res = await fetch(`/api/boards/${id}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'sticky',
          content: '',
          x: Math.random() * 500 + 100,
          y: Math.random() * 500 + 100,
          width: 250,
          height: 250,
          color: color || '#FFF9C4',
        }),
      })

      if (res.ok) {
        const data = await res.json()
        addNote(data.note)
      }
    } catch (error) {
      console.error('Error creating note:', error)
    } finally {
      setCreating(false)
    }
  }

  const handleUpdateNote = async (noteId: string, updates: Partial<Note>, immediate = false) => {
    // Update local state immediately for optimistic UI
    updateNote(noteId, updates)
    
    try {
      const res = await fetch(`/api/notes/${noteId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })

      if (res.ok) {
        const data = await res.json()
        // Update with server response to ensure consistency
        updateNote(noteId, data.note)
      } else {
        // Revert on error - refetch the note
        console.error('Error updating note, reverting...')
        fetchBoard()
      }
    } catch (error) {
      console.error('Error updating note:', error)
      // Revert on error
      fetchBoard()
    }
  }

  const handleDeleteNote = async (noteId: string) => {
    if (!confirm('¿Eliminar esta nota?')) return

    try {
      const res = await fetch(`/api/notes/${noteId}`, {
        method: 'DELETE',
      })

      if (res.ok) {
        deleteNote(noteId)
      }
    } catch (error) {
      console.error('Error deleting note:', error)
    }
  }

  const handleSelectNote = (noteId: string) => {
    setSelectedNoteId(noteId)
    const note = notes.find((n) => n.id === noteId)
    if (note) {
      // Scroll to note (simple version)
      const noteElement = document.querySelector(`[data-note-id="${noteId}"]`)
      if (noteElement) {
        noteElement.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Cargando tablero...</div>
      </div>
    )
  }

  if (!board) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Tablero no encontrado</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm border-b sticky top-0 z-50">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14">
            <div className="flex items-center gap-4">
              <Link href="/boards" className="text-gray-600 hover:text-gray-900">
                ← Volver
              </Link>
              <h1 className="text-xl font-semibold">{board.title}</h1>
            </div>

            <BoardToolbar
              boardTitle={board.title}
              onCreateNote={handleCreateNote}
              creating={creating}
              zoom={zoom}
              onZoomIn={() => setZoom(zoom + 0.1)}
              onZoomOut={() => setZoom(zoom - 0.1)}
              onResetZoom={resetView}
              onSearch={() => setShowSearch(true)}
              onShare={() => setShowShare(true)}
              isOwner={board.ownerId === currentUserId}
            />
          </div>
        </div>
      </nav>

      <main
        className="relative overflow-hidden"
        style={{
          height: 'calc(100vh - 3.5rem)',
          backgroundImage: 'url(/corkboard.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        <div
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: 'top left',
            width: '100%',
            height: '100%',
            position: 'relative',
          }}
        >
          {notes.length === 0 ? (
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
              <p className="text-gray-400 text-lg mb-4">
                Este tablero está vacío
              </p>
              <p className="text-gray-400 text-sm">
                Presiona <kbd className="px-2 py-1 bg-white rounded border">N</kbd> o haz clic en "Nueva nota" para comenzar
              </p>
            </div>
          ) : (
            notes.map((note) => (
              <StickyNote
                key={note.id}
                note={note}
                isSelected={note.id === selectedNoteId}
                onSelect={() => setSelectedNoteId(note.id)}
                onUpdate={(updates, immediate) => {
                  handleUpdateNote(note.id, updates, immediate)
                }}
                onDelete={() => handleDeleteNote(note.id)}
              />
            ))
          )}
        </div>
      </main>

      <SearchModal
        isOpen={showSearch}
        onClose={() => setShowSearch(false)}
        boardId={id}
        onSelectNote={handleSelectNote}
      />

      {currentUserId && (
        <ShareModal
          isOpen={showShare}
          onClose={() => setShowShare(false)}
          boardId={id}
          currentUserId={currentUserId}
        />
      )}
    </div>
  )
}
