# French app kit, for Claude

Use this to add lessons or change the French trainer app. `index.html` is the app, `lessons.js` the lessons, `sounds.js` the pronunciation course and ear-training pairs, `audio.js` the recorded speech.

## Add a lesson

1. Add an object to `lessons.js` in the same shape, with a new id such as `d8`.
2. Make its audio (below), or skip that: the app then uses the device's French voice.
3. Run `python3 build.py` beside these files. It writes `pwa/` (the installable app) and `French trainer.html` (the single offline file). It needs Pillow. Add the new bus track to the list in the `sw.js` part, and raise the cache name `fr-v2`.
4. Update the online app at the link in the handover file with the changed files only. Keep its capabilities: db, sample, tts, dictation.

Keep existing lesson ids, because saved progress uses them.

## Make audio

`gen.py` expects Linux, Node, ffmpeg, espeak-ng and the Python packages `sherpa-onnx==1.13.8`, `soundfile`, `numpy` and `praat-parselmouth`. Version 2 of sherpa-onnx cannot read French text by itself.

Models, from the k2-fsa/sherpa-onnx GitHub releases:

- `tts-models`: `vits-piper-fr_FR-siwis-medium` (unpacked to `siwis`), `vits-piper-en_US-ljspeech-medium` and `vits-piper-fr_FR-upmc-medium` (unpacked to `x-<name>`)
- `asr-models`: `sherpa-onnx-whisper-small`, to check the speech

Paths are set by `T` at the top of `gen.py`. It regenerates every clip, so for a few new lines reuse its functions and add only the new keys. The last takes of some words (café, bureau, au, seau, avez, allez, parlez, letter names) were chosen by hand-tuned retakes, so keep those from `audio.js`.

For single words, several takes are made and the one whose vowel formants are closest to the target is kept. Voice two is voice one lowered, because the free male voices blurred u and ou.

Voice credit: SIWIS French Speech Synthesis Database, University of Edinburgh, CC BY 4.0.
