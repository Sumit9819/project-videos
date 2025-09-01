import { Metadata } from 'next'
import { notFound } from 'next/navigation'

interface Video {
  id: string
  filename: string
  title: string
  description: string
  uploadedAt: string
  thumbnail: string
}

// This would typically fetch from a database
async function getVideo(id: string): Promise<Video | null> {
  // In a real app, this would be a database query
  // For now, we'll simulate it
  try {
    // Only fetch during runtime, not during build
    if (process.env.NODE_ENV === 'production' && !process.env.NEXT_PUBLIC_BASE_URL) {
      console.warn('Video metadata not available during build time')
      return null
    }
    
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
    const response = await fetch(`${baseUrl}/api/upload`, {
      cache: 'no-store',
      headers: {
        'User-Agent': 'NextJS-Server'
      }
    })
    
    if (response.ok) {
      const videos = await response.json()
      return videos.find((video: Video) => video.id === id) || null
    }
  } catch (error) {
    console.error('Error fetching video:', error)
    // Return null if API is not available (e.g., during build)
  }
  
  return null
}

export async function generateMetadata({
  params,
}: {
  params: { id: string }
}): Promise<Metadata> {
  const video = await getVideo(params.id)

  if (!video) {
    return {
      title: 'Video Not Found',
      description: 'The requested video could not be found.',
    }
  }

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
  const videoUrl = `${baseUrl}/api/files/${video.filename}`
  const pageUrl = `${baseUrl}/video/${video.id}`
  const thumbnailUrl = `${baseUrl}/api/thumbnail/${video.id}`

  return {
    title: video.title,
    description: video.description,
    openGraph: {
      title: video.title,
      description: video.description,
      url: pageUrl,
      type: 'video.other',
      videos: [
        {
          url: videoUrl,
          width: 1280,
          height: 720,
          type: 'video/mp4',
        },
      ],
      images: [
        {
          url: thumbnailUrl,
          width: 1280,
          height: 720,
          alt: video.title,
        },
      ],
    },
    twitter: {
      card: 'player',
      title: video.title,
      description: video.description,
      creator: '@videohost',
      site: '@videohost',
      images: [thumbnailUrl],
      players: [
        {
          playerUrl: `${baseUrl}/embed/${video.id}`,
          streamUrl: videoUrl,
          width: 1280,
          height: 720,
        },
      ],
    },
    other: {
      'twitter:player': `${baseUrl}/embed/${video.id}`,
      'twitter:player:width': '1280',
      'twitter:player:height': '720',
      'twitter:player:stream': videoUrl,
      'twitter:player:stream:content_type': 'video/mp4',
    },
  }
}

export default function VideoLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}