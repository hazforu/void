type Point = number[];

type IntroKeys = {
  A0: Point[];
  A1: Point[];
  A2: Point[];
  B0: Point[];
  B1s: Point[];
  B2: Point[];
  B3: Point[];
  jA: number;
  jB: number;
};

type IntroFrame = {
  A: Point[];
  B: Point[];
  wA: number;
  wB: number;
  v: Point[];
  i: Point[];
  bowl: Point[];
  stem: Point[];
};

export type IntroTimeline = {
  drawStart: number;
  drawEnd: number;
  orgStart: number;
  orgEnd: number;
  setStart: number;
  setEnd: number;
  xS: number;
  xE: number;
  vS: number;
  vE: number;
  iS: number;
  iE: number;
  bS: number;
  bE: number;
  sS: number;
  sE: number;
  total: number;
};

export const INK = '#EAD9C4';
export const LINE = 9.0;
const TANGLE_LINE = 5.7;
export const T: IntroTimeline = {
  drawStart: 0.1,
  drawEnd: 1.15,
  orgStart: 1.0,
  orgEnd: 1.75,
  setStart: 1.55,
  setEnd: 2.2,
  xS: 2.15,
  xE: 2.7,
  vS: 1.8,
  vE: 2.2,
  iS: 1.95,
  iE: 2.3,
  bS: 2.05,
  bE: 2.45,
  sS: 2.25,
  sE: 2.6,
  total: 2.8,
};

export const T_FULL: IntroTimeline = {
  drawStart: 0.25,
  drawEnd: 2.25,
  orgStart: 2.05,
  orgEnd: 3.3,
  setStart: 2.95,
  setEnd: 4.15,
  xS: 4.1,
  xE: 5.15,
  vS: 3.4,
  vE: 4.15,
  iS: 3.65,
  iE: 4.2,
  bS: 3.85,
  bE: 4.55,
  sS: 4.2,
  sE: 4.85,
  total: 5.35,
};

const clamp01 = (x: number): number => Math.max(0, Math.min(1, x));
const ease = (x: number): number => {
  const c = clamp01(x);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};
const prog = (t: number, a: number, b: number): number => clamp01((t - a) / (b - a));

function lerpPts(a: Point[], b: Point[], u: number): Point[] {
  const n = a.length;
  const o: Point[] = new Array(n);
  for (let i = 0; i < n; i++) {
    o[i] = [a[i][0] + (b[i][0] - a[i][0]) * u, a[i][1] + (b[i][1] - a[i][1]) * u];
  }
  return o;
}

function cum(p: Point[]): number[] {
  const c = [0];
  for (let i = 1; i < p.length; i++) {
    c.push(c[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  }
  return c;
}

function cut(p: Point[], c: number[], len: number): Point[] {
  if (len <= 0) return [];
  const out: Point[] = [p[0]];
  for (let i = 1; i < p.length; i++) {
    if (c[i] <= len) {
      out.push(p[i]);
    } else {
      const f = (len - c[i - 1]) / (c[i] - c[i - 1]);
      out.push([p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f]);
      break;
    }
  }
  return out;
}

function sliceRange(p: Point[], c: number[], a: number, b: number): Point[] {
  const L = c[c.length - 1];
  const lo = Math.max(0, Math.min(a, L));
  const hi = Math.max(lo, Math.min(b, L));
  const at = (s: number, i: number): Point => {
    const f = c[i] === c[i - 1] ? 0 : (s - c[i - 1]) / (c[i] - c[i - 1]);
    return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f];
  };
  const out: Point[] = [];
  let i = 1;
  while (i < p.length && c[i] < lo) i++;
  if (i >= p.length) return out;
  out.push(at(lo, i));
  while (i < p.length && c[i] < hi) {
    if (c[i] > lo) out.push(p[i]);
    i++;
  }
  if (i < p.length) out.push(at(hi, i));
  return out;
}

type ThreadData = {
  P: Point[];
  cP: number[];
  L3: number;
  tailEnd: number;
  B2k: Point[];
};

function buildThread(K: IntroKeys): ThreadData {
  const rev3 = K.B3.slice().reverse();
  const n3 = rev3.length;
  const a = rev3[n3 - 1];
  const da: Point = [a[0] - rev3[n3 - 4][0], a[1] - rev3[n3 - 4][1]];
  const B2k = K.B2.slice(K.jB);
  const b = B2k[0];
  const db: Point = [B2k[3][0] - b[0], B2k[3][1] - b[1]];
  const nrm = (v: Point): Point => {
    const m = Math.hypot(v[0], v[1]) || 1;
    return [v[0] / m, v[1] / m];
  };
  const ua = nrm(da);
  const ub = nrm(db);
  const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const k = dist * 0.45;
  const p1: Point = [a[0] + ua[0] * k, a[1] + ua[1] * k];
  const p2: Point = [b[0] - ub[0] * k, b[1] - ub[1] * k];
  const link: Point[] = [];
  const N = Math.max(8, Math.round(dist / 3));
  for (let j = 1; j < N; j++) {
    const t = j / N;
    const u = 1 - t;
    link.push([
      u * u * u * a[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * b[0],
      u * u * u * a[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * b[1],
    ]);
  }
  const P = rev3.concat(link, B2k);
  const cP = cum(P);
  const cR = cum(rev3);
  const L3 = cR[cR.length - 1];
  const Llink = cP[rev3.length + link.length] - L3;
  return { P, cP, L3, tailEnd: L3 + Llink, B2k };
}

type PrepCache = {
  K: IntroKeys;
  thread: ThreadData;
  Br: Point[];
  Ar: Point[];
  cB: number[];
  cA: number[];
  LB: number;
  LA: number;
  V: Point[];
  I: Point[];
  bowl: Point[];
  S: Point[];
  cV: number[];
  cI: number[];
  cBowl: number[];
  cS: number[];
};

let cache: PrepCache | null = null;

function prep(K: IntroKeys): PrepCache {
  if (cache && cache.K === K) return cache;
  const Br = K.B0.slice().reverse();
  const Ar = K.A0.slice().reverse();
  const cB = cum(Br);
  const cA = cum(Ar);
  const V: Point[] = [
    [158, 478],
    [233, 628],
    [308, 478],
  ];
  const I: Point[] = [
    [614, 478],
    [614, 628],
  ];
  const bowl: Point[] = [];
  for (let k = 0; k <= 160; k++) {
    const th = Math.PI - (k / 160) * 2 * Math.PI;
    bowl.push([767 + 75 * Math.cos(th), 553 + 75 * Math.sin(th)]);
  }
  const S: Point[] = [
    [842, 628],
    [842, 385],
  ];
  cache = {
    K,
    thread: buildThread(K),
    Br,
    Ar,
    cB,
    cA,
    LB: cB[cB.length - 1],
    LA: cA[cA.length - 1],
    V,
    I,
    bowl,
    S,
    cV: cum(V),
    cI: cum(I),
    cBowl: cum(bowl),
    cS: cum(S),
  };
  return cache;
}

export function frame(t: number, K: IntroKeys, tl: IntroTimeline = T): IntroFrame {
  const P = prep(K);
  const f: IntroFrame = { A: [], B: [], wA: LINE, wB: LINE, v: [], i: [], bowl: [], stem: [] };
  if (t < tl.drawStart) return f;
  if (t < tl.drawEnd) {
    const g = ease(prog(t, tl.drawStart, tl.drawEnd)) * (P.LA + P.LB);
    f.B = cut(P.Br, P.cB, Math.min(g, P.LB));
    f.A = g > P.LB ? cut(P.Ar, P.cA, g - P.LB) : [];
    return f;
  }
  const u1 = ease(prog(t, tl.orgStart, tl.orgEnd));
  const u2 = ease(prog(t, tl.setStart, tl.setEnd));
  const A = lerpPts(lerpPts(K.A0, K.A1, u1), K.A2, u2);
  const B = lerpPts(K.B0, K.B1s, u1);
  f.A = A;
  let Bm = u2 > 0 ? lerpPts(B, K.B3, u2) : B;
  const x = ease(prog(t, tl.xS, tl.xE));
  if (x > 0) {
    const th = P.thread;
    Bm = x >= 1 ? th.B2k : sliceRange(th.P, th.cP, x * th.tailEnd, th.L3 + x * (th.cP[th.cP.length - 1] - th.L3));
  }
  f.B = Bm;
  f.wB = LINE - (LINE - TANGLE_LINE) * u2;
  f.v = cut(P.V, P.cV, ease(prog(t, tl.vS, tl.vE)) * P.cV[P.cV.length - 1]);
  f.i = cut(P.I, P.cI, ease(prog(t, tl.iS, tl.iE)) * P.cI[P.cI.length - 1]);
  f.bowl = cut(P.bowl, P.cBowl, ease(prog(t, tl.bS, tl.bE)) * P.cBowl[P.cBowl.length - 1]);
  f.stem = cut(P.S, P.cS, ease(prog(t, tl.sS, tl.sE)) * P.cS[P.cS.length - 1]);
  return f;
}

export function toPath(p: Point[], smooth = true): string {
  const n = p.length;
  if (n === 0) return '';
  if (n === 1) return `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}L${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
  let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
  if (!smooth || n < 3) {
    for (let i = 1; i < n; i++) d += `L${p[i][0].toFixed(1)},${p[i][1].toFixed(1)}`;
    return d;
  }
  for (let i = 0; i < n - 1; i++) {
    const p0 = p[Math.max(0, i - 1)];
    const p1 = p[i];
    const p2 = p[i + 1];
    const p3 = p[Math.min(n - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}
