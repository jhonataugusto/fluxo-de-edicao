// corpo (bloco E): um corpo comum no centro e uma ficha por monstro ligada a ele. A câmera orbita enquanto as fichas acendem.
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { Cantos, FPS, FUNDO, Grade, Grao, INOUT, Label, Luz, MUSGO, OSSO, Poeira, V3, Vinheta, card, css, lerp, parcial, pathOf, projector, ramp, sec } from "./comum";

const DUR = 7.5;
const FICHAS = [["MULA", "VISÃO · TRANSE"], ["MAPINGUARI", "FORÇA · URRO"], ["SACI", "SOME · REAPARECE"], ["MATINTA", "ASSOBIO"], ["CURUPIRA", "RASTRO AO CONTRÁRIO"], ["CORPO-SECO", "SÓ OUVE"]];
// corpo de traços: tronco, ombros, pernas, braços
const CORPO: V3[][] = [[[0, 1.55, 0], [0, 0.85, 0]], [[-0.45, 1.35, 0], [0, 1.45, 0], [0.45, 1.35, 0]], [[-0.25, 0, 0], [0, 0.85, 0], [0.25, 0, 0]],
  [[-0.45, 1.35, 0], [-0.55, 0.8, 0]], [[0.45, 1.35, 0], [0.55, 0.8, 0]]];

function Corpo() {
  const f = useCurrentFrame();
  const t = f / FPS;
  const yaw = lerp(-0.28, 0.28, ramp(f, 0, DUR, INOUT));
  const cam = { pos: [Math.sin(yaw) * 9, 3.4 - 0.15 * t, -Math.cos(yaw) * 8] as V3, target: [0, 1.0, 0] as V3, fov: 42 };
  const P = projector(cam);
  const kc = ramp(f, 0.1, 1.0, INOUT);
  const qh = P([0, 1.75, 0]);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Luz P={P} at={[0, 1, 0]} r={7} op={0.12} />
        <Grade P={P} cam={cam} step={1} op={0.1} x0={-10} x1={10} z0={-8} z1={8} />
        <Poeira P={P} f={f} n={60} span={18} op={0.25} />
        {FICHAS.map(([nome, info], i) => {
          // duas colunas de três, atrás e dos lados do corpo, viradas para a câmera
          const o: V3 = [i < 3 ? -3.3 : 3.3, 2.5 - (i % 3) * 1.15, 1.2];
          const k = ramp(f, 1.2 + i * 0.75, 1.8 + i * 0.75, INOUT);
          const pt = card(o, 0);
          return <g key={i} opacity={k}>
            <path d={pathOf(parcial([[o[0] + (i < 3 ? 0.8 : -0.8), o[1], o[2]], [0, 1.2, 0]], k), P)} stroke={i === 5 ? MUSGO : OSSO} strokeOpacity={0.5} strokeWidth={2} strokeDasharray="5 8" fill="none" />
            <path d={pathOf([pt(-0.8, -0.45), pt(0.8, -0.45), pt(0.8, 0.45), pt(-0.8, 0.45)], P, true)} fill={FUNDO} stroke={OSSO} strokeOpacity={0.25} />
            <Cantos P={P} pt={pt} w={1.6} h={0.9} k={0.2} op={0.8} />
            <Label P={P} at={pt(0, 0.12)} size={0.2} font="PlexMonoB">{nome}</Label>
            <Label P={P} at={pt(0, -0.18)} size={0.11} color={i === 5 ? MUSGO : OSSO} opacity={0.75}>{info}</Label>
          </g>;
        })}
        {CORPO.map((l, i) => <path key={i} d={pathOf(parcial(l, kc), P)} stroke={OSSO} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" />)}
        <circle cx={qh.x} cy={qh.y} r={0.2 * qh.s} fill="none" stroke={OSSO} strokeWidth={6} opacity={kc} />
        <Label P={P} at={[0, 0.02, -0.9]} size={0.24} font="PlexMonoB" opacity={ramp(f, 0.6, 1.1)}>UM CORPO COMUM</Label>
        <Label P={P} at={[0, 0.02, -1.35]} size={0.15} opacity={0.6 * ramp(f, 5.5, 6.2)}>UMA FICHA POR MONSTRO</Label>
      </svg>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="corpo" component={Corpo} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
