'use client'

import { useState } from 'react'
import { Download, Trash2, ExternalLink } from 'lucide-react'
import { formatSize, formatDate } from '@/lib/format'
import { getFileIcon, isImageFile } from '@/lib/file-icons'

interface FileCardProps {
  file: {
    url: string
    pathname: string
    filename: string
    size: number
    uploadedAt: string
  }
  onDelete: (pathname: string) => void
  isDeleting: boolean
}

export function FileCard({ file, onDelete, isDeleting }: FileCardProps) {
  const Icon = getFileIcon(file.filename)
  const showPreview = isImageFile(file.filename)
  const [previewError, setPreviewError] = useState(false)
  const previewSrc = showPreview
    ? `/api/preview?path=${encodeURIComponent(file.pathname)}`
    : undefined

  const handleDownload = () => {
    // Используем прокси /api/preview для скачивания с нашего домена (чтобы download работал).
    const link = document.createElement('a')
    link.href = `/api/preview?path=${encodeURIComponent(file.pathname)}`
    link.download = file.filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="group relative overflow-hidden rounded-xl border border-border bg-card transition-all duration-200 hover:border-muted-foreground/50 hover:shadow-lg">
      {showPreview && !previewError ? (
        <div className="relative aspect-video overflow-hidden bg-muted">
          <img
            src={previewSrc}
            alt={file.filename}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            onError={() => setPreviewError(true)}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
      ) : showPreview && previewError ? (
        <div className="flex aspect-video items-center justify-center bg-muted/50">
          <Icon className="h-16 w-16 text-muted-foreground/50" />
        </div>
      ) : (
        <div className="flex aspect-video items-center justify-center bg-muted/50">
          <Icon className="h-16 w-16 text-muted-foreground/50" />
        </div>
      )}
      
      <div className="p-4">
        <h3 className="truncate text-sm font-medium text-foreground" title={file.filename}>
          {file.filename}
        </h3>
        <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
          <span>{formatSize(file.size)}</span>
          <span>•</span>
          <span>{formatDate(file.uploadedAt)}</span>
        </div>
        
        <div className="mt-3 flex items-center gap-2">
          <button
            onClick={handleDownload}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Download className="h-3.5 w-3.5" />
            Скачать
          </button>
          <a
            href={file.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center rounded-lg border border-border p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <button
            onClick={() => onDelete(file.pathname)}
            disabled={isDeleting}
            className="flex items-center justify-center rounded-lg border border-border p-2 text-muted-foreground transition-colors hover:border-destructive hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
