# Manual check in your real Google Chrome

The automated browser suite uses Playwright's Chromium. It is **not** Google Chrome as installed on your PC and it is not a person playing.
Do this short checklist yourself in Chrome. Use an **Incognito window** (or a separate Chrome profile) so your real save is never touched.

1. Open `index.html` in an Incognito window (double-click, or drag the file into the window). Open DevTools (F12) -> Console. Keep it open.
2. The choose screen appears. Press the choose button once; try to press it again (it must stay locked). The start button must stay locked until you type a name.
3. Start. Let it run 20 seconds: no red errors in the Console, the cultivation numbers move, an event card appears sometimes. Pick an option each time.
4. Press **Thám hiểm** 5 times, **Thúc linh thảo** once, **Luyện đan** once. Each shows an animation and a result card with a picture; close each card.
5. Open the bag (Túi). Use a pill if you have one. Close it. Time must not run while the bag is open.
6. Press F5. The game must continue (same name, realm, items). Then in the Console run `localStorage.getItem('tutien_save_v2')`: it must print a long JSON text.
7. Test fixtures (optional): in the Console run
   `localStorage.setItem('tutien_save_v2', <paste the content of dev/fixtures/f03-pending-event-numeric.json as a quoted string>)` then press F5.
   A "bí cảnh" event card must appear. Repeat with `f05-injured-tam-ma.json` (hurt 2, fails 2) and `f10-corrupt-json.txt` (must start a new game, no error).
8. Close the Incognito window. Nothing remains in your normal profile.

Report any red Console line, broken picture, stuck overlay or lost progress, with the step number.
