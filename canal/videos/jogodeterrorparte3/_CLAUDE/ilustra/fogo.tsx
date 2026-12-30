// fogo (bloco G): o bug do pós-processo. A chama da Mula era transparente e as árvores de trás apareciam brancas dentro dela; depois, chama opaca.
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, FUNDO, Grade, Grao, INOUT, Label, Luz, MUSGO, OSSO, Poeira, V3, Vinheta, card, css, lerp, pathOf, projector, ramp, sec } from "./comum";

const DUR = 7, FIX = 4.3;
type UV = [number, number];
const CORPO: UV[] = [[-0.9, 1.3], [0.65, 1.35], [1.0, 1.8], [1.18, 1.68], [0.9, 1.1], [0.7, 0.8], [-0.8, 0.8]];
const PERNAS: UV[][] = [[[-0.75, 0.8], [-0.85, 0]], [[-0.5, 0.8], [-0.45, 0]], [[0.45, 0.8], [0.4, 0]], [[0.7, 0.85], [0.8, 0]], [[-0.9, 1.3], [-1.2, 1.1], [-1.25, 0.6]]];
const CHAMA: UV[] = [[-0.3, 0], [-0.75, 0.6], [-0.5, 1.3], [-0.2, 1.7], [0, 2.5], [0.25, 1.7], [0.55, 1.3], [0.75, 0.6], [0.3, 0]];
// árvores atrás da Mula: x, z, altura
const ARV: V3[] = [[-3.5, 4, 5.5], [-1.6, 5.5, 6.5], [-0.2, 3.5, 5], [1.2, 5, 6.2], [2.4, 3.8, 5.4], [3.8, 5.2, 6.4], [5.2, 4.2, 5.2]];
const arvore = ([x, z, h]: V3): V3[] => [[x - 0.12, 0, z], [x - 0.12, h * 0.45, z], [x - 0.9, h * 0.45, z], [x - 0.35, h * 0.75, z], [x - 0.6, h * 0.75, z], [x, h, z],
  [x + 0.6, h * 0.75, z], [x + 0.35, h * 0.75, z], [x + 0.9, h * 0.45, z], [x + 0.12, h * 0.45, z], [x + 0.12, 0, z]];

function Fogo() {
  const f = useCurrentFrame();
  const t = f / FPS;
  const yaw = lerp(-0.35, 0.3, ramp(f, 0, DUR, INOUT));
  const cam = { pos: [0.6 + Math.sin(yaw) * 8.5, 3.5 - 0.05 * t, -Math.cos(yaw) * 8.5] as V3, target: [0.6, 2.1, 0] as V3, fov: 42 };
  const P = projector(cam);
  const pt = card([0, 0, 0]);
  const m = (l: UV[]) => l.map(([u, v]) => pt(u, v));
  const chama = pathOf(CHAMA.map(([u, v], i) => pt(1.09 + u + 0.05 * Math.sin(t * 6 + i * 1.3), 1.74 + v * (1 + 0.06 * Math.sin(t * 8)))), P, true);
  const fix = ramp(f, FIX, FIX + 0.5, INOUT);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs><clipPath id="chama"><path d={chama} /></clipPath></defs>
        <Luz P={P} at={[1.1, 2.8, 0.5]} r={6} color={MUSGO} op={0.06 + 0.1 * fix} />
        <Grade P={P} cam={cam} step={1} op={0.1} x0={-10} x1={10} z0={-8} z1={10} />
        <Poeira P={P} f={f} n={50} span={16} op={0.2} />
        {ARV.map((a, i) => <path key={i} d={pathOf(arvore(a), P)} fill="none" stroke={OSSO} strokeOpacity={0.22} strokeWidth={2} />)}
        <g clipPath="url(#chama)" opacity={1 - fix}>{ARV.map((a, i) => <path key={i} d={pathOf(arvore(a), P, true)} fill={OSSO} />)}</g>
        <path d={chama} fill={MUSGO} fillOpacity={fix} stroke={MUSGO} strokeWidth={4} strokeDasharray={fix > 0.5 ? undefined : "10 8"} />
        {PERNAS.map((l, i) => <path key={i} d={pathOf(m(l), P)} stroke={OSSO} strokeWidth={5} strokeLinecap="round" fill="none" />)}
        <path d={pathOf(m(CORPO), P, true)} fill={FUNDO} stroke={OSSO} strokeWidth={5} strokeLinejoin="round" />
        <Label P={P} at={[0.6, 0.02, -1.0]} size={0.26} font="PlexMonoB" opacity={ramp(f, 0.3, 0.7) * (1 - fix)}>FOGO TRANSPARENTE</Label>
        <Label P={P} at={[0.6, 0.02, -1.9]} size={0.17} opacity={0.7 * ramp(f, 2.0, 2.5) * (1 - fix)}>PÓS-PROCESSO</Label>
        <Label P={P} at={[0.6, 0.02, -1.0]} size={0.26} font="PlexMonoB" color={MUSGO} opacity={ramp(f, FIX + 0.3, FIX + 0.7)}>CORRIGIDO</Label>
      </svg>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="fogo" component={Fogo} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
