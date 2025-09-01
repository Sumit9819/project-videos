# Production Deployment Notes

## ⚠️ Important: File Storage Limitation

This application currently uses local file storage, which has limitations on Vercel:

### Current Behavior on Vercel:
- Files are stored in `/tmp` directory (temporary storage)
- Files are deleted when serverless functions finish execution
- **Videos will NOT persist between deployments or function calls**

### Recommended Production Solutions:

#### 1. **AWS S3 + CloudFront** (Recommended)
```bash
npm install aws-sdk
```
- Best for scalability and performance
- CDN distribution for fast video delivery
- Cost-effective for large files

#### 2. **Cloudinary** (Easy to integrate)
```bash
npm install cloudinary
```
- Built-in video optimization and thumbnails
- Easy API integration
- Automatic format conversion

#### 3. **Vercel Blob Storage**
```bash
npm install @vercel/blob
```
- Native Vercel integration
- Simple API
- Good for smaller applications

#### 4. **Supabase Storage**
```bash
npm install @supabase/supabase-js
```
- Open-source alternative
- Built-in database integration
- Real-time features

## Current Demo Limitations

For demonstration purposes, this app will work on Vercel but:
- Uploaded videos are temporary
- Files may disappear between function calls
- Not suitable for production use without proper storage

## Quick Start with Cloud Storage

To implement proper storage, you'll need to:

1. Choose a storage provider
2. Update the upload API (`src/app/api/upload/route.ts`)
3. Replace file system operations with cloud storage API calls
4. Update file serving logic
5. Add proper error handling and retry logic

## Environment Variables for Production

Set these in your Vercel dashboard:

```
NEXT_PUBLIC_BASE_URL=https://your-app.vercel.app

# Add your chosen storage provider's credentials:
# AWS_ACCESS_KEY_ID=your_key
# AWS_SECRET_ACCESS_KEY=your_secret
# AWS_REGION=your_region
# AWS_S3_BUCKET=your_bucket

# OR for Cloudinary:
# CLOUDINARY_CLOUD_NAME=your_cloud_name
# CLOUDINARY_API_KEY=your_api_key
# CLOUDINARY_API_SECRET=your_api_secret
```