import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { paperQueue } from '@/lib/queue'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { sourceType, text, url } = body

    if (!sourceType) {
      return NextResponse.json({ error: 'sourceType is required' }, { status: 400 })
    }

    let rawText = text
    let fileUrl = url

    // If URL input (arXiv), we'll let Python service fetch + extract
    if (sourceType === 'url' && !url) {
      return NextResponse.json({ error: 'URL is required for url sourceType' }, { status: 400 })
    }

    if (sourceType === 'text' && !text) {
      return NextResponse.json({ error: 'text is required for text sourceType' }, { status: 400 })
    }

    const paper = await prisma.paper.create({
      data: {
        sourceType,
        rawText,
        fileUrl,
        status: 'pending',
      },
    })

    // Enqueue the job
    await paperQueue.add('analyze', { paperId: paper.id }, { jobId: paper.id })

    return NextResponse.json({ id: paper.id, status: paper.status }, { status: 201 })
  } catch (error: any) {
    console.error('Error creating paper:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
