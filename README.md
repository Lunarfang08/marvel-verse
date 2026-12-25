# Marvelverse

Immersive, comics-first Spider-Verse archive built with Next.js, TypeScript and Tailwind CSS.

## Routes

- `/` — cinematic gateway and daily transmission
- `/characters` — Spider-Verse character archive
- `/characters/[slug]` — deep character file with powers, suits, timeline, and connections
- `/portal` — Multiverse Portal / Earth navigator
- `/compare` — Variant Collision comparison tool
- `/stories/[slug]` — Canon Detective story archive

## Run locally

```bash
npm install
npm run dev
```

The seed dataset is intentionally small and source-aware. Visual treatments are original CSS compositions, not official comic artwork. Expand `lib/data.ts` or replace it with a database-backed repository as the archive grows.
