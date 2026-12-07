// Dialogue line box: speaker name, typewriter text, optional clickable choices.
// Lines queue up; a click first completes the typewriter, then advances. Esc closes.

import { S } from './config.js';
import { sfx } from './audio.js';

const statusEl = () => document.getElementById('status');

/** Queue one line. choices: [{label, fn}] shown after the text finishes typing. */
export function say(speaker, text, choices = null) {
  S.queue.push({ speaker, text, choices });
  if (!S.dialogue) next();
}

export function sayMany(lines) { for (const [sp, tx] of lines) say(sp, tx); }

function next() {
  S.dialogue = S.queue.shift() || null;
  if (S.dialogue) {
    S.dialogue.shown = 0;
    const el = statusEl(); if (el) el.textContent = `${S.dialogue.speaker}: ${S.dialogue.text}`;
  }
}

export function updateDialogue(dt) {
  const d = S.dialogue;
  if (d && d.shown < d.text.length) d.shown = Math.min(d.text.length, d.shown + dt * 55);
}

export function dialogueDoneTyping() {
  return S.dialogue && S.dialogue.shown >= S.dialogue.text.length;
}

/** Advance on click. Returns true if the click was consumed by dialogue. */
export function advanceDialogue() {
  const d = S.dialogue;
  if (!d) return false;
  if (d.shown < d.text.length) { d.shown = d.text.length; return true; }
  if (d.choices) return true; // must pick a choice (or Esc)
  sfx.click();
  next();
  return true;
}

export function chooseDialogue(i) {
  const d = S.dialogue;
  if (!d || !d.choices || !d.choices[i]) return;
  const fn = d.choices[i].fn;
  S.dialogue = null;
  sfx.click();
  if (fn) fn();
  if (!S.dialogue) next();
}

export function closeDialogue() {
  S.dialogue = null;
  S.queue.length = 0;
}
