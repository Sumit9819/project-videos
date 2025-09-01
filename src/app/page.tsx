'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'

interface Video {
  id: string
  filename: string
  title: string
  description: string
  uploadedAt: string
  thumbnail: string
}

export default function Home() {
  const [videos, setVideos] = useState<Video[]>([])
  const [uploading, setUploading] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Load existing videos on component mount
  useEffect(() => {
    const loadVideos = async () => {
      try {
        const response = await fetch('/api/upload')
        if (response.ok) {
          const existingVideos = await response.json()
          setVideos(existingVideos)
        }
      } catch (error) {
        console.error('Failed to load videos:', error)
      }
    }

    loadVideos()
  }, [])

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      if (file.type.startsWith('video/')) {
        setSelectedFile(file)
      } else {
        alert('Please select a valid video file')
        event.target.value = ''
        setSelectedFile(null)
      }
    } else {
      setSelectedFile(null)
    }
  }

  const handleFileUpload = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    
    if (!selectedFile) {
      alert('Please select a video file')
      return
    }

    if (!selectedFile.type.startsWith('video/')) {
      alert('Please select a valid video file')
      return
    }

    // Check file size (100MB limit)
    const maxSize = 100 * 1024 * 1024 // 100MB
    if (selectedFile.size > maxSize) {
      alert(`File too large. Maximum size: ${maxSize / (1024 * 1024)}MB`)
      return
    }

    // Check title and description length
    if (title.length > 100) {
      alert('Title must be 100 characters or less')
      return
    }

    if (description.length > 500) {
      alert('Description must be 500 characters or less')
      return
    }

    setUploading(true)

    try {
      const formData = new FormData()
      formData.append('video', selectedFile)
      formData.append('title', title)
      formData.append('description', description)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      if (response.ok) {
        const newVideo = await response.json()
        setVideos(prev => [newVideo, ...prev])
        setTitle('')
        setDescription('')
        setSelectedFile(null)
        if (fileInputRef.current) {
          fileInputRef.current.value = ''
        }
        alert('Video uploaded successfully!')
      } else {
        // Read response as text first, then try to parse as JSON
        const responseText = await response.text()
        let errorMessage = 'Upload failed'
        
        try {
          const errorData = JSON.parse(responseText)
          errorMessage = errorData.error || 'Upload failed'
        } catch {
          // If JSON parsing fails, use the response text directly
          errorMessage = `Upload failed: ${response.status} ${response.statusText}`
          if (responseText) {
            console.error('Server response:', responseText.substring(0, 200) + '...')
          }
        }
        throw new Error(errorMessage)
      }
    } catch (error) {
      console.error('Upload error:', error)
      if (error instanceof Error) {
        alert(`Failed to upload video: ${error.message}`)
      } else {
        alert('Failed to upload video. Please try again.')
      }
    } finally {
      setUploading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Video Host
          </h1>
          <p className="text-gray-600">
            Upload and share your videos with beautiful Twitter cards
          </p>
        </header>

        {/* Upload Form */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-semibold mb-4">Upload Video</h2>
          <form onSubmit={handleFileUpload} className="space-y-4">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                Title
              </label>
              <input
                type="text"
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                maxLength={100}
                placeholder="Enter a descriptive title (max 100 characters)"
                required
              />
            </div>
            
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                maxLength={500}
                placeholder="Enter a description for your video (max 500 characters)"
                required
              />
            </div>
            
            <div>
              <label htmlFor="video" className="block text-sm font-medium text-gray-700 mb-1">
                Video File
              </label>
              <input
                type="file"
                id="video"
                ref={fileInputRef}
                accept="video/*"
                onChange={handleFileChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              {selectedFile && (
                <div className="mt-2 text-sm text-green-600">
                  ✓ Selected: {selectedFile.name} ({(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)
                </div>
              )}
              {!selectedFile && (
                <div className="mt-2 text-sm text-gray-500">
                  No file selected. Choose a video file to upload.
                </div>
              )}
            </div>
            
            <button
              type="submit"
              disabled={uploading || !selectedFile}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {uploading ? 'Uploading...' : selectedFile ? `Upload ${selectedFile.name}` : 'Select a video file first'}
            </button>
          </form>
        </div>

        {/* Video Gallery */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-semibold mb-4">Your Videos</h2>
          {videos.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No videos uploaded yet. Upload your first video above!
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {videos.map((video) => (
                <div key={video.id} className="border rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="aspect-video bg-gray-200 relative">
                    <Image
                      src={`/api/thumbnail/${video.id}`}
                      alt={video.title}
                      width={400}
                      height={225}
                      className="w-full h-full object-cover"
                      unoptimized
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-lg mb-2">{video.title}</h3>
                    <p className="text-gray-600 text-sm mb-3">{video.description}</p>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-400">
                        {new Date(video.uploadedAt).toLocaleDateString()}
                      </span>
                      <Link
                        href={`/video/${video.id}`}
                        className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                      >
                        Watch
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}