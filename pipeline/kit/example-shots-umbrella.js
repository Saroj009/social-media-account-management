// WHY UMBRELLAS COST MORE WHEN IT RAINS (supply and demand): the shot list (Tall Tale 3D).
// One set (Main Street) that turns from sun to rain and back. Overlays: DEMAND / SUPPLY gauges, rain.
import * as THREE from 'three';
import { clamp, lerp, eo, eio } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import * as PR from './core/props.js';
import { Toon, PROPS } from './core/toon.js';
import { gauge, rain, stampMark } from './core/badges.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const INK = '#1F1C33';
// a closed umbrella held like a cane (2D prop for the cut-outs)
const umb = (col) => { const f = (g, x, y) => { g.save(); g.translate(x, y); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 7;
  g.beginPath(); g.arc(-14, 10, 14, 0, Math.PI); g.stroke(); g.beginPath(); g.moveTo(0, 10); g.lineTo(0, -230); g.stroke();
  g.fillStyle = col; g.lineWidth = 6; g.beginPath(); g.moveTo(0, -40); g.quadraticCurveTo(30, -120, 8, -215); g.lineTo(-8, -215); g.quadraticCurveTo(-30, -120, 0, -40); g.closePath(); g.fill(); g.stroke();
  g.restore(); }; Object.defineProperty(f, 'name', { value: 'umb' + col }); return f; };

const LOOK = {
  raj: { body: '#4FB3A9', hat: 'boater', hatCol: '#E8C77A', band: '#D8343F', neck: 'bowtie', neckCol: '#D8343F', extra: ['mustache'] },
  sam: { body: '#E8734A', hat: 'cap', hatCol: '#6E8A4F', neck: 'scarf', neckCol: '#F2C230' },
};
const CROWD = [
  { body: '#5C8FD6', hat: 'bowler', hatCol: '#3B3346' }, { body: '#D8584A', hat: 'cap', hatCol: '#3B3346', pattern: 'stripes' },
  { body: '#F2B8C6', hat: 'flower', pattern: 'apron' }, { body: '#9BC46A', hat: 'beanie', hatCol: '#D8343F' },
  { body: '#8C6FC9', hat: 'tophat', hatCol: '#2A2638', neck: 'bowtie', neckCol: '#F2C230' }, { body: '#F2C230', neck: 'tie', neckCol: '#3C6FB6', pattern: 'overalls', patCol: '#3E5FA8' },
  { body: '#E58A6A', hat: 'bun', hatCol: '#7A4A2E', pattern: 'apron' }, { body: '#6FA35A', hat: 'cap', hatCol: '#E8734A', pattern: 'check', patCol: '#3E5FA8' },
  { body: '#C9603F', hat: 'visor', hatCol: '#2F8F5B' }, { body: '#B98ACF', hat: 'boater', hatCol: '#E8C77A', neck: 'scarf', neckCol: '#F2C230' },
  { body: '#5FA39A', hat: 'beanie', hatCol: '#F2C230' }, { body: '#D9A34A', hat: 'cap', hatCol: '#3C6FB6', neck: 'tie', neckCol: '#D8343F' },
];
const UCOL = ['#D8343F', '#3C6FB6', '#F2C230', '#2F8F5B', '#8A6FC0', '#E8734A'];

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(36);
  const LK = { bloom: 0.15, aperture: 0.0012, maxblur: 0.008 };
  let wet = 0;
  const shoot = (people, from, to, at, at2, k, look = {}, focus) => {
    const lk = { ...LK, ...look };
    if (cam.fov !== (lk.fov || 36)) { cam.fov = lk.fov || 36; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tg = at2 ? mix(at, at2, k) : at; cam.lookAt(tg);
    people.forEach((p) => p.face(cam));
    E.render(ST.scene, cam, { ...lk, exposure: lerp(1, 0.85, wet), sat: lerp(1.12, 0.88, wet), focus: focus ?? cam.position.distanceTo(tg) });
  };

  // ── the set ─────────────────────────────────────────────────────────
  const SHOPS = [['BAKERY', '#C9603F', 'brick', '#D8343F'], ['GENERAL STORE', '#6FA3B8', 'wood', null], ['BARBER', '#E3C16F', 'wood', '#3C6FB6'], ['GRAND HOTEL', '#9E4A3A', 'brick', null],
    ['TAILOR', '#B98ACF', 'wood', '#2E4E3F'], ['CAFE', '#E58A6A', 'wood', '#2E4E3F'], ['HARDWARE', '#B5553C', 'brick', '#F2C230'], ['BANK', '#C7B79A', 'brick', null],
    ['PHARMACY', '#5FA39A', 'wood', '#D8343F'], ['SHOES', '#D9A34A', 'wood', null], ['THEATER', '#A3485A', 'brick', '#F2C230'], ['BOOKS', '#7FA36A', 'wood', '#2E4E8A']];
  const ST = WD.mainStreet(E, { shops: SHOPS });
  ST.cars[0].position.set(2.2, 0, -54);
  ST.scene.children.forEach((o) => { if (o.isGroup && o.position.x > 3.5 && o.position.x < 4.6 && o.position.z < -14 && o.position.z > -24) o.visible = false; });   // clear the pole + lamp in front of the carts
  ST.sun.key.target.position.set(1.5, 0, -19); ST.sun.key.position.set(10.5, 13, -14); ST.sun.key.target.updateMatrixWorld();
  // weather: sky colours, sunlight and clouds go grey as `wet` rises
  const skyM = [], sprites = [], lights = [];
  ST.scene.traverse((o) => { if (o.material && o.material.uniforms && o.material.uniforms.top) skyM.push(o.material); if (o.isSprite) sprites.push(o); if (o.isLight) lights.push([o, o.intensity]); });
  const SKY0 = skyM.map((m) => [m.uniforms.top.value.clone(), m.uniforms.hor.value.clone()]);
  const SKY1 = [new THREE.Color('#5E6B80'), new THREE.Color('#9AA4B2')];
  const setWet = (k) => { wet = k; skyM.forEach((m, i) => { m.uniforms.top.value.copy(SKY0[i][0]).lerp(SKY1[0], k); m.uniforms.hor.value.copy(SKY0[i][1]).lerp(SKY1[1], k); });
    sprites.forEach((s) => s.material.color.set('#FFFFFF').lerp(new THREE.Color('#7C8596'), k)); lights.forEach(([l, i0]) => (l.intensity = i0 * (l.isDirectionalLight ? lerp(1, 0.35, k) : lerp(1, 0.8, k)))); };

  const CA = V3(1.2, 0, -20), CB = V3(1.2, 0, -16.6);
  const cartA = PR.lemonStand({ canopy: '#3C6FB6', label: 'UMBRELLAS', price: '$5', goods: 'umbrellas' }); cartA.rotation.y = Math.PI / 2; cartA.position.copy(CA); ST.scene.add(cartA);
  const cartB = PR.lemonStand({ canopy: '#E8734A', label: 'UMBRELLAS', price: '$8', goods: 'umbrellas' }); cartB.rotation.y = Math.PI / 2; cartB.position.copy(CB); ST.scene.add(cartB);
  const raj = new Toon({ ...LOOK.raj, extra: [...LOOK.raj.extra] }); ST.scene.add(raj.group);
  const sam = new Toon({ ...LOOK.sam }); ST.scene.add(sam.group);
  const crowd = CROWD.map((lk) => { const p = new Toon({ ...lk }, { height: 1.72, res: 0.8 }); ST.scene.add(p.group); return p; });
  const people = [...ST.people, raj, sam, ...crowd];
  const base = () => { cartA.position.copy(CA); cartA.roll(0); raj.group.position.copy(cartA.spot()); cartA.card.scale.x = 1; cartB.card.scale.x = 1; cartA.soldOut.visible = false; cartA.banner.visible = false; cartB.soldOut.visible = false; cartB.banner.visible = false; };
  const hideAll = () => { crowd.forEach((p) => (p.group.visible = false)); cartB.visible = false; sam.group.visible = false; };
  // where the crowd stands around Raj's cart (in front of it, x 2.2..3.8)
  const SPOT = (i) => V3(2.3 + (i % 3) * 0.55 + (i % 2) * 0.15, 0, -21.4 + Math.floor(i / 3) * 0.85 + (i % 3) * 0.12);
  const run = (p, from, to, u, t, i, mood = 'worried') => { p.group.visible = true; p.group.position.copy(mix(from, to, eo(clamp(u)))); p.set({ legs: u < 1 ? 'run' : 'stand', phase: t * 11 + i, mood, sweat: 1, flip: to.z < from.z, armL: [60, 30], armR: [60, 30], blink: blink(t, i) }); };

  // overlays: the gauges (left DEMAND, right SUPPLY) and rain
  const rainOn = Wd('fifteen', 1) - 0.2, sunBack = Wd('sun', 11) - 0.1;
  const wetAt = (t) => clamp((t - rainOn) / 0.5) * (1 - clamp((t - sunBack) / 0.6));
  const gOn = Wd('supply', 2) - 0.1;
  const dem = (t) => { if (t < rainOn) return 0.15; if (t < sunBack) return 0.95 - 0.35 * clamp((t - Wd('raises', 7)) / 1.2) + 0.2 * clamp((t - Wd('more', 9)) / 0.8); return lerp(0.8, 0.08, clamp((t - sunBack - 0.3) / 0.8)); };
  const sup = (t) => 0.35 + 0.5 * clamp((t - Wd('second', 8)) / 1.2);
  const overlay = (t, { gauges = true } = {}) => { rain(t, wetAt(t)); if (gauges && t > gOn) { const k = clamp((t - gOn) / 0.3); gauge('DEMAND', '#E8734A', 150, 190, dem(t), k); gauge('SUPPLY', '#3C6FB6', 930, 190, sup(t), k); } };
  const weather = (t) => setWet(wetAt(t));

  // ── 1 · "Why does the same umbrella cost five dollars when it's sunny," ──
  { const st = cut(0), w5 = Wd('five', 0);
    add({ id: 'S01', at: st, note: 'sunny Main Street: Raj at his UMBRELLAS cart, $5 card, bored; people stroll past', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); weather(t); hideAll(); base(); cartA.setPrice('$5'); cartA.stock(10);
      [0, 1, 2].forEach((i) => { const p = crowd[i]; p.group.visible = true; p.at(-1.3 - i * 0.4, 0, lerp(-26 + i * 2, -14 + i * 2, clamp((t + 1) / 9))); p.set({ legs: 'walk', phase: t * 7 + i, mood: 'happy', look: [0.6, -0.4], blink: blink(t, i) }); });
      raj.set({ mood: 'tired', armL: [28, -70], armR: [28, -70], lean: 3, blink: blink(t) });
      shoot(people, V3(6.0, 3.2, -12.0), V3(4.6, 1.8, -16.0), V3(1.8, 1.6, -19.5), V3(1.4, 1.2, -20), k, { fov: 46 });
      blit(); overlay(t);
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.5 }); cue(w5, 'ding', { gain: 0.6 }); }

  // ── 2 · "and fifteen when it rains?" (rain hits, the card flips to $15) ──
  { const st = cut(1), w15 = Wd('fifteen', 1);
    add({ id: 'S02', at: st, note: "the sky darkens, rain pours; the card spins from $5 to $15 on 'fifteen'", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); weather(t); hideAll(); base(); cartA.stock(10);
      cartA.flip(clamp((t - w15 + 0.1) / 0.3), '$5', '$15');
      raj.set({ mood: t > w15 + 0.2 ? 'sly' : 'shock', armR: [60, -50], armL: [28, -70], look: [0, -0.8], blink: blink(t) });
      shoot(people, V3(4.4, 1.55, -18.0), V3(4.0, 1.5, -18.5), V3(1.4, 1.2, -19.9), null, k, { fov: 44 });
      blit(); overlay(t);
    } });
    cue(st, 'whoosh'); cue(w15 - 0.15, 'thud', { gain: 0.6 }); cue(w15 - 0.1, 'slide', { dur: 2.0, gain: 0.5 }); cue(w15 + 0.1, 'zip', { gain: 0.4 }); }

  // ── 3 · "That's supply and demand." (the two gauges pop) ──
  { const st = cut(2);
    add({ id: 'S03', at: st, note: 'wide rainy street around the cart; DEMAND and SUPPLY gauges pop in', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); weather(t); hideAll(); base(); cartA.setPrice('$15'); cartA.stock(10);
      raj.set({ mood: 'smug', armL: [28, -70], armR: [28, -70], blink: blink(t) });
      shoot(people, V3(5.6, 2.4, -14.2), V3(5.2, 2.2, -15.0), V3(1.4, 1.4, -19.6), null, k, { fov: 48 });
      blit(); overlay(t);
    } });
    cue(st, 'whoosh'); cue(Wd('supply', 2) - 0.1, 'pop', { gain: 0.8 }); cue(Wd('demand', 2), 'pop', { gain: 0.8 }); }

  // ── 4 · "Demand is how many people want something," (people turn toward the cart) ──
  { const st = cut(3);
    add({ id: 'S04', at: st, note: 'wet passers-by on the boardwalk stop and turn toward the cart; DEMAND is high', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); weather(t); hideAll(); base(); cartA.setPrice('$15'); cartA.stock(10);
      [0, 1, 2, 3, 4].forEach((i) => { const p = crowd[i]; p.group.visible = true; p.at(4.4 + (i % 2) * 0.6, 0.18, -23 + i * 1.3); p.set({ mood: lt > 0.3 + i * 0.1 ? 'worried' : 'neutral', sweat: 1, look: [-0.8, 0], armR: [150, 10], holdR: PROPS.paper('NEWS'), v: 'p', blink: blink(t, i) }); });
      raj.set({ mood: 'happy', armR: [150, 10], armL: [28, -70], blink: blink(t) });
      shoot(people, V3(1.4, 1.7, -12.5), V3(1.8, 1.65, -13.6), V3(4.0, 1.4, -20.0), null, k, { fov: 46 });
      blit(); overlay(t);
    } });
    cue(st, 'whoosh'); }

  // ── 5 · "and supply is how much of it is around." (close on the rack of 10) ──
  { const st = cut(4);
    add({ id: 'S05', at: st, note: 'close on the cart: the rack of ten umbrellas, a count stamp ticks up to 10', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); weather(t); hideAll(); base(); cartA.setPrice('$15'); cartA.stock(10);
      raj.set({ mood: 'neutral', armR: [60, -60], armL: [28, -70], look: [0.3, 0.6], blink: blink(t) });
      shoot(people, V3(3.3, 2.35, -21.8), V3(3.0, 2.3, -21.5), V3(1.1, 1.0, -20.3), null, k, { fov: 44 });
      blit(); overlay(t);
      const n = Math.min(10, Math.floor(clamp((t - st - 0.2) / 1.2) * 10) + 1); stampMark([String(n), 'UMBRELLAS'], 540, 1010, 1, { col: '#3C6FB6', rot: -0.06, w: 380, h: 230 });
    } });
    cue(st, 'whoosh'); for (let i = 0; i < 5; i++) cue(st + 0.25 + i * 0.24, 'tock', { gain: 0.5 }); }

  // ── 6 · "When it pours, everyone wants an umbrella at once," (crowd runs in from both ends) ──
  { const st = cut(5);
    add({ id: 'S06', at: st, note: 'high wide: soaked people run to the cart from both ends of the street', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); weather(t); hideAll(); base(); cartA.setPrice('$15'); cartA.stock(10);
      crowd.forEach((p, i) => { const from = i % 2 ? V3(2.6 + (i % 3) * 0.4, 0, -30 - i * 0.6) : V3(3.0 + (i % 3) * 0.4, 0, -9 + i * 0.5); run(p, from, SPOT(i), (lt - i * 0.05) / (d * 0.85), t, i); });
      raj.set({ mood: 'shock', armL: [28, -70], armR: [28, -70], blink: blink(t) });
      shoot(people, V3(7.0, 6.0, -12.0), V3(6.6, 5.0, -13.5), V3(2.2, 0.8, -20.0), null, k, { fov: 50, aperture: 0.0006 });
      blit(); overlay(t);
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 1.6, gain: 0.5 }); }

  // ── 7 · "but the seller only has ten," (Raj holds up an umbrella, sweating, crowd pressing) ──
  { const st = cut(6), wt = Wd('ten', 6);
    add({ id: 'S07', at: st, note: 'Raj, sweating, holds up an umbrella as the crowd presses in', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); weather(t); hideAll(); base(); cartA.setPrice('$15'); cartA.stock(9);
      crowd.forEach((p, i) => { p.group.visible = true; p.group.position.copy(SPOT(i)); p.set({ mood: 'worried', sweat: 1, armR: [150 + Math.sin(t * 9 + i) * 15, 10], look: [-0.7, -0.2], bob: Math.abs(Math.sin(t * 7 + i)) * 6, blink: blink(t, i) }); });
      raj.set({ mood: 'worried', sweat: 1, armR: [45, -125], holdR: umb('#D8343F'), armL: [28, -70], blink: blink(t), v: 'u' });
      shoot(people, V3(3.9, 2.4, -23.4), V3(3.6, 2.3, -23.0), V3(0.7, 1.4, -20.1), null, k, { fov: 46 });
      blit(); overlay(t);
    } });
    cue(st, 'whoosh'); cue(wt, 'boing', { gain: 0.5 }); }

  // ── 8 · "so he raises the price until only ten people still want one." (price climbs, crowd thins) ──
  { const st = cut(7), wr = Wd('raises', 7), wo = Wd('only', 7);
    add({ id: 'S08', at: st, note: 'the price card climbs $15 → $20 → $25 while two buyers leave, ten stay with cash', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); weather(t); hideAll(); base(); cartA.stock(10);
      const step = clamp((t - wr) / (wo - wr + 0.3)); cartA.setPrice(step < 0.33 ? '$15' : step < 0.66 ? '$20' : '$25');
      crowd.forEach((p, i) => { const leaves = i >= 10; const u = leaves ? (t - wr - (i % 3) * 0.25) / 1.0 : 0; p.group.visible = true;
        if (leaves && u > 0) run(p, SPOT(i), V3(3.4, 0, i % 2 ? -27 : -12), u, t, i, 'angry'); else { p.group.position.copy(SPOT(i)); p.set({ mood: 'happy', armR: [40, -60], holdR: PROPS.bill, v: 'b', look: [-0.7, 0], blink: blink(t, i) }); } });
      raj.set({ mood: 'sly', armR: [60, -50], armL: [28, -70], blink: blink(t) });
      shoot(people, V3(6.2, 2.6, -15.4), V3(5.8, 2.4, -16.0), V3(1.8, 1.1, -19.8), null, k, { fov: 46 });
      blit(); overlay(t);
    } });
    cue(st, 'whoosh'); cue(wr, 'zip', { gain: 0.4 }); cue(wr + 0.5, 'zip', { gain: 0.4 }); cue(wo, 'slide', { dur: 0.7, gain: 0.4 }); }

  // ── 9 · "Then a second seller rolls up with a full cart." (Sam pushes his cart in) ──
  { const st = cut(8), wf = Wd('full', 8);
    add({ id: 'S09', at: st, note: 'Sam pushes a second, full UMBRELLAS cart in beside Raj', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); weather(t); hideAll(); base(); cartA.setPrice('$25'); cartA.stock(4);
      cartB.visible = true; cartB.stock(10); cartB.setPrice('$25'); const u = eo(clamp(lt / (d * 0.8))); const z = lerp(-9.5, CB.z, u); cartB.position.set(CB.x, 0, z); cartB.roll(-9.5 - z);
      sam.group.visible = true; sam.at(CB.x, 0, z + 1.45); sam.set({ legs: u < 1 ? 'walk' : 'stand', phase: t * 8, armL: [80, 0], armR: [70, 12], mood: 'smug', blink: blink(t) });
      raj.set({ mood: t > wf ? 'shock' : 'smug', armL: [28, -70], armR: [28, -70], blink: blink(t) });
      [0, 1, 2].forEach((i) => { const p = crowd[i]; p.group.visible = true; p.group.position.copy(SPOT(i)); p.set({ mood: 'neutral', look: [0.7, 0], blink: blink(t, i) }); });
      shoot(people, V3(5.2, 1.7, -12.0), V3(4.9, 1.65, -13.0), V3(1.4, 1.2, -17.0), V3(1.4, 1.2, -17.6), k, { fov: 48 });
      blit(); overlay(t);
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 1.3, gain: 0.45 }); cue(wf, 'ding', { gain: 0.6 }); }

  // ── 10 · "More supply, more choice," (two carts, crowd splits) ──
  const both = (t, mood) => { cartB.visible = true; cartB.position.copy(CB); cartB.roll(0); cartB.stock(10); sam.group.visible = true; sam.group.position.copy(cartB.spot());
    crowd.forEach((p, i) => { p.group.visible = true; const s = SPOT(i); p.group.position.set(s.x, 0, i % 2 ? s.z : s.z + 3.6); const cheer = mood === 'laugh';
      p.set({ mood, look: [-0.7, 0], armR: cheer ? [45, -125] : [30, -60], holdR: cheer ? umb(UCOL[i % 6]) : null, v: mood, bob: cheer ? Math.abs(Math.sin(t * 8 + i)) * 8 : 0, blink: blink(t, i) }); }); };
  { const st = cut(9);
    add({ id: 'S10', at: st, note: 'wide: two carts side by side, the crowd splits between them; SUPPLY jumps', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); weather(t); hideAll(); base(); cartA.setPrice('$25'); cartA.stock(4); both(t, 'happy'); cartB.setPrice('$25');
      raj.set({ mood: 'worried', armL: [28, -70], armR: [28, -70], blink: blink(t) }); sam.set({ mood: 'smug', armL: [28, -70], armR: [150, 10], blink: blink(t, 1) });
      shoot(people, V3(7.0, 3.2, -14.0), V3(6.6, 3.0, -14.8), V3(1.8, 1.1, -18.3), null, k, { fov: 50, aperture: 0.0006 });
      blit(); overlay(t);
    } });
    cue(st, 'whoosh'); cue(Wd('supply', 9), 'pop', { gain: 0.7 }); }

  // ── 11 · "and prices slide back down." (both cards drop to $8; cheers) ──
  { const st = cut(10), ws = Wd('slide', 10);
    add({ id: 'S11', at: st, note: "both price cards spin down to $8 on 'slide'; the crowd cheers holding umbrellas", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); weather(t); hideAll(); base(); cartA.stock(3); both(t, t > ws + 0.3 ? 'laugh' : 'happy');
      const f = clamp((t - ws + 0.1) / 0.3); cartA.flip(f, '$25', '$8'); cartB.flip(f, '$25', '$8');
      raj.set({ mood: 'happy', armL: [28, -70], armR: [28, -70], blink: blink(t) }); sam.set({ mood: 'happy', armL: [28, -70], armR: [28, -70], blink: blink(t, 1) });
      shoot(people, V3(6.2, 2.6, -14.0), V3(5.8, 2.5, -14.6), V3(1.6, 1.2, -18.3), null, k, { fov: 46 });
      blit(); overlay(t);
    } });
    cue(st, 'whoosh'); cue(ws, 'zip', { gain: 0.4 }); cue(ws + 0.3, 'ding', { gain: 0.7 }); cue(ws + 0.4, 'sparkle', { gain: 0.5 }); }

  // ── 12 · "And when the sun comes out, demand vanishes, and so does the price." ──
  { const st = cut(11), wsun = Wd('sun', 11), wv = Wd('vanishes', 11), wp = Wd('price', 11);
    add({ id: 'S12', at: st, note: "rain stops, sun returns; everyone walks off on 'vanishes'; both cards fall to $5 on 'price'", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); weather(t); hideAll(); base(); cartA.stock(3); both(t, 'happy');
      crowd.forEach((p, i) => { const s = SPOT(i), home = V3(s.x, 0, i % 2 ? s.z : s.z + 3.6); const u = (t - wv - (i % 4) * 0.12) / 1.4; if (u > 0) { p.group.position.copy(mix(home, V3(-1.6 - (i % 3) * 0.4, 0, i % 2 ? -32 : -6), eo(clamp(u)))); p.set({ legs: 'walk', phase: t * 7 + i, mood: 'happy', flip: i % 2 === 1, holdR: umb(UCOL[i % 6]), armR: [20, -20], v: 'w', blink: blink(t, i) }); } });
      const f = clamp((t - wp + 0.1) / 0.3); cartA.flip(f, '$8', '$5'); cartB.flip(f, '$8', '$5');
      raj.set({ mood: t > wv ? 'sad' : 'happy', armL: [28, -70], armR: [28, -70], blink: blink(t) }); sam.set({ mood: t > wv ? 'sad' : 'happy', armL: [28, -70], armR: [28, -70], blink: blink(t, 1) });
      shoot(people, V3(6.4, 2.8, -12.6), V3(5.8, 3.6, -13.4), V3(1.6, 1.2, -18.4), V3(1.4, 1.6, -18.6), k, { fov: 50, aperture: 0.0006 });
      blit(); overlay(t);
    } });
    cue(st, 'whoosh'); cue(wsun, 'sparkle', { gain: 0.6 }); cue(wv, 'slide', { dur: 1.0, gain: 0.4 }); cue(wp, 'zip', { gain: 0.4 }); }

  // ── 13 · "So when a price jumps, don't ask what it costs to make." (close on the tag, COST? stamp) ──
  { const st = cut(12), wj = Wd('jumps', 12), wa = Wd('ask', 12);
    add({ id: 'S13', at: st, note: "close on Raj's price card jumping to $15; a COST? NOT THE POINT stamp on 'ask'", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); weather(t); hideAll(); base(); cartA.stock(10);
      const f = clamp((t - wj + 0.1) / 0.3); cartA.flip(f, '$5', '$15');
      raj.set({ mood: 'sly', armR: [60, -50], armL: [28, -70], blink: blink(t) });
      shoot(people, V3(3.0, 1.45, -18.6), V3(2.7, 1.4, -18.9), V3(1.3, 1.15, -19.75), null, k, { fov: 40 });
      blit(); overlay(t, { gauges: false });
      stampMark(['COST?', 'NOT THE POINT'], 540, 560, clamp((t - wa) / 0.2), { col: '#C8283A', w: 560, h: 240 });
    } });
    cue(st, 'whoosh'); cue(wj, 'boing', { gain: 0.6 }); cue(wa, 'stamp', { gain: 0.8 }); }

  // ── 14 · "Ask how many people want it right now." (the DEMAND gauge fills, crowd rushes back) ──
  { const st = cut(13), wn = Wd('now', 13);
    add({ id: 'S14', at: st, note: 'a big DEMAND gauge in the centre fills to the top as the crowd runs back to the cart', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); weather(t); hideAll(); base(); cartA.setPrice('$15'); cartA.stock(10);
      crowd.forEach((p, i) => run(p, V3(3.0 + (i % 3) * 0.4, 0, i % 2 ? -29 : -10), SPOT(i), (lt - (i % 5) * 0.08) / 1.6, t, i, 'happy'));
      raj.set({ mood: 'laugh', armL: [140, 20], armR: [140, 20], blink: blink(t) });
      shoot(people, V3(6.6, 4.4, -12.4), V3(6.0, 3.4, -13.6), V3(2.2, 0.9, -19.4), null, k, { fov: 48, aperture: 0.0006 });
      blit(); overlay(t, { gauges: false });
      gauge('DEMAND', '#E8734A', 540, 260, lerp(0.1, 1, eo(clamp((t - st - 0.2) / Math.max(0.4, wn - st)))), clamp((t - st) / 0.25), { h: 420, w: 140 });
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.2, gain: 0.5 }); cue(wn, 'ding', { gain: 0.8 }); cue(wn + 0.1, 'sparkle', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
