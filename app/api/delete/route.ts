import { type NextRequest, NextResponse } from 'next/server'
import { deleteResource } from '@/lib/yandex-disk'

const YANDEX_DISK_TOKEN = process.env.YANDEX_DISK_OAUTH_TOKEN

export async function DELETE(request: NextRequest) {
  if (!YANDEX_DISK_TOKEN) {
    return NextResponse.json(
      { error: 'Яндекс.Диск не настроен (YANDEX_DISK_OAUTH_TOKEN)' },
      { status: 503 }
    )
  }

  try {
    const body = await request.json()
    const resourcePath = body.path ?? body.url

    if (!resourcePath || typeof resourcePath !== 'string') {
      return NextResponse.json({ error: 'Путь не указан' }, { status: 400 })
    }

    await deleteResource(YANDEX_DISK_TOKEN, resourcePath, false)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete error:', error)
    const message = error instanceof Error ? error.message : 'Ошибка удаления файла'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
