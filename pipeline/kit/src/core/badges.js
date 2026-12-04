// The 4-P badges (2D overlay, drawn on top of the 3D frame): a round colour badge with a big ink-outlined P and a
// cream label pill. badge(i, x, y, k, { broken, t, s }): i = 0 PRODUCT · 1 PRICE · 2 PLACE · 3 PROMOTION, k = pop-in 0..1,
// broken 0..1 = shakes, then turns red with a crack. Keep them out of the caption zone (y 1250-1550).
import { ctx, clamp, eob } from './lib.js';
const INK = '#1F1C33';
export const PS = [['PRODUCT', '#F2C230'], ['PRICE', '#4FB3A9'], ['PLACE', '#3C6FB6'], ['PROMOTION', '#E8734A']];

export function badge(i, x, y, k = 1, { broken = 0, t = 0, s = 1 } = {}) {
  if (k <= 0) return;
  const [name, col] = PS[i], r = 86, cracked = broken >= 0.5;
  const sh = broken > 0 && broken < 0.5 ? Math.sin(t * 70) * 10 : 0;
  ctx.save(); ctx.translate(x + sh, y); const sc = s * eob(clamp(k)); ctx.scale(sc, sc); if (cracked) ctx.rotate(-0.1);
  ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(20,16,30,0.35)'; ctx.beginPath(); ctx.arc(7, 11, r, 0, 7); ctx.fill();
  const disc = new Path2D(); disc.arc(0, 0, r, 0, 7);
  ctx.fillStyle = cracked ? '#D8343F' : col; ctx.fill(disc);
  ctx.save(); ctx.clip(disc); ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.ellipse(-24, -34, 52, 30, -0.5, 0, 7); ctx.fill(); ctx.restore();
  ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(disc);
  ctx.font = '900 116px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 13; ctx.strokeStyle = INK; ctx.strokeText('P', 3, 7); ctx.fillStyle = '#FFFFFF'; ctx.fillText('P', 3, 7);
  if (cracked) {
    ctx.save(); ctx.clip(disc); ctx.lineCap = 'round';
    const crack = () => { ctx.beginPath(); ctx.moveTo(-24, -r - 4); ctx.lineTo(10, -42); ctx.lineTo(-16, -4); ctx.lineTo(20, 28); ctx.lineTo(-6, r + 4); ctx.moveTo(-16, -4); ctx.lineTo(-52, 14); };
    ctx.strokeStyle = INK; ctx.lineWidth = 12; crack(); ctx.stroke(); ctx.strokeStyle = '#FFE3E3'; ctx.lineWidth = 4; crack(); ctx.stroke();
    ctx.restore();
  }
  ctx.font = '900 38px Inter'; const tw = ctx.measureText(name).width + 44;
  ctx.fillStyle = '#FFFDF4'; ctx.beginPath(); ctx.roundRect(-tw / 2, r - 8, tw, 62, 31); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = cracked ? '#D8343F' : INK; ctx.fillText(name, 0, r + 24);
  ctx.restore();
}

/** a rubber-stamp slam (like RETURN TO SENDER): lines[0] big, the rest small. k = 0..1 slam-in */
export function stampMark(lines, x, y, k, { col = '#C8283A', rot = -0.14, w = 600, h = 250 } = {}) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const s = 2.4 - 1.25 * Math.min(1, k * k * (3 - 2 * k)); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, k * 1.6);
  ctx.fillStyle = 'rgba(255,249,236,0.93)'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 24); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 14; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 24); ctx.stroke();
  ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-w / 2 + 18, -h / 2 + 18, w - 36, h - 36, 14); ctx.stroke();
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '900 128px Inter'; ctx.fillText(lines[0], 0, lines.length > 1 ? -22 : 6);
  if (lines[1]) { ctx.font = '900 40px Inter'; ctx.fillText(lines[1], 0, 72); }
  ctx.restore();
}

/** a vertical gauge (DEMAND / SUPPLY): v = fill 0..1, k = pop-in 0..1. Centre x, top y. */
export function gauge(label, col, x, y, v, k = 1, { h = 300, w = 96 } = {}) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); const s = eob(clamp(k)); ctx.scale(s, s); ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(20,16,30,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 7, 9, w, h, 22); ctx.fill();
  ctx.fillStyle = '#FFFDF4'; ctx.beginPath(); ctx.roundRect(-w / 2, 0, w, h, 22); ctx.fill();
  const fh = (h - 20) * clamp(v); ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-w / 2 + 10, h - 10 - fh, w - 20, Math.max(fh, 1), 14); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(-w / 2 + 18, h - 10 - fh + 8, 12, Math.max(0, fh - 16));
  ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.beginPath(); ctx.roundRect(-w / 2, 0, w, h, 22); ctx.stroke();
  ctx.font = '900 40px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const tw = ctx.measureText(label).width + 40;
  ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-tw / 2, h + 14, tw, 62, 31); ctx.fill(); ctx.lineWidth = 8; ctx.stroke();
  ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeText(label, 0, h + 46); ctx.fillStyle = '#FFFFFF'; ctx.fillText(label, 0, h + 46);
  ctx.restore();
}

/** falling rain over the whole frame (k = strength 0..1) plus a cool grey wash */
export function rain(t, k) {
  if (k <= 0) return;
  ctx.save(); ctx.fillStyle = `rgba(40,55,80,${0.22 * k})`; ctx.fillRect(0, 0, 1080, 1920);
  ctx.strokeStyle = `rgba(220,235,255,${0.55 * k})`; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath();
  for (let i = 0; i < 260 * k; i++) { const r1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, r2 = Math.abs(Math.sin(i * 78.233) * 12543.123) % 1;
    const x = (r1 * 1180 + t * 160) % 1180 - 50, y = (r2 * 2100 + t * (1500 + r1 * 600)) % 2100 - 90; ctx.moveTo(x, y); ctx.lineTo(x - 14, y + 60 + r2 * 30); }
  ctx.stroke(); ctx.restore();
}
