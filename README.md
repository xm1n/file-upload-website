# File upload website

*Automatically synced with your [v0.app](https://v0.app) deployments*

[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?style=for-the-badge&logo=vercel)](https://vercel.com/xm1ns-projects/v0-file-upload-website)
[![Built with v0](https://img.shields.io/badge/Built%20with-v0.app-black?style=for-the-badge)](https://v0.app/chat/m258dM2A2lJ)

## Overview

This repository will stay in sync with your deployed chats on [v0.app](https://v0.app).
Any changes you make to your deployed app will be automatically pushed to this repository from [v0.app](https://v0.app).

## Deployment

Your project is live at:

**[https://vercel.com/xm1ns-projects/v0-file-upload-website](https://vercel.com/xm1ns-projects/v0-file-upload-website)**

## Build your app

Continue building your app on:

**[https://v0.app/chat/m258dM2A2lJ](https://v0.app/chat/m258dM2A2lJ)**

## Хранение файлов (Яндекс.Диск)

Файлы загружаются на [Яндекс.Диск](https://disk.yandex.ru). Ограничения по размеру файла сняты (лимиты зависят от вашего аккаунта Яндекс, обычно до 1 ГБ на файл).

### Настройка OAuth в Яндексе

1. **Создание приложения**  
   Перейдите на [oauth.yandex.ru](https://oauth.yandex.ru) → **Создать приложение** и выберите тип **«Для доступа к API или отладки»**.

2. **Поля приложения**
   - **Название** — любое (например, «FileVault»).
   - **Контактная почта** — ваш email (обязательно).
   - **Redirect URI** — для приложений «Для доступа к API» менять нельзя, используется только:
     - **`https://oauth.yandex.ru/verification_code`**  
     Ничего дополнительно вводить не нужно, этот адрес уже зашит для такого типа приложения.

3. **Права доступа (Data access)**  
   Включите доступ к Яндекс.Диску:
   - **«Доступ к информации о Диске»** (`cloud_api:disk.read`) — для списка файлов и скачивания.
   - **«Запись на Диск»** (`cloud_api:disk.write`) — для загрузки и удаления файлов.

4. **Создание приложения**  
   Нажмите **«Создать приложение»**. На странице приложения скопируйте **Client ID** (идентификатор приложения).

5. **Получение OAuth-токена (отладочный токен)**  
   Откройте в браузере (подставьте свой `Client ID`):
   ```
   https://oauth.yandex.ru/authorize?response_type=token&client_id=ВАШ_CLIENT_ID
   ```
   Войдите в аккаунт Яндекс, нажмите **«Разрешить»**. Вас перенаправит на страницу с адресом вида:
   ```
   https://oauth.yandex.ru/verification_code#access_token=...&expires_in=...
   ```
   Скопируйте значение **`access_token`** из строки браузера (фрагмент после `#access_token=` и до `&`). Это и есть `YANDEX_DISK_OAUTH_TOKEN`.  
   Токен имеет срок жизни; когда истечёт — повторите шаг 5 и обновите переменную окружения.

### Переменные окружения

В корне проекта создайте `.env.local` и укажите:

- **YANDEX_DISK_OAUTH_TOKEN** — OAuth-токен (значение `access_token` из шага 5).
- **YANDEX_DISK_FOLDER** (необязательно) — папка на Диске для загрузок, по умолчанию `/FileVault`.
- **AUTH_PASSWORD** (необязательно) — пароль для доступа к сайту. Если не указан, авторизация отключена и сайт доступен всем.

## Авторизация

Для защиты сайта паролем укажите переменную `AUTH_PASSWORD` в `.env.local`:

```env
AUTH_PASSWORD=ваш_секретный_пароль
```

При заходе на сайт пользователь увидит страницу логина. После ввода пароля создаётся cookie-сессия на 7 дней. Кнопка выхода в header удаляет сессию.

Если `AUTH_PASSWORD` не задан, авторизация отключена и сайт доступен без пароля.

## How It Works

1. Create and modify your project using [v0.app](https://v0.app)
2. Deploy your chats from the v0 interface
3. Changes are automatically pushed to this repository
4. Vercel deploys the latest version from this repository