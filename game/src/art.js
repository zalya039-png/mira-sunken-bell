// Painted scenes, drawn entirely with canvas gradients and layered shapes — no image assets.
// Each scene: sky/wall wash, far layer, mid props (the hotspots live on these), floor, fog/light,
// then a shared grain + vignette pass so it reads as one painted plate.

import { S, W, SCENE_H } from './config.js';
import { drawFerryman } from './character.js';

function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [t, col] of stops) g.addColorStop(t, col);
  return g;
}
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
// deterministic pseudo-random for grain / stars / planks
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function grainAndVignette(c) {
  const r = rng(12345);
  c.fillStyle = 'rgba(255,240,220,0.05)';
  for (let i = 0; i < 500; i++) c.fillRect(r() * W, r() * SCENE_H, 1.6, 1.6);
  c.fillStyle = 'rgba(8,6,18,0.06)';
  for (let i = 0; i < 500; i++) c.fillRect(r() * W, r() * SCENE_H, 1.6, 1.6);
  const v = c.createRadialGradient(W / 2, SCENE_H / 2, 320, W / 2, SCENE_H / 2, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(5,4,16,0.42)');
  c.fillStyle = v; c.fillRect(0, 0, W, SCENE_H);
}

function sparkle(c, x, y, t) {
  const a = 0.35 + 0.3 * Math.sin(t * 2.4 + x * 0.05);
  c.save(); c.globalAlpha = Math.max(0.12, a);
  c.strokeStyle = '#ffe9b0'; c.lineWidth = 2; c.lineCap = 'round';
  const r = 7;
  c.beginPath();
  c.moveTo(x - r, y); c.lineTo(x + r, y); c.moveTo(x, y - r); c.lineTo(x, y + r);
  c.stroke(); c.restore();
}

export function drawHotspotSparkles(c, hotspots) {
  for (const h of hotspots) sparkle(c, h.x + h.w - 8, h.y + 10, S.time);
}

/* ---------------- Harbor pier at dusk ---------------- */
function harbor(c) {
  const t = S.time, f = S.flags;
  c.fillStyle = grad(c, 0, 0, 0, 430, [[0, '#1d2a52'], [0.45, '#4a3a6b'], [0.75, '#b45a52'], [1, '#e8905a']]);
  c.fillRect(0, 0, W, 430);
  // early stars up top
  const r = rng(777); c.fillStyle = 'rgba(255,246,220,0.8)';
  for (let i = 0; i < 70; i++) { const y = r() * 170; c.globalAlpha = 0.25 + r() * 0.6; c.fillRect(r() * W, y, 2, 2); }
  c.globalAlpha = 1;
  // low sun + glow
  const sun = c.createRadialGradient(330, 395, 8, 330, 395, 230);
  sun.addColorStop(0, 'rgba(255,214,150,0.95)'); sun.addColorStop(0.18, 'rgba(255,160,90,0.55)'); sun.addColorStop(1, 'rgba(255,140,80,0)');
  c.fillStyle = sun; c.fillRect(60, 150, 560, 300);
  c.fillStyle = '#ffd9a0'; c.beginPath(); c.arc(330, 398, 34, 0, Math.PI * 2); c.fill();
  // distant headland + lighthouse silhouette
  c.fillStyle = '#2c2a4e';
  c.beginPath(); c.moveTo(0, 420); c.quadraticCurveTo(180, 350, 380, 405); c.quadraticCurveTo(560, 440, 720, 420);
  c.lineTo(720, 450); c.lineTo(0, 450); c.closePath(); c.fill();
  c.fillRect(96, 318, 16, 62);
  c.fillStyle = f.lampLit ? '#ffe9a8' : '#57486e'; c.fillRect(99, 306, 10, 12);
  // sea
  c.fillStyle = grad(c, 0, 420, 0, SCENE_H, [[0, '#7a4a5e'], [0.3, '#3d3a63'], [1, '#1c2347']]);
  c.fillRect(0, 420, W, SCENE_H - 420);
  // sun path on water
  for (let i = 0; i < 46; i++) {
    const y = 428 + i * 3.2, wob = Math.sin(t * 1.7 + i * 1.3) * 14;
    c.fillStyle = `rgba(255,${170 - i * 2},110,${0.5 - i * 0.009})`;
    c.fillRect(330 - 60 + wob + (i % 5) * 18, y, 26 - i * 0.3, 2.4);
  }
  // fog banks rolling in (the threat)
  for (let i = 0; i < 5; i++) {
    const fx = ((t * (7 + i * 2) + i * 330) % 1500) - 220;
    const fg = c.createRadialGradient(fx, 360 + i * 22, 10, fx, 360 + i * 22, 240);
    fg.addColorStop(0, 'rgba(214,220,238,0.34)'); fg.addColorStop(1, 'rgba(214,220,238,0)');
    c.fillStyle = fg;
    c.beginPath(); c.ellipse(fx, 360 + i * 22, 250, 46, 0, 0, Math.PI * 2); c.fill();
  }
  // clocktower + workshop building (mid layer)
  c.fillStyle = '#33294d'; c.fillRect(560, 210, 210, 290);           // workshop block
  c.fillStyle = '#241c3c';
  c.beginPath(); c.moveTo(545, 215); c.lineTo(665, 150); c.lineTo(785, 215); c.closePath(); c.fill();
  c.fillStyle = '#3d3059'; c.fillRect(618, 40, 94, 200);              // tower
  c.fillStyle = '#241c3c';
  c.beginPath(); c.moveTo(606, 48); c.lineTo(665, -6); c.lineTo(724, 48); c.closePath(); c.fill();
  // clock face
  c.fillStyle = '#e8dcc0'; c.beginPath(); c.arc(665, 105, 33, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#574a33'; c.lineWidth = 4; c.beginPath(); c.arc(665, 105, 33, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = '#33302e'; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(665, 105); c.lineTo(665, 84); c.stroke();
  c.beginPath(); c.moveTo(665, 105); c.lineTo(682, 114); c.stroke();
  // lit workshop windows
  c.fillStyle = 'rgba(255,196,110,0.92)';
  rr(c, 582, 300, 34, 46, 4); c.fill(); rr(c, 716, 300, 34, 46, 4); c.fill();
  c.strokeStyle = '#241c3c'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(599, 300); c.lineTo(599, 346); c.moveTo(733, 300); c.lineTo(733, 346); c.stroke();
  // workshop door
  c.fillStyle = '#4a3428'; rr(c, 608, 272, 88, 228, 6); c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 2;
  for (const px of [630, 652, 674]) { c.beginPath(); c.moveTo(px, 280); c.lineTo(px, 494); c.stroke(); }
  c.fillStyle = '#c9a24a'; c.beginPath(); c.arc(682, 392, 6, 0, Math.PI * 2); c.fill();
  if (!f.unlocked) { c.fillStyle = '#8a8f9e'; rr(c, 672, 402, 20, 24, 4); c.fill(); } // padlock
  c.fillStyle = '#e8dcc0'; c.font = 'bold 15px Georgia, serif'; c.textAlign = 'center';
  c.fillText('WORKSHOP', 652, 262);
  // greenhouse silhouette right
  c.fillStyle = 'rgba(46,84,74,0.9)';
  c.beginPath(); c.moveTo(1140, 500); c.lineTo(1140, 380); c.quadraticCurveTo(1205, 290, 1280, 360);
  c.lineTo(1280, 500); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(190,230,205,0.5)'; c.lineWidth = 3;
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(1150 + i * 34, 500); c.quadraticCurveTo(1160 + i * 30, 360, 1210 + i * 22, 330); c.stroke(); }
  c.fillStyle = 'rgba(255,220,150,0.75)'; rr(c, 1172, 392, 56, 108, 24); c.fill(); // gate glow
  // pier deck
  c.fillStyle = grad(c, 0, 478, 0, SCENE_H, [[0, '#6b4a34'], [1, '#3d2a20']]);
  c.beginPath(); c.moveTo(0, 500); c.lineTo(W, 486); c.lineTo(W, SCENE_H); c.lineTo(0, SCENE_H); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(20,12,8,0.45)'; c.lineWidth = 2;
  for (let i = 0; i < 22; i++) { const x = i * 62; c.beginPath(); c.moveTo(x, 498 - x * 0.01); c.lineTo(x - 18, SCENE_H); c.stroke(); }
  for (const y of [522, 550]) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y - 12); c.stroke(); }
  // piles + rope rail
  c.fillStyle = '#2e2018';
  for (const x of [40, 300, 560, 820, 1080]) c.fillRect(x, 470, 16, 60);
  // ferry boat bobbing
  const bobY = Math.sin(t * 1.1) * 4;
  c.save(); c.translate(0, bobY);
  c.fillStyle = '#5a3a2c';
  c.beginPath(); c.moveTo(70, 468); c.lineTo(340, 468); c.quadraticCurveTo(310, 512, 250, 516);
  c.lineTo(130, 516); c.quadraticCurveTo(90, 505, 70, 468); c.closePath(); c.fill();
  c.fillStyle = '#7a4f36'; c.fillRect(70, 458, 270, 13);
  c.strokeStyle = '#3d2a20'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(205, 458); c.lineTo(205, 350); c.stroke();
  c.fillStyle = 'rgba(238,228,205,0.92)';
  c.beginPath(); c.moveTo(212, 356); c.quadraticCurveTo(268, 400, 214, 448); c.closePath(); c.fill();
  c.restore();
  // crate
  c.fillStyle = '#8a6238'; rr(c, 438, 452, 96, 72, 4); c.fill();
  c.strokeStyle = '#5f4126'; c.lineWidth = 4; rr(c, 438, 452, 96, 72, 4); c.stroke();
  c.beginPath(); c.moveTo(438, 452); c.lineTo(534, 524); c.moveTo(534, 452); c.lineTo(438, 524); c.stroke();
  if (f.crateOpen) { c.fillStyle = '#a87a48'; c.save(); c.translate(438, 452); c.rotate(-0.5); c.fillRect(0, -12, 96, 14); c.restore(); }
  // harbor lamp
  c.strokeStyle = '#22242e'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.moveTo(865, 512); c.lineTo(865, 268); c.stroke();
  c.beginPath(); c.moveTo(865, 268); c.quadraticCurveTo(865, 240, 838, 238); c.stroke();
  if (f.lampLit) {
    const flick = 0.9 + Math.sin(t * 9) * 0.05 + Math.sin(t * 23) * 0.04;
    const lg = c.createRadialGradient(838, 262, 4, 838, 262, 190 * flick);
    lg.addColorStop(0, 'rgba(255,224,150,0.95)'); lg.addColorStop(0.25, 'rgba(255,190,100,0.45)'); lg.addColorStop(1, 'rgba(255,170,80,0)');
    c.fillStyle = lg; c.beginPath(); c.arc(838, 262, 190 * flick, 0, Math.PI * 2); c.fill();
  }
  c.fillStyle = '#22242e'; rr(c, 816, 238, 44, 52, 6); c.fill();
  c.fillStyle = f.lampLit ? '#ffe6a8' : (f.lampOiled ? '#c9b183' : '#5a5f74');
  rr(c, 823, 246, 30, 36, 4); c.fill();
  c.fillStyle = '#22242e';
  c.beginPath(); c.moveTo(810, 240); c.lineTo(838, 218); c.lineTo(866, 240); c.closePath(); c.fill();
  // bell gantry + the great bell
  c.strokeStyle = '#3a2a20'; c.lineWidth = 16;
  c.beginPath(); c.moveTo(1006, 512); c.lineTo(1022, 196); c.stroke();
  c.beginPath(); c.moveTo(1148, 512); c.lineTo(1132, 196); c.stroke();
  c.lineWidth = 18; c.beginPath(); c.moveTo(990, 190); c.lineTo(1164, 190); c.stroke();
  c.strokeStyle = '#5a4230'; c.lineWidth = 7;
  c.beginPath(); c.moveTo(1012, 330); c.lineTo(1142, 250); c.stroke();
  const swing = Math.sin(t * 2.2) * (S.bellSwing || 0);
  c.save(); c.translate(1077, 196); c.rotate(swing * 0.16);
  c.strokeStyle = '#6b543a'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 26); c.stroke();
  const bellG = grad(c, -62, 26, 62, 150, [[0, '#8a6a34'], [0.35, '#d9b264'], [0.6, '#a87f3e'], [1, '#6e5226']]);
  c.fillStyle = bellG;
  c.beginPath();
  c.moveTo(-20, 30); c.quadraticCurveTo(-58, 60, -60, 128);
  c.quadraticCurveTo(-72, 146, -58, 152); c.lineTo(58, 152);
  c.quadraticCurveTo(72, 146, 60, 128); c.quadraticCurveTo(58, 60, 20, 30);
  c.quadraticCurveTo(0, 20, -20, 30); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,240,200,0.26)'; c.fillRect(-36, 56, 9, 76);
  c.fillStyle = '#4a3a20'; c.beginPath(); c.arc(swing * 26, 158, 11, 0, Math.PI * 2); c.fill(); // clapper
  // rope: rotted stub vs new rope down to the cleat
  c.strokeStyle = f.ropeFixed ? '#c9a86a' : '#7a6a52'; c.lineWidth = f.ropeFixed ? 6 : 4;
  c.setLineDash(f.ropeFixed ? [] : [7, 6]);
  c.beginPath(); c.moveTo(0, 152);
  if (f.ropeFixed) { c.quadraticCurveTo(14, 240, -6, 316); } else { c.quadraticCurveTo(8, 190, 2, 222); }
  c.stroke(); c.setLineDash([]);
  c.restore();
  drawFerryman(c, 212, 512);
  // gulls
  c.strokeStyle = 'rgba(240,235,245,0.75)'; c.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) {
    const gx = ((t * 22 + i * 300) % 1400) - 60, gy = 90 + i * 34 + Math.sin(t * 2 + i) * 6;
    const flap = Math.sin(t * 6 + i * 2) * 5;
    c.beginPath(); c.moveTo(gx - 11, gy + flap); c.quadraticCurveTo(gx, gy - 5, gx + 1, gy);
    c.quadraticCurveTo(gx + 3, gy - 5, gx + 13, gy + flap); c.stroke();
  }
}

/* ---------------- Clocktower workshop ---------------- */
function workshop(c) {
  const t = S.time, f = S.flags;
  c.fillStyle = grad(c, 0, 0, 0, SCENE_H, [[0, '#4a3a30'], [0.6, '#5d4836'], [1, '#3a2c22']]);
  c.fillRect(0, 0, W, SCENE_H);
  // plank walls
  c.strokeStyle = 'rgba(30,20,14,0.35)'; c.lineWidth = 2;
  for (let x = 40; x < W; x += 72) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 470); c.stroke(); }
  // floorboards in perspective
  c.fillStyle = grad(c, 0, 462, 0, SCENE_H, [[0, '#7a5a3c'], [1, '#4a3423']]);
  c.fillRect(0, 462, W, SCENE_H - 462);
  c.strokeStyle = 'rgba(24,16,10,0.5)';
  for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(i * 90, 462); c.lineTo(i * 90 - 60, SCENE_H); c.stroke(); }
  c.beginPath(); c.moveTo(0, 505); c.lineTo(W, 505); c.moveTo(0, 542); c.lineTo(W, 542); c.stroke();
  // rug
  c.fillStyle = '#7a3542'; c.beginPath(); c.ellipse(640, 532, 240, 34, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#c9a24a'; c.lineWidth = 3; c.beginPath(); c.ellipse(640, 532, 214, 27, 0, 0, Math.PI * 2); c.stroke();
  // round window with dusk outside
  const wg = c.createRadialGradient(650, 170, 10, 650, 170, 95);
  wg.addColorStop(0, '#e8905a'); wg.addColorStop(0.6, '#8a5a72'); wg.addColorStop(1, '#3d3a63');
  c.fillStyle = wg; c.beginPath(); c.arc(650, 170, 88, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#ffd9a0'; c.beginPath(); c.arc(618, 212, 17, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#33241a'; c.lineWidth = 10; c.beginPath(); c.arc(650, 170, 88, 0, Math.PI * 2); c.stroke();
  c.lineWidth = 6;
  c.beginPath(); c.moveTo(562, 170); c.lineTo(738, 170); c.moveTo(650, 82); c.lineTo(650, 258); c.stroke();
  // light shaft
  c.fillStyle = 'rgba(255,190,120,0.13)';
  c.beginPath(); c.moveTo(585, 230); c.lineTo(720, 230); c.lineTo(880, 540); c.lineTo(560, 540); c.closePath(); c.fill();
  // hanging lamp
  c.strokeStyle = '#2c2018'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(400, 0); c.lineTo(400, 92); c.stroke();
  const lg = c.createRadialGradient(400, 118, 4, 400, 118, 210);
  lg.addColorStop(0, 'rgba(255,214,140,0.8)'); lg.addColorStop(1, 'rgba(255,190,100,0)');
  c.fillStyle = lg; c.beginPath(); c.arc(400, 118, 210, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#2c3a3a';
  c.beginPath(); c.moveTo(362, 118); c.quadraticCurveTo(400, 78, 438, 118); c.closePath(); c.fill();
  c.fillStyle = '#ffe2a0'; c.beginPath(); c.arc(400, 120, 13, 0, Math.PI * 2); c.fill();
  // door to pier (left)
  c.fillStyle = '#4a3428'; rr(c, 46, 258, 88, 244, 6); c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 2;
  for (const px of [68, 90, 112]) { c.beginPath(); c.moveTo(px, 266); c.lineTo(px, 496); c.stroke(); }
  c.fillStyle = '#c9a24a'; c.beginPath(); c.arc(122, 388, 6, 0, Math.PI * 2); c.fill();
  // shelves with oil cans + jars
  c.fillStyle = '#5a4030'; c.fillRect(320, 352, 180, 12); c.fillRect(320, 272, 180, 12);
  const canCols = ['#b8543e', '#3e7a8a', '#c9a24a', '#5a7a4a'];
  for (let i = 0; i < 4; i++) {
    if (i === 1 && f.tookCan) continue;
    const x = 338 + i * 42;
    c.fillStyle = canCols[i]; rr(c, x, 306, 30, 46, 5); c.fill();
    c.fillStyle = '#33241a'; c.fillRect(x + 9, 296, 12, 11);
    c.fillStyle = 'rgba(255,240,210,0.85)'; c.fillRect(x + 5, 322, 20, 14);
  }
  for (let i = 0; i < 3; i++) {
    const x = 344 + i * 52;
    c.fillStyle = 'rgba(190,220,225,0.55)'; rr(c, x, 228, 34, 44, 7); c.fill();
    c.fillStyle = '#8a6238'; c.fillRect(x + 4, 220, 26, 10);
  }
  // coil of rope on a peg / barrel
  c.fillStyle = '#6b4a34'; rr(c, 150, 428, 96, 76, 8); c.fill();
  c.strokeStyle = '#4a3423'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(150, 452); c.lineTo(246, 452); c.moveTo(150, 480); c.lineTo(246, 480); c.stroke();
  if (!f.tookRope) {
    c.strokeStyle = '#c9a86a'; c.lineWidth = 9;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(198, 414 - i * 13, 46 - i * 7, 17, 0, 0, Math.PI * 2); c.stroke(); }
    c.strokeStyle = '#a8843e'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(238, 402); c.quadraticCurveTo(262, 440, 250, 486); c.stroke();
  }
  // workbench with tools, vice, half-mended clock
  c.fillStyle = '#7a5638'; c.fillRect(536, 420, 312, 20);
  c.fillStyle = '#5a4030'; c.fillRect(552, 440, 22, 66); c.fillRect(810, 440, 22, 66);
  c.fillStyle = '#4a3428'; c.fillRect(552, 478, 280, 12);
  c.fillStyle = '#e8dcc0'; c.beginPath(); c.arc(640, 392, 30, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#8a6a34'; c.lineWidth = 5; c.beginPath(); c.arc(640, 392, 30, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = '#33302e'; c.lineWidth = 3.4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(640, 392); c.lineTo(640, 372); c.moveTo(640, 392); c.lineTo(654, 400); c.stroke();
  c.strokeStyle = '#9aa2b2'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(720, 416); c.lineTo(766, 398); c.stroke();      // wrench-ish
  c.beginPath(); c.arc(772, 396, 9, 0.6, 5.4); c.stroke();
  c.fillStyle = '#b8543e'; rr(c, 556, 396, 44, 24, 4); c.fill();          // toolbox
  c.strokeStyle = '#7a3428'; c.lineWidth = 4;
  c.beginPath(); c.arc(578, 396, 13, Math.PI, 0); c.stroke();
  // tool drawer cabinet
  c.fillStyle = '#5d6a72'; rr(c, 884, 384, 140, 122, 6); c.fill();
  for (let i = 0; i < 3; i++) {
    c.fillStyle = i === 1 && f.drawerOpen ? '#48545c' : '#6b7a82';
    rr(c, 896, 396 + i * 36, 116, 28, 4); c.fill();
    c.fillStyle = '#c9a24a'; rr(c, 938, 406 + i * 36, 32, 7, 3); c.fill();
  }
  if (f.drawerOpen && !f.tookStriker) { c.fillStyle = '#ffd27a'; sparkle(c, 954, 424, t); }
  // great clock gears (right wall), slowly turning
  drawGear(c, 1086, 196, 92, 12, t * 0.14, '#a8843e');
  drawGear(c, 1178, 300, 58, 10, -t * 0.22 + 0.4, '#8a6a34');
  drawGear(c, 1006, 322, 46, 9, -t * 0.28, '#c9a24a');
  // pendulum
  const pa = Math.sin(t * 1.5) * 0.22;
  c.strokeStyle = '#c9a24a'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(1086, 196); c.lineTo(1086 + Math.sin(pa) * 190, 196 + Math.cos(pa) * 190); c.stroke();
  c.fillStyle = '#d9b264'; c.beginPath();
  c.arc(1086 + Math.sin(pa) * 196, 196 + Math.cos(pa) * 196, 24, 0, Math.PI * 2); c.fill();
  // blueprints pinned up
  c.fillStyle = '#d8e2ea'; c.save(); c.translate(238, 150); c.rotate(-0.04); c.fillRect(-52, -66, 104, 132);
  c.strokeStyle = '#5a7a9e'; c.lineWidth = 2;
  c.beginPath(); c.arc(0, -18, 30, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.moveTo(-38, 34); c.lineTo(38, 34); c.moveTo(-38, 50); c.lineTo(24, 50); c.stroke();
  c.restore();
}

function drawGear(c, x, y, rad, teeth, rot, col) {
  c.save(); c.translate(x, y); c.rotate(rot);
  c.fillStyle = col;
  for (let i = 0; i < teeth; i++) {
    c.save(); c.rotate(i / teeth * Math.PI * 2);
    c.fillRect(-rad * 0.11, -rad * 1.14, rad * 0.22, rad * 0.3);
    c.restore();
  }
  c.beginPath(); c.arc(0, 0, rad, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#4a3a30'; c.beginPath(); c.arc(0, 0, rad * 0.68, 0, Math.PI * 2); c.fill();
  c.fillStyle = col;
  for (let i = 0; i < 5; i++) {
    c.save(); c.rotate(i / 5 * Math.PI * 2);
    c.fillRect(-rad * 0.09, -rad * 0.68, rad * 0.18, rad * 0.68);
    c.restore();
  }
  c.beginPath(); c.arc(0, 0, rad * 0.2, 0, Math.PI * 2); c.fill();
  c.restore();
}

/* ---------------- Greenhouse ---------------- */
function greenhouse(c) {
  const t = S.time, f = S.flags;
  c.fillStyle = grad(c, 0, 0, 0, SCENE_H, [[0, '#2e4a5e'], [0.5, '#4a6a5e'], [1, '#2c4638']]);
  c.fillRect(0, 0, W, SCENE_H);
  // glass dome panes with dusk sky
  c.save();
  c.beginPath(); c.moveTo(60, 470); c.quadraticCurveTo(90, 60, 640, 26);
  c.quadraticCurveTo(1190, 60, 1220, 470); c.lineTo(60, 470); c.closePath(); c.clip();
  c.fillStyle = grad(c, 0, 0, 0, 470, [[0, '#33477a'], [0.55, '#7a5a7e'], [1, '#c97a5a']]);
  c.fillRect(0, 0, W, 470);
  const r = rng(4242); c.fillStyle = 'rgba(255,246,220,0.85)';
  for (let i = 0; i < 50; i++) { c.globalAlpha = 0.3 + r() * 0.6; c.fillRect(r() * W, r() * 200, 2, 2); }
  c.globalAlpha = 1;
  c.fillStyle = '#f4ecd8'; c.beginPath(); c.arc(1010, 104, 26, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#7a5a7e'; c.beginPath(); c.arc(1022, 96, 22, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(200,232,214,0.55)'; c.lineWidth = 5;
  for (let i = 0; i <= 8; i++) {
    const x = 90 + i * 138;
    c.beginPath(); c.moveTo(x, 470); c.quadraticCurveTo(x + (640 - x) * 0.25, 120, 640, 30); c.stroke();
  }
  for (const [y, w] of [[140, 900], [250, 1060], [360, 1150]]) {
    c.beginPath(); c.ellipse(640, y + 130, w / 2, 130, 0, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
  }
  c.restore();
  // warm light shaft
  c.fillStyle = 'rgba(255,205,140,0.10)';
  c.beginPath(); c.moveTo(480, 60); c.lineTo(760, 60); c.lineTo(980, 540); c.lineTo(420, 540); c.closePath(); c.fill();
  // stone floor + path
  c.fillStyle = grad(c, 0, 462, 0, SCENE_H, [[0, '#5a6a58'], [1, '#33402f']]);
  c.fillRect(0, 462, W, SCENE_H - 462);
  c.fillStyle = '#8a8a76';
  c.beginPath(); c.moveTo(560, 470); c.lineTo(740, 470); c.lineTo(860, SCENE_H); c.lineTo(440, SCENE_H); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(40,44,36,0.5)'; c.lineWidth = 2;
  for (const y of [492, 522, 552]) { c.beginPath(); c.moveTo(520 - (y - 470), y); c.lineTo(780 + (y - 470), y); c.stroke(); }
  // background plant silhouettes
  drawPlant(c, 90, 480, 1.5, '#24402e', t, 0);
  drawPlant(c, 1190, 486, 1.7, '#24402e', t, 2);
  drawPlant(c, 430, 478, 1.1, '#2c4c36', t, 4);
  drawPlant(c, 900, 476, 1.2, '#2c4c36', t, 1);
  // sunpetal bed (left) — glowing blooms
  c.fillStyle = '#4a3428'; rr(c, 128, 462, 262, 52, 8); c.fill();
  c.fillStyle = '#5d4230'; rr(c, 128, 462, 262, 14, 7); c.fill();
  for (let i = 0; i < 7; i++) {
    const x = 158 + i * 36, sway = Math.sin(t * 1.4 + i * 1.7) * 4;
    c.strokeStyle = '#3e7a4a'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(x, 466); c.quadraticCurveTo(x + sway, 420, x + sway * 1.6, 392 - (i % 3) * 16); c.stroke();
    if (!(f.tookPetal && i === 3)) drawSunpetal(c, x + sway * 1.6, 388 - (i % 3) * 16, 15, t + i);
    drawLeaf(c, x - 8, 440, -0.7, '#3e7a4a'); drawLeaf(c, x + 9, 448, 0.7, '#35703f');
  }
  // oil press (center): frame, screw, wheel, drip tray
  c.fillStyle = '#4a3a30';
  c.fillRect(548, 300, 26, 196); c.fillRect(688, 300, 26, 196);
  c.fillRect(532, 282, 198, 30);
  c.fillStyle = '#6b4a34'; rr(c, 566, 428, 130, 68, 8); c.fill();      // press bed / barrel
  c.strokeStyle = '#3a2a20'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(566, 452); c.lineTo(696, 452); c.moveTo(566, 474); c.lineTo(696, 474); c.stroke();
  c.fillStyle = '#8a8f9e'; c.fillRect(618, 312, 26, 92);               // screw column
  c.strokeStyle = '#5a5f6e'; c.lineWidth = 4;
  for (let y = 322; y < 400; y += 13) { c.beginPath(); c.moveTo(618, y); c.lineTo(644, y + 8); c.stroke(); }
  c.fillStyle = '#5d6a72'; rr(c, 584, 402, 94, 28, 5); c.fill();       // press plate
  // big hand wheel
  c.save(); c.translate(631, 262); c.rotate(f.pressTurned ? t * 0.0 + 1.2 : 0.4);
  c.strokeStyle = '#b8543e'; c.lineWidth = 9;
  c.beginPath(); c.arc(0, 0, 44, 0, Math.PI * 2); c.stroke();
  c.lineWidth = 6;
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 44, Math.sin(a) * 44); c.stroke(); }
  c.fillStyle = '#7a3428'; c.beginPath(); c.arc(0, 0, 10, 0, Math.PI * 2); c.fill();
  c.restore();
  if (f.oilPressed) { // golden drip + glow in tray
    c.fillStyle = 'rgba(255,196,80,0.85)';
    c.beginPath(); c.ellipse(631, 496, 34, 6, 0, 0, Math.PI * 2); c.fill();
  }
  c.fillStyle = '#e8dcc0'; c.font = 'bold 14px Georgia, serif'; c.textAlign = 'center';
  c.fillText('SUNPETAL PRESS', 631, 532);
  // watering can
  c.fillStyle = '#3e7a8a';
  c.beginPath(); c.moveTo(818, 508); c.lineTo(826, 462); c.lineTo(876, 462); c.lineTo(884, 508); c.closePath(); c.fill();
  c.strokeStyle = '#2e5a66'; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(826, 478); c.lineTo(792, 452); c.stroke();
  c.beginPath(); c.arc(851, 458, 24, Math.PI, 0); c.stroke();
  c.fillStyle = '#2e5a66'; c.beginPath(); c.ellipse(788, 448, 10, 6, -0.7, 0, Math.PI * 2); c.fill();
  // beehive + sleepy bees
  c.fillStyle = '#c9a24a';
  for (let i = 0; i < 4; i++) { rr(c, 988 + i * 6, 452 - i * 34, 118 - i * 12, 36, 12); c.fill(); }
  c.fillStyle = '#8a6a34'; c.beginPath(); c.ellipse(1047, 452, 16, 9, 0, 0, Math.PI * 2); c.fill();
  for (let i = 0; i < 5; i++) {
    const bx = 1000 + Math.sin(t * 0.9 + i * 2.4) * 60, by = 356 + Math.cos(t * 1.3 + i * 1.9) * 26;
    c.fillStyle = '#e8c33a'; c.beginPath(); c.ellipse(bx, by, 7, 5, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#33302e'; c.fillRect(bx - 2, by - 5, 4, 10);
    c.fillStyle = 'rgba(255,255,255,0.65)';
    c.beginPath(); c.ellipse(bx, by - 7, 6, 3, Math.sin(t * 30 + i) * 0.5, 0, Math.PI * 2); c.fill();
  }
  // hanging vines + lanterns
  for (const vx of [220, 1060]) {
    c.strokeStyle = '#35703f'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(vx, 40);
    c.quadraticCurveTo(vx + Math.sin(t + vx) * 8, 150, vx + Math.sin(t * 0.8 + vx) * 12, 240); c.stroke();
    for (let i = 0; i < 5; i++) drawLeaf(c, vx + Math.sin(t + vx + i) * 8, 80 + i * 38, i % 2 ? 0.9 : -0.9, '#3e7a4a');
  }
  for (const lx of [350, 940]) {
    const sway = Math.sin(t * 1.2 + lx) * 5;
    c.strokeStyle = '#2c4638'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(lx, 60); c.lineTo(lx + sway, 150); c.stroke();
    const lg = c.createRadialGradient(lx + sway, 168, 3, lx + sway, 168, 86);
    lg.addColorStop(0, 'rgba(255,220,150,0.75)'); lg.addColorStop(1, 'rgba(255,205,130,0)');
    c.fillStyle = lg; c.beginPath(); c.arc(lx + sway, 168, 86, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#ffe2a0'; rr(c, lx + sway - 11, 152, 22, 30, 8); c.fill();
  }
  // gate back to pier (right)
  c.fillStyle = 'rgba(255,220,150,0.28)'; rr(c, 1160, 330, 92, 172, 40); c.fill();
  c.strokeStyle = '#cfe6d4'; c.lineWidth = 5; rr(c, 1160, 330, 92, 172, 40); c.stroke();
  c.beginPath(); c.moveTo(1206, 330); c.lineTo(1206, 502); c.stroke();
}

function drawPlant(c, x, y, s, col, t, seed) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.34 + Math.sin(t * 0.9 + seed + i) * 0.04;
    const len = 90 - Math.abs(i - 3) * 13;
    c.strokeStyle = col; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0);
    c.quadraticCurveTo(Math.cos(a) * len * 0.6, Math.sin(a) * len * 0.7, Math.cos(a) * len, Math.sin(a) * len + 16);
    c.stroke();
  }
  c.restore();
}
function drawLeaf(c, x, y, rot, col) {
  c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = col;
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(14, -9, 30, 0); c.quadraticCurveTo(14, 9, 0, 0); c.fill();
  c.restore();
}
export function drawSunpetal(c, x, y, r, t) {
  const glow = c.createRadialGradient(x, y, 2, x, y, r * 2.6);
  glow.addColorStop(0, 'rgba(255,205,90,0.55)'); glow.addColorStop(1, 'rgba(255,190,80,0)');
  c.fillStyle = glow; c.beginPath(); c.arc(x, y, r * 2.6, 0, Math.PI * 2); c.fill();
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2 + Math.sin(t * 1.2) * 0.06;
    c.save(); c.translate(x, y); c.rotate(a);
    c.fillStyle = i % 2 ? '#f2a83a' : '#ffc95e';
    c.beginPath(); c.ellipse(r * 0.85, 0, r * 0.75, r * 0.34, 0, 0, Math.PI * 2); c.fill();
    c.restore();
  }
  c.fillStyle = '#8a5a24'; c.beginPath(); c.arc(x, y, r * 0.42, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#c98a3a';
  for (let i = 0; i < 6; i++) { const a = i * 1.05; c.beginPath(); c.arc(x + Math.cos(a) * r * 0.22, y + Math.sin(a) * r * 0.22, 1.8, 0, Math.PI * 2); c.fill(); }
}

export function drawScene(c) {
  if (S.scene === 'harbor') harbor(c);
  else if (S.scene === 'workshop') workshop(c);
  else greenhouse(c);
  grainAndVignette(c);
}
