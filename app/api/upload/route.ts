import { type NextRequest, NextResponse } from 'next/server'
import { getUploadUrl, uploadToUrl } from '@/lib/yandex-disk'

const YANDEX_DISK_TOKEN = process.env.YANDEX_DISK_OAUTH_TOKEN
const YANDEX_DISK_FOLDER = process.env.YANDEX_DISK_FOLDER ?? '/FileVault'

/** Безопасное имя файла для пути на Диске (без ../ и т.д.). */
function safeFileName(name: string): string {
  const base = name.replace(/^.*[/\\]/, '').trim() || 'file'
  return base.replace(/[^\w\s.-]/gi, '_').slice(0, 255)
}

export async function POST(request: NextRequest) {
  if (!YANDEX_DISK_TOKEN) {
    return NextResponse.json(
      { error: 'Яндекс.Диск не настроен (YANDEX_DISK_OAUTH_TOKEN)' },
      { status: 503 }
    )
  }

  try {
    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: 'Файл не указан' }, { status: 400 })
    }

    const fileName = safeFileName(file.name)
    const path = `${YANDEX_DISK_FOLDER.replace(/\/$/, '')}/${fileName}`

    const { href } = await getUploadUrl(YANDEX_DISK_TOKEN, path, true)
    await uploadToUrl(href, file)

    return NextResponse.json({
      url: `/api/download?path=${encodeURIComponent(path)}`,
      pathname: path,
      filename: fileName,
      size: file.size,
      type: file.type,
      uploadedAt: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Upload error:', error)
    const message = error instanceof Error ? error.message : 'Ошибка загрузки файла'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
