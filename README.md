# Chess Endgame Explorer

A local-first static web app for chess learners exploring fundamental endgames via interactive position probes and best-move displays. Shows distance to mate and practice positions; progress saved in localStorage. Optional configurable OpenAI-compatible endpoint (default Ollama) suggests study moves.

No CDN, no cloud, no external game assets. All logic runs offline in your browser.

## Features

- **FEN Position Probe**: Load any position by FEN string and see legal moves, best moves, and distance to mate.
- **Curated Practice Positions**: Five fundamental endgames (K+Q vs K, K+R vs K, K+B+N vs K, K+2B vs K, K+P vs K).
- **Mate Search**: Built-in chess engine finds forced checkmate up to a configurable search depth.
- **Best Move Display**: Material-based move ordering shows top candidate moves.
- **Progress Tracking**: LocalStorage remembers which practice positions you've studied.
- **Optional AI Suggestions**: Configure an OpenAI-compatible endpoint (e.g., Ollama) to request study move hints.
- **Fully Offline**: Single HTML/JS/CSS bundle — no network required unless you enable AI suggestions.

## Usage

Run a local static server and open in your browser:

```bash
# From the project directory
python3 -m http.server 8080
# Then open http://localhost:8080 in your browser
```

Or open `index.html` directly (some browsers block ES modules on `file://`; a local server avoids this).

### Running Tests

```bash
# Install nothing — uses Node's built-in test runner
node --test tests/engine.test.js
```

Expected output: all 6 tests pass.

### Configuring AI Move Suggestions

1. Click **AI Study Move Suggestions** to expand the panel.
2. Set **Endpoint URL** (default `http://localhost:11434/v1/chat/completions` for Ollama) and **Model** (e.g., `llama3`).
3. Load a position, then click **Suggest Study Move**.
4. The app sends a chat completion request to the endpoint and displays the suggested move.

Requires a running Ollama server or any OpenAI-compatible API. If the endpoint is unreachable, an error is shown — the app remains fully usable offline without it.

## Project Structure

```
├── index.html          # Main page
├── css/style.css       # Styling
├── js/engine.js        # Chess engine (FEN, legal moves, mate search, evaluation)
├── js/app.js           # UI logic (board rendering, localStorage, AI requests)
├── tests/engine.test.js# Unit tests (Node)
├── docs/               # Guides (≥3000 words each)
│   ├── guide-getting-started.md
│   ├── guide-endgame-fundamentals.md
│   └── guide-practice-and-ai.md
├── LICENSE             # MIT License
├── idea.md             # Quality-gate idea specification
└── STATUS.md           # Build verification summary
```

## Credits

Copyright (c) 2026 Asdale Dynamics, LLC

MIT License — see [LICENSE](LICENSE).