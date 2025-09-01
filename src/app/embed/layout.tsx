import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Video Player',
  description: 'Embedded video player',
  robots: 'noindex, nofollow',
}

export default function EmbedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div style={{ margin: 0, padding: 0, backgroundColor: 'black', minHeight: '100vh' }}>
      {children}
    </div>
  )
}