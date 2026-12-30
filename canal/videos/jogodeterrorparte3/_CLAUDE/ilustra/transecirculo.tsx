// transecirculo (bloco G): o minigame do transe. O círculo dela anda; o seu precisa ficar por cima para a barra encher. Perdeu o círculo: insta kill.
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, FUNDO, Grade, Grao, INOUT, Label, Luz, MUSGO, OSSO, Poeira, V3, Vinheta, css, lerp, pathOf, projector, ramp, sec } from "./comum";

const DUR = 9, PERDE = 6.3, MORTE = 7.6;
const dela = (t: number): V3 => [2.3 * Math.sin(0.9 * t), 2.55 + 0.9 * Math.sin(1.7 * t + 0.5), 0];

function TranseCirculo() {
  const f = useCurrentFrame();
  const t = f / FPS;
  const yaw = lerp(-0.3, 0.3, ramp(f, 0, DUR, INOUT));
  const cam = { pos: [Math.sin(yaw) * 8.5, 2.7 - 0.05 * t, -Math.cos(yaw) * 8.5] as V3, target: [0, 1.85, 0] as V3, fov: 42 };
  const P = projector(cam);
  const tm = Math.min(t, MORTE);
  const a = dela(tm), l = dela(tm - 0.15);
  const some = ramp(f, PERDE, MORTE, INOUT);
  const eu: V3 = [l[0] + 2.2 * some, l[1] - 1.0 * some, 0];
  const qa = P(a), qe = P(eu);
  const barra = t < PERDE ? 0.85 * ramp(f, 0.6, PERDE, INOUT) : 0.85 * (1 - some);
  const vivo = 1 - ramp(f, MORTE, MORTE + 0.15);
  const rastro = Array.from({ length: 60 }, (_, i) => dela(tm - 2 + (i / 59) * 2));
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Luz P={P} at={[0, 2, 0.5]} r={7} op={0.1} />
        <Grade P={P} cam={cam} step={1} op={0.1} x0={-10} x1={10} z0={-8} z1={8} />
        <Poeira P={P} f={f} n={50} span={16} op={0.2} />
        <g opacity={vivo}>
          <path d={pathOf(rastro, P)} stroke={MUSGO} strokeOpacity={0.35} strokeWidth={2} strokeDasharray="4 9" fill="none" />
          <circle cx={qa.x} cy={qa.y} r={0.55 * qa.s} fill="none" stroke={MUSGO} strokeWidth={6} />
          <circle cx={qe.x} cy={qe.y} r={0.38 * qe.s} fill="none" stroke={OSSO} strokeWidth={5} opacity={1 - 0.6 * some} />
          <Label P={P} at={[a[0], a[1] + 0.9, 0]} size={0.2} color={MUSGO} font="PlexMonoB">CÍRCULO DELA</Label>
          <Label P={P} at={[eu[0], eu[1] - 0.95, 0]} size={0.2} opacity={0.85}>SEU CÍRCULO</Label>
          <path d={pathOf([[-2, 0.42, 0], [2, 0.42, 0], [2, 0.22, 0], [-2, 0.22, 0]], P, true)} fill="none" stroke={OSSO} strokeOpacity={0.5} strokeWidth={2} />
          <path d={pathOf([[-2, 0.42, 0], [-2 + 4 * barra, 0.42, 0], [-2 + 4 * barra, 0.22, 0], [-2, 0.22, 0]], P, true)} fill={OSSO} />
          <Label P={P} at={[0, 0.02, -0.8]} size={0.2} font="PlexMonoB" opacity={0.8}>RESISTE</Label>
        </g>
        <Label P={P} at={[0, 2.1, 0]} size={1.5} font="BigShoulders" color={MUSGO} spacing={0.02} opacity={1 - vivo}>INSTA KILL</Label>
      </svg>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="transecirculo" component={TranseCirculo} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
