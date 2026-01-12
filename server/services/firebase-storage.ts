/**
 * Firebase Storage Service
 * Handles file and image uploads for TIGON IQ
 */

import { adminStorage } from '../config/firebase-admin.js';
import { v4 as uuidv4 } from 'uuid';

export interface UploadResult {
  success: boolean;
  url?: string;
  filePath?: string;
  error?: string;
}

export interface FileMetadata {
  contentType: string;
  size: number;
  originalName: string;
  uploadedBy?: string;
  uploadedAt: Date;
}

// Allowed file types for uploads
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
const ALLOWED_DOCUMENT_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
  'text/csv',
];
const ALLOWED_AUDIO_TYPES = ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/webm'];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

/**
 * Upload file to Firebase Storage
 */
export async function uploadFile(
  buffer: Buffer,
  originalName: string,
  contentType: string,
  folder: 'profiles' | 'chat-files' | 'chat-images' | 'chat-audio',
  userId?: string
): Promise<UploadResult> {
  try {
    // Validate file size
    if (buffer.length > MAX_FILE_SIZE) {
      return {
        success: false,
        error: 'File size exceeds maximum limit of 10MB',
      };
    }

    // Validate content type
    const isValidType = validateFileType(contentType, folder);
    if (!isValidType) {
      return {
        success: false,
        error: `Invalid file type: ${contentType}`,
      };
    }

    // Generate unique file path
    const fileExtension = getFileExtension(originalName);
    const uniqueFileName = `${uuidv4()}${fileExtension}`;
    const filePath = `${folder}/${uniqueFileName}`;

    // Get bucket
    const bucket = adminStorage.bucket();

    // Create file reference
    const file = bucket.file(filePath);

    // Upload file with metadata
    const metadata: FileMetadata = {
      contentType,
      size: buffer.length,
      originalName,
      uploadedBy: userId,
      uploadedAt: new Date(),
    };

    await file.save(buffer, {
      metadata: {
        contentType,
        metadata: {
          originalName,
          uploadedBy: userId || 'anonymous',
          uploadedAt: new Date().toISOString(),
        },
      },
    });

    // Make file publicly accessible
    await file.makePublic();

    // Get public URL
    const publicUrl = `https://storage.googleapis.com/${bucket.name}/${filePath}`;

    return {
      success: true,
      url: publicUrl,
      filePath,
    };
  } catch (error: any) {
    console.error('File upload error:', error);
    return {
      success: false,
      error: error.message || 'Failed to upload file',
    };
  }
}

/**
 * Upload profile image
 */
export async function uploadProfileImage(
  buffer: Buffer,
  originalName: string,
  contentType: string,
  userId: string
): Promise<UploadResult> {
  // Validate image size
  if (buffer.length > MAX_IMAGE_SIZE) {
    return {
      success: false,
      error: 'Image size exceeds maximum limit of 5MB',
    };
  }

  return await uploadFile(buffer, originalName, contentType, 'profiles', userId);
}

/**
 * Upload chat image
 */
export async function uploadChatImage(
  buffer: Buffer,
  originalName: string,
  contentType: string,
  userId?: string
): Promise<UploadResult> {
  return await uploadFile(buffer, originalName, contentType, 'chat-images', userId);
}

/**
 * Upload chat file (document)
 */
export async function uploadChatFile(
  buffer: Buffer,
  originalName: string,
  contentType: string,
  userId?: string
): Promise<UploadResult> {
  return await uploadFile(buffer, originalName, contentType, 'chat-files', userId);
}

/**
 * Upload audio file
 */
export async function uploadAudioFile(
  buffer: Buffer,
  originalName: string,
  contentType: string,
  userId?: string
): Promise<UploadResult> {
  return await uploadFile(buffer, originalName, contentType, 'chat-audio', userId);
}

/**
 * Delete file from storage
 */
export async function deleteFile(filePath: string): Promise<boolean> {
  try {
    const bucket = adminStorage.bucket();
    const file = bucket.file(filePath);

    await file.delete();
    console.log(`✅ Deleted file: ${filePath}`);
    return true;
  } catch (error: any) {
    console.error('File deletion error:', error);
    return false;
  }
}

/**
 * Get file download URL
 */
export async function getFileUrl(filePath: string): Promise<string | null> {
  try {
    const bucket = adminStorage.bucket();
    const file = bucket.file(filePath);

    const [exists] = await file.exists();
    if (!exists) {
      return null;
    }

    // Get public URL
    const publicUrl = `https://storage.googleapis.com/${bucket.name}/${filePath}`;
    return publicUrl;
  } catch (error) {
    console.error('Error getting file URL:', error);
    return null;
  }
}

/**
 * Get file metadata
 */
export async function getFileMetadata(filePath: string): Promise<FileMetadata | null> {
  try {
    const bucket = adminStorage.bucket();
    const file = bucket.file(filePath);

    const [metadata] = await file.getMetadata();

    return {
      contentType: metadata.contentType || 'application/octet-stream',
      size: parseInt(metadata.size || '0'),
      originalName: metadata.metadata?.originalName || filePath.split('/').pop() || 'unknown',
      uploadedBy: metadata.metadata?.uploadedBy,
      uploadedAt: metadata.metadata?.uploadedAt ? new Date(metadata.metadata.uploadedAt) : new Date(),
    };
  } catch (error) {
    console.error('Error getting file metadata:', error);
    return null;
  }
}

/**
 * List files in a folder
 */
export async function listFiles(folder: string): Promise<string[]> {
  try {
    const bucket = adminStorage.bucket();
    const [files] = await bucket.getFiles({ prefix: `${folder}/` });

    return files.map(file => file.name);
  } catch (error) {
    console.error('Error listing files:', error);
    return [];
  }
}

/**
 * Validate file type based on folder
 */
function validateFileType(contentType: string, folder: string): boolean {
  switch (folder) {
    case 'profiles':
    case 'chat-images':
      return ALLOWED_IMAGE_TYPES.includes(contentType);

    case 'chat-files':
      return [...ALLOWED_IMAGE_TYPES, ...ALLOWED_DOCUMENT_TYPES].includes(contentType);

    case 'chat-audio':
      return ALLOWED_AUDIO_TYPES.includes(contentType);

    default:
      return false;
  }
}

/**
 * Get file extension from filename
 */
function getFileExtension(filename: string): string {
  const parts = filename.split('.');
  if (parts.length > 1) {
    return `.${parts.pop()}`;
  }
  return '';
}

/**
 * Get human-readable file size
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Validate image dimensions (optional - requires image processing library)
 */
export async function validateImageDimensions(
  buffer: Buffer,
  maxWidth: number = 2000,
  maxHeight: number = 2000
): Promise<boolean> {
  // TODO: Implement image dimension validation using sharp or similar library
  // For now, just return true
  return true;
}
