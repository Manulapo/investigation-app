# App Goal and Explanation

## Main goal

The main goal of this app is to deliver an interactive detective story through the familiar interface of a mobile phone.

Instead of presenting the investigation as a traditional list of clues or a linear sequence of pages, the app places the player inside the case. The player reads messages, contacts people, solves conversational puzzles, collects documents, and gradually reconstructs what happened.

The app is built around the fictional investigation known as “Ombra” and is presented under the title *Vanity's Love*.

## What the player does

The player takes the role of an investigator. The investigation begins with a locked phone and a small amount of initial case material. As the player progresses, the phone becomes the main investigation tool:

- The contact list represents the people and organizations connected to the case.
- Chat conversations provide testimonies, story developments, questions, and clues.
- Puzzles require the player to identify relevant keywords and submit an answer for the current turn.
- Correct answers advance the investigation and may reveal new contacts, messages, evidence, or narrative events.
- Some contacts can only be reached by dialing their phone number after they become available.
- The document gallery acts as the player's evidence archive.

The intended experience is to make the player feel that they are actively following leads and communicating with people, rather than simply reading a prewritten story.

## Core gameplay loop

The app follows this loop:

```text
Read a conversation
        ↓
Study the available clues and evidence
        ↓
Submit the answer for the current puzzle turn
        ↓
Unlock new information or receive feedback
        ↓
Review the updated case and investigate the next lead
```

Each solved puzzle increases the investigation's global progress. That progress controls when additional contacts and story events become available. Some successful interactions also trigger notifications, narrative messages, or new media.

## Why the phone interface matters

The phone interface is part of the storytelling. It makes the case feel personal and immediate:

- Messages arrive as if they were real conversations.
- Typing indicators and delayed responses create a sense of live communication.
- The dialer turns selected contacts into active leads rather than passive entries.
- Profiles give context about the people involved.
- The lock screen establishes the idea that the player is accessing a private investigative device.

The interface is therefore not just a visual theme. It is the main narrative device used to reveal the investigation.

## Evidence and discovery

Evidence is delivered through conversations and stored in the document gallery. It can include images, PDFs, and other media connected to the case.

The evidence system supports discovery in two ways:

1. It gives the player concrete material to inspect and compare.
2. It lets the story reveal information gradually instead of showing the entire case at the beginning.

The player is expected to revisit documents, connect them with testimonies, and use them to understand later puzzles and narrative developments.

## Puzzle and progression model

The story is data-driven. Each contact has a scripted timeline containing narrative events and puzzle events. A puzzle can define:

- Its turn number.
- The keywords required for a successful answer.
- Success and failure responses.
- Hints.
- A maximum number of failed attempts.
- A temporary penalty or cooldown.
- Evidence to unlock.
- Notifications or narrative events that should follow success.

Players answer using a turn-based format such as:

```text
T1: keyword or phrase
```

The game engine normalizes the response and checks whether all configured solution keywords are present. This allows the story to accept a short, focused answer while keeping progression controlled by the case data.

## Technical purpose

From a software perspective, the app is a reusable framework for a scripted investigation game:

- Vue components provide the mobile phone interface.
- Composables isolate game systems such as saving, puzzle evaluation, phone calls, documents, notifications, and message scheduling.
- JSON files define the contacts, story timelines, puzzles, responses, and evidence metadata.
- Static assets provide the visual and document evidence.
- Browser `localStorage` preserves the player's progress without requiring a server or account.

This separation means the interface and game engine can support additional cases by changing or extending the story data rather than rebuilding the application from scratch.

## Intended outcome

By the end of the experience, the player should have followed the case from its initial clues through a chain of conversations and discoveries, assembled the relevant evidence, and reached the story's final resolution.

The app succeeds when the player feels that the conclusion was earned through observation, communication, and deduction.

## Current scope

The current version is a self-contained, browser-based single-player experience. It does not include:

- A backend or multiplayer mode.
- User accounts or cloud synchronization.
- Dynamically generated conversations.
- A general-purpose case editor in the UI.

Story content is currently bundled with the application, and the in-game interface is primarily in Italian.
