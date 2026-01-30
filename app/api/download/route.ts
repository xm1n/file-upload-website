import { type NextRequest, NextResponse } from 'next/server'
import { getDownloadLink } from '@/lib/yandex-disk'

const YANDEX_DISK_TOKEN = process.env.YANDEX_DISK_OAUTH_TOKEN

export async function GET(request: NextRequest) {
  if (!YANDEX_DISK_TOKEN) {
    return NextResponse.json(
      { error: 'Яндекс.Диск не настроен' },
      { status: 503 }
    )
  }

  const path = request.nextUrl.searchParams.get('path')
  if (!path) {
    return NextResponse.json({ error: 'Параметр path не указан' }, { status: 400 })
  }

  try {
    const href = await getDownloadLink(YANDEX_DISK_TOKEN, path)
    return NextResponse.redirect(href)
  } catch (error) {
    console.error('Download link error:', error)
    const message = error instanceof Error ? error.message : 'Ошибка получения ссылки'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
