import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'
import { boardSchema } from '@/lib/validations'

async function getUserId() {
  const cookieStore = await cookies()
  return cookieStore.get('user_id')?.value
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getUserId()
    const { id } = await params

    if (!userId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const board = await prisma.board.findFirst({
      where: {
        id,
        OR: [
          { ownerId: userId },
          {
            members: {
              some: {
                userId: userId,
              },
            },
          },
          { isPublic: true },
        ],
      },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        notes: {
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
        },
        labels: true,
      },
    })

    if (!board) {
      return NextResponse.json({ error: 'Tablero no encontrado' }, { status: 404 })
    }

    return NextResponse.json({ board })
  } catch (error) {
    console.error('Get board error:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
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
    const result = boardSchema.safeParse(body)

    if (!result.success) {
      return NextResponse.json(
        { error: 'Datos inválidos', details: result.error.errors },
        { status: 400 }
      )
    }

    const member = await prisma.boardMember.findFirst({
      where: {
        boardId: id,
        userId: userId,
        role: { in: ['owner', 'editor'] },
      },
    })

    if (!member) {
      return NextResponse.json({ error: 'Sin permisos' }, { status: 403 })
    }

    const board = await prisma.board.update({
      where: { id },
      data: result.data,
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    })

    return NextResponse.json({ board })
  } catch (error) {
    console.error('Update board error:', error)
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

    const board = await prisma.board.findFirst({
      where: {
        id,
        ownerId: userId,
      },
    })

    if (!board) {
      return NextResponse.json(
        { error: 'Tablero no encontrado o sin permisos' },
        { status: 404 }
      )
    }

    await prisma.board.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete board error:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
