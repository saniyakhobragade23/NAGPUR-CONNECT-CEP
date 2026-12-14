# NAGPUR CONNECT

**Your City, One Platform.**  
*One Platform. Local Information. Stronger Community Connections.*

NAGPUR CONNECT is a city-discovery platform for residents, students, and visitors of Nagpur, Maharashtra. It brings together local places, food spots, educational institutions, healthcare facilities, skilled service providers, jobs & internships, and community events into one responsive web application backed by Firebase Authentication and Cloud Firestore.

## Features

- **Home & Global Search**: Quick city-wide search across places, food, education, healthcare, services, events, and jobs.
- **Explore Nagpur**: Interactive directory tabs for Places, Food, Education, Healthcare, Jobs, and Events.
- **Local Services & Appointment Booking**: Search and filter electricians, plumbers, mechanics, tutors, beauticians, and home repair technicians with sign-in-gated appointment booking.
- **Community Events & Moderation**: Browse approved events and submit community/college events (with client-side compressed image upload) to an admin pending approval queue.
- **Jobs & Opportunities**: Filterable board for internships, part-time roles, workshops, competitions, and volunteering.
- **User Account & Bookings Portal**: Email/Password and Google authentication, saved profile (`/users/{uid}`), and appointment tracking/cancellation (`/bookings/{bookingId}`).
- **Protected Admin Dashboard**: Overview metrics, event moderation (approve/reject/delete), appointment status management, full CRUD for listings, service providers, and jobs, inquiry review, and one-click sample dataset seeding.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Backend / Data / Auth**: Firebase Authentication (Email/Password & Google) and Cloud Firestore (`src/lib/firebase.ts`, `src/services/nagpurDb.ts`)
- **Security**: Declarative Firestore Security Rules (`firestore.rules`) validated with `@firebase/eslint-plugin-security-rules`

## Project Structure

```text
.
├── .env.example              # Environment variable template (no secrets)
├── README.md                 # Project setup and documentation
├── eslint.config.js          # ESLint security rules config
├── firebase-blueprint.json   # Firestore schema blueprint
├── firestore.rules           # Production Firestore security rules
├── firestore.rules.test.ts   # Security rules test reference
├── index.html                # HTML entry point & fonts
├── metadata.json             # App metadata
├── package.json              # Dependencies & npm scripts
├── tsconfig.json             # TypeScript configuration
├── vite.config.ts            # Vite bundler & asset copy plugin
└── src/
    ├── App.tsx               # Root router, auth state, and data orchestration
    ├── index.css             # Tailwind CSS v4 & typography variables
    ├── main.tsx              # React DOM entry point
    ├── assets/images/        # Local Nagpur photography assets
    ├── components/           # Modular pages, modals, navbar, and AdminDashboard
    ├── data/                 # Bundled sample Nagpur directory entries
    ├── lib/                  # Firebase initialization & client image compression
    ├── services/             # Firestore queries & validated write operations
    └── types/                # Domain interfaces, enums, and field limits
```

## Installation & Running Locally

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Environment setup**
   Copy `.env.example` to `.env` if you add server/environment overrides:
   ```bash
   cp .env.example .env
   ```

3. **Start the development server** (runs on `http://localhost:3000`)
   ```bash
   npm run dev
   ```

4. **Type-check and build for production**
   ```bash
   npm run lint
   npm run build
   npm run preview
   ```

## Firebase Setup

The Firebase client SDK is configured in `src/lib/firebase.ts` for project `nagpur-connect-9e0c1`. To enable all live Auth and Firestore features in your Firebase Console:

1. **Authentication → Sign-in method**:
   - Enable **Email/Password**.
   - Enable **Google**.
2. **Authentication → Settings → Authorized domains**:
   - Ensure `localhost` (for local runs) and any deployed/preview domains are listed.
3. **Firestore Database → Rules**:
   - Copy the contents of `firestore.rules` into the Firebase Console Rules editor and click **Publish**.
4. **Admin Access**:
   - Admin moderation permissions require a verified email matching the bootstrapped admin account (`BOOTSTRAPPED_ADMIN_EMAIL` in `src/lib/firebase.ts`) or a corresponding document in `/admins/{uid}`.
   - Once signed in as an admin, open **Admin Console → Overview** and click **Seed Sample Dataset** (or **Populate Sample Dataset to DB**) to populate Firestore with initial Nagpur listings, services, events, and jobs.
