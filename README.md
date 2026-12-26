# French trainer

A French course for an English speaker, from zero to the end of A1, on the way to TCF Canada or TEF Canada at NCLC 7. It trains listening, reading, writing and speaking together, because the exam needs all four.

## Two versions, one course

| | Online, inside Claude | Phone app (this site) |
|---|---|---|
| Works with no signal | No | Yes, after the audio is saved once |
| 24 lessons, sounds, words, numbers, audio lessons | Yes | Yes |
| Speaking check | Yes, in Chrome or the Claude desktop app | Yes, in Chrome with a signal. Without one: record and compare |
| Conversation, role-play, exam tasks, corrections | Yes | No |

Progress moves between them on the **Me** screen: the online version makes a link that opens the phone app, and the phone app makes a code to paste online.

## Install on the phone

Open https://alih999.github.io/French-Trainer/ in Chrome, then choose **Install app**. In **Practise**, **Audio lessons**, tap **Save all audio on this phone** once, on Wi-Fi.

## What is inside

- **Today**: a short plan for where you are (bus, work, home, free time) and one Start button.
- **Learn**: 16 sounds with a moving mouth, then 24 lessons. Each has five stops: Learn, Listen, Read, Write, Speak.
- **Practise**: word reviews, numbers by ear, ear training, your own mistakes, checkpoints, audio lessons.
- **Tutor** (online): Claude talks, corrects and sets exam tasks.
- **Me**: level by score, streak, mistakes, a report for a teacher, settings.

Words are scheduled with FSRS-6. A mistake comes back once in the same session and again later under My mistakes.

## Files

No framework and no build step for the app itself: open `index.html` through any local web server.

- `js/data/`: lessons, sounds, book map, pictures, phonetics, and the index of recordings
- `js/core.js` progress and scheduler, `audio.js`, `speech.js`, `ai.js`, `art.js` drawings, `exercises.js`, `session.js`, `views.js` screens, `app.js` buttons and syncing
- `voice/` one MP3 pack per lesson, `bus/` hands-free tracks
- `tools/build-pwa.js` makes the installable app in `pwa/`. GitHub Actions runs it on every push to `main`
- `tests/`: `node --test tests/data.test.js`; with Playwright, `tests/walk.js`, `tests/online.js`, `tests/sync.js` and `tests/offline.js`

Never add the textbook, its audio, or personal data here: this repository is public. `KIT.md` explains how to add lessons.

## Credits

Pictures: OpenMoji, CC BY-SA 4.0. Recorded French: Kokoro (Apache 2.0) and Piper voices, based on the SIWIS French Speech Synthesis Database, University of Edinburgh, CC BY 4.0, and the Piper "tom" voice. Phonetics: eSpeak NG. Fonts: Lexend, Figtree and Noto Sans, SIL Open Font License.
