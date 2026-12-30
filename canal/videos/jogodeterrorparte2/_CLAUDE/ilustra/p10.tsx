// p10 (~08:36): a mão saiu como um "alicate" (dois dedos grossos) e foi preciso corrigir à mão o que a IA devia ter feito.
import { Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { ERRO, FPS, Grade, INOUT, Label, Luz, MUSGO, OSSO, OUT, Poeira, Proj, V3, card, lerp, lerp3, pathOf, projector, ramp, sec, tubo } from "./comum";
import { Pt2, Quadro } from "./pecas";

const DUR = 5.7;
const A: V3 = [-2.6, 1.6, 0], B: V3 = [2.6, 1.6, 0];

/** Mão num cartão: palma + dedos (base u, comprimento, largura, ângulo). k = quanto dos dedos já cresceu. */
function Mao({ P, pt, dedos, cor, k }: { P: Proj; pt: Pt2; dedos: [number, number, number, number][]; cor: string; k: number }) {
  const palma = [pt(-0.55, -0.9), pt(0.55, -0.9), pt(0.6, 0.25), pt(-0.6, 0.25)];
  return <g>
    <path d={tubo([pt(0, -1.7), pt(0, -0.8)], P, 0.75, 0.9)} fill={cor} opacity={0.55} />
    <path d={pathOf(palma, P, true)} fill={cor} stroke={cor} strokeWidth={6} strokeLinejoin="round" />
    {dedos.map(([u, len, w, ang], i) => {
      const kk = Math.min(1, Math.max(0, k * 1.6 - i * 0.15));
      if (kk <= 0) return null;
      const v0 = i === 0 ? -0.35 : 0.2;
      const b = pt(u, v0), e = pt(u + Math.sin(ang) * len * kk, v0 + Math.cos(ang) * len * kk);
      return <path key={i} d={tubo([b, lerp3(b, e, 0.5), e], P, w, w * 0.8)} fill={cor} />;
    })}
  </g>;
}

function P10() {
  const f = useCurrentFrame();
  const k = ramp(f, 0, DUR, INOUT);
  const cam = { pos: [lerp(-4.0, 2.4, k), 2.3, lerp(-7.4, -6.8, k)] as V3, target: [lerp(-1.8, 1.2, k), 1.4, 0] as V3, fov: 42, roll: lerp(0.03, -0.03, k) };
  const P = projector(cam);
  const ptA = card(A, 0.2), ptB = card(B, -0.2);
  const certo = ramp(f, 2.2, 3.6, OUT);
  const seta = ramp(f, 1.6, 2.6, INOUT);
  const s0: V3 = [-0.9, 1.6, 0], s1: V3 = [0.9, 1.6, 0];
  return <Quadro>
    <Luz P={P} at={[A[0], A[1], 1]} r={5} op={0.07} color={ERRO} />
    <Luz P={P} at={[B[0], B[1], 1]} r={6} op={0.1} />
    <Grade P={P} cam={cam} step={1} op={0.1} x0={-14} x1={14} z0={-8} z1={10} />
    <Poeira P={P} f={f} n={60} span={22} op={0.25} />
    <Mao P={P} pt={ptA} cor={ERRO} k={ramp(f, 0.1, 1.0)} dedos={[[-0.6, 0.8, 0.42, -0.7], [0.15, 1.3, 0.85, 0.05]]} />
    <Label P={P} at={ptA(0, 2.0)} size={0.3} font="PlexMonoB" color={ERRO}>ALICATE</Label>
    <path d={pathOf([s0, lerp3(s0, s1, seta)], P)} stroke={OSSO} strokeOpacity={0.6} strokeWidth={3} strokeDasharray="8 8" />
    {seta > 0.95 && <path d={pathOf([[s1[0] - 0.25, s1[1] + 0.2, 0], s1, [s1[0] - 0.25, s1[1] - 0.2, 0]], P)} stroke={OSSO} strokeOpacity={0.6} strokeWidth={3} fill="none" />}
    <g opacity={certo}>
      <Mao P={P} pt={ptB} cor={OSSO} k={certo} dedos={[[-0.6, 0.75, 0.26, -0.8], [-0.4, 1.05, 0.22, -0.08], [-0.12, 1.2, 0.22, 0], [0.16, 1.1, 0.22, 0.05], [0.44, 0.85, 0.2, 0.15]]} />
      <Label P={P} at={ptB(0, 2.0)} size={0.3} font="PlexMonoB" color={MUSGO}>CORRIGIDA</Label>
    </g>
  </Quadro>;
}

registerRoot(() => <Composition id="p10" component={P10} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
