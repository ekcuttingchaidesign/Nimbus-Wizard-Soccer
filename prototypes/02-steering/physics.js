// The park and how the skater moves, without any drawing. The page and check.mjs both run this same file.
// x and z lie flat, y is up. Units are metres, seconds and radians.

export const STEP = 1 / 60;
export const SKATER = { height: 1.8, width: 0.7 };
const HALF = SKATER.height / 2, RADIUS = SKATER.width / 2;

// Ready-made feels. The sliders on the page change these same numbers.
export const FEELS = {
  Tight: { speed: 6.5, turn: 150, weight: 0.1, lean: 0.5, distance: 5, delay: 0.12 },
  Smooth: { speed: 7, turn: 120, weight: 0.4, lean: 0.8, distance: 6, delay: 0.3 },
  Heavy: { speed: 7.5, turn: 95, weight: 0.85, lean: 1.1, distance: 7, delay: 0.5 },
};

// ---------- the park ----------
// A rectangle with round corners. The ground curves up along the whole edge, so there is no corner to get stuck in.
export const PARK = { x: 27, z: 20, corner: 13, bank: 4.6, bankRadius: 5, start: { x: -6, z: -8, heading: 0 } };
// Low solid shapes with a flat top and four sloping sides: [centre x, centre z, base length, base width, top length, top width, height]
export const BOXES = [
  [0, 1, 7, 4.6, 2.6, 2.2, 0.75],
  [-3, 10.5, 8.4, 2.8, 5.6, 1, 0.4],
];
const HUMPS = [[9, 7.5, 3, 0.65], [15, 7.5, 3, 0.65], [-13.5, 1, 6, -1.2]]; // x, z, radius, height; the last one is a dip

// Distance to the edge of the park: below zero is inside.
export function edge(x, z) {
  const a = Math.abs(x) - (PARK.x - PARK.corner), b = Math.abs(z) - (PARK.z - PARK.corner);
  return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - PARK.corner;
}
const smooth = (t) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };
export function heightAt(x, z) {
  const up = Math.min(PARK.bank, Math.max(0, edge(x, z) + PARK.bank)), R = PARK.bankRadius;
  let y = R - Math.sqrt(R * R - up * up);
  for (const [hx, hz, r, h] of HUMPS) {
    const d = Math.hypot(x - hx, z - hz);
    if (d < r) y += (h / 2) * (1 + Math.cos((Math.PI * d) / r));
  }
  // three rollers: low waves you ride across
  const inside = smooth((x - 4.6) / 0.8) * smooth((15.4 - x) / 0.8) * smooth((z + 12) / 1.4) * smooth((-4 - z) / 1.4);
  return y + inside * 0.17 * (1 - Math.cos((2 * Math.PI * (x - 5)) / 3.4));
}
export function slopeAt(x, z) { // the direction straight out of the ground
  const e = 0.05, n = { x: heightAt(x - e, z) - heightAt(x + e, z), y: 2 * e, z: heightAt(x, z - e) - heightAt(x, z + e) };
  const l = Math.hypot(n.x, n.y, n.z);
  return { x: n.x / l, y: n.y / l, z: n.z / l };
}
export const GRID = { x: 141, z: 106, sizeX: 56.4, sizeZ: 42.4 }; // 40 cm squares
export function boxPoints([x, z, l, w, tl, tw, h]) {
  const ring = (a, b, y) => [[-a, -b], [a, -b], [a, b], [-a, b]].map(([p, q]) => [x + p / 2, y, z + q / 2]);
  return [...ring(l, w, 0), ...ring(tl, tw, h)];
}

// ---------- the skater ----------
export function createRide(R, start = PARK.start) {
  const world = new R.World({ x: 0, y: -9.81, z: 0 });
  world.timestep = STEP;
  const heights = new Float32Array((GRID.x + 1) * (GRID.z + 1));
  for (let i = 0; i <= GRID.x; i++) for (let j = 0; j <= GRID.z; j++)
    heights[i * (GRID.z + 1) + j] = heightAt((i / GRID.x - 0.5) * GRID.sizeX, (j / GRID.z - 0.5) * GRID.sizeZ);
  world.createCollider(R.ColliderDesc.heightfield(GRID.z, GRID.x, heights, { x: GRID.sizeX, y: 1, z: GRID.sizeZ }, R.HeightFieldFlags.FIX_INTERNAL_EDGES).setFriction(0));
  for (const b of BOXES) world.createCollider(R.ColliderDesc.convexHull(new Float32Array(boxPoints(b).flat())).setFriction(0));

  const y = heightAt(start.x, start.z) + HALF + 0.02;
  const body = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(start.x, y, start.z).lockRotations().setCanSleep(false));
  world.createCollider(R.ColliderDesc.capsule(HALF - RADIUS, RADIUS).setFriction(0), body);
  const down = new R.Ray({ x: 0, y: 0, z: 0 }, { x: 0, y: -1, z: 0 });

  const ride = {
    world, step, groundUnder,
    x: start.x, y: y - HALF, z: start.z, // where the wheels are
    heading: start.heading, // where the board points; bigger is further to the right
    turning: 0, // how fast it turns now
    speed: 0, slide: 0, // along the board, and sideways
    normal: { x: 0, y: 1, z: 0 }, onGround: true, landed: 0, air: 0,
    kick: 0, // a kickturn at the top of a bank: -1 or 1 while it lasts
    rails: 0,
  };
  let kickTime = 0;
  return ride;

  // steer: -1 is full left, 1 is full right
  function step(steer, feel) {
    const before = body.translation(), v = body.linvel();
    const was = ride.onGround;
    readGround(before);
    ride.landed = !was && ride.onGround ? Math.max(0, -dot(v, ride.normal)) : 0;
    ride.air = ride.onGround ? 0 : ride.air + STEP;

    // Weight does two things: the turn starts later, and the wheels let go sideways for longer.
    const late = 0.02 + feel.weight * 0.28, slip = 0.02 + feel.weight * feel.weight * 0.5;
    const wanted = steer * feel.turn * (Math.PI / 180) * (ride.onGround ? 1 : 0.6);
    ride.turning += (wanted - ride.turning) * ease(late);
    ride.heading += (ride.kick ? ride.kick * 7 : ride.turning) * STEP;

    const n = ride.normal, flat = { x: Math.cos(ride.heading), y: 0, z: Math.sin(ride.heading) };
    if (ride.onGround) {
      const k = dot(flat, n), l = Math.hypot(flat.x - n.x * k, n.y * k, flat.z - n.z * k);
      const along = { x: (flat.x - n.x * k) / l, y: (-n.y * k) / l, z: (flat.z - n.z * k) / l };
      const side = { x: along.y * n.z - along.z * n.y, y: along.z * n.x - along.x * n.z, z: along.x * n.y - along.y * n.x };
      let f = dot(v, along), s = dot(v, side), out = dot(v, n);
      // Rolling into a slope keeps the speed. Landing from the air does not turn the fall into speed.
      if (was && out < -0.3) { const keep = Math.hypot(f, s, out) / (Math.hypot(f, s) || 1); f *= keep; s *= keep; }
      const less = s * (1 - ease(ride.kick ? 0.6 : slip));
      if (f > 1) f = Math.sqrt(f * f + 0.8 * (s * s - less * less)); // most of the sideways speed goes forward again
      s = less;
      if (Math.hypot(f, s) < feel.speed && n.y > 0.93) f = Math.min(feel.speed, f + 4 * STEP); // the skater keeps pushing on flat ground
      else if (f > feel.speed) f -= (f - feel.speed) * 0.5 * STEP;
      kickturn(f, along, steer);
      ride.speed = f;
      ride.slide = s;
      set(v, along.x * f + side.x * s + n.x * out, along.y * f + side.y * s + n.y * out, along.z * f + side.z * s + n.z * out);
    } else ride.kick = 0;
    rail(before, v);
    body.setLinvel(v, true);
    world.step();
    const p = body.translation();
    ride.x = p.x; ride.y = p.y - HALF; ride.z = p.z;
  }

  function groundUnder(x, y, z) {
    down.origin = { x, y, z };
    const hit = world.castRayAndGetNormal(down, 30, true, undefined, undefined, undefined, body);
    if (hit) return hit;
    // A ray that falls exactly on the seam between two ground squares can miss both, so look again 1 mm further.
    down.origin = { x: x + 0.001, y, z: z + 0.001 };
    return world.castRayAndGetNormal(down, 30, true, undefined, undefined, undefined, body);
  }
  function readGround(p) {
    const hit = groundUnder(p.x, p.y, p.z);
    // On a slope the round end of the capsule touches beside its lowest point, so the ground straight below is further away.
    const gap = hit && hit.normal.y > 0.2 ? hit.timeOfImpact - (HALF - RADIUS) - RADIUS / hit.normal.y : 9;
    ride.onGround = gap < 0.1;
    if (ride.onGround) ride.normal = { ...hit.normal };
  }
  // Out of speed on the way up, or rolling backwards: swing the board round and ride on.
  function kickturn(f, along, steer) {
    if (!ride.kick && ((along.y > 0.25 && f < 1.4) || f < -0.4)) {
      const n = ride.normal, right = -n.x * along.z + n.z * along.x; // is downhill more to the right?
      ride.kick = Math.sign(steer || ride.turning || right) || 1;
      kickTime = 0;
    }
    const downhill = Math.sqrt(1 - ride.normal.y ** 2);
    if (ride.kick && ((kickTime += STEP) > 0.7 || (downhill > 0.1 ? along.y < -0.75 * downhill : f > 0.5))) ride.kick = 0;
  }
  // The rail along the top of the bank sends the skater back in.
  function rail(p, v) {
    if (edge(p.x, p.z) < -RADIUS) return;
    const e = 0.05, ox = edge(p.x + e, p.z) - edge(p.x - e, p.z), oz = edge(p.x, p.z + e) - edge(p.x, p.z - e), l = Math.hypot(ox, oz) || 1;
    const out = (v.x * ox + v.z * oz) / l;
    if (out <= 0) return;
    v.x -= (1.5 * out * ox) / l;
    v.z -= (1.5 * out * oz) / l;
    ride.heading = Math.atan2(v.z, v.x);
    ride.rails++;
  }
}
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const set = (v, x, y, z) => { v.x = x; v.y = y; v.z = z; };
const ease = (time) => 1 - Math.exp(-STEP / time);
