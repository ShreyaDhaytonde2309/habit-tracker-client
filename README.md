# Habit Tracker Client

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Vitest](https://img.shields.io/badge/tests-87%20passing-6E9F18?logo=vitest&logoColor=white)

Web app for building daily habits. Add habits, mark them done each day, keep streaks alive with rest days, watch weekly goals, and look back at the last four weeks. It supports dark mode and remembers how you like your list sorted and filtered.

The API it talks to lives in [habit-tracker-server](https://github.com/ShreyaDhaytonde2309/habit-tracker-server).

## Contents

- [Overview](#overview)
- [Features](#features)
- [Screens](#screens)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [Testing](#testing)
- [How it works](#how-it-works)
- [Project structure](#project-structure)
- [Known limitations](#known-limitations)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)

## Overview

Each habit has a name, category, weekly target and optional notes. Pressing **Mark done** records today. The server turns those records into streaks and progress, and this client presents them: a daily checklist on the home page, an overview of how things are going on the stats page and a calendar-style strip for the last 28 days on the history page.

## Features

**Daily checklist**
- Add a habit with a name, category (General, Health, Work, Personal or Learning), times per week (1 to 7) and notes
- **Mark done**, or **Freeze** a day so it neither adds to nor breaks your streak
- **Complete all for today** with a count of how many are left
- Weekly progress bar on every habit and a **Due today** badge when a weekly target needs every remaining day
- A streak counter, with the longest streak shown beside it, and milestone badges at 7, 30 and 100 days
- Edit a habit in place, duplicate it, archive it or delete it (after a confirmation)
- Pin favourite habits so they stay at the top, and set a priority of Low, Medium or High

**Finding things**
- Search by name
- Sort by name, streak, category, priority or weekly target, with pinned habits always first
- Filter by category and priority, and optionally show archived habits
- Your search, sort and filters are remembered between visits

**Insights**
- A stats page with totals, active and best streaks, weekly completion rate and breakdowns by category and priority
- A history page with a 28-day strip for each habit, showing done, frozen and missed days

**Your data**
- Export every habit as **JSON** or **CSV**
- **Import CSV**: a file with a `name` column is enough, and it can also include `category`, `target_per_week`, `notes` and `priority`

**Comfort**
- Light and dark themes, following the system setting until you choose one, with no flash on load
- Sign-in screen and logout

## Screens

| Route | Description |
|---|---|
| `/` | Today's habits, search, sort, filters, import and export |
| `/stats` | Overall statistics |
| `/history` | Last 28 days for each habit |
| `/archive` | Archived habits, which can be restored, duplicated or deleted |
| `/login` | Sign in |

## Tech stack

| Area | Technology |
|---|---|
| Framework | Next.js 16 (App Router), React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| Tests | Vitest, Testing Library, jsdom |
| Linting | ESLint with the Next.js core-web-vitals and TypeScript rules |

## Getting started

### Prerequisites

- Node.js 20.9 or newer
- The [habit-tracker-server](https://github.com/ShreyaDhaytonde2309/habit-tracker-server) running locally. Use a version that includes priority, pinning and the longest streak

### Install and run

```bash
git clone https://github.com/ShreyaDhaytonde2309/habit-tracker-client.git
cd habit-tracker-client
npm install
cp .env.example .env.local
npm run dev
```

Before signing in, set `LOGIN_NAME` and `LOGIN_PASSWORD` in `.env.local` to values of your choice. Then open [http://localhost:3000](http://localhost:3000). You will be sent to the sign-in screen first.

### Sign in

The sign-in is a simple gate for a personal app. The name and password come from the `LOGIN_NAME` and `LOGIN_PASSWORD` environment variables and are checked on the server, so they are not stored in the code or sent to the browser. If either variable is missing, every sign-in is refused. See [Known limitations](#known-limitations).

### Production build

```bash
npm run build
npm start
```

## Configuration

| Variable | Required | Default | Description |
|---|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | no | `http://localhost:8000` | Base URL of the habit API |
| `LOGIN_NAME` | yes | | Name accepted on the sign-in screen |
| `LOGIN_PASSWORD` | yes | | Password accepted on the sign-in screen |

Set them in `.env.local` for local use, and in your hosting platform's environment settings when you deploy. `NEXT_PUBLIC_` values are baked in at build time, so set those before `npm run build`. `LOGIN_NAME` and `LOGIN_PASSWORD` are read by the server while it runs; never give them a `NEXT_PUBLIC_` prefix, because that would publish them in the browser code. The server must allow this app's origin in its `CORS_ORIGINS`.

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm test` | Run the unit and component tests once |

## Testing

```bash
npm test
```

87 tests in 15 files run in a simulated browser (jsdom) and never call the API.

| Area | Covered |
|---|---|
| `app/lib` | API client requests, filtering and sorting, history, CSV export, view preference storage, colour helpers |
| `app/components` | Habit card (editing, freeze, duplicate, delete, progress and badges), form, list, stat card, stats summary, history strip |
| `app/login`, `app/api/login` and `middleware.ts` | The sign-in form, the server-side credential check and redirects for signed-out visitors |

## How it works

**API layer.** `app/lib/api.ts` has one small function per endpoint. They share a single request helper that adds the base URL, sends JSON and turns a failed response into an error.

**State.** Pages keep their own state. After each action the updated habit returned by the server replaces the one on screen, so the list updates without reloading everything. If archiving, pinning or changing the priority fails, an error is shown and the list is reloaded.

**View preferences.** Search, sort, category and priority filters and the archived toggle are saved in the browser's local storage under `habit-tracker:view-prefs` and restored on the next visit.

**Themes.** A small script in the root layout applies the saved theme before the page paints, so there is no flash. The toggle stores the choice in local storage under `theme`.

**Sign-in.** The login page posts the name and password to `/api/login`. That route compares them with the environment variables and, if they match, sets a `habit_auth` cookie for seven days. `middleware.ts` redirects every page except the login page to it when the cookie is missing, and the logout button clears the cookie.

**Import and export.** Export builds the file in the browser from the habits currently loaded. Import reads the CSV by column name, skips rows without a name, falls back to the General category and a target of 7 for invalid values, and creates each habit through the API.

## Project structure

```
app/
├── page.tsx                  Home: habit list, search, sort, filters, import and export
├── stats/page.tsx            Statistics
├── history/page.tsx          28-day history
├── archive/page.tsx          Archived habits
├── login/page.tsx            Sign-in
├── api/login/route.ts        Checks the name and password on the server
├── layout.tsx                Root layout, fonts, theme script
├── globals.css               Tailwind import and base styles
├── components/
│   ├── HabitCard.tsx         One habit with all its actions
│   ├── HabitForm.tsx         Add habit form
│   ├── HabitList.tsx         List of cards and empty states
│   ├── HistoryStrip.tsx      28-day strip
│   ├── StatsSummary.tsx      Stat cards and breakdowns
│   ├── StatCard.tsx
│   ├── ThemeToggle.tsx
│   └── LogoutButton.tsx
├── lib/
│   ├── api.ts                Calls to the habit API
│   ├── filterSort.ts         Name filter and sorting
│   ├── history.ts            Day status for the history strip
│   ├── export.ts             CSV and JSON export
│   ├── import.ts             CSV import
│   ├── viewPrefs.ts          Saved view preferences
│   ├── categoryColors.ts
│   └── priorityColors.ts
└── types/
    └── HabitTypes.ts         Habit and statistics types, categories, priorities
middleware.ts                 Redirects signed-out visitors to /login
test/mock-data.ts             Shared test data
```

Tests sit next to the code in `__tests__` folders.

## Known limitations

- **The sign-in is not secure.** The password is checked on the server, but the "signed in" state is a plain cookie that anyone can create by hand, and there is no limit on sign-in attempts. It only hides the pages from casual visitors. Do not rely on it to protect private data.
- **`npm run lint` reports four `react-hooks/set-state-in-effect` errors** in the home, archive and theme toggle code. They do not affect the build or the tests.

## Troubleshooting

| Problem | Fix |
|---|---|
| "Could not load habits. Is the API running?" | Start the server, and check `NEXT_PUBLIC_API_BASE_URL` points to it |
| The browser reports a CORS error | Add this app's origin to the server's `CORS_ORIGINS` |
| "Sign-in is not configured." | Set both `LOGIN_NAME` and `LOGIN_PASSWORD`, then restart the server |
| Redirected to the sign-in screen again and again | The `habit_auth` cookie is blocked or expired. Allow cookies for the site and sign in again |
| The stats page shows an error, or pins and priorities reset after a refresh | The server is older than the priority and pinning update. Update habit-tracker-server so it returns `priority`, `pinned`, `longest_streak`, `by_priority` and `pinned_count` |
| Changing the API URL has no effect | Restart `npm run dev`, or rebuild for production |
| Import reports 0 habits imported | The CSV needs a header row with a `name` column and at least one row with a name. Rows without a name are skipped |
| `npm run build` fails to fetch fonts | The build downloads the Geist fonts from Google Fonts and needs internet access |

## Contributing

Work happens on short-lived branches named `feature/<area>`, `fix/<topic>` or `docs/<topic>` and lands on `main` through pull requests. Run `npm test` and `npm run build` before opening one, and add a test next to the behaviour you change.
