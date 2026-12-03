// p01 (03:42): a moldura era um placeholder: um substituto (xadrez) no lugar da textura final.
import { Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, Label, MUSGO, OSSO, FUNDO, V3, pathOf, projector, ramp, sec, lerp, lerp3, INOUT } from "./comum";
import { Palco, Seta, curva } from "./pk";

const DUR = 4.2;
/** Cubo de lado L em c; faces frente (-z), topo (+y) e lado (+x ou -x) em xadrez (ou só contorno). */
function Cubo({ P, c, L, xadrez, op = 1, cor = OSSO, dash, cx }: { cx: number; P: ReturnType<typeof projector>; c: V3; L: number; xadrez: boolean; op?: number; cor?: string; dash?: string }) {
  const h = L / 2, n = 4;
  const faces: ((u: number, v: number) => V3)[] = [
    (u, v) => [c[0] + (cx > c[0] ? h : -h), c[1] - h + v * L, c[2] - h + u * L],
    (u, v) => [c[0] - h + u * L, c[1] + h, c[2] - h + v * L],
    (u, v) => [c[0] - h + u * L, c[1] - h + v * L, c[2] - h],
  ];
  return <g opacity={op}>{faces.map((F, fi) => <g key={fi}>
    <path d={pathOf([F(0, 0), F(1, 0), F(1, 1), F(0, 1)], P, true)} fill={xadrez ? FUNDO : "none"} stroke={cor} strokeWidth={2} strokeDasharray={dash} strokeOpacity={xadrez ? 0.6 : 0.8} />
    {xadrez && Array.from({ length: n * n }, (_, i) => { const a = i % n, b = Math.floor(i / n); if ((a + b) % 2) return null;
      return <path key={i} d={pathOf([F(a / n, b / n), F((a + 1) / n, b / n), F((a + 1) / n, (b + 1) / n), F(a / n, (b + 1) / n)], P, true)} fill={cor} opacity={fi === 1 ? 0.85 : fi === 0 ? 0.45 : 0.75} />; })}
  </g>)}</g>;
}

function P01() {
  const f = useCurrentFrame(), t = f / FPS, k = ramp(f, 0, DUR, INOUT);
  const cam = { pos: [lerp(-3.0, 1.2, k), lerp(3.0, 2.4, k), lerp(-8.6, -8.0, k)] as V3, target: [lerp(-0.4, 0.5, k), 1.6, 0] as V3, fov: 42, roll: lerp(0.02, -0.015, k) };
  const P = projector(cam);
  const ALVO: V3 = [1.9, 1.2, 0], ORIG: V3 = [-2.2, 1.2, -0.3];
  const anda = ramp(f, 1.4, 2.6, INOUT);
  const c = lerp3(ORIG, ALVO, anda);
  const giro = Math.sin(t * 1.3) * 0.05;
  return (
    <Palco P={P} cam={cam} f={f} luz={[0.5, 1.4, 1]}>
      <Cubo P={P} c={ALVO} L={1.6} cx={cam.pos[0]} xadrez={false} cor={MUSGO} dash="8 8" op={ramp(f, 0.1, 0.6) * (1 - 0.6 * anda)} />
      <Label P={P} at={[ALVO[0], 2.55, ALVO[2]]} size={0.24} color={MUSGO} spacing={0.06} opacity={ramp(f, 0.3, 0.7) * (1 - anda)}>TEXTURA FINAL</Label>
      <Seta P={P} pts={curva([-1.1, 0.0, -0.4], [0, -0.35, -0.6], [1.0, 0.0, -0.4])} k={ramp(f, 0.8, 1.4) * (1 - ramp(f, 2.2, 2.6))} w={2} dash="6 8" />
      <Cubo cx={cam.pos[0]} P={P} c={[c[0], c[1] + giro, c[2]]} L={1.6} xadrez op={ramp(f, 0, 0.4)} />
      <Label P={P} at={[c[0], 2.55, c[2]]} size={0.3} font="BigShoulders" spacing={0.08} opacity={ramp(f, 0.2, 0.6)}>PLACEHOLDER</Label>
      <Label P={P} at={[ALVO[0], -0.1, ALVO[2] - 0.9]} size={0.42} font="BigShoulders" spacing={0.08} color={MUSGO} opacity={ramp(f, 2.6, 3.0)}>SUBSTITUTO</Label>
    </Palco>
  );
}

registerRoot(() => <Composition id="p01" component={P01} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
