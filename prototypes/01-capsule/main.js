// Draws the test from physics.js and connects the buttons.
import * as T from "./lib/three.js";
import R from "./lib/rapier.js";
import { createTest, runOnce, startFor, COURSE as C, SKATER, NAMES, STEP } from "./physics.js";

const $ = (id) => document.getElementById(id);
const view = $("view");
const options = { bump: 0.03, upright: true };
const followed = new T.Vector3();
let test, counting = 0, running = false, slow = false, focus = -1, last = 0, owed = 0;

// ---------- the world you see ----------
const renderer = new T.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
view.append(renderer.domElement);
const scene = new T.Scene();
scene.background = new T.Color("#dedbd5");
const camera = new T.PerspectiveCamera(32, 1, 0.1, 200);
const controls = new T.OrbitControls(camera, renderer.domElement);
controls.maxPolarAngle = 1.5;
controls.minDistance = 2;
controls.maxDistance = 60;

scene.add(new T.HemisphereLight("#ffffff", "#b9b2a6", 2.1));
const sun = new T.DirectionalLight("#ffffff", 1.9);
sun.position.set(1, 12, 7);
sun.target.position.set(5, 0, 0);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 });
scene.add(sun, sun.target);

const paint = (color, more) => new T.MeshStandardMaterial({ color, roughness: 0.9, ...more });
const grey = { lane: paint("#cbc7bf"), ramp: paint("#b7b2a8"), post: paint("#8d877d"), bump: paint("#38332d"), skater: paint("#77716a") };
const blue = new T.MeshBasicMaterial({ color: "#1f3dff" });
const glass = new T.MeshBasicMaterial({ color: "#1f3dff", transparent: true, opacity: 0.1, depthWrite: false });
const orange = new T.MeshBasicMaterial({ color: "#ff4a12", depthTest: false, transparent: true });

function mesh(geometry, material, x = 0, y = 0, z = 0, parent = scene) {
  const m = new T.Mesh(geometry, material);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = material.isMeshStandardMaterial;
  parent.add(m);
  return m;
}
// A rod between two points: used for limbs and for the blue outlines.
function rod(a, b, r, material, parent) {
  const [p, q] = [new T.Vector3(...a), new T.Vector3(...b)];
  const m = mesh(new T.CapsuleGeometry(r, p.distanceTo(q), 4, 12), material, 0, 0, 0, parent);
  m.position.copy(p).add(q).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), q.sub(p).normalize());
  return m;
}

const bumps = [], lanes = [];
for (const z of C.lanes) {
  const w = C.laneWidth, lane = new T.Group();
  scene.add(lane);
  lanes.push(lane);
  mesh(new T.BoxGeometry(C.ramp + 1.3, 0.02, w), grey.lane, (C.ramp - 1.3) / 2, -0.01, z, lane);
  const side = new T.Shape([[C.ramp, 0], [C.ramp + C.rampLength, C.rampHeight], [C.end, C.rampHeight], [C.end, 0]].map((p) => new T.Vector2(...p)));
  mesh(new T.ExtrudeGeometry(side, { depth: w, bevelEnabled: false }), grey.ramp, 0, 0, z - w / 2, lane);
  for (const s of [-1, 1]) mesh(new T.BoxGeometry(C.post, 1.8, C.post), grey.post, C.gate, C.rampHeight + 0.9, z + (s * (C.gateGap + C.post)) / 2, lane);
  bumps.push(mesh(new T.BoxGeometry(C.bumpLength, 1, w), grey.bump, C.bump + C.bumpLength / 2, 0, z, lane));
}

// ---------- the three stand-ins ----------
const half = SKATER.height / 2, r = SKATER.width / 2, line = 0.016;
const ring = (radius, arc, parent, turn, y = 0) => {
  const m = mesh(new T.TorusGeometry(radius, line, 6, 48, arc), blue, 0, y, 0, parent);
  m.rotation.set(...turn);
};
const outlines = [
  (g) => {
    mesh(new T.BoxGeometry(r * 2, half * 2, r * 2), glass, 0, 0, 0, g);
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      rod([a * r, -half, b * r], [a * r, half, b * r], line, blue, g);
      rod([-r, a * half, b * r], [r, a * half, b * r], line, blue, g);
      rod([a * r, b * half, -r], [a * r, b * half, r], line, blue, g);
    }
  },
  (g) => {
    mesh(new T.SphereGeometry(half, 40, 24), glass, 0, 0, 0, g);
    for (const turn of [[0, 0, 0], [0, Math.PI / 2, 0], [Math.PI / 2, 0, 0]]) ring(half, Math.PI * 2, g, turn);
  },
  (g) => {
    const y = half - r;
    mesh(new T.CapsuleGeometry(r, y * 2, 12, 32), glass, 0, 0, 0, g);
    for (const s of [-1, 1]) {
      ring(r, Math.PI * 2, g, [Math.PI / 2, 0, 0], s * y);
      for (const turn of [0, Math.PI / 2]) ring(r, Math.PI, g, [0, turn, s < 0 ? Math.PI : 0], s * y);
      rod([s * r, -y, 0], [s * r, y, 0], line, blue, g);
      rod([0, -y, s * r], [0, y, s * r], line, blue, g);
    }
  },
];
function drawSkater(parent) {
  const g = new T.Group();
  g.position.y = -half;
  parent.add(g);
  mesh(new T.BoxGeometry(0.8, 0.03, 0.21), grey.skater, 0, 0.1, 0, g);
  for (const x of [-0.25, 0.25]) for (const z of [-0.08, 0.08]) {
    mesh(new T.CylinderGeometry(0.04, 0.04, 0.04, 16), grey.skater, x, 0.04, z, g).rotation.x = Math.PI / 2;
  }
  for (const s of [-1, 1]) {
    rod([s * 0.22, 0.17, -0.02], [s * 0.2, 0.52, 0.1], 0.06, grey.skater, g);
    rod([s * 0.2, 0.52, 0.1], [s * 0.08, 0.88, -0.03], 0.075, grey.skater, g);
    rod([s * 0.17, 1.36, 0], [s * 0.28, 1.12, 0.07], 0.045, grey.skater, g);
    rod([s * 0.28, 1.12, 0.07], [s * 0.3, 0.9, 0.15], 0.04, grey.skater, g);
  }
  rod([0, 0.95, -0.02], [0, 1.32, 0], 0.14, grey.skater, g);
  mesh(new T.SphereGeometry(0.125, 24, 16), grey.skater, 0, 1.645, 0.02, g);
  return g;
}
function drawArrow() {
  const g = new T.Group();
  mesh(new T.CylinderGeometry(0.045, 0.045, 0.7, 12), orange, 0, 0.35, 0, g);
  mesh(new T.ConeGeometry(0.14, 0.32, 20), orange, 0, 0.84, 0, g);
  g.children.forEach((m) => (m.renderOrder = 9));
  scene.add(g);
  return g;
}
const actors = NAMES.map((name, i) => {
  const group = new T.Group();
  scene.add(group);
  outlines[i](group);
  const tag = document.createElement("span");
  tag.className = "tag";
  tag.textContent = name;
  view.append(tag);
  const card = document.createElement("button");
  card.innerHTML = "<b></b><span></span>";
  card.firstChild.textContent = name;
  card.setAttribute("aria-pressed", "false");
  card.onclick = () => lookAt(focus === i ? -1 : i);
  $("results").append(card);
  return { group, skater: drawSkater(group), arrow: drawArrow(), tag, card, from: null, to: null };
});

// ---------- running it ----------
function reset() {
  test?.world.free();
  test = createTest(R, { ...options, start: startFor(Math.random()) }); // never quite the same start
  counting++; // stops a count that is still going
  running = false;
  owed = 0;
  for (const b of bumps) {
    b.visible = options.bump > 0;
    b.scale.y = options.bump || 1;
    b.position.y = options.bump / 2;
  }
  remember();
  remember();
  lookAt(focus);
  $("push").textContent = "Push all three";
  report();
}
function remember() {
  actors.forEach((a, i) => {
    const { body } = test.shapes[i];
    a.from = a.to;
    a.to = { p: new T.Vector3().copy(body.translation()), q: new T.Quaternion().copy(body.rotation()) };
  });
}
function report() {
  actors.forEach((a, i) => {
    const s = test.shapes[i];
    const text = s.status === "ready" ? "Ready" : s.status;
    const label = a.card.lastChild;
    if (label.textContent !== text) label.textContent = text;
    a.card.dataset.end = !s.done ? "" : s.status === "Made it" ? "good" : "bad";
  });
}
function lookAt(i) {
  focus = i;
  actors.forEach((a, n) => {
    const shown = i < 0 || n === i;
    a.group.visible = lanes[n].visible = shown;
    a.tag.hidden = !shown;
    a.card.setAttribute("aria-pressed", String(n === i));
  });
  if (i < 0) return fit();
  const p = actors[i].to.p;
  controls.target.set(p.x + 0.25, p.y - 0.1, p.z);
  camera.position.set(p.x + 0.7, p.y + 0.7, p.z + 5.6);
  followed.copy(p);
  controls.update();
}
// Move back until the whole course fits the space between the title and the buttons.
function fit() {
  const tall = view.clientWidth < view.clientHeight * 1.25;
  const way = (tall ? new T.Vector3(-0.8, 0.72, 0.3) : view.clientWidth > 700 ? new T.Vector3(-0.18, 0.42, 1) : new T.Vector3(-0.5, 1, 0.6)).normalize();
  const middle = new T.Vector3((C.end - 1) / 2, 0.7, 0);
  const corners = [-1.2, C.end].flatMap((x) => [0, 2.9].flatMap((y) => [-3.8, 3.8].map((z) => new T.Vector3(x, y, z))));
  controls.target.copy(middle);
  for (let d = 6; d < 60; d += 0.4) {
    camera.position.copy(middle).addScaledVector(way, d);
    camera.lookAt(middle);
    camera.updateMatrixWorld();
    if (corners.every((c) => { const p = c.clone().project(camera); return Math.abs(p.x) < 0.98 && Math.abs(p.y) < 0.96; })) break;
  }
  controls.update();
}
function resize() {
  const [w, h] = [view.clientWidth, view.clientHeight];
  if (!w || !h) return;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  lookAt(focus);
}
const up = new T.Vector3(0, 1, 0), spot = new T.Vector3();
function draw(now) {
  requestAnimationFrame(draw);
  const passed = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (running) {
    owed += passed * (slow ? 0.25 : 1);
    while (owed >= STEP) {
      test.step();
      remember();
      owed -= STEP;
    }
    report();
  }
  const between = running ? owed / STEP : 1;
  actors.forEach((a, i) => {
    a.group.position.lerpVectors(a.from.p, a.to.p, between);
    a.group.quaternion.slerpQuaternions(a.from.q, a.to.q, between);
    const { hit } = test.shapes[i];
    a.arrow.visible = !!hit && a.group.visible;
    if (hit) {
      a.arrow.position.copy(hit.at);
      a.arrow.quaternion.setFromUnitVectors(up, spot.copy(hit.push).normalize());
    }
  });
  if (focus >= 0) { // ride along with the chosen one
    const p = actors[focus].group.position;
    spot.copy(p).sub(followed);
    camera.position.add(spot);
    controls.target.add(spot);
    followed.copy(p);
  }
  controls.update();
  camera.updateMatrixWorld();
  for (const a of actors) {
    spot.copy(a.group.position).setY(a.group.position.y + half + 0.12).project(camera);
    const x = ((spot.x + 1) / 2) * view.clientWidth, y = ((1 - spot.y) / 2) * view.clientHeight;
    a.tag.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
  }
  renderer.render(scene, camera);
}

// ---------- buttons ----------
$("push").onclick = () => {
  reset();
  running = true;
  $("push").textContent = "Again";
};
$("many").onclick = async () => {
  reset();
  const mine = counting, made = NAMES.map(() => 0), runs = 100;
  for (let n = 1; n <= runs; n++) {
    runOnce(R, { ...options, start: startFor((n - 1) / runs) }).forEach((s, i) => (made[i] += s.result === "Made it"));
    if (n % 5) continue;
    actors.forEach((a, i) => {
      a.card.lastChild.textContent = `${Math.round((made[i] / n) * 100)}% made it`;
      a.card.dataset.end = n < runs ? "" : made[i] === runs ? "good" : "bad";
    });
    await new Promise(requestAnimationFrame);
    if (mine !== counting) return;
  }
};
const press = (button, on) => button.setAttribute("aria-pressed", String(on));
const bumpButtons = [...$("bumps").querySelectorAll("button")];
bumpButtons.forEach((b) => {
  press(b, +b.dataset.bump === options.bump);
  b.onclick = () => {
    options.bump = +b.dataset.bump;
    bumpButtons.forEach((o) => press(o, o === b));
    reset();
  };
});
$("upright").onclick = () => { press($("upright"), (options.upright = !options.upright)); reset(); };
$("slow").onclick = () => press($("slow"), (slow = !slow));
$("skater").onclick = () => {
  const on = !actors[0].skater.visible;
  actors.forEach((a) => (a.skater.visible = on));
  press($("skater"), on);
};

try {
  await R.init();
  reset();
  new ResizeObserver(resize).observe(view);
  resize();
  $("push").disabled = $("many").disabled = false;
  requestAnimationFrame(draw);
} catch (error) {
  $("push").textContent = "The physics could not start here";
  throw error;
}
