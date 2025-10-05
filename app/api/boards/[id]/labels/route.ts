import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'
import { labelSchema } from '@/lib/validations'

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
    const { id: boardId } = await params

    if (!userId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const member = await prisma.boardMember.findFirst({
      where: {
        boardId,
        userId,
      },
    })

    if (!member) {
      return NextResponse.json({ error: 'Sin permisos' }, { status: 403 })
    }

    const labels = await prisma.label.findMany({
      where: { boardId },
      orderBy: { name: 'asc' },
    })

    return NextResponse.json({ labels })
  } catch (error) {
    console.error('Get labels error:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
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
    const result = labelSchema.safeParse(body)

    if (!result.success) {
      return NextResponse.json(
        { error: 'Datos inválidos', details: result.error.errors },
        { status: 400 }
      )
    }

    const member = await prisma.boardMember.findFirst({
      where: {
        boardId,
        userId,
        role: { in: ['owner', 'editor'] },
      },
    })

    if (!member) {
      return NextResponse.json({ error: 'Sin permisos' }, { status: 403 })
    }

    const label = await prisma.label.create({
      data: {
        ...result.data,
        boardId,
      },
    })

    return NextResponse.json({ label }, { status: 201 })
  } catch (error) {
    console.error('Create label error:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
