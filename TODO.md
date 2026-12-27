# Flipdle development plan

## 01 · Local development tools
- [x] Set up the ICM workspace and link checker.
- [x] Implement and [test](server/check.md) both [MCP tools](README.md) over stdio.
- [ ] Verify discovery and one Persian call in a real MCP client.

## 02 · Persian puzzles
- [x] Select two distinct Persian answers per day. Define the daily reset time and test the date boundary.
- [x] Decide word length, whether attempts are shared and when players can flip. Write a complete sample round in Persian.
- [ ] Review آ, hamza forms, diacritics and half-spaces against sample words. Add tests for accepted and rejected spellings.
- [ ] Curate separate answer and guess lists with documented reuse rights. Check for normalized duplicates and require every answer to be a valid guess.

## 03 · Static game
- [x] Add a board flip control. Reverse each shared guess on the opposite face and score both. Drag to rotate and snap to either face. Keep Persian letters in reading order and require both answers for a win.
- [x] Build a mobile-first Persian interface with lang=fa and dir=rtl. Support touch and physical keyboards, deletion and submission.
- [x] Reuse the [word rules](docs/words.mjs) in the browser. Show letter feedback with text or symbols as well as color.
- [x] Test a win, loss, invalid guess, repeated letters and flip behavior on mobile and desktop. Verify the first letter appears on the right.

## 04 · GitHub Pages
- [x] Prepare a static artifact containing only game assets and browser modules. Use relative URLs and test under /flipdle/ without a running MCP server.
- [x] Configure Pages for xemadp/flipdle and deploy the tested artifact from master.
- [x] Open the [published path](https://xemadp.github.io/flipdle/), refresh and finish a round. Check for missing assets and console errors.
