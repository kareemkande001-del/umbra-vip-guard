# UMBRA VIP SECURITY SERVICES LIMITED

Corporate website, Security Store, Martial Arts programme, and Training Academy portal for **UMBRA VIP SECURITY SERVICES LIMITED** (`Area 10, Garki, Abuja, Federal Capital Territory, Nigeria`).

## Overview

- **Corporate Website**: Home, About & Leadership Organogram, 10 Specialist Security Services (including Place of Worship Security, Institutions, Event Security (Bouncers), and Diplomatic Protocol), Dedicated Martial Arts Page (Karate, Kungfu, Taekwondo, Combat Jiu-Jitsu), Careers, Recruitment, Contact, and Security Assessment request form.
- **Security Store (`/store`)**: Vetted security equipment catalog with category filtering, shopping basket, and server-validated order logging.
- **Training Academy Portal (`/training-academy`)**:
  - 11 active courses with course-specific durations (3 days to 6 weeks) and Naira tuition fees
  - Passport photograph upload upon registration and payment verification gate
  - Strict enrolled-course access so students only view and download materials for the course they registered for
  - Branded downloadable PDF study manuals
  - Assignments, Final Exams, Student ID Card generation, and admin-approved completion certificates

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, jsPDF
- **Backend**: Node.js, Express (`server.ts`)
- **Database & Auth**: MongoDB (`MONGODB_URI`, Academy server backend with local JSON fallback when unset), plus optional Firebase Auth & Firestore integration

## Getting Started

```bash
npm install
npm run dev
```

The development server runs at `http://localhost:3000`.

## Scripts

- `npm run dev` — Start the development server (`tsx server.ts`)
- `npm run build` — Build the production frontend bundle (`vite build`)
- `npm start` — Run the production server (`node server.ts`)
- `npm run lint` — Type-check the codebase (`tsc --noEmit`)

## Environment Variables

Copy `.env.example` to `.env` and configure any optional server-side variables:

- `APP_URL` — Public URL of the deployed application
- `SUBMISSION_WEBHOOK_URL` — Optional webhook URL for form submissions
- `PORTAL_ADMIN_PASSCODE` — Optional passcode for the Express-backed admin portal
- `MONGODB_URI` — MongoDB connection string (e.g., MongoDB Atlas `mongodb+srv://...`) for the Training Academy database (server-side only; never commit secrets)
- `MONGODB_DB_NAME` — Optional MongoDB database name for the Academy collections (defaults to `umbra_academy`)

## Contact

- **Address**: Area 10, Garki, Abuja, Federal Capital Territory, Nigeria
- **Phone**: 08053744779
- **Email**: umbravipsecurity@gmail.com
