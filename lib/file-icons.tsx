import type { LucideIcon } from 'lucide-react'
import {
  File,
  ImageIcon,
  FileText,
  FileVideo,
  FileAudio,
  Archive,
} from 'lucide-react'

const IMAGE_EXTS = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp', 'ico']
const VIDEO_EXTS = ['mp4', 'webm', 'mov', 'avi', 'mkv']
const AUDIO_EXTS = ['mp3', 'wav', 'ogg', 'flac', 'aac']
const DOC_EXTS = ['pdf', 'doc', 'docx', 'txt', 'rtf', 'xls', 'xlsx', 'ppt', 'pptx']
const ARCHIVE_EXTS = ['zip', 'rar', '7z', 'tar', 'gz']

function getExtension(filename: string): string {
  return filename.split('.').pop()?.toLowerCase() || ''
}

export function getFileIcon(filename: string): LucideIcon {
  const ext = getExtension(filename)
  if (IMAGE_EXTS.includes(ext)) return ImageIcon
  if (VIDEO_EXTS.includes(ext)) return FileVideo
  if (AUDIO_EXTS.includes(ext)) return FileAudio
  if (DOC_EXTS.includes(ext)) return FileText
  if (ARCHIVE_EXTS.includes(ext)) return Archive
  return File
}

export function isImageFile(filename: string): boolean {
  return IMAGE_EXTS.includes(getExtension(filename))
}
