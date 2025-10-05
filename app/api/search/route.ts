import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'

async function getUserId() {
  const cookieStore = await cookies()
  return cookieStore.get('user_id')?.value
}

export async function GET(request: NextRequest) {
  try {
    const userId = await getUserId()

    if (!userId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const url = new URL(request.url)
    const boardId = url.searchParams.get('boardId')
    const query = url.searchParams.get('q')

    if (!boardId || !query) {
      return NextResponse.json(
        { error: 'boardId y q son requeridos' },
        { status: 400 }
      )
    }

    // Check if user has access to board
    const member = await prisma.boardMember.findFirst({
      where: {
        boardId,
        userId,
      },
    })

    if (!member) {
      return NextResponse.json({ error: 'Sin permisos' }, { status: 403 })
    }

    const notes = await prisma.note.findMany({
      where: {
        boardId,
        OR: [
          {
            title: {
              contains: query,
              mode: 'insensitive',
            },
          },
          {
            content: {
              contains: query,
              mode: 'insensitive',
            },
          },
        ],
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        labels: {
          include: {
            label: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    })

    return NextResponse.json({ notes })
  } catch (error) {
    console.error('Search error:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
