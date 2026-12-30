# ENIGMA — Railway Deployment Guide

ENIGMA is configured for single-service full-stack deployment on **Railway** (do not deploy on Vercel).

## 1. Prerequisites
- A Railway account and a Git repository containing this project.
- Optional: A Supabase project initialized with `supabase/schema.sql`.
- Optional: Razorpay live/test credentials for web billing.

## 2. Create Service on Railway
1. Connect your repository in Railway (**New Project → Deploy from GitHub Repo**).
2. Railway automatically reads `railway.json`:
   - **Build command**: `npm ci && npm run build`
   - **Start command**: `npm start` (`node server.ts`)
   - **Health check**: `GET /api/health`

## 3. Environment Variables
Set the following variables inside **Railway → Service → Variables**:

| Variable | Required | Purpose |
| --- | --- | --- |
| `NODE_ENV` | Yes | Set to `production` |
| `PORT` | Auto | Injected automatically by Railway (defaults to `3000`) |
| `APP_URL` | Yes | Public Railway domain, e.g. `https://enigma.up.railway.app` |
| `ADMIN_PASSCODE` | Recommended | Protects the Admin Dashboard API and panel |
| `GEMINI_API_KEY` | Optional | Enables server-side Gemini presentation script drafting |
| `VITE_SUPABASE_URL` | Optional | Supabase project URL for client auth/sync |
| `VITE_SUPABASE_ANON_KEY` | Optional | Supabase public anon key (RLS enforced) |
| `SUPABASE_URL` | Optional | Server-side Supabase URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional | Server-side Supabase service role key (keep private) |
| `RAZORPAY_KEY_ID` | Optional | Razorpay key ID for web subscription checkout |
| `RAZORPAY_KEY_SECRET` | Optional | Razorpay secret for server-side order creation/verification |
| `RAZORPAY_WEBHOOK_SECRET` | Optional | Validates Razorpay webhook signatures |
| `GOOGLE_PLAY_PACKAGE_NAME` | Optional | Android package ID for React Native Play Billing verification |

## 4. Database Setup (Supabase)
1. Open your Supabase project's **SQL Editor**.
2. Execute the full contents of `supabase/schema.sql`.
3. Confirm Row Level Security (RLS) is enabled across all 10 tables.

## 5. Verification
After deployment, verify:
- `GET https://<your-domain>/api/health` returns `{ "status": "ok" }`.
- Opening the root URL serves the built ENIGMA application from `dist/`.
