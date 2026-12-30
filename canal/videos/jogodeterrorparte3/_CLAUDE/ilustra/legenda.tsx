// legenda (bloco J): a fala do NPC numa faixa escura no centro-baixo da tela. A tela flutua em perspectiva; a câmera orbita e aproxima.
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { Cantos, FPS, FUNDO, Grade, Grao, INOUT, Label, Luz, MUSGO, OSSO, Poeira, V3, Vinheta, card, css, lerp, parcial, pathOf, projector, ramp, sec } from "./comum";

const DUR = 6;

function Legenda() {
  const f = useCurrentFrame();
  const k = ramp(f, 0, DUR, INOUT);
  const yaw = lerp(-0.3, 0.22, k), d = lerp(10.2, 8.4, k);
  const cam = { pos: [Math.sin(yaw) * d, 2.7, -Math.cos(yaw) * d] as V3, target: [0, 1.9, 0] as V3, fov: 42 };
  const P = projector(cam);
  const T = card([0, 2.3, 0]);
  const cab = P(T(0, 0.75));
  const faixa = 2.6 * ramp(f, 0.5, 1.0, INOUT);
  const l1 = 1.9 * ramp(f, 1.2, 2.2, INOUT), l2 = 1.2 * ramp(f, 2.0, 3.0, INOUT);
  const aponta = ramp(f, 3.3, 3.8, INOUT);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Luz P={P} at={[0, 2.3, 0.5]} r={8} op={0.1} />
        <Grade P={P} cam={cam} step={1} op={0.1} x0={-10} x1={10} z0={-8} z1={8} />
        <Poeira P={P} f={f} n={50} span={16} op={0.2} />
        <path d={pathOf([T(-3.2, -1.8), T(3.2, -1.8), T(3.2, 1.8), T(-3.2, 1.8)], P, true)} fill={OSSO} fillOpacity={0.09} stroke={OSSO} strokeOpacity={0.3} />
        <Cantos P={P} pt={T} w={6.4} h={3.6} k={0.35} op={0.8} />
        <path d={pathOf([T(-0.95, -0.6), T(-0.8, 0.05), T(-0.25, 0.28), T(0.25, 0.28), T(0.8, 0.05), T(0.95, -0.6)], P)} fill="none" stroke={OSSO} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={cab.x} cy={cab.y} r={0.4 * cab.s} fill="none" stroke={OSSO} strokeWidth={5} />
        <path d={pathOf([T(-faixa, -1.4), T(faixa, -1.4), T(faixa, -0.9), T(-faixa, -0.9)], P, true)} fill="#000000" fillOpacity={0.85} />
        <path d={pathOf([T(-l1, -1.06), T(l1, -1.06)], P)} stroke={OSSO} strokeWidth={5} strokeLinecap="round" />
        <path d={pathOf([T(-l2, -1.25), T(l2, -1.25)], P)} stroke={OSSO} strokeWidth={5} strokeLinecap="round" strokeOpacity={0.7} />
        <path d={pathOf(parcial([[0, 0.05, -1.0], [0, 0.9, 0]], aponta), P)} stroke={MUSGO} strokeWidth={3} />
        <Label P={P} at={[0, 0.02, -1.5]} size={0.24} font="PlexMonoB" color={MUSGO} opacity={aponta}>FAIXA ESCURA</Label>
      </svg>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="legenda" component={Legenda} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
