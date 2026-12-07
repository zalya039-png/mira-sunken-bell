// Hand-drawn canvas characters: Mira (the apprentice, red scarf) and Old Tam the ferryman.
// Mira walks with leg/arm swing and a bob, faces her direction, and scales slightly with depth.

import { S } from './config.js';
import { sfx } from './audio.js';

export function miraScale(y) { return 0.82 + (y - 380) / 180 * 0.30; } // ~0.82 far, ~1.12 near

export function updateMira(dt) {
  const m = S.mira;
  const dx = m.tx - m.x, dy = m.ty - m.y;
  const dist = Math.hypot(dx, dy);
  if (dist > 4) {
    const speed = 265;
    const step = Math.min(dist, speed * dt);
    m.x += dx / dist * step;
    m.y += dy / dist * step;
    if (Math.abs(dx) > 6) m.face = dx > 0 ? 1 : -1;
    const before = Math.floor(m.phase / Math.PI);
    m.phase += dt * 11;
    if (Math.floor(m.phase / Math.PI) !== before && S.mode === 'play') sfx.step();
    m.walking = true;
  } else {
    m.walking = false;
    if (m.pending) { const fn = m.pending; m.pending = null; fn(); }
  }
}

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

export function drawMira(c) {
  const m = S.mira, s = miraScale(m.y);
  const bob = m.walking ? Math.abs(Math.sin(m.phase)) * 4 : Math.sin(S.time * 1.6) * 1.2;
  c.save();
  c.translate(m.x, m.y);
  // soft shadow
  c.fillStyle = 'rgba(10,8,20,0.35)';
  c.beginPath(); c.ellipse(0, 2, 30 * s, 7 * s, 0, 0, Math.PI * 2); c.fill();
  c.scale(m.face * s, s);
  c.translate(0, -bob);
  const swing = m.walking ? Math.sin(m.phase) : 0;
  // legs (dark trousers) + boots
  c.strokeStyle = '#2c3550'; c.lineWidth = 11; c.lineCap = 'round';
  for (const dir of [1, -1]) {
    const hipX = dir * 7, footX = dir * 7 + swing * dir * 17, footY = -Math.max(0, -swing * dir) * 9;
    c.beginPath(); c.moveTo(hipX, -52); c.lineTo(footX, -4 + footY); c.stroke();
    c.fillStyle = '#4a2f22';
    rr(c, footX - 4, -9 + footY, 19, 9, 4); c.fill();
  }
  // coat (teal, flared hem)
  const coat = c.createLinearGradient(0, -118, 0, -42);
  coat.addColorStop(0, '#2e7d86'); coat.addColorStop(1, '#1d5560');
  c.fillStyle = coat;
  c.beginPath();
  c.moveTo(-17, -116); c.quadraticCurveTo(0, -124, 17, -116);
  c.lineTo(23, -46); c.quadraticCurveTo(0, -38, -23, -46); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,214,140,0.9)'; // brass buttons
  for (const by of [-104, -90, -76]) { c.beginPath(); c.arc(3, by, 2.6, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = '#173f47'; c.fillRect(-19, -66, 38, 6); // belt
  // arms swing opposite to legs
  c.strokeStyle = '#256a73'; c.lineWidth = 10;
  for (const dir of [1, -1]) {
    const handX = dir * 19 - swing * dir * 13, handY = -58 + Math.abs(swing) * 3;
    c.beginPath(); c.moveTo(dir * 15, -110); c.lineTo(handX, handY); c.stroke();
    c.fillStyle = '#f2c49b'; c.beginPath(); c.arc(handX, handY, 5.5, 0, Math.PI * 2); c.fill();
  }
  // satchel
  c.fillStyle = '#8a5a33'; rr(c, -26, -72, 20, 17, 4); c.fill();
  c.fillStyle = '#6e4525'; rr(c, -26, -72, 20, 7, 3); c.fill();
  // head
  c.fillStyle = '#f2c49b'; c.beginPath(); c.arc(2, -132, 16, 0, Math.PI * 2); c.fill();
  // hair: dark cap + bun, wind-blown strand
  c.fillStyle = '#3a2430';
  c.beginPath(); c.arc(-1, -137, 16.5, Math.PI * 0.95, Math.PI * 2.05); c.quadraticCurveTo(14, -124, 8, -120);
  c.quadraticCurveTo(-4, -128, -16, -122); c.closePath(); c.fill();
  c.beginPath(); c.arc(-13, -146, 8, 0, Math.PI * 2); c.fill();
  // face: eye, cheek, determined mouth
  c.fillStyle = '#26202a'; c.beginPath(); c.arc(10, -132, 2.2, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(232,130,110,0.55)'; c.beginPath(); c.arc(12, -126, 4, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#8a4a3a'; c.lineWidth = 1.8;
  c.beginPath(); c.arc(11, -124, 4, 0.3, 1.6); c.stroke();
  // red scarf: wrap + flowing tail behind
  const flutter = Math.sin(S.time * 3.2) * 4 + (m.walking ? 6 : 0);
  c.fillStyle = '#c63b3b';
  c.beginPath();
  c.moveTo(-8, -118); c.quadraticCurveTo(-34 - flutter, -112 + flutter * 0.4, -44 - flutter, -92 + flutter);
  c.quadraticCurveTo(-30, -94, -14, -104); c.closePath(); c.fill();
  c.fillStyle = '#d94a44'; rr(c, -13, -121, 30, 11, 5); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.18)'; rr(c, -13, -121, 30, 4, 2); c.fill();
  c.restore();
}

export function drawFerryman(c, x, y) {
  const breathe = Math.sin(S.time * 1.3) * 1.5;
  c.save(); c.translate(x, y);
  c.fillStyle = 'rgba(10,8,20,0.35)';
  c.beginPath(); c.ellipse(0, 2, 34, 8, 0, 0, Math.PI * 2); c.fill();
  // oilskin coat, mustard
  const coat = c.createLinearGradient(0, -120, 0, -30);
  coat.addColorStop(0, '#c99a3a'); coat.addColorStop(1, '#9a7226');
  c.fillStyle = coat;
  c.beginPath();
  c.moveTo(-24, -118 + breathe); c.quadraticCurveTo(0, -128 + breathe, 24, -118 + breathe);
  c.lineTo(30, -34); c.quadraticCurveTo(0, -26, -30, -34); c.closePath(); c.fill();
  // legs + boots
  c.strokeStyle = '#33302e'; c.lineWidth = 12; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-11, -40); c.lineTo(-13, -4); c.stroke();
  c.beginPath(); c.moveTo(11, -40); c.lineTo(15, -4); c.stroke();
  c.fillStyle = '#26221f';
  rr(c, -22, -9, 20, 9, 4); c.fill(); rr(c, 8, -9, 20, 9, 4); c.fill();
  // arm holding a lantern out
  c.strokeStyle = '#b8892f'; c.lineWidth = 11;
  c.beginPath(); c.moveTo(20, -108 + breathe); c.lineTo(46, -78 + breathe); c.stroke();
  c.beginPath(); c.moveTo(-20, -108 + breathe); c.lineTo(-30, -62); c.stroke();
  const sway = Math.sin(S.time * 1.8) * 3;
  c.save(); c.translate(50 + sway, -72 + breathe);
  const glow = c.createRadialGradient(0, 8, 2, 0, 8, 52);
  glow.addColorStop(0, 'rgba(255,196,96,0.55)'); glow.addColorStop(1, 'rgba(255,196,96,0)');
  c.fillStyle = glow; c.beginPath(); c.arc(0, 8, 52, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#3a3230'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(0, -14); c.lineTo(0, -4); c.stroke();
  c.fillStyle = '#3a3230'; rr(c, -10, -4, 20, 26, 4); c.fill();
  c.fillStyle = '#ffd27a'; rr(c, -6, 0, 12, 17, 3); c.fill();
  c.restore();
  // head, white beard, sou'wester hat
  c.fillStyle = '#e8b48c'; c.beginPath(); c.arc(0, -134 + breathe, 17, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#e9e4da';
  c.beginPath(); c.moveTo(-14, -128 + breathe); c.quadraticCurveTo(0, -96 + breathe, 14, -128 + breathe);
  c.quadraticCurveTo(6, -118 + breathe, 0, -120 + breathe); c.quadraticCurveTo(-6, -118 + breathe, -14, -128 + breathe);
  c.closePath(); c.fill();
  c.fillStyle = '#26202a';
  c.beginPath(); c.arc(-6, -136 + breathe, 2.1, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(7, -136 + breathe, 2.1, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#8a6a20';
  c.beginPath(); c.ellipse(0, -148 + breathe, 30, 8, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(0, -150 + breathe, 17, Math.PI, 0); c.fill();
  c.restore();
}
