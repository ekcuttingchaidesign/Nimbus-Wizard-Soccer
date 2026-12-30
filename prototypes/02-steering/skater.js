// The grey stand-in figure. Nothing here is a recorded animation: code places hips, chest and hands,
// and two-bone IK (inverse kinematics) works out where knees and elbows must go.
// Inside the figure x points along the board, y up, and z to the right, which is where the chest faces.

const LEG = [0.42, 0.42], ARM = [0.27, 0.27];

// A spring that overshoots a little and settles, so every move has follow-through.
const spring = (stiff, damp, at = 0) => ({
  at, v: 0,
  to(goal, dt) { this.v += ((goal - this.at) * stiff - this.v * damp) * dt; this.at += this.v * dt; return this.at; },
});

export function createSkater(T, material) {
  const root = new T.Group(), body = new T.Group();
  root.add(body);
  const add = (geometry, parent = body) => { const m = new T.Mesh(geometry, material); m.castShadow = true; parent.add(m); return m; };
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const Y = V(0, 1, 0), dir = V();
  const rod = (length, radius) => add(new T.CapsuleGeometry(radius, length, 4, 12));
  const place = (m, a, b) => { m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(Y, dir.copy(b).sub(a).normalize()); };

  const board = new T.Group();
  root.add(board);
  add(new T.BoxGeometry(0.62, 0.025, 0.21), board).position.y = 0.105;
  for (const s of [-1, 1]) {
    const tip = add(new T.BoxGeometry(0.13, 0.025, 0.2), board);
    tip.position.set(s * 0.365, 0.123, 0);
    tip.rotation.z = s * 0.3;
    for (const z of [-0.08, 0.08]) {
      const wheel = add(new T.CylinderGeometry(0.04, 0.04, 0.04, 14), board);
      wheel.position.set(s * 0.22, 0.04, z);
      wheel.rotation.x = Math.PI / 2;
    }
  }
  const legs = [-1, 1].map((s) => ({ s, hip: V(), knee: V(), foot: V(), thigh: rod(LEG[0], 0.075), shin: rod(LEG[1], 0.058) }));
  const arms = [-1, 1].map((s) => ({ s, top: V(), elbow: V(), hand: V(), upper: rod(ARM[0], 0.045), lower: rod(ARM[1], 0.039) }));
  const torso = rod(0.32, 0.14), head = add(new T.SphereGeometry(0.125, 24, 16)), brim = add(new T.BoxGeometry(0.14, 0.02, 0.17), head);
  brim.position.set(0.13, 0.045, 0);

  // Where the middle joint goes when both ends are fixed. "pole" is the side it bends to.
  const span = V(), bend = V();
  function joint(a, b, [l1, l2], pole, out) {
    span.copy(b).sub(a);
    const far = Math.min(span.length(), (l1 + l2) * 0.999);
    span.normalize();
    b.copy(a).addScaledVector(span, far); // never stretch a limb
    const along = (far * far + l1 * l1 - l2 * l2) / (2 * far);
    bend.copy(pole).addScaledVector(span, -pole.dot(span)).normalize();
    out.copy(a).addScaledVector(span, along).addScaledVector(bend, Math.sqrt(Math.max(0, l1 * l1 - along * along)));
  }
  const tilt = (v, angle) => { const c = Math.cos(angle), s = Math.sin(angle), y = v.y; v.y = y * c - v.z * s; v.z = y * s + v.z * c; return v; };

  const lean = spring(110, 13), crouch = spring(150, 15, 0.25), twist = spring(130, 15), reach = spring(70, 12, 0.2);
  const hips = V(), chest = V(), across = V(), pole = V(), rest = V();

  // lean: how far to tip into the turn. steer: the thumb, -1 to 1. landed: how hard it just came down.
  function pose({ lean: tip, steer, onGround, landed, kick }, dt) {
    crouch.v += landed * 1.3;
    const L = lean.to(tip, dt);
    const C = Math.min(1, Math.max(0, crouch.to(kick ? 0.55 : onGround ? 0.24 + Math.abs(tip) * (tip > 0 ? 0.55 : 0.3) : 0.12, dt)));
    const W = twist.to(kick ? kick * 1 : steer * 0.6, dt); // the shoulders turn first, the board follows
    const A = Math.min(1, Math.max(0, reach.to(onGround ? 0.12 + Math.abs(tip) * 1.1 + (kick ? 0.5 : 0) : 0.95, dt)));

    board.rotation.x = L * 0.22;
    tilt(hips.set(-0.02, 0.93 - C * 0.44, -0.02 - C * 0.14), L);
    const back = L * 0.7 + C * 0.75;
    tilt(chest.set(0.02, 0.4, 0), back).add(hips);
    place(torso, dir.copy(chest).sub(hips).multiplyScalar(0.12).add(hips).clone(), dir.copy(chest).sub(hips).multiplyScalar(0.9).add(hips).clone());
    tilt(head.position.set(0.03, 0.27, 0.01), L * 0.35 + C * 0.3).add(chest);
    head.rotation.set(L * 0.25, -W * 0.7, 0);

    for (const g of legs) {
      g.hip.set(g.s * 0.09, -0.01, 0).add(hips);
      tilt(g.foot.set(g.s * 0.235, 0.16, -0.01), L * 0.22);
      joint(g.hip, g.foot, LEG, pole.set(g.s * 0.55, 0, 1), g.knee);
      place(g.thigh, g.hip, g.knee);
      place(g.shin, g.knee, g.foot);
    }
    across.set(Math.cos(W), 0, Math.sin(W));
    for (const m of arms) {
      m.top.copy(chest).addScaledVector(across, m.s * 0.19);
      rest.copy(m.top).addScaledVector(across, m.s * 0.12).add(dir.set(0, -0.44, 0.12));
      m.hand.copy(m.top).addScaledVector(across, m.s * 0.47).add(dir.set(0, 0.04 - m.s * L * 0.12, 0.08)).lerp(rest, 1 - A);
      joint(m.top, m.hand, ARM, pole.set(m.s * 0.4, -0.6, -0.7), m.elbow);
      place(m.upper, m.top, m.elbow);
      place(m.lower, m.elbow, m.hand);
    }
  }
  return { root, pose };
}
