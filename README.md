# Frontend Automatic Subtitle Generator

A browser-based React app that generates subtitles (SRT) from audio/video files using OpenAI's Whisper API. It supports batch processing, shows per-file progress, auto-chunks large files in the browser, and converts Simplified Chinese to Traditional Chinese (OpenCC). The UI is in Traditional Chinese.

## Features

- Batch processing for multiple audio/video files
- Whisper-1 transcription via OpenAI's Audio Transcription API (client-side fetch)
- Real-time per-file progress
- Approximate cost estimate based on duration (USD 0.006/min)
- Large file handling: auto-chunk when > 25 MB; chunk size = 120 s
- Simplified ➜ Traditional Chinese conversion using opencc-js
- One-click SRT export per file

## Tech Stack

- Frontend: React 19, Vite 7
- API: OpenAI Whisper (audio/transcriptions)
- Audio processing: Web Audio API (decode, slice, WAV encode)
- Utilities: opencc-js

## Prerequisites

- Node.js 18+ (LTS recommended)
- An OpenAI API key with sufficient credits
- A modern desktop browser (Chrome/Edge/Safari). Decoding support depends on your browser/OS.

## Installation

1. Clone and install

```bash
git clone https://github.com/KmingLyu/frontend-automatic-subtitle-generator.git
cd frontend-automatic-subtitle-generator
npm install
```

2. Run locally

```bash
npm run dev
```

Open the printed URL (Vite’s default is http://localhost:5173).

## Usage

1. Enter your OpenAI API key in the first field
2. (Optional) Enter a prompt to guide the model
3. Select one or more audio/video files
4. Click Start Recognition (“開始辨識”) to begin
5. Track progress per file; status text will update in real time
6. When done, an SRT file is automatically downloaded for each item

## File Support

- Common audio: MP3, WAV, M4A (AAC), etc.
- Common video: MP4, MOV, etc.
- Important: Actual support depends on your browser’s built-in decoders. If a format can’t be decoded, processing will fail for that file.
- Size handling: Files ≤ 25 MB upload directly. Larger files are decoded in the browser and sent as 120-second WAV chunks that are merged back into a single SRT.

## Cost Estimation

Displayed cost is an estimate using 0.006 USD per audio minute:

```
minutes = duration_seconds / 60
cost = minutes × 0.006
```

Note: Pricing can change. Refer to OpenAI’s current pricing for the latest rates.
Official pricing reference (pricing may change):

- English: https://openai.com/api/pricing#speech-to-text
- Chinese (Traditional): https://openai.com/zh-Hant/api/pricing/#speech-to-text

As of 2025-10-04, this project’s estimator uses $0.006/min. Please verify the latest rate on the official pricing pages above before budgeting.

## Architecture Overview

- Components:
  - `ApiKeyInput` – API key field (masked)
  - `PromptInput` – optional guidance prompt
  - `FilePicker` – multi-file selection (accepts audio/_, video/_)
  - `FileList` + `ProgressBar` – status/progress per file
- Hook:
  - `useTranscription` – orchestrates the workflow, chunking, merging, and downloads
- Service:
  - `services/openai.js` – calls `POST /v1/audio/transcriptions` with model `whisper-1` and `response_format=srt`
- Utils:
  - `utils/audio.js` – duration probing, decode to AudioBuffer, 120s slicing, WAV encoding
  - `utils/srt.js` – merges chunk SRTs and adjusts timestamps

## Security & Privacy

- The API key is entered in the UI and used directly in the browser for requests to api.openai.com. It is not stored server-side by this app.
- Audio content (or generated WAV chunks) is sent to OpenAI for transcription. Do not use this app for sensitive material unless you’re comfortable with that data flow.
- For production deployment, consider adding a minimal backend proxy to protect the API key and enforce usage limits.

## Limitations & Notes

- Browser decoding: Only formats your browser can decode will work.
- Long files: Chunking reduces upload size but increases total requests and processing time.
- Keep tab open: Closing the tab interrupts processing and downloads.
- Whisper pricing/models: Model availability and pricing may change over time.

## Development

Scripts

- `npm run dev` – Start development server
- `npm run build` – Build for production
- `npm run preview` – Preview production build
- `npm run lint` – Run ESLint

Project Structure

```
src/
├── components/          # React components
├── hooks/               # Custom React hooks
├── services/            # API service functions
├── utils/               # Utility functions
├── App.jsx              # Main application component
└── main.jsx             # Application entry point
```

## License

No license file is provided. All rights reserved by the author. If you intend to use or distribute this project, please contact the author to discuss licensing.

## Author

Ke-Ming Lyu

- Email: keming0325@gmail.com
- GitHub: [KmingLyu](https://github.com/KmingLyu)

## Acknowledgments

- OpenAI for the Whisper API
- OpenCC for Chinese character conversion
- Vite for a fast dev experience
