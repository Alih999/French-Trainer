# French trainer

A phone-first French course that trains all four skills (listening, reading, writing, speaking), aimed at TEF Canada and TCF Canada, NCLC 7.

## Two ways to use it

| | Online (in Claude) | Installed app (this repository) |
|---|---|---|
| Where | The French trainer artifact on claude.ai | GitHub Pages, added to the phone's home screen |
| Works offline | No | Yes, after the first visit |
| Voice | Natural Claude voice, or the recordings | Recordings, or the phone's French voice |
| Speaking check, voice conversation, writing correction | Yes | No |
| Bus audio lessons | Yes | Yes, with the screen off |

Progress moves between the two with the progress code on the Me tab.

## What is inside

- **Today:** a plan for where you are (bus, work, home, free time), daily XP goal, streak and a weekly balance of the four skills.
- **Lessons:** Learn, Listen, Read, Write and Speak in each lesson.
- **Sounds:** 16 pronunciation steps with mouth pictures and an ear-training game.
- **Cards:** spaced repetition after 1, 3, 7, 14 and 30 days.
- **Bus:** audio lessons that play with the screen off.
- **Trainer (online):** talk by voice, role-play, stories, quizzes on your mistakes, exam-style tasks.

## Install on the phone

1. Make this repository public (Settings, then General, then Danger Zone, then Change visibility), or use GitHub Pro to keep it private. It holds no personal data.
2. Settings, then Pages: under Build and deployment choose **GitHub Actions**.
3. Every push to `main` builds and deploys the app (see `.github/workflows/pages.yml`).
4. Open the Pages address in Chrome on the phone, then choose **Install app** or **Add to Home screen**. Open it once online; after that it works offline.

A single offline file is also built at `french-trainer-offline.html` on the same site.

## Files

- `index.html`: the app. `lessons.js`: lessons. `sounds.js`: the pronunciation course. `audio.js` and `bus/`: recorded audio.
- `build.py`: builds `pwa/` and the single offline file. Raise the cache name `fr-v3` in it when files change.
- `gen.py`: makes the recorded audio. See `KIT.md`.

Never add the textbook or its PDF here.

## Credits

Pictures: OpenMoji (openmoji.org), CC BY-SA 4.0.

Recorded French: Piper voice from the SIWIS French Speech Synthesis Database, University of Edinburgh, CC BY 4.0. English: LJ Speech, public domain.
