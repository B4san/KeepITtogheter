import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'

async function getUserId() {
  const cookieStore = await cookies()
  return cookieStore.get('user_id')?.value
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

    const label = await prisma.label.findUnique({
      where: { id },
      include: {
        board: {
          include: {
            members: true,
          },
        },
      },
    })

    if (!label) {
      return NextResponse.json({ error: 'Etiqueta no encontrada' }, { status: 404 })
    }

    const member = label.board.members.find(
      (m) => m.userId === userId && ['owner', 'editor'].includes(m.role)
    )

    if (!member) {
      return NextResponse.json({ error: 'Sin permisos' }, { status: 403 })
    }

    await prisma.label.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete label error:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
