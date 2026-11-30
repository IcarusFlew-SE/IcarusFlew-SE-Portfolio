---
# Source: github.com/Syrup-2005/ICA (CHANGELOG.md, docs/IMPROVEMENT-PLAN.md, git history).
# Collaboration: Syrup built the v0.1 prototype; everything from v0.2.0 on is IcarusFlew-SE's work.
title: "ICA – Typing Arcade"
tag: "ICA"
summary: "Took a typing-game prototype to a tested, measured release: a pure game engine, synthesised game feel and size budgets that gate every deploy."
role: "Engineer, two-person team (engine, tests, CI, game feel)"
period: "2026"
duration: "10 days"
thumbnail:
  src: /work/ica/start
  alt: "ICA's start screen: the headline 'Type. Focus. Repeat.' with Arcade and Zen mode buttons and four key-sound choices."
  width: 1600
  height: 805
order: 2
stack:
  [
    "TypeScript",
    "React",
    "Vite",
    "Web Audio API",
    "Vitest",
    "GitHub Actions",
    "Netlify",
  ]
links:
  - label: Live app
    href: https://ica-typing-arcade.netlify.app/
  - label: Source
    href: https://github.com/Syrup-2005/ICA

highlight:
  value: "20 → 1"
  caption: "React renders per second while idle"
  source: "ICA CHANGELOG.md [0.3.0] Changed: idle renders 20/s -> 1/s; display values moved to a 20 Hz tick outside React."

constraints:
  - "No backend, accounts or third-party requests: fonts self-hosted, sounds synthesised, no audio files."
  - "Keystroke-to-paint latency must not grow with effects on."
  - "Must work at 320 px wide and honour reduced motion."
  - "Size budgets: JS 85 KiB, fonts 45 KiB, first load 130 KiB (gzip)."

tradeoffs:
  - choice: "Pure, seeded game engine with one clock function, separate from React"
    cost: "A rewrite of the prototype's App.tsx before any new feature could ship"
  - choice: "Clock ticks only at the next deadline (survival or combo end), plus a 1 s safety tick"
    cost: "Deadline maths must be exact; covered by a test that an idle run ends in the same state"
  - choice: "Effects animate colour and top/left, not transform/opacity"
    cost: "Against the usual advice; measured that compositor animations delayed keystroke paints by about a frame"
  - choice: "Synthesised Web Audio sounds with a 6-voice cap and compressor"
    cost: "More code than playing audio files, but zero audio bytes to download"

metrics:
  - label: "Key to next paint, median (4x CPU, FX off)"
    value: "32 ms"
    source: "ICA CHANGELOG.md [0.3.0] Measured: Chrome Event Timing, key -> next paint, median/p95 32/40 ms at 4x CPU."
  - label: "Third-party origins"
    value: "2 → 0"
    source: "ICA CHANGELOG.md [0.2.1] Measured, after self-hosting fonts."
  - label: "Automated tests"
    value: "0 → 78"
    source: "ICA CHANGELOG.md: v0.1 had none; 30 in 0.2.0, 57 in 0.3.0, 78 in Unreleased."
  - label: "App JavaScript, gzipped"
    value: "79.9 KiB"
    source: "ICA CHANGELOG.md Unreleased, Size and tests (budget 85 KiB)."
---

## Problem & Constraints

ICA started as a teammate's first prototype: an endless typing game in one React component. It didn't build, pausing still drained the timer, and nothing was tested. My job was to make it something we could keep shipping, and then make typing in it feel good.

Feel is the product here, so every effect had to pass one test: a keystroke must reach the screen as fast as it did with effects off. It also had to stay small, make no third-party requests and work on a 320 px phone with reduced motion on.

## Architecture & Trade-offs

- **Engine first.** I moved the game rules out of React into a pure, seeded engine driven by one clock function. That made the rules testable, and the pause bug became a regression test.
- **Tick only when something can change.** Instead of a 50 ms interval, the clock wakes at the next deadline (survival runs out, or the combo window closes). An idle run takes 2 ticks instead of 100 and ends in exactly the same state.
- **Keep React out of the hot path.** The meter, timers and danger pulse are written by a light 20 Hz display tick, so React renders once a second while idle.
- **A feel layer with guard rails.** Key sounds, a combo pitch that climbs a pentatonic scale, and a heartbeat when time runs low are all synthesised. A voice cap, an effect budget and a performance guard (sustained under 20 fps switches to SUBTLE) keep it from overwhelming the player.
- **Budgets that block deploys.** CI and the Netlify build run tests, the build and a size check. A failure keeps the last good deploy live.

## Interactive Proof

Play it at [ica-typing-arcade.netlify.app](https://ica-typing-arcade.netlify.app/). Below, a run in progress: an 8x combo, the word shown as keycaps that press in as you type, and the survival line along the bottom.

![ICA during a run: COMBO 8x and WORDS 8 at the top, the word 'echo' as keycaps with two letters typed, and the survival line near full.](/work/ica/play-1600x805.webp)

## Measured Outcome

Measured in Chrome with Event Timing at 4x CPU slowdown: key to next paint is 32 ms median and 40 ms p95 with effects off. Full effects add at most one 8 ms frame step at the median. Removing third-party requests took first contentful paint from 1,940 to 1,884 ms on a throttled connection. Still open: a playtest with people outside the team, and checks on real iOS and Android devices.
