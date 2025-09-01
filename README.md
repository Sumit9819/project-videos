# Video Host - Twitter Card Video Sharing

A modern video hosting website that generates beautiful Twitter player cards when you share video links.

## Features

- 📹 **Video Upload**: Upload videos directly through the web interface
- 🎬 **Video Player**: Responsive video player with controls
- 🐦 **Twitter Cards**: Automatic Twitter player card generation for shared links
- 📱 **Responsive Design**: Works perfectly on desktop and mobile
- 🔗 **Easy Sharing**: Copy links or share directly to Twitter
- 🎨 **Modern UI**: Clean, professional interface with Tailwind CSS

## How Twitter Cards Work

When you share a video link from this website on Twitter, it will automatically display a player card that allows users to:
- View the video thumbnail
- Play the video directly in the Twitter feed
- See the video title and description
- Click through to the full page

## Getting Started

### Prerequisites

- Node.js 18+ installed
- A web browser

### Installation

Since this was created manually, you'll need to install dependencies:

**Quick Setup (Windows):**
```bash
# Run the setup script
setup.bat
```

**Manual Setup:**
```bash
# Install dependencies
npm install
```

### Running the Application

```bash
# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

### Uploading Videos

1. Go to the homepage
2. Fill in the video title and description
3. Select a video file (supports MP4, WebM, OGG)
4. Click "Upload Video"
5. Wait for the upload to complete

### Sharing Videos

1. After uploading, click "Watch" on any video
2. Copy the video URL from the address bar or use the "Copy Link" button
3. Share this URL on Twitter to see the player card in action

### Testing Twitter Cards

To test how your video will appear on Twitter:

1. Use Twitter's Card Validator: https://cards-dev.twitter.com/validator
2. Enter your video URL (e.g., `http://localhost:3000/video/[video-id]`)
3. Click "Preview card" to see how it will appear

## Project Structure

```
src/
├── app/
│   ├── api/upload/          # Video upload API endpoint
│   ├── video/[id]/          # Dynamic video pages with metadata
│   ├── embed/[id]/          # Embed player for Twitter cards
│   ├── globals.css          # Global styles
│   ├── layout.tsx           # Root layout
│   └── page.tsx             # Homepage with upload form
├── public/uploads/          # Uploaded video files (created automatically)
└── ...
```

## Twitter Card Meta Tags

The application automatically generates:
- `twitter:card` - Set to "player" for video content
- `twitter:title` - Video title
- `twitter:description` - Video description  
- `twitter:player` - Embed player URL
- `twitter:player:stream` - Direct video stream URL
- Open Graph tags for broader social media support

## Technical Details

- **Framework**: Next.js 14 with App Router
- **Styling**: Tailwind CSS
- **File Upload**: Built-in FormData handling
- **Video Storage**: Local file system (public/uploads)
- **Metadata**: In-memory storage (use database in production)

## Deployment to Vercel

### Quick Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/Sumit9819/project-videos)

### Manual Deployment

1. **Install Vercel CLI** (optional):
   ```bash
   npm install -g vercel
   ```

2. **Deploy from GitHub**:
   - Push your code to GitHub
   - Go to [Vercel Dashboard](https://vercel.com/dashboard)
   - Click "New Project"
   - Import your GitHub repository
   - Set environment variables (see below)
   - Deploy!

3. **Deploy from CLI**:
   ```bash
   vercel
   ```

### Environment Variables

Set these in your Vercel dashboard under Settings > Environment Variables:

```
NEXT_PUBLIC_BASE_URL=https://your-app-name.vercel.app
```

### ⚠️ Production Storage Warning

**Important**: This demo uses temporary file storage on Vercel. Uploaded videos will be deleted after serverless function execution. For production use, implement cloud storage:

- **AWS S3** (recommended for scalability)
- **Cloudinary** (easy integration with video optimization)
- **Vercel Blob** (native Vercel integration)
- **Supabase Storage** (open-source option)

See `DEPLOYMENT.md` for detailed storage implementation guides.

### Vercel Configuration

The project includes:
- `vercel.json` - Vercel-specific configuration
- `next.config.js` - Optimized for Vercel deployment
- API routes configured for serverless functions

## Production Deployment

For production deployment:

1. Set up a proper database for video metadata
2. Configure cloud storage for video files (AWS S3, Cloudinary, etc.)
3. Set up proper domain and HTTPS
4. Update `NEXT_PUBLIC_BASE_URL` in environment variables
5. Consider CDN for video delivery

## Troubleshooting

### PowerShell Execution Policy Issues

If you encounter PowerShell execution policy errors:
1. Use Command Prompt instead of PowerShell
2. Or run: `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`

### Twitter Card Not Showing

1. Ensure your site is accessible from the internet (not just localhost)
2. Check that meta tags are properly rendered (view page source)
3. Use Twitter's Card Validator to debug
4. Clear Twitter's cache by adding a query parameter to your URL

### Video Upload Issues

1. Check file size limits in your server configuration
2. Ensure the uploads directory has write permissions
3. Verify video format compatibility

## Contributing

Feel free to submit issues and pull requests!

## License

MIT License - feel free to use this code for your own projects.