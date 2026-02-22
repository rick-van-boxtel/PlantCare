# 🌿 PlantCare

Instantly identify any plant with your camera and save it to your personal garden.

## Setup (one time)

```bash
# 1 – Install dependencies (requires Node 18+)
npm install

# 2 – Start the dev server
npm run dev
```

Then open **http://localhost:3000** in your browser.

On your phone: open the same URL on the same Wi-Fi network using your computer's local IP, e.g. `http://192.168.1.x:3000`.

## Environment variables

Your API key is already saved in `.env.local`. **Never commit this file to git.**

```
PLANTID_API_KEY=your_key_here
```

## Project structure

```
src/
├── app/
│   ├── page.tsx           # Home — camera + upload
│   ├── results/page.tsx   # Identification results
│   ├── garden/page.tsx    # My Garden grid
│   └── api/identify/      # Backend proxy to Plant.id
├── components/
│   ├── Navigation.tsx
│   ├── ConfidenceBar.tsx
│   └── ui/                # Button, Card, Badge
├── lib/
│   ├── plantid.ts         # Plant.id API client
│   └── garden.ts          # localStorage helpers
└── types/plant.ts         # Shared TypeScript types
```

## Deploying (when ready to share with others)

```bash
# Build for production
npm run build

# Deploy to Railway / Vercel / any Node host
# Make sure to set PLANTID_API_KEY as an environment variable on the platform
```

## Future ideas

- [ ] User accounts + cloud sync (Supabase)
- [ ] Care reminders & watering schedule (Perenual API)
- [ ] Plant health / disease detection
- [ ] React Native mobile app (reuses the same backend)
