// Runs the same test without a screen and prints what happened: node check.mjs
import R from "./lib/rapier.js";
import { runOnce, startFor } from "./physics.js";

await R.init();
const table = (options) => runOnce(R, options).map(({ shape, result, seconds, hit }) => ({
  shape, result,
  seconds: +(seconds ?? 0).toFixed(2),
  hardestHit: hit?.on ?? "none",
  pushAngle: hit ? Math.abs(Math.round((Math.atan2(hit.push.y, -hit.push.x) * 180) / Math.PI)) : "", // 0 = straight back, 90 = straight up
}));
for (const upright of [true, false])
  for (const bump of [0, 0.03, 0.1]) {
    console.log(`\nupright: ${upright}, bump: ${bump * 100} cm`);
    console.table(table({ bump, upright }));
  }

console.log("\nupright, 100 different starts each:");
const count = {};
for (const bump of [0, 0.03, 0.1])
  for (let i = 0; i < 100; i++)
    for (const s of runOnce(R, { bump, start: startFor(i / 100) })) {
      const row = (count[`${s.shape}, bump ${bump * 100} cm`] ??= {});
      row[s.result] = (row[s.result] ?? 0) + 1;
    }
console.table(count);

const same = JSON.stringify(table({ bump: 0.1 })) === JSON.stringify(table({ bump: 0.1 }));
console.log("same result twice:", same);
if (!same || count["Capsule, bump 3 cm"]["Made it"] !== 100) process.exit(1);
