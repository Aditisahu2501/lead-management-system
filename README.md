# Lead Management System

A full-stack app to manage sales leads: authentication, a live dashboard, lead CRUD, search, filters, sorting and pagination.

**Stack:** Next.js 14 (App Router, REST route handlers) · React + TypeScript · Supabase (PostgreSQL + Auth) · Tailwind CSS · Git/GitHub · Vercel

- GitHub repository: `<https://github.com/Aditisahu2501/lead-management-system>`
- Live application: `<https://lead-management-system-blush-kappa.vercel.app>`

## Features
- Register, log in, log out; `/dashboard` and `/leads` are protected by middleware
- Dashboard: total, new, follow-up, converted and lost counts from real database records
- Add, view, edit, delete leads (name, email, contact, company, source, status, follow-up date, remarks, created date)
- Search by name / email / contact number, filter by status, sort by created date, 10-per-page pagination
- Row Level Security: each user only sees their own leads

## Setup

1. **Install**
   ```bash
   git clone <repo-url> && cd lead-management-system
   npm install
   ```
2. **Create a Supabase project** at supabase.com.
3. **Create the schema:** Supabase Dashboard -> SQL Editor -> paste `supabase/schema.sql` -> Run.
4. **Auth settings (for easy testing):** Authentication -> Providers -> Email -> turn off "Confirm email". Leave it on in production.
5. **Environment variables:** copy `.env.example` to `.env.local` and fill in the values from Project Settings -> API.
   ```bash
   cp .env.example .env.local
   ```
6. **Run**
   ```bash
   npm run dev      # http://localhost:3000
   npm run build    # production build
   ```

## Deploy to Vercel
1. Push the repo to GitHub.
2. Vercel -> Add New Project -> import the repo (framework: Next.js is detected).
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` under Environment Variables.
4. Deploy. Then in Supabase -> Authentication -> URL Configuration, set Site URL to your Vercel URL.

## REST API
All endpoints require a signed-in session (401 otherwise).

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/leads?q=&status=&sort=asc\|desc&page=1` | List with search, filter, sort, pagination |
| POST | `/api/leads` | Create a lead |
| GET | `/api/leads/:id` | Get one lead |
| PUT | `/api/leads/:id` | Update a lead |
| DELETE | `/api/leads/:id` | Delete a lead |
| GET | `/api/stats` | Dashboard counts |

## SSR and CSR implementation

**Server-side rendering (SSR)** - used where data must be fresh and SEO/first paint matter:
- `/dashboard`: a Server Component that queries Supabase on every request (`dynamic = "force-dynamic"`), so the counts are always current and arrive as ready HTML.
- `/leads`: a Server Component that reads `searchParams` (`q`, `status`, `sort`, `page`), runs the filtered, paginated query on the server and renders the table. Filters and pagination live in the URL, so results are shareable and work with the back button.
- `/leads/[id]/edit` fetches the lead on the server; `app/(app)/layout.tsx` and `middleware.ts` verify the session on the server before anything renders.

**Client-side rendering (CSR)** - used where the user interacts:
- `AuthForm` (login/register), `LeadForm` (add/edit), `LeadFilters` (debounced search and dropdowns), `DeleteButton` and `LogoutButton` are Client Components (`"use client"`). They handle input and call the Supabase browser client or the REST API with `fetch`, then `router.refresh()` so the server components re-render with new data.

## Project structure
```
middleware.ts                route protection + session refresh
supabase/schema.sql          database schema + RLS policies
src/app/api/                 REST route handlers
src/app/(app)/               protected pages (SSR)
src/components/              client + shared components
src/lib/                     Supabase clients, queries, validation, types
```
