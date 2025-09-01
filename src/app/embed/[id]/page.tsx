'use client'

import { useParams } from 'next/navigation'
import { useState, useEffect } from 'react'

interface Video {
  id: string
  filename: string
  title: string
  description: string
  uploadedAt: string
  thumbnail: string
}

export default function EmbedPage() {
  const params = useParams()
  const videoId = params?.id as string
  const [video, setVideo] = useState<Video | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchVideo = async () => {
      try {
        const response = await fetch('/api/upload')
        if (response.ok) {
          const videos = await response.json()
          const foundVideo = videos.find((v: Video) => v.id === videoId)
          if (foundVideo) {
            setVideo(foundVideo)
          } else {
            setError('Video not found')
          }
        } else {
          setError('Failed to load video')
        }
      } catch (err) {
        console.error('Error fetching video:', err)
        setError('Network error occurred')
      } finally {
        setLoading(false)
      }
    }

    if (videoId) {
      fetchVideo()
    } else {
      setError('Invalid video ID')
      setLoading(false)
    }
  }, [videoId])

  if (loading) {
    return (
      <div className="w-full h-screen bg-black flex items-center justify-center">
        <div className="text-white text-center">
          <div className="animate-pulse">Loading video...</div>
        </div>
      </div>
    )
  }

  if (error || !video) {
    return (
      <div className="w-full h-screen bg-black flex items-center justify-center">
        <div className="text-white text-center">
          <div className="text-lg mb-2">⚠️</div>
          <div>{error || 'Video not found'}</div>
        </div>
      </div>
    )
  }

  const videoUrl = `/api/files/${video.filename}`
  const thumbnailUrl = `/api/thumbnail/${video.id}`

  return (
    <div className="w-full h-screen bg-black">
      <video
        controls
        autoPlay
        className="w-full h-full object-contain"
        poster={thumbnailUrl}
      >
        <source src={videoUrl} type="video/mp4" />
        <source src={videoUrl} type="video/webm" />
        <source src={videoUrl} type="video/ogg" />
        Your browser does not support the video tag.
      </video>
    </div>
  )
}