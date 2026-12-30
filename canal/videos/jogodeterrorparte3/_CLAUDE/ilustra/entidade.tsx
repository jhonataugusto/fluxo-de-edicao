// entidade: um anel no chão marca o campo que a entidade domina; os soldados dentro dele são tomados um a um. Câmera em órbita, descendo.
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, FUNDO, Grade, Grao, INOUT, Label, Luz, MUSGO, OSSO, Poeira, V3, Vinheta, css, lerp, parcial, pathOf, projector, ramp, sec } from "./comum";

const DUR = 8, R = 4.2;
const CORPO: V3[][] = [[[0, 1.55, 0], [0, 0.85, 0]], [[-0.45, 1.35, 0], [0, 1.45, 0], [0.45, 1.35, 0]], [[-0.25, 0, 0], [0, 0.85, 0], [0.25, 0, 0]],
  [[-0.45, 1.35, 0], [-0.55, 0.8, 0]], [[0.45, 1.35, 0], [0.55, 0.8, 0]]];
const SOLDADOS: [number, number][] = [[-3.2, 0.4], [-1.6, -0.6], [0, 0.8], [1.6, -0.5], [3.2, 0.5]];
const ARVORES: [number, number, number][] = [[-6.5, 3, 3.2], [-5.2, -1.5, 2.6], [6.2, 2.4, 3.4], [5.4, -2, 2.4], [-1.5, 6, 3.8], [3, 5.6, 3], [-7.5, 0.5, 2.8], [7.6, 0, 3]];
const anel = (r: number, y = 0.02): V3[] => Array.from({ length: 73 }, (_, i) => [r * Math.cos((i / 72) * Math.PI * 2 - Math.PI / 2), y, r * Math.sin((i / 72) * Math.PI * 2 - Math.PI / 2)] as V3);
const meridiano = (a: number): V3[] => Array.from({ length: 25 }, (_, i) => { const b = (i / 24) * Math.PI; return [R * Math.cos(b) * Math.cos(a), R * Math.sin(b) * 0.75, R * Math.cos(b) * Math.sin(a)] as V3; });

function Entidade() {
  const f = useCurrentFrame();
  const t = f / FPS;
  const yaw = lerp(-0.45, 0.3, ramp(f, 0, DUR, INOUT));
  const cam = { pos: [Math.sin(yaw) * 13, 5.6 - 0.25 * t, -Math.cos(yaw) * 13] as V3, target: [0, 1.5, 0.5] as V3, fov: 42 };
  const P = projector(cam);
  const ka = ramp(f, -0.4, 1.8, INOUT);
  const topo: V3 = [0, R * 0.75 + 1.0 + Math.sin(t * 1.4) * 0.08, 0];
  const qt = P(topo), ke = ramp(f, 0.8, 1.8);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Luz P={P} at={[0, 1.5, 0]} r={8} color={MUSGO} op={0.05 + 0.1 * ka} />
        <Grade P={P} cam={cam} step={1} op={0.1} x0={-12} x1={12} z0={-9} z1={10} />
        <Poeira P={P} f={f} n={60} span={20} op={0.25} />
        {ARVORES.map(([x, z, h], i) => <g key={i} opacity={0.38}>
          <path d={pathOf([[x, 0, z], [x, h, z]], P)} stroke={OSSO} strokeWidth={2.5} fill="none" />
          <path d={pathOf([[x - h * 0.22, h * 0.35, z], [x, h, z], [x + h * 0.22, h * 0.35, z]], P, true)} stroke={OSSO} strokeWidth={2} fill={FUNDO} />
        </g>)}
        {[0, 1, 2, 3].map((i) => <path key={i} d={pathOf(parcial(meridiano((i / 4) * Math.PI + t * 0.12), ramp(f, 1.0 + i * 0.25, 2.4 + i * 0.25, INOUT), 2), P)} stroke={MUSGO} strokeOpacity={0.4} strokeWidth={2} fill="none" />)}
        <path d={pathOf(parcial(anel(R), ka, 2), P)} stroke={MUSGO} strokeWidth={5} fill="none" />
        <path d={pathOf(anel(R + 0.35 + 0.1 * Math.sin(t * 2)), P, true)} stroke={MUSGO} strokeOpacity={0.3 * ka} strokeWidth={1.5} strokeDasharray="4 9" fill="none" />
        {SOLDADOS.map(([x, z], i) => { const k = ramp(f, 2.6 + i * 0.8, 3.1 + i * 0.8, INOUT); const qh = P([x, 1.75, z]);
          return <g key={i}>
            <path d={pathOf(parcial([topo, [x, 1.95, z]], k, 20), P)} stroke={MUSGO} strokeOpacity={0.55} strokeWidth={2} strokeDasharray="5 8" fill="none" />
            {[[OSSO, 1 - k], [MUSGO, k]].map(([cor, op]) => <g key={cor as string} opacity={op as number}>
              {CORPO.map((l, j) => <path key={j} d={pathOf(l.map((p) => [p[0] + x, p[1], p[2] + z] as V3), P)} stroke={cor as string} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />)}
              <circle cx={qh.x} cy={qh.y} r={0.2 * qh.s} fill="none" stroke={cor as string} strokeWidth={5} />
            </g>)}
          </g>; })}
        {qt.ok && <g opacity={ke}>
          <path d={`M${qt.x - 0.9 * qt.s} ${qt.y}Q${qt.x} ${qt.y - 0.7 * qt.s} ${qt.x + 0.9 * qt.s} ${qt.y}Q${qt.x} ${qt.y + 0.7 * qt.s} ${qt.x - 0.9 * qt.s} ${qt.y}Z`} fill={FUNDO} stroke={MUSGO} strokeWidth={4} />
          <circle cx={qt.x} cy={qt.y} r={0.2 * qt.s} fill={MUSGO} />
        </g>}
        <Label P={P} at={[0, 0.02, -R - 0.75]} size={0.36} font="PlexMonoB" opacity={ramp(f, 0, 0.4)}>CAMPO DA ENTIDADE</Label>
        <Label P={P} at={[0, 0.02, -R - 1.45]} size={0.27} color={MUSGO} opacity={ramp(f, 5.4, 6.0)}>CORPOS TOMADOS</Label>
      </svg>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="entidade" component={Entidade} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
