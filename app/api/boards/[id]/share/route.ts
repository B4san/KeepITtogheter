import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'
import { shareBoardSchema } from '@/lib/validations'

async function getUserId() {
  const cookieStore = await cookies()
  return cookieStore.get('user_id')?.value
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getUserId()
    const { id: boardId } = await params

    if (!userId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const body = await request.json()
    const result = shareBoardSchema.safeParse(body)

    if (!result.success) {
      return NextResponse.json(
        { error: 'Datos inválidos', details: result.error.errors },
        { status: 400 }
      )
    }

    const { email, role } = result.data

    // Check if user is owner
    const board = await prisma.board.findFirst({
      where: {
        id: boardId,
        ownerId: userId,
      },
    })

    if (!board) {
      return NextResponse.json(
        { error: 'Solo el propietario puede compartir el tablero' },
        { status: 403 }
      )
    }

    // Find the user to share with
    const userToShare = await prisma.user.findUnique({
      where: { email },
    })

    if (!userToShare) {
      return NextResponse.json(
        { error: 'Usuario no encontrado' },
        { status: 404 }
      )
    }

    if (userToShare.id === userId) {
      return NextResponse.json(
        { error: 'No puedes compartir contigo mismo' },
        { status: 400 }
      )
    }

    // Check if already shared
    const existingMember = await prisma.boardMember.findUnique({
      where: {
        userId_boardId: {
          userId: userToShare.id,
          boardId,
        },
      },
    })

    if (existingMember) {
      // Update role
      const updatedMember = await prisma.boardMember.update({
        where: {
          userId_boardId: {
            userId: userToShare.id,
            boardId,
          },
        },
        data: { role },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      })

      return NextResponse.json({ member: updatedMember })
    }

    // Create new member
    const member = await prisma.boardMember.create({
      data: {
        userId: userToShare.id,
        boardId,
        role,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    })

    return NextResponse.json({ member }, { status: 201 })
  } catch (error) {
    console.error('Share board error:', error)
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
    const { id: boardId } = await params

    if (!userId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const url = new URL(request.url)
    const memberUserId = url.searchParams.get('userId')

    if (!memberUserId) {
      return NextResponse.json(
        { error: 'userId es requerido' },
        { status: 400 }
      )
    }

    // Check if user is owner
    const board = await prisma.board.findFirst({
      where: {
        id: boardId,
        ownerId: userId,
      },
    })

    if (!board) {
      return NextResponse.json(
        { error: 'Solo el propietario puede remover miembros' },
        { status: 403 }
      )
    }

    await prisma.boardMember.delete({
      where: {
        userId_boardId: {
          userId: memberUserId,
          boardId,
        },
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Remove member error:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
