import { NextRequest, NextResponse } from 'next/server'
import { readFile } from 'fs/promises'
import { existsSync } from 'fs'
import path from 'path'

function getStorageDir() {
  // In Vercel, use /tmp directory for temporary storage
  if (process.env.VERCEL) {
    return '/tmp/uploads'
  }
  // Local development
  return path.join(process.cwd(), 'public', 'uploads')
}

export async function GET(
  request: NextRequest,
  { params }: { params: { filename: string } }
) {
  try {
    const filename = params.filename
    const uploadsDir = getStorageDir()
    const filepath = path.join(uploadsDir, filename)

    if (!existsSync(filepath)) {
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      )
    }

    const file = await readFile(filepath)
    const ext = path.extname(filename).toLowerCase()
    
    // Determine content type based on file extension
    let contentType = 'application/octet-stream'
    if (ext === '.mp4') contentType = 'video/mp4'
    else if (ext === '.webm') contentType = 'video/webm'
    else if (ext === '.ogg') contentType = 'video/ogg'
    else if (ext === '.avi') contentType = 'video/avi'
    else if (ext === '.mov') contentType = 'video/quicktime'

    return new NextResponse(file as unknown as BodyInit, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400', // Cache for 1 day
        'Content-Length': file.length.toString(),
      },
    })
  } catch (error) {
    console.error('File serving error:', error)
    return NextResponse.json(
      { error: 'Failed to serve file' },
      { status: 500 }
    )
  }
}