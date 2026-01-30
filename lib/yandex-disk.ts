/**
 * Клиент REST API Яндекс.Диска.
 * Документация: https://yandex.com/dev/disk-api/doc/en/
 */

const API_BASE = 'https://cloud-api.yandex.net/v1/disk'

function getAuthHeader(token: string): HeadersInit {
  return { Authorization: `OAuth ${token}` }
}

/** Запрос URL для загрузки файла (шаг 1). */
export async function getUploadUrl(
  token: string,
  path: string,
  overwrite = true
): Promise<{ href: string; method: string }> {
  const url = `${API_BASE}/resources/upload?path=${encodeURIComponent(path)}&overwrite=${overwrite}`
  const res = await fetch(url, { headers: getAuthHeader(token) })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.message ?? err.error ?? `Ошибка получения URL загрузки: ${res.status}`)
  }
  const data = await res.json()
  return { href: data.href, method: data.method ?? 'PUT' }
}

/** Загрузка файла по полученному URL (шаг 2). OAuth не нужен. */
export async function uploadToUrl(href: string, file: File): Promise<void> {
  const res = await fetch(href, {
    method: 'PUT',
    body: file,
    headers: {
      'Content-Type': file.type || 'application/octet-stream',
    },
  })
  if (res.status === 201 || res.status === 200) return
  const text = await res.text()
  throw new Error(text || `Ошибка загрузки: ${res.status}`)
}

/** Метаданные ресурса и списка файлов в папке. */
export interface YandexResource {
  name: string
  path: string
  type: 'file' | 'dir'
  size?: number
  modified?: string
  created?: string
}

export interface YandexResourceList {
  items: YandexResource[]
  limit: number
  offset: number
  total?: number
}

/** Список файлов в папке (только файлы, без вложенных папок). */
export async function listFiles(
  token: string,
  folderPath: string,
  limit = 1000
): Promise<YandexResource[]> {
  // Не передаём fields — иначе API не возвращает _embedded.items (содержимое папки).
  const url = `${API_BASE}/resources?path=${encodeURIComponent(folderPath)}&limit=${limit}`
  const res = await fetch(url, { headers: getAuthHeader(token) })
  if (!res.ok) {
    if (res.status === 404) {
      return []
    }
    const err = await res.json().catch(() => ({}))
    throw new Error(err.message ?? err.error ?? `Ошибка списка файлов: ${res.status}`)
  }
  const data = await res.json()
  const items: YandexResource[] = data._embedded?.items ?? []
  return items.filter((r: YandexResource) => r.type === 'file')
}

/** Удаление файла или папки (по умолчанию в Корзину). */
export async function deleteResource(
  token: string,
  path: string,
  permanently = false
): Promise<void> {
  const url = `${API_BASE}/resources?path=${encodeURIComponent(path)}&permanently=${permanently}`
  const res = await fetch(url, {
    method: 'DELETE',
    headers: getAuthHeader(token),
  })
  if (res.status !== 204 && res.status !== 202) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.message ?? err.error ?? `Ошибка удаления: ${res.status}`)
  }
}

/** Получить ссылку для скачивания файла. */
export async function getDownloadLink(token: string, path: string): Promise<string> {
  const url = `${API_BASE}/resources/download?path=${encodeURIComponent(path)}`
  const res = await fetch(url, { headers: getAuthHeader(token) })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.message ?? err.error ?? `Ошибка получения ссылки: ${res.status}`)
  }
  const data = await res.json()
  return data.href
}
