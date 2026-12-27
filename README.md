# Flipdle | فلیپدل

Flipdle is a daily Persian word puzzle in development. Solve the front word, flip the board, then solve the back word. Both faces read right to left. The planned static game will live at https://xemadp.github.io/flipdle/. The local Model Context Protocol server lets development tools try word rules independently of the browser.

## Play locally

Run `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs` and open http://127.0.0.1:8000/. The browser needs no MCP connection or build step.

Each face has five guesses. Flip freely, even halfway through typing. Progress stays in this browser until midnight in Tehran. The initial version accepts any five supported Persian letters. Answers come from a handwritten pool. Sharing copies only the score patterns and page URL.

نمونهٔ بازی با پاسخ‌های «باران» و «آسمان»

روی صفحه «ستاره» را حدس بزن و بعد «باران» را وارد کن. صفحه را برگردان و «آسمان» را ثبت کن. با دو حدس در رو و یک حدس در پشت برنده شدی.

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

See [TODO.md](TODO.md) for milestones and [AGENTS.md](AGENTS.md) for workspace navigation.
