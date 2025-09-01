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

  useEffect(() => {
    const fetchVideo = async () => {
      try {
        const response = await fetch('/api/upload')
        if (response.ok) {
          const videos = await response.json()
          const foundVideo = videos.find((v: Video) => v.id === videoId)
          setVideo(foundVideo || null)
        }
      } catch (error) {
        console.error('Error fetching video:', error)
      } finally {
        setLoading(false)
      }
    }

    if (videoId) {
      fetchVideo()
    }
  }, [videoId])

  if (loading) {
    return (
      <div className="w-full h-screen bg-black flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    )
  }

  if (!video) {
    return (
      <div className="w-full h-screen bg-black flex items-center justify-center">
        <div className="text-white">Video not found</div>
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