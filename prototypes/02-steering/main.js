// Draws the park and the skater, reads the thumb, and connects the sliders. The movement itself is in physics.js.
import * as T from "./lib/three.js";
import R from "./lib/rapier.js";
import { createRide, edge, heightAt, slopeAt, boxPoints, BOXES, FEELS, GRID, PARK, SKATER, STEP } from "./physics.js";
import { createSkater } from "./skater.js";

const $ = (id) => document.getElementById(id);
const view = $("view");
const SLIDERS = [
  ["speed", "Speed", "how fast it rolls", 3, 11, 0.5, " m/s"],
  ["turn", "Turn", "how sharply it can turn", 50, 220, 5, "° a second"],
  ["weight", "Weight", "0 turns at once, 1 turns late and slides", 0, 1, 0.05, ""],
  ["lean", "Lean", "how far the body tips into a turn", 0, 1.6, 0.1, ""],
  ["distance", "Camera distance", "", 3, 11, 0.5, " m"],
  ["delay", "Camera delay", "how late the camera follows", 0.05, 1, 0.05, " s"],
];
// The viewer's own numbers and riding time stay in this browser, so an update of the page does not wipe them.
const KEY = "steering-toy";
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { /* the page works without it */ }
const names = Object.keys(FEELS);
const own = Object.fromEntries(names.map((n) => [n, { ...FEELS[n], ...saved.own?.[n] }]));
const ridden = Object.fromEntries(names.map((n) => [n, saved.ridden?.[n] ?? 0])); // seconds steered with each feel
let chosen = FEELS[saved.chosen] ? saved.chosen : names[0];
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ own, ridden, chosen })); } catch { /* same */ } };

// ---------- the world you see ----------
const SKY = "#dedbd5";
const renderer = new T.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
view.append(renderer.domElement);
const scene = new T.Scene();
scene.background = new T.Color(SKY);
scene.fog = new T.Fog(SKY, 26, 62);
const camera = new T.PerspectiveCamera(55, 1, 0.1, 120);
scene.add(new T.HemisphereLight("#ffffff", "#b9b2a6", 2));
const sun = new T.DirectionalLight("#ffffff", 2);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.normalBias = 0.03;
Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 });
scene.add(sun, sun.target);
const paint = (color, more) => new T.MeshStandardMaterial({ color, roughness: 0.95, ...more });

// Lines every 2 metres. Without them you cannot see how fast you go.
function squares() {
  const c = document.createElement("canvas"), g = c.getContext("2d"), n = (c.width = c.height = 512);
  g.fillStyle = "#fff"; g.fillRect(0, 0, n, n);
  g.strokeStyle = "#a49d92"; g.lineWidth = 7; g.strokeRect(0, 0, n, n);
  g.strokeStyle = "#ddd8d0"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(n / 2, 0); g.lineTo(n / 2, n); g.moveTo(0, n / 2); g.lineTo(n, n / 2); g.stroke();
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
{
  const g = new T.BufferGeometry(), at = [], out = [], uv = [], tint = [], index = [];
  const flat = new T.Color("#cfcbc3"), steep = new T.Color("#a9a398"), c = new T.Color();
  for (let i = 0; i <= GRID.x; i++) for (let j = 0; j <= GRID.z; j++) {
    let x = (i / GRID.x - 0.5) * GRID.sizeX, z = (j / GRID.z - 0.5) * GRID.sizeZ, n = slopeAt(x, z);
    const d = edge(x, z);
    if (Math.abs(d) < 0.25) { // pull these points onto the top edge of the bank, or the edge looks torn
      const ox = (edge(x + 0.01, z) - edge(x - 0.01, z)) / 0.02, oz = (edge(x, z + 0.01) - edge(x, z - 0.01)) / 0.02;
      x -= ox * d; z -= oz * d;
      n = slopeAt(x - ox * 0.1, z - oz * 0.1);
    }
    at.push(x, heightAt(x, z), z);
    out.push(n.x, n.y, n.z);
    uv.push(x / 2, z / 2);
    c.lerpColors(flat, steep, Math.min(1, (1 - n.y) * 2.2));
    tint.push(c.r, c.g, c.b);
    if (i < GRID.x && j < GRID.z) { const a = i * (GRID.z + 1) + j, b = a + GRID.z + 1; index.push(a, a + 1, b, b, a + 1, b + 1); }
  }
  g.setAttribute("position", new T.Float32BufferAttribute(at, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(out, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setAttribute("color", new T.Float32BufferAttribute(tint, 3));
  g.setIndex(index);
  const ground = new T.Mesh(g, paint("#ffffff", { map: squares(), vertexColors: true }));
  ground.receiveShadow = true;
  scene.add(ground);
  for (const b of BOXES) {
    const box = new T.Mesh(new T.ConvexGeometry(boxPoints(b).map((p) => new T.Vector3(...p))), paint("#b0aa9f", { flatShading: true }));
    box.castShadow = box.receiveShadow = true;
    scene.add(box);
  }
  // the rail along the top of the bank
  const corner = (sx, sz, from) => Array.from({ length: 13 }, (_, k) => {
    const a = from + (k / 12) * (Math.PI / 2);
    return new T.Vector3(sx * (PARK.x - PARK.corner) + Math.cos(a) * PARK.corner, 0, sz * (PARK.z - PARK.corner) + Math.sin(a) * PARK.corner);
  });
  const round = [...corner(1, 1, 0), ...corner(-1, 1, Math.PI / 2), ...corner(-1, -1, Math.PI), ...corner(1, -1, Math.PI * 1.5)];
  for (const p of round) p.y = heightAt(p.x, p.z) + 0.06;
  scene.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(round, true, "centripetal"), 400, 0.07, 8, true), paint("#5f5a52")));
}
const skater = createSkater(T, paint("#6b655e"));
scene.add(skater.root);

// ---------- the blue line: the path of the board ----------
const PATH = 420, HALF_WIDTH = 0.045;
const path = { n: 0, points: [], mesh: null, places: new Float32Array(PATH * 6), colors: new Float32Array(PATH * 8) };
{
  const g = new T.BufferGeometry(), index = [];
  for (let i = 0; i < PATH - 1; i++) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
  g.setAttribute("position", new T.BufferAttribute(path.places, 3));
  g.setAttribute("color", new T.BufferAttribute(path.colors, 4));
  g.setIndex(index);
  path.mesh = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, side: T.DoubleSide, depthWrite: false }));
  path.mesh.frustumCulled = false;
  scene.add(path.mesh);
}
const blue = new T.Color("#1f3dff");
function drawPath(foot, side, up, onGround) {
  const last = path.points.at(-1);
  if (!last || Math.hypot(foot.x - last.x, foot.z - last.z) > 0.12) {
    path.points.push({ x: foot.x + up.x * 0.03, y: foot.y + up.y * 0.03, z: foot.z + up.z * 0.03, sx: side.x * HALF_WIDTH, sy: side.y * HALF_WIDTH, sz: side.z * HALF_WIDTH, on: onGround ? 1 : 0 });
    if (path.points.length > PATH) path.points.shift();
    path.points.forEach((p, i) => {
      path.places.set([p.x - p.sx, p.y - p.sy, p.z - p.sz, p.x + p.sx, p.y + p.sy, p.z + p.sz], i * 6);
      const a = p.on * Math.min(1, i / (path.points.length * 0.6)) * 0.85;
      path.colors.set([blue.r, blue.g, blue.b, a, blue.r, blue.g, blue.b, a], i * 8);
    });
    path.mesh.geometry.setDrawRange(0, Math.max(0, path.points.length - 1) * 6);
    path.mesh.geometry.attributes.position.needsUpdate = path.mesh.geometry.attributes.color.needsUpdate = true;
  }
}

// ---------- the thumb and the keys ----------
const RANGE = 64; // how many pixels are a full turn
const keys = new Set(), thumb = { id: null, x: 0, value: 0 };
view.addEventListener("pointerdown", (e) => {
  if (thumb.id !== null) return;
  Object.assign(thumb, { id: e.pointerId, x: e.clientX, value: 0 });
  view.setPointerCapture(e.pointerId);
  $("thumb").hidden = false;
  $("thumb").style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
  showThumb();
});
view.addEventListener("pointermove", (e) => {
  if (e.pointerId !== thumb.id) return;
  // Past the end the middle comes along, so turning back always answers at once.
  if (e.clientX - thumb.x > RANGE) thumb.x = e.clientX - RANGE;
  if (thumb.x - e.clientX > RANGE) thumb.x = e.clientX + RANGE;
  thumb.value = (e.clientX - thumb.x) / RANGE;
  $("thumb").style.transform = `translate(${thumb.x}px, ${e.clientY}px)`;
  showThumb();
});
const letGo = (e) => { if (e.pointerId === thumb.id) { thumb.id = null; thumb.value = 0; $("thumb").hidden = true; } };
view.addEventListener("pointerup", letGo);
view.addEventListener("pointercancel", letGo);
const showThumb = () => ($("thumb").firstChild.style.transform = `translateX(${thumb.value * RANGE}px)`);
const KEYS = { ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1 };
addEventListener("keydown", (e) => {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (!(k in KEYS) || e.target.tagName === "INPUT") return;
  keys.add(k);
  e.preventDefault();
});
addEventListener("keyup", (e) => keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key));
addEventListener("blur", () => keys.clear());
function readSteer() {
  if (thumb.id !== null) return Math.sign(thumb.value) * Math.abs(thumb.value) ** 1.4; // small moves stay small
  let s = 0;
  for (const k of keys) s += KEYS[k];
  return Math.max(-1, Math.min(1, s));
}

// ---------- running it ----------
let ride, from, to, owed = 0, last = 0, steer = 0, idle = 99, landed = 0, yaw = 0;
const snap = () => ({ x: ride.x, y: ride.y, z: ride.z, heading: ride.heading, turning: ride.turning, speed: ride.speed });
function restart() {
  ride?.world.free();
  ride = createRide(R);
  from = to = snap();
  yaw = ride.heading;
  up.set(0, 1, 0);
  path.points.length = 0;
  placed = false;
}
const mix = (a, b, t) => a + (b - a) * t;
const ease = (dt, time) => 1 - Math.exp(-dt / time);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const up = new T.Vector3(0, 1, 0), along = new T.Vector3(), side = new T.Vector3(), foot = new T.Vector3(), aim = new T.Vector3(), eye = new T.Vector3(), basis = new T.Matrix4(), target = new T.Vector3();
let placed = false;
function draw(now) {
  requestAnimationFrame(draw);
  const dt = Math.min(0.05, (now - last) / 1000 || 0), feel = own[chosen];
  last = now;
  steer = readSteer();
  idle = steer ? 0 : idle + dt;
  if (idle < 4) ridden[chosen] += dt;
  if (steer) $("hint").classList.add("gone");
  owed += dt;
  while (owed >= STEP) {
    from = to;
    ride.step(steer, feel);
    to = snap();
    landed = Math.max(landed, ride.landed);
    owed -= STEP;
  }
  // Draw between the last two physics steps, so 60 steps a second look smooth on any screen.
  const t = owed / STEP, heading = from.heading + wrap(to.heading - from.heading) * t;
  if (ride.onGround) up.lerp(target.copy(ride.normal), ease(dt, 0.05)).normalize();
  else up.lerp(target.set(0, 1, 0), ease(dt, 0.5)).normalize();
  // On a slope the capsule touches beside its lowest point. The board goes straight below its middle, so it never jumps sideways.
  const below = (SKATER.width / 2) * (1 / Math.max(0.35, up.y) - 1);
  foot.set(mix(from.x, to.x, t), mix(from.y, to.y, t) - below, mix(from.z, to.z, t));
  along.set(Math.cos(heading), 0, Math.sin(heading)).addScaledVector(up, -along.dot(up)).normalize();
  side.crossVectors(along, up);
  skater.root.position.copy(foot);
  skater.root.quaternion.setFromRotationMatrix(basis.makeBasis(along, up, side));
  const tip = Math.atan((to.turning * to.speed) / 9.81) * feel.lean;
  skater.pose({ lean: Math.max(-0.95, Math.min(0.95, ride.onGround && !ride.kick ? tip : tip * 0.3)), steer, onGround: ride.onGround, landed, kick: ride.kick }, dt);
  landed = 0;
  drawPath(foot, side, up, ride.onGround);

  // The camera stays behind and turns after the skater.
  yaw += wrap(heading - yaw) * ease(dt, feel.delay);
  const tall = camera.aspect < 0.8;
  eye.set(foot.x - Math.cos(yaw) * feel.distance, foot.y + 0.9 + feel.distance * 0.34, foot.z - Math.sin(yaw) * feel.distance);
  eye.y = Math.max(eye.y, heightAt(eye.x, eye.z) + 0.9);
  aim.set(foot.x + Math.cos(yaw) * 1.6, foot.y + (tall ? 0.75 : 1), foot.z + Math.sin(yaw) * 1.6);
  if (!placed) { camera.position.copy(eye); target.copy(aim); look.copy(aim); placed = true; }
  camera.position.x = eye.x; camera.position.z = eye.z;
  camera.position.y += (eye.y - camera.position.y) * ease(dt, 0.12); // softer up and down, so bumps do not shake the view
  look.x = aim.x; look.z = aim.z;
  look.y += (aim.y - look.y) * ease(dt, 0.1);
  camera.lookAt(look);
  sun.position.set(foot.x - 6, foot.y + 16, foot.z - 9);
  sun.target.position.copy(foot);
  renderer.render(scene, camera);
}
const look = new T.Vector3();
function resize() {
  const [w, h] = [view.clientWidth, view.clientHeight];
  if (!w || !h) return;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.fov = w < h ? 62 : 48;
  camera.updateProjectionMatrix();
}

// ---------- buttons and sliders ----------
const press = (button, on) => button.setAttribute("aria-pressed", String(on));
const feelButtons = names.map((name) => {
  const b = document.createElement("button");
  b.textContent = name;
  b.onclick = () => { chosen = name; show(); save(); };
  $("adjust").before(b);
  return b;
});
const inputs = SLIDERS.map(([key, title, help, min, max, step, unit]) => {
  const label = document.createElement("label");
  label.innerHTML = `<span>${title} <small>${help}</small></span><output></output><input type="range" id="${key}" min="${min}" max="${max}" step="${step}">`;
  const [, out, input] = label.children;
  input.oninput = () => { own[chosen][key] = +input.value; out.textContent = input.value + unit; save(); };
  $("sliders").append(label);
  return () => { input.value = own[chosen][key]; out.textContent = own[chosen][key] + unit; };
});
function show() {
  feelButtons.forEach((b, i) => press(b, names[i] === chosen));
  inputs.forEach((fill) => fill());
}
$("adjust").onclick = () => {
  const open = $("panel").hidden;
  $("panel").hidden = !open;
  $("adjust").setAttribute("aria-expanded", String(open));
};
$("line").onclick = () => press($("line"), (path.mesh.visible = !path.mesh.visible));
$("restart").onclick = restart;
$("copy").onclick = async () => {
  const f = own[chosen], changed = SLIDERS.some(([k]) => f[k] !== FEELS[chosen][k]);
  const time = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const text = `Feel: ${chosen}${changed ? " (changed)" : ""}. ${SLIDERS.map(([k, title]) => `${title} ${f[k]}`).join(", ")}. Time steered: ${names.map((n) => `${n} ${time(ridden[n])}`).join(", ")}.`;
  let done = "Copied. Paste it in the chat. ";
  try { await navigator.clipboard.writeText(text); } catch { done = "Select this and copy it: "; }
  $("said").textContent = done + text;
};
setInterval(save, 5000);

try {
  await R.init();
  restart();
  show();
  if (innerWidth >= 800) $("adjust").click();
  new ResizeObserver(resize).observe(view);
  resize();
  $("hint").textContent = matchMedia("(pointer: coarse)").matches ? "Slide your thumb left or right to steer" : "Drag left or right to steer, or use the arrow keys";
  requestAnimationFrame(draw);
} catch (error) {
  $("hint").textContent = "The physics could not start here";
  throw error;
}
window.toy = { get ride() { return ride; }, get steer() { return steer; } }; // for the screenshot test
