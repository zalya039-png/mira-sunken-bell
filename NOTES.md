# Mira and the Sunken Bell — notes

Original point-and-click adventure. Plain static files under `game/` (index.html + ES modules in
`game/src/`), no network, no external assets/fonts/libraries. Play offline in desktop Chrome:
`node serve.ts`, then open http://localhost:8080.

## Controls
- Click floor to walk; click a hotspot (sparkle marks usable things) and Mira walks there, then interacts.
- Verb bar: Examine / Use / Talk. Right-click cycles the verb (right-click an item to examine it,
  right-click with an item selected to put it away).
- Satchel (inventory) at the bottom: click an item to select it, then click a hotspot to use it there.
- Hovering shows a label like "Use brass key on workshop door".
- Keyboard: Tab / Shift+Tab cycles hotspots, Enter interacts (or advances dialogue), H hint,
  Esc closes dialogue / deselects, M mute, 1/2/3 pick a verb.
- Dialogue: click to complete the typewriter, click again to advance; choices are clickable.
- Sound: synthesized WebAudio waves + chimes/bell, starts after the first click; speaker button or M mutes.

## Walkthrough (spoilers)
1. Talk to Old Tam the ferryman — the bell rope is rotted and the harbor lamp is dry.
2. Use the weathered crate on the pier → brass key.
3. Select the brass key, click the workshop door → unlocked, enter.
4. Take the coil of rope, an empty oil can from the shelf, and open the tool drawer → flint striker.
5. Back to the pier, through the greenhouse gate (right). Pick a sunpetal bloom.
6. Use the oil press (carrying bloom + empty can) → full oil can.
7. On the pier: select the full oil can, click the harbor lamp. Then select the flint striker, click the lamp → lit.
8. Select the new bell rope, click the harbor bell → rope fitted.
9. Use the harbor bell → ending, with time + hints-used stats and Play again.

Wrong item/hotspot pairings get refusal lines; every hotspot has Examine text; the objective line
(top-left) always names the current goal; H gives progressive hints per puzzle step.

## Screenshot staging
`?shot=cover|workshop|dialogue|ending` (see shots.json) stages deterministic scenes.
Cover shows the pier at dusk, Mira, Old Tam, the lit lamp and bell hotspots with sparkles,
a dialogue line, and a satchel holding the rope + flint striker.

## Tests run
- `node --check` on all 10 `game/src/*.js` modules: OK.
- Headless puzzle-chain simulation in Node (stubbed document, driving puzzles.interact through
  talk → key → unlock → rope/can/striker → petal → press → oil lamp → light lamp → fit rope →
  ring bell): reached the ending hook; refusal, examine and hint paths also exercised.
- Served with `node serve.ts --port 8907` (HTTP 200) and took 4 real headless-Chromium
  screenshots at 1280x720, converted to JPEG quality 80 (79–93 KiB each, under the 256 KiB cap);
  all four read back as images and staging fixed (dialogue box shrunk so Mira stays visible).
- `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`: wrote out/dossier.json plus out/game/
  and out/screenshots/ copies (out/ removed afterwards; it is build output, not source).
