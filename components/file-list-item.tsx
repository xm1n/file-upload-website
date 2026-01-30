'use client'

import { File, ImageIcon, FileText, FileVideo, FileAudio, Archive, Download, Trash2, ExternalLink } from 'lucide-react'

interface FileListItemProps {
  file: {
    url: string
    pathname: string
    filename: string
    size: number
    uploadedAt: string
  }
  onDelete: (url: string) => void
  isDeleting: boolean
}

const getFileIcon = (filename: string) => {
  const ext = filename.split('.').pop()?.toLowerCase() || ''
  
  const imageExts = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp', 'ico']
  const videoExts = ['mp4', 'webm', 'mov', 'avi', 'mkv']
  const audioExts = ['mp3', 'wav', 'ogg', 'flac', 'aac']
  const docExts = ['pdf', 'doc', 'docx', 'txt', 'rtf', 'xls', 'xlsx', 'ppt', 'pptx']
  const archiveExts = ['zip', 'rar', '7z', 'tar', 'gz']
  
  if (imageExts.includes(ext)) return ImageIcon
  if (videoExts.includes(ext)) return FileVideo
  if (audioExts.includes(ext)) return FileAudio
  if (docExts.includes(ext)) return FileText
  if (archiveExts.includes(ext)) return Archive
  return File
}

const formatSize = (bytes: number) => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function FileListItem({ file, onDelete, isDeleting }: FileListItemProps) {
  const Icon = getFileIcon(file.filename)

  const handleDownload = () => {
    const link = document.createElement('a')
    link.href = file.url
    link.download = file.filename
    link.target = '_blank'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="grid grid-cols-[1fr_100px_120px_100px] items-center gap-4 px-4 py-3 transition-colors hover:bg-muted/50">
      <div className="flex items-center gap-3 min-w-0">
        <Icon className="h-5 w-5 shrink-0 text-muted-foreground" />
        <span className="truncate text-sm font-medium text-foreground" title={file.filename}>
          {file.filename}
        </span>
      </div>
      <div className="text-sm text-muted-foreground">{formatSize(file.size)}</div>
      <div className="text-sm text-muted-foreground">{formatDate(file.uploadedAt)}</div>
      <div className="flex items-center justify-end gap-1">
        <button
          onClick={handleDownload}
          className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          title="Скачать"
        >
          <Download className="h-4 w-4" />
        </button>
        <a
          href={file.url}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          title="Открыть в новой вкладке"
        >
          <ExternalLink className="h-4 w-4" />
        </a>
        <button
          onClick={() => onDelete(file.url)}
          disabled={isDeleting}
          className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
          title="Удалить"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
