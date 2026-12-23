<div align="center">

[English](./README.md) • **Русский**

</div>

# KOVA Coffee — Telegram Mini App (TMA)

[![Telegram Bot](https://img.shields.io/badge/Telegram_Bot-2CA5E0?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/kova_coffee_bot/KOVA_Coffee)
[![Live Demo](https://img.shields.io/badge/Live_Demo-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://coffee-order-tma.vercel.app/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/-Tailwind%20CSS-38B2AC?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com)

Коммерческий прототип Telegram Mini App для сети кофеен: предзаказ напитков с выбором модификаторов к определённому времени, виртуальная бонусная карта с QR-кодом и автоматическая отправка чеков в чат с ботом.

## Ключевые возможности

- **Нативная интеграция с Telegram (`@twa-dev/sdk`):**
  - Автоматическое определение имени и регистрация профиля пользователя через `initDataUnsafe`;
  - Динамическая адаптация цветов интерфейса под светлую или тёмную тему мессенджера (`themeParams`);
  - Использование системной нижней кнопки `MainButton` для оформления и виброотклика `HapticFeedback` при действиях в интерфейсе.
- **Конструктор напитков с пересчётом цены:** выезжающая шторка (_Bottom Sheet_) для выбора объёма стакана (`S / M / L`), типа молока и сиропа с мгновенным обновлением стоимости.
- **Программа лояльности и QR-карта:** персональная карта KOVA Club с генерацией QR-кода по `telegram_id` (`qrcode.react`), начислением кэшбэка 5% и возможностью списать до 50% стоимости заказа баллами.
- **Предзаказ ко времени и умная корзина:** выбор слота готовности (`10 / 15 / 20 / 30 мин`) и составные ключи позиций (`cartKey`), позволяющие хранить в корзине одинаковые напитки с разными модификаторами раздельно.
- **Автоматические чеки в Telegram:** бессерверная отправка детализированного чека в личные сообщения от имени бота через **Supabase Edge Functions** и **Database Webhook**.

## Быстрый старт

1. **Клонируйте репозиторий:**

   ```bash
   git clone https://github.com/tut-e/coffee-order-tma
   cd coffee-order-tma
   ```

2. **Установите зависимости:**

   ```bash
   npm install
   ```

3. **Настройте переменные окружения:** Создайте файл `.env` в корне проекта (по примеру `.env.example`) и добавьте ключи вашего проекта Supabase:

   ```env
   VITE_SUPABASE_URL=ваш_supabase_project_url
   VITE_SUPABASE_ANON_KEY=ваш_supabase_anon_key
   ```

4. **Запустите сервер разработки:**

   ```bash
   npm run dev
   ```

## Архитектура проекта

Приложение построено на стеке React, TypeScript и Vite с использованием бессерверной архитектуры Supabase, что позволяет изолировать состояние клиента от логики БД и обеспечить стабильную работу как внутри Telegram, так и в обычном браузере.

### Структура директорий

```text
src/
├── components/
│   ├── CartDrawer.tsx      # Шторка корзины, выбор времени готовности и списание баллов
│   ├── Header.tsx          # Логотип бренда, приветствие пользователя и кнопка бонусов
│   ├── LoyaltyCard.tsx     # Экран виртуальной карты KOVA Club с QR-кодом
│   ├── MenuCard.tsx        # Карточка товара с ленивой загрузкой фото и фолбэком
│   └── ModifierModal.tsx   # Модальное окно выбора объёма, молока и сиропа
├── hooks/
│   └── useTelegram.ts      # Безопасная обёртка над @twa-dev/sdk, HapticFeedback и фолбэк
├── lib/
│   └── supabase.ts         # Инициализация клиента Supabase
├── store/
│   └── cartStore.ts        # Zustand-стор корзины, составных ключей и расчёта цен
├── types/
│   └── index.ts            # TypeScript-интерфейсы (MenuItem, UserProfile)
├── App.tsx                 # Главный экран, фильтрация категорий, MainButton и чекаут
└── index.css               # Переменные Tailwind CSS v4, привязанные к теме Telegram
```

### Ключевые архитектурные решения

- **Отправка чеков без отдельного бэкенда:** вместо поднятия собственного Node.js-сервера вставка новой записи в таблицу `orders` запускает **Database Webhook**, который вызывает **Supabase Edge Function** (`send-receipt`) на Deno и отправляет HTML-чек через Telegram Bot API.
- **Составные ключи корзины (`cartKey`):** позиции в `cartStore.ts` индексируются по шаблону `id-{size}-milk-{syrup}`, благодаря чему разные вариации одного напитка корректно группируются и изменяются по количеству.
- **Безопасный фолбэк для браузера:** `useTelegram.ts` и `App.tsx` корректно обрабатывают отсутствие окружения `window.Telegram.WebApp`, позволяя полноценно тестировать приложение и открывать его на ПК вне мессенджера.
- **Идемпотентная регистрация профиля:** инициализация пользователя использует `maybeSingle()` в связке с `upsert(..., { ignoreDuplicates: true })`, что исключает ошибки `406` и `409` при двойном рендере в React `StrictMode`.
