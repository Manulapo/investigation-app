# Plan 001: Unify deterministic story delivery

> **Executor instructions**: Follow this plan step by step. Run every verification command and confirm the expected result before moving on. Touch only the files listed in Scope. If a STOP condition occurs, stop and report.
>
> **Drift check**: `git diff --stat 3fbfc44..HEAD -- src/composables/useContactLoader.ts src/composables/useMessageQueue.ts src/composables/useGameEngine.ts src/views/ChatRoom.vue src/utils/storyValidator.ts src/types/index.ts tests`

## Status

- **Priority**: P1
- **Effort**: M
- **Risk**: MED
- **Depends on**: none
- **Category**: tech-debt / correctness / tests
- **Planned at**: commit `3fbfc44`, 2026-09-10

## Why this matters

Narrative delivery is currently implemented independently in `useContactLoader.ts` and the `currentTurn` watcher in `ChatRoom.vue`. Their delivery IDs differ, and triggered events are flattened into arrays before delivery, so story items can be suppressed across contacts or attributed to the wrong event. The goal is to preserve the existing global-turn gameplay while making narrative eligibility and identity deterministic and testable.

## Current state

- `src/composables/useGameEngine.ts` validates `T<n>: answer`, finds the contact puzzle, and calls `advanceTurn` on success.
- `src/composables/useContactLoader.ts` schedules initial, turn-start, and triggered narratives when a chat loads.
- `src/views/ChatRoom.vue` schedules another copy of turn-start and triggered narratives when `currentTurn` changes.
- `src/composables/useMessageQueue.ts` schedules response text/media/evidence after a puzzle answer.
- `src/composables/useSaveManager.ts` persists `shownNarratives` and chat histories.
- `src/utils/storyValidator.ts` validates only response message IDs and cross-contact trigger references.

Relevant current excerpts:

```ts
// useContactLoader.ts:27-32
return {
  messages: triggeredNarratives.flatMap((event) => event.messages || []),
  mediaIds: triggeredNarratives.flatMap((event) => event.mediaId || []),
  events: triggeredNarratives
}
```

```ts
// ChatRoom.vue:318-320
const narrativeId = `narrative_turnstart_${watchedTurn}_${index}`
```

Turn 2 has independent turn-start narratives for Beatrice and Edgar, so a key containing only turn and index is not contact-scoped. Triggered delivery later uses `events[0]` for all flattened messages/media (`ChatRoom.vue:362-384` and `useContactLoader.ts:137-138`).

Follow repository conventions: two-space indentation, single quotes, no semicolons, Vue composables for stateful behavior, and Vitest tests in `tests/`.

## Commands

| Purpose | Command | Expected |
|---|---|---|
| Tests | `npm test` | all tests pass |
| Typecheck | `npm run typecheck` | exit 0 |
| Lint | `npm run lint` | exit 0 |
| Story validation | `npm run validate:story` | `Story validation passed (18 contacts).` |

## Scope

In scope:

- `src/types/index.ts`
- `src/composables/useContactLoader.ts`
- `src/composables/useMessageQueue.ts`
- `src/views/ChatRoom.vue`
- `src/utils/storyValidator.ts`
- `tests/useContactLoader.test.ts`
- `tests/useGameEngine.test.ts`
- `tests/storyValidator.test.ts`
- `tests/storyDelivery.test.ts` (create if useful)

Out of scope:

- Story JSON wording or puzzle answers.
- UI styling, routing, phone behavior, document-gallery behavior.
- Replacing Vue reactivity, localStorage, or the global-turn progression model.

## Steps

### Step 1: Add typed, event-preserving narrative projections

Add a small typed projection shape in `src/types/index.ts` (or a narrowly scoped utility in an in-scope file) that preserves `eventId`, target contact, message/media kind, and stable delivery ID. Change `checkTriggeredNarratives` so it returns event records with their own messages/media rather than parallel flattened arrays. Stable IDs must include target contact and event ID; use the event message index or media ID for item uniqueness.

**Verify**: `npm run typecheck` → exit 0.

### Step 2: Centralize narrative scheduling in one path

Refactor `ChatRoom.vue` and `useContactLoader.ts` so only one implementation schedules turn-start and triggered narratives. Keep the existing queue timing and contact/route guards. The loader may remain responsible for initial chat bootstrapping, but it must call the same event-preserving scheduling logic or return a projection consumed by the same scheduler. Do not schedule both loader and `currentTurn` watcher copies.

**Verify**: `npm test` → existing tests pass; add tests proving both Beatrice and Edgar turn-2 narratives receive distinct delivery IDs and that two triggered events retain separate event IDs.

### Step 3: Strengthen story validation without changing valid content

Extend `validateStoryData` to catch duplicate event IDs, duplicate puzzle turns per contact, invalid/retreating `nextTurn`, and references to unknown media/document IDs when the validator can receive the document catalog. Preserve the current API compatibility for existing callers; use optional validation inputs if necessary. Do not reject the current valid story data.

**Verify**: `npm run validate:story && npm test` → validation passes and tests cover each newly rejected malformed case.

### Step 4: Remove obsolete duplicate branches and verify the whole app

Delete only the old duplicate narrative scheduling branch after the shared path is active. Keep response-message scheduling in `useMessageQueue`. Ensure notification and pre-question timing remain unchanged. Check that no old unscoped key templates remain in the in-scope files.

**Verify**: `npm test && npm run typecheck && npm run lint && npm run validate:story` → all commands exit 0.

## Test plan

- Preserve existing `useContactLoader.test.ts` source-contact test.
- Add a turn-start collision regression: Beatrice and Edgar at turn 2 both produce independent pending items.
- Add a multiple-trigger regression: two eligible triggered events retain their own event IDs and media/message ownership.
- Add validator tests for duplicate event IDs, duplicate puzzle turns, invalid `nextTurn`, and unknown media where applicable.
- Run the full commands in the table above.

## Done criteria

- [ ] Narrative eligibility/scheduling has one authoritative implementation.
- [ ] Delivery IDs include contact and event identity.
- [ ] Triggered messages/media retain event ownership.
- [ ] Regression tests fail on the old behavior and pass after the change.
- [ ] `npm test`, `npm run typecheck`, `npm run lint`, and `npm run validate:story` pass.
- [ ] Only files in Scope are modified.

## STOP conditions

- Existing story JSON requires changing narrative wording or puzzle answers.
- A shared scheduler requires changing routing, phone, or document behavior.
- Existing tests reveal that duplicate scheduling is relied upon for user-visible timing and cannot be removed without a product decision.
- Any verification command fails twice after a focused fix attempt.

## Maintenance notes

Future narrative features should add an item to the projection type and scheduler rather than adding another watcher or loader branch. Reviewers should check delivery ID stability, event ownership, route guards, and timer ordering. A later migration may rename legacy `shownNarratives` keys, but this plan must continue reading existing saves safely.
