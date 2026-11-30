---
# Source: github.com/IcarusFlew-SE/Spotify_Vinyl_Player (README, docs/CHANGELOG.md, docs/README.md Part 4).
title: "Studify"
tag: "STUDIFY"
summary: "A lo-fi vinyl study player for Spotify with synced lyrics and a focus timer, built with no framework and no server."
role: "Solo engineer"
period: "2026"
duration: "4 months"
thumbnail:
  src: /work/studify/records
  alt: "Studify in demo mode: a record spinning behind its cover on the left, and the user's playlists stacked on a 3D record shelf on the right."
  width: 1600
  height: 805
order: 1
stack:
  [
    "JavaScript (ES modules)",
    "Vite",
    "Spotify Web API",
    "Web Playback SDK",
    "OAuth PKCE",
    "IndexedDB",
    "Vitest",
  ]
links:
  - label: Live app
    href: https://studify-vinyl.netlify.app/
  - label: Source
    href: https://github.com/IcarusFlew-SE/Spotify_Vinyl_Player

highlight:
  value: "−87%"
  caption: "Spotify API calls while the tab is hidden"
  source: "docs/README.md Part 4.2: polling schedule 2 s -> 15 s hidden (30 -> 4 calls/min). Derived from the schedule, not field telemetry."

constraints:
  - "Static hosting only: no backend, so no client secret and the access token stays in the browser."
  - "Spotify Development mode (Feb 2026 rules): owner must have Premium, at most 5 users, playback control needs Premium."
  - "Spotify's in-browser player does not run in phone browsers."
  - "No new runtime libraries: the only dependency is one font."

tradeoffs:
  - choice: "Plain ES modules and a small slice-based store instead of a framework"
    cost: "Hand-written renderers per screen section; more wiring in app.js"
  - choice: "Polling the Spotify API with an adaptive schedule instead of a push channel"
    cost: "Up to 1-2 s of lag in remote mode, smoothed by interpolating the position between polls"
  - choice: "Offline shown through a separate net slice, not a new auth status"
    cost: "One more slice to keep in sync, but no existing auth check had to change"
  - choice: "Service worker deferred"
    cost: "No full offline start; saved lyrics and shelf cover the common case"

metrics:
  - label: "Spotify calls per minute while paused"
    value: "30 -> 15"
    source: "(polling 2 s -> 4 s paused)"
  - label: "Repeat lyrics lookups for a known song"
    value: "0 for 30 days"
    source: "IndexedDB lyrics cache, 30-day expiry (src/lib/db.js)"
  - label: "App JavaScript, gzipped"
    value: "20.3 kB"
    source: "(17.4 -> 20.3 kB after Revision 3)"
  - label: "Automated tests"
    value: "128"
    source: "Internal"
---

## Problem & Constraints

I wanted a calm and personalized study screen for Spotify: the record on a turntable, the lyrics in time with the song, and a focus timer, in one tab. Spotify's own apps don't put those together.

It had to run on static hosting with no server, so login uses OAuth with PKCE and no client secret. In February 2026 Spotify tightened the rules for personal apps: the account no longer reports Free or Premium, playlist songs moved to a new endpoint, and in-browser playback needs Premium on a computer. The app had to keep working for Free accounts and on Android phones.

## Architecture & Trade-offs

No framework: Vite, plain ES modules and a small store split into slices, with one renderer per screen section. Each slice has one owner, and the `lib/` helpers import nothing from the app, so there are no dependency cycles.

- **Two playback modes.** Remote mode follows the Spotify app by polling. _Play here_ turns the tab into a player through the Web Playback SDK, which pushes events instead.
- **Adaptive polling.** The delay is chosen by a pure function: 1 s with lyrics visible, 2 s playing, 4 s paused, 15 s with the tab hidden. One poll fires just after the song should end. After repeated failures it backs off with jitter, and it waits out Spotify's `429` cooldown.
- **Free accounts degrade, not break.** A "Premium required" reply switches the session to _follow mode_: the app shows what's playing, and buttons that would fail become **Open in Spotify**.
- **Lyrics** come from LRCLIB. Lookups are debounced, shared while in flight and saved for 30 days in IndexedDB. At 70% of a song, the lyrics for the next song in the queue are fetched ahead of time.
- **Resilience.** Every request has a timeout, offline is tracked separately from login so going offline never logs you out, and every cache is LRU-capped.

The full list of choices and their costs is in the trade-offs above.

## Interactive Proof

Try it at [studify-vinyl.netlify.app](https://studify-vinyl.netlify.app/) (Spotify account required; access is limited to 5 listed users by Spotify's rules). Below, the Lyrics panel: the current line is highlighted and scrolls in time with the song. Screenshots use the app's demo mode, with generated covers and placeholder lyrics.

![Studify's Lyrics panel: the song playing on the left, synced lyrics on the right with the current line highlighted.](/work/studify/lyrics-1600x805.webp)

## Measured Outcome

The call reductions come from the polling schedule, not from traffic recorded in the field. The real-account checklist (Free and Premium, computer and Android) has not been run yet, so the app is still labelled Beta.
