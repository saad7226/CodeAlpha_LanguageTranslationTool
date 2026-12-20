# Lingua — Language Translation Tool

A polished, responsive language translation web app created for CodeAlpha Artificial Intelligence Internship Task 1.

Suggested GitHub repository name: `CodeAlpha_LanguageTranslationTool`.

## Features

- Source and target language selection
- Automatic source-language detection
- Text translation through MyMemory's public translation API
- Swap languages, character limit, copy, and text-to-speech
- Translation history saved locally in the browser
- Light and dark themes
- Responsive and keyboard-accessible interface
- Loading and error states

## Run locally

Open `index.html` in a modern browser, or start a local server:

```bash
python -m http.server 8080
```

Then visit `http://localhost:8080`.

## API

The app uses MyMemory's public endpoint, so no API key is required for basic use:

`https://api.mymemory.translated.net/get?q=TEXT&langpair=SOURCE|TARGET`

MyMemory is publicly available, rate-limited, and may require attribution for commercial use. For production use, replace `translateText()` in `app.js` with Google Cloud Translation or Microsoft Translator and keep API credentials on a secure backend. Never expose a paid API key in browser JavaScript.

## Tech stack

- HTML5
- CSS3
- Vanilla JavaScript
- Web Speech API
- MyMemory Translation API
