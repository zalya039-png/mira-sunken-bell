// Input: mouse (walk / hotspot / verb bar / inventory / dialogue choices), right-click verb
// cycling, and keyboard (Tab cycles hotspots, Enter interacts, H hint, Esc, M mute).

import { S, W, H, SCENE_H, HOTSPOTS, ITEMS } from './config.js';
import { verbRects, hintRect, muteRect, startRect, againRect, itemRects, choiceRects } from './render.js';
import { interact, giveHint } from './puzzles.js';
import { say, advanceDialogue, chooseDialogue, closeDialogue, dialogueDoneTyping } from './dialogue.js';
import { ensureAudio, setMuted, sfx } from './audio.js';

export const hooks = { start: () => {}, restart: () => {} };
const VERBS = ['examine', 'use', 'talk'];
const inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

function hotspotAt(x, y) {
  if (y > SCENE_H) return null;
  // smallest containing hotspot wins, so nested props beat big background areas
  let best = null;
  for (const h of HOTSPOTS[S.scene]) {
    if (inRect(x, y, h) && (!best || h.w * h.h < best.w * best.h)) best = h;
  }
  return best;
}

function walkTo(x, y, pending = null) {
  const m = S.mira;
  m.tx = Math.max(50, Math.min(W - 50, x));
  m.ty = Math.max(430, Math.min(548, y));
  m.pending = pending;
}

function activateHotspot(hs) {
  walkTo(hs.walk[0], hs.walk[1], () => interact(hs));
}

export function attachInput(canvas) {
  const pos = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
  };

  canvas.addEventListener('mousemove', (e) => {
    const { x, y } = pos(e);
    S.hover = S.mode === 'play' && !S.dialogue ? hotspotAt(x, y) : null;
    const ir = itemRects().find((r) => inRect(x, y, r));
    S.hoverItem = S.mode === 'play' && ir ? ir.id : null;
    canvas.style.cursor = (S.hover || S.hoverItem || y > SCENE_H) ? 'pointer' : 'default';
  });

  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    ensureAudio();
    if (S.mode !== 'play') return;
    const { x, y } = pos(e);
    const ir = itemRects().find((r) => inRect(x, y, r));
    if (ir) { say('Mira', ITEMS[ir.id].examine); return; }
    if (S.selected) { S.selected = null; sfx.click(); return; }
    S.verb = VERBS[(VERBS.indexOf(S.verb) + 1) % VERBS.length];
    sfx.click();
  });

  canvas.addEventListener('click', (e) => {
    ensureAudio();
    canvas.focus();
    const { x, y } = pos(e);
    if (S.mode === 'title') {
      if (inRect(x, y, startRect)) hooks.start();
      return;
    }
    if (S.mode === 'ending') {
      if (inRect(x, y, againRect)) hooks.restart();
      return;
    }
    if (inRect(x, y, muteRect)) { setMuted(!S.muted); return; }
    // dialogue choices first, then advance
    if (S.dialogue) {
      const ch = choiceRects().find((r) => inRect(x, y, r));
      if (ch) { chooseDialogue(ch.i); return; }
      if (y <= SCENE_H) { advanceDialogue(); return; }
    }
    // verb bar / hint / inventory
    const vb = verbRects.find((r) => inRect(x, y, r));
    if (vb) { S.verb = vb.verb; S.selected = null; sfx.click(); return; }
    if (inRect(x, y, hintRect)) { if (!S.dialogue) giveHint(); return; }
    const ir = itemRects().find((r) => inRect(x, y, r));
    if (ir) {
      S.selected = S.selected === ir.id ? null : ir.id;
      if (S.selected) S.verb = 'use';
      sfx.click();
      return;
    }
    if (y > SCENE_H) return;
    const hs = hotspotAt(x, y);
    if (hs) activateHotspot(hs);
    else walkTo(x, Math.max(y, 455));
  });

  canvas.addEventListener('keydown', (e) => {
    ensureAudio();
    if (S.mode === 'title' && (e.key === 'Enter' || e.key === ' ')) { hooks.start(); return; }
    if (S.mode === 'ending' && e.key === 'Enter') { hooks.restart(); return; }
    if (S.mode !== 'play') return;
    if (e.key === 'Escape') { closeDialogue(); S.selected = null; return; }
    if (e.key === 'h' || e.key === 'H') { if (!S.dialogue) giveHint(); return; }
    if (e.key === 'm' || e.key === 'M') { setMuted(!S.muted); return; }
    if (e.key === 'Tab') {
      e.preventDefault();
      const list = HOTSPOTS[S.scene];
      S.tabIndex = (S.tabIndex + (e.shiftKey ? -1 : 1) + list.length) % list.length;
      S.hover = list[S.tabIndex];
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (S.dialogue) {
        if (dialogueDoneTyping() && S.dialogue.choices) chooseDialogue(0);
        else advanceDialogue();
      } else if (S.hover) activateHotspot(S.hover);
    }
    const vi = ['1', '2', '3'].indexOf(e.key);
    if (vi >= 0) { S.verb = VERBS[vi]; S.selected = null; }
  });
}
