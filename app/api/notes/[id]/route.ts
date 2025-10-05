import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'
import { noteSchema } from '@/lib/validations'

async function getUserId() {
  const cookieStore = await cookies()
  return cookieStore.get('user_id')?.value
}

// Simple in-memory cache for permissions (valid for 30 seconds)
const permissionsCache = new Map<string, { hasPermission: boolean, timestamp: number }>()
const CACHE_TTL = 30000 // 30 seconds

async function checkUserPermission(noteId: string, userId: string): Promise<boolean> {
  const cacheKey = `${noteId}:${userId}`
  const cached = permissionsCache.get(cacheKey)
  
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.hasPermission
  }

  const note = await prisma.note.findUnique({
    where: { id: noteId },
    select: {
      board: {
        select: {
          members: {
            where: {
              userId: userId,
              role: { in: ['owner', 'editor'] }
            }
          }
        }
      }
    }
  })

  const hasPermission = !!(note?.board.members.length)
  
  permissionsCache.set(cacheKey, { hasPermission, timestamp: Date.now() })
  
  // Clean old cache entries
  if (permissionsCache.size > 1000) {
    const now = Date.now()
    for (const [key, value] of permissionsCache.entries()) {
      if (now - value.timestamp > CACHE_TTL) {
        permissionsCache.delete(key)
      }
    }
  }
  
  return hasPermission
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getUserId()
    const { id } = await params

    if (!userId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const body = await request.json()
    const result = noteSchema.safeParse(body)

    if (!result.success) {
      return NextResponse.json(
        { error: 'Datos inválidos', details: result.error.errors },
        { status: 400 }
      )
    }

    // Check permissions using cache
    const hasPermission = await checkUserPermission(id, userId)
    
    if (!hasPermission) {
      return NextResponse.json({ error: 'Sin permisos' }, { status: 403 })
    }

    // Only update the note, no need to re-fetch relations
    const note = await prisma.note.update({
      where: { id },
      data: result.data,
      select: {
        id: true,
        type: true,
        title: true,
        content: true,
        x: true,
        y: true,
        width: true,
        height: true,
        color: true,
        isLocked: true,
        boardId: true,
        authorId: true,
        createdAt: true,
        updatedAt: true,
      }
    })

    return NextResponse.json({ note })
  } catch (error) {
    console.error('Update note error:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getUserId()
    const { id } = await params

    if (!userId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Check permissions using cache
    const hasPermission = await checkUserPermission(id, userId)
    
    if (!hasPermission) {
      return NextResponse.json({ error: 'Sin permisos' }, { status: 403 })
    }

    await prisma.note.delete({
      where: { id },
    })

    // Invalidate cache for this note
    for (const key of permissionsCache.keys()) {
      if (key.startsWith(`${id}:`)) {
        permissionsCache.delete(key)
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete note error:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
