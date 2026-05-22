'use server'

import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export async function uploadAvatar(formData: FormData) {
  const session = await auth()
  if (!session?.user?.id) return { error: 'Not authenticated' }

  const file = formData.get('avatar') as File
  if (!file) return { error: 'No file provided' }

  if (file.size > 2 * 1024 * 1024) {
    return { error: 'Image must be under 2MB' }
  }

  if (!file.type.startsWith('image/')) {
    return { error: 'File must be an image' }
  }

  try {
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const result = await new Promise<{ secure_url: string }>(
      (resolve, reject) => {
        cloudinary.uploader
          .upload_stream(
            {
              folder: 'ai-saas/avatars',
              public_id: session.user.id,
              overwrite: true,
              transformation: [
                { width: 200, height: 200, crop: 'fill', gravity: 'face' },
              ],
            },
            (error, result) => {
              if (error || !result) reject(error)
              else resolve(result as { secure_url: string })
            }
          )
          .end(buffer)
      }
    )

    await prisma.user.update({
      where: { id: session.user.id },
      data: { image: result.secure_url },
    })

    return { success: true, url: result.secure_url }
  } catch (err) {
    console.error('[Avatar upload error]', err)
    return { error: 'Failed to upload image. Please try again.' }
  }
}