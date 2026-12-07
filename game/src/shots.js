// Deterministic screenshot staging: ?shot=cover|workshop|dialogue|ending
// Each stage sets flags, inventory, Mira's position and dialogue so the frame is rich
// and identical on every load. Normal play (no ?shot=) is untouched.

import { S } from './config.js';

export function applyShot(name) {
  if (!name) return false;
  S.shot = name;
  S.startTime = performance.now() - 1000 * 60 * 6.5;
  S.hintsUsed = 1;
  if (name === 'cover') {
    // Harbor at dusk: lamp lit, Mira mid-pier, Tam + bell + lamp hotspots sparkling,
    // dialogue line up, satchel holding the rope and the flint striker.
    S.mode = 'play'; S.scene = 'harbor';
    S.flags = { talked: true, crateOpen: true, unlocked: true, tookRope: true, tookCan: true,
                tookStriker: true, tookPetal: true, oilPressed: true, lampOiled: true, lampLit: true };
    S.inventory = ['rope', 'striker'];
    S.mira.x = 752; S.mira.y = 528; S.mira.tx = 752; S.mira.ty = 528; S.mira.face = 1;
    S.hover = null;
    S.dialogue = { speaker: 'Old Tam', shown: 999,
      text: 'That lamp! Now fit the new rope and ring us home, Mira!' };
  } else if (name === 'workshop') {
    S.mode = 'play'; S.scene = 'workshop';
    S.flags = { talked: true, crateOpen: true, unlocked: true, drawerOpen: true,
                tookRope: true, tookCan: true, tookStriker: true };
    S.inventory = ['rope', 'can', 'striker'];
    S.mira.x = 640; S.mira.y = 532; S.mira.tx = 640; S.mira.ty = 532; S.mira.face = -1;
    S.dialogue = { speaker: 'Mira', shown: 999,
      text: 'Rope, oil can, flint striker. Grandad kept everything where it should be.' };
  } else if (name === 'dialogue') {
    S.mode = 'play'; S.scene = 'harbor';
    S.flags = { talked: true };
    S.inventory = ['key'];
    S.mira.x = 380; S.mira.y = 522; S.mira.tx = 380; S.mira.ty = 522; S.mira.face = -1;
    S.dialogue = { speaker: 'Old Tam', shown: 999,
      text: 'What is it, lass? The fog\'s not getting thinner.',
      choices: [
        { label: 'Ask about the bell', fn: () => {} },
        { label: 'Ask about the lamp', fn: () => {} },
        { label: 'Ask about the fleet', fn: () => {} },
        { label: 'Back to work', fn: () => {} },
      ] };
  } else if (name === 'ending') {
    S.mode = 'ending'; S.scene = 'harbor';
    S.flags = { talked: true, crateOpen: true, unlocked: true, lampOiled: true, lampLit: true, ropeFixed: true };
    S.inventory = ['striker'];
    S.mira.x = 960; S.mira.y = 530; S.mira.tx = 960; S.mira.ty = 530; S.mira.face = -1;
    S.bellSwing = 1;
    S.endTime = S.startTime + 1000 * 60 * 6.5;
  } else {
    return false;
  }
  if (S.dialogue) S.dialogue.shown = S.dialogue.text.length;
  return true;
}
