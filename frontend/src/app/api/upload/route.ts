import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { paperQueue } from '@/lib/queue'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    if (!file.name.endsWith('.pdf')) {
      return NextResponse.json({ error: 'Only PDF files are supported' }, { status: 400 })
    }

    // Save file to disk
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
    await mkdir(uploadsDir, { recursive: true })

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const filename = `${Date.now()}-${file.name.replace(/\s/g, '_')}`
    const filePath = path.join(uploadsDir, filename)

    await writeFile(filePath, buffer)

    const fileUrl = `/uploads/${filename}`

    const paper = await prisma.paper.create({
      data: {
        sourceType: 'pdf',
        fileUrl,
        status: 'pending',
      },
    })

    await paperQueue.add('analyze', { paperId: paper.id }, { jobId: paper.id })

    return NextResponse.json({ id: paper.id, status: paper.status }, { status: 201 })
  } catch (error: any) {
    console.error('Upload error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
