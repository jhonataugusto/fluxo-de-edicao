// Peças das ilustrações p00–p09: palco (luz, grade, poeira, vinheta, grão), núcleo da IA, folha de texto, seta, marca, boneco.
import { AbsoluteFill } from "raea";
import React from "react";
import { Cam, ERRO, FPS, FUNDO, Grade, Grao, Label, Luz, MUSGO, OSSO, Poeira, Proj, V3, Vinheta, css, parcial, pathOf, tubo } from "./comum";

type Pt2 = (u: number, v: number) => V3;

export function Palco({ P, cam, f, luz = [0, 1.5, 1], gy = 0, children }: { P: Proj; cam: Cam; f: number; luz?: V3; gy?: number; children: React.ReactNode }) {
  return <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
    <style>{css}</style>
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <Luz P={P} at={luz} r={9} op={0.1} />
      <Grade P={P} cam={cam} step={1} op={0.1} y={gy} x0={-24} x1={24} z0={-10} z1={16} />
      <Poeira P={P} f={f} n={70} span={30} op={0.25} />
      {children}
    </svg>
    <Vinheta />
    <Grao />
  </AbsoluteFill>;
}

export const quad = (pt: Pt2, w: number, h: number, cx = 0, cy = 0): V3[] =>
  [pt(cx - w / 2, cy - h / 2), pt(cx + w / 2, cy - h / 2), pt(cx + w / 2, cy + h / 2), pt(cx - w / 2, cy + h / 2)];

/** Cartão com fundo escuro e borda. */
export function Cartao({ P, pt, w, h, cx = 0, cy = 0, cor = OSSO, borda = 0.3, op = 1, fill = 0.88 }: { P: Proj; pt: Pt2; w: number; h: number; cx?: number; cy?: number; cor?: string; borda?: number; op?: number; fill?: number }) {
  return <path d={pathOf(quad(pt, w, h, cx, cy), P, true)} fill={FUNDO} fillOpacity={fill} stroke={cor} strokeOpacity={borda} strokeWidth={1.6} opacity={op} />;
}

/** Linhas de texto sugeridas (barras), n linhas, que aparecem até k. destaque = índice da linha em vermelho. */
export function Linhas({ P, pt, w, h, n, k = 1, cx = 0, cy = 0, destaque = -1, op = 0.5 }: { P: Proj; pt: Pt2; w: number; h: number; n: number; k?: number; cx?: number; cy?: number; destaque?: number; op?: number }) {
  const dy = h / n;
  return <g>{Array.from({ length: n }, (_, i) => {
    const vis = Math.max(0, Math.min(1, k * n - i));
    if (vis <= 0) return null;
    const len = (0.55 + 0.45 * Math.abs(Math.sin(i * 2.7 + 1))) * w * vis;
    const y = cy + h / 2 - dy * (i + 0.5), x0 = cx - w / 2;
    const s = P(pt(x0, y)).s;
    const red = i === destaque;
    return <path key={i} d={pathOf([pt(x0, y), pt(x0 + len, y)], P)} stroke={red ? ERRO : OSSO} strokeOpacity={red ? 1 : op} strokeWidth={Math.max(1.2, dy * 0.42 * s)} strokeLinecap="round" />;
  })}</g>;
}

/** Núcleo da IA (anéis girando), como no grill. */
export function IA({ P, at, t, fala = false, op = 1, r = 1 }: { P: Proj; at: V3; t: number; fala?: boolean; op?: number; r?: number }) {
  const q = P(at);
  if (!q.ok) return null;
  return <g opacity={op}>
    {[0.35, 0.6, 0.9].map((rr, i) => <circle key={i} cx={q.x} cy={q.y} r={rr * r * q.s * (1 + (fala ? 0.08 * Math.sin(t * 14 + i) : 0))} fill="none" stroke={OSSO} strokeOpacity={0.5 - i * 0.13} strokeWidth={2} strokeDasharray={i === 2 ? "4 8" : undefined} transform={`rotate(${t * (20 + i * 15)} ${q.x} ${q.y})`} />)}
    <circle cx={q.x} cy={q.y} r={0.16 * r * q.s} fill={OSSO} />
  </g>;
}

/** Seta que se desenha por uma lista de pontos até k, com ponta. */
export function Seta({ P, pts, k, cor = OSSO, w = 3, dash }: { P: Proj; pts: V3[]; k: number; cor?: string; w?: number; dash?: string }) {
  const pp = parcial(pts, k, 30);
  if (pp.length < 2) return null;
  const a = P(pp[pp.length - 2]), b = P(pp[pp.length - 1]);
  const ang = Math.atan2(b.y - a.y, b.x - a.x), L = 0.22 * b.s;
  const h = (s: number) => `${b.x - Math.cos(ang + s) * L} ${b.y - Math.sin(ang + s) * L}`;
  return <g stroke={cor} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={pathOf(pp, P)} strokeDasharray={dash} />
    {k > 0.15 && <path d={`M${h(0.5)}L${b.x} ${b.y}L${h(-0.5)}`} />}
  </g>;
}

/** Curva quadrática de a até b passando perto de m. */
export const curva = (a: V3, m: V3, b: V3, n = 24): V3[] => Array.from({ length: n }, (_, i) => { const u = i / (n - 1), w = 1 - u;
  return [w * w * a[0] + 2 * w * u * m[0] + u * u * b[0], w * w * a[1] + 2 * w * u * m[1] + u * u * b[1], w * w * a[2] + 2 * w * u * m[2] + u * u * b[2]]; });

export function Marca({ P, at, certo, op = 1, r = 0.24 }: { P: Proj; at: V3; certo: boolean; op?: number; r?: number }) {
  const c = P(at), R = r * c.s;
  if (op <= 0 || !c.ok) return null;
  return <g opacity={op} stroke={certo ? MUSGO : ERRO} strokeWidth={Math.max(4, R * 0.3)} strokeLinecap="round" strokeLinejoin="round" fill="none">
    {certo ? <path d={`M${c.x - R} ${c.y}L${c.x - R * 0.25} ${c.y + R * 0.75}L${c.x + R} ${c.y - R * 0.8}`} />
      : <path d={`M${c.x - R} ${c.y - R}L${c.x + R} ${c.y + R}M${c.x + R} ${c.y - R}L${c.x - R} ${c.y + R}`} />}
  </g>;
}

/** Ponta da faca do braço da frente, nas coordenadas locais do boneco (escala 1, pés na origem). */
export function pontaFaca(pose: Pose, facaAng = 1.3): [number, number] {
  const a1 = pose.om ?? 0.25, a2 = pose.co ?? -0.4;
  const m = [0.05 + Math.sin(a1) * 0.34, 1.62 - Math.cos(a1) * 0.34], e = [m[0] + Math.sin(a1 + a2) * 0.32, m[1] - Math.cos(a1 + a2) * 0.32];
  return [e[0] + Math.sin(a1 + a2 + facaAng) * 0.55, e[1] - Math.cos(a1 + a2 + facaAng) * 0.55];
}
export type Pose = { om?: number; co?: number; om2?: number; co2?: number; quadril?: number };
/** Boneco de perfil no plano do cartão, pés em (x, y). Ângulos em radianos a partir de "para baixo". */
export function Boneco({ P, pt, x = 0, y = 0, pose = {}, op = 1, cor = OSSO, tronco = true, pernas = true, cabeca = true, faca = false, escala = 1, bracos = true, facaAng = 1.3 }:
  { P: Proj; pt: Pt2; x?: number; y?: number; pose?: Pose; op?: number; cor?: string; tronco?: boolean; pernas?: boolean; cabeca?: boolean; faca?: boolean; escala?: number; bracos?: boolean; facaAng?: number }) {
  const s = escala, at = (u: number, v: number) => pt(x + u * s, y + v * s);
  const Q: [number, number] = [0, 1.0], O: [number, number] = [0.05, 1.62];
  const membro = (o: [number, number], a1: number, a2: number, l1: number, l2: number) => {
    const m: [number, number] = [o[0] + Math.sin(a1) * l1, o[1] - Math.cos(a1) * l1];
    const e: [number, number] = [m[0] + Math.sin(a1 + a2) * l2, m[1] - Math.cos(a1 + a2) * l2];
    return [o, m, e] as [number, number][];
  };
  const b1 = membro(O, pose.om ?? 0.25, pose.co ?? -0.4, 0.34, 0.32);
  const b2 = membro(O, pose.om2 ?? -0.2, pose.co2 ?? -0.3, 0.34, 0.32);
  const qd = pose.quadril ?? 0.12;
  const p1 = membro(Q, qd, -0.08, 0.5, 0.5), p2 = membro(Q, -qd, 0.1, 0.5, 0.5);
  const T = (pts: [number, number][], w0: number, w1: number) => <path d={tubo(pts.map(([u, v]) => at(u, v)), P, w0 * s, w1 * s)} fill={cor} />;
  const hd = P(at(0.08, 1.88));
  const mao = b1[2], dir = (pose.om ?? 0.25) + (pose.co ?? -0.4);
  return <g opacity={op}>
    {pernas && T(p2, 0.15, 0.1)}
    {bracos && <g opacity={0.7}>{T(b2, 0.11, 0.08)}</g>}
    {pernas && T(p1, 0.16, 0.11)}
    {tronco && T([Q, [0.02, 1.3], O], 0.3, 0.26)}
    {cabeca && hd.ok && <circle cx={hd.x} cy={hd.y} r={0.15 * s * hd.s} fill={cor} />}
    {bracos && T(b1, 0.12, 0.09)}
    {bracos && faca && <path d={tubo([at(mao[0], mao[1]), at(mao[0] + Math.sin(dir + facaAng) * 0.55, mao[1] - Math.cos(dir + facaAng) * 0.55)], P, 0.08 * s, 0.03 * s)} fill={cor} />}
  </g>;
}

export { Label, MUSGO, ERRO, OSSO, FUNDO, FPS };

/** Câmera por chaves [segundo, pos, alvo], com INOUT entre elas (nunca para: chaves sempre diferentes). */
export function trilha(t: number, keys: [number, V3, V3][], fov = 42) {
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const [ta, pa, aa] = keys[i], [tb, pb, ab] = keys[i + 1];
  const u = Math.max(0, Math.min(1, (t - ta) / (tb - ta)));
  const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  const L = (a: V3, b: V3): V3 => [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e];
  const pos = L(pa, pb), d = Math.sin(t * 0.35) * 0.25; // deriva leve: a câmera nunca fica parada nas chaves
  return { pos: [pos[0] + d, pos[1] + d * 0.3, pos[2]] as V3, target: L(aa, ab), fov, roll: Math.sin(t * 0.4) * 0.012 };
}
