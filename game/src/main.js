// Mira and the Sunken Bell — entry point. Wires state, input, puzzles and rendering,
// runs the frame loop, and handles scene fades plus the bell-ringing ending.

import { S, resetState } from './config.js';
import { render } from './render.js';
import { attachInput, hooks as inputHooks } from './input.js';
import { hooks as puzzleHooks } from './puzzles.js';
import { updateMira } from './character.js';
import { updateDialogue, sayMany } from './dialogue.js';
import { applyShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function startGame() {
  resetState();
  S.mode = 'play';
  S.startTime = performance.now();
  sfx.chime();
  sayMany([
    ['Mira', 'Dusk already, and the fog\'s coming in like it owns the place.'],
    ['Mira', 'Lamp first or bell first, Grandad always said: ask the ferryman. He knows the water.'],
  ]);
}

puzzleHooks.goto = (scene, x, y) => {
  if (S.fadeDir !== 0) return;
  S.fadeDir = 1;
  S.fadeTo = () => {
    S.scene = scene;
    S.mira.x = x; S.mira.y = y; S.mira.tx = x; S.mira.ty = y;
    S.mira.pending = null; S.hover = null; S.tabIndex = -1;
  };
};

puzzleHooks.ending = () => {
  S.bellSwing = 1;
  sfx.bell();
  setTimeout(() => sfx.bell(), 1400);
  setTimeout(() => sfx.bell(), 2800);
  sayMany([
    ['Mira', 'One pull… two… hear that, fog? That\'s home, calling.'],
    ['Old Tam', 'There! Lights! Six lights turning for the harbor! You did it, lass!'],
  ]);
  const wait = setInterval(() => {
    if (!S.dialogue && S.queue.length === 0) {
      clearInterval(wait);
      S.endTime = performance.now();
      S.mode = 'ending';
    }
  }, 200);
};

inputHooks.start = startGame;
inputHooks.restart = startGame;
attachInput(canvas);

applyShot(new URLSearchParams(location.search).get('shot'));

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  S.time += dt;
  if (S.mode === 'play') {
    updateMira(dt);
    updateDialogue(dt);
  }
  if (S.bellSwing > 0 && S.mode !== 'ending') S.bellSwing = Math.max(0, S.bellSwing - dt * 0.08);
  if (S.fadeDir === 1) {
    S.fade = Math.min(1, S.fade + dt * 3.2);
    if (S.fade >= 1 && S.fadeTo) { S.fadeTo(); S.fadeTo = null; S.fadeDir = -1; }
  } else if (S.fadeDir === -1) {
    S.fade = Math.max(0, S.fade - dt * 3.2);
    if (S.fade <= 0) S.fadeDir = 0;
  }
  render(ctx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
