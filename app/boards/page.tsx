'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

interface Board {
  id: string
  title: string
  background: string
  updatedAt: string
  owner: {
    name: string
    email: string
  }
  _count: {
    notes: number
  }
}

export default function BoardsPage() {
  const router = useRouter()
  const [boards, setBoards] = useState<Board[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const [creating, setCreating] = useState(false)
  const [newBoardTitle, setNewBoardTitle] = useState('')

  useEffect(() => {
    checkAuth()
    fetchBoards()
  }, [])

  const checkAuth = async () => {
    const res = await fetch('/api/auth/session')
    const data = await res.json()
    if (!data.user) {
      router.push('/auth/login')
    } else {
      setUser(data.user)
    }
  }

  const fetchBoards = async () => {
    try {
      const res = await fetch('/api/boards')
      if (!res.ok) {
        if (res.status === 401) {
          router.push('/auth/login')
        }
        return
      }
      const data = await res.json()
      setBoards(data.boards)
    } catch (error) {
      console.error('Error fetching boards:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateBoard = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newBoardTitle.trim()) return

    setCreating(true)
    try {
      const res = await fetch('/api/boards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newBoardTitle }),
      })

      if (res.ok) {
        const data = await res.json()
        router.push(`/boards/${data.board.id}`)
      }
    } catch (error) {
      console.error('Error creating board:', error)
    } finally {
      setCreating(false)
    }
  }

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Cargando...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <nav className="glass-navbar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-xl font-bold text-primary">KeepITtogheter</h1>
            <div className="flex items-center gap-4">
              <span className="text-sm text-foreground/60 font-medium">{user?.name}</span>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-sm font-semibold text-red-500 hover:text-red-600"
              >
                Cerrar sesión
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-10">
          <h2 className="text-4xl font-bold mb-6 tracking-tight text-primary">Mis tableros</h2>
          
          <form onSubmit={handleCreateBoard} className="flex gap-3 max-w-xl">
            <input
              type="text"
              value={newBoardTitle}
              onChange={(e) => setNewBoardTitle(e.target.value)}
              placeholder="Nombre del nuevo tablero"
              className="flex-1 px-6 py-3 rounded-full border border-black/5 dark:border-white/10 bg-white/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
            />
            <button
              type="submit"
              disabled={creating || !newBoardTitle.trim()}
              className="px-8 py-3 bg-primary text-primary-foreground rounded-full hover:opacity-90 transition-all font-bold shadow-lg shadow-primary/20 disabled:opacity-50"
            >
              {creating ? 'Creando...' : 'Crear'}
            </button>
          </form>
        </div>

        {boards.length === 0 ? (
          <div className="text-center py-20 glass-card rounded-3xl">
            <p className="text-foreground/40 text-lg mb-2 font-medium">
              Aún no tienes tableros
            </p>
            <p className="text-foreground/30 text-sm">
              Crea tu primer tablero para comenzar a organizar tus ideas con estilo
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {boards.map((board) => (
              <Link
                key={board.id}
                href={`/boards/${board.id}`}
                className="group p-8 glass-card rounded-3xl hover:scale-[1.02] transition-all hover:bg-white/80 active:scale-95"
              >
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-xl font-bold group-hover:text-primary transition-colors truncate">
                    {board.title}
                  </h3>
                </div>
                <div className="text-sm text-foreground/50 space-y-1 font-medium">
                  <p>{board._count.notes} notas</p>
                  <p>Por {board.owner.name}</p>
                  <p>
                    Actualizado{' '}
                    {new Date(board.updatedAt).toLocaleDateString('es-ES')}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
