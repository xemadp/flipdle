# Flipdle | فلیپدل

Flipdle is a daily Persian word puzzle in development. Each guess scores against two answers, once in each direction. Both faces read right to left. The game is live at https://xemadp.github.io/flipdle/. The local Model Context Protocol server lets development tools try word rules independently of the browser.

## Play locally

Run `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs` and open http://127.0.0.1:8000/. The browser needs no MCP connection or build step.

Single gives seven guesses. Double gives nine shared guesses. Drag horizontally past the halfway point of the rotation and release to flip, or use the button. A guess entered on either face appears reversed on the other, even if the reversal is meaningless. Each mode saves progress separately in the browser. Daily puzzles change at midnight in Tehran. Unlimited puzzles stay until you select بازی جدید. Toggle دوتایی in either mode to solve four answers on two side-by-side boards. Flip each board independently. Each new guess appears as typed on both visible faces and reversed on both hidden faces. Each half of a split key shows feedback for the board on that side. Only the submitted face must contain a dictionary word. Daily answers come from a curated subset. Sharing copies only the score patterns and page URL.

نمونهٔ بازی با پاسخ‌های «باران» و «آسمان»

روی صفحه «باران» را ثبت کن. صفحه را برگردان تا «ناراب» را ببینی. حالا «آسمان» را ثبت کن. با دو حدس مشترک برنده شدی.

## Five-letter dictionary

Place [Hazm](https://github.com/roshan-research/hazm) words.dat in the repository root and run `node _tools/build-dictionary.mjs`, then `node --test server/*.test.mjs`. The source stays local. The generated [guess set](docs/data/guesses.mjs) ships with the [Hazm license](docs/data/HAZM-LICENSE.txt).

The builder normalizes the first tab-separated column with the same rules as the game, drops unsupported characters by rejecting the whole entry, and keeps distinct five-letter forms regardless of frequency or part of speech. Two existing answers, نواری and چشمان, are added explicitly. Edit the curated pool in [game.mjs](docs/game.mjs) separately to avoid picking rare dictionary entries as daily answers.

## Connect locally

Use Node.js 22 or newer. No packages are required. From the repository root, run the tests and optionally register the server with Codex.

```sh
node --test server/*.test.mjs
codex mcp add flipdle -- node "$PWD/server/main.mjs"
```

Other MCP clients can launch `node` with the absolute path to [main.mjs](server/main.mjs) as its sole argument over stdio. The server waits for JSON-RPC input. It has no HTTP endpoint.

## Tools

- **normalize_word** takes `{"word":"كيان"}` and returns `{"normalized":"کیان","length":4}`. It trims outer whitespace, maps Arabic kaf and yeh variants, strips tatweel, common vowel marks and half-spaces, and accepts only the base Persian alphabet plus آ. This checks characters only.
- **score_guess** takes `{"answer":"باران","guess":"بابار"}` and returns the normalized guess, marks in Persian reading order and a solved flag. Here the marks are `exact, exact, absent, exact, present`. Exact matches consume letters first. Both words must have equal normalized lengths.

See [TODO.md](TODO.md) for milestones.
