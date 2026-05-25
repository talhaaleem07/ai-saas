# AI SaaS

A Next.js 16 AI SaaS starter app with authentication, Stripe billing, Prisma/PostgreSQL, and Google Gemini/OpenAI generation features.

## Key features

- Landing page with user onboarding flows
- Email writer, blog generator, code explainer, text summarizer AI tools
- Auth via `next-auth` with Prisma adapter
- User dashboard with history, settings, and usage monitoring
- Stripe subscription and webhook support
- Cloudinary avatar uploads and remote image handling
- Tailwind CSS + shadcn UI component architecture

## Tech stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4
- Prisma + PostgreSQL
- `next-auth`
- Stripe
- Google Gemini + OpenAI

## Local setup

1. Install dependencies

```bash
npm install
```

2. Create a `.env` file from your environment template

```bash
copy .env.example .env
```

3. Update `.env` with your credentials

4. Generate Prisma client

```bash
npx prisma generate
```

5. Run the dev server

```bash
npm run dev
```

Open http://localhost:3000

## Environment variables

The app expects common values such as:

- `DATABASE_URL`
- `NEXTAUTH_SECRET`
- `GOOGLE_API_KEY` / Gemini credentials
- `OPENAI_API_KEY`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `CLOUDINARY_URL`

Adjust these to your own service keys.

## Scripts

- `npm run dev` — start development server
- `npm run build` — generate Prisma client and build Next.js app
- `npm run start` — start production server
- `npm run lint` — run ESLint

## Project structure

- `app/` — page routes and API route handlers
- `components/` — reusable UI and dashboard components
- `lib/` — shared utilities, auth, prompts, Stripe helpers
- `prisma/` — schema and migrations
- `public/` — static assets

## Notes

- This project is configured for Next.js 16 with the App Router and server components.
- It uses Prisma `7.x` and `@prisma/client` with PostgreSQL.
- Remote images are allowed from `res.cloudinary.com` and `lh3.googleusercontent.com`.

---

> If you want, I can also add a more detailed setup guide for database migrations, Stripe testing, or AI credential configuration.
