<div align="center">

**English** • [Русский](./README.ru.md)

</div>

# KOVA Coffee — Telegram Mini App (TMA)

[![Telegram Bot](https://img.shields.io/badge/Telegram_Bot-2CA5E0?style=for-the-badge&logo=supabase&logoColor=%23ffffff)](https://t.me/kova_coffee_bot/KOVA_Coffee)
[![Live Demo](https://img.shields.io/badge/Live_Demo-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://coffee-order-tma.vercel.app/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com)

A commercial-grade Telegram Mini App prototype for a specialty coffee shop chain: pre-ordering drinks with custom modifiers to a scheduled pickup time, QR-code loyalty card, and automated Telegram bot receipts.

## Key Features

- **Native Telegram Integration (`@twa-dev/sdk`):**
  - Automatic user greeting and profile registration via `initDataUnsafe`;
  - Dynamic UI theming synced with the messenger's light/dark palette (`themeParams`);
  - Native bottom `MainButton` for checkout and `HapticFeedback` on cart and menu interactions.
- **Drink Customizer & Real-Time Pricing:** Interactive bottom-sheet modal for selecting cup size (`S / M / L`), milk type, and syrups with instant price recalculation.
- **Loyalty Program & QR Card:** Personal digital bonus card encoding `telegram_id` into a scannable QR code (`qrcode.react`), 5% cashback accrual, and up to 50% points redemption at checkout.
- **Scheduled Pickup & Cart Management:** Time-slot selection (`10 / 15 / 20 / 30 min`) and composite cart keys (`cartKey`) allowing identical drinks with different modifiers to coexist independently.
- **Automated Bot Receipts:** Serverless order notifications sent directly to the user's Telegram chat via **Supabase Edge Functions** triggered by a **Database Webhook**.

## Getting Started

1. **Clone the repository:**

   ```bash
   git clone https://github.com/tut-e/coffee-order-tma
   cd coffee-order-tma
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Configure environment variables:** Create a `.env` file in the root directory (based on `.env.example`) and add your Supabase project credentials:

   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Start the development server:**

   ```bash
   npm run dev
   ```

## Project Architecture

The application is built with React, TypeScript, and Vite using a serverless architecture powered by Supabase, keeping client state isolated from database mutations and Telegram SDK fallbacks.

### Directory Structure

```text
src/
├── components/
│   ├── CartDrawer.tsx      # Slide-up cart, pickup time slots, and bonus redemption
│   ├── Header.tsx          # Brand logo, Telegram user greeting, and loyalty balance pill
│   ├── LoyaltyCard.tsx     # Digital KOVA Club card with scannable QR code
│   ├── MenuCard.tsx        # Product card with lazy image loading and emoji fallback
│   └── ModifierModal.tsx   # Bottom-sheet drink customizer (size, milk, syrup)
├── hooks/
│   └── useTelegram.ts      # Safe wrapper for @twa-dev/sdk, haptics, and browser fallback
├── lib/
│   └── supabase.ts         # Supabase client initialization
├── store/
│   └── cartStore.ts        # Zustand store for cart state, composite keys, and pricing
├── types/
│   └── index.ts            # TypeScript interfaces (MenuItem, UserProfile)
├── App.tsx                 # Main layout, category filtering, MainButton & checkout logic
└── index.css               # Tailwind CSS v4 theme variables bound to Telegram CSS vars
```

### Key Architectural Decisions

- **Zero-Backend Receipt Pipeline:** Instead of maintaining a separate Node.js bot server, order insertions into PostgreSQL trigger a **Database Webhook** that invokes a Deno **Supabase Edge Function** (`send-receipt`) to format and deliver HTML receipts via the Telegram Bot API.
- **Composite Cart Keys (`cartKey`):** Cart items are indexed by `id-{size}-milk-{syrup}` in `cartStore.ts`, ensuring distinct customizations of the same base drink are tracked and incremented accurately.
- **Safe Browser Fallback:** `useTelegram.ts` and `App.tsx` gracefully handle missing `window.Telegram.WebApp` contexts, enabling full testing and desktop preview outside the Telegram client without runtime crashes.
- **Idempotent Profile Initialization:** User registration uses `maybeSingle()` combined with `upsert(..., { ignoreDuplicates: true })` to prevent `406` / `409` race conditions under React `StrictMode`.
