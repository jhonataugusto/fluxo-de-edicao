// agua (bloco I): corte lateral do mergulho. ANTES, quem olha para cima vê as árvores de fora através da superfície; DEPOIS, a superfície é fosca.
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, FUNDO, Grade, Grao, INOUT, Label, Luz, MUSGO, OSSO, Poeira, V3, Vinheta, css, lerp, parcial, pathOf, projector, ramp, sec } from "./comum";

const DUR = 8, FIX = 4.2, S = 2.7;
// árvores na margem: x, altura
const ARV: [number, number][] = [[-3.4, 1.7], [-1.4, 2.1], [1.6, 1.9], [3.6, 1.6]];
/** Árvore no plano do corte; k = 1 acima da água, negativo = imagem vista de baixo. */
const arvore = (x: number, h: number, k: number): V3[] => ([[-0.07, 0], [-0.07, 0.35], [-0.55, 0.35], [-0.2, 0.68], [-0.38, 0.68], [0, 1], [0.38, 0.68], [0.2, 0.68], [0.55, 0.35], [0.07, 0.35], [0.07, 0]] as [number, number][])
  .map(([u, v]) => [x + u * h * 0.9, S + v * h * k, 0]);

function Agua() {
  const f = useCurrentFrame();
  const t = f / FPS;
  const yaw = lerp(-0.28, 0.28, ramp(f, 0, DUR, INOUT));
  const cam = { pos: [Math.sin(yaw) * 10.5, 3.2 - 0.05 * t, -Math.cos(yaw) * 10.5] as V3, target: [0, 2.3, 0] as V3, fov: 42 };
  const P = projector(cam);
  const fix = ramp(f, FIX, FIX + 0.6, INOUT);
  const b = 0.07 * Math.sin(t * 2);
  const j = (u: number, v: number): V3 => [u - 0.5, v + b, 0];
  const cab = P(j(0.1, 1.45));
  const olho = j(0.1, 1.45), alvo: V3 = [1.6, S + 1.5, 0], toca: V3 = [lerp(olho[0], alvo[0], (S - olho[1]) / (alvo[1] - olho[1])), S, 0];
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Luz P={P} at={[0, 2.2, 0.5]} r={8} op={0.09} />
        <Grade P={P} cam={cam} step={1} op={0.1} x0={-10} x1={10} z0={-8} z1={8} />
        <Poeira P={P} f={f} n={50} span={16} op={0.2} />
        <path d={pathOf([[-6, 0, 0], [6, 0, 0], [6, S, 0], [-6, S, 0]], P, true)} fill={OSSO} fillOpacity={0.04} />
        {ARV.map(([x, h], i) => <g key={i}>
          <path d={pathOf(arvore(x, h, 1), P)} fill="none" stroke={OSSO} strokeWidth={4} strokeLinejoin="round" opacity={lerp(1, 0.2, fix)} />
          <path d={pathOf(arvore(x, h, -0.55), P)} fill="none" stroke={OSSO} strokeWidth={2} strokeDasharray="5 7" opacity={0.45 * (1 - fix)} />
        </g>)}
        <path d={pathOf([[-6, S, 0], [6, S, 0]], P)} stroke={OSSO} strokeOpacity={0.5} strokeWidth={2} strokeDasharray="10 10" />
        <path d={pathOf(parcial([[-6, S, 0], [6, S, 0]], fix), P)} stroke={MUSGO} strokeWidth={12} />
        <path d={pathOf([olho, toca], P)} stroke={OSSO} strokeOpacity={0.7} strokeWidth={2.5} strokeDasharray="6 8" />
        <path d={pathOf([toca, alvo], P)} stroke={OSSO} strokeOpacity={0.7 * (1 - fix)} strokeWidth={2.5} strokeDasharray="6 8" />
        {[[j(0, 1.3), j(-0.9, 0.9)], [j(-0.9, 0.9), j(-1.5, 0.72)], [j(-0.9, 0.9), j(-1.45, 1.02)], [j(-0.15, 1.22), j(0.4, 1.0)]].map((l, i) =>
          <path key={i} d={pathOf(l, P)} stroke={OSSO} strokeWidth={6} strokeLinecap="round" />)}
        <circle cx={cab.x} cy={cab.y} r={0.19 * cab.s} fill={FUNDO} stroke={OSSO} strokeWidth={6} />
        <Label P={P} at={[0, 0.02, -1.3]} size={0.28} font="PlexMonoB" opacity={ramp(f, 0.2, 0.6) * (1 - ramp(f, FIX, FIX + 0.2))}>ANTES</Label>
        <Label P={P} at={[0, 0.02, -1.3]} size={0.28} font="PlexMonoB" color={MUSGO} opacity={ramp(f, FIX + 0.4, FIX + 0.8)}>DEPOIS · FOSCA</Label>
      </svg>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="agua" component={Agua} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
