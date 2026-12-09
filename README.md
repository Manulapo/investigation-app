# Vanity's Love — Project Detective

Vanity's Love is a mobile-first, narrative investigation game presented as a detective's phone. The player investigates the fictional case “Ombra” by communicating with witnesses, investigators, businesses, and other contacts through chat conversations.

The objective is to follow the case as it unfolds, solve the contacts' puzzles, collect the evidence they reveal, and use the resulting information to move the investigation forward.

The in-game content and interface are currently primarily in Italian.

## How the game works

1. Unlock the phone from the five-digit lock screen.
2. Read the initial case documents in the document gallery.
3. Open the available contacts and follow their conversations.
4. Answer puzzles using the format `T1: your answer`, replacing `1` with the relevant turn number.
5. Solve puzzles to advance the investigation, unlock new contacts, receive notifications, and reveal additional messages or media.
6. Use the phone dialer when a contact must be reached by telephone.
7. Review the images, PDFs, and other evidence collected in the document gallery.

Puzzle answers are checked against the keywords configured for each puzzle. Incorrect answers can trigger a temporary cooldown, while the chat header can provide configured hints when they are available.

## Main features

- Chat-based investigation with scripted narrative events and puzzles.
- Progressive contact and story unlocking based on the current investigation turn.
- Phone-number contacts that become available only after the required turn and a successful call.
- Evidence gallery containing bundled images and PDF documents.
- In-chat media, fullscreen image viewing, and zoom controls.
- Hints, notifications, typing indicators, delayed message delivery, and failure cooldowns.
- Local save state using browser `localStorage`; no backend or user account is required.
- Installable web-app metadata through `public/manifest.json`.

## Tech stack

- Vue 3
- TypeScript
- Vite
- Vue Router
- SCSS
- `date-fns` and `pinch-zoom-js`

## Getting started

### Requirements

- Node.js
- pnpm 10.17.1

### Install dependencies

```bash
pnpm install
```

### Start the development server

```bash
pnpm run dev
```

Vite will print the local development URL in the terminal.

### Build for production

```bash
pnpm run build
```

The build validates the story dependency graph before bundling.

### Verification

```bash
pnpm test
pnpm run typecheck
pnpm run lint
pnpm run validate:story
```

Run the production-browser playthrough and evidence pin checks with Chromium.

```bash
pnpm exec playwright install chromium
pnpm run test:e2e
```

### Preview the production build

```bash
pnpm run preview
```

### Run linting

```bash
pnpm run lint
```

### Deploy to GitHub Pages

```bash
pnpm run deploy
```

The Vite base path is configured as `/investigation-app/`, so deployments currently expect the application to be served from that repository path.

## Content and project structure

```text
src/
├── components/       Reusable UI components
├── composables/      Game state, puzzle, phone, document, and message logic
├── data/
│   ├── contacts/     Scripted timelines and puzzles for each contact
│   ├── documents.json Evidence and media metadata
│   └── registry.json Contact metadata and unlock requirements
├── router/           Application routes
├── views/            Lock screen, contact list, chat, phone, profile, help, documents
└── types/            Shared TypeScript types
public/
└── assets/           Avatars, images, audio, and PDF evidence
```

Most of the story is data-driven. Contact files define narrative events, puzzle turns, accepted keywords, responses, hints, penalties, notifications, and evidence unlocks. The Vue components provide the phone-like interface and the game engine interprets that content.

## Persistence and reset behavior

Game progress, chat histories, puzzle attempts, hints, phone unlocks, and narrative visibility are saved in the browser's `localStorage`. Documents are stored separately so evidence remains available between visits.

The side menu includes controls to lock the phone and reset the game. Clearing the site's local storage has the same effect as starting over.

## Notes for contributors

- Add or edit contacts in `src/data/contacts/` and register their metadata in `src/data/registry.json`.
- Add evidence metadata to `src/data/documents.json` and place the corresponding files under `public/assets/`.
- Keep asset paths aligned with the `/investigation-app/` deployment base path.
- Keep story links source-scoped with `triggerContactId`; `pnpm run validate:story` checks for missing message IDs and orphaned narrative triggers.
