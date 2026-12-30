// Peças da floresta à noite para a intro e o fecho do devlog #2: árvores em silhueta, rio, névoa e a Boiúna em elos.
import React from "react";
import { FPS, FUNDO, MUSGO, OSSO, Proj, V3, pathOf, tubo } from "./comum";

export const h01 = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const SILH = "#121115";

/** Margem do rio: x da borda em função de z (rio sinuoso ao longo de z). */
export const margem = (z: number, lado: number, larg = 3.4) => 0.9 * Math.sin(z * 0.16) + lado * (larg + 0.4 * Math.sin(z * 0.37 + lado));

export type Arv = { x: number; z: number; h: number; r: number; seed: number };
/** Árvores nas duas margens, longe da água. */
export function arvores(n: number, z0: number, z1: number, larg = 3.4, seed = 0): Arv[] {
  return Array.from({ length: n }, (_, i) => {
    const z = z0 + (z1 - z0) * h01(i + seed);
    const lado = i % 2 ? 1 : -1;
    const x = margem(z, lado, larg) + lado * (1.2 + h01(i + seed + 40) * 9);
    return { x, z, h: 4 + h01(i + seed + 80) * 5, r: 1.1 + h01(i + seed + 120) * 1.3, seed: i + seed };
  });
}

/** Árvore amazônica em silhueta: tronco alto que afina e copa em três massas. */
export function Arvore({ P, a, op = 1, cor = SILH }: { P: Proj; a: Arv; op?: number; cor?: string }) {
  const b = P([a.x, 0, a.z]), t = P([a.x, a.h, a.z]);
  if (!b.ok || !t.ok) return null;
  const w0 = 0.32 * b.s, w1 = 0.12 * t.s;
  const tronco = `M${b.x - w0} ${b.y}L${t.x - w1} ${t.y}L${t.x + w1} ${t.y}L${b.x + w0} ${b.y}Z`;
  const massas: [number, number, number][] = [[0, 0.2, 1], [-0.8, -0.3, 0.75], [0.85, -0.2, 0.7]];
  const galho = (sg: number) => { const g0 = P([a.x, a.h * 0.72, a.z]), g1 = P([a.x + sg * a.r * 0.8, a.h - 0.3, a.z]); return `M${g0.x} ${g0.y}L${g1.x} ${g1.y}`; };
  return <g opacity={op}>
    <path d={tronco} fill={cor} stroke={OSSO} strokeOpacity={0.28} strokeWidth={1} />
    {[-1, 1].map((sg) => <path key={sg} d={galho(sg)} stroke={cor} strokeWidth={Math.max(1, 0.1 * t.s)} />)}
    {massas.map(([dx, dy, k], j) => { const q = P([a.x + dx * a.r, a.h + dy * a.r + 0.2, a.z]);
      return <ellipse key={j} cx={q.x} cy={q.y} rx={a.r * k * 1.15 * q.s} ry={a.r * k * 0.7 * q.s} fill={cor} stroke={OSSO} strokeOpacity={0.26} strokeWidth={1.2} />; })}
  </g>;
}

/** Superfície do rio entre z0 e z1, com linhas de correnteza que descem. */
export function Rio({ P, f, z0, z1, larg = 3.4, op = 1 }: { P: Proj; f: number; z0: number; z1: number; larg?: number; op?: number }) {
  const n = 60, zs = Array.from({ length: n + 1 }, (_, i) => z0 + ((z1 - z0) * i) / n);
  const L = zs.map((z): V3 => [margem(z, -1, larg), 0, z]), R = zs.map((z): V3 => [margem(z, 1, larg), 0, z]);
  const t = f / FPS;
  return <g opacity={op}>
    <path d={pathOf(L.concat(R.slice().reverse()), P, true)} fill="#15171A" />
    {[L, R].map((m, i) => <path key={i} d={pathOf(m, P)} stroke={OSSO} strokeOpacity={0.3} strokeWidth={1.5} fill="none" />)}
    {Array.from({ length: 26 }, (_, i) => {
      const u = h01(i + 300) * 1.6 - 0.8, len = 1.2 + h01(i + 330) * 1.5;
      const zz = z0 + (((h01(i + 360) * (z1 - z0)) - t * 0.9) % (z1 - z0) + (z1 - z0)) % (z1 - z0);
      const pts = [0, 0.5, 1].map((k): V3 => { const z = zz + k * len; return [0.9 * Math.sin(z * 0.16) + u * larg, 0, z]; });
      return <path key={i} d={pathOf(pts, P)} stroke={OSSO} strokeOpacity={0.18} strokeWidth={1.5} fill="none" strokeLinecap="round" />;
    })}
  </g>;
}

/** Névoa: faixas largas e baixas que derivam devagar. */
export function Nevoa({ P, f, zs, op = 0.07 }: { P: Proj; f: number; zs: number[]; op?: number }) {
  const t = f / FPS;
  return <g>
    <defs><radialGradient id="nev"><stop offset="0" stopColor={OSSO} stopOpacity={1} /><stop offset="1" stopColor={OSSO} stopOpacity={0} /></radialGradient></defs>
    {zs.map((z, i) => { const q = P([Math.sin(t * 0.12 + i) * 2, 0.5, z]); if (!q.ok) return null;
      return <ellipse key={i} cx={q.x} cy={q.y} rx={16 * q.s} ry={1.1 * q.s} fill="url(#nev)" opacity={op} />; })}
  </g>;
}

/**
 * A Boiúna em elos (como os ossos do rig), nadando: a cabeça corre ao longo do caminho em S e o corpo segue o rastro.
 * caminho(u) dá o ponto do rastro na distância u; cab = distância da cabeça. Elos abaixo da linha d'água ficam apagados.
 */
export function Cobra({ P, f, caminho, cab, n = 34, passo = 0.34, larg = 0.36, op = 1 }:
  { P: Proj; f: number; caminho: (u: number) => V3; cab: number; n?: number; passo?: number; larg?: number; op?: number }) {
  const t = f / FPS;
  const js = Array.from({ length: n + 1 }, (_, i) => {
    const p = caminho(cab - i * passo);
    return [p[0], 0.08 + 0.05 * Math.sin(i * 0.5 - t * 3), p[2]] as V3;
  });
  const elos: React.ReactNode[] = [];
  elos.push(<path key="s" d={pathOf(js.map(([x, , z]) => [x, 0, z] as V3), P)} stroke={OSSO} strokeOpacity={0.06} strokeWidth={Math.max(2, larg * 2.2 * P(js[0]).s)} fill="none" strokeLinecap="round" />);
  elos.push(<path key="corpo" d={tubo(js, P, larg * 2, larg * 0.35)} fill={OSSO} opacity={op} />);
  for (let i = 1; i < n; i++) {
    const a = js[i - 1], b = js[i + 1], p = js[i];
    const dx = a[0] - b[0], dz = a[2] - b[2], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l, ux = dx / l, uz = dz / l;
    const w = larg * (1 - (i / n) * 0.82);
    const at = (fw: number, sd: number): V3 => [p[0] + ux * fw + nx * sd, p[1] + 0.02, p[2] + uz * fw + nz * sd];
    elos.push(<path key={"e" + i} d={pathOf([at(0, w), at(0, -w)], P)} stroke={FUNDO} strokeOpacity={0.55} strokeWidth={1.6} opacity={op} />);
    if (i % 2 === 0) elos.push(<path key={"d" + i} d={pathOf([at(passo * 0.4, 0), at(0, w * 0.55), at(-passo * 0.4, 0), at(0, -w * 0.55)], P, true)} fill={MUSGO} opacity={op} />);
  }
  // cabeça: losango maior com dois olhos
  const h = js[0], ant = js[1];
  const dx = h[0] - ant[0], dz = h[2] - ant[2], l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l;
  const at = (fw: number, sd: number): V3 => [h[0] + ux * fw - uz * sd, h[1] + 0.05, h[2] + uz * fw + ux * sd];
  const olho = (sg: number) => { const q = P(at(0.45, sg * larg * 0.6)); return <circle key={sg} cx={q.x} cy={q.y} r={Math.max(1.5, 0.05 * q.s)} fill={FUNDO} />; };
  elos.push(<g key="cab" opacity={op}>
    <path d={pathOf([at(-0.2, larg), at(0.25, larg * 1.25), at(0.8, larg * 0.5), at(0.95, 0), at(0.8, -larg * 0.5), at(0.25, -larg * 1.25), at(-0.2, -larg)], P, true)} fill={OSSO} />
    {olho(1)}{olho(-1)}
  </g>);
  return <g>{elos}</g>;
}

/** Ondas que se abrem atrás da cabeça: anéis no chão d'água, um a cada período. */
export function Aneis({ P, f, at, per = 0.6, vida = 2.2, op = 0.35 }: { P: Proj; f: number; at: (t: number) => V3; per?: number; vida?: number; op?: number }) {
  const t = f / FPS;
  const out: React.ReactNode[] = [];
  for (let k = Math.floor((t - vida) / per); k <= Math.floor(t / per); k++) {
    const t0 = k * per, age = t - t0;
    if (t0 < 0 || age < 0 || age > vida) continue;
    const c = at(t0), r = 0.3 + age * 0.9;
    const pts = Array.from({ length: 33 }, (_, i): V3 => [c[0] + r * Math.cos((i / 32) * 2 * Math.PI), 0, c[2] + r * Math.sin((i / 32) * 2 * Math.PI)]);
    out.push(<path key={k} d={pathOf(pts, P, true)} stroke={OSSO} strokeWidth={1.2} fill="none" opacity={op * (1 - age / vida)} />);
  }
  return <g>{out}</g>;
}
