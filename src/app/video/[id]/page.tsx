'use client'

import { useParams } from 'next/navigation'
import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Video {
  id: string
  filename: string
  title: string
  description: string
  uploadedAt: string
  thumbnail: string
}

export default function VideoPage() {
  const params = useParams()
  const videoId = params?.id as string
  const [video, setVideo] = useState<Video | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  // Use window.location.origin only on client side to avoid SSR errors
  const [shareUrl, setShareUrl] = useState('')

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
        setError('Failed to load video. Please try again later.')
      } finally {
        setLoading(false)
      }
    }

    if (videoId) {
      fetchVideo()
    }
  }, [videoId])
  
  useEffect(() => {
    if (typeof window !== 'undefined' && video?.id) {
      setShareUrl(`${window.location.origin}/video/${video.id}`)
    }
  }, [video?.id])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading video...</p>
        </div>
      </div>
    )
  }

  if (error || !video) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Video Not Found</h1>
          <p className="text-gray-600 mb-8">{error || 'The requested video could not be found.'}</p>
          <Link
            href="/"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Home
          </Link>
        </div>
      </div>
    )
  }

  const videoUrl = video ? `/api/files/${video.filename}` : ''
  const thumbnailUrl = video ? `/api/thumbnail/${video.id}` : ''

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Navigation */}
        <nav className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center text-blue-600 hover:text-blue-800 transition-colors"
          >
            ← Back to Videos
          </Link>
        </nav>

        {/* Video Container */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="video-container p-6">
            <video
              controls
              className="video-player w-full"
              poster={thumbnailUrl}
            >
              <source src={videoUrl} type="video/mp4" />
              <source src={videoUrl} type="video/webm" />
              <source src={videoUrl} type="video/ogg" />
              Your browser does not support the video tag.
            </video>
          </div>

          {/* Video Info */}
          <div className="p-6 border-t">
            <h1 className="text-3xl font-bold text-gray-800 mb-3">{video.title}</h1>
            <p className="text-gray-600 mb-4">{video.description}</p>
            
            <div className="flex flex-wrap gap-4 items-center text-sm text-gray-500">
              <span>Uploaded: {new Date(video.uploadedAt).toLocaleDateString()}</span>
              
              {/* Share Section */}
              <div className="ml-auto flex gap-2">
                <button
                  onClick={() => {
                    if (shareUrl && navigator.clipboard) {
                      navigator.clipboard.writeText(shareUrl).then(() => {
                        alert('Link copied to clipboard!')
                      }).catch(() => {
                        alert('Failed to copy link')
                      })
                    }
                  }}
                  className="bg-gray-100 hover:bg-gray-200 px-3 py-1 rounded transition-colors"
                  disabled={!shareUrl}
                >
                  Copy Link
                </button>
                {shareUrl && (
                  <a
                    href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(`Check out this video: ${video.title}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded transition-colors"
                  >
                    Share on Twitter
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Video Details for Twitter Card Testing */}
        <div className="mt-8 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Share Information</h2>
          <div className="space-y-2 text-sm">
            <p><strong>Video URL:</strong> {shareUrl || 'Loading...'}</p>
            <p><strong>Title:</strong> {video.title}</p>
            <p><strong>Description:</strong> {video.description}</p>
            <p className="text-gray-500">
              When you share this URL on Twitter, it will display a video player card.
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}