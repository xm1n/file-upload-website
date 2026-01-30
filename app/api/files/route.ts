import { NextResponse } from 'next/server'
import { listFiles } from '@/lib/yandex-disk'

const YANDEX_DISK_TOKEN = process.env.YANDEX_DISK_OAUTH_TOKEN
const YANDEX_DISK_FOLDER = process.env.YANDEX_DISK_FOLDER ?? '/FileVault'

/** Список всегда запрашивается у Яндекс.Диска, без кэша. */
export const dynamic = 'force-dynamic'

export async function GET() {
  if (!YANDEX_DISK_TOKEN) {
    return NextResponse.json(
      { error: 'Яндекс.Диск не настроен (YANDEX_DISK_OAUTH_TOKEN)' },
      { status: 503 }
    )
  }

  try {
    const folderPath = YANDEX_DISK_FOLDER.replace(/\/$/, '') || '/'
    const items = await listFiles(YANDEX_DISK_TOKEN, folderPath)

    const files = items.map((item) => ({
      url: `/api/download?path=${encodeURIComponent(item.path)}`,
      pathname: item.path,
      filename: item.name,
      size: item.size ?? 0,
      uploadedAt: item.modified ?? item.created ?? new Date().toISOString(),
    }))

    return NextResponse.json({ files }, {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        Pragma: 'no-cache',
      },
    })
  } catch (error) {
    console.error('Error listing files:', error)
    const message = error instanceof Error ? error.message : 'Ошибка загрузки списка файлов'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
