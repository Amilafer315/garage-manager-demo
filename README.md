# Demo Motors — Garage Management System

A full-stack garage management system built for a three-wheeler and motorcycle service center. This is a **portfolio demo** using dummy data — no real customer information is included.

---

## Demo Login

| Field    | Value            |
|----------|------------------|
| Email    | `demo@demo.com`  |
| Password | `Demo123`        |

> All data shown in the app is fictional and for demonstration purposes only.

---

## Tech Stack

**Frontend**
- React 19 + TypeScript
- Vite 8 (build tool)
- Tailwind CSS v4
- Framer Motion (animations)
- Recharts (charts & analytics)
- React Router v7
- Lucide React (icons)

**Backend**
- Node.js + Express + TypeScript
- PostgreSQL 17 (relational database)
- Twilio (IVR phone system + WhatsApp/SMS notifications)
- node-cron (appointment reminders)
- Winston (logging)

---

## Main Features

- **Dashboard** — live KPIs, revenue charts, today's appointments, mechanic workload
- **Appointments** — create, confirm, reschedule, and cancel bookings
- **Job Cards** — track repair jobs with parts usage and labour cost
- **Inventory** — manage parts stock with low-stock alerts
- **Billing** — create invoices, mark payments (cash / card / bank transfer)
- **Customers** — customer profiles with vehicle history
- **Reports** — monthly revenue, service breakdown, mechanic performance
- **Settings** — configure garage profile, operating hours, notification toggles
- **IVR Phone System** — Twilio-powered automated call booking in Sinhala, English & Tamil
- **WhatsApp / SMS Notifications** — appointment confirmation and reminders
- **Multi-language UI** — English / Sinhala toggle

---

## Project Structure

```
asanka-motors/
├── src/                  # React frontend (Vite)
│   ├── components/       # Layout + UI components
│   ├── context/          # Auth + Language context
│   ├── data/             # Mock/demo data
│   ├── pages/            # Page components
│   ├── services/         # API client
│   └── types/            # TypeScript types
├── server/               # Express backend
│   ├── src/
│   │   ├── config/       # DB + logger setup
│   │   ├── db/           # SQL schema, seed, migrations
│   │   ├── routes/       # REST API routes
│   │   └── services/     # IVR engine, notifications
│   └── .env.example      # Environment variable template
└── public/               # Static assets
```

---

## Local Setup

### Prerequisites
- Node.js 20+
- PostgreSQL 17

### Frontend

```bash
npm install
npm run dev
```

### Backend

```bash
cd server
cp .env.example .env       # fill in your DB credentials
npm install
npm run dev
```

### Database

```bash
# From the server/ directory, run against your PostgreSQL instance:
psql -U postgres -f src/db/schema.sql
psql -U postgres -f src/db/schema_additions.sql
psql -U postgres -f src/db/seed.sql
psql -U postgres -f src/db/seed_parts.sql
```

---

## Notes

- This repository contains **demo/placeholder data only**. All customer names, phone numbers, and business details are fictional.
- Twilio IVR and notification features require valid Twilio credentials configured in `server/.env`.
- The `.env` file is excluded from version control — never commit real credentials.

---

*Built as a freelance portfolio project demonstrating full-stack development with React, Node.js, PostgreSQL, and Twilio integration.*
