// Puzzle logic: what every hotspot does for Examine / Use / Talk and for each inventory item.
// The chain: talk to Tam -> brass key in the crate -> unlock workshop -> rope + oil can +
// flint striker -> sunpetal bloom -> press fresh oil -> fill + light the lamp -> new rope
// on the bell -> ring it before the fog fleet arrives.

import { S, ITEMS, HINTS } from './config.js';
import { say, sayMany } from './dialogue.js';
import { sfx } from './audio.js';

export const hooks = { goto: () => {}, ending: () => {} };

export const has = (id) => S.inventory.includes(id);
export function addItem(id) { if (!has(id)) S.inventory.push(id); sfx.pickup(); }
export function removeItem(id) {
  S.inventory = S.inventory.filter((i) => i !== id);
  if (S.selected === id) S.selected = null;
}

export function objectiveStep() {
  const f = S.flags;
  if (!f.talked) return 0;
  if (!f.unlocked) return 1;
  if (!f.tookRope || !f.tookCan) return 2;
  if (!has('fullcan') && !f.lampOiled && !f.lampLit) return 3;
  if (!f.lampLit) return 4;
  if (!f.ropeFixed) return 5;
  return 6;
}

export function objectiveText() {
  const f = S.flags;
  switch (objectiveStep()) {
    case 0: return 'Objective: Talk to Old Tam the ferryman.';
    case 1: return has('key') ? 'Objective: Unlock the workshop door with the brass key.'
                               : 'Objective: Find a way into the locked workshop.';
    case 2: return 'Objective: In the workshop, gather what the bell and lamp need.';
    case 3: return has('petal') ? 'Objective: Press the sunpetal into lamp oil.'
                                 : 'Objective: The lamp needs fresh sunpetal oil.';
    case 4: return f.lampOiled ? 'Objective: Light the harbor lamp.'
                                : 'Objective: Fill the harbor lamp with oil.';
    case 5: return 'Objective: Fit the new rope to the harbor bell.';
    default: return 'Objective: Ring the harbor bell!';
  }
}

export function giveHint() {
  const hints = HINTS[objectiveStep()];
  const i = Math.min(S.hintLevel, hints.length - 1);
  S.hintLevel++;
  S.hintsUsed++;
  sfx.chime();
  say('Hint', hints[i]);
}

const EXAMINE = {
  harbor: {
    ferryman: 'Old Tam. Forty years ferrying folks across this harbor, and he can read fog like print.',
    crate: 'A weathered crate stencilled BELL-KEEPER. Something metal clinks inside.',
    boat: 'Tam\'s ferry, the Moth. She has crossed in worse weather than this — barely.',
    lamp: () => S.flags.lampLit ? 'The harbor lamp burns bright and steady. The fog hates that.'
      : S.flags.lampOiled ? 'The lamp is full of golden oil now. It only wants a spark.'
      : 'The harbor lamp. Its reservoir is bone dry and smells of old soot.',
    bell: () => S.flags.ropeFixed ? 'The great harbor bell, new rope fitted. One good pull will wake the whole bay.'
      : 'The harbor bell. Its rope has rotted through — a frayed stub dangles out of reach of any pull.',
    door: () => S.flags.unlocked ? 'The workshop door, unlocked. Warm light and ticking spill out.'
      : 'The clocktower workshop door. Locked, with a padlock the size of a plum.',
    gate: 'The greenhouse gate. Behind the glass, sunpetals glow like bottled afternoon.',
    fog: 'Fog, rolling in thick as wool. Somewhere inside it, the fleet is feeling for the harbor mouth.',
  },
  workshop: {
    rope: () => S.flags.tookRope ? 'An empty barrel. The good rope is in my satchel now.'
      : 'A coil of fresh tarred rope. Exactly bell-rope length, if I know my knots. I do.',
    oilcan: () => S.flags.tookCan ? 'Shelves of cans and jars, all labelled in Grandad\'s careful hand.'
      : 'Oil cans, neatly labelled. One empty can is marked SUNPETAL — PRESS FRESH.',
    bench: 'Grandad\'s workbench: a half-mended clock, three wrenches, and a mug that says WORLD\'S OKAYEST KEEPER.',
    drawer: () => S.flags.drawerOpen ? 'The tool drawer, open. Hammers, awls, and the smell of iron.'
      : 'A tool drawer. Something rattles inside when the tower clock ticks.',
    gears: 'The tower clock\'s great gears, turning slow as seasons. Grandad oils them every spring.',
    window: 'Through the round window: the pier, the lamp, the bell — and the fog, coming.',
    exit: 'Back out to the pier, where the fog is waiting.',
  },
  greenhouse: {
    petal: 'Sunpetal blooms. Their seeds press into the finest lamp oil on the coast.',
    press: 'The sunpetal press. Bloom in the bed, can under the spout, turn the great wheel.',
    dome: 'Glass panes beaded with dew. Beyond them, the first stars and the leading edge of the fog.',
    watering: 'A watering can, still half full. The sunpetals drink more than the ferryman.',
    bees: 'The greenhouse bees, drowsy with nectar. They approve of the sunpetals and tolerate me.',
    exit: 'The gate back to the pier.',
  },
};

function refuse(item, hs) {
  sfx.refuse();
  const lines = [
    `The ${ITEMS[item].name} won't help with the ${hs.name}.`,
    `No. The ${ITEMS[item].name} and the ${hs.name} are not meant for each other.`,
    `I need a better idea than waving the ${ITEMS[item].name} at the ${hs.name}.`,
  ];
  say('Mira', lines[(S.flags.refusals = (S.flags.refusals || 0) + 1) % lines.length]);
}

function talkFerryman() {
  const f = S.flags;
  if (!f.talked) {
    f.talked = true; S.hintLevel = 0;
    sayMany([
      ['Old Tam', 'Mira! Thank the tide you\'re here. See that fog? The fleet\'s inside it, feeling for the harbor mouth.'],
      ['Mira', 'Then I ring the bell and light the lamp, like Grandad taught me.'],
      ['Old Tam', 'Aye — except the bell rope\'s rotted through, and the lamp\'s dry as a sermon. Your grandad kept spares in the workshop…'],
      ['Mira', '…which is locked. Of course it is. Where\'s the spare key, Tam?'],
      ['Old Tam', 'In the bell-keeper\'s crate, right here on the pier. Hurry, lass. Fog waits for nobody.'],
    ]);
    return;
  }
  say('Old Tam', 'What is it, lass? The fog\'s not getting thinner.', [
    { label: 'Ask about the bell', fn: () => sayMany([
      ['Old Tam', 'That bell\'s guided ships home for ninety years. New rope, a good pull, and the fleet will hear us through any fog.'],
      ['Mira', 'Ninety years. No pressure, then.']]) },
    { label: 'Ask about the lamp', fn: () => sayMany([
      ['Old Tam', 'Lamp oil comes from sunpetals, pressed fresh in the greenhouse. Your grandad swore by it. Burns gold, that stuff.'],
      ['Mira', 'Bloom, press, can, lamp, spark. Got it.']]) },
    { label: 'Ask about the fleet', fn: () => sayMany([
      ['Old Tam', 'Six boats, full of winter stores — and my sister\'s boy steering the lead one. Bring them home, Mira.'],
      ['Mira', 'I will, Tam. Watch the lamp.']]) },
    { label: 'Back to work', fn: () => say('Mira', 'Right. Bell, lamp, fog. In that order — or whichever order works.') },
  ]);
}

/** Interact with hotspot hs using current verb and selected item (may be null). */
export function interact(hs) {
  const f = S.flags, item = S.selected;
  if (S.verb === 'examine' && !item) {
    const t = EXAMINE[S.scene][hs.id];
    say('Mira', typeof t === 'function' ? t() : t);
    return;
  }
  if (S.verb === 'talk' && !item) {
    if (hs.id === 'ferryman') return talkFerryman();
    say('Mira', hs.id === 'bees' ? 'Evening, ladies. Lovely blooms this year.' : `The ${hs.name} has nothing to say. Rude, honestly.`);
    return;
  }
  // Use verb, possibly with a selected item.
  const key = `${S.scene}:${hs.id}`;
  switch (key) {
    case 'harbor:ferryman': return talkFerryman();
    case 'harbor:crate':
      if (item) return refuse(item, hs);
      if (!f.crateOpen) {
        f.crateOpen = true; addItem('key'); S.hintLevel = 0;
        sayMany([['Mira', 'Pry the lid… there. The spare brass key, right where Tam said.'],
                 ['Mira', 'Now: select the key in my satchel, then click the workshop door.']]);
      } else say('Mira', 'Empty, apart from straw and a very surprised spider. Sorry, spider.');
      return;
    case 'harbor:door':
      if (f.unlocked) { if (item) return refuse(item, hs); return hooks.goto('workshop', 190, 525); }
      if (item === 'key') {
        f.unlocked = true; removeItem('key'); sfx.unlock(); S.hintLevel = 0;
        say('Mira', 'The padlock clicks open. Ticking, warm light, machine oil — home.');
        hooks.goto('workshop', 190, 525);
      } else if (item) return refuse(item, hs);
      else say('Mira', has('key') ? 'Locked. I should select the brass key in my satchel, then use it on the door.'
                                  : 'Locked tight. The spare key must be somewhere on this pier…');
      return;
    case 'harbor:gate':
      if (item) return refuse(item, hs);
      return hooks.goto('greenhouse', 1080, 530);
    case 'harbor:lamp':
      if (item === 'fullcan') {
        f.lampOiled = true; removeItem('fullcan'); addItem('can'); S.hintLevel = 0; sfx.chime();
        say('Mira', 'Golden oil glugs into the reservoir. Now it just needs a spark — the flint striker should do.');
      } else if (item === 'striker') {
        if (f.lampLit) say('Mira', 'Already lit, and burning beautifully.');
        else if (f.lampOiled) {
          f.lampLit = true; S.hintLevel = 0; sfx.spark(); setTimeout(() => sfx.chime(), 180);
          sayMany([['Mira', 'Scrape… spark… catch! The harbor lamp blooms gold against the fog.'],
                   ['Old Tam', 'Ha! That\'s the light, lass! Now give them the bell to steer by!']]);
        } else { sfx.spark(); say('Mira', 'Sparks on a dry wick. The lamp needs oil first, or I\'m just making tiny fireworks.'); }
      } else if (item) return refuse(item, hs);
      else say('Mira', f.lampLit ? 'Burning bright. The fog is keeping its distance from that glow.'
        : f.lampOiled ? 'Full of oil. Select the flint striker and use it on the lamp.'
        : 'Dry as a bone. I need a can of fresh sunpetal oil.');
      return;
    case 'harbor:bell':
      if (item === 'rope') {
        f.ropeFixed = true; removeItem('rope'); S.hintLevel = 0; sfx.chime();
        say('Mira', 'New rope spliced and knotted, Grandad-style. The bell hangs ready.');
      } else if (item) return refuse(item, hs);
      else if (!f.ropeFixed) say('Mira', 'I pull the rotted stub and it comes away in my hand. I need the new rope from the workshop.');
      else if (!f.lampLit) say('Mira', 'Rope\'s sound, but ringing into fog with no lamp lit could steer them onto the rocks. Light first, then bell.');
      else hooks.ending();
      return;
    case 'harbor:boat':
      if (item) return refuse(item, hs);
      say('Mira', 'Not tonight, Moth. Tonight we bring the fleet to us.');
      return;
    case 'harbor:fog':
      say('Mira', 'Come on then, fog. We\'ll be ready for you.');
      return;
    case 'workshop:exit':
      if (item) return refuse(item, hs);
      return hooks.goto('harbor', 650, 530);
    case 'workshop:rope':
      if (item) return refuse(item, hs);
      if (!f.tookRope) { f.tookRope = true; addItem('rope'); say('Mira', 'Fresh tarred rope, coiled neat. Into the satchel it goes.'); }
      else say('Mira', 'I have the good rope already.');
      return;
    case 'workshop:oilcan':
      if (item) return refuse(item, hs);
      if (!f.tookCan) { f.tookCan = true; addItem('can'); say('Mira', 'One empty oil can, labelled SUNPETAL — PRESS FRESH. The greenhouse it is.'); }
      else say('Mira', 'One can is plenty. Grandad counts these, you know.');
      return;
    case 'workshop:drawer':
      if (item) return refuse(item, hs);
      if (!f.drawerOpen) { f.drawerOpen = true; sfx.click(); say('Mira', 'The drawer sticks, then gives. Tools, twine… and a flint striker!'); }
      if (!f.tookStriker) { f.tookStriker = true; addItem('striker'); }
      else if (f.drawerOpen) say('Mira', 'Nothing else I need. The awls can stay asleep.');
      return;
    case 'workshop:bench':
      if (item) return refuse(item, hs);
      say('Mira', 'Grandad\'s clock, mid-mend. It ticks half a beat slow, like it\'s thinking. Same, clock. Same.');
      return;
    case 'workshop:gears':
      say('Mira', 'Tick. Tock. The tower keeps time so the harbor can keep its nerve.');
      return;
    case 'workshop:window':
      say('Mira', 'Fog\'s closer. No dawdling, Mira.');
      return;
    case 'greenhouse:exit':
      if (item) return refuse(item, hs);
      return hooks.goto('harbor', 1080, 530);
    case 'greenhouse:petal':
      if (item) return refuse(item, hs);
      if (!f.tookPetal && !has('petal')) { f.tookPetal = true; addItem('petal'); say('Mira', 'One sunpetal bloom, warm as a held coin. Sorry, bees — it\'s for the lamp.'); }
      else say('Mira', 'One bloom presses plenty of oil. Leave the rest for the bees.');
      return;
    case 'greenhouse:press':
      if (item && item !== 'petal' && item !== 'can') return refuse(item, hs);
      if (has('fullcan')) { say('Mira', 'The can is already full of golden oil. To the lamp!'); return; }
      if (has('petal') && has('can')) {
        f.pressTurned = true; f.oilPressed = true;
        removeItem('petal'); removeItem('can'); addItem('fullcan'); S.hintLevel = 0; sfx.chime();
        sayMany([['Mira', 'Bloom in the bed, can under the spout… turn the great wheel…'],
                 ['Mira', 'Golden oil, still warm. That\'s lamp-light, bottled.']]);
      } else if (!has('petal')) say('Mira', 'The press needs a sunpetal bloom in the bed first.');
      else say('Mira', 'I need the empty oil can from the workshop shelf to catch the oil.');
      return;
    case 'greenhouse:watering':
      if (item) return refuse(item, hs);
      say('Mira', 'I give the sunpetals a drink. They\'ve earned it tonight.');
      return;
    case 'greenhouse:bees':
      say('Mira', 'The bees hum something that might be approval. Or a warning. Hard to tell with bees.');
      return;
    case 'greenhouse:dome':
      say('Mira', 'Dew on the glass, stars beyond, fog at the edges. Nearly time.');
      return;
    default:
      if (item) return refuse(item, hs);
      say('Mira', `Nothing to do with the ${hs.name} right now.`);
  }
}
