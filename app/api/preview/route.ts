import { type NextRequest, NextResponse } from 'next/server'
import { getDownloadLink } from '@/lib/yandex-disk'

const YANDEX_DISK_TOKEN = process.env.YANDEX_DISK_OAUTH_TOKEN

/** Прокси превью картинок: загружаем с Яндекса и отдаём с нашего домена (без редиректа и CORS). */
export async function GET(request: NextRequest) {
  if (!YANDEX_DISK_TOKEN) {
    return NextResponse.json({ error: 'Яндекс.Диск не настроен' }, { status: 503 })
  }

  const path = request.nextUrl.searchParams.get('path')
  if (!path) {
    return NextResponse.json({ error: 'Параметр path не указан' }, { status: 400 })
  }

  try {
    const href = await getDownloadLink(YANDEX_DISK_TOKEN, path)
    const res = await fetch(href, { cache: 'no-store' })

    if (!res.ok) {
      return NextResponse.json({ error: 'Не удалось загрузить превью' }, { status: 502 })
    }

    const contentType = res.headers.get('content-type') ?? 'image/jpeg'
    const body = res.body

    if (!body) {
      return NextResponse.json({ error: 'Пустой ответ' }, { status: 502 })
    }

    return new NextResponse(body, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'private, max-age=300',
      },
    })
  } catch (error) {
    console.error('Preview error:', error)
    const message = error instanceof Error ? error.message : 'Ошибка превью'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
