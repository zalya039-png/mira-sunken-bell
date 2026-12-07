// Rendering: painted scene + Mira, HUD objective line, verb bar, inventory strip with
// hand-drawn item icons, dialogue box with choices, title and ending screens.

import { S, W, H, SCENE_H, PANEL_Y, ITEMS, HOTSPOTS, SCENE_NAMES } from './config.js';
import { drawScene, drawHotspotSparkles, drawSunpetal } from './art.js';
import { drawMira } from './character.js';
import { objectiveText } from './puzzles.js';

export const verbRects = [
  { verb: 'examine', label: 'Examine', x: 24, y: PANEL_Y + 34, w: 132, h: 44 },
  { verb: 'use',     label: 'Use',     x: 166, y: PANEL_Y + 34, w: 92, h: 44 },
  { verb: 'talk',    label: 'Talk',    x: 268, y: PANEL_Y + 34, w: 92, h: 44 },
];
export const hintRect = { x: 24, y: PANEL_Y + 90, w: 160, h: 38 };
export const muteRect = { x: W - 64, y: 16, w: 48, h: 40 };
export const startRect = { x: W / 2 - 130, y: 404, w: 260, h: 58 };
export const againRect = { x: W / 2 - 130, y: 404, w: 260, h: 56 };
export const INV_X = 430, INV_Y = PANEL_Y + 26, SLOT = 92;

export function itemRects() {
  return S.inventory.map((id, i) => ({ id, x: INV_X + i * (SLOT + 10), y: INV_Y, w: SLOT, h: 96 }));
}
export function choiceRects() {
  const d = S.dialogue;
  if (!d || !d.choices || d.shown < d.text.length) return [];
  return d.choices.map((ch, i) => ({ i, label: ch.label, x: 340, y: SCENE_H - 138 - (d.choices.length - i) * 46, w: 600, h: 40 }));
}

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function wrap(c, text, maxW) {
  const words = text.split(' '), lines = [];
  let line = '';
  for (const w of words) {
    if (c.measureText(line + ' ' + w).width > maxW && line) { lines.push(line); line = w; }
    else line = line ? line + ' ' + w : w;
  }
  if (line) lines.push(line);
  return lines;
}

export function drawItemIcon(c, id, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (id === 'key') {
    c.strokeStyle = '#d9b264'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.arc(-12, 0, 11, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(-2, 0); c.lineTo(26, 0); c.stroke();
    c.beginPath(); c.moveTo(18, 0); c.lineTo(18, 11); c.moveTo(26, 0); c.lineTo(26, 14); c.stroke();
  } else if (id === 'rope') {
    c.strokeStyle = '#c9a86a'; c.lineWidth = 7;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(0, 10 - i * 10, 26 - i * 4, 11, 0, 0, Math.PI * 2); c.stroke(); }
    c.strokeStyle = '#a8843e'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(22, -8); c.quadraticCurveTo(32, 8, 26, 22); c.stroke();
  } else if (id === 'can' || id === 'fullcan') {
    c.fillStyle = id === 'fullcan' ? '#c98a3a' : '#8a8f9e';
    rr(c, -17, -16, 34, 40, 6); c.fill();
    c.fillStyle = '#5a5f6e'; c.fillRect(-7, -26, 14, 11);
    c.fillStyle = id === 'fullcan' ? '#ffe2a0' : '#d8dce6'; rr(c, -11, -4, 22, 16, 3); c.fill();
    if (id === 'fullcan') {
      const g = c.createRadialGradient(0, 0, 2, 0, 0, 40);
      g.addColorStop(0, 'rgba(255,205,110,0.55)'); g.addColorStop(1, 'rgba(255,205,110,0)');
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, 40, 0, Math.PI * 2); c.fill();
    }
  } else if (id === 'petal') {
    drawSunpetal(c, 0, 0, 20, S.time);
    c.strokeStyle = '#3e7a4a'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(0, 14); c.quadraticCurveTo(3, 24, 0, 30); c.stroke();
  } else if (id === 'striker') {
    c.fillStyle = '#5a5f6e';
    c.beginPath(); c.moveTo(-20, 14); c.lineTo(-6, -14); c.lineTo(8, -8); c.lineTo(2, 16); c.closePath(); c.fill();
    c.strokeStyle = '#9aa2b2'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(10, -16); c.lineTo(24, 12); c.stroke();
    c.strokeStyle = '#ffd27a'; c.lineWidth = 2.6;
    for (const [dx, dy] of [[16, -20], [26, -12], [20, 2]]) {
      c.beginPath(); c.moveTo(dx - 5, dy); c.lineTo(dx + 5, dy); c.moveTo(dx, dy - 5); c.lineTo(dx, dy + 5); c.stroke();
    }
  }
  c.restore();
}

function drawPanel(c) {
  const g = c.createLinearGradient(0, PANEL_Y, 0, H);
  g.addColorStop(0, '#232038'); g.addColorStop(1, '#151222');
  c.fillStyle = g; c.fillRect(0, PANEL_Y, W, H - PANEL_Y);
  c.fillStyle = '#c9a24a'; c.fillRect(0, PANEL_Y, W, 3);
  // verb buttons
  c.font = 'bold 19px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const b of verbRects) {
    const active = S.verb === b.verb && !S.selected;
    c.fillStyle = active ? '#c9a24a' : '#322c4e';
    rr(c, b.x, b.y, b.w, b.h, 10); c.fill();
    c.strokeStyle = active ? '#ffe2a0' : '#574e7e'; c.lineWidth = 2; rr(c, b.x, b.y, b.w, b.h, 10); c.stroke();
    c.fillStyle = active ? '#2a2118' : '#e8e2f2';
    c.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  }
  // hint button
  c.fillStyle = '#322c4e'; rr(c, hintRect.x, hintRect.y, hintRect.w, hintRect.h, 10); c.fill();
  c.strokeStyle = '#574e7e'; c.lineWidth = 2; rr(c, hintRect.x, hintRect.y, hintRect.w, hintRect.h, 10); c.stroke();
  c.fillStyle = '#e8e2f2'; c.font = 'bold 17px Georgia, serif';
  c.fillText('Hint  (H)', hintRect.x + hintRect.w / 2, hintRect.y + hintRect.h / 2 + 1);
  c.font = '14px Georgia, serif'; c.fillStyle = '#9a92b8'; c.textAlign = 'left';
  c.fillText('Right-click cycles verb · Tab + Enter works too', 196, PANEL_Y + 110);
  // inventory label + slots
  c.fillStyle = '#c9b98a'; c.font = 'bold 15px Georgia, serif';
  c.fillText('SATCHEL — click an item, then click where to use it', INV_X, PANEL_Y + 16);
  const rects = itemRects();
  for (let i = 0; i < 6; i++) {
    const x = INV_X + i * (SLOT + 10);
    c.fillStyle = 'rgba(255,255,255,0.045)'; rr(c, x, INV_Y, SLOT, 96, 12); c.fill();
    c.strokeStyle = 'rgba(160,150,200,0.25)'; c.lineWidth = 1.6; rr(c, x, INV_Y, SLOT, 96, 12); c.stroke();
  }
  for (const r of rects) {
    const sel = S.selected === r.id;
    if (sel) {
      c.fillStyle = 'rgba(201,162,74,0.28)'; rr(c, r.x, r.y, r.w, r.h, 12); c.fill();
      c.strokeStyle = '#ffd27a'; c.lineWidth = 3; rr(c, r.x, r.y, r.w, r.h, 12); c.stroke();
    }
    drawItemIcon(c, r.id, r.x + r.w / 2, r.y + 36, 0.95);
    c.fillStyle = sel ? '#ffe2a0' : '#cfc8e4';
    c.font = 'bold 13.5px Georgia, serif'; c.textAlign = 'center';
    const lines = wrap(c, ITEMS[r.id].name, SLOT - 8);
    lines.forEach((ln, i) => c.fillText(ln, r.x + r.w / 2, r.y + 72 + i * 15));
  }
  if (!S.inventory.length) {
    c.fillStyle = '#7d76a0'; c.font = 'italic 16px Georgia, serif'; c.textAlign = 'left';
    c.fillText('(empty — for now)', INV_X + 8, INV_Y + 52);
  }
  c.textBaseline = 'alphabetic';
}

function drawHUD(c) {
  // objective pill, top-left
  c.font = 'bold 17px Georgia, serif';
  const text = objectiveText();
  const w = c.measureText(text).width + 34;
  c.fillStyle = 'rgba(16,13,32,0.72)'; rr(c, 16, 14, w, 40, 20); c.fill();
  c.strokeStyle = 'rgba(201,162,74,0.65)'; c.lineWidth = 1.6; rr(c, 16, 14, w, 40, 20); c.stroke();
  c.fillStyle = '#f2e8ce'; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText(text, 33, 35);
  // scene name, top-center small
  c.font = 'italic 15px Georgia, serif'; c.fillStyle = 'rgba(240,234,250,0.75)'; c.textAlign = 'center';
  c.fillText(SCENE_NAMES[S.scene], W / 2, 34);
  // mute button
  c.fillStyle = 'rgba(16,13,32,0.72)'; rr(c, muteRect.x, muteRect.y, muteRect.w, muteRect.h, 10); c.fill();
  c.strokeStyle = 'rgba(201,162,74,0.65)'; rr(c, muteRect.x, muteRect.y, muteRect.w, muteRect.h, 10); c.stroke();
  c.fillStyle = '#f2e8ce';
  c.beginPath(); c.moveTo(muteRect.x + 12, 32); c.lineTo(muteRect.x + 20, 32); c.lineTo(muteRect.x + 28, 24);
  c.lineTo(muteRect.x + 28, 48); c.lineTo(muteRect.x + 20, 40); c.lineTo(muteRect.x + 12, 40); c.closePath(); c.fill();
  c.strokeStyle = '#f2e8ce'; c.lineWidth = 2.4; c.lineCap = 'round';
  if (S.muted) {
    c.beginPath(); c.moveTo(muteRect.x + 33, 29); c.lineTo(muteRect.x + 41, 43);
    c.moveTo(muteRect.x + 41, 29); c.lineTo(muteRect.x + 33, 43); c.stroke();
  } else {
    c.beginPath(); c.arc(muteRect.x + 30, 36, 7, -0.9, 0.9); c.stroke();
    c.beginPath(); c.arc(muteRect.x + 30, 36, 12, -0.9, 0.9); c.stroke();
  }
  c.textBaseline = 'alphabetic';
}

function hoverLabel(c) {
  let text = null;
  if (S.hoverItem) text = `${S.selected === S.hoverItem ? 'Selected: ' : ''}${ITEMS[S.hoverItem].name} — click to select, right-click to examine`;
  else if (S.hover) {
    const verb = S.selected ? `Use ${ITEMS[S.selected].name} on` : { examine: 'Examine', use: 'Use', talk: 'Talk to' }[S.verb];
    text = `${verb} ${S.hover.name}`;
  }
  if (!text) return;
  c.font = 'bold 18px Georgia, serif';
  const w = c.measureText(text).width + 36;
  const x = (W - w) / 2, y = SCENE_H - 52;
  c.fillStyle = 'rgba(16,13,32,0.85)'; rr(c, x, y, w, 40, 20); c.fill();
  c.strokeStyle = '#c9a24a'; c.lineWidth = 1.8; rr(c, x, y, w, 40, 20); c.stroke();
  c.fillStyle = '#ffeec4'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(text, W / 2, y + 21);
  c.textBaseline = 'alphabetic';
}

function drawDialogue(c) {
  const d = S.dialogue;
  if (!d) return;
  // choices above the box
  for (const r of choiceRects()) {
    c.fillStyle = 'rgba(24,20,46,0.94)'; rr(c, r.x, r.y, r.w, r.h, 12); c.fill();
    c.strokeStyle = '#c9a24a'; c.lineWidth = 2; rr(c, r.x, r.y, r.w, r.h, 12); c.stroke();
    c.fillStyle = '#ffeec4'; c.font = 'bold 18px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('›  ' + r.label, W / 2, r.y + r.h / 2 + 1);
  }
  c.textBaseline = 'alphabetic';
  const bx = 90, bw = W - 180, by = SCENE_H - 118, bh = 102;
  c.fillStyle = 'rgba(14,11,30,0.92)'; rr(c, bx, by, bw, bh, 16); c.fill();
  c.strokeStyle = '#c9a24a'; c.lineWidth = 2.2; rr(c, bx, by, bw, bh, 16); c.stroke();
  // speaker tag
  c.font = 'bold 17px Georgia, serif';
  const sw = c.measureText(d.speaker).width + 30;
  c.fillStyle = d.speaker === 'Mira' ? '#2e7d86' : d.speaker === 'Old Tam' ? '#9a7226' : '#574e7e';
  rr(c, bx + 22, by - 16, sw, 32, 9); c.fill();
  c.fillStyle = '#fff6e0'; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText(d.speaker, bx + 37, by + 1);
  c.textBaseline = 'alphabetic';
  c.font = '21px Georgia, serif'; c.fillStyle = '#f4efe2';
  const shown = d.text.slice(0, Math.floor(d.shown));
  wrap(c, shown, bw - 64).slice(0, 3).forEach((ln, i) => c.fillText(ln, bx + 32, by + 44 + i * 27));
  if (d.shown >= d.text.length && !d.choices) {
    c.fillStyle = '#c9a24a'; c.font = 'bold 15px Georgia, serif'; c.textAlign = 'right';
    c.fillText('click ▸', bx + bw - 24, by + bh - 16);
  }
}

function drawTitle(c) {
  S.scene = 'harbor';
  drawScene(c);
  drawMira(c);
  const g = c.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, 'rgba(10,8,26,0.55)'); g.addColorStop(0.55, 'rgba(10,8,26,0.25)'); g.addColorStop(1, 'rgba(10,8,26,0.62)');
  c.fillStyle = g; c.fillRect(0, 0, W, SCENE_H);
  c.textAlign = 'center';
  c.fillStyle = '#c9b98a'; c.font = 'bold 17px Georgia, serif';
  c.fillText('A  P O I N T - A N D - C L I C K   A D V E N T U R E', W / 2, 92);
  c.fillStyle = '#fff3d6'; c.font = 'bold 72px Georgia, serif';
  c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 18; c.shadowOffsetY = 4;
  c.fillText('Mira and the Sunken Bell', W / 2, 168);
  c.shadowBlur = 0; c.shadowOffsetY = 0;
  c.font = 'italic 21px Georgia, serif'; c.fillStyle = '#e8e2f2';
  const story = [
    'Fog is swallowing the harbor, and the fleet is lost inside it.',
    'The bell rope has rotted. The lamp is dry. You are Mira,',
    'the bell-keeper\'s apprentice — and dusk is nearly gone.',
  ];
  story.forEach((ln, i) => c.fillText(ln, W / 2, 222 + i * 30));
  c.font = '17px Georgia, serif'; c.fillStyle = '#cfc8e4';
  c.fillText('Click to walk · Examine / Use / Talk verbs · click a satchel item, then where to use it', W / 2, 348);
  c.fillText('Tab cycles hotspots · Enter interacts · H hint · Esc closes dialogue · right-click cycles verb', W / 2, 376);
  drawPanel(c);
  // start button over panel center
  c.fillStyle = '#c9a24a'; rr(c, startRect.x, startRect.y, startRect.w, startRect.h, 14); c.fill();
  c.strokeStyle = '#ffe2a0'; c.lineWidth = 2.4; rr(c, startRect.x, startRect.y, startRect.w, startRect.h, 14); c.stroke();
  c.fillStyle = '#2a2118'; c.font = 'bold 26px Georgia, serif'; c.textBaseline = 'middle'; c.textAlign = 'center';
  c.fillText('▶  Begin at dusk', W / 2, startRect.y + startRect.h / 2 + 1);
  c.textBaseline = 'alphabetic';
}

function drawEnding(c) {
  S.scene = 'harbor';
  drawScene(c);
  drawMira(c);
  // light beams from lamp through fog + fleet lights appearing
  const t = S.time;
  c.save();
  c.globalCompositeOperation = 'lighter';
  const beam = c.createLinearGradient(838, 262, 120, 380);
  beam.addColorStop(0, 'rgba(255,214,140,0.5)'); beam.addColorStop(1, 'rgba(255,214,140,0)');
  c.fillStyle = beam;
  c.beginPath(); c.moveTo(838, 250); c.lineTo(60, 330); c.lineTo(60, 440); c.lineTo(838, 278); c.closePath(); c.fill();
  c.restore();
  for (let i = 0; i < 6; i++) {
    const x = 90 + i * 74, y = 452 + Math.sin(t * 1.2 + i * 1.8) * 3;
    const tw = 0.7 + 0.3 * Math.sin(t * 3 + i * 2.2);
    const g = c.createRadialGradient(x, y, 1, x, y, 26);
    g.addColorStop(0, `rgba(255,226,160,${0.95 * tw})`); g.addColorStop(1, 'rgba(255,210,130,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, 26, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#2c2a4e';
    c.beginPath(); c.moveTo(x - 20, y + 8); c.lineTo(x + 20, y + 8); c.lineTo(x + 13, y + 18); c.lineTo(x - 13, y + 18); c.closePath(); c.fill();
  }
  const g2 = c.createLinearGradient(0, 0, 0, SCENE_H);
  g2.addColorStop(0, 'rgba(10,8,26,0.45)'); g2.addColorStop(0.5, 'rgba(10,8,26,0.08)'); g2.addColorStop(1, 'rgba(10,8,26,0.55)');
  c.fillStyle = g2; c.fillRect(0, 0, W, SCENE_H);
  c.textAlign = 'center';
  c.fillStyle = '#fff3d6'; c.font = 'bold 58px Georgia, serif';
  c.shadowColor = 'rgba(0,0,0,0.65)'; c.shadowBlur = 16; c.shadowOffsetY = 3;
  c.fillText('The bell rings them home', W / 2, 118);
  c.shadowBlur = 0; c.shadowOffsetY = 0;
  c.font = 'italic 21px Georgia, serif'; c.fillStyle = '#f0e9d8';
  const lines = [
    'Six lights answer from the fog, turning toward the lamp.',
    'Old Tam laughs into his beard. Somewhere, Grandad is smiling.',
    'Mira, keeper of the harbor bell — first watch, kept.',
  ];
  lines.forEach((ln, i) => c.fillText(ln, W / 2, 168 + i * 30));
  const secs = Math.max(1, Math.round((S.endTime - S.startTime) / 1000));
  const mm = Math.floor(secs / 60), ss = String(secs % 60).padStart(2, '0');
  c.font = 'bold 19px Georgia, serif';
  const stats = `Time ${mm}:${ss}   ·   Hints used ${S.hintsUsed}   ·   ${S.hintsUsed === 0 ? 'A flawless watch!' : 'The harbor thanks you.'}`;
  const sw2 = c.measureText(stats).width + 44;
  c.fillStyle = 'rgba(14,11,30,0.78)'; rr(c, (W - sw2) / 2, 282, sw2, 42, 21); c.fill();
  c.strokeStyle = 'rgba(201,162,74,0.8)'; c.lineWidth = 1.8; rr(c, (W - sw2) / 2, 282, sw2, 42, 21); c.stroke();
  c.fillStyle = '#ffe2a0';
  c.fillText(stats, W / 2, 310);
  drawPanel(c);
  c.fillStyle = '#c9a24a'; rr(c, againRect.x, againRect.y, againRect.w, againRect.h, 14); c.fill();
  c.strokeStyle = '#ffe2a0'; c.lineWidth = 2.4; rr(c, againRect.x, againRect.y, againRect.w, againRect.h, 14); c.stroke();
  c.fillStyle = '#2a2118'; c.font = 'bold 24px Georgia, serif'; c.textBaseline = 'middle'; c.textAlign = 'center';
  c.fillText('↺  Play again', W / 2, againRect.y + againRect.h / 2 + 1);
  c.textBaseline = 'alphabetic';
}

export function render(c) {
  c.clearRect(0, 0, W, H);
  if (S.mode === 'title') return drawTitle(c);
  if (S.mode === 'ending') return drawEnding(c);
  drawScene(c);
  drawHotspotSparkles(c, HOTSPOTS[S.scene]);
  if (S.hover) {
    c.strokeStyle = 'rgba(255,226,160,0.9)'; c.lineWidth = 2.4;
    c.setLineDash([7, 6]); rr(c, S.hover.x, S.hover.y, S.hover.w, S.hover.h, 10); c.stroke(); c.setLineDash([]);
  }
  drawMira(c);
  drawPanel(c);
  drawHUD(c);
  if (!S.dialogue) hoverLabel(c);
  drawDialogue(c);
  if (S.fade > 0) { c.fillStyle = `rgba(8,6,20,${S.fade})`; c.fillRect(0, 0, W, H); }
}
