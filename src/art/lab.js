/** Detailed, procedural Launch Lab set dressing (render only). */
import { PAL, rr, ellipse, inked, fillPath, strokePath, linear, hexA, bigText } from './art.js';
import { fillTexturedPath, drawContactShadow, drawSoftLight } from './cinematic.js';
import { LAUNCH } from '../config/config.js';

function windowWithRoom(ctx, x, y, w, h, warm = false) {
  inked(ctx, () => rr(ctx, x - 7, y - 7, w + 14, h + 14, 7), '#493b35', { stroke: PAL.ink, width: 3 });
  const glass = ctx.createLinearGradient(x, y, x + w, y + h);
  glass.addColorStop(0, warm ? '#ffe6a0' : '#a8e4e8');
  glass.addColorStop(0.55, warm ? '#c98c55' : '#5b9fb5');
  glass.addColorStop(1, warm ? '#6b4a3c' : '#28546e');
  ctx.fillStyle = glass;
  ctx.fillRect(x, y, w, h);
  // A tiny interior, rather than an opaque black/blue rectangle.
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = warm ? 'rgba(70,35,25,0.32)' : 'rgba(20,45,65,0.30)';
  ctx.fillRect(x, y + h * 0.62, w, h * 0.38);
  ctx.fillStyle = warm ? 'rgba(255,220,135,0.55)' : 'rgba(180,240,240,0.35)';
  ctx.beginPath(); ctx.arc(x + w * 0.72, y + h * 0.28, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 5, y + h - 8); ctx.lineTo(x + w * 0.55, y + 5); ctx.stroke();
  ctx.restore();
  strokePath(ctx, () => {
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
    ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2);
  }, '#493b35', 4);
  strokePath(ctx, () => rr(ctx, x - 2, y - 2, w + 4, h + 4, 4), 'rgba(255,240,190,0.55)', 1.5);
}

function drawShack(ctx, world, t) {
  const x = LAUNCH.startX - 520;
  const ground = world.floorAt(LAUNCH.startX - 400) - 2;
  drawContactShadow(ctx, x, ground + 4, 310, 28, 0.32);
  ctx.save();
  ctx.translate(x, ground);
  ctx.scale(1.5, 1.5);

  const body = () => rr(ctx, -170, -230, 340, 240, 12);
  inked(ctx, body, linear(ctx, -170, -230, 170, 10, [[0, '#d6b47e'], [0.48, '#b9915e'], [1, '#806044']]), { stroke: PAL.ink, width: 5 });
  fillTexturedPath(ctx, body, 'wood', 0.30);
  // Right-side ambient occlusion and a narrow left bevel catch the key light.
  ctx.save();
  body(); ctx.clip();
  const ao = ctx.createLinearGradient(-170, 0, 170, 0);
  ao.addColorStop(0, 'rgba(255,239,190,0.18)');
  ao.addColorStop(0.42, 'rgba(255,255,255,0)');
  ao.addColorStop(1, 'rgba(35,35,45,0.28)');
  ctx.fillStyle = ao; ctx.fillRect(-170, -230, 340, 240);
  ctx.strokeStyle = 'rgba(70,45,30,0.20)'; ctx.lineWidth = 1.2;
  for (let y = -195; y < 5; y += 31) {
    ctx.beginPath(); ctx.moveTo(-165, y); ctx.lineTo(165, y + 2); ctx.stroke();
  }
  ctx.restore();
  strokePath(ctx, () => { ctx.beginPath(); ctx.moveTo(-164, -218); ctx.lineTo(-164, -2); }, 'rgba(255,239,190,0.65)', 2);

  const roof = () => {
    ctx.beginPath(); ctx.moveTo(-200, -230); ctx.lineTo(0, -330); ctx.lineTo(200, -230); ctx.closePath();
  };
  inked(ctx, roof, linear(ctx, -100, -330, 100, -230, [[0, '#c18a51'], [0.5, '#996039'], [1, '#654029']]), { stroke: PAL.ink, width: 5 });
  fillTexturedPath(ctx, roof, 'wood', 0.28);
  ctx.save(); roof(); ctx.clip();
  ctx.strokeStyle = 'rgba(55,30,20,0.32)'; ctx.lineWidth = 2;
  for (let i = -180; i <= 180; i +=  30) {
    ctx.beginPath(); ctx.moveTo(i, -232); ctx.lineTo(i * 0.52, -318); ctx.stroke();
  }
  ctx.restore();
  strokePath(ctx, () => { ctx.beginPath(); ctx.moveTo(-194, -232); ctx.lineTo(0, -326); ctx.lineTo(194, -232); }, 'rgba(255,211,145,0.55)', 2);

  windowWithRoom(ctx, -137, -184, 70, 70, false);
  windowWithRoom(ctx, 67, -184, 70, 70, true);
  // Door, handle and a small step give the building a real entrance.
  inked(ctx, () => rr(ctx, -25, -105, 50, 105, 5), linear(ctx, -25, -105, 25, 0, [[0, '#6e4934'], [1, '#3c2d29']]), { stroke: PAL.ink, width: 3 });
  fillPath(ctx, () => ellipse(ctx, 15, -52, 3.5, 3.5), '#ffd98a');
  inked(ctx, () => rr(ctx, -34, -2, 68, 8, 3), '#8b7160', { stroke: PAL.ink, width: 2 });

  // Sign, water tank, pipe and cable are small scale cues.
  const sign = () => rr(ctx, -150, -70, 300, 54, 8);
  inked(ctx, sign, linear(ctx, -150, -70, 150, -16, [[0, '#a87945'], [1, '#68442e']]), { stroke: PAL.ink, width: 4 });
  fillTexturedPath(ctx, sign, 'wood', 0.24);
  bigText(ctx, "PROF. FROG'S LAUNCH LAB", 0, -43, 22, '#ffe6a0', { stroke: PAL.ink, strokeWidth: 5 });
  inked(ctx, () => rr(ctx, 102, -356, 42,  30, 8), linear(ctx, 102, -356, 144, -326, [[0, '#d5e2e8'], [1, '#687b8c']]), { stroke: PAL.ink, width: 3 });
  strokePath(ctx, () => { ctx.beginPath(); ctx.moveTo(123, -326); ctx.lineTo(123, -230); ctx.moveTo(123, -300); ctx.lineTo(165, -300); }, '#59616b', 5);
  strokePath(ctx, () => {
    ctx.beginPath(); ctx.moveTo(-150, -330); ctx.bezierCurveTo(-80, -380, 40, -370, 102, -340);
  }, '#292b35', 2.2);
  ctx.restore();
}

function drawCatapult(ctx, t, launched) {
  const x = LAUNCH.startX - 40;
  const y = LAUNCH.startY + 44;
  drawContactShadow(ctx, x, y + 70, 125, 15, 0.30);
  ctx.save();
  ctx.translate(x, y);
  const base = () => rr(ctx, -96, 10, 192, 34, 10);
  inked(ctx, base, linear(ctx, 0, 10, 0, 44, [[0, '#9aaabd'], [0.45, '#5b6a86'], [1, '#303b55']]), { stroke: PAL.ink, width: 4 });
  fillTexturedPath(ctx, base, 'metal', 0.28);
  for (const side of [-1, 1]) {
    const wx = side * 60;
    inked(ctx, () => ellipse(ctx, wx, 44, 22, 14), '#27334a', { stroke: PAL.ink, width: 3 });
    inked(ctx, () => ellipse(ctx, wx, 44, 10, 6), '#9aaabd', { stroke: PAL.ink, width: 2 });
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2;
      strokePath(ctx, () => { ctx.beginPath(); ctx.moveTo(wx + Math.cos(a) * 15, 44 + Math.sin(a) * 9); ctx.lineTo(wx + Math.cos(a) * 21, 44 + Math.sin(a) * 13); }, '#9aaabd', 1.5);
    }
  }
  ctx.save();
  ctx.rotate(launched ? -0.5 : -0.18 - Math.sin(t * 3) * 0.02);
  const arm = () => rr(ctx, -20, -46, 40, 70, 10);
  inked(ctx, arm, linear(ctx, -20, -46, 20, 24, [[0, '#e3ebf7'], [0.45, '#9aaabd'], [1, '#53627c']]), { stroke: PAL.ink, width: 4 });
  fillTexturedPath(ctx, arm, 'metal', 0.25);
  inked(ctx, () => rr(ctx, -34, -58, 68, 24, 10), linear(ctx, -34, -58, 34, -34, [[0, '#ff8a8a'], [1, '#c93456']]), { stroke: PAL.ink, width: 4 });
  strokePath(ctx, () => { ctx.beginPath(); ctx.moveTo(-25, -51); ctx.lineTo(24, -51); }, 'rgba(255,240,210,0.65)', 2);
  ctx.restore();
  for (let i = 0; i < 5; i++) {
    const yy = 8 - i * 5;
    strokePath(ctx, () => { ctx.beginPath(); ctx.moveTo(-40, yy); ctx.lineTo(46, yy - 3); }, '#d5e2e8', 4);
    strokePath(ctx, () => { ctx.beginPath(); ctx.moveTo(-40, yy + 1); ctx.lineTo(46, yy - 2); }, '#4c5b73', 1.2);
  }
  inked(ctx, () => ellipse(ctx, 74, -18, 18, 18), '#e3ebf7', { stroke: PAL.ink, width: 3.4 });
  for (let i = 0; i < 7; i++) {
    const a = -2.5 + i * 0.42;
    strokePath(ctx, () => { ctx.beginPath(); ctx.moveTo(74 + Math.cos(a) * 13, -18 + Math.sin(a) * 13); ctx.lineTo(74 + Math.cos(a) * 16, -18 + Math.sin(a) * 16); }, '#59616b', 1.2);
  }
  strokePath(ctx, () => { ctx.beginPath(); ctx.moveTo(74, -18); ctx.lineTo(74 + Math.cos(-2 + t * 2) * 12, -18 + Math.sin(-2 + t * 2) * 12); }, '#ff4d6d', 3);
  for (const bx of [-78, 78]) fillPath(ctx, () => ellipse(ctx, bx, 26, 4, 4), '#d5e2e8');
  ctx.restore();
}

export function drawLaunchSiteDetailed(ctx, world, t, launched) {
  drawShack(ctx, world, t);
  drawCatapult(ctx, t, launched);
  const x = LAUNCH.startX;
  const y = LAUNCH.startY;
  for (let i = 0; i < 3; i++) {
    const bx = x - 300 + i * 46;
    drawContactShadow(ctx, bx + 17, y + 196, 24, 6, 0.22);
    inked(ctx, () => rr(ctx, bx, y + 150, 34, 44, 6), linear(ctx, bx, y + 150, bx + 34, y + 194, [[0, i % 2 ? '#ffe086' : '#ffb06a'], [1, i % 2 ? '#c98a32' : '#c65b35']]), { stroke: PAL.ink, width: 3 });
    strokePath(ctx, () => { ctx.beginPath(); ctx.moveTo(bx + 4, y + 166); ctx.lineTo(bx + 30, y + 166); ctx.moveTo(bx + 4, y + 184); ctx.lineTo(bx + 30, y + 184); }, '#6b4930', 3);
  }
  ctx.save();
  ctx.translate(x - 900, y + 150);
  ctx.rotate(-0.04);
  drawContactShadow(ctx, 0, 34, 115, 12, 0.24);
  inked(ctx, () => rr(ctx, -110, -90, 220, 120, 8), '#2d3a2a', { stroke: '#7a4321', width: 8 });
  fillTexturedPath(ctx, () => rr(ctx, -102, -82, 204, 104, 4), 'cloth', 0.18);
  bigText(ctx, 'JUMP', 0, -52, 26, '#e8ffe8', { stroke: null, strokeWidth: 0 });
  bigText(ctx, 'TEST. REPEAT.', 0, -18, 20, '#e8ffe8', { stroke: null, strokeWidth: 0 });
  bigText(ctx, 'SCIENCE!', 0, 14, 18, '#9ff7a0', { stroke: null, strokeWidth: 0 });
  ctx.restore();
  // A little steam from the pressure gauge, with volume and slow drift.
  for (let i = 0; i < 3; i++) {
    const phase = (t * 0.22 + i / 3) % 1;
    drawSoftLight(ctx, x + 34 + Math.sin(t + i) * 8, y - 30 - phase * 75, 18 + phase * 22, '#d5f4ff', 0.055 * (1 - phase));
  }
}
