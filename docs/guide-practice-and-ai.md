# Practice Routines, Progress Tracking, and AI Study Moves

This guide shows how to build a personal endgame study routine with the Chess Endgame Explorer, record your progress locally in `localStorage`, and optionally use a local AI endpoint (Ollama or any OpenAI‑compatible service) to get study move suggestions. All features work offline unless you explicitly enable the AI panel.

## Table of Contents

1. [The Curated Practice Positions](#the-curated-practice-positions)
2. [Loading a Practice Position](#loading-a-practice-position)
3. [Tracking Your Progress with localStorage](#tracking-your-progress-with-localstorage)
4. [Resetting and Inspecting Your Progress](#resetting-and-inspecting-your-progress)
5. [Adding Your Own Practice Positions](#adding-your-own-practice-positions)
6. [Configuring AI Study Move Suggestions](#configuring-ai-study-move-suggestions)
7. [How the AI Request Works (Request Flow)](#how-the-ai-request-works-request-flow)
8. [Troubleshooting AI Suggestions](#troubleshooting-ai-suggestions)
9. [Privacy and Offline Guarantees](#privacy-and-offline-guarantees)
10. [Building a Weekly Study Schedule](#building-a-weekly-study-schedule)
11. [Summary Checklist](#summary-checklist)

## The Curated Practice Positions

The app ships with five fundamental endgames. Each one appears as an entry in the **Practice Position** dropdown. Selecting an entry and clicking **Load Practice** populates the FEN input field, renders the board, and shows the engine's analysis (side to move, distance to mate, best moves).

### Position 1 — King + Queen vs King (`K+Q vs K`)

FEN: `8/8/8/8/8/8/8/KQ6 w - - 0 1`

White king on a1, white queen on b1, black king on h8. This is the classic quickest forced mate in chess: white delivers mate in one move (`Qh7#`). After loading, the engine reports **Mate in 1 move** and lists `b1h7` as the best move. Use this position to practice recognizing when a queen alone can corner a bare king.

### Position 2 — King + Rook vs King (`K+R vs K`)

FEN: `8/8/8/8/8/8/8/KR6 w - - 0 1`

White king on a1, white rook on b1, black king on h8. The rook can drive the enemy king to the edge of the board by cutting off ranks and files. With the white king far away, the forced mate may take more than 4 plies; at depth 4 the engine might report **unknown**. Increase the search depth to 6 or 8 (or wait longer) to see the forced distance.

### Position 3 — King + Bishop + Knight vs King (`K+B+N vs K`)

FEN: `8/8/8/8/8/8/8/KBN5 w - - 0 1`

One of the most famous checkmating patterns: bishop and knight together force a mate, but they must cooperate carefully because the bishops control opposite colors. This endgame commonly takes around 8–10 plies. Expect **unknown** at depth 4; deeper search reveals the mate distance.

### Position 4 — King + Two Bishops vs King (`K+2B vs K`)

FEN: `8/8/8/8/8/8/8/KBB5 w - - 0 1`

Two bishops vs a bare king is a forced win. The bishops work together to push the enemy king toward a corner and deliver mate along the edge. This pattern is easier than bishop+knight but still requires correct king placement to avoid stalemate.

### Position 5 — King + Pawn vs King (`K+P vs K`)

FEN: `8/8/8/8/8/8/8/KP6 w - - 0 1`

White king on a1, white pawn on a2, black king on h8. The pawn must advance and promote, supported by the king, to deliver mate. This position teaches opposition, zugzwang, and promotion tactics.

## Loading a Practice Position

1. Click the **Practice Position** dropdown.
2. Choose a position (e.g., "K+Q vs K").
3. Click **Load Practice**. The FEN box updates automatically with the selected FEN.
4. The board renders the pieces. The info panel shows **Side to Move**, **Distance to Mate**, and **Best Moves**.
5. Adjust **DTM Search Depth** if needed and click **Find Mate** to see a deeper mate distance.

You can switch between positions repeatedly; each load replaces the previous position in the board and info panel.

## Tracking Your Progress with localStorage

Below the board is the **Practice Progress** section. It displays a list of positions you have marked as studied. Each entry shows the position name and the FEN string.

### How It Works

- When you load a practice position and click **Toggle Progress**, the app reads `localStorage` for the key `chess-endgame-progress`.
- The stored value is a JSON array of FEN strings (e.g., `["8/8/8/8/8/8/8/KQ6 w - - 0 1", ...]`).
- If the current FEN is already in the array, clicking **Toggle Progress** removes it; otherwise it appends the FEN.
- The list is re‑rendered immediately. Positions in your progress list appear with a green **Done** badge and bold text; unvisited positions appear plain.

This data never leaves your browser. It is stored in `localStorage`, which persists across page reloads and browser restarts — as long as you use the same browser profile and do not clear site data.

## Resetting and Inspecting Your Progress

To clear all progress:

1. Open your browser's developer tools (F12 or right‑click → Inspect).
2. Go to the **Console** tab.
3. Type `localStorage.removeItem('chess-endgame-progress')` and press Enter.
4. Refresh the page; the progress list will be empty.

Alternatively, click **Toggle Progress** repeatedly for each entry until none remain.

To inspect your current progress in the console:

```js
JSON.parse(localStorage.getItem('chess-endgame-progress') || '[]')
```

## Adding Your Own Practice Positions

You can extend the practice list without touching the build system:

1. Open `js/app.js` in a text editor.
2. Locate the `practicePositions` array near the top of the file.
3. Add entries of the form `{ name: 'Your Label', fen: 'your-FEN-here' }`.

Example:

```js
const practicePositions = [
  { name: 'K+Q vs K', fen: '8/8/8/8/8/8/8/KQ6 w - - 0 1' },
  { name: 'My Custom Position', fen: '4k3/8/8/4Q3/8/8/8/4K3 w - - 0 1' },
  ...
]
```

4. Save and reload the page. Your new position appears at the bottom of the dropdown. Progress tracking works for custom positions exactly like built‑in ones.

## Configuring AI Study Move Suggestions

The AI panel is collapsed by default. Click **AI Study Move Suggestions** to expand it.

### Endpoint URL

The default is `http://localhost:11434/v1/chat/completions`, which matches a typical local **Ollama** installation running the OpenAI‑compatible chat endpoint. If you run Ollama on a different port or machine, adjust accordingly:

- `http://127.0.0.1:11434/v1/chat/completions` (same machine)
- `http://my-server:11434/v1/chat/completions` (local network)

Any OpenAI‑compatible chat completions endpoint works: LM Studio, Text Generation WebUI, vLLM, etc.

### Model

Enter the model identifier exposed by your server (e.g., `llama3`, `mistral`, `codellama`). If unsure, start Ollama and run `ollama list` to see available models.

### Using the Button

1. Load a position (via FEN input or Practice dropdown).
2. Click **Suggest Study Move**.
3. The app sends a request and displays the model's reply in the **AI Output** box beneath the settings panel.

If the field is empty or the server is unreachable, the output box shows an error message; the rest of the app remains fully usable offline.

## How the AI Request Works (Request Flow)

When you click **Suggest Study Move**, the app:

1. Reads the current FEN from the input box and the side to move from the info panel.
2. Builds this prompt:

```
Given the chess position FEN <fen>, suggest the best study move for white. Return only the move in algebraic notation, e.g., e4.
```

3. Sends a POST request to `{endpoint}` with header `Content-Type: application/json` and body:

```json
{
  "model": "<your-model>",
  "messages": [
    { "role": "user", "content": "Given the chess position FEN 8/8/8/8/8/8/8/KQ6 w - - 0 1, suggest the best study move for white. Return only the move in algebraic notation, e.g., e4." }
  ]
}
```

4. Parses the JSON response and extracts `choices[0].message.content`.
5. Displays that text as the suggested study move.

You can compare the AI suggestion with the engine's own **Best Moves** list. If both recommend the same move, you have strong confirmation. If they differ, consider investigating why — the model may see deeper tactics that the explorer's depth‑limited engine cannot prove within 4 plies.

## Troubleshooting AI Suggestions

| Symptom | Cause | Fix |
|---------|-------|-----|
| `Error: Failed to fetch` | Endpoint not running (Ollama stopped) | Start Ollama (`ollama serve`) or verify the URL. |
| `404 Not Found` | Wrong endpoint path | Ensure URL ends in `/v1/chat/completions`. |
| `401 Unauthorized` | Token required by some servers | Remove `Authorization` headers — the app does not send tokens; use a server that accepts unauthenticated local requests. |
| Output shows raw JSON / model refused | Model followed different instructions | Try a different model or refine the prompt in `js/app.js`. |
| No output at all | Empty endpoint/model fields | Fill both fields before clicking the button. |

## Privacy and Offline Guarantees

- **Optional AI**: The AI panel does nothing unless you click **Suggest Study Move**. Leaving fields blank means zero network traffic.
- **localStorage**: Your progress list is stored only on your device. No telemetry, no analytics, no cloud sync.
- **No CDN**: The HTML/CSS/JS bundle is self‑contained. The page works after `python3 -m http.server` or direct file open (with module flag).
- **No API keys**: Nothing is logged or transmitted unless you explicitly initiate an AI request.

## Building a Weekly Study Schedule

A simple routine to internalize these endgames:

| Day | Activity | Position |
|-----|----------|----------|
| Mon | Load K+Q vs K; click Find Mate; play out Qh7# twice on a physical board | K+Q vs K |
| Tue | Load K+R vs K; practice pushing king to edge manually | K+R vs K |
| Wed | Load K+B+N vs K; study bishop‑knight coordination | K+B+N vs K |
| Thu | Load K+2B vs K; compare with bishop+knight | K+2B vs K |
| Fri | Load K+P vs K; practice pawn promotion and opposition | K+P vs K |
| Sat | Review all five positions; click **Toggle Progress** on each after you feel confident | All |
| Sun | Rest or add a custom position from a puzzle source | Custom |

Mark each position **Done** in the progress list when you can win it without help. Return monthly to verify retention.

## Summary Checklist

- [ ] Load each of the five practice positions at least once.
- [ ] Use **Find Mate** to verify the engine's distance‑to‑mate output.
- [ ] Click **Toggle Progress** to record studied positions.
- [ ] Inspect your progress in `localStorage` via the console.
- [ ] (Optional) Start Ollama, set endpoint/model, and click **Suggest Study Move**.
- [ ] Add a custom FEN to `practicePositions` in `js/app.js` if desired.

You now have a complete, offline‑first endgame training tool with built‑in progress tracking and optional AI assistance. Practice regularly, record your progress, and enjoy the fundamental endgames.

---

**Related Documentation**

- **[Guide 1: Getting Started](./guide-getting-started.md)** — installation and basic usage.
- **[Guide 2: Endgame Fundamentals](./guide-endgame-fundamentals.md)** — engine internals, mate search, evaluation.
- **[README](../README.md)** — project structure and test commands.
- **[IDEA.md](../idea.md)** — original specification.