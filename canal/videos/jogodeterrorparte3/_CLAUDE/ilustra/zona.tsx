// zona: mapa visto de cima em perspectiva; o círculo da zona fecha em etapas até o ponto onde o chefe aparece. Câmera desce até lá.
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, FUNDO, Grade, Grao, INOUT, Label, Luz, MUSGO, OSSO, Poeira, V3, Vinheta, css, lerp, pathOf, projector, ramp, sec } from "./comum";

const DUR = 8, M = 6.5;
const FIM: [number, number] = [2.0, 1.4];
const h01 = (i: number) => { const x = Math.sin(i * 91.7 + 13.3) * 43758.5453; return x - Math.floor(x); };
const ARVORES = Array.from({ length: 46 }, (_, i) => [(h01(i) - 0.5) * 2 * (M - 0.5), (h01(i + 100) - 0.5) * 2 * (M - 0.5)] as [number, number]);
const RIO: V3[] = [[-M, 0.02, 2.5], [-3.5, 0.02, 3.4], [-1.5, 0.02, 1.2], [0.5, 0.02, -1.0], [1.5, 0.02, -3.5], [3.8, 0.02, -4.6], [M, 0.02, -4.0]];
const CASAS: [number, number][] = [[-3.6, -2.8], [-2.9, -3.4], [3.9, 3.6], [-4.4, 4.2]];
const JOGADORES: [number, number][] = [[-4.6, -3.6], [-3.2, 4.4], [4.8, -1.6]];
const circ = (c: [number, number], r: number, y = 0.03): V3[] => Array.from({ length: 73 }, (_, i) => [c[0] + r * Math.cos((i / 72) * Math.PI * 2), y, c[1] + r * Math.sin((i / 72) * Math.PI * 2)] as V3);
const CHEFE: V3[][] = [[[0, 2.0, 0], [0, 1.0, 0]], [[-0.7, 1.75, 0], [0, 1.85, 0], [0.7, 1.75, 0]], [[-0.4, 0, 0], [0, 1.0, 0], [0.4, 0, 0]], [[-0.7, 1.75, 0], [-0.9, 0.9, 0]], [[0.7, 1.75, 0], [0.9, 0.9, 0]],
  [[-0.2, 2.5, 0], [-0.5, 2.9, 0]], [[0.2, 2.5, 0], [0.5, 2.9, 0]]];

function Zona() {
  const f = useCurrentFrame();
  const t = f / FPS;
  // três fechamentos com pausa entre eles
  const k = (ramp(f, 0.3, 1.8, INOUT) + ramp(f, 2.4, 3.9, INOUT) + ramp(f, 4.5, 6.0, INOUT)) / 3;
  const c: [number, number] = [lerp(0, FIM[0], k), lerp(0, FIM[1], k)];
  const r = lerp(7.2, 1.1, k);
  const desce = ramp(f, -0.5, DUR + 0.5, INOUT);
  const yaw = lerp(-0.3, 0.2, desce);
  const cam = { pos: [Math.sin(yaw) * 11 + c[0] * 0.5, lerp(13.5, 6.2, desce), -Math.cos(yaw) * lerp(15, 10, desce)] as V3, target: [c[0] * 0.8, 0.3, c[1] * 0.8 - 1.8 * (1 - k)] as V3, fov: 42 };
  const P = projector(cam);
  const kc = ramp(f, 6.0, 6.7, INOUT);
  const B: V3 = [FIM[0], 0, FIM[1]], qh = P([B[0], 2.25, B[2]]);
  const borda: V3[] = [[-M, 0.02, -M], [M, 0.02, -M], [M, 0.02, M], [-M, 0.02, M]];
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Luz P={P} at={[c[0], 0.5, c[1]]} r={lerp(9, 4, k)} op={0.12} />
        <Luz P={P} at={[B[0], 1.2, B[2]]} r={3.5} color={MUSGO} op={0.22 * kc} />
        <Grade P={P} cam={cam} step={1} op={0.08} x0={-14} x1={14} z0={-12} z1={12} />
        <path d={pathOf(borda, P, true)} stroke={OSSO} strokeOpacity={0.6} strokeWidth={2.5} fill="none" />
        <path d={pathOf(RIO, P)} stroke={OSSO} strokeOpacity={0.4} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        {ARVORES.map(([x, z], i) => <path key={i} d={pathOf([[x - 0.14, 0, z], [x, 0.5, z], [x + 0.14, 0, z]], P, true)} stroke={OSSO} strokeOpacity={0.55} strokeWidth={1.5} fill={FUNDO} />)}
        {CASAS.map(([x, z], i) => <path key={i} d={pathOf([[x - 0.25, 0, z], [x - 0.25, 0.3, z], [x, 0.52, z], [x + 0.25, 0.3, z], [x + 0.25, 0, z]], P, true)} stroke={OSSO} strokeWidth={2} fill={FUNDO} />)}
        {/* fora da zona: o mapa escurece (anel grosso entre o círculo e bem além da borda) */}
        <path d={pathOf(circ(c, 20), P, true) + pathOf(circ(c, r).reverse(), P, true)} fill={FUNDO} fillOpacity={0.78} fillRule="evenodd" />
        <path d={pathOf(circ(c, r), P, true)} stroke={OSSO} strokeWidth={4} fill="none" />
        <path d={pathOf(circ(c, r + 0.3 + 0.08 * Math.sin(t * 3)), P, true)} stroke={OSSO} strokeOpacity={0.35} strokeWidth={1.5} strokeDasharray="4 9" fill="none" />
        {JOGADORES.map(([x, z], i) => { const kk = ramp(f, 0.3 + i * 0.3, 6.2, INOUT); const a = (i / 3) * Math.PI * 2 + 2.4;
          const p: V3 = [lerp(x, FIM[0] + 0.75 * Math.cos(a), kk), 0.1, lerp(z, FIM[1] + 0.75 * Math.sin(a), kk)], q = P(p);
          return <circle key={i} cx={q.x} cy={q.y} r={0.13 * q.s} fill={OSSO} />; })}
        <g opacity={kc}>
          {CHEFE.map((l, i) => <path key={i} d={pathOf(l.map((p) => [p[0] + B[0], p[1] * kc, p[2] + B[2]] as V3), P)} stroke={MUSGO} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" />)}
          <circle cx={qh.x} cy={qh.y} r={0.27 * qh.s} fill={FUNDO} stroke={MUSGO} strokeWidth={6} />
        </g>
        <Label P={P} at={[B[0], 3.5, B[2]]} size={0.42} font="PlexMonoB" color={MUSGO} opacity={ramp(f, 6.5, 7.0)}>CHEFE</Label>
        <Label P={P} at={[c[0], 0.02, c[1] - r - lerp(1.1, 0.75, k)]} size={lerp(0.62, 0.3, k)} font="PlexMonoB" opacity={ramp(f, 0, 0.4)}>A ZONA FECHA</Label>
        <Poeira P={P} f={f} n={50} span={22} op={0.2} />
      </svg>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="zona" component={Zona} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
