// WHY ONE LEMONADE STAND SELLS OUT (the 4 Ps): the shot list (Tall Tale 3D).
// A shot: { id, at, note, draw(lt, d, t, blit) }: pose the cut-out people, move the camera, render, blit(), then any 2D
// overlay (the 4-P badges, the 1960 stamp). Times come from the voice: cut(i) = just before line i, Wd('word', i) = that word.
import * as THREE from 'three';
import { clamp, lerp, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import * as PR from './core/props.js';
import { Toon, PROPS } from './core/toon.js';
import { badge, stampMark } from './core/badges.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);

// the cast (original characters, Tall Tale recipe: one hat + one neck thing each)
const LOOK = {
  sam: { body: '#E8734A', hat: 'cap', hatCol: '#6E8A4F', neck: 'scarf', neckCol: '#F2C230' },
  lily: { body: '#F2B8C6', hat: 'flower', pattern: 'apron', patCol: '#FFF4E0', extra: ['freckles', 'blush'] },
  gent: { body: '#5C8FD6', hat: 'bowler', hatCol: '#3B3346', neck: 'bowtie', neckCol: '#D8343F', extra: ['mustache'] },
  owner: { body: '#4FB3A9', hat: 'visor', hatCol: '#2F8F5B', pattern: 'vest', patCol: '#2B5E73', neck: 'collar', extra: ['glasses'] },
  st1: { body: '#9BC46A', hat: 'beanie', hatCol: '#3C6FB6', extra: ['glasses'] },
  st2: { body: '#B98ACF', hat: 'boater', hatCol: '#E8C77A', neck: 'scarf', neckCol: '#F2C230', extra: ['blush'] },
  st3: { body: '#F2C230', hat: 'cap', hatCol: '#D8343F', pattern: 'stripes', patCol: '#E8734A' },
};
const CROWD = [
  { body: '#5C8FD6', hat: 'boater', hatCol: '#E8C77A' }, { body: '#D8584A', hat: 'cap', hatCol: '#3B3346', pattern: 'stripes' },
  { body: '#F2B8C6', hat: 'flower', pattern: 'apron' }, { body: '#9BC46A', hat: 'beanie', hatCol: '#D8343F' },
  { body: '#8C6FC9', hat: 'tophat', hatCol: '#2A2638', neck: 'bowtie', neckCol: '#F2C230' }, { body: '#F2C230', neck: 'tie', neckCol: '#3C6FB6', pattern: 'overalls', patCol: '#3E5FA8' },
  { body: '#4FB3A9', hat: 'boater', hatCol: '#E8C77A', neck: 'scarf', neckCol: '#D8343F' }, { body: '#E58A6A', hat: 'bun', hatCol: '#7A4A2E', pattern: 'apron' },
  { body: '#6FA35A', hat: 'cap', hatCol: '#E8734A', pattern: 'check', patCol: '#3E5FA8' }, { body: '#C9603F', hat: 'visor', hatCol: '#2F8F5B' },
];
const INK = '#1F1C33';
const trophy = (g, x, y) => { g.save(); g.translate(x, y - 20); g.lineWidth = 6; g.strokeStyle = INK; g.fillStyle = '#E6B850';
  g.beginPath(); g.roundRect(-34, -14, 68, 18, 4); g.fill(); g.stroke(); g.fillRect(-9, -50, 18, 38); g.strokeRect(-9, -50, 18, 38);
  g.beginPath(); g.moveTo(-48, -130); g.lineTo(48, -130); g.quadraticCurveTo(44, -56, 0, -50); g.quadraticCurveTo(-44, -56, -48, -130); g.closePath(); g.fill(); g.stroke();
  [-1, 1].forEach((sd) => { g.beginPath(); g.arc(sd * 52, -106, 16, sd > 0 ? -1.6 : 1.6 - Math.PI, sd > 0 ? 1.4 : Math.PI + 1.7, sd < 0); g.stroke(); });
  g.fillStyle = INK; g.font = '900 40px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('#1', 0, -96); g.restore(); };
const person = (k, opts) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, opts);
const extra = (i, res = 0.8) => new Toon({ ...CROWD[i % CROWD.length] }, { height: 1.72, res });

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(36);
  const LK = { street: { bloom: 0.15, aperture: 0.0012, maxblur: 0.008 }, room: { bloom: 0.3, aperture: 0.001, maxblur: 0.008 }, field: { bloom: 0.25, aperture: 0.001, maxblur: 0.007 } };
  const shoot = (scene, people, from, to, at, at2, k, look, focus) => {
    if (cam.fov !== (look.fov || 36)) { cam.fov = look.fov || 36; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tg = at2 ? mix(at, at2, k) : at; cam.lookAt(tg);
    people.forEach((p) => p.face(cam));
    E.render(scene, cam, { ...look, focus: focus ?? cam.position.distanceTo(tg) });
  };
  const view = (scene, from, look, people = []) => { const c = new THREE.PerspectiveCamera(42, 4 / 3, 0.1, 800); c.position.copy(from); c.lookAt(look); people.forEach((p) => p.face(c)); const t = WD.snapshot(E, scene, c); t.wrapS = THREE.RepeatWrapping; return t; };
  // one P badge in the top-left corner, popping in at t0
  const corner = (i, t0, t) => badge(i, 178, 250, clamp((t - t0) / 0.28));

  // ── sets ─────────────────────────────────────────────────────────────
  // MAIN STREET: Lily's busy pink stand near the front; Sam's stand later parks further down at SP
  const SHOPS = [['BAKERY', '#C9603F', 'brick', '#D8343F'], ['GENERAL STORE', '#6FA3B8', 'wood', null], ['BARBER', '#E3C16F', 'wood', '#3C6FB6'], ['GRAND HOTEL', '#9E4A3A', 'brick', null],
    ['TAILOR', '#B98ACF', 'wood', '#2E4E3F'], ['CAFE', '#E58A6A', 'wood', '#2E4E3F'], ['HARDWARE', '#B5553C', 'brick', '#F2C230'], ['BANK', '#C7B79A', 'brick', null],
    ['PHARMACY', '#5FA39A', 'wood', '#D8343F'], ['SHOES', '#D9A34A', 'wood', null], ['THEATER', '#A3485A', 'brick', '#F2C230'], ['BOOKS', '#7FA36A', 'wood', '#2E4E8A']];
  const ST = WD.mainStreet(E, { shops: SHOPS });
  ST.cars[0].position.set(2.2, 0, -54);       // keep the road clear where Sam pushes and parks
  const sunAt = (x, z) => { ST.sun.key.target.position.set(x, 0, z); ST.sun.key.position.set(x + 9, 13, z + 5); ST.sun.key.target.updateMatrixWorld(); };
  const rv = PR.lemonStand({ canopy: '#F29BB5', label: "LILY'S", bannerText: 'ICE COLD  $2', price: '$2' });
  rv.position.set(-2.4, 0, -9); rv.rotation.y = 0.5; ST.scene.add(rv); rv.banner.visible = true; rv.ice(1); rv.steam(0);
  const lily = person('lily'); lily.group.position.copy(rv.spot()); ST.scene.add(lily.group);
  const fr = V3(Math.sin(0.5), 0, Math.cos(0.5)), F = rv.position.clone().addScaledVector(fr, 0.95), qd = V3(0.42, 0, -0.91);
  const rvQ = [0, 1, 2, 3, 4].map((i) => { const p = extra(i); p.group.position.copy(F.clone().addScaledVector(qd, i * 0.8)); ST.scene.add(p.group); return p; });
  const SP = V3(1.2, 0, -20);
  const ss2 = PR.lemonStand(); ss2.rotation.y = Math.PI / 2; ss2.position.copy(SP); ST.scene.add(ss2); ss2.ice(1); ss2.setPrice('$2');
  const samST = person('sam'); ST.scene.add(samST.group);
  const walkers = [5, 6, 7].map((i) => { const p = extra(i, 1); ST.scene.add(p.group); return p; });
  const QP = [[2.15, -20.0], [2.6, -19.3], [2.95, -18.5], [3.15, -17.6], [3.25, -16.7], [3.15, -15.8], [2.95, -14.9], [2.85, -14.0], [2.95, -13.1]];
  const queue = QP.map((_, i) => { const p = extra(i + 1, 0.7); ST.scene.add(p.group); return p; });
  const stPeople = [...ST.people, lily, ...rvQ, samST, ...walkers, ...queue];
  const streetCast = ({ rival = true, sam = true, walk = false, line = false } = {}) => {
    [lily, ...rvQ].forEach((p) => (p.group.visible = rival));
    ss2.visible = samST.group.visible = sam; walkers.forEach((p) => (p.group.visible = walk)); queue.forEach((p) => (p.group.visible = line));
  };

  // THE COUNTRY ROAD: Sam's stand alone in a meadow, a dirt road in front, a signpost to MAIN ST
  const CR = WD.meadow(E, { fenceOn: false });
  { const road = new THREE.Mesh(new THREE.PlaneGeometry(26, 2.6), WD.mat({ map: WD.T.dirt('#C98A52', [6, 1]) })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.012, 1.75); road.receiveShadow = true; CR.scene.add(road);
    const f = WD.fence(9); f.position.set(-7, 0, -2.6); CR.scene.add(f); }
  const ss = PR.lemonStand(); CR.scene.add(ss);
  const post = PR.signpost([['MAIN ST', 'r']]); post.position.set(2.9, 0, 3.15); post.rotation.y = -0.25; CR.scene.add(post);
  const samCR = person('sam'); samCR.group.position.copy(ss.spot()); CR.scene.add(samCR.group);
  const gent = person('gent'); CR.scene.add(gent.group);
  const tw = PR.tumbleweed(); CR.scene.add(tw);
  const crPeople = [samCR, gent];

  // THE LIBRARY: bookcases, a desk, the 4 Ps poster on the back wall
  const LB = WD.interior(E, { wall: '#2E4E8A', motif: '#3A5E9C', ceiling: '#2A2638', floor: '#7A3E24', signText: null, counterOn: false, picture: false, litter: false,
    view: view(ST.scene, V3(0, 6, 6), V3(0, 3, -40)) });
  const dk = PR.desk(2.4); dk.position.set(0, 0, -3.2); LB.scene.add(dk);
  [[-3.68, Math.PI / 2], [3.68, -Math.PI / 2]].forEach(([x, r]) => { const b = PR.bookshelf(3.2, 2.5); b.position.set(x, 0, -3.4); b.rotation.y = r; LB.scene.add(b); });
  const poster = PR.poster(['THE 4 Ps', 'PRODUCT', 'PRICE', 'PLACE', 'PROMOTION', '!E. JEROME McCARTHY'], { w: 1.3, h: 1.7 }); poster.position.set(-2.45, 2.1, -6.87); LB.scene.add(poster);
  const stack = PR.bookStack(9); stack.position.set(0.75, 0.88, -3.1); LB.scene.add(stack);
  const samLB = person('sam'); samLB.at(-0.15, 0, -3.95); LB.scene.add(samLB.group);
  const studs = [['st1', -1.7, -3.15], ['st2', 1.85, -3.55], ['st3', -1.05, -4.55]].map(([k, x, z]) => { const p = person(k); p.at(x, 0, z); LB.scene.add(p.group); return p; });
  const lbPeople = [samLB, ...studs];

  // THE EMPTY SHOP: counter on the right (x 2.2..3.2), the owner behind it
  const SH = WD.interior(E, { wall: '#2F6B5A', motif: '#3B7D69', ceiling: '#5A3A2A', signText: null, litter: false,
    view: view(ST.scene, V3(-1, 1.8, -30), V3(1, 2.4, -50)) });
  { const b = PR.bookshelf(3.0, 2.3); b.position.set(-3.68, 0, -3.2); b.rotation.y = Math.PI / 2; SH.scene.add(b);
    [[-2.6, -5.8], [-2.0, -6.2]].forEach(([x, z], i) => { const o = i ? WD.barrel() : WD.crate(0.6); o.position.set(x, 0, z); SH.scene.add(o); }); }
  const owner = person('owner'); owner.at(3.55, 0.35, -2.6); SH.scene.add(owner.group);   // on a step behind the tall counter

  // ── 1 · "Why does one lemonade stand sell out," (crane down to Lily's busy stand; SOLD OUT on "out") ──
  { const st = cut(0), wo = Wd('out', 0);
    add({ id: 'S01', at: st, note: "crane down main street to Lily's stand and its queue; SOLD OUT pops on 'out'", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); streetCast({ sam: false }); sunAt(-2, -10);
      const a = clamp((t - wo) / 0.25); rv.soldOut.visible = a > 0; rv.soldOut.scale.setScalar(Math.max(0.001, eob(a)));
      lily.set({ mood: t > wo ? 'laugh' : 'happy', armR: [70, -70], holdR: PROPS.cup, armL: [30, -20], blink: blink(t), v: 'c' });
      rvQ.forEach((p, i) => p.set(i === 0 ? { mood: 'happy', armR: [30, -60], holdR: PROPS.cup, v: 'c', blink: blink(t, i) } : { mood: i % 2 ? 'happy' : 'neutral', look: [-0.6, 0], blink: blink(t, i * 0.7), bob: Math.sin(t * 3 + i) * 3 }));
      shoot(ST.scene, stPeople, V3(1.6, 6.5, 5.0), V3(1.6, 1.75, -3.0), V3(-1.2, 2.6, -9), V3(-2.0, 1.25, -9.4), k, { ...LK.street, fov: 44 });
      blit();
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.6 }); cue(wo, 'stamp', { gain: 0.8 }); cue(wo + 0.08, 'boing', { gain: 0.5 }); }

  // ── 2 · "while another sells nothing?" (Sam alone on the country road, a tumbleweed rolls by) ──
  const crBase = (t) => { ss.steam(1, t); ss.ice(0); ss.setPrice('$10'); ss.card.scale.x = 1; ss.soldOut.visible = false; ss.banner.visible = false; };
  { const st = cut(1);
    add({ id: 'S02', at: st, note: 'country road: Sam alone behind his stand, sad; a tumbleweed rolls past', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); crBase(t); gent.group.visible = false; tw.visible = true; tw.place(lerp(3.2, -2.6, clamp(lt / d)), 2.0);
      samCR.set({ mood: 'sad', armL: [28, -70], armR: [28, -70], look: [0.3, 0.4], blink: blink(t) });
      shoot(CR.scene, crPeople, V3(1.0, 1.7, 5.2), V3(0.6, 1.55, 4.2), V3(0, 1.2, 0), null, k, { ...LK.field, fov: 50 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.1, 'slide', { dur: 1.3, gain: 0.35 }); cue(st + 0.5, 'chirp', { dur: 0.5, gain: 0.5 }); }

  // ── 3 · "Well, it all comes down to Kotler's four Ps." (Sam holds up the 4 Ps book; four badges pop) ──
  const B4 = [[205, 330], [875, 330], [205, 1015], [875, 1015]];
  { const st = cut(2), w4 = Wd('kotler', 2) - 0.05;
    add({ id: 'S03', at: st, note: "Sam holds up the '4 Ps' book; the four P badges pop around him from 'Kotler's four Ps'", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); crBase(t); gent.group.visible = false; tw.visible = false;
      samCR.set({ mood: t > w4 ? 'smug' : 'neutral', armR: [45, -125], holdR: PROPS.book('4 Ps', 0), armL: [25, -40], look: [0, -0.2], blink: blink(t), v: 'book' });
      shoot(CR.scene, crPeople, V3(0.4, 1.55, 3.4), V3(0.2, 1.5, 2.8), V3(0, 1.25, -0.6), null, k, { ...LK.field, fov: 42 });
      blit();
      B4.forEach(([x, y], i) => badge(i, x, y, clamp((t - w4 - i * 0.12) / 0.28)));
    } });
    cue(st, 'whoosh'); [0, 1, 2, 3].forEach((i) => cue(w4 + i * 0.12, 'pop', { gain: 0.8 })); }

  // ── 4 · "Product: nobody wants warm lemonade," (a customer sips the steaming lemonade and pulls a face) ──
  const GENT = V3(-0.22, 0, 0.85);
  { const st = cut(3), ww = Wd('warm', 3), t0 = L(3);
    add({ id: 'S04', at: st, note: "PRODUCT: steam rises off the pitcher; a customer sips and is shocked on 'warm'", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); crBase(t); tw.visible = false; gent.group.visible = true; gent.group.position.copy(GENT);
      const sip = t < ww;
      gent.set({ mood: sip ? 'happy' : 'shock', sweat: sip ? 0 : 1, armR: sip ? [150, 80] : [40, -40], holdR: PROPS.cup, armL: sip ? [10, 6] : [60, 40], blink: blink(t), v: 'c' });
      samCR.set({ mood: sip ? 'happy' : 'worried', armL: [30, -60], armR: [30, -60], look: [-0.6, 0], blink: blink(t, 1) });
      shoot(CR.scene, crPeople, V3(0.6, 1.5, 3.3), V3(0.45, 1.46, 2.9), V3(0.06, 1.18, 0.45), null, k, { ...LK.field, fov: 44 });
      blit(); corner(0, t0, t);
    } });
    cue(st, 'whoosh'); cue(t0, 'pop', { gain: 0.8 }); cue(st + 0.3, 'sizzle', { dur: 1.2, gain: 0.35 }); cue(ww, 'boing', { gain: 0.6 }); }

  // ── 5 · "so add ice." (cubes plop into the pitcher on "ice", the steam stops) ──
  { const st = cut(4), wi = Wd('ice', 4);
    add({ id: 'S05', at: st, note: "close on the pitcher: ice cubes drop in on 'ice', the steam vanishes", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); crBase(t); tw.visible = false; gent.group.visible = false;
      const ik = clamp((t - wi + 0.2) / 0.55); ss.ice(ik); ss.steam(1 - clamp((t - wi) / 0.25), t);
      samCR.set({ mood: ik > 0.5 ? 'smug' : 'neutral', armL: [30, -60], armR: [60, -40], blink: blink(t) });
      shoot(CR.scene, crPeople, V3(1.2, 1.38, 1.15), V3(1.02, 1.32, 0.95), V3(0.42, 1.02, 0.08), null, k, { ...LK.field, fov: 36, aperture: 0.0016 });
      blit(); corner(0, -1, t);
    } });
    [0, 0.1, 0.2].forEach((o) => cue(wi - 0.12 + o, 'plop', { gain: 0.8 })); cue(wi + 0.25, 'sparkle', { gain: 0.5 }); }

  // ── 6 · "Price: ten bucks a cup is a rip-off," ($10 card; the customer storms off) ──
  { const st = cut(5), wt = Wd('ten', 5), wr = Wd('rip', 5), t0 = L(5);
    add({ id: 'S06', at: st, note: "PRICE: the $10 card; customer shocked on 'ten', walks off on 'rip-off'", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); crBase(t); ss.ice(1); ss.steam(0); tw.visible = false; gent.group.visible = true;
      const go = clamp((t - wr) / 0.9); gent.group.position.set(lerp(GENT.x, -1.9, go), 0, GENT.z);
      gent.set({ mood: t < wt ? 'happy' : t < wr ? 'shock' : 'angry', armR: [30, -50], holdR: PROPS.cup, legs: go > 0 && go < 1 ? 'walk' : 'stand', phase: t * 8, flip: go > 0, look: [0.6, 0.3], blink: blink(t), v: 'c' });
      samCR.set({ mood: t < wr ? 'smug' : 'worried', armL: [30, -60], armR: [30, -60], look: [-0.5, 0], blink: blink(t, 1) });
      shoot(CR.scene, crPeople, V3(0.3, 1.42, 3.2), V3(0.12, 1.4, 2.8), V3(-0.4, 1.12, 0.4), null, k, { ...LK.field, fov: 46 });
      blit(); corner(1, t0, t);
    } });
    cue(st, 'whoosh'); cue(t0, 'pop', { gain: 0.8 }); cue(wt, 'boing', { gain: 0.6 }); cue(wr + 0.1, 'slide', { dur: 0.6, gain: 0.4 }); }

  // ── 7 · "so make it two." (Sam spins the card to $2; the customer comes back with cash) ──
  { const st = cut(6), w2 = Wd('two', 6);
    add({ id: 'S07', at: st, note: "Sam spins the price card to $2 on 'two'; the customer walks back holding a bill", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); crBase(t); ss.ice(1); ss.steam(0); tw.visible = false; gent.group.visible = true;
      ss.flip(clamp((t - w2 + 0.2) / 0.3), '$10', '$2');
      const back = eo(clamp(lt / (d * 0.8))); gent.group.position.set(lerp(-1.8, GENT.x, back), 0, GENT.z);
      gent.set({ mood: t > w2 ? 'laugh' : 'happy', legs: back < 1 ? 'walk' : 'stand', phase: t * 8, armR: [50, -40], holdR: PROPS.bill, blink: blink(t), v: 'b' });
      samCR.set({ mood: 'smug', armL: [60, -40], armR: [30, -60], look: [-0.5, 0.5], blink: blink(t, 1) });
      shoot(CR.scene, crPeople, V3(-0.95, 1.45, 3.0), V3(-0.8, 1.42, 2.6), V3(-0.35, 1.1, 0.4), null, k, { ...LK.field, fov: 46 });
      blit(); corner(1, -1, t);
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(w2 - 0.2, 'zip', { gain: 0.4 }); cue(w2 + 0.1, 'ding', { gain: 0.8 }); }

  // ── 8 · "Place: nobody walks down this empty road," (camera rises over the empty road) ──
  { const st = cut(7), t0 = L(7);
    add({ id: 'S08', at: st, note: 'PLACE: camera rises high over the empty road, Sam tiny at his stand, the MAIN ST signpost', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); crBase(t); ss.ice(1); ss.steam(0); ss.setPrice('$2'); gent.group.visible = false; tw.visible = true; tw.place(lerp(5.5, -5.5, clamp(lt / d)), 2.1);
      samCR.set({ mood: 'tired', armL: [28, -70], armR: [28, -70], blink: blink(t) });
      shoot(CR.scene, crPeople, V3(3.2, 2.4, 7.4), V3(4.2, 6.8, 10.5), V3(0.8, 1.0, 0.9), V3(0.9, 0.5, 1.2), k, { ...LK.field, fov: 44, aperture: 0.0006 });
      blit(); corner(2, t0, t);
    } });
    cue(st, 'whoosh'); cue(t0, 'pop', { gain: 0.8 }); cue(st + 0.2, 'slide', { dur: 2.2, gain: 0.35 }); cue(st + 1.4, 'chirp', { dur: 0.5, gain: 0.45 }); }

  // ── 9 · "so move to Main Street." (Sam pushes the stand down the busy street, camera tracks) ──
  { const st = cut(8), wm = Wd('main', 8);
    add({ id: 'S09', at: st, note: 'main street: Sam pushes his stand along the road, wheels turning, camera tracks beside him', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); streetCast({}); const z = lerp(-13.0, SP.z, k); sunAt(1, z - 2);
      ss2.position.set(SP.x, 0, z); ss2.roll(-13.0 - z); ss2.banner.visible = false; ss2.soldOut.visible = false; ss2.setPrice('$2'); ss2.card.scale.x = 1;
      samST.at(SP.x, 0, z + 1.45); samST.set({ legs: k < 0.97 ? 'walk' : 'stand', phase: t * 8, armR: [82, 0], armL: [70, 12], mood: t > wm ? 'happy' : 'smug', blink: blink(t) });
      shoot(ST.scene, stPeople, V3(4.6, 1.6, z + 2.6), V3(4.4, 1.6, z + 2.3), V3(1.0, 1.05, z + 0.5), null, 0, { ...LK.street, fov: 46 });
      blit(); corner(2, -1, t);
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 1.2, gain: 0.45 }); cue(wm, 'ding', { gain: 0.6 }); }

  // ── 10 · "And Promotion: people can't buy what they don't know exists," (people walk right past) ──
  const parked = () => { ss2.position.copy(SP); ss2.roll(0); ss2.setPrice('$2'); ss2.card.scale.x = 1; samST.group.position.copy(ss2.spot()); };
  const WALK = [[-1.2, -25.5, -15.5], [-2.0, -15.0, -24.5], [-1.5, -27.5, -18.5]];
  const walkAt = (t, t0, stop = Infinity) => walkers.forEach((p, i) => { const [x, z0, z1] = WALK[i], u = clamp((Math.min(t, stop) - t0) / 4.6); p.at(x, 0, lerp(z0, z1, u)); });
  const strolling = (t) => walkers.forEach((p, i) => p.set({ legs: 'walk', phase: t * 7 + i * 2, mood: 'neutral', look: [i === 1 ? -0.8 : 0.8, 0], flip: i === 1, blink: blink(t, i) }));
  { const st = cut(9), wc = Wd('can', 9) - 0.05, t0 = L(9);
    add({ id: 'S10', at: st, note: 'PROMOTION: Sam waits at his parked stand; three people stroll past without a glance', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); streetCast({ walk: true }); parked(); sunAt(2, -20); ss2.banner.visible = false; ss2.soldOut.visible = false;
      walkAt(t, t0 - 0.3); strolling(t);
      samST.set({ mood: 'happy', armR: [150 + Math.sin(t * 9) * 15, 10], armL: [30, -60], blink: blink(t) });
      shoot(ST.scene, stPeople, V3(5.6, 1.85, -15.6), V3(5.2, 1.8, -16.4), V3(1.4, 1.25, -20), null, k, { ...LK.street, fov: 46 });
      blit(); corner(3, t0, t);
    } });
    cue(st, 'whoosh'); cue(t0, 'pop', { gain: 0.8 });
    add({ id: 'S10b', at: wc, note: 'closer: Sam waves both arms and sweats as they ignore him', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); streetCast({ walk: true }); parked(); sunAt(2, -20); ss2.banner.visible = false; ss2.soldOut.visible = false;
      walkAt(t, t0 - 0.3); strolling(t);
      samST.set({ mood: 'worried', sweat: 1, talk: talk(t), armR: [150 + Math.sin(t * 11) * 18, 10], armL: [150 + Math.sin(t * 11 + 1) * 18, 10], blink: blink(t) });
      shoot(ST.scene, stPeople, V3(3.6, 1.5, -18.1), V3(3.3, 1.48, -18.6), V3(0.6, 1.3, -20), null, k, { ...LK.street, fov: 44 });
      blit(); corner(3, -1, t);
    } });
    cue(wc, 'whoosh', { gain: 0.5 }); }

  // ── 11 · "so hang a sign." (the banner drops onto the canopy; heads turn) ──
  { const st = cut(10), ws = Wd('sign', 10);
    add({ id: 'S11', at: st, note: "the big ICE COLD LEMONADE banner drops onto the stand on 'sign'; passers-by stop and turn", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); streetCast({ walk: true }); parked(); sunAt(2, -20); ss2.soldOut.visible = false;
      const a = clamp((t - ws + 0.3) / 0.35); ss2.banner.visible = a > 0; ss2.banner.position.y = 2.32 + 2.6 * (1 - eob(a));
      walkAt(t, L(9) - 0.3, ws);
      walkers.forEach((p, i) => p.set({ legs: t < ws ? 'walk' : 'stand', phase: t * 7 + i * 2, mood: t < ws ? 'neutral' : t < ws + 0.4 ? 'shock' : 'happy', look: t < ws ? [i === 1 ? -0.8 : 0.8, 0] : [-0.7, -0.3], flip: i === 1 && t < ws, blink: blink(t, i) }));
      samST.set({ mood: a >= 1 ? 'proud' : 'smug', armR: [140, 20], armL: [140, 20], look: [0, -0.8], blink: blink(t) });
      shoot(ST.scene, stPeople, V3(6.0, 2.1, -14.6), V3(5.6, 2.3, -15.3), V3(1.3, 1.9, -20), null, k, { ...LK.street, fov: 50 });
      blit(); corner(3, -1, t);
    } });
    cue(st, 'whoosh'); cue(ws, 'thud', { gain: 0.8 }); cue(ws + 0.08, 'ding', { gain: 0.8 }); cue(ws + 0.4, 'boing', { gain: 0.5 }); }

  // ── 12 · "Now look at that line." (crane up over a long queue; SOLD OUT on Sam's stand) ──
  { const st = cut(11), wl = Wd('line', 11);
    add({ id: 'S12', at: st, note: "crane up: a long queue snakes down the street to Sam's stand; SOLD OUT pops on 'line'", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); streetCast({ line: true }); parked(); sunAt(2.5, -17); ss2.banner.visible = true; ss2.banner.position.y = 2.32;
      const a = clamp((t - wl) / 0.25); ss2.soldOut.visible = a > 0; ss2.soldOut.scale.setScalar(Math.max(0.001, eob(a)));
      queue.forEach((p, i) => { p.at(QP[i][0], 0, QP[i][1]); p.set(i < 2 ? { mood: 'happy', armR: [30, -60], holdR: PROPS.cup, v: 'c', blink: blink(t, i) } : { mood: i % 3 ? 'happy' : 'laugh', look: [-0.5, -0.2], bob: Math.abs(Math.sin(t * 6 + i)) * 6, blink: blink(t, i * 0.6) }); });
      samST.set({ mood: 'laugh', armR: [60, -60], holdR: PROPS.stack, armL: [140, 20], blink: blink(t), v: 's' });
      shoot(ST.scene, stPeople, V3(5.0, 1.9, -14.0), V3(6.0, 4.0, -11.6), V3(1.6, 1.4, -19.6), V3(1.9, 1.0, -18.0), k, { ...LK.street, fov: 46, aperture: 0.0006 });
      blit();
    } });
    cue(st, 'whoosh'); cue(wl, 'stamp', { gain: 0.8 }); cue(wl + 0.1, 'sparkle', { gain: 0.6 }); }

  // ── 13 · "Fun fact: Kotler didn't invent the four Ps." (Sam reading in the library, shocked on "didn't") ──
  { const st = cut(12), wd = Wd('didn', 12);
    add({ id: 'S13', at: st, note: "library: Sam reads the 4 Ps book at a desk; his face drops on 'didn't'", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); stack.show(1); studs.forEach((p) => (p.group.visible = false));
      samLB.set({ mood: t < wd ? 'happy' : 'shock', sweat: t < wd ? 0 : 1, armR: [35, -110], holdR: PROPS.book('4 Ps', 0), armL: [25, -40], look: [0, 0.3], blink: blink(t), v: 'b' });
      shoot(LB.scene, lbPeople, V3(0.75, 1.7, 0.7), V3(0.35, 1.6, -0.75), V3(-0.1, 1.3, -3.95), null, k, { ...LK.room, fov: 40 });
      blit();
    } });
    cue(st, 'whoosh'); cue(wd, 'boing', { gain: 0.7 }); }

  // ── 14 · "Jerome McCarthy did, in nineteen sixty." (pan onto the poster; a 1960 stamp slams down) ──
  { const st = cut(13), wn = Wd('nineteen', 13);
    add({ id: 'S14', at: st, note: "pan onto the THE 4 Ps / E. JEROME McCARTHY poster; a 1960 stamp slams down on 'nineteen'", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); stack.show(1); studs.forEach((p) => (p.group.visible = false));
      shoot(LB.scene, lbPeople, V3(-0.95, 2.0, -3.4), V3(-1.95, 2.1, -4.55), V3(-1.7, 2.05, -6.9), V3(-2.45, 2.12, -6.9), k, { ...LK.room, fov: 40, aperture: 0.0006 });
      blit();
      stampMark(['1960', 'THE 4 Ps ARE BORN'], 540, 980, clamp((t - wn) / 0.2));
    } });
    cue(st, 'whoosh'); cue(wn, 'stamp', { gain: 1 }); cue(wn + 0.04, 'slam', { gain: 0.5 }); }

  // ── 15 · "Kotler just made them famous." (the pile of 4 Ps books grows; students cheer) ──
  { const st = cut(14), wj = Wd('just', 14), wf = Wd('famous', 14);
    add({ id: 'S15', at: st, note: "the stack of 4 Ps textbooks grows book by book; students hold copies and cheer on 'famous'", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); studs.forEach((p) => (p.group.visible = true));
      stack.show(1 + 8 * clamp((t - wj) / (wf - wj + 0.2)));
      samLB.set({ mood: 'proud', armR: [35, -110], holdR: PROPS.book('4 Ps', 0), armL: [140, 20], blink: blink(t), v: 'b' });
      studs.forEach((p, i) => p.set({ mood: t > wf ? 'laugh' : 'happy', armL: [150 + Math.sin(t * 8 + i) * 12, 15], armR: [40, -90], holdR: PROPS.book('4 Ps', 0), legs: t > wf && Math.sin(t * 9 + i * 2) > 0.2 ? 'jump' : 'stand', blink: blink(t, i), v: 'b' }));
      shoot(LB.scene, lbPeople, V3(1.8, 2.05, 1.1), V3(1.4, 1.9, 0.3), V3(0.15, 1.15, -3.5), null, k, { ...LK.room, fov: 50 });
      blit();
    } });
    cue(st, 'whoosh'); for (let i = 1; i <= 8; i++) cue(wj + (wf - wj + 0.2) * (i - 0.5) / 8, 'pop', { gain: 0.5 }); cue(wf + 0.1, 'sparkle', { gain: 0.7 }); }

  // ── 16 · "So when a shop is empty, don't ask if it's good." (an empty shop, a tired owner) ──
  { const st = cut(15), wd = Wd('don', 15) - 0.05;
    add({ id: 'S16', at: st, note: 'empty shop seen from the door: the owner leans on the counter, bored, nobody inside', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      owner.set({ mood: 'tired', armL: [30, -60], armR: [30, -60], lean: 4, look: [-0.5, 0.3], blink: blink(t) });
      shoot(SH.scene, [owner], V3(0.1, 1.8, 1.5), V3(0.35, 1.76, 0.8), V3(2.7, 1.45, -2.8), null, k, { ...LK.room, fov: 58 });
      blit();
    } });
    cue(st, 'whoosh'); [0.25, 0.85, 1.45].forEach((o) => cue(st + o, 'tock', { gain: 0.6 }));
    add({ id: 'S16b', at: wd, note: "close: the owner proudly holds up a #1 trophy: 'it's good'", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      owner.set({ mood: 'proud', armR: [45, -125], holdR: trophy, armL: [30, -60], blink: blink(t), v: 'cup1' });
      shoot(SH.scene, [owner], V3(1.7, 1.8, -0.5), V3(2.0, 1.78, -1.0), V3(3.5, 1.7, -2.6), null, k, { ...LK.room, fov: 44 });
      blit();
    } });
    cue(wd, 'whoosh', { gain: 0.5 }); cue(wd + 0.3, 'boing', { gain: 0.4 }); }

  // ── 17 · "Ask which P is broken." (the four badges pop; PLACE cracks red) ──
  const G4 = [[290, 300], [790, 300], [290, 680], [790, 680]];
  { const st = cut(16), t0 = L(16), wb = Wd('broken', 16);
    add({ id: 'S17', at: st, note: "the four P badges pop over the shop; PLACE shakes and cracks red on 'broken'", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const br = clamp((t - wb + 0.3) / 0.6);
      owner.set({ mood: br >= 0.5 ? 'shock' : 'worried', sweat: br >= 0.5 ? 1 : 0, armL: [30, -60], armR: [30, -60], look: [-0.3, -0.9], blink: blink(t) });
      shoot(SH.scene, [owner], V3(0.7, 1.6, 0.5), V3(1.15, 1.6, -0.2), V3(3.45, 1.95, -2.6), null, k, { ...LK.room, fov: 46 });
      blit();
      G4.forEach(([x, y], i) => badge(i, x, y, clamp((t - t0 - i * 0.09) / 0.28), { broken: i === 2 ? br : 0, t }));
    } });
    cue(st, 'whoosh'); [0, 1, 2, 3].forEach((i) => cue(t0 + i * 0.09, 'pop', { gain: 0.7 })); cue(wb - 0.25, 'zip', { gain: 0.3 }); cue(wb + 0.05, 'slam', { gain: 0.6 }); cue(wb + 0.1, 'boing', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
