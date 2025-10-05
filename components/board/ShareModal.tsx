'use client'

import { useState, useEffect } from 'react'

interface Member {
  id: string
  role: string
  user: {
    id: string
    name: string
    email: string
  }
}

interface ShareModalProps {
  isOpen: boolean
  onClose: () => void
  boardId: string
  currentUserId: string
}

export default function ShareModal({
  isOpen,
  onClose,
  boardId,
  currentUserId,
}: ShareModalProps) {
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<'viewer' | 'editor'>('editor')
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isOpen) {
      fetchMembers()
    }
  }, [isOpen, boardId])

  const fetchMembers = async () => {
    try {
      const res = await fetch(`/api/boards/${boardId}`)
      if (res.ok) {
        const data = await res.json()
        setMembers(data.board.members)
      }
    } catch (error) {
      console.error('Error fetching members:', error)
    }
  }

  const handleShare = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch(`/api/boards/${boardId}/share`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, role }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Error al compartir')
        setLoading(false)
        return
      }

      setEmail('')
      fetchMembers()
    } catch (err) {
      setError('Error de conexión')
    } finally {
      setLoading(false)
    }
  }

  const handleRemoveMember = async (userId: string) => {
    if (!confirm('¿Remover acceso a este usuario?')) return

    try {
      const res = await fetch(
        `/api/boards/${boardId}/share?userId=${userId}`,
        {
          method: 'DELETE',
        }
      )

      if (res.ok) {
        fetchMembers()
      }
    } catch (error) {
      console.error('Error removing member:', error)
    }
  }

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-xl w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b">
          <h2 className="text-2xl font-bold">Compartir tablero</h2>
        </div>

        <div className="p-6">
          <form onSubmit={handleShare} className="space-y-4 mb-6">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded text-sm">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email del usuario
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="usuario@email.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Rol
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as 'viewer' | 'editor')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="viewer">Viewer (solo lectura)</option>
                <option value="editor">Editor (puede editar)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'Compartiendo...' : 'Compartir'}
            </button>
          </form>

          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-3">
              Miembros ({members.length})
            </h3>
            <div className="space-y-2 max-h-60 overflow-auto">
              {members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {member.user.name}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {member.user.email}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        member.role === 'owner'
                          ? 'bg-purple-100 text-purple-800'
                          : member.role === 'editor'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {member.role === 'owner'
                        ? 'Propietario'
                        : member.role === 'editor'
                        ? 'Editor'
                        : 'Viewer'}
                    </span>
                    {member.role !== 'owner' &&
                      member.user.id !== currentUserId && (
                        <button
                          onClick={() => handleRemoveMember(member.user.id)}
                          className="text-red-600 hover:text-red-800 text-sm"
                        >
                          ✕
                        </button>
                      )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="p-4 border-t bg-gray-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:text-gray-900"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}
