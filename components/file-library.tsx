'use client'

import { useState, useCallback } from 'react'
import useSWR, { mutate } from 'swr'
import { Search, Grid, List, FolderOpen, RefreshCw, LogOut } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { FileDropzone } from './file-dropzone'
import { FileCard } from './file-card'
import { FileListItem } from './file-list-item'
import { cn } from '@/lib/utils'

interface FileData {
  url: string
  pathname: string
  filename: string
  size: number
  uploadedAt: string
}

const fetcher = (url: string) =>
  fetch(url, { cache: 'no-store' }).then((res) => res.json())

export function FileLibrary() {
  const router = useRouter()
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [searchQuery, setSearchQuery] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [deletingPath, setDeletingPath] = useState<string | null>(null)
  const [uploadProgress, setUploadProgress] = useState<{ current: number; total: number } | null>(null)

  const { data, error, isLoading } = useSWR<{ files: FileData[] }>('/api/files', fetcher, {
    refreshInterval: 0,
    revalidateOnFocus: true,
    revalidateIfStale: true,
    dedupingInterval: 2000,
  })

  const files = data?.files || []
  const filteredFiles = files.filter((file) =>
    file.filename.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleUpload = useCallback(async (selectedFiles: File[]) => {
    setIsUploading(true)
    setUploadError(null)
    setUploadProgress({ current: 0, total: selectedFiles.length })

    try {
      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i]
        const formData = new FormData()
        formData.append('file', file)

        const res = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        })

        const data = await res.json().catch(() => ({}))
        if (!res.ok) {
          const message = data.error ?? 'Ошибка загрузки'
          setUploadError(`Файл «${file.name}»: ${message}`)
          break
        }

        setUploadProgress({ current: i + 1, total: selectedFiles.length })
      }

      mutate('/api/files')
    } catch (error) {
      console.error('Upload error:', error)
      setUploadError('Не удалось отправить файлы. Проверьте соединение.')
    } finally {
      setIsUploading(false)
      setUploadProgress(null)
    }
  }, [])

  const handleDelete = useCallback(async (pathname: string) => {
    setDeletingPath(pathname)

    try {
      await fetch('/api/delete', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: pathname }),
      })

      mutate('/api/files')
    } catch (error) {
      console.error('Delete error:', error)
    } finally {
      setDeletingPath(null)
    }
  }, [])

  const handleRefresh = useCallback(() => {
    mutate('/api/files')
  }, [])

  const handleLogout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      router.push('/login')
      router.refresh()
    } catch (error) {
      console.error('Logout error:', error)
    }
  }, [router])

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-primary p-2.5">
                <FolderOpen className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-foreground">FileVault</h1>
                <p className="text-sm text-muted-foreground">
                  {files.length} {files.length === 1 ? 'файл' : 'файлов'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Поиск файлов..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-lg border border-input bg-background py-2 pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <button
                onClick={handleRefresh}
                className="rounded-lg border border-border p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                aria-label="Обновить список"
              >
                <RefreshCw className={cn('h-4 w-4', isLoading && 'animate-spin')} />
              </button>

              <button
                onClick={handleLogout}
                className="rounded-lg border border-border p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                aria-label="Выйти"
                title="Выйти"
              >
                <LogOut className="h-4 w-4" />
              </button>

              <div className="flex rounded-lg border border-border">
                <button
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    'rounded-l-lg p-2 transition-colors',
                    viewMode === 'grid'
                      ? 'bg-muted text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Grid className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={cn(
                    'rounded-r-lg p-2 transition-colors',
                    viewMode === 'list'
                      ? 'bg-muted text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <FileDropzone onUpload={handleUpload} isUploading={isUploading} />
          {uploadProgress && (
            <div className="mt-4">
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>Загрузка файлов...</span>
                <span>{uploadProgress.current} / {uploadProgress.total}</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full bg-primary transition-all duration-300"
                  style={{ width: `${(uploadProgress.current / uploadProgress.total) * 100}%` }}
                />
              </div>
            </div>
          )}
          {uploadError && (
            <div className="mt-4 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {uploadError}
            </div>
          )}
        </div>

        {error ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card py-16">
            <p className="text-muted-foreground">Ошибка загрузки файлов</p>
            <button
              onClick={handleRefresh}
              className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Попробовать снова
            </button>
          </div>
        ) : isLoading ? (
          <div className="flex items-center justify-center py-16">
            <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : filteredFiles.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card py-16">
            <FolderOpen className="h-16 w-16 text-muted-foreground/30" />
            <p className="mt-4 text-lg font-medium text-foreground">
              {searchQuery ? 'Файлы не найдены' : 'Нет загруженных файлов'}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {searchQuery ? 'Попробуйте изменить поисковый запрос' : 'Перетащите файлы в область выше для загрузки'}
            </p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredFiles.map((file) => (
              <FileCard
                key={file.pathname}
                file={file}
                onDelete={handleDelete}
                isDeleting={deletingPath === file.pathname}
              />
            ))}
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-border">
            <div className="grid grid-cols-[1fr_100px_120px_100px] gap-4 border-b border-border bg-muted/50 px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              <div>Имя файла</div>
              <div>Размер</div>
              <div>Дата</div>
              <div className="text-right">Действия</div>
            </div>
            <div className="divide-y divide-border">
              {filteredFiles.map((file) => (
                <FileListItem
                  key={file.pathname}
                  file={file}
                  onDelete={handleDelete}
                  isDeleting={deletingPath === file.pathname}
                />
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
