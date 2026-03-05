# Mzansi EPK Platform

Electronic Press Kit platform built for South African musicians.
WhatsApp-native · ZAR-priced via PayFast · Africa-first streaming stats.

---

## Project Structure

```
mzansi-platform/
├── backend/          FastAPI + Python
├── frontend/         React 18 + Vite
└── supabase/
    └── schema.sql    Run this in Supabase first
```

---

## Stack

| Layer       | Tech                                          |
|-------------|-----------------------------------------------|
| Frontend    | React 18, Vite 7, Tailwind CSS 3, Framer Motion 11 |
| Backend     | Python 3.11+, FastAPI, Uvicorn               |
| Database    | Supabase (PostgreSQL + Storage)               |
| Auth        | JWT — python-jose + passlib bcrypt            |
| Payments    | PayFast (ZAR — R149/mo Pro, R349/mo Studio)   |

---

## Setup — Step by Step

### Step 1: Supabase

1. Go to https://supabase.com and create a new project
2. In your project, go to **SQL Editor**
3. Paste the entire contents of `supabase/schema.sql` and click **Run**
4. Go to **Storage** → click **New bucket** → name it `epk-assets` → set it to **Public**
5. Go to **Settings → API** and copy:
   - Project URL
   - `anon` / `public` key
   - `service_role` key (keep this secret)

---

### Step 2: Backend

```bash
cd backend

# Copy and fill in your environment file
cp .env.example .env
# Open .env and fill in all values (Supabase keys, JWT secret, PayFast credentials)

# Create Python virtual environment
python3 -m venv venv

# Activate the virtual environment
source venv/bin/activate
# You will see (venv) appear at the start of your terminal prompt

# Install dependencies
pip install -r requirements.txt

# Start the API server
uvicorn main:app --reload
```

The API will be running at: http://localhost:8000
Interactive API docs at: http://localhost:8000/docs

> **Every time you open a new terminal**, you must activate the venv again:
> ```bash
> source venv/bin/activate
> ```

---

### Step 3: Frontend

Open a new terminal tab:

```bash
cd frontend

# Copy and fill in the environment file
cp .env.example .env
# Set VITE_API_URL=http://localhost:8000/api/v1

# Install dependencies
npm install

# Start the dev server
npm run dev
```

The app will be running at: http://localhost:5173

---

## Environment Variables

### `backend/.env`

```env
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-role-key

# Generate with: openssl rand -hex 32
JWT_SECRET=your-strong-random-secret

PAYFAST_MERCHANT_ID=your-merchant-id
PAYFAST_MERCHANT_KEY=your-merchant-key
PAYFAST_PASSPHRASE=your-passphrase
# sandbox for testing, switch to https://www.payfast.co.za for live
PAYFAST_URL=https://sandbox.payfast.co.za

FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:8000
STORAGE_BUCKET=epk-assets
```

### `frontend/.env`

```env
VITE_API_URL=http://localhost:8000/api/v1
```

---

## User Flows

| Flow             | Path               | Description                              |
|------------------|--------------------|------------------------------------------|
| Marketing page   | `/`                | Landing page — features, pricing, CTA    |
| Register         | `/register`        | Artist signs up, blank EPK auto-created  |
| Login            | `/login`           | Returns JWT, stored in localStorage      |
| Dashboard        | `/dashboard`       | Edit EPK, upload photos, manage plan     |
| Public EPK       | `/epk/:slug`       | What bookers and press see (Pro/Studio)  |

---

## API Endpoints

| Method | Path                           | Auth | Description               |
|--------|--------------------------------|------|---------------------------|
| POST   | `/api/v1/auth/register`        | —    | Register, auto-creates EPK|
| POST   | `/api/v1/auth/login`           | —    | Login, returns JWT        |
| GET    | `/api/v1/auth/me`              | ✓    | Current user info         |
| POST   | `/api/v1/auth/change-password` | ✓    | Change password           |
| GET    | `/api/v1/epk/me`               | ✓    | Get your EPK data         |
| PUT    | `/api/v1/epk/me`               | ✓    | Update EPK                |
| POST   | `/api/v1/epk/me/publish`       | ✓    | Publish (Pro/Studio only) |
| POST   | `/api/v1/epk/me/unpublish`     | ✓    | Unpublish EPK             |
| GET    | `/api/v1/epk/public/:slug`     | —    | Public EPK by slug        |
| POST   | `/api/v1/uploads/photo`        | ✓    | Upload press photo        |
| DELETE | `/api/v1/uploads/photo`        | ✓    | Delete photo              |
| GET    | `/api/v1/payments/plans`       | —    | Subscription plans        |
| POST   | `/api/v1/payments/checkout`    | ✓    | Create PayFast checkout   |
| POST   | `/api/v1/payments/webhook`     | —    | PayFast ITN webhook       |
| POST   | `/api/v1/payments/cancel`      | ✓    | Cancel subscription       |

---

## Subscription Plans

| Plan   | Price   | Can Publish | Notes                  |
|--------|---------|-------------|------------------------|
| Free   | R0/mo   | ✗           | Full editor, private   |
| Pro    | R149/mo | ✓           | Public URL, all stats  |
| Studio | R349/mo | ✓           | PDF export, unlimited  |

---

## Deployment

### Backend (Railway or Render)
```bash
# Add a Procfile in /backend:
web: uvicorn main:app --host 0.0.0.0 --port $PORT
```
Set all `.env` variables as environment variables in your hosting dashboard.

### Frontend (Vercel or Netlify)
```bash
cd frontend && npm run build
# Deploy the /dist folder
# Set VITE_API_URL to your deployed backend URL
```

---

## PayFast Testing
- Use `https://sandbox.payfast.co.za` in `.env` while developing
- Test credentials: https://developers.payfast.co.za/docs#testing
- Switch to `https://www.payfast.co.za` when going live
