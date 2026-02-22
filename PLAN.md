# PlantCare — Project Plan

## Overview

A web app that identifies garden plants from photos using AI, returns a confidence percentage per result, and lets you save identified plants to a personal garden tracker. Built to be production-ready and expandable to other platforms.

---

## Tech Stack

| Layer | Choice | Reason |
|---|---|---|
| Framework | Next.js 15 (App Router) | Full-stack in one codebase, API routes built-in, React |
| Language | TypeScript | Type safety, better DX long-term |
| Styling | Tailwind CSS | Utility-first, consistent, no separate CSS files |
| Components | Custom (shadcn/ui-style) | Owned, customisable, Tailwind-based |
| Plant ID API | Plant.id by Kindwise | Best accuracy (85%+ top-1), 35k+ species, confidence scores |
| Care data | Plant.id native response | Common names, description, taxonomy, Wikipedia link |
| Storage | localStorage (browser) | No database needed for v1, zero setup |
| Hosting (future) | Railway | Good for image-heavy apps, predictable pricing |

### Future stack additions (v2+)
- **Supabase** — PostgreSQL database + auth + file storage when user accounts are needed
- **Perenual API** — Watering schedules, hardiness zones, care guides
- **React Native** — Mobile app that reuses the same Next.js backend
- **Plant.id plant.health API** — Disease and pest detection

---

## APIs

### Plant.id (Kindwise) — Primary identification
- **Endpoint:** `POST https://plant.id/api/v3/identification`
- **Auth:** `Api-Key` header
- **Key:** stored in `.env.local` as `PLANTID_API_KEY`
- **Sends:** base64 image
- **Returns:** ranked species suggestions, each with:
  - `probability` (0–1 confidence score)
  - `common_names`, `description`, `taxonomy`, `url` (Wikipedia)
  - `similar_images` (reference photos)
- **Free tier:** 100 credits on signup, ~€0.05/credit after
- **Docs:** https://plant.id/api

### PlantNet (future fallback)
- 77,848 species database, 500 free requests/day
- Use as a second-opinion source for low-confidence results

---

## V1 Features (built)

- [x] **Camera capture** — uses `getUserMedia` with back-facing camera, viewfinder overlay
- [x] **Photo upload** — fallback for desktop or when camera is denied
- [x] **Plant identification** — calls Plant.id via a secure Next.js API route (key never exposed to browser)
- [x] **Confidence display** — colour-coded badge (green ≥75%, amber ≥45%, red <45%) + progress bar
- [x] **Results page** — top match with name, scientific name, family, description, Wikipedia link, reference photos
- [x] **Alternative matches** — collapsible list of runner-up species with their confidence %
- [x] **Save to My Garden** — saves plant + photo to localStorage
- [x] **My Garden grid** — 2-column photo grid, confidence chip, delete with confirmation
- [x] **Bottom navigation** — Scan | My Garden
- [x] **PWA manifest** — installable on phone from browser
- [x] **Mobile-first design** — clean & minimal, white/gray + emerald green, works on phone in the garden

---

## Project Structure

```
PlantCare/
├── .env.local                   # API key (never commit)
├── .gitignore
├── next.config.ts
├── package.json
├── tailwind.config.ts
├── tsconfig.json
├── public/
│   └── manifest.json            # PWA manifest
└── src/
    ├── app/
    │   ├── layout.tsx           # Root layout, fonts, Navigation
    │   ├── page.tsx             # Home — camera + upload
    │   ├── globals.css
    │   ├── results/
    │   │   └── page.tsx         # Identification results
    │   ├── garden/
    │   │   └── page.tsx         # My Garden photo grid
    │   └── api/
    │       └── identify/
    │           └── route.ts     # Backend proxy → Plant.id API
    ├── components/
    │   ├── Navigation.tsx        # Top bar + bottom nav
    │   ├── ConfidenceBar.tsx     # Colour-coded confidence bar
    │   └── ui/
    │       ├── button.tsx        # Button (primary/secondary/ghost/danger)
    │       ├── card.tsx          # Card, CardHeader, CardContent
    │       └── badge.tsx         # Badge (green/gray/yellow/red)
    ├── lib/
    │   ├── plantid.ts            # Plant.id API client
    │   └── garden.ts             # localStorage CRUD helpers
    └── types/
        └── plant.ts              # Shared TypeScript interfaces
```

---

## Data Flow

```
User takes/uploads photo
        ↓
Frontend converts to base64 data URL
        ↓
POST /api/identify  { image: "data:image/jpeg;base64,..." }
        ↓
Next.js API route → Plant.id API (server-side, key hidden)
        ↓
Plant.id returns suggestions with confidence scores
        ↓
Results stored in sessionStorage → redirect to /results
        ↓
User saves plant → localStorage → visible in /garden
```

---

## Key TypeScript Interfaces

```typescript
interface PlantSuggestion {
  id: string;
  name: string;           // Scientific name
  probability: number;    // 0–1 confidence
  commonNames: string[];
  description: string;
  family: string;
  genus: string;
  wikiUrl: string;
  similarImages: SimilarImage[];
}

interface SavedPlant {
  id: string;
  scientificName: string;
  commonName: string;
  imageData: string;      // base64 data URL (stored locally)
  confidence: number;
  description: string;
  family: string;
  wikiUrl: string;
  savedAt: string;        // ISO date
}
```

---

## Running the App

```bash
# Install dependencies (one time)
npm install

# Development server
npm run dev
# → http://localhost:3000

# Build for production
npm run build
npm start
```

**On your phone:** open `http://<your-computer-ip>:3000` on the same Wi-Fi network.

---

## V2 Roadmap

### Priority 1 — Care instructions
- Integrate **Perenual API** for watering frequency, sunlight, soil type, hardiness zone
- Show care card on results page
- Add "next watering" date to garden cards

### Priority 2 — User accounts
- Add **Supabase** (auth + database + storage)
- Replace localStorage with cloud sync
- Allow access from multiple devices
- Move base64 images to Supabase Storage (reduce localStorage size)

### Priority 3 — Smart reminders
- Push notifications for watering reminders (Web Push API)
- Season-aware care tips
- Plant health check reminders

### Priority 4 — Disease detection
- Add **Plant.id plant.health API** for disease and pest identification
- "Check plant health" button on garden cards

### Priority 5 — Mobile app
- Build **React Native** (Expo) app
- Reuse all Next.js API routes as the backend
- Native camera access, push notifications

### Priority 6 — Community & sharing
- Public garden profiles
- Share identified plants
- Multi-user plant database

---

## Design Guidelines

- **Colours:** White background, `gray-50` sections, `emerald-600/700` primary, `gray-900` headings, `gray-500` body
- **Confidence colours:** `emerald-500` (≥75%), `amber-400` (≥45%), `red-400` (<45%)
- **Radius:** `rounded-xl` for cards/buttons, `rounded-full` for chips/badges
- **Typography:** Inter, `font-bold` headings, `font-medium` labels, `text-sm` body
- **Spacing:** 4px base unit, generous padding on cards (`px-5 py-5`)
- **Mobile-first:** max-width `max-w-lg` centred, bottom nav, safe-area insets

---

## Security Notes

- API key is **only** in `.env.local` and accessed server-side via the `/api/identify` route
- `.env.local` is in `.gitignore` — never commit it
- When deploying, set `PLANTID_API_KEY` as an environment variable on the hosting platform
- No user data is sent to any third party — only the plant image goes to Plant.id
