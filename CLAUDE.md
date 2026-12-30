# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run lint       # Run ESLint
npm run typecheck  # Type check without emitting
npm test           # Run the Vitest suite once (npx vitest for watch mode)
npx prisma migrate dev --name <change>   # Create + apply a migration from schema.prisma edits
npx prisma migrate deploy                # Apply pending migrations (prod / CI; never generates)
npx prisma migrate status                # Show applied vs pending migrations
npx prisma db seed       # Seed the database (via tsx prisma/seed.ts)
npx prisma studio        # Open Prisma Studio GUI
```

Tests are Vitest files named `*.test.ts`, next to the code they cover. They must
never reach a real database: mock the `db/` helpers. `vitest.config.mts` points
`DATABASE_URL` at an unreachable address as a safety net.

Every pull request runs type check, lint and tests (`.github/workflows/checks.yml`).
Pushes to `main` build and deploy (`build.yml`).

Never use `prisma db push`: the schema is migration-managed (`prisma/migrations/`).
Triggers and functions live in migrations too; Prisma does not diff them, so a
change to one is a new migration with `CREATE OR REPLACE`, never an edit to an
applied migration file.

Production migrations are run by hand, not by CI: run `npx prisma migrate deploy`
against the production `DATABASE_URL` before merging code that depends on a new
migration, or the deployed app queries columns that don't exist yet.

## Architecture Overview

**MyDrinks** is a Next.js 15 App Router application for cocktail recipes and events, with JWT-based auth, Prisma/PostgreSQL, and an LLM pipeline for AI-generated recipes.

### Path Aliases

`@/*` maps to the project root. Example: `@/src/components`, `@/lib/auth`, `@/db/db`.

### Data Flow

- **Server components** fetch data directly via Prisma (no separate API layer). Query helpers live in `db/` (e.g., `getDrink.ts`, `getEvent.ts`). Some use `React.cache()` for per-request memoization.
- **Server actions** in `src/actions/` handle mutations (sign in, sign up, sign out). They use Zod schemas from `lib/validation/` for input validation before touching the DB.
- **Middleware** (`src/middleware.ts`) guards `/api/*` routes with an `x-api-key` header check against `API_SECRET_KEY` env var.

### Authentication

JWT stored in an HTTP-only cookie (`auth_token`). The full flow:
1. `src/actions/signIn.ts` validates credentials, creates a JWT via `lib/auth/jwt.ts` (HS256, 7-day expiry), and sets the cookie.
2. `lib/auth/getUserDto.ts` wraps JWT verification in `React.cache()` for per-request access to the current user.
3. `lib/auth/password.ts` uses bcrypt (12 rounds) with a dummy hash pattern to prevent timing attacks.
4. Emails are normalized (trim + lowercase) via `lib/auth/email.ts` before storage and lookup.

### Component Architecture

Follows Atomic Design (`src/components/`):
- **atoms** — smallest UI elements (Cta, Chip, TextField, Spinner, etc.)
- **molecules** — composed atoms (DrinkCard, EventCard, FilterChipBar, etc.)
- **organisms** — full page sections (Header, DrinksGrid, SignInForm, EventDrinksSection, etc.)

Each component lives in its own directory with a `.tsx` file and a `.scss` file.

### Forms & Validation

The `useForm` hook (`src/hooks/useForm.ts`) is a generic Zod-based form handler. It tracks touched fields, validates on blur/change, and calls server actions via `useTransition`. Zod schemas are defined in `lib/validation/`.

### Styling

SCSS with a global design system in `src/styles/`:
- `_variables.scss` — CSS custom properties (colors, spacing). Dark theme; primary accent is amber-gold `#C19552`.
- `_breakpoints.scss` — responsive mixins (`respond-to`, `from-tablet`, etc.). Breakpoints: tablet 480px, tablet-landscape 768px, desktop 1024px.
- `_typography.scss` — shared typographic classes.

SVGs are imported as React components via `@svgr/webpack` (configured in `next.config.ts`). Use `import Icon from './icon.svg?url'` to get a URL instead.

### Key Environment Variables

```
DATABASE_URL       # PostgreSQL connection string
AUTH_SECRET        # JWT signing secret
API_SECRET_KEY     # API route middleware key
```

## Comments

Default to no comment — a stale comment is worse than none.

- Explain **why, not what**. If code needs a "what" comment, improve the naming instead.
- The best comments state a **constraint**: what breaks if this changes (e.g. "MUST match the DB trigger payload").
- Never narrate structure or the change just made; no ticket numbers or changelog notes (that lives in git).

## UX Constraints & Upcoming Features

> These rules define the intended product behavior and must be followed
> strictly when implementing any ordering or event-related UI.
> All of them are implemented.

### Ordering System

Ordering is strictly bound to the currently active Event. There is no
cart or basket — users place immediate "Quick Orders" only.

- **1 Order = 1 Drink Type** with a quantity selector (max 5).
- Multiple different drinks require separate, independent orders.

**Context-dependent Quick Order UI visibility:**

| Location | Behavior |
|---|---|
| PLP – "All Drinks" tab | ❌ Never show Quick Order UI (recipe discovery only) |
| PLP – "Events" tab | ✅ Show Quick Order UI only for drinks in the active event |
| PDP (Single Drink View) | ✅ Always show Quick Order UI (authenticated users only) |
| PDP – drink not in active event | Show a **disabled gray button** ("Unavailable Tonight") with explanatory micro-copy |
| PDP or event menu – sold-out drink | Show a **disabled gray button** ("Sold out tonight") with explanatory micro-copy |
| PDP – unauthenticated user | ❌ Do not show Quick Order UI — only authenticated users may place orders |

### Sold Out Tonight

- `EventDrink.isSoldOut` belongs to one event, so every drink starts on sale at
  the next one. Staff switch it per drink from "Menu" on the dashboard.
- A sold-out drink can't be ordered, virgin included. `orderDrink` enforces
  this; the disabled button is only a courtesy.
- It stays on the menu in full colour, with its recipe open.
- Orders already placed are never cancelled automatically. The panel shows how
  many glasses are "still waiting" (`PENDING` and `MIXING`), and the bartender
  decides.
- Guests see the change live. Changing `isSoldOut` in Prisma Studio does not
  broadcast it.

### /orders Page

**Active Orders (live tracking):**
- Show orders for the current active event only.
- Use a 3-step progress bar: `[Pending] → [Mixing] → [Ready!]`
- The `Ready!` state must be highlighted in Lime Green (`#B9FF66`).
- Users may **cancel only** when the order is in `Pending` state.
- Cancellation requires a confirmation step styled in Cherry Red (`#D20A2E`).

**Past Orders (digital receipt):**
- Grouped by past events (`Event.status` is `COMPLETED`), latest first. Each
  event is a collapsible strip with its photo, date and number of drinks.
- When the bar is closed the latest event starts open; when it is open they all
  start closed, so live orders stay in focus.
- Only served (`COMPLETED`) orders are listed. When an event is completed, a
  database trigger completes its `READY` orders and cancels the `PENDING` and
  `MIXING` ones.
- Drinks are compact and read-only: no real-time status bars, no "Re-order"
  button.
- The entire drink row is clickable and navigates to the drink's PDP.
- Rows keep the Virgin / Mocktail tags of active orders.
- Hidden when the guest has no past orders.

### Order Alerts

Alerts work only while the app is open; there are no push notifications.

**Guests:**
- A banner under the header, on every page except `/orders` and `/dashboard`,
  reports orders that became `READY` (Lime Green) or were cancelled by the
  bartender (Cherry Red). No alert for `MIXING`, or when guests cancel their own
  order.
- It stays until the guest dismisses it or the order leaves that status, and
  opens `/orders`.
- A virgin order is always named as virgin in the banner.
- `OrderAlertsProvider` (root layout) owns the guest's only live connection.
  Subscribe with `useMyOrdersFeed`; never open a second one.
- "Chime when ready" on `/orders` turns the guest's sounds off.

**Bartender:**
- Sound starts off on every page load, because browsers block it until a tap.
  Turning it on also keeps the screen awake.
- Keep the dashboard uncluttered: once the sound card is answered, only the
  sound and "Menu" buttons stay, at the end of the tab row (`actions` on `DashboardTabs`).
- A rush of orders rings once. New orders glow, and the Pending tab gets a gold
  dot while another tab is open.

### Events Tab

Events are grouped by `Event.status`, never by date:

| Section | Status | Order |
|---|---|---|
| Tonight | `ACTIVE` | one large card |
| Coming up | `UPCOMING` | soonest first |
| Past events | `COMPLETED` | latest first |

- At most one event is `ACTIVE`, enforced by the `Event_single_active_key` partial
  unique index. Prisma can't express it, so it is not in `schema.prisma`. To switch
  events, complete the current one before activating the next.
- "Tonight" always shows; the other sections are hidden when empty.
- `DRAFT` events are never shown to guests: not listed, and their direct link is a 404.
- Past events keep full-colour photos. Greyscale means a cancelled order, and
  past menus stay open for recipes.
- The event page is headed "Tonight's menu" only for the active event, "Menu" otherwise.

### Empty States (No Active Event)

When no event is active, the app functions as a recipe catalog only:
- On the "Events" tab, a slim "bar is closed" banner takes the active event's
  place under "Tonight" and points to the sections below it.
- On the `/orders` page, show the full bar-closed empty state, or the slim
  banner when the guest has past orders to show below it.
- Never show Quick Order UI in this state anywhere in the app.

### Favorites

- The heart is on the drink cards ("All Drinks", "Favorites") and the PDP. It
  only saves a drink, so it follows no ordering rule and shows whether or not
  the bar is open.
- The heart is hidden from signed-out guests: tapping it, signing in and having
  to tap again is confusing. The "Favorites" tab stays and leads to sign-in.
- Saved is a filled gold heart. Never red: Cherry Red means cancelling.
- The "Favorites" tab lists the guest's own saved drinks, latest first. Removing
  one there takes it off the list at once.

### Mocktails & Virgin Orders

A wrong "alcohol-free" serves alcohol to someone who asked for none, so every
rule here errs toward alcoholic.

- **Alcoholic** means `Ingredient.isAlcoholic`, independent of `IngredientType`
  (angostura is a `bitter`, triple sec a `syrup`; both are alcoholic). It
  defaults to `true`. Set it to `false` only by hand review, never by a
  heuristic. Code that creates ingredients sets it explicitly, and upserts keep
  `update: {}` so a reviewed flag is never overwritten.
- **Mocktail** is derived, never stored: a drink with at least one ingredient
  and none alcoholic. A few dashes of bitters make it a cocktail.
- **Virgin order** (`Order.isVirgin`): a cocktail with its alcoholic
  ingredients left out. Allowed only when `Drink.isVirginAllowed` (the recipe
  works without alcohol, whatever the menu) and the drink is not a mocktail.
  `orderDrink` enforces this; never trust the client. `virginNote` tells the
  bartender what to add instead, and guests see it too.
- Ice Aqua `#5ED3F3` only labels what is in the glass: the Mocktail badge and
  tag, the Virgin tag, "skip" flags and the bartender's virgin banner. Gold
  stays the action colour ("Order Now" for every kind of order), and borders
  keep meaning status or selection, so nothing gets an aqua border. Every
  marker carries text.
- A left-out ingredient line is struck through with a "skip" flag, everywhere.
  Alcoholic lines sort first so those lines sit together. Recipe instructions
  are never struck: names in the prose don't reliably match ingredient names.
- The "Make it virgin" toggle is hidden, not disabled, when unavailable. It
  covers the whole quantity and keeps its state after ordering: an accidental
  alcoholic drink is worse than an accidental virgin one.
- The "Mocktails" type filter means true mocktails only, not cocktails with a
  virgin version.
