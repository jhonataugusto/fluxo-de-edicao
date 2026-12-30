// eigengrau (bloco F): a cor que se vê de olhos fechados (#16161D) ao lado do preto puro. O olho fecha, a câmera orbita e aproxima.
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { Cantos, FPS, FUNDO, Grade, Grao, INOUT, Label, Luz, MUSGO, OSSO, Poeira, V3, Vinheta, card, css, lerp, pathOf, projector, ramp, sec } from "./comum";

const DUR = 6;

function Eigengrau() {
  const f = useCurrentFrame();
  const k = ramp(f, 0, DUR, INOUT);
  const yaw = lerp(-0.3, 0.25, k), d = lerp(10.8, 8.8, k);
  const cam = { pos: [Math.sin(yaw) * d, 2.9, -Math.cos(yaw) * d] as V3, target: [0, 2.45, 0] as V3, fov: 42 };
  const P = projector(cam);
  const fecha = ramp(f, 0.3, 1.4, INOUT);
  const A = card([-1.8, 2.5, 0]), B = card([1.8, 2.5, 0]), O = card([0, 4.85, 0]);
  const quad = (pt: (u: number, v: number) => V3) => pathOf([pt(-1.4, -1.4), pt(1.4, -1.4), pt(1.4, 1.4), pt(-1.4, 1.4)], P, true);
  const lid = (h: number) => Array.from({ length: 21 }, (_, i) => { const u = -0.7 + i * 0.07; return O(u, h * (1 - (u / 0.7) ** 2)); });
  const iris = P(O(0, 0.06));
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Luz P={P} at={[1.8, 2.5, 0.5]} r={6} op={0.1} />
        <Grade P={P} cam={cam} step={1} op={0.1} x0={-10} x1={10} z0={-8} z1={8} />
        <Poeira P={P} f={f} n={50} span={16} op={0.2} />
        <path d={quad(A)} fill="#000000" stroke={OSSO} strokeOpacity={0.25} />
        <Cantos P={P} pt={A} w={2.8} h={2.8} k={0.3} op={0.5} />
        <path d={quad(B)} fill="#16161D" stroke={OSSO} strokeOpacity={0.35} />
        <Cantos P={P} pt={B} w={2.8} h={2.8} k={0.3} op={0.9} />
        <circle cx={iris.x} cy={iris.y} r={0.2 * iris.s} fill={OSSO} opacity={1 - fecha} />
        <path d={pathOf(lid(lerp(0.4, -0.22, fecha)), P)} stroke={OSSO} strokeWidth={5} strokeLinecap="round" fill="none" />
        <path d={pathOf(lid(-0.22), P)} stroke={OSSO} strokeWidth={5} strokeLinecap="round" fill="none" />
        <Label P={P} at={[-1.8, 0.72, 0]} size={0.2} opacity={0.6}>PRETO</Label>
        <Label P={P} at={[-1.8, 0.38, 0]} size={0.15} opacity={0.45}>#000000</Label>
        <Label P={P} at={[1.8, 0.68, 0]} size={0.3} font="PlexMonoB" opacity={ramp(f, 1.2, 1.9)}>EIGENGRAU</Label>
        <Label P={P} at={[1.8, 0.25, 0]} size={0.22} opacity={ramp(f, 1.8, 2.4)}>#16161D</Label>
        <path d={pathOf([[1.1, 0.02, 0], [lerp(1.1, 2.5, ramp(f, 2.2, 3.0, INOUT)), 0.02, 0]], P)} stroke={MUSGO} strokeWidth={4} />
      </svg>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="eigengrau" component={Eigengrau} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
