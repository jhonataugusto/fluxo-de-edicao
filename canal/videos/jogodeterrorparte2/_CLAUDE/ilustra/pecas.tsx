// Peças dos clipes p10–p19: moldura da cena, retângulo num cartão e o "olho" da IA.
import { AbsoluteFill } from "raea";
import React from "react";
import { FUNDO, Grao, MUSGO, OSSO, Proj, V3, Vinheta, css, pathOf, tubo } from "./comum";

export type Pt2 = (u: number, v: number) => V3;

/** Retângulo (u0,v0)-(u1,v1) num cartão. */
export const rect = (pt: Pt2, P: Proj, u0: number, v0: number, u1: number, v1: number) =>
  pathOf([pt(u0, v0), pt(u1, v0), pt(u1, v1), pt(u0, v1)], P, true);

/** Fundo + svg + vinheta + grão. */
export function Quadro({ children }: { children: React.ReactNode }) {
  return <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
    <style>{css}</style>
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>{children}</svg>
    <Vinheta />
    <Grao />
  </AbsoluteFill>;
}

/** Olho da IA num cartão: aberto 0 = fechado (cego, risco), 1 = aberto com íris musgo. */
export function Olho({ P, pt, r = 1, aberto }: { P: Proj; pt: Pt2; r?: number; aberto: number }) {
  const n = 28;
  const borda = (sg: number) => Array.from({ length: n + 1 }, (_, i): V3 => { const u = -r + (2 * r * i) / n; return pt(u, (sg * aberto * 0.55 - 0.18 * (1 - aberto)) * r * (1 - (u / r) ** 2)); });
  const sup = borda(1), inf = borda(-1);
  const iris = Array.from({ length: 33 }, (_, i): V3 => pt(0.36 * r * Math.cos((i / 32) * 2 * Math.PI), 0.36 * r * Math.sin((i / 32) * 2 * Math.PI)));
  const s = P(pt(0, 0)).s;
  return <g>
    <path d={pathOf(sup.concat(inf.slice().reverse()), P, true)} fill={FUNDO} stroke={OSSO} strokeWidth={Math.max(2, 0.06 * s)} />
    {aberto > 0.15 && <g opacity={Math.min(1, (aberto - 0.15) * 2)}>
      <path d={pathOf(iris, P, true)} fill={MUSGO} />
      {(() => { const q = P(pt(0, 0)); return <circle cx={q.x} cy={q.y} r={0.14 * r * q.s} fill={FUNDO} />; })()}
    </g>}
    {aberto < 0.15 && Array.from({ length: 5 }, (_, i) => { const u = -0.6 * r + i * 0.3 * r, y0 = -0.18 * r * (1 - (u / r) ** 2);
      return <path key={i} d={pathOf([pt(u, y0), pt(u * 1.1, y0 - 0.22 * r)], P)} stroke={OSSO} strokeWidth={Math.max(1.5, 0.04 * s)} />; })}
  </g>;
}

/** Boneco (soldado genérico) de juntas: membros em tubo e cabeça. pose = juntas locais; tr leva ao mundo. */
export const EM_PE: Record<string, V3> = {
  pe1: [-0.14, 0, 0], jo1: [-0.12, 0.5, 0], pe2: [0.14, 0, 0], jo2: [0.12, 0.5, 0], qu: [0, 0.98, 0], pe: [0, 1.5, 0],
  om1: [-0.24, 1.47, 0], co1: [-0.3, 1.18, 0], mao1: [-0.32, 0.92, 0], om2: [0.24, 1.47, 0], co2: [0.3, 1.18, 0], mao2: [0.32, 0.92, 0], ca: [0, 1.72, 0],
};
export function Boneco({ P, pose, tr = (p) => p, cor = OSSO, op = 1 }: { P: Proj; pose: Record<string, V3>; tr?: (p: V3) => V3; cor?: string; op?: number }) {
  const j = (k: string) => tr(pose[k]);
  const ossos: [string[], number, number][] = [[["qu", "pe"], 0.3, 0.34], [["pe1", "jo1", "qu"], 0.12, 0.18], [["pe2", "jo2", "qu"], 0.12, 0.18],
    [["om1", "co1", "mao1"], 0.12, 0.09], [["om2", "co2", "mao2"], 0.12, 0.09], [["om1", "om2"], 0.12, 0.12]];
  const h = P(j("ca"));
  return <g opacity={op}>
    {ossos.map(([ks, a, b], i) => <path key={i} d={tubo(ks.map(j), P, a, b)} fill={cor} stroke={cor} strokeWidth={2} strokeLinejoin="round" />)}
    {h.ok && <circle cx={h.x} cy={h.y} r={0.15 * h.s} fill={cor} />}
  </g>;
}
