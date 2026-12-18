# UTOPIA English Garden

A quiet, companionable English vocabulary study app inspired by the supplied character reference.

## Run

This build has no package or build-tool dependencies. Open index.html in a modern browser. The app stores learning progress in IndexedDB on the current browser and device.

If a browser is configured to block local-file storage, serve this folder with any static HTTP server and open its local address instead.

## Included

- Home dashboard with daily goal, progress, recent words, streak, and companion state
- Ten structured sample words with American pronunciations, Chinese meanings, natural collocations, dialogue, examples, expressions, and synonym notes
- American audio lookup through a public dictionary endpoint when available, with built-in browser speech as a fallback
- Wordbook search and filters for new, learning, and mastered words
- Daily check-in calendar, editable word goal, learning streak, and study statistics
- Focus timer with recorded study time
- Responsive desktop sidebar and mobile bottom navigation
- Randomly selected companion on each site entry, with a soft blue daytime theme for the blue-haired character and the original pink-white theme for the pink-haired character; grayscale night mode; right-panel text-size control; editable local username; and automatically cropped profile avatars
- JSON wordbook import with validation and IndexedDB persistence
- Local IndexedDB persistence with a browser storage fallback

## Project layout

- index.html – app shell and settings dialog
- styles.css – responsive visual system and page styles
- src/app.js – navigation, rendering, and interaction logic
- src/copy.js – copy supplied in 文案待填写.md
- src/data.js – the ten sample vocabulary records
- src/db.js – local persistence
- src/services/dictionary.js – optional audio lookup adapter
- dictionary-template.json – importable example and schema
- 文案待填写.md – editable inventory of page copy
- assets/characters/default.png – quiet reading state
- assets/characters/studying.png – focused study state
- assets/characters/resting.png – sleepy rest state
- assets/characters/celebrating.png – completed-goal celebration
- assets/characters/streak.png – streak celebration
- assets/characters/blue-default.png – blue-haired companion reading
- assets/characters/blue-studying.png – blue-haired companion studying
- assets/characters/blue-resting.png – blue-haired companion resting
- assets/characters/blue-celebrating.png – blue-haired companion celebrating
- assets/characters/blue-streak.png – blue-haired companion streak celebration
- assets/companion-reference.png – original visual reference sheet

The app is dependency-free so it can run directly in this workspace. The brief prefers React, TypeScript, and Vite; those tools are not installed in the current environment, so this first implementation uses browser-native HTML, CSS, JavaScript, and IndexedDB. Its dictionary audio lookup is optional; when the service or network is unavailable, speech falls back to the browser voice and the bundled phonetic transcriptions remain available.

Each time the site is opened, it randomly chooses the original pink-accented companion or the blue-haired companion. The blue-haired companion uses the soft blue daytime interface, while the original companion keeps the pink-white interface; both use their own matching pose images. To replace a pose later, overwrite the matching filename under assets/characters; the app selects the file through one central companion component. Character artwork itself is not recolored by the theme.

To import vocabulary, open 我的单词本, choose 导入词典, and select a UTF-8 JSON file based on dictionary-template.json. The file has a short `说明` array and one complete `accomplish` record in the top-level `words` array. Day mode uses the original soft pink-white interface; night mode uses grayscale interface surfaces while keeping character artwork and uploaded photos in their original colors. The importer reads `words` (or a raw JSON array). The `image` field describes the word's native-language mental image and semantic focus beyond a direct Chinese gloss. Re-importing a word updates it; new words are added to the local wordbook.

## Data and service extension points

Each sample word in src/data.js follows a shared object shape: id, word, phonetic, part of speech, Chinese meaning, core word image, collocations, dialogue, natural example, expression notes, and synonym comparisons. Add or import records using that shape.

Pronunciation lookup is isolated in src/services/dictionary.js. It looks up only a single English word, prefers audio marked US, skips audio explicitly marked UK, GB, or AU, and caches the result for the current session. Keep the bundled American IPA transcription as the display value; the API is used only as an optional audio source.
