// guardioes: travessia do lado do dia (corrompidos: humano, garimpeiro, animal) para o lado da noite (guardiões das lendas).
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, FUNDO, Grade, Grao, INOUT, Label, Luz, MUSGO, OSSO, Poeira, Proj, V3, Vinheta, css, lerp, pathOf, projector, ramp, sec } from "./comum";

const DUR = 7;
const HUMANO: V3[][] = [[[0, 1.55, 0], [0, 0.85, 0]], [[-0.45, 1.35, 0], [0, 1.45, 0], [0.45, 1.35, 0]], [[-0.25, 0, 0], [0, 0.85, 0], [0.25, 0, 0]],
  [[-0.45, 1.35, 0], [-0.55, 0.8, 0]], [[0.45, 1.35, 0], [0.55, 0.8, 0]]];
// garimpeiro: o humano com chapéu e picareta
const GARIMPEIRO: V3[][] = [...HUMANO, [[-0.42, 1.98, 0], [0.42, 1.98, 0]], [[0.55, 0.8, 0], [0.95, 2.0, 0]], [[0.6, 1.85, 0], [0.95, 2.0, 0], [1.3, 1.8, 0]]];
const ANIMAL: V3[][] = [[[-0.8, 0.8, 0], [0.6, 0.8, 0], [1.0, 1.15, 0], [1.3, 1.05, 0]], [[-0.7, 0.8, 0], [-0.8, 0, 0]], [[-0.4, 0.8, 0], [-0.35, 0, 0]], [[0.3, 0.8, 0], [0.25, 0, 0]], [[0.55, 0.8, 0], [0.65, 0, 0]], [[-0.8, 0.8, 0], [-1.1, 0.5, 0]]];
// lendas: Mapinguari (grande, um olho), Mula (quadrúpede, fogo no lugar da cabeça), Saci (uma perna, gorro)
const MAPINGUARI: V3[][] = [[[-0.9, 0, 0], [-1.0, 1.6, 0], [-0.6, 2.7, 0], [0.6, 2.7, 0], [1.0, 1.6, 0], [0.9, 0, 0]], [[-1.0, 1.9, 0], [-1.6, 0.7, 0]], [[1.0, 1.9, 0], [1.6, 0.7, 0]], [[-0.4, 1.2, 0], [-0.2, 1.0, 0], [0, 1.2, 0], [0.2, 1.0, 0], [0.4, 1.2, 0]]];
const MULA: V3[][] = [[[-1.0, 1.3, 0], [0.7, 1.3, 0], [1.1, 1.9, 0]], [[-0.9, 1.3, 0], [-1.0, 0, 0]], [[-0.6, 1.3, 0], [-0.5, 0, 0]], [[0.4, 1.3, 0], [0.3, 0, 0]], [[0.65, 1.3, 0], [0.8, 0, 0]], [[-1.0, 1.3, 0], [-1.4, 0.6, 0]]];
const CHAMA: V3[] = [[0.9, 1.9, 0], [0.8, 2.4, 0], [1.05, 2.25, 0], [1.15, 2.9, 0], [1.35, 2.3, 0], [1.5, 2.45, 0], [1.35, 1.9, 0]];
const SACI: V3[][] = [[[0, 1.55, 0], [0, 0, 0]], [[-0.45, 1.35, 0], [0, 1.45, 0], [0.45, 1.35, 0]], [[-0.45, 1.35, 0], [-0.55, 0.8, 0]], [[0.45, 1.35, 0], [0.55, 0.8, 0]]];
const GORRO: V3[] = [[-0.24, 1.9, 0], [0.05, 2.45, 0], [0.4, 2.2, 0], [0.24, 1.9, 0]];
const em = (l: V3[], x: number): V3[] => l.map((p) => [p[0] + x, p[1], p[2]] as V3);
const Tracos = ({ P, ls, x, k, w = 5 }: { P: Proj; ls: V3[][]; x: number; k: number; w?: number }) =>
  <g opacity={k}>{ls.map((l, i) => <path key={i} d={pathOf(em(l, x), P)} stroke={OSSO} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />)}</g>;
const Cabeca = ({ P, x, k }: { P: Proj; x: number; k: number }) => { const q = P([x, 1.75, 0]); return <circle cx={q.x} cy={q.y} r={0.2 * q.s} fill="none" stroke={OSSO} strokeWidth={5} opacity={k} />; };

function Guardioes() {
  const f = useCurrentFrame();
  const t = f / FPS;
  const cx = lerp(-5.6, 5.9, ramp(f, -0.8, 7.6, INOUT));
  const cam = { pos: [cx * 1.15, 2.8, -10.5] as V3, target: [cx, 1.5, 0] as V3, fov: 42 };
  const P = projector(cam);
  const sol = P([-5.5, 4.3, 3]), lua = P([5.8, 4.3, 3]), olho = P([5.2, 2.2, 0]);
  const kn = (i: number) => ramp(f, 3.2 + i * 0.5, 3.8 + i * 0.5, INOUT);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Luz P={P} at={[-5.5, 2, 0]} r={8} op={0.13} />
        <Luz P={P} at={[5.5, 1.5, 0]} r={7} color={MUSGO} op={0.09} />
        <Grade P={P} cam={cam} step={1} op={0.1} x0={-16} x1={16} z0={-8} z1={10} />
        <Poeira P={P} f={f} n={70} cx={cx} span={22} op={0.25} />
        <path d={pathOf([[0, 0, 0], [0, 5.5, 0]], P)} stroke={OSSO} strokeOpacity={0.3} strokeWidth={2} strokeDasharray="6 10" />
        {sol.ok && <g><circle cx={sol.x} cy={sol.y} r={0.45 * sol.s} fill={OSSO} />
          {Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 + t * 0.3;
            return <line key={i} x1={sol.x + Math.cos(a) * 0.62 * sol.s} y1={sol.y + Math.sin(a) * 0.62 * sol.s} x2={sol.x + Math.cos(a) * 0.85 * sol.s} y2={sol.y + Math.sin(a) * 0.85 * sol.s} stroke={OSSO} strokeWidth={3} strokeLinecap="round" />; })}</g>}
        {lua.ok && <g><circle cx={lua.x} cy={lua.y} r={0.45 * lua.s} fill={OSSO} /><circle cx={lua.x + 0.22 * lua.s} cy={lua.y - 0.09 * lua.s} r={0.4 * lua.s} fill={FUNDO} /></g>}
        <Tracos P={P} ls={HUMANO} x={-7.6} k={1} /><Cabeca P={P} x={-7.6} k={1} />
        <Tracos P={P} ls={GARIMPEIRO} x={-5.3} k={1} /><Cabeca P={P} x={-5.3} k={1} />
        <Tracos P={P} ls={ANIMAL} x={-2.6} k={1} />
        <Tracos P={P} ls={SACI} x={2.2} k={kn(0)} /><Cabeca P={P} x={2.2} k={kn(0)} />
        <path d={pathOf(em(GORRO, 2.2), P, true)} fill={MUSGO} opacity={kn(0)} />
        <Tracos P={P} ls={MAPINGUARI} x={5.2} k={kn(1)} w={6} />
        <circle cx={olho.x} cy={olho.y} r={0.2 * olho.s} fill={MUSGO} opacity={kn(1)} />
        <Tracos P={P} ls={MULA} x={8.9} k={kn(2)} />
        <path d={pathOf(em(CHAMA, 8.9).map((p, i) => [p[0] + Math.sin(t * 7 + i * 1.3) * 0.05, p[1] + (i % 2 ? Math.sin(t * 9 + i) * 0.09 : 0), 0] as V3), P, true)} fill={MUSGO} opacity={kn(2)} />
        <Label P={P} at={[-5.2, 0.02, -2.0]} size={0.36} font="PlexMonoB">DIA · CORROMPIDOS</Label>
        <Label P={P} at={[5.7, 0.02, -2.0]} size={0.36} font="PlexMonoB" opacity={kn(0)}>NOITE · GUARDIÕES</Label>
      </svg>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="guardioes" component={Guardioes} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
