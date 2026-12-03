// troncos (~08:44): dois troncos separados (1ª e 3ª pessoa) sobre as mesmas pernas.
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, FUNDO, Grade, Grao, INOUT, Label, Luz, MUSGO, OSSO, Poeira, Proj, V3, Vinheta, css, lerp, pathOf, projector, ramp, sec, tubo } from "./comum";

const DUR = 6.5;
type Pt2 = (u: number, v: number) => V3;
const plano = (x: number, z: number): Pt2 => (u, v) => [x + u, v, z];

function Pernas({ P, pt }: { P: Proj; pt: Pt2 }) {
  const perna = (sg: number) => [pt(sg * 0.2, 0.92), pt(sg * 0.25, 0.5), pt(sg * 0.27, 0.08)];
  return <g>
    {[1, -1].map((sg) => <path key={sg} d={tubo(perna(sg), P, 0.3, 0.19)} fill={OSSO} />)}
    {[1, -1].map((sg) => <path key={`p${sg}`} d={pathOf([pt(sg * 0.17, 0.08), pt(sg * 0.4, 0.08), pt(sg * 0.4, 0), pt(sg * 0.15, 0)], P, true)} fill={OSSO} />)}
    <path d={pathOf([pt(-0.42, 1.06), pt(0.42, 1.06), pt(0.36, 0.84), pt(-0.36, 0.84)], P, true)} fill={OSSO} />
  </g>;
}

function Tronco3P({ P, pt, op }: { P: Proj; pt: Pt2; op: number }) {
  const braco = (sg: number) => [pt(sg * 0.5, 1.68), pt(sg * 0.6, 1.3), pt(sg * 0.58, 0.95)];
  const q = P(pt(0, 2.0));
  return <g opacity={op}>
    <path d={pathOf([pt(-0.36, 1.08), pt(0.36, 1.08), pt(0.52, 1.74), pt(-0.52, 1.74)], P, true)} fill={OSSO} />
    {[1, -1].map((sg) => <path key={sg} d={tubo(braco(sg), P, 0.2, 0.14)} fill={OSSO} />)}
    <path d={tubo([pt(0, 1.72), pt(0, 1.86)], P, 0.14, 0.14)} fill={OSSO} />
    <circle cx={q.x} cy={q.y} r={0.19 * q.s} fill={OSSO} />
  </g>;
}

function Tronco1P({ P, x, z, op }: { P: Proj; x: number; z: number; op: number }) {
  const pt = plano(x, z);
  const braco = (sg: number): V3[] => [[x + sg * 0.46, 1.66, z], [x + sg * 0.4, 1.36, z - 0.3], [x + sg * 0.12, 1.45, z - 0.7]];
  const olho: V3 = [x, 1.95, z];
  const fr = (a: number, b: number): V3 => [x + a * 0.42, 1.95 + b * 0.24, z - 0.9];
  const cantos = [fr(-1, -1), fr(1, -1), fr(1, 1), fr(-1, 1)];
  return <g opacity={op}>
    <path d={pathOf([pt(-0.36, 1.08), pt(0.36, 1.08), pt(0.52, 1.74), pt(-0.52, 1.74)], P, true)} fill="none" stroke={OSSO} strokeWidth={2} strokeDasharray="6 6" />
    {cantos.map((c, i) => <path key={i} d={pathOf([olho, c], P)} stroke={OSSO} strokeWidth={1.4} opacity={0.6} />)}
    <path d={pathOf(cantos, P, true)} stroke={OSSO} strokeWidth={1.4} fill={OSSO} fillOpacity={0.06} opacity={0.8} />
    {[1, -1].map((sg) => <path key={sg} d={tubo(braco(sg), P, 0.17, 0.11)} fill={OSSO} />)}
    {(() => { const q = P(olho); return <circle cx={q.x} cy={q.y} r={0.08 * q.s} fill={OSSO} />; })()}
  </g>;
}

function Troncos() {
  const f = useCurrentFrame();
  const t = f / FPS;
  const k = ramp(f, 0, DUR, INOUT);
  const yaw = lerp(0.3, -0.42, k), alt = lerp(1.9, 2.7, k), raio = lerp(6.0, 6.9, k);
  const centro: V3 = [0, 1.15, 0];
  const cam = { pos: [Math.sin(yaw) * raio, alt, -Math.cos(yaw) * raio] as V3, target: centro, fov: 40 };
  const P = projector(cam);
  const sep = ramp(f, 1.0, 2.6, INOUT);
  const z3 = lerp(0, 0.9, sep), x3 = lerp(0, -1.55, sep), z1 = lerp(0, -0.7, sep), x1 = lerp(0, 1.55, sep);
  const sobe = lerp(0, 0.35, sep);
  const p3 = (u: number, v: number): V3 => [x3 + u, v + sobe, z3];
  const quadril: V3 = [0, 1.0, 0];
  const liga = (x: number, z: number): V3[] => [[x, 1.08 + sobe, z], [x * 0.5, 1.5 + sobe, z * 0.5], quadril];
  const curva = (pts: V3[]) => { const a = pts[0], b = pts[1], c = pts[2]; return Array.from({ length: 20 }, (_, i): V3 => { const s = i / 19, m = 1 - s;
    return [m * m * a[0] + 2 * m * s * b[0] + s * s * c[0], m * m * a[1] + 2 * m * s * b[1] + s * s * c[1], m * m * a[2] + 2 * m * s * b[2] + s * s * c[2]]; }); };
  const qq = P(quadril);
  const pulso = 1 + 0.15 * Math.sin(t * 4);
  const rot = ramp(f, 2.4, 3.0);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Luz P={P} at={[0, 1.4, 1.5]} r={6} op={0.12} />
        <Grade P={P} cam={cam} step={0.75} op={0.13} x0={-9} x1={9} z0={-7} z1={9} />
        <Poeira P={P} f={f} n={50} span={16} op={0.25} />
        {/* sombras no chão */}
        {[[0, 0], [x3, z3], [x1, z1]].map(([x, z], i) => { const q = P([x, 0, z]); return <ellipse key={i} cx={q.x} cy={q.y} rx={0.55 * q.s} ry={0.18 * q.s} fill={OSSO} opacity={i ? 0.05 * sep : 0.07} />; })}
        <Tronco3P P={P} pt={p3} op={1} />
        {curva(liga(x3, z3)).length && <path d={pathOf(curva(liga(x3, z3)), P)} stroke={MUSGO} strokeWidth={3} strokeDasharray="8 7" fill="none" opacity={sep} />}
        <Pernas P={P} pt={plano(0, 0)} />
        <path d={pathOf(curva(liga(x1, z1)), P)} stroke={MUSGO} strokeWidth={3} strokeDasharray="8 7" fill="none" opacity={sep} />
        <circle cx={qq.x} cy={qq.y} r={0.13 * qq.s * pulso} fill={MUSGO} />
        <circle cx={qq.x} cy={qq.y} r={0.24 * qq.s * pulso} fill="none" stroke={MUSGO} strokeWidth={2} opacity={0.6} />
        <Tronco1P P={P} x={x1} z={z1} op={sep} />
        <Label P={P} at={[x3, 2.75 + sobe, z3]} size={0.24} font="Montserrat" opacity={rot}>3ª PESSOA</Label>
        <Label P={P} at={[x1, 2.5, z1]} size={0.24} font="Montserrat" opacity={rot}>1ª PESSOA</Label>
        <Label P={P} at={[0, -0.32, -0.2]} size={0.15} opacity={0.85 * ramp(f, 3.0, 3.5)}>MESMAS PERNAS</Label>
      </svg>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="troncos" component={Troncos} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
