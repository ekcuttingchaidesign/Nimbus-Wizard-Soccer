// The test itself, without any drawing. The page and check.mjs both run this same file.
// x = direction of travel, y = up, z = across the lanes. Units are metres and seconds.

export const STEP = 1 / 60;
export const SKATER = { height: 1.8, width: 0.7 };
export const COURSE = {
  start: 0,
  bump: 2, // front edge of the raised strip
  bumpLength: 0.3,
  ramp: 3.6,
  rampLength: 2.2,
  rampHeight: 0.8,
  gate: 8,
  gateGap: 1.1,
  post: 0.2,
  finish: 10,
  end: 11.5,
  lanes: [-2.6, 0, 2.6],
  laneWidth: 2.3,
};
const C = COURSE;
export const NAMES = ["Box", "Ball", "Capsule"];

const SPEED = 4; // the speed the push aims for
const PUSH = 6; // how hard it pushes, in metres per second, per second

export function createTest(R, { bump = 0.03, upright = true, start = C.start } = {}) {
  const world = new R.World({ x: 0, y: -9.81, z: 0 });
  world.timestep = STEP;
  // Held upright, the wheels roll freely, so there is no friction. Loose, a body drags on the ground.
  const friction = upright ? 0 : 0.6;
  const fixed = (desc, x, y, z) => world.createCollider(desc.setTranslation(x, y, z).setFriction(friction));

  fixed(R.ColliderDesc.cuboid(30, 0.5, 30), 0, -0.5, 0);
  const half = SKATER.height / 2;
  const r = SKATER.width / 2;
  const descs = [
    R.ColliderDesc.cuboid(r, half, r),
    R.ColliderDesc.ball(half),
    R.ColliderDesc.capsule(half - r, r),
  ];

  const shapes = C.lanes.map((z, i) => {
    const w = C.laneWidth / 2;
    const obstacles = [];
    if (bump > 0) {
      const strip = R.ColliderDesc.cuboid(C.bumpLength / 2, bump / 2, w);
      obstacles.push({ name: "bump", collider: fixed(strip, C.bump + C.bumpLength / 2, bump / 2, z) });
    }
    // Ramp and platform are one solid piece, so there is no seam to catch on.
    const [a, b, c, h] = [C.ramp, C.ramp + C.rampLength, C.end, C.rampHeight];
    const points = [-w, w].flatMap((s) => [a, 0, s, b, h, s, c, h, s, c, 0, s]);
    obstacles.push({ name: "ramp", collider: fixed(R.ColliderDesc.convexHull(new Float32Array(points)), 0, 0, z) });
    for (const s of [-1, 1]) {
      const post = R.ColliderDesc.cuboid(C.post / 2, 0.9, C.post / 2);
      const at = z + s * (C.gateGap / 2 + C.post / 2);
      obstacles.push({ name: "gate", collider: fixed(post, C.gate, h + 0.9, at) });
    }

    const desc = R.RigidBodyDesc.dynamic().setTranslation(start, half, z).setCanSleep(false);
    if (upright) desc.lockRotations();
    const body = world.createRigidBody(desc);
    const collider = world.createCollider(descs[i].setFriction(friction), body);
    return { name: NAMES[i], body, collider, obstacles, hit: null, status: "ready", past: [], done: false };
  });

  let time = 0;
  const test = { world, shapes, step, get time() { return time; } };
  return test;

  function step() {
    for (const s of shapes) {
      if (s.done) continue;
      const v = s.body.linvel();
      if (v.x < SPEED) s.body.setLinvel({ x: Math.min(SPEED, v.x + PUSH * STEP), y: v.y, z: v.z }, true);
    }
    world.step();
    time += STEP;
    for (const s of shapes) {
      readHit(s);
      readStatus(s);
    }
  }

  // Keep the hit that pushed back hardest against the direction of travel, for the arrow on screen.
  function readHit(s) {
    for (const o of s.obstacles) {
      world.contactPair(s.collider, o.collider, (m, flipped) => {
        if (!m.numSolverContacts()) return;
        const n = m.normal();
        const sign = flipped ? 1 : -1; // the normal points away from the first shape; we want the push on the skater
        const push = { x: n.x * sign, y: n.y * sign, z: n.z * sign };
        if (s.hit && push.x > s.hit.push.x - 0.01) return;
        const p = m.solverContactPoint(0);
        s.hit = { on: o.name, push, at: { x: p.x, y: p.y, z: p.z } };
      });
    }
  }

  function readStatus(s) {
    if (s.done) return;
    const { x } = s.body.translation();
    s.past.push(x);
    if (s.past.length > 60) s.past.shift();
    const q = s.body.rotation();
    const lean = 1 - 2 * (q.x * q.x + q.z * q.z); // 1 = standing, 0 = lying down
    if (x >= C.finish) finish(s, "Made it");
    else if (s.name !== "Ball" && lean < 0.3) finish(s, "Fell over");
    else if (s.past.length === 60 && x - s.past[0] < 0.02) finish(s, `Stuck at ${s.hit?.on ?? "start"}`);
    else s.status = "Rolling";
  }

  function finish(s, status) {
    s.status = status;
    s.done = true;
    s.time = time;
    if (status === "Made it") s.body.setLinearDamping(4);
  }
}

// Run to the end without drawing, and return how each shape did.
export function runOnce(R, options) {
  const test = createTest(R, options);
  for (let i = 0; i < 12 / STEP && !test.shapes.every((s) => s.done); i++) test.step();
  const results = test.shapes.map((s) => ({ shape: s.name, result: s.status, seconds: s.time, hit: s.hit }));
  test.world.free();
  return results;
}
// One run can be luck, so the 100-run count starts each run up to half a metre further back.
export const startFor = (share) => C.start - share / 2;
