'use client'

import { useState, useRef, useEffect } from 'react'
import { Note } from '@/store/board-store'

interface StickyNoteProps {
  note: Note
  isSelected: boolean
  onSelect: () => void
  onUpdate: (updates: Partial<Note>, immediate?: boolean) => void
  onDelete: () => void
}

export default function StickyNote({
  note,
  isSelected,
  onSelect,
  onUpdate,
  onDelete,
}: StickyNoteProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [content, setContent] = useState(note.content)
  const [isDragging, setIsDragging] = useState(false)
  const [isResizing, setIsResizing] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [resizeStart, setResizeStart] = useState({ width: 0, height: 0, x: 0, y: 0 })
  const [tempPosition, setTempPosition] = useState({ x: note.x, y: note.y })
  const [tempSize, setTempSize] = useState({ width: note.width, height: note.height })
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const dragTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const resizeTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus()
    }
  }, [isEditing])

  const handleContentChange = (newContent: string) => {
    setContent(newContent)
    
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current)
    }
    
    saveTimeoutRef.current = setTimeout(() => {
      onUpdate({ content: newContent })
    }, 500)
  }

  const handleDoubleClick = () => {
    if (!note.isLocked) {
      setIsEditing(true)
    }
  }

  const handleBlur = () => {
    setIsEditing(false)
    if (content !== note.content) {
      onUpdate({ content })
    }
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    if (isEditing || note.isLocked || isResizing) return
    
    e.preventDefault()
    setIsDragging(true)
    setDragStart({
      x: e.clientX - note.x,
      y: e.clientY - note.y,
    })
    onSelect()
  }

  const handleMouseMove = (e: MouseEvent) => {
    if (isDragging) {
      const newX = e.clientX - dragStart.x
      const newY = e.clientY - dragStart.y
      
      // Update visual position immediately
      setTempPosition({ x: newX, y: newY })
      
      // Debounce the API update
      if (dragTimeoutRef.current) {
        clearTimeout(dragTimeoutRef.current)
      }
      
      dragTimeoutRef.current = setTimeout(() => {
        onUpdate({ x: newX, y: newY })
      }, 150)
    } else if (isResizing) {
      const newWidth = Math.max(150, resizeStart.width + (e.clientX - resizeStart.x))
      const newHeight = Math.max(150, resizeStart.height + (e.clientY - resizeStart.y))
      
      // Update visual size immediately
      setTempSize({ width: newWidth, height: newHeight })
      
      // Debounce the API update
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current)
      }
      
      resizeTimeoutRef.current = setTimeout(() => {
        onUpdate({ width: newWidth, height: newHeight })
      }, 150)
    }
  }

  const handleMouseUp = () => {
    if (isDragging && dragTimeoutRef.current) {
      clearTimeout(dragTimeoutRef.current)
      // Force final update immediately
      onUpdate({ x: tempPosition.x, y: tempPosition.y }, true)
    }
    if (isResizing && resizeTimeoutRef.current) {
      clearTimeout(resizeTimeoutRef.current)
      // Force final update immediately
      onUpdate({ width: tempSize.width, height: tempSize.height }, true)
    }
    setIsDragging(false)
    setIsResizing(false)
  }

  useEffect(() => {
    if (isDragging || isResizing) {
      window.addEventListener('mousemove', handleMouseMove)
      window.addEventListener('mouseup', handleMouseUp)
      return () => {
        window.removeEventListener('mousemove', handleMouseMove)
        window.removeEventListener('mouseup', handleMouseUp)
      }
    }
  }, [isDragging, isResizing, dragStart, resizeStart, tempPosition, tempSize])

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current)
      if (dragTimeoutRef.current) clearTimeout(dragTimeoutRef.current)
      if (resizeTimeoutRef.current) clearTimeout(resizeTimeoutRef.current)
    }
  }, [])

  const handleResizeStart = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsResizing(true)
    setResizeStart({
      width: note.width,
      height: note.height,
      x: e.clientX,
      y: e.clientY,
    })
    onSelect()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsEditing(false)
      handleBlur()
    }
    if (e.key === 'Enter' && e.ctrlKey) {
      setIsEditing(false)
      handleBlur()
    }
  }

  return (
    <div
      data-note-id={note.id}
      className={`absolute rounded-lg transition-shadow ${
        isSelected ? 'ring-2 ring-blue-500 shadow-xl' : 'shadow-lg'
      } ${isDragging ? 'cursor-grabbing shadow-2xl' : 'cursor-grab'}`}
      style={{
        left: isDragging ? tempPosition.x : note.x,
        top: isDragging ? tempPosition.y : note.y,
        width: isResizing ? tempSize.width : note.width,
        height: isResizing ? tempSize.height : note.height,
        backgroundColor: note.color,
        boxShadow: '4px 4px 8px rgba(0,0,0,0.3), 2px 2px 4px rgba(0,0,0,0.2)',
      }}
      onMouseDown={handleMouseDown}
      onDoubleClick={handleDoubleClick}
    >
      <div className="h-full flex flex-col p-4">
        {note.title && (
          <h3 className="font-semibold mb-2 text-sm truncate">{note.title}</h3>
        )}
        
        {isEditing ? (
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => handleContentChange(e.target.value)}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            className="flex-1 w-full resize-none bg-transparent border-none outline-none text-sm"
            placeholder="Escribe tu nota aquí..."
            style={{ color: 'inherit' }}
          />
        ) : (
          <div className="flex-1 overflow-auto text-sm whitespace-pre-wrap break-words">
            {content || (
              <span className="text-gray-400 italic">
                Doble clic para editar
              </span>
            )}
          </div>
        )}

        {!isEditing && (
          <>
            <div className="flex justify-between items-center mt-2 pt-2 border-t border-gray-300/30">
              <div className="text-xs text-gray-600">
                {(note as any).author?.name || 'Usuario'}
              </div>
              {!note.isLocked && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onDelete()
                  }}
                  className="text-xs text-red-600 hover:text-red-800"
                  title="Eliminar (Del)"
                >
                  🗑️
                </button>
              )}
            </div>

            {note.isLocked && (
              <div className="absolute top-2 right-2">
                <span title="Nota bloqueada">🔒</span>
              </div>
            )}

            <div
              className="absolute bottom-1 right-1 w-4 h-4 cursor-se-resize opacity-50 hover:opacity-100"
              onMouseDown={handleResizeStart}
              style={{
                background: 'linear-gradient(135deg, transparent 40%, currentColor 40%)',
              }}
            />
          </>
        )}
      </div>
    </div>
  )
}
