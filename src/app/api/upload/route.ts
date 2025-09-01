import { NextRequest, NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import { existsSync } from 'fs'
import path from 'path'
import { v4 as uuidv4 } from 'uuid'

// Store video metadata in memory (in production, use a database)
// eslint-disable-next-line prefer-const
let videos: Array<{
  id: string
  filename: string
  title: string
  description: string
  uploadedAt: string
  thumbnail: string
}> = []

// Helper function to get storage directory
function getStorageDir() {
  // In Vercel, use /tmp directory for temporary storage
  if (process.env.VERCEL) {
    return '/tmp/uploads'
  }
  // Local development
  return path.join(process.cwd(), 'public', 'uploads')
}

export async function POST(request: NextRequest) {
  try {
    console.log('Upload request received')
    
    // Warning for production deployment
    if (process.env.VERCEL) {
      console.warn('⚠️  Using temporary storage on Vercel. Files will be deleted after function execution. Consider using cloud storage (AWS S3, Cloudinary, etc.) for production.')
    }
    
    const data = await request.formData()
    const file: File | null = data.get('video') as unknown as File
    const title = data.get('title') as string
    const description = data.get('description') as string

    console.log('Form data received:', { 
      hasFile: !!file, 
      title: title || 'empty', 
      description: description || 'empty',
      fileType: file?.type,
      fileSize: file?.size 
    })

    if (!file) {
      console.error('No file received')
      return NextResponse.json({ error: 'No file received' }, { status: 400 })
    }

    if (!title || !description) {
      console.error('Missing title or description')
      return NextResponse.json({ error: 'Title and description are required' }, { status: 400 })
    }

    // Validate file type
    const allowedTypes = ['video/mp4', 'video/webm', 'video/ogg', 'video/avi', 'video/quicktime']
    if (!allowedTypes.includes(file.type)) {
      console.error('Invalid file type:', file.type)
      return NextResponse.json({ 
        error: `Invalid file type. Allowed types: ${allowedTypes.join(', ')}` 
      }, { status: 400 })
    }

    // Validate file size (limit to 100MB)
    const maxSize = 100 * 1024 * 1024 // 100MB in bytes
    if (file.size > maxSize) {
      console.error('File too large:', file.size)
      return NextResponse.json({ 
        error: `File too large. Maximum size: ${maxSize / (1024 * 1024)}MB` 
      }, { status: 400 })
    }

    // Validate title and description length
    if (title.length > 100) {
      console.error('Title too long:', title.length)
      return NextResponse.json({ error: 'Title must be 100 characters or less' }, { status: 400 })
    }
    
    if (description.length > 500) {
      console.error('Description too long:', description.length)
      return NextResponse.json({ error: 'Description must be 500 characters or less' }, { status: 400 })
    }

    // Create uploads directory if it doesn't exist
    const uploadsDir = getStorageDir()
    console.log('Upload directory:', uploadsDir)
    
    if (!existsSync(uploadsDir)) {
      console.log('Creating upload directory')
      await mkdir(uploadsDir, { recursive: true })
    }

    // Generate unique filename
    const videoId = uuidv4()
    const fileExtension = path.extname(file.name)
    const filename = `${videoId}${fileExtension}`
    const filepath = path.join(uploadsDir, filename)

    console.log('Saving file to:', filepath)

    // Convert file to buffer and save
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    await writeFile(filepath, buffer)

    console.log('File saved successfully')

    // Create video metadata
    const video = {
      id: videoId,
      filename,
      title,
      description,
      uploadedAt: new Date().toISOString(),
      thumbnail: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/thumbnail/${videoId}`, // Generate thumbnail URL
    }

    // Store video metadata (in production, save to database)
    videos.unshift(video)
    console.log('Video metadata saved. Total videos:', videos.length)

    return NextResponse.json(video, { status: 201 })
  } catch (error) {
    console.error('Upload error details:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
    return NextResponse.json(
      { error: `Failed to upload video: ${errorMessage}` },
      { status: 500 }
    )
  }
}

export async function GET() {
  console.log('GET request - Current videos count:', videos.length)
  return NextResponse.json(videos)
}