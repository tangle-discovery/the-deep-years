// Numerical checks for the black-hole pinball physics, run with node.
// Units: G = c = 1, rs = Schwarzschild radius = 2M. Everything in units of rs.
// Null rays:   u''(phi) = 1.5*rs*u^2 - u            (u = 1/r, exact Schwarzschild orbit eq)
// Timelike:    r''(tau) = -0.5 dV/dr, V=(1-rs/r)(1+L^2/r^2),  phi'=L/r^2, t'=E/(1-rs/r)

const RS = 1; // all lengths in rs

// ---------- null ray ----------
// integrate u(phi) from camera at r0=D, launch angle a (from inward radial), until capture or escape.
function traceNull(b_over_D, D = 400) {
  // impact parameter b = D*sin(a)
  const a = Math.asin(Math.min(1, b_over_D));
  let u = 1 / D, up = Math.cos(a) / (D * Math.sin(a)) * -1 * -1; // u' = (1/r0)*cot(a) with sign: u decreases initially? see below
  // derivation: u' = -(1/r0)*(d.e1)/(d.e2); d.e1=-cos a, d.e2=sin a => u' = cos a/(D sin a) >0 (u grows as ray goes inward). correct.
  up = Math.cos(a) / (D * Math.sin(a));
  const h = 1e-4;
  let phi = 0;
  // RK4 on y=(u,up)
  const f = (u) => 1.5 * RS * u * u - u;
  let captured = false, escaped = false;
  while (phi < 40 * Math.PI) {
    const k1u = up, k1p = f(u);
    const k2u = up + 0.5 * h * k1p, k2p = f(u + 0.5 * h * k1u);
    const k3u = up + 0.5 * h * k2p, k3p = f(u + 0.5 * h * k2u);
    const k4u = up + h * k3p, k4p = f(u + h * k3u);
    u += h / 6 * (k1u + 2 * k2u + 2 * k3u + k4u);
    up += h / 6 * (k1p + 2 * k2p + 2 * k3p + k4p);
    phi += h;
    if (u > 1 / RS) { captured = true; break; }      // inside horizon
    if (u < 0.9 / D && up < 0) { escaped = true; break; } // heading out past camera distance
  }
  return { captured, phiEnd: phi, a };
}

// critical impact parameter by bisection
let lo = 2.0, hi = 3.2; // b in rs; capture for b<bcrit
for (let i = 0; i < 60; i++) {
  const mid = 0.5 * (lo + hi);
  if (traceNull(mid / 400).captured) lo = mid; else hi = mid;
}
const bcrit = 0.5 * (lo + hi);
console.log(`shadow edge  b_crit = ${bcrit.toFixed(6)} rs   theory 3*sqrt(3)/2 = ${(3*Math.sqrt(3)/2).toFixed(6)}   err ${(Math.abs(bcrit-3*Math.sqrt(3)/2)/(3*Math.sqrt(3)/2)*100).toExponential(2)}%`);

// weak-field deflection: alpha vs 2*rs/b
for (const b of [10, 20, 50, 100]) {
  const D = 100 * b;
  const r = traceNull(b / D, D);
  const a = Math.asin(b / D);
  const alpha = r.phiEnd - (Math.PI - 2 * a);
  const theory = 2 * RS / b;
  console.log(`deflection b=${b}rs: alpha=${alpha.toExponential(6)}  2rs/b=${theory.toExponential(6)}  ratio=${(alpha/theory).toFixed(6)}`);
}

// ---------- timelike ----------
function makeTimeLike(E, L) {
  const f = r => 1 - RS / r;
  const V = r => f(r) * (1 + L * L / (r * r));
  const dV = r => (RS / (r * r)) * (1 + L * L / (r * r)) - f(r) * 2 * L * L / (r * r * r);
  return { E, L, f, V, dV };
}

// circular orbit L for radius r: V'(r)=0 => L^2 = (rs/2) r^2 / (r - 3rs/2)
const Lcirc = r => Math.sqrt(0.5 * RS * r * r / (r - 1.5 * RS));
const Ecirc = r => { const L = Lcirc(r); return Math.sqrt((1 - RS / r) * (1 + L * L / (r * r))); };

function integrateTL(E, L, r0, sign, steps, h) {
  const tl = makeTimeLike(E, L);
  let r = r0, pr = sign * Math.sqrt(Math.max(0, E * E - tl.V(r0))), phi = 0, t = 0;
  let minR = r0, maxR = r0;
  for (let i = 0; i < steps; i++) {
    const g = (r, pr) => [pr, -0.5 * tl.dV(r)];
    const [k1r, k1p] = g(r, pr);
    const [k2r, k2p] = g(r + 0.5 * h * k1r, pr + 0.5 * h * k1p);
    const [k3r, k3p] = g(r + 0.5 * h * k2r, pr + 0.5 * h * k2p);
    const [k4r, k4p] = g(r + h * k3r, pr + h * k3p);
    r += h / 6 * (k1r + 2 * k2r + 2 * k3r + k4r);
    pr += h / 6 * (k1p + 2 * k2p + 2 * k3p + k4p);
    phi += h * L / (r * r);
    t += h * E / (1 - RS / r);
    minR = Math.min(minR, r); maxR = Math.max(maxR, r);
    if (r < 1.001 * RS) return { captured: true, r, phi, t, minR, maxR };
    if (r > 1e4) return { escaped: true, r, phi, t, minR, maxR };
  }
  const Enow = Math.sqrt(tl.V(r) + pr * pr);
  return { captured: false, r, phi, t, minR, maxR, Enow };
}

// ISCO check: circular orbit at 3rs (should be marginal): just above stable, just below plunges
for (const r0 of [3.2, 3.001, 2.999, 2.5]) {
  const L = Lcirc(r0), E = Ecirc(r0);
  const res = integrateTL(E, L, r0 * 1.001, +1e-6, 400000, 0.05);
  console.log(`ISCO probe r0=${r0}rs: ${res.captured ? 'PLUNGED' : 'held'}  minR=${res.minR.toFixed(4)} maxR=${res.maxR.toFixed(4)}  phi=${res.phi.toFixed(1)} rad`);
}

// Energy conservation on an eccentric bound orbit
{
  const r0 = 12, L = 1.05 * Lcirc(r0);
  const E = Math.sqrt((1 - RS / r0) * (1 + L * L / (r0 * r0))); // start at apastron, pr=0
  const res = integrateTL(E, L, r0, -1e-9, 2000000, 0.02);
  const drift = Math.abs((res.Enow - E) / E);
  console.log(`energy conservation: E0=${E.toFixed(9)} Eend=${res.Enow.toFixed(9)}  |dE/E|=${drift.toExponential(2)} after ${(res.phi / (2 * Math.PI)).toFixed(0)} orbits, t=${res.t.toFixed(0)}`);
  console.log(`  time dilation sample: tau=2e6*0.02=40000 proper vs coordinate t=${res.t.toFixed(0)}`);
}
