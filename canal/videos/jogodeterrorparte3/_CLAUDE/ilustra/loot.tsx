// loot (bloco H): cada ponto de loot sorteia o item. O cubo gira (RNG) e para em COMUM ou RARO enquanto a câmera atravessa os pontos.
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, FUNDO, Grade, Grao, INOUT, Label, Luz, MUSGO, OSSO, Poeira, V3, Vinheta, css, lerp, pathOf, projector, ramp, sec } from "./comum";

const DUR = 7;
// x, z, segundo em que o sorteio para, raro?
const PONTOS: [number, number, number, boolean][] = [[-4.5, 0.4, 1.0, false], [-1.5, -0.3, 2.4, false], [1.5, 0.5, 3.8, true], [4.5, -0.2, 5.2, false]];
const ARESTAS = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];

function Loot() {
  const f = useCurrentFrame();
  const t = f / FPS;
  const k = ramp(f, 0.2, 6.2, INOUT);
  const cam = { pos: [lerp(-6, 5.5, k), 3.4 - 0.05 * t, -6.4] as V3, target: [lerp(-4.2, 4.2, k), 0.9, 0.3] as V3, fov: 42, roll: 0.02 };
  const P = projector(cam);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Luz P={P} at={[cam.target[0], 1, 0.5]} r={7} op={0.09} />
        <Grade P={P} cam={cam} step={1} op={0.1} x0={-14} x1={14} z0={-6} z1={10} />
        <Poeira P={P} f={f} n={60} span={24} op={0.2} />
        {PONTOS.map(([x, z, ti, raro], i) => {
          const saiu = ramp(f, ti, ti + 0.2), cor = saiu > 0 && raro ? MUSGO : OSSO;
          const ang = 5 * Math.min(t, ti) + i, cy = 1.25 + (saiu > 0 ? 0 : 0.08 * Math.sin(t * 5 + i)), h = 0.36;
          const v = [0, 1, 2, 3, 4, 5, 6, 7].map((n): V3 => {
            const lx = n % 4 === 0 || n % 4 === 3 ? -h : h, lz = n % 4 < 2 ? -h : h;
            return [x + lx * Math.cos(ang) - lz * Math.sin(ang), cy + (n < 4 ? -h : h), z + lx * Math.sin(ang) + lz * Math.cos(ang)];
          });
          const anel = Array.from({ length: 33 }, (_, n): V3 => [x + 0.75 * Math.cos((n / 32) * 6.2832), 0.02, z + 0.75 * Math.sin((n / 32) * 6.2832)]);
          return <g key={i}>
            {raro && <Luz P={P} at={[x, cy, z]} r={3} color={MUSGO} op={0.22 * saiu} />}
            <path d={pathOf(anel, P, true)} fill="none" stroke={cor} strokeOpacity={0.6} strokeWidth={2.5} />
            <path d={pathOf([[x, 0.02, z], [x, cy - h, z]], P)} stroke={OSSO} strokeOpacity={0.3} strokeWidth={2} strokeDasharray="4 8" />
            {ARESTAS.map(([a, b], n) => <path key={n} d={pathOf([v[a], v[b]], P)} stroke={cor} strokeWidth={saiu > 0 ? 5 : 3} strokeLinecap="round" strokeOpacity={saiu > 0 ? 1 : 0.6} />)}
            <Label P={P} at={[x, cy + 0.8, z]} size={0.17} opacity={0.75 * (1 - saiu)}>RNG</Label>
            {i === 0 && <Label P={P} at={[x, 0.02, z - 1.2]} size={0.2} font="PlexMonoB" opacity={1 - ramp(f, ti - 0.15, ti)}>PONTO DE LOOT</Label>}
            <Label P={P} at={[x, 0.02, z - 1.2]} size={0.22} font="PlexMonoB" color={cor} opacity={saiu}>{raro ? "RARO" : "COMUM"}</Label>
          </g>;
        })}
      </svg>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="loot" component={Loot} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
