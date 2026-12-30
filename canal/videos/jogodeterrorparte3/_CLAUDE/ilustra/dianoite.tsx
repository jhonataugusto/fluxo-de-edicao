// dianoite: de dia o boneco coleta caixas sob o sol; de noite a lua sobe e os olhos aparecem no escuro. Câmera em órbita lenta.
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, FUNDO, Grade, Grao, INOUT, Label, Luz, MUSGO, OSSO, Poeira, V3, Vinheta, css, lerp, pathOf, projector, ramp, sec } from "./comum";

const DUR = 8;
const CORPO: V3[][] = [[[0, 1.55, 0], [0, 0.85, 0]], [[-0.45, 1.35, 0], [0, 1.45, 0], [0.45, 1.35, 0]], [[-0.25, 0, 0], [0, 0.85, 0], [0.25, 0, 0]],
  [[-0.45, 1.35, 0], [-0.55, 0.8, 0]], [[0.45, 1.35, 0], [0.55, 0.8, 0]]];
const CAIXAS = [-1.6, 0.2, 2.0];
const OLHOS: V3[] = [[-4.2, 1.1, 3.5], [3.6, 1.4, 4.2], [-1.8, 0.9, 5.0], [5.2, 1.0, 2.2], [-5.6, 1.5, 1.8], [1.0, 1.2, 5.6]];
const R = 5.2;
const noArco = (a: number): V3 => [R * Math.cos(a), R * Math.sin(a) * 0.9, 3];
const cubo = (x: number, s: number): V3[][] => {
  const a = s / 2, v = (i: number): V3 => [x + (i & 1 ? a : -a), i & 2 ? s : 0, (i & 4 ? a : -a)];
  return [[0, 1], [1, 3], [3, 2], [2, 0], [4, 5], [5, 7], [7, 6], [6, 4], [0, 4], [1, 5], [2, 6], [3, 7]].map(([i, j]) => [v(i), v(j)]);
};

function DiaNoite() {
  const f = useCurrentFrame();
  const t = f / FPS;
  const yaw = lerp(-0.3, 0.3, ramp(f, 0, DUR, INOUT));
  const cam = { pos: [Math.sin(yaw) * 9.5, 3.2 - 0.12 * t, -Math.cos(yaw) * 9.5] as V3, target: [0, 1.9, 1] as V3, fov: 42 };
  const P = projector(cam);
  const noite = ramp(f, 3.9, 4.6, INOUT);
  const sol = noArco(lerp(Math.PI * 0.8, -0.12, ramp(f, 0, 4.3, (x) => x)));
  const lua = noArco(lerp(Math.PI * 1.08, Math.PI * 0.42, ramp(f, 4.0, 8, (x) => x)));
  const qs = P(sol), ql = P(lua);
  const bx = lerp(-3.4, 2.9, ramp(f, 0.2, 3.8, INOUT));
  const passo = Math.sin(t * 9) * 0.12 * (1 - noite);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Luz P={P} at={sol} r={6} op={0.16 * (1 - noite)} />
        <Luz P={P} at={[bx, 1, 0]} r={5} op={0.05 + 0.07 * (1 - noite)} />
        <Grade P={P} cam={cam} step={1} op={0.1} x0={-12} x1={12} z0={-8} z1={10} />
        <Poeira P={P} f={f} n={60} span={20} op={0.25} />
        <path d={pathOf(Array.from({ length: 41 }, (_, i) => noArco((Math.PI * i) / 40)), P)} stroke={OSSO} strokeOpacity={0.22} strokeWidth={2} strokeDasharray="4 10" fill="none" />
        {qs.ok && <g opacity={1 - noite}>
          <circle cx={qs.x} cy={qs.y} r={0.42 * qs.s} fill={OSSO} />
          {Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 + t * 0.3;
            return <line key={i} x1={qs.x + Math.cos(a) * 0.58 * qs.s} y1={qs.y + Math.sin(a) * 0.58 * qs.s} x2={qs.x + Math.cos(a) * 0.8 * qs.s} y2={qs.y + Math.sin(a) * 0.8 * qs.s} stroke={OSSO} strokeWidth={3} strokeLinecap="round" />; })}
        </g>}
        {ql.ok && <g opacity={noite}>
          <circle cx={ql.x} cy={ql.y} r={0.4 * ql.s} fill={OSSO} />
          <circle cx={ql.x + 0.2 * ql.s} cy={ql.y - 0.08 * ql.s} r={0.36 * ql.s} fill={FUNDO} />
        </g>}
        {CAIXAS.map((x, i) => { const k = 1 - ramp(f, 0.2 + ((x + 3.4 - 0.5) / 6.3) * 3.6 - 0.25, 0.2 + ((x + 3.4 - 0.5) / 6.3) * 3.6 + 0.15);
          return <g key={i} opacity={k}>{cubo(x, 0.55 * (0.4 + 0.6 * k)).map((l, j) => <path key={j} d={pathOf(l, P)} stroke={OSSO} strokeWidth={2.5} fill="none" />)}</g>; })}
        {CAIXAS.map((_, i) => { const x = CAIXAS[i], k = ramp(f, 0.2 + ((x + 3.4 - 0.5) / 6.3) * 3.6, 0.2 + ((x + 3.4 - 0.5) / 6.3) * 3.6 + 0.3);
          return <g key={i} opacity={k}>{cubo(bx - 0.9, 0.3).map((l, j) => <path key={j} d={pathOf(l.map((p) => [p[0], p[1] + 0.32 * i, p[2]] as V3), P)} stroke={OSSO} strokeWidth={2} fill="none" />)}</g>; })}
        {CORPO.map((l, i) => <path key={i} d={pathOf(l.map((p) => [p[0] + bx + (i === 2 ? 0 : 0), p[1] + Math.abs(passo) * 0.3, p[2]] as V3), P)} stroke={OSSO} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" />)}
        {(() => { const q = P([bx, 1.75 + Math.abs(passo) * 0.3, 0]); return <circle cx={q.x} cy={q.y} r={0.2 * q.s} fill="none" stroke={OSSO} strokeWidth={6} />; })()}
        {OLHOS.map((o, i) => { const k = ramp(f, 4.7 + i * 0.42, 5.0 + i * 0.42); const pisca = Math.sin(t * 2.3 + i * 1.7) > 0.93 ? 0.15 : 1;
          return <g key={i} opacity={k * pisca}>{[-0.16, 0.16].map((d) => { const q = P([o[0] + d, o[1], o[2]]); return <circle key={d} cx={q.x} cy={q.y} r={0.1 * q.s} fill={MUSGO} />; })}</g>; })}
        <Label P={P} at={[0, 0.02, -2.2]} size={0.34} font="PlexMonoB" opacity={(1 - noite) * ramp(f, 0, 0.3)}>DIA · COLETA</Label>
        <Label P={P} at={[0, 0.02, -2.2]} size={0.34} font="PlexMonoB" opacity={noite}>NOITE · SOBREVIVE</Label>
      </svg>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="dianoite" component={DiaNoite} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
