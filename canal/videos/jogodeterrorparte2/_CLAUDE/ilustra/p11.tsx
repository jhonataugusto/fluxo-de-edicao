// p11 (~09:47): o soldado caído em ragdoll foi o bug mais investigado; a IA passou a lupa e achou a causa.
import { Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, Grade, INOUT, Label, Luz, MUSGO, OSSO, OUT, Poeira, V3, lerp, pathOf, projector, ramp, sec } from "./comum";
import { Boneco, Quadro } from "./pecas";

const DUR = 5.3;
const CAIDO: Record<string, V3> = {
  pe1: [-1.0, 0.1, 0.5], jo1: [-0.55, 0.1, 0.2], pe2: [-0.9, 0.1, -0.6], jo2: [-0.5, 0.1, -0.25], qu: [0, 0.12, 0], pe: [0.5, 0.12, 0.1],
  om1: [0.5, 0.12, 0.35], co1: [0.55, 0.1, 0.8], mao1: [0.25, 0.1, 1.1], om2: [0.48, 0.12, -0.15], co2: [0.85, 0.1, -0.4], mao2: [1.2, 0.1, -0.3], ca: [0.75, 0.15, 0.12],
};

function P11() {
  const f = useCurrentFrame();
  const t = f / FPS, k = ramp(f, 0, DUR, INOUT);
  const ang = lerp(-0.9, 0.5, k);
  const cam = { pos: [Math.sin(ang) * 3.4, lerp(3.6, 2.9, k), -Math.cos(ang) * 3.4] as V3, target: [0.1, 0.45, 0] as V3, fov: 40 };
  const P = projector(cam);
  // lupa: varre o corpo e para no quadril (a causa)
  const achou = ramp(f, 2.8, 3.4, OUT);
  const lx = lerp(-0.8 + 0.6 * Math.sin(t * 2.2), 0, achou), lz = lerp(0.6 * Math.cos(t * 1.7), 0, achou);
  const L: V3 = [lx, 0.9, lz], r = 0.55;
  const anel = Array.from({ length: 41 }, (_, i): V3 => [L[0] + r * Math.cos((i / 40) * 2 * Math.PI), L[1], L[2] + r * Math.sin((i / 40) * 2 * Math.PI)]);
  const cabo: V3[] = [[L[0] + r * 0.7, L[1], L[2] - r * 0.7], [L[0] + r * 1.9, L[1] + 0.1, L[2] - r * 1.9]];
  const brilho = ramp(f, 3.3, 3.8, OUT) * (1 - 0.3 * ramp(f, 4.6, 5.3));
  const q = P([0, 0.15, 0]);
  const raio = (a: number, l: number) => `M${q.x + Math.cos(a) * 0.18 * q.s} ${q.y + Math.sin(a) * 0.18 * q.s}L${q.x + Math.cos(a) * l * q.s} ${q.y + Math.sin(a) * l * q.s}`;
  return <Quadro>
    <Luz P={P} at={[0, 0, 0.5]} r={6} op={0.1} />
    <Grade P={P} cam={cam} step={0.5} op={0.12} x0={-8} x1={8} z0={-6} z1={6} />
    <Poeira P={P} f={f} n={50} span={14} op={0.2} />
    <Boneco P={P} pose={CAIDO} />
    <path d={pathOf(anel.map(([x, , z]) => [x, 0.02, z] as V3), P, true)} fill={OSSO} opacity={0.05} />
    <path d={pathOf(anel, P, true)} fill={OSSO} fillOpacity={0.07} stroke={OSSO} strokeWidth={5} />
    <path d={pathOf(cabo, P)} stroke={OSSO} strokeWidth={12} strokeLinecap="round" />
    <g opacity={brilho}>
      {Array.from({ length: 8 }, (_, i) => <path key={i} d={raio((i / 8) * 2 * Math.PI + t * 0.4, i % 2 ? 0.42 : 0.7)} stroke={MUSGO} strokeWidth={4} strokeLinecap="round" />)}
      <circle cx={q.x} cy={q.y} r={0.12 * q.s} fill={MUSGO} />
    </g>
    <Label P={P} at={[0, 1.75, 0]} size={0.24} font="PlexMonoB" color={MUSGO} opacity={brilho}>CAUSA</Label>
    <Label P={P} at={[-1.6, 0.05, 1.3]} size={0.2} font="PlexMonoB" opacity={0.7 * (1 - brilho)}>RAGDOLL</Label>
  </Quadro>;
}

registerRoot(() => <Composition id="p11" component={P11} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
