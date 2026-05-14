import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const paper = await prisma.paper.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        title: true,
        errorMessage: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    if (!paper) {
      return NextResponse.json({ error: 'Paper not found' }, { status: 404 })
    }

    return NextResponse.json(paper)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
