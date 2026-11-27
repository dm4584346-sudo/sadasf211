# Changelog

## Native iOS build path — 2026-11-27

- Committed a real native iOS project (`ios/DotaProLab.xcodeproj`, shared `DotaProLab` scheme, `Podfile`, `AppDelegate.swift`, `SceneDelegate.swift`) generated from the pinned React Native 0.88.1 template, so the build no longer depends on regenerating it at build time.
- Bundle Identifier set to `com.dotaprolab.mobile`, display name `DOTA PRO LAB`, iPhone-only, portrait, iOS 15.1 deployment target, `ITSAppUsesNonExemptEncryption = false`, unused location permission removed.
- Added a full 20pt–1024pt app icon set from the project artwork and replaced the default launch screen with a DOTA PRO LAB splash artwork on the near-black background.
- Replaced the signed-secrets workflow template with one self-contained workflow (`.github/workflows/Build IPA.yml`, copy also at `Build IPA.yml`): finds the uploaded ZIP in the repository root, verifies it, locates the project root, runs `npm ci`, `tsc --noEmit`, the SQLite migration verifier and a Metro release bundle, runs `pod install`, resolves the workspace/scheme, performs an unsigned Release archive, packages a real `DOTA_PRO_LAB.ipa`, verifies its payload and publishes it to a GitHub Release. No Apple credentials, Expo token, EAS or third-party build service required.
- Added **Pro Player Mode** (`app/training/pro-player.tsx`, route `ProPlayer`): curated offlane/soft-support/hard-support decision patterns for Chaos Knight and Skywrath Mage, with per-pattern study ticks stored in the local coach memory and a link to the OpenDota pro analytics screen.
- Schema migration **v5** aligns storage with the documented entities without losing rows: `MmrEntries → MMRHistory`, `ErrorReviewQueue → TrainingErrors`, `CoachNotes → AICoachNotes` (create, copy, drop). All repositories, the training engine, the dashboard and the migration validator use the new names.
- Fixed type errors that blocked `tsc --noEmit`: `StatusBar` `backgroundColor` prop removed, `SecondaryButton` now honours `disabled`, and the Expo-only `process.env` lookup in the coach provider replaced with an explicit local proxy constant.
- Removed the obsolete native-generation script and the signed-workflow template, and rewrote README, GitHub upload, iOS build and Sideloadly documentation for the ZIP-only flow.

## iOS Native Migration — 2026-11-27

- Migrated the existing Phase 1–3 application from Expo Router to React Navigation 7.
- Removed Expo SDK, Expo Router, Expo SQLite, Expo status bar, EAS Build and Expo-specific scripts/configuration.
- Replaced Expo SQLite with OP-SQLite behind a compatibility adapter so existing repositories and feature modules retain their query API.
- Preserved the ordered SQLite schema migrations v1–v4, including account-scoped OpenDota match keys.
- Added a Bare React Native root, native navigation setup, safe-area provider and dark status bar.
- Added an automated macOS GitHub Actions workflow template that generates the native iOS project with React Native Community CLI, installs CocoaPods, signs with user-supplied Apple credentials and exports an Ad Hoc IPA.
- Added a native iOS generation script that applies the existing bundle ID, app name, icon and splash artwork.
- Added a temporary SQLite migration verifier and updated GitHub / Apple signing documentation.
- Fixed the dependency conflict from the previous package manifest by pinning Lucide React Native to a React 19-compatible release.

## Phase 3 — Pro Analytics

- Added OpenDota profile and match history integration with local caching.
- Added replay analytics, per-hero and per-role performance summaries, recommendations and MMR tracking.
- Added game data cache and visual situation contracts.
- Added SQLite migrations v3 and v4.

## Phase 2 — Training System

- Added the local AI Coach / situational engine, answer rubric and error repetition queue.
- Added Situation Trainer, Item Builder, Draft Trainer and training dashboard.

## Phase 1 — Foundation

- Added the original DOTA PRO LAB dark esports UI, profile onboarding, schedule, hero pool, progress and local SQLite foundation.
