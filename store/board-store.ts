import { create } from 'zustand'

export interface Note {
  id: string
  type: 'sticky' | 'doc'
  title?: string
  content: string
  x: number
  y: number
  width: number
  height: number
  color: string
  isLocked: boolean
  boardId: string
  authorId: string
  createdAt: Date
  updatedAt: Date
}

export interface Board {
  id: string
  title: string
  background: string
  isPublic: boolean
  ownerId: string
  createdAt: Date
  updatedAt: Date
}

interface BoardState {
  currentBoard: Board | null
  notes: Note[]
  selectedNoteId: string | null
  zoom: number
  panX: number
  panY: number
  
  setCurrentBoard: (board: Board | null) => void
  setNotes: (notes: Note[]) => void
  addNote: (note: Note) => void
  updateNote: (id: string, updates: Partial<Note>) => void
  deleteNote: (id: string) => void
  setSelectedNoteId: (id: string | null) => void
  setZoom: (zoom: number) => void
  setPan: (x: number, y: number) => void
  resetView: () => void
}

export const useBoardStore = create<BoardState>((set) => ({
  currentBoard: null,
  notes: [],
  selectedNoteId: null,
  zoom: 1,
  panX: 0,
  panY: 0,
  
  setCurrentBoard: (board) => set({ currentBoard: board }),
  setNotes: (notes) => set({ notes }),
  addNote: (note) => set((state) => ({ notes: [...state.notes, note] })),
  updateNote: (id, updates) =>
    set((state) => ({
      notes: state.notes.map((note) =>
        note.id === id ? { ...note, ...updates } : note
      ),
    })),
  deleteNote: (id) =>
    set((state) => ({
      notes: state.notes.filter((note) => note.id !== id),
      selectedNoteId: state.selectedNoteId === id ? null : state.selectedNoteId,
    })),
  setSelectedNoteId: (id) => set({ selectedNoteId: id }),
  setZoom: (zoom) => set({ zoom: Math.max(0.1, Math.min(3, zoom)) }),
  setPan: (x, y) => set({ panX: x, panY: y }),
  resetView: () => set({ zoom: 1, panX: 0, panY: 0 }),
}))
