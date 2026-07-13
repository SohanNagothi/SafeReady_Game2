# SafeReady — Interactive Disaster Learning Game

A cinematic, story-driven disaster-preparedness game built with **React 19 + TypeScript + Vite + Tailwind CSS v4 + Framer Motion + Zustand**, following the SafeReady GDD/TDD.

## What's built

- **Main Menu** — animated rain, Play / How To Play / Settings
- **Disaster Select** — Flood unlocked, Earthquake / Landslide / Cyclone show "🔒 Complete prior disasters to unlock"
- **Episode Select** — progress, best RP, lock states
- **Story Engine** (`src/engine/storyEngine.ts`) — fully data-driven, reads your `episode1.json` / `episode2.json` directly with **no hardcoded story text**. Handles both:
  - **Legacy structure** (Flood EP1): `MAIN -> BAD -> rollback / MEDIUM -> MA -> MB -> GOOD -> next scene`
  - **Standard structure** (EP2+): `MAIN -> BAD -> rollback / MEDIUM -> MA -> MB(rollback) / MC -> GOOD -> next scene`
  - **Score-based conclusions** (EP2 style): auto-computes GOOD / MEDIUM / BAD ending from cumulative RP vs. max possible RP
- **Cinematic story screen** — Ken Burns image pan/zoom, glassmorphic typewriter dialogue box (tap to reveal / tap to continue), animated 3-choice buttons color-coded by outcome, RP popup animation, scene progress counter, scene-complete transition, episode-complete summary (Good/Medium/Bad tally + RP + next episode button)
- **Landscape-lock** — mobile portrait shows an animated "please rotate your device" screen; desktop is unaffected
- **Progress persistence** — Zustand + localStorage: unlocks, highest RP per episode, total RP (swap for Firestore later, see below)
- **Dark, glassmorphic UI** matching the spec's color palette (#0B0F17 / #131A24 / accent #3B82F6) and Poppins/Inter typography

## Run it

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build   # outputs to dist/
npm run preview
```

The build is a static SPA (HashRouter, so it works unmodified inside an Android WebView with no server-side routing needed).

## Project structure

```
src/
  components/   DialogueBox, ChoiceButtons, SceneImage (Ken Burns), RPPopup, RotatePrompt
  data/         disasters.ts (module config), flood_ep1.json, flood_ep2.json
  engine/       storyEngine.ts - pure navigation/scoring logic, structure-agnostic
  hooks/        useOrientation.ts
  pages/        Home, HowToPlay, DisasterSelect, EpisodeSelect, Story, Settings
  store/        gameStore.ts - Zustand progress store (localStorage-persisted)
  types/        story.ts - shared TS interfaces for episode JSON
```

## Adding new disasters/episodes (no code changes to the engine)

1. Generate art using the naming convention in the GDD (`EP{n}_S{n}_MAIN/BAD/MEDIUM/MA/MB/MC/GOOD`).
2. Upload to Cloudinary, copy the URLs into your episode JSON (same shape as `flood_ep1.json` / `flood_ep2.json`).
3. Drop the file in `src/data/`, import it, and add one line to `EPISODE_REGISTRY` in `src/data/disasters.ts`. Update the `DISASTERS` array's `locked`/`episodes` fields when content is ready.
4. That's it — the Story Engine reads `structure: "legacy" | "standard"` from the JSON and branches automatically.

## Wiring up Firebase + Cloudinary (per the TDD)

This build ships with **localStorage progress** so you can run and test immediately. To move to the full spec'd backend:

1. `npm install firebase`
2. Create a Firebase project -> enable **Anonymous Authentication** and **Firestore**.
3. Add `src/services/firebase.ts` with your config, then replace the body of `src/store/gameStore.ts`'s `completeEpisode`/persistence with Firestore reads/writes (the store's public API — `isEpisodeUnlocked`, `completeEpisode`, etc. — is intentionally decoupled from storage, so pages don't need to change).
4. Images already load straight from Cloudinary URLs stored in the JSON — no change needed there.
5. Deploy `dist/` to Vercel or Firebase Hosting, then point the SafeReady Android app's WebView at the hosted URL (see GDD section 119).

## Notes on things intentionally simplified for this first build

- **Audio Manager**: not wired up yet (no audio assets were provided), but the component boundaries (`DialogueBox`, `ChoiceButtons`, scene transitions) are exactly where hooks should go.
- **Achievements / Player Profile**: not built in this pass — `gameStore.ts` already tracks everything needed (RP, completions, stats) to power them next.
- **Earthquake / Landslide / Cyclone**: show as locked "Coming Soon" per spec until their JSON + art exists — just follow the "Adding new disasters" steps above.
