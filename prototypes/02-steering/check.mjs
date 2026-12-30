// Rides the park without a screen, looking for places where the skater gets stuck: node check.mjs
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import R from "./lib/rapier.js";
import { createRide, heightAt, edge, FEELS, PARK, STEP } from "./physics.js";
await R.init();

// The physics ground and the drawn ground must be the same.
let worst = 0;
function checkGround() {
  const probe = createRide(R);
  probe.world.step();
  for (let i = 0; i < 400; i++) {
    const x = (((i * 7.31) % 46) - 23), z = (((i * 3.77) % 32) - 16);
    const y = 9 - probe.groundUnder(x, 9, z).timeOfImpact;
    if (edge(x, z) < 0 && y - heightAt(x, z) < 0.05) worst = Math.max(worst, Math.abs(y - heightAt(x, z))); // higher means a box
  }
  console.log("largest gap between physics ground and drawn ground:", worst.toFixed(3), "m");
}

// A thumb that never sits still: a repeatable mix of slow waves, different for every run.
const thumb = (seed) => (t) => Math.max(-1, Math.min(1, 1.3 * Math.sin(t * (0.5 + (seed % 7) * 0.13) + seed) * Math.sin(t * 0.23 + seed * 1.7) + 0.4 * Math.sin(t * 2.1 + seed * 0.3)));
const thumbs = { wandering: thumb, "hands off": () => () => 0, "hard left": () => () => -1 };
function ride(feel, steer, seed, seconds) {
  const s = createRide(R, { x: PARK.start.x + (seed % 5) * 0.3, z: PARK.start.z + (seed % 3) * 0.3, heading: (seed / 100) * Math.PI * 2 });
  const r = { stuck: 0, lost: 0, air: 0, bank: 0, speed: 0, kicks: 0, rails: 0, longestAir: 0 };
  let still = 0, kick = 0;
  const steps = seconds / STEP;
  for (let i = 0; i < steps; i++) {
    const [x, z] = [s.x, s.z];
    s.step(steer(i * STEP), feel);
    const moved = Math.hypot(s.x - x, s.z - z) / STEP;
    still = moved < 0.5 ? still + STEP : 0;
    if (still > 1.5) { r.stuck++; still = 0; r.at ??= [s.x.toFixed(1), s.z.toFixed(1)]; }
    if (!(s.y > heightAt(s.x, s.z) - 0.3) || edge(s.x, s.z) > 0.2) r.lost++;
    r.air += !s.onGround / steps;
    r.longestAir = Math.max(r.longestAir, s.air);
    r.bank += (edge(s.x, s.z) > -PARK.bank) / steps;
    r.speed += moved / steps;
    r.kicks += !kick && s.kick ? 1 : 0;
    kick = s.kick;
  }
  r.rails = s.rails;
  r.end = [s.x, s.y, s.z];
  s.world.free();
  return r;
}
// One feel per thread, so 900 rides of 30 seconds take well under a minute.
if (!isMainThread) {
  const rows = Object.entries(thumbs).map(([hand, steer]) => {
    const runs = Array.from({ length: 100 }, (_, i) => ride(FEELS[workerData], steer(i), i, 30));
    const sum = (k) => runs.reduce((a, r) => a + r[k], 0);
    return [`${workerData}, ${hand}`, {
      "runs stuck": runs.filter((r) => r.stuck).length, "runs outside": runs.filter((r) => r.lost).length,
      "avg speed": +(sum("speed") / 100).toFixed(1), "air %": Math.round(sum("air")), "bank %": Math.round(sum("bank")),
      "kickturns/min": +(sum("kicks") / 50).toFixed(1), "rail hits/min": +(sum("rails") / 50).toFixed(1),
      "longest air": +Math.max(...runs.map((r) => r.longestAir)).toFixed(2), where: runs.find((r) => r.at)?.at.join(",") ?? "",
    }];
  });
  parentPort.postMessage(rows);
} else {
  checkGround();
  const rows = await Promise.all(Object.keys(FEELS).map((name) => new Promise((done, fail) =>
    new Worker(new URL(import.meta.url), { workerData: name }).on("message", done).on("error", fail))));
  const table = Object.fromEntries(rows.flat());
  console.table(table);
  // How each feel answers a thumb that goes from the middle to full right, on flat ground.
  console.table(Object.fromEntries(Object.entries(FEELS).map(([name, feel]) => {
    const s = createRide(R, { x: -9, z: -9, heading: 0 });
    for (let i = 0; i < 90; i++) s.step(0, feel);
    let t = 0, at = {};
    while (t < 5 && !at[90]) {
      const [x, z] = [s.x, s.z];
      s.step(1, feel);
      t += STEP;
      const path = (Math.atan2(s.z - z, s.x - x) * 180) / Math.PI; // where it really goes, not where the board points
      for (const a of [10, 90]) if (path >= a) at[a] ??= t.toFixed(2);
    }
    s.world.free();
    return [name, { "seconds until the path bends 10°": at[10], "seconds for a quarter turn": at[90] }];
  })));
  const bad = Object.values(table).some((r) => r["runs stuck"] || r["runs outside"]);
  const [one, two] = [1, 2].map(() => JSON.stringify(ride(FEELS.Smooth, thumb(3), 3, 30)));
  console.log("same result twice:", one === two);
  if (bad || worst > 0.05 || one !== two) { console.log("FAILED"); process.exit(1); }
  console.log("passed");
}
