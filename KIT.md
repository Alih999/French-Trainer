# How to change the French trainer

For Claude, or anyone who edits the app.

## Add a lesson

1. Add an object to `js/data/lessons-2.js` in the same shape, with a new id. Keep existing ids: saved progress uses them. The third part of a vocabulary item is an emoji, which picks its picture.
2. New male speaker in a dialogue? Add the name to `js/data/speakers.js`.
3. Pictures: `npm i openmoji svgo` in some folder, then `NODE_PATH=<folder>/node_modules node tools/build-pics.js`.
4. Trick and example: add a line per word to `js/data/tricks.js`, record the sentences (see below), then run `tools/add-audio.py`.
5. Pronunciation to read: run `python tools/word-sounds.py` (needs `phonemizer` and `espeakng-loader`), then check the new words by eye. It writes `js/data/say.js`; `js/read.js` makes the English-style spelling from it. Put corrections in `FIX`.
6. Recordings: see below. Without them the app uses Claude's voice online, or the phone's French voice.
7. Run `node --test tests/data.test.js`. It says what is missing.
8. `node tools/build-pwa.js` builds the phone app. The online artifact takes the same files without `pwa/`, `tests/` and `tools/`; keep its capabilities: db, sample, tts, dictation.

## Rules, parts and pace

- `js/data/basics.js` holds the 11 rule steps. `before` says which lesson needs the rule. Each question names the card it belongs to. Rules come back for review through the word scheduler, under `r_<id>`.
- `VERBS`, in the same file, holds verb forms that are asked from memory, mixed. Each form needs a recording and an English line that no other form has. Finished sounds come back too, under `snd:<id>`.
- In a lesson, example number n must show rule number n. The Learn stop cuts the words into parts of at most five and saves each part as `d2-learn.1`.
- A drill has three parts: the sentence, the answer, and its English.
- Every word of the course needs a line in `js/data/gloss.js`: it is what a tap on the word shows.
- New recordings go into a new pack with `tools/add-pack.py`, so phones keep the audio they have.
- `newLimit` in `js/core.js` sets the new words a day (5, 8, then 10; none while more than 25 words wait). `weekGoal` sets the hours a week.

## Recordings

`node tools/voice-list.js > list.json` lists every text. What worked best, checked with Whisper small:

- **Sentences, woman**: Kokoro v1.0, voice `ff_siwis`, through the Python package `kokoro-onnx`, language `fr-fr`, speed 0.88. Kokoro inside sherpa-onnx reads French as English: do not use it.
- **Single words and numbers**: Piper `fr_FR-siwis-medium` (the same speaker), speed 0.7 to 0.9. Kokoro adds small noises to single words.
- **Very short sentences** (the word cards): Piper siwis again, speed 0.82. Kokoro blurs the first word. Whisper heard more of the Piper takes right, so make both and keep the better one.
- **Men**: Piper `fr_FR-tom-medium`, speed 0.88. Piper French needs `sherpa-onnx==1.13.8`; version 2 cannot read French text.
- **English in the audio lessons**: Kokoro `af_heart`, speed 0.95.

`tools/pack-audio.py` trims and levels the clips, joins them into `voice/`, writes `js/data/voice-index.js`, and with `--bus` builds the tracks. To replace one clip, the whole pack has to be written again, because the index holds byte positions.

The clips for sound pairs, letters and the words of lessons 1 to 7 were hand-picked for version 1. They live in the `snd`, `words` and `d1` to `d7` packs: cut them out of the packs again with the index if you rebuild.

## Saving the phone's progress online

`js/sync.js` runs only in the phone app. It writes `progress/app.json` in the owner's private journal: `saved` (time), `report` (text for a teacher) and `data` (the same object as `FT.S`). The owner makes a GitHub key for that one repository and pastes it under Me. The key lives in that phone's browser only: never put one in this repository, in a progress code or in a chat. The online version cannot reach GitHub: to join the two, merge `data` with its database document `progress/main`.

## Lessons from the chat

`node tools/chat-lesson.js lesson.json` turns a lesson given in the project chat into data for the app and a link. Opening the link on the phone adds the minutes, the words and the mistakes. The same date and summary count once. The format is at the top of the tool. Real lessons are personal: keep them out of this repository.

`node tests/phone.js` checks what goes wrong only on a phone: the open keyboard, the letter buttons, and a speech recogniser that stops early, repeats itself or hears nothing. It uses a pretend recogniser, so try the real one with Me > Check the microphone.
