// Base comum das ilustrações do devlog #3: câmera 3D projetada à mão (cada traço é um ponto 3D projetado num SVG),
// chão em grade, poeira em profundidade, luz e grão. Perfil jonato "pôster em luto".
import { Easing, Img, interpolate, staticFile, useCurrentFrame } from "raea";
import React from "react";

export const FPS = 60, W = 1920, H = 1080;
export const FUNDO = "#0B0A0C", OSSO = "#E9E4DA", MUSGO = "#B4532A", ERRO = "#A8432F"; // MUSGO = acento do video (brasa da Mula)
export const css = `
@font-face { font-family: "BigShoulders"; src: url("${staticFile("fonts/BigShouldersDisplay-Black.ttf")}"); }
@font-face { font-family: "Montserrat"; src: url("${staticFile("fonts/Montserrat-ExtraBold.ttf")}"); }
@font-face { font-family: "PlexMono"; src: url("${staticFile("fonts/IBMPlexMono-Regular.ttf")}"); }
@font-face { font-family: "PlexMonoB"; src: url("${staticFile("fonts/IBMPlexMono-Bold.ttf")}"); }`;
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const OUT = Easing.out(Easing.cubic);
export const INOUT = Easing.inOut(Easing.cubic);
export const sec = (s: number) => Math.round(s * FPS);
/** 0→1 entre os segundos a e b, com curva. */
export const ramp = (f: number, a: number, b: number, e = OUT) => interpolate(f, [sec(a), sec(b)], [0, 1], { ...clamp, easing: e });
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export type V3 = [number, number, number];
export type Cam = { pos: V3; target: V3; fov?: number; roll?: number };
export type Pt = { x: number; y: number; s: number; ok: boolean };
export type Proj = (p: V3) => Pt;

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** Mundo com y para cima; a câmera olha para o alvo. s = pixels por unidade naquela profundidade. */
export function projector(cam: Cam): Proj {
  const fwd = norm(sub(cam.target, cam.pos));
  let right = norm(cross([0, 1, 0], fwd));
  let up = cross(fwd, right);
  const r = cam.roll ?? 0;
  if (r) { const c = Math.cos(r), s = Math.sin(r); const rr: V3 = [right[0] * c + up[0] * s, right[1] * c + up[1] * s, right[2] * c + up[2] * s];
    up = [up[0] * c - right[0] * s, up[1] * c - right[1] * s, up[2] * c - right[2] * s]; right = rr; }
  const F = (H / 2) / Math.tan(((cam.fov ?? 38) * Math.PI) / 360);
  return (p) => {
    const d = sub(p, cam.pos), z = dot(d, fwd);
    if (z < 0.05) return { x: 0, y: 0, s: 0, ok: false };
    return { x: W / 2 + (dot(d, right) / z) * F, y: H / 2 - (dot(d, up) / z) * F, s: F / z, ok: true };
  };
}

export const pathOf = (pts: V3[], P: Proj, close = false) => {
  let d = "";
  for (const p of pts) { const q = P(p); if (!q.ok) continue; d += `${d ? "L" : "M"}${q.x.toFixed(1)} ${q.y.toFixed(1)}`; }
  return d + (close && d ? "Z" : "");
};
/** Escala média (px por unidade) de uma lista de pontos: para a espessura do traço. */
export const scaleOf = (pts: V3[], P: Proj) => pts.reduce((a, p) => a + P(p).s, 0) / Math.max(1, pts.length);

/** Ponto de um plano vertical (cartão) de origem o, virado para -z, girado em y por yaw. */
export const card = (o: V3, yaw = 0) => (u: number, v: number): V3 => [o[0] + u * Math.cos(yaw), o[1] + v, o[2] + u * Math.sin(yaw)];
/** Ponto do chão (y = h). */
export const floor = (h = 0) => (x: number, z: number): V3 => [x, h, z];

/** Texto ancorado num ponto 3D, com tamanho em unidades do mundo. */
export function Label({ P, at, size, children, color = OSSO, font = "PlexMono", anchor = "middle", opacity = 1, spacing = 0.12 }:
  { P: Proj; at: V3; size: number; children: React.ReactNode; color?: string; font?: string; anchor?: "start" | "middle" | "end"; opacity?: number; spacing?: number }) {
  const q = P(at);
  if (!q.ok || opacity <= 0) return null;
  const px = size * q.s;
  return <text x={q.x} y={q.y} fontFamily={font} fontSize={px} fill={color} textAnchor={anchor} opacity={opacity}
    letterSpacing={px * spacing} dominantBaseline="middle">{children}</text>;
}

/** Chão em grade que some na distância: dá o espaço e o parallax. */
export function Grade({ P, cam, y = 0, x0 = -30, x1 = 30, z0 = -14, z1 = 40, step = 2, op = 0.13 }:
  { P: Proj; cam: Cam; y?: number; x0?: number; x1?: number; z0?: number; z1?: number; step?: number; op?: number }) {
  const lines: React.ReactNode[] = [];
  const fade = (z: number) => Math.max(0, 1 - Math.abs(z - cam.target[2]) / 26);
  for (let x = x0; x <= x1; x += step) {
    const segs = 12;
    for (let i = 0; i < segs; i++) {
      const za = z0 + ((z1 - z0) * i) / segs, zb = z0 + ((z1 - z0) * (i + 1)) / segs;
      const a = Math.max(0, 1 - Math.abs(x - cam.target[0]) / 22) * fade((za + zb) / 2);
      if (a < 0.02) continue;
      lines.push(<path key={`x${x}_${i}`} d={pathOf([[x, y, za], [x, y, zb]], P)} stroke={OSSO} strokeWidth={1} opacity={op * a} />);
    }
  }
  for (let z = z0; z <= z1; z += step) {
    const segs = 12;
    for (let i = 0; i < segs; i++) {
      const xa = x0 + ((x1 - x0) * i) / segs, xb = x0 + ((x1 - x0) * (i + 1)) / segs;
      const a = Math.max(0, 1 - Math.abs((xa + xb) / 2 - cam.target[0]) / 22) * fade(z);
      if (a < 0.02) continue;
      lines.push(<path key={`z${z}_${i}`} d={pathOf([[xa, y, z], [xb, y, z]], P)} stroke={OSSO} strokeWidth={1} opacity={op * a} />);
    }
  }
  return <g>{lines}</g>;
}

const h01 = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** Poeira em profundidade, à deriva lenta. */
export function Poeira({ P, f, n = 70, cx = 0, span = 24, op = 0.35 }: { P: Proj; f: number; n?: number; cx?: number; span?: number; op?: number }) {
  const t = f / FPS;
  return <g>{Array.from({ length: n }, (_, i) => {
    const p: V3 = [cx + (h01(i) - 0.5) * span + Math.sin(t * 0.3 + i) * 0.3, h01(i + 50) * 7 - 0.5 + t * 0.06 * (0.5 + h01(i + 9)), (h01(i + 99) - 0.3) * 20];
    const q = P(p);
    if (!q.ok) return null;
    return <circle key={i} cx={q.x} cy={q.y} r={Math.max(0.6, 0.018 * q.s)} fill={OSSO} opacity={op * (0.3 + 0.7 * h01(i + 7))} />;
  })}</g>;
}

/** Luz: um halo largo atrás do assunto, que segue um ponto 3D. */
export function Luz({ P, at, r = 9, color = OSSO, op = 0.10 }: { P: Proj; at: V3; r?: number; color?: string; op?: number }) {
  const q = P(at);
  if (!q.ok) return null;
  const id = `luz${Math.round(at[0] * 10)}_${Math.round(at[2] * 10)}`;
  return <g>
    <defs><radialGradient id={id}><stop offset="0" stopColor={color} stopOpacity={op} /><stop offset="1" stopColor={color} stopOpacity={0} /></radialGradient></defs>
    <circle cx={q.x} cy={q.y} r={r * q.s} fill={`url(#${id})`} />
  </g>;
}

/** Cantoneiras de um cartão (moldura de documento em profundidade). */
export function Cantos({ P, pt, w, h, k = 0.35, op = 0.5, color = OSSO }: { P: Proj; pt: (u: number, v: number) => V3; w: number; h: number; k?: number; op?: number; color?: string }) {
  const c = [[-w / 2, -h / 2, 1, 1], [w / 2, -h / 2, -1, 1], [w / 2, h / 2, -1, -1], [-w / 2, h / 2, 1, -1]];
  const sw = 1.6;
  return <g opacity={op}>{c.map(([u, v, du, dv], i) =>
    <path key={i} d={pathOf([pt(u + du * k, v), pt(u, v), pt(u, v + dv * k)], P)} stroke={color} strokeWidth={sw} fill="none" />)}</g>;
}

/** Contorno preenchido de uma linha com espessura variável (w0 no começo, w1 no fim), no plano da tela. */
export function tubo(pts: V3[], P: Proj, w0: number, w1: number) {
  const q = pts.map(P).filter((p) => p.ok);
  if (q.length < 2) return "";
  const L: string[] = [], R: string[] = [];
  q.forEach((p, i) => {
    const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)];
    const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
    const w = ((w0 + (w1 - w0) * (i / (q.length - 1))) * p.s) / 2;
    L.push(`${(p.x - (dy / l) * w).toFixed(1)} ${(p.y + (dx / l) * w).toFixed(1)}`);
    R.push(`${(p.x + (dy / l) * w).toFixed(1)} ${(p.y - (dx / l) * w).toFixed(1)}`);
  });
  return "M" + L.join("L") + "L" + R.reverse().join("L") + "Z";
}

/** Traço que se desenha: o começo do caminho até a fração k (o renderizador não lê pathLength). */
export function parcial(pts: V3[], k: number, n = 40): V3[] {
  if (k <= 0) return [];
  const dens: V3[] = [];
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < n; j++) { const u = j / n, a = pts[i], b = pts[i + 1]; dens.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]); }
  dens.push(pts[pts.length - 1]);
  return dens.slice(0, Math.max(2, Math.round(dens.length * Math.min(1, k))));
}

export function Grao() {
  const f = useCurrentFrame();
  return <Img src={staticFile(`grao_${f % 3}.png`)} style={{ position: "absolute", left: 0, top: 0, width: W, height: H }} />;
}

/** Vinheta para escurecer bordas e fechar a composição. */
export function Vinheta() {
  return <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 46%, rgba(11,10,12,0) 45%, rgba(11,10,12,0.85) 100%)" }} />;
}
