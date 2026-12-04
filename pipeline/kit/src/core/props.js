// 3D props and buildings for the Tall Tale world. Each returns a THREE.Group (feet / base at y = 0) and, when it
// animates, an update function on the group (group.update(...)).
//   house({ wall, roof, trim }) .door (hinge group)   ·  signpost([['LEWISTON', 'r'], ...])   ·  platformScale() .set(lbs)
//   train() .update(t)  (locomotive + mail car + smoke)   ·  rails(len)   ·  cubbies(w, h)   ·  mailSack()   ·  parcel(w, h, d)
//   desk()   ·  poster(lines, opts)   ·  chickCrate() .update(t)
import * as THREE from 'three';
import { T, mat, canvasTex, signBoard } from './world.js';

const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, parent, seg = 16) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (parent) parent.add(c); return c; };
const INK = '#1F1C33';

/** a farmhouse facing +z: 6 wide, 4.5 deep. Porch in front. g.door is the door's hinge group (rotate .y to open) */
export function house({ wall = '#F2E6CF', roof = '#B5553C', trim = '#FFFFFF', door = '#3C6FB6' } = {}) {
  const g = new THREE.Group(), W = 6, D = 4.5, H = 3.2;
  const wm = mat({ map: T.siding(wall, [3, 2]) });
  box(W, H, D, wm, 0, H / 2, 0, g);
  // gable: a triangular prism
  const sh = new THREE.Shape(); sh.moveTo(-W / 2 - 0.4, 0); sh.lineTo(0, 2.0); sh.lineTo(W / 2 + 0.4, 0); sh.lineTo(-W / 2 - 0.4, 0);
  const gable = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: D - 0.02, bevelEnabled: false }), wm); gable.position.set(0, H, -D / 2 + 0.01); gable.castShadow = true; g.add(gable);
  const rm = mat({ color: roof, map: T.planks(roof, [2, 2]) }), slope = Math.hypot(W / 2 + 0.6, 2.1);
  [-1, 1].forEach((s) => { const r = box(slope, 0.14, D + 0.8, rm, s * (W / 4 + 0.15), H + 1.02, 0, g); r.rotation.z = -s * Math.atan2(2.1, W / 2 + 0.6); });
  cyl(0.3, 0.3, 1.4, mat({ color: '#9E4A3A', map: T.brick('#9E4A3A', [0.5, 1]) }), 1.6, H + 1.6, -0.6, g, 4);
  // porch
  box(W + 0.4, 0.25, 1.8, mat({ map: T.planks('#A8693E', [2, 1]) }), 0, 0.12, D / 2 + 0.9, g);
  [-W / 2, -1, 1, W / 2].forEach((x) => box(0.14, 2.6, 0.14, mat({ color: trim }), x, 1.4, D / 2 + 1.7, g));
  const pr = box(W + 0.6, 0.12, 2.0, mat({ color: roof }), 0, 2.75, D / 2 + 0.9, g); pr.rotation.x = 0.12;
  for (let x = -W / 2; x <= W / 2; x += 0.35) if (Math.abs(x) > 0.9) box(0.06, 0.7, 0.06, mat({ color: trim }), x, 0.6, D / 2 + 1.75, g);
  [-1, 1].forEach((sd) => box(W / 2 - 0.9, 0.08, 0.08, mat({ color: trim }), sd * (W / 4 + 0.45), 0.95, D / 2 + 1.75, g));
  // windows
  const winTex = canvasTex('housewin', 128, 160, (c) => { c.fillStyle = trim; c.fillRect(0, 0, 128, 160); const gr = c.createLinearGradient(0, 0, 128, 160); gr.addColorStop(0, '#9CC7E4'); gr.addColorStop(1, '#3F6E9A'); c.fillStyle = gr; c.fillRect(12, 12, 104, 136); c.fillStyle = trim; c.fillRect(60, 12, 8, 136); c.fillRect(12, 76, 104, 8); c.fillStyle = '#E58A9A'; c.fillRect(12, 12, 20, 136); c.fillRect(96, 12, 20, 136); });
  [-1.9, 1.9].forEach((x) => { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.15), mat({ map: winTex })); w.position.set(x, 1.7, D / 2 + 0.01); g.add(w); box(1.1, 0.1, 0.25, mat({ color: trim }), x, 1.07, D / 2 + 0.1, g); });
  // door on a hinge
  const hinge = new THREE.Group(); hinge.position.set(-0.5, 0.25, D / 2 + 0.03); g.add(hinge);
  const dTex = canvasTex('door' + door, 128, 256, (c) => { c.fillStyle = door; c.fillRect(0, 0, 128, 256); c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 6; c.strokeRect(16, 16, 96, 100); c.strokeRect(16, 136, 96, 104); c.fillStyle = '#E2B33C'; c.beginPath(); c.arc(104, 136, 7, 0, 7); c.fill(); });
  const dm = box(1.0, 2.1, 0.08, [mat({ color: door }), mat({ color: door }), mat({ color: door }), mat({ color: door }), mat({ map: dTex }), mat({ color: door })], 0.5, 1.05, 0, hinge);
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.1), new THREE.MeshBasicMaterial({ color: '#2A1E1A' })); dark.position.set(0, 1.3, D / 2 + 0.005); g.add(dark);
  box(1.2, 0.1, 0.1, mat({ color: trim }), 0, 2.4, D / 2 + 0.05, g);
  g.door = hinge; return g;
}

export function signpost(arms = [['LEWISTON  73 MI', 'r'], ['GRANGEVILLE', 'l']]) {
  const g = new THREE.Group(); cyl(0.08, 0.1, 3, mat({ color: '#7A5236', map: T.planks('#7A5236', [0.3, 1]) }), 0, 1.5, 0, g, 8);
  arms.forEach(([txt, dir], i) => {
    const t = canvasTex('arm' + txt, 512, 128, (c) => { c.fillStyle = '#F2E6CF'; c.beginPath(); if (dir === 'r') { c.moveTo(0, 8); c.lineTo(440, 8); c.lineTo(504, 64); c.lineTo(440, 120); c.lineTo(0, 120); } else { c.moveTo(512, 8); c.lineTo(72, 8); c.lineTo(8, 64); c.lineTo(72, 120); c.lineTo(512, 120); } c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 8; c.stroke(); c.fillStyle = INK; c.font = '700 54px Caladea, Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 256, 68); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.45), new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.8 }));
    m.position.set(dir === 'r' ? 0.85 : -0.85, 2.5 - i * 0.55, 0.1); m.rotation.y = (i ? -0.15 : 0.12); m.castShadow = true; g.add(m);
  });
  return g;
}

/** a post-office platform scale with a round dial (0-60 lb). g.set(lbs) moves the needle */
export function platformScale() {
  const g = new THREE.Group(), iron = mat({ color: '#2E3A35', roughness: 0.4, metalness: 0.4 }), brass = mat({ color: '#C9A13B', roughness: 0.3, metalness: 0.7 });
  box(0.9, 0.08, 0.7, brass, 0, 0.04, 0, g); box(0.95, 0.04, 0.75, iron, 0, 0.0, 0, g);
  box(0.08, 1.45, 0.08, iron, 0, 0.75, -0.3, g);
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const c = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 40), [iron, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 }), iron]);
  dial.rotation.x = Math.PI / 2; dial.position.set(0, 1.62, -0.28); dial.castShadow = true; g.add(dial);
  const ang = (v) => -Math.PI * 0.75 + (v / 60) * Math.PI * 1.5;
  g.set = (lbs) => {
    c.fillStyle = '#C9A13B'; c.fillRect(0, 0, 512, 512); c.fillStyle = '#FFF8E6'; c.beginPath(); c.arc(256, 256, 236, 0, 7); c.fill();
    c.strokeStyle = '#D8343F'; c.lineWidth = 34; c.beginPath(); c.arc(256, 256, 196, ang(50) - Math.PI / 2, ang(60) - Math.PI / 2); c.stroke();
    c.fillStyle = INK; c.font = '900 40px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let v = 0; v <= 60; v += 5) { const a = ang(v) - Math.PI / 2, big = v % 10 === 0; c.strokeStyle = INK; c.lineWidth = big ? 8 : 4; c.beginPath(); c.moveTo(256 + Math.cos(a) * 214, 256 + Math.sin(a) * 214); c.lineTo(256 + Math.cos(a) * (big ? 176 : 192), 256 + Math.sin(a) * (big ? 176 : 192)); c.stroke(); if (big) c.fillText(String(v), 256 + Math.cos(a) * 140, 256 + Math.sin(a) * 140); }
    c.font = '900 30px Inter'; c.fillStyle = '#D8343F'; c.fillText('LIMIT', 256, 360); c.fillStyle = INK; c.fillText('POUNDS', 256, 400);
    const a = ang(lbs) - Math.PI / 2; c.strokeStyle = '#B5372E'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(256 - Math.cos(a) * 30, 256 - Math.sin(a) * 30); c.lineTo(256 + Math.cos(a) * 200, 256 + Math.sin(a) * 200); c.stroke();
    c.fillStyle = INK; c.beginPath(); c.arc(256, 256, 18, 0, 7); c.fill();
    tex.needsUpdate = true;
  };
  g.set(0); g.dial = dial; return g;
}

export function rails(len = 200) {
  const g = new THREE.Group(), steel = mat({ color: '#6E6A6A', roughness: 0.4, metalness: 0.6 });
  [-0.72, 0.72].forEach((z) => box(len, 0.1, 0.08, steel, 0, 0.17, z, g));
  const ties = new THREE.InstancedMesh(new THREE.BoxGeometry(0.25, 0.1, 2.2), mat({ color: '#5A3E2A' }), Math.floor(len / 0.7)), m4 = new THREE.Matrix4();
  for (let i = 0; i < ties.count; i++) { m4.makeTranslation(-len / 2 + i * 0.7, 0.07, 0); ties.setMatrixAt(i, m4); } ties.receiveShadow = true; g.add(ties);
  const bed = box(len, 0.06, 3.0, mat({ map: T.dirt('#9C8A78', [len / 4, 1], false) }), 0, 0.02, 0, g); bed.castShadow = false;
  return g;
}

let smokeT = null;
function smokeTex() { if (smokeT) return smokeT; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 4, 64, 64, 60); gr.addColorStop(0, 'rgba(240,240,245,1)'); gr.addColorStop(0.7, 'rgba(225,225,235,0.85)'); gr.addColorStop(1, 'rgba(225,225,235,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); smokeT = new THREE.CanvasTexture(c); return smokeT; }

/** an old steam locomotive pulling a green U.S. MAIL car, running along +x. g.update(t) puffs smoke + turns wheels */
export function train() {
  const g = new THREE.Group(), black = mat({ color: '#25242B', roughness: 0.45, metalness: 0.3 }), red = mat({ color: '#B5372E', roughness: 0.5 }), brass = mat({ color: '#C9A13B', metalness: 0.7, roughness: 0.3 });
  const loco = new THREE.Group(); g.add(loco);
  const boiler = cyl(0.62, 0.62, 3.4, black, 1.0, 1.55, 0, loco, 24); boiler.rotation.z = Math.PI / 2;
  [0.2, 1.0, 1.8].forEach((x) => { const b = cyl(0.64, 0.64, 0.08, brass, x, 1.55, 0, loco, 24); b.rotation.z = Math.PI / 2; });
  const front = cyl(0.5, 0.5, 0.1, mat({ color: '#3A3940' }), 2.72, 1.55, 0, loco, 24); front.rotation.z = Math.PI / 2;
  const lampM = new THREE.MeshStandardMaterial({ color: '#FFF3C8', emissive: '#FFE7A0', emissiveIntensity: 1 }); const lp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), lampM); lp.position.set(2.75, 2.3, 0); loco.add(lp);
  cyl(0.2, 0.32, 0.9, black, 2.2, 2.55, 0, loco); cyl(0.36, 0.2, 0.25, black, 2.2, 3.05, 0, loco);
  cyl(0.22, 0.22, 0.4, brass, 1.2, 2.3, 0, loco);
  box(1.6, 1.9, 1.7, red, -1.3, 1.95, 0, loco); box(1.9, 0.12, 1.95, black, -1.3, 2.95, 0, loco);
  [-0.86, 0.86].forEach((z) => { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.6), mat({ color: '#F2D37A', emissive: '#F2C060', emissiveIntensity: 0.25 })); w.position.set(-1.3, 2.2, z * 1.001); w.rotation.y = z > 0 ? 0 : Math.PI; loco.add(w); });
  box(4.6, 0.3, 1.5, black, 0.2, 0.75, 0, loco);
  const cc = new THREE.Mesh(new THREE.ConeGeometry(0.8, 0.9, 4), red); cc.rotation.set(0, Math.PI / 4, Math.PI / 2); cc.position.set(3.0, 0.55, 0); cc.scale.set(1, 1, 0.5); loco.add(cc);
  const wheels = [];
  [[-1.3, 0.55], [0.0, 0.55], [1.0, 0.55], [2.1, 0.38]].forEach(([x, r]) => [-0.72, 0.72].forEach((z) => { const w = cyl(r, r, 0.12, red, x, r + 0.2, z, loco, 20); w.rotation.x = Math.PI / 2; wheels.push(w); const hub = cyl(r * 0.3, r * 0.3, 0.14, brass, x, r + 0.2, z, loco, 10); hub.rotation.x = Math.PI / 2; }));
  // mail car
  const car = new THREE.Group(); car.position.x = -6.2; g.add(car);
  const green = mat({ color: '#2E5A44', roughness: 0.6, map: T.planks('#2E5A44', [2, 1]) });
  box(7.0, 2.4, 2.2, green, 0, 2.0, 0, car); box(7.3, 0.2, 2.5, black, 0, 3.3, 0, car); box(7.0, 0.3, 1.6, black, 0, 0.75, 0, car);
  [1, -1].forEach((s) => { const sb = signBoard('U.S. MAIL', { w: 3.2, h: 0.55, bg: '#2E5A44', fg: '#F2D37A' }); sb.position.set(0, 2.6, s * 1.13); if (s < 0) sb.rotation.y = Math.PI; car.add(sb); for (let x = -3; x <= 3; x += 2) if (Math.abs(x) > 1.5) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.6), mat({ color: '#F2D37A', emissive: '#F2C060', emissiveIntensity: 0.3 })); w.position.set(x, 2.0, s * 1.115); if (s < 0) w.rotation.y = Math.PI; car.add(w); } });
  [-2.6, -1.8, 1.8, 2.6].forEach((x) => [-0.72, 0.72].forEach((z) => { const w = cyl(0.4, 0.4, 0.12, black, x, 0.6, z, car, 18); w.rotation.x = Math.PI / 2; wheels.push(w); }));
  // smoke
  const puffs = []; for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex(), transparent: true, depthWrite: false, color: '#EEEEF4' })); g.add(s); puffs.push(s); }
  g.update = (t, speed = 6) => {
    wheels.forEach((w) => { w.rotation.y = -t * speed * 1.6; });
    puffs.forEach((p, i) => { const age = ((t * 1.4 + i / puffs.length) % 1); const k = age; p.position.set(2.2 - k * speed * 0.9 - k * 1.5, 3.2 + k * 2.6, (rnd(i) - 0.5) * k * 1.4); const sc = 0.5 + k * 2.4; p.scale.set(sc, sc, 1); p.material.opacity = (1 - k) * 0.9; });
  };
  g.update(0); return g;
}

/** a wall of wooden mail cubbies with letters poking out (w x h metres, faces +z) */
export function cubbies(w = 3, h = 1.8) {
  const g = new THREE.Group(), wood = mat({ map: T.planks('#8A5A36', [1, 1]) });
  box(w, h, 0.4, mat({ color: '#4A2E1E' }), 0, h / 2, 0, g);
  const nx = Math.round(w / 0.32), ny = Math.round(h / 0.26);
  for (let i = 0; i <= nx; i++) box(0.03, h, 0.42, wood, -w / 2 + i * w / nx, h / 2, 0.01, g);
  for (let j = 0; j <= ny; j++) box(w, 0.03, 0.42, wood, 0, j * h / ny, 0.01, g);
  const lm = [mat({ color: '#FFFDF4' }), mat({ color: '#F2E6CF' }), mat({ color: '#E9D7A5' })];
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if (rnd(i * 17 + j) > 0.35) { const l = box(w / nx * 0.7, h / ny * (0.4 + rnd(i + j * 3) * 0.4), 0.02, lm[(i + j) % 3], -w / 2 + (i + 0.5) * w / nx, j * h / ny + 0.03 + h / ny * 0.25, 0.12, g); l.rotation.z = (rnd(i * j) - 0.5) * 0.2; }
  return g;
}
export function mailSack(s = 1, col = '#C9B48A') {
  const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.SphereGeometry(0.4 * s, 16, 12), mat({ color: col, roughness: 1 })); m.scale.set(1, 1.2, 0.85); m.position.y = 0.42 * s; m.castShadow = m.receiveShadow = true; g.add(m);
  const tie = cyl(0.08 * s, 0.14 * s, 0.25 * s, mat({ color: col }), 0, 0.98 * s, 0, g, 10);
  const lab = canvasTex('sacklab', 128, 64, (c) => { c.fillStyle = '#F2E6CF'; c.fillRect(0, 0, 128, 64); c.fillStyle = '#2E4E8A'; c.font = '900 26px Inter'; c.textAlign = 'center'; c.fillText('U.S. MAIL', 64, 42); });
  const l = new THREE.Mesh(new THREE.PlaneGeometry(0.4 * s, 0.2 * s), mat({ map: lab })); l.position.set(0, 0.45 * s, 0.35 * s); g.add(l); return g;
}
export function parcel(w = 0.5, h = 0.35, d = 0.4, label = true) {
  const t = canvasTex('parcel', 256, 256, (c) => { c.fillStyle = '#C8935A'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#B07A48'; for (let i = 0; i < 30; i++) c.fillRect(rnd(i) * 256, rnd(i * 3) * 256, 40, 2); c.fillStyle = '#E9D7A5'; c.fillRect(120, 0, 16, 256); c.fillRect(0, 120, 256, 16); if (label) { c.fillStyle = '#FFFDF4'; c.fillRect(150, 150, 90, 70); c.fillStyle = '#D8343F'; c.fillRect(214, 156, 20, 24); } });
  const g = new THREE.Group(); box(w, h, d, mat({ map: t }), 0, h / 2, 0, g); return g;
}
export function desk(w = 2.2) {
  const g = new THREE.Group(), wood = mat({ map: T.planks('#6B3E26', [1, 1]) });
  box(w, 0.08, 1.0, mat({ map: T.felt('#2E5A44') }), 0, 0.84, 0, g); box(w + 0.1, 0.06, 1.1, wood, 0, 0.78, 0, g);
  box(0.5, 0.76, 0.95, wood, -w / 2 + 0.3, 0.38, 0, g); box(0.5, 0.76, 0.95, wood, w / 2 - 0.3, 0.38, 0, g); box(w - 1, 0.6, 0.06, wood, 0, 0.45, -0.45, g);
  return g;
}
/** a printed notice on paper (plane). g.mesh to animate */
export function poster(lines = ['NOTICE'], { w = 1.6, h = 2.0, bg = '#F4EBD6', fg = '#1F1C33', accent = '#B5372E' } = {}) {
  const t = canvasTex('poster' + lines.join('|'), Math.round(w * 300), Math.round(h * 300), (c, cw, ch) => {
    c.fillStyle = bg; c.fillRect(0, 0, cw, ch); c.strokeStyle = fg; c.lineWidth = 8; c.strokeRect(16, 16, cw - 32, ch - 32);
    c.textAlign = 'center'; c.textBaseline = 'middle'; let y = ch * 0.16;
    lines.forEach((l, i) => { const big = i === 0 || l.startsWith('!'); const txt = l.replace(/^!/, ''); let fs = big ? ch * 0.12 : ch * 0.065; c.font = `${big ? 900 : 800} ${fs}px Inter`; while (c.measureText(txt).width > cw * 0.84) { fs -= 2; c.font = `${big ? 900 : 800} ${fs}px Inter`; } c.fillStyle = l.startsWith('!') ? accent : fg; c.fillText(txt, cw / 2, y); y += fs * 1.35; if (i === 0) { c.fillStyle = accent; c.fillRect(cw * 0.2, y - fs * 0.3, cw * 0.6, 8); y += 24; } });
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat({ map: t, side: THREE.DoubleSide })); m.castShadow = true; const g = new THREE.Group(); g.add(m); g.mesh = m; return g;
}
/** a crate of peeping baby chicks (2D cut-outs that bob). g.update(t) */
export function chickCrate(n = 6) {
  const g = new THREE.Group();
  const holes = canvasTex('crate', 256, 128, (c) => { c.fillStyle = '#C8935A'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#5A3E2A'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(30 + i * 49, 64, 12, 0, 7); c.fill(); } c.fillStyle = '#D8343F'; c.font = '900 22px Inter'; c.textAlign = 'center'; c.fillText('LIVE CHICKS', 128, 112); c.fillText('THIS SIDE UP', 128, 26); });
  const wood = mat({ color: '#C8935A' }), fm = mat({ map: holes });
  box(1.0, 0.36, 0.6, [wood, wood, wood, wood, fm, wood], 0, 0.18, 0, g);
  const ct = canvasTex('chick', 256, 256, (c) => { c.lineWidth = 9; c.strokeStyle = INK; c.fillStyle = '#F6D54A'; c.beginPath(); c.ellipse(128, 160, 88, 80, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(128, 92, 62, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#F6D54A'; c.beginPath(); c.moveTo(118, 32); c.quadraticCurveTo(128, 6, 140, 34); c.fill(); c.stroke(); c.fillStyle = INK; [-1, 1].forEach((s) => { c.beginPath(); c.ellipse(128 + s * 24, 86, 8, 11, 0, 0, 7); c.fill(); }); c.fillStyle = '#F2913A'; c.beginPath(); c.moveTo(114, 104); c.lineTo(142, 104); c.lineTo(128, 124); c.closePath(); c.fill(); c.lineWidth = 5; c.stroke(); c.fillStyle = 'rgba(240,120,130,0.4)'; [-1, 1].forEach((s) => { c.beginPath(); c.ellipse(128 + s * 44, 112, 12, 7, 0, 0, 7); c.fill(); }); });
  const chicks = [];
  for (let i = 0; i < n; i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), new THREE.MeshBasicMaterial({ map: ct, transparent: true, alphaTest: 0.1 })); s.position.set(-0.38 + i * 0.76 / (n - 1), 0.4, -0.05 + (i % 2) * 0.1); g.add(s); chicks.push(s); }
  g.update = (t) => chicks.forEach((c, i) => { c.position.y = 0.38 + Math.max(0, Math.sin(t * 7 + i * 1.7)) * 0.07; c.rotation.z = Math.sin(t * 5 + i) * 0.15; });
  g.chicks = chicks; return g;
}

// ---------- added for THE 4 Ps (lemonade-stand explainer) ----------
/** a lemonade cart. Front (label panel) faces +z. Wheels sit at the local +x end, push handles at
 *  the -x end, so it rolls along its local +x (place it with rotation.y = PI/2 to roll toward -z with the label facing +x).
 *  .setPrice(txt) · .flip(k, from, to) price card spins, text swaps at k 0.5 · .steam(k, t) warm wiggles · .ice(k) cubes fall in
 *  counter top y 0.92 (low, so the seller's arms and props show above it)
 *  .soldOut / .banner (groups: .visible + scale / .position.y) · .roll(dist) turns the wheels · .spot(dx, dz) world spot behind the counter */
export function lemonStand({ canopy = '#F2C230', label = 'LEMONADE', bannerText = 'ICE COLD LEMONADE  $2', price = '$10', goods = 'lemonade' } = {}) {
  const g = new THREE.Group(), TOP = 0.92;
  const wood = mat({ map: T.planks('#B07A48', [1, 1]) }), dark = mat({ color: '#5A3A2A' }), white = mat({ color: '#FFFDF4' });
  const panel = canvasTex('lemfront' + label + canopy, 720, 270, (c, w, h) => {
    c.fillStyle = '#F4EFE4'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(120,80,40,0.22)'; c.lineWidth = 4; for (let x = 60; x < w; x += 60) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    c.strokeStyle = INK; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14);
    [[92, h / 2], [w - 92, h / 2]].forEach(([x, y]) => {
      c.fillStyle = '#F2C230'; c.beginPath(); c.arc(x, y, 56, 0, 7); c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
      c.fillStyle = '#FFF2A8'; c.beginPath(); c.arc(x, y, 40, 0, 7); c.fill(); c.strokeStyle = '#E9B62A'; c.lineWidth = 5;
      for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(k * 1.047) * 40, y + Math.sin(k * 1.047) * 40); c.stroke(); }
    });
    let fs = 100; c.font = `900 ${fs}px Inter`; while (c.measureText(label).width > w - 250) { fs -= 4; c.font = `900 ${fs}px Inter`; }
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 16; c.strokeStyle = INK; c.strokeText(label, w / 2, h / 2 + 4);
    c.fillStyle = canopy; c.fillText(label, w / 2, h / 2 + 4);
  });
  // body + top
  box(1.8, 0.67, 0.7, [wood, wood, wood, wood, mat({ map: panel }), wood], 0, 0.22 + 0.335, 0, g);
  box(1.96, 0.06, 0.84, mat({ map: T.planks('#9A6337', [1, 0.5]) }), 0, TOP - 0.03, 0, g);
  [-0.28, 0.28].forEach((z) => box(0.08, 0.22, 0.08, dark, -0.8, 0.11, z, g));
  // wheels (axis along local z) at the +x end
  const wheels = [];
  [-0.43, 0.43].forEach((z) => {
    const w = new THREE.Group(); w.position.set(0.62, 0.27, z); g.add(w);
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.035, 8, 28), mat({ color: INK })); tire.castShadow = true; w.add(tire);
    for (let k = 0; k < 4; k++) { const s = box(0.03, 0.48, 0.02, mat({ color: '#D8343F' }), 0, 0, 0, w); s.rotation.z = k * Math.PI / 4; }
    cyl(0.05, 0.05, 0.06, mat({ color: '#F2C230' }), 0, 0, 0, w, 12).rotation.x = Math.PI / 2;
    wheels.push(w);
  });
  // push handles at the -x end
  [-0.25, 0.25].forEach((z) => { box(0.36, 0.04, 0.04, dark, -1.06, 0.84, z, g); box(0.12, 0.06, 0.06, mat({ color: INK }), -1.2, 0.84, z, g); });
  // posts + striped canopy + scalloped valance
  [[-0.9, -0.32], [0.9, -0.32], [-0.9, 0.32], [0.9, 0.32]].forEach(([x, z]) => cyl(0.035, 0.035, 2.26 - TOP, white, x, (2.26 + TOP) / 2, z, g, 8));
  const stripes = canvasTex('stripes' + canopy, 256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#FFFDF4' : canopy; c.fillRect(i * 32, 0, 32, h); } });
  const cm = mat({ color: canopy });
  const can = box(2.25, 0.07, 1.1, [cm, cm, mat({ map: stripes }), cm, cm, cm], 0, 2.28, 0, g); can.rotation.x = 0.12;
  const scal = canvasTex('scallop' + canopy, 512, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#FFFDF4' : canopy; c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64 + 64, 0); c.lineTo(i * 64 + 64, 26); c.arc(i * 64 + 32, 26, 32, 0, Math.PI); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); } });
  const val = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 0.26), new THREE.MeshStandardMaterial({ map: scal, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.8 }));
  val.position.set(0, 2.09, 0.6); val.castShadow = true; g.add(val);
  // pitcher with lemonade, ice cubes, steam
  const pit = new THREE.Group(); pit.position.set(0.42, TOP, 0.08); g.add(pit);
  const liquidM = mat({ color: '#FFD21F', roughness: 0.35, emissive: '#8A6400', emissiveIntensity: 0.45 });
  cyl(0.105, 0.1, 0.24, liquidM, 0, 0.125, 0, pit, 20);
  const glassM = new THREE.MeshStandardMaterial({ color: '#E6F6FF', transparent: true, opacity: 0.22, roughness: 0.08, metalness: 0.1, depthWrite: false });
  const glass = cyl(0.125, 0.115, 0.32, glassM, 0, 0.16, 0, pit, 24); glass.castShadow = false;
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 8, 16, Math.PI), glassM); hd.position.set(0.12, 0.17, 0); hd.rotation.z = -Math.PI / 2; pit.add(hd);
  const iceM = new THREE.MeshStandardMaterial({ color: '#EAF8FF', roughness: 0.1, transparent: true, opacity: 0.92, emissive: '#9FD8F5', emissiveIntensity: 0.35 });
  const cubes = [[-0.04, 0.03], [0.045, -0.02], [0.0, 0.05], [-0.05, -0.045], [0.05, 0.045]].map(([x, z], i) => { const c = box(0.065, 0.065, 0.065, iceM, x, 0.6, z, pit); c.rotation.set(i * 0.7, i * 1.3, i * 0.4); c.visible = false; c.userData.home = [x, 0.235 + (i % 2) * 0.03, z]; return c; });
  const stTex = canvasTex('steam', 64, 192, (c) => { c.strokeStyle = '#FFFFFF'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(32, 186); c.bezierCurveTo(4, 140, 60, 100, 32, 60); c.bezierCurveTo(10, 30, 40, 14, 32, 6); c.stroke(); });
  const steam = [-0.05, 0.02, 0.07].map((x) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: stTex, transparent: true, depthWrite: false, opacity: 0 })); s.scale.set(0.07, 0.21, 1); s.position.set(x, 0.45, 0); pit.add(s); return s; });
  // cups: a nested stack + two full ones; lemons
  for (let i = 0; i < 4; i++) cyl(0.05, 0.038, 0.1, white, -0.84, 0.05 + i * 0.028, -0.1, g, 14).position.y = TOP + 0.05 + i * 0.028;
  [[-0.82, 0.2], [-0.68, 0.06]].forEach(([x, z]) => { cyl(0.05, 0.038, 0.11, white, x, TOP + 0.055, z, g, 14); cyl(0.046, 0.046, 0.01, liquidM, x, TOP + 0.1, z, g, 14); });
  [[0.78, -0.14], [0.7, -0.22], [0.84, -0.26]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), mat({ color: '#F2C230', roughness: 0.5 })); l.scale.set(1.2, 0.85, 0.85); l.position.set(x, TOP + 0.05, z); l.castShadow = true; g.add(l); });
  // price card (A-frame), text redrawn on change
  const pcv = document.createElement('canvas'); pcv.width = 256; pcv.height = 180; const pctx = pcv.getContext('2d');
  const ptex = new THREE.CanvasTexture(pcv); ptex.colorSpace = THREE.SRGBColorSpace;
  let shown = '';
  const setPrice = (txt) => {
    if (txt === shown) return; shown = txt; const c = pctx;
    c.fillStyle = '#FFFDF4'; c.fillRect(0, 0, 256, 180); c.strokeStyle = INK; c.lineWidth = 12; c.strokeRect(6, 6, 244, 168);
    const num = parseFloat(String(txt).replace(/[^0-9.]/g, '')); c.fillStyle = isNaN(num) ? INK : num >= 10 ? '#D8343F' : '#2F8F5B'; c.font = '900 112px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 128, 96);
    ptex.needsUpdate = true;
  };
  const pc = new THREE.Group(); pc.position.set(-0.44, TOP, 0.28); g.add(pc);
  const card = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.28), new THREE.MeshStandardMaterial({ map: ptex, side: THREE.DoubleSide, roughness: 0.7 })); card.position.y = 0.15; card.rotation.x = -0.22; card.castShadow = true; pc.add(card);
  setPrice(price);
  // SOLD OUT card on the front panel
  const soTex = canvasTex('soldout', 512, 170, (c, w, h) => { c.fillStyle = '#D8343F'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 18); c.fill(); c.lineWidth = 10; c.strokeStyle = INK; c.stroke(); c.strokeStyle = '#FFFDF4'; c.lineWidth = 5; c.beginPath(); c.roundRect(20, 20, w - 40, h - 40, 10); c.stroke(); c.fillStyle = '#FFFDF4'; c.font = '900 92px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SOLD OUT', w / 2, h / 2 + 4); });
  const soldOut = new THREE.Group(); soldOut.position.set(-0.05, 0.55, 0.37); g.add(soldOut);
  const so = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.37), new THREE.MeshStandardMaterial({ map: soTex, roughness: 0.7 })); so.rotation.z = 0.08; soldOut.add(so); soldOut.visible = false;
  // the big banner (sits on the canopy)
  const bnTex = canvasTex('banner' + bannerText, 1000, 248, (c, w, h) => { c.fillStyle = '#FFE36B'; c.fillRect(0, 0, w, h); c.lineWidth = 16; c.strokeStyle = INK; c.strokeRect(8, 8, w - 16, h - 16); c.strokeStyle = '#D8343F'; c.lineWidth = 6; c.strokeRect(28, 28, w - 56, h - 56);
    let fs = 120; c.font = `900 ${fs}px Inter`; while (c.measureText(bannerText).width > w - 110) { fs -= 4; c.font = `900 ${fs}px Inter`; } c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#D8343F'; c.fillText(bannerText, w / 2, h / 2 + 6); });
  const banner = new THREE.Group(); banner.position.set(0, 2.32, 0.05); g.add(banner);
  const bm = mat({ color: '#E2C24A' }); box(2.5, 0.62, 0.05, [bm, bm, bm, bm, mat({ map: bnTex }), bm], 0, 0.4, 0, banner);
  [-1.0, 1.0].forEach((x) => box(0.05, 0.12, 0.05, dark, x, 0.06, 0, banner)); banner.visible = false;

  // umbrella carts: hide the lemonade things, add a rack of 10 closed umbrellas; .stock(n) shows the first n
  const rack = [];
  if (goods === 'umbrellas') {
    pit.visible = false; g.children.forEach((m) => { if (m.isMesh && m.geometry.type === 'CylinderGeometry' && m.position.y > TOP && m.position.y < TOP + 0.2) m.visible = false; if (m.isMesh && m.geometry.type === 'SphereGeometry') m.visible = false; });
    const cols = ['#D8343F', '#3C6FB6', '#F2C230', '#2F8F5B', '#8A6FC0', '#E8734A', '#D8343F', '#3C6FB6', '#F2C230', '#2F8F5B'];
    box(0.56, 0.08, 0.3, mat({ color: '#5A3A2A' }), 0.6, TOP + 0.04, 0.0, g);
    for (let i = 0; i < 10; i++) { const u = new THREE.Group(); u.position.set(0.38 + (i % 5) * 0.11, TOP + 0.08, -0.07 + Math.floor(i / 5) * 0.14); u.rotation.z = (i % 3 - 1) * 0.06;
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.34, 10), mat({ color: cols[i], roughness: 0.6 })); c.position.y = 0.19; c.rotation.x = Math.PI; c.castShadow = true; u.add(c);
      cyl(0.008, 0.008, 0.12, mat({ color: INK }), 0, 0.42, 0, u, 6); const h = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.009, 6, 12, Math.PI), mat({ color: INK })); h.position.set(0.03, 0.48, 0); u.add(h);
      g.add(u); rack.push(u); }
  }
  if (goods === 'umbrellas') pc.position.set(-0.5, TOP, 0.26);
  g.stock = (n) => rack.forEach((u, i) => (u.visible = i < n));
  g.TOP = TOP; g.pitcher = pit; g.wheels = wheels; g.soldOut = soldOut; g.banner = banner; g.card = card; g.setPrice = setPrice;
  g.roll = (dist) => wheels.forEach((w) => (w.rotation.z = -dist / 0.27));
  g.flip = (k, from, to) => { card.scale.x = Math.max(0.03, Math.abs(Math.cos(k * Math.PI))); setPrice(k < 0.5 ? from : to); };
  g.steam = (k, t = 0) => steam.forEach((s, i) => { const ph = (t * 0.55 + i * 0.33) % 1; s.position.y = 0.36 + ph * 0.22; s.material.opacity = k * Math.sin(ph * Math.PI) * 0.85; s.visible = k > 0.01; });
  g.ice = (k) => {
    cubes.forEach((c, i) => { const a = Math.min(1, Math.max(0, (k - i * 0.12) / 0.4)), [x, y, z] = c.userData.home; c.visible = a > 0; c.position.set(x, y + (0.75 - y) * (1 - a * a) + (a >= 1 ? 0 : 0), z); });
    liquidM.color.set(k > 0.3 ? '#FFE04A' : '#FFD21F'); glassM.color.set(k > 0.5 ? '#CFEFFF' : '#E6F6FF'); glassM.opacity = k > 0.5 ? 0.3 : 0.22;
  };
  g.spot = (dx = 0, dz = -0.62) => { g.updateMatrixWorld(true); return g.localToWorld(new THREE.Vector3(dx, 0, dz)); };
  return g;
}

/** a rolling tumbleweed. .place(x, z) sets it on the ground, spun by how far it has rolled */
export function tumbleweed(r = 0.3) {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#A8834E', wireframe: true, roughness: 1 });
  const a = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), m), b = new THREE.Mesh(new THREE.IcosahedronGeometry(r * 0.7, 1), m); b.rotation.set(0.6, 0.3, 0.9); g.add(a, b);
  const sh = new THREE.Mesh(new THREE.CircleGeometry(r * 0.9, 16), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.18, depthWrite: false })); sh.rotation.x = -Math.PI / 2;
  const root = new THREE.Group(); root.add(g, sh);
  root.place = (x, z) => { g.position.set(0, r + Math.abs(Math.sin(x * 2.2)) * 0.18, 0); g.rotation.z = -x / r; sh.position.y = 0.01; root.position.set(x, 0, z); };
  return root;
}

/** a wooden bookcase full of coloured books, front facing +z */
export function bookshelf(w = 2.2, h = 2.3) {
  const g = new THREE.Group(), wood = mat({ map: T.planks('#6B3E26', [1, 1]) }), d = 0.36;
  box(w, h, 0.05, wood, 0, h / 2, -d / 2, g); [-1, 1].forEach((s) => box(0.06, h, d, wood, s * w / 2, h / 2, 0, g));
  const rows = 4, rh = (h - 0.1) / rows;
  for (let r = 0; r <= rows; r++) box(w, 0.05, d, wood, 0, 0.05 + r * rh, 0, g);
  const cols = ['#D8343F', '#3C6FB6', '#F2C230', '#2F8F5B', '#E8734A', '#8A6FC0', '#F4EFE4', '#7A3E24'];
  const n = 140, im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat({ roughness: 0.7 }), n), m4 = new THREE.Matrix4(); let k = 0;
  for (let r = 0; r < rows && k < n; r++) { let x = -w / 2 + 0.08; while (x < w / 2 - 0.12 && k < n) { const bw = 0.05 + rnd(k * 3.1) * 0.05, bh = rh * (0.6 + rnd(k * 1.7) * 0.3); m4.compose(new THREE.Vector3(x + bw / 2, 0.075 + r * rh + bh / 2, 0.02), new THREE.Quaternion(), new THREE.Vector3(bw, bh, d * 0.8)); im.setMatrixAt(k, m4); im.setColorAt(k, new THREE.Color(cols[Math.floor(rnd(k * 7.3) * cols.length)])); x += bw + 0.008; k++; } }
  im.count = k; im.castShadow = im.receiveShadow = true; g.add(im);
  return g;
}

/** a pile of identical "4 Ps" textbooks on a desk. .show(n) shows the first n (each pops in with .pop(i, k)) */
export function bookStack(n = 9) {
  const g = new THREE.Group();
  const cov = canvasTex('book4ps', 256, 192, (c, w, h) => { c.fillStyle = '#8A2E2E'; c.fillRect(0, 0, w, h); c.fillStyle = '#E2B33C'; c.font = '900 64px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('4 Ps', w / 2, h / 2); c.fillRect(40, h / 2 + 44, w - 80, 8); });
  const side = mat({ color: '#F4EFE4' }), red = mat({ color: '#8A2E2E' });
  const books = [];
  for (let i = 0; i < n; i++) { const b = new THREE.Group(); const m = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.07, 0.27), [side, red, mat({ map: cov }), red, side, red]); m.castShadow = m.receiveShadow = true; b.add(m); b.position.set((rnd(i) - 0.5) * 0.05, 0.035 + i * 0.072, (rnd(i * 2) - 0.5) * 0.04); b.rotation.y = (rnd(i * 5) - 0.5) * 0.5; g.add(b); books.push(b); }
  g.books = books;
  g.show = (k) => books.forEach((b, i) => { const a = Math.min(1, Math.max(0, k - i)); b.visible = a > 0; const s = a >= 1 ? 1 : 0.3 + 0.7 * (1 + 2.70158 * Math.pow(a - 1, 3) + 1.70158 * Math.pow(a - 1, 2)); b.scale.setScalar(Math.max(0.001, s)); });
  return g;
}
