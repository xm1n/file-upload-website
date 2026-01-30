'use client'

import { Download, Trash2, ExternalLink } from 'lucide-react'
import { formatSize, formatDate } from '@/lib/format'
import { getFileIcon } from '@/lib/file-icons'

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
          onClick={() => onDelete(file.pathname)}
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
