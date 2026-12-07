// Mira and the Sunken Bell — shared configuration, item/hotspot data and the single game state.
// Everything is plain data here; behaviour lives in puzzles.js / dialogue.js / input.js / render.js.

export const W = 1280, H = 720;
export const SCENE_H = 576;           // painted scene occupies y 0..576, control panel below
export const PANEL_Y = SCENE_H;

export const ITEMS = {
  key:     { name: 'brass key',      examine: 'A heavy brass key, stamped with a tiny gear. It smells of salt and machine oil.' },
  rope:    { name: 'new bell rope',  examine: 'Fresh hemp rope, tarred against the sea air. Strong enough to swing a harbor bell.' },
  can:     { name: 'empty oil can',  examine: 'An empty oil can. The label reads: SUNPETAL LAMP OIL — PRESS FRESH.' },
  fullcan: { name: 'full oil can',   examine: 'Golden sunpetal oil, still warm from the press. It glows faintly in the dusk.' },
  petal:   { name: 'sunpetal bloom', examine: 'A sunpetal bloom. Its seeds hold enough oil to feed a harbor lamp all night.' },
  striker: { name: 'flint striker',  examine: 'A flint striker. One sharp scrape and it throws a shower of honest sparks.' },
};

// Hotspots: rect in scene coordinates, walk = where Mira stands to interact.
export const HOTSPOTS = {
  harbor: [
    { id:'ferryman', name:'Old Tam the ferryman', x:150, y:330, w:120, h:190, walk:[320,505], talk:true },
    { id:'crate',    name:'weathered crate',      x:430, y:445, w:110, h:80,  walk:[485,540] },
    { id:'boat',     name:'ferry boat',           x:60,  y:430, w:300, h:90,  walk:[250,545] },
    { id:'lamp',     name:'harbor lamp',          x:820, y:215, w:90,  h:300, walk:[800,530] },
    { id:'bell',     name:'the harbor bell',      x:985, y:150, w:190, h:330, walk:[965,530] },
    { id:'door',     name:'workshop door',        x:600, y:265, w:105, h:235, walk:[650,525] },
    { id:'gate',     name:'greenhouse gate',      x:1150,y:300, w:110, h:220, walk:[1130,530] },
    { id:'fog',      name:'the coming fog',       x:0,   y:120, w:420, h:180, walk:[420,520] },
  ],
  workshop: [
    { id:'rope',     name:'coil of rope',         x:120, y:330, w:130, h:110, walk:[250,525] },
    { id:'oilcan',   name:'oil can shelf',        x:330, y:250, w:150, h:130, walk:[405,525] },
    { id:'bench',    name:'workbench',            x:540, y:360, w:300, h:140, walk:[690,535] },
    { id:'drawer',   name:'tool drawer',          x:880, y:380, w:150, h:110, walk:[900,535] },
    { id:'gears',    name:'clock gears',          x:1010,y:120, w:220, h:260, walk:[1040,525] },
    { id:'window',   name:'round window',         x:560, y:80,  w:180, h:180, walk:[650,500] },
    { id:'exit',     name:'door to the pier',     x:40,  y:250, w:95,  h:260, walk:[150,530] },
  ],
  greenhouse: [
    { id:'petal',    name:'sunpetal blooms',      x:140, y:330, w:230, h:170, walk:[300,535] },
    { id:'press',    name:'oil press',            x:520, y:250, w:210, h:260, walk:[540,535] },
    { id:'dome',     name:'glass dome',           x:430, y:40,  w:420, h:180, walk:[640,510] },
    { id:'watering', name:'watering can',         x:800, y:430, w:110, h:90,  walk:[840,540] },
    { id:'bees',     name:'sleepy bees',          x:960, y:300, w:170, h:150, walk:[980,530] },
    { id:'exit',     name:'gate to the pier',     x:1140,y:260, w:110, h:260, walk:[1120,530] },
  ],
};

export const SCENE_NAMES = {
  harbor: 'Harbor Pier — Dusk',
  workshop: 'Clocktower Workshop',
  greenhouse: 'The Greenhouse',
};

// Progressive hints, keyed by the furthest puzzle step reached (see puzzles.objectiveStep).
export const HINTS = [
  ['Someone on this pier knows the bell better than anyone.', 'Talk to Old Tam the ferryman — choose Talk, then click him.'],
  ['The workshop holds what the bell needs, but it is locked.', 'Search the weathered crate on the pier for a key.', 'Select the brass key in your satchel, then click the workshop door.'],
  ['Inside the workshop: rope for the bell, a can for the lamp.', 'Take the coil of rope and an oil can. Check the tool drawer too.'],
  ['An empty can lights nothing. Sunpetals hold lamp oil.', 'Pick a sunpetal bloom in the greenhouse (gate on the right of the pier).', 'Use the oil press in the greenhouse while carrying the bloom and the empty can.'],
  ['The lamp is thirsty, then it needs a spark.', 'Select the full oil can and click the harbor lamp.', 'Then select the flint striker and click the lamp again.'],
  ['The bell still hangs on a rotted rope.', 'Select the new bell rope and click the harbor bell.'],
  ['Lamp lit, rope sound. The fog fleet is listening.', 'Use the harbor bell. Ring it, Mira.'],
];

export function freshState() {
  return {
    mode: 'title',            // title | play | ending
    scene: 'harbor',
    verb: 'use',              // examine | use | talk
    mira: { x: 520, y: 520, tx: 520, ty: 520, face: 1, walking: false, phase: 0, pending: null },
    inventory: [],            // item ids
    selected: null,           // selected item id
    flags: {},
    dialogue: null,           // {speaker, text, shown, choices:[{label, fn}]}
    queue: [],
    hover: null,              // hotspot under cursor
    hoverItem: null,
    tabIndex: -1,
    hintLevel: 0, hintsUsed: 0,
    startTime: 0, endTime: 0,
    muted: false,
    fade: 0, fadeDir: 0, fadeTo: null,
    bellSwing: 0,
    time: 0,
    shot: null,
  };
}

export const S = freshState();

export function resetState() {
  const keep = { muted: S.muted, shot: S.shot };
  Object.assign(S, freshState(), keep);
}
