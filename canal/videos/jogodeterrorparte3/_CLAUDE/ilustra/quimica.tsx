// quimica: cinco elementos em roda; as ligações acendem quando um reage com o outro (a "máquina de química"). Câmera em órbita.
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, FUNDO, Grade, Grao, INOUT, Label, Luz, MUSGO, OSSO, Poeira, V3, Vinheta, css, lerp, lerp3, parcial, pathOf, projector, ramp, sec } from "./comum";

const DUR = 9, CY = 2.75, R = 1.95, RN = 0.52;
const NOMES = ["FOGO", "ÁGUA", "GELO", "ELETRICIDADE", "VENTO"];
const no = (i: number): V3 => { const a = Math.PI / 2 - (i / 5) * Math.PI * 2; return [R * Math.cos(a), CY + R * Math.sin(a), 0]; };
// ícones em coordenadas do nó (u, v), traço aberto
const ICONES: [number, number][][][] = [
  [[[-0.2, -0.25], [-0.26, 0.02], [-0.1, -0.05], [0, 0.3], [0.12, -0.02], [0.24, 0.08], [0.2, -0.25], [-0.2, -0.25]]],
  [[[0, 0.3], [-0.2, -0.05], [-0.14, -0.22], [0, -0.28], [0.14, -0.22], [0.2, -0.05], [0, 0.3]]],
  [[[0, -0.3], [0, 0.3]], [[-0.26, -0.15], [0.26, 0.15]], [[-0.26, 0.15], [0.26, -0.15]]],
  [[[0.1, 0.3], [-0.14, 0.02], [0.06, 0.02], [-0.1, -0.3]]],
  [[[-0.28, 0.14], [-0.1, 0.22], [0.08, 0.08], [0.26, 0.16]], [[-0.28, -0.04], [-0.1, 0.04], [0.08, -0.1], [0.26, -0.02]], [[-0.28, -0.22], [-0.1, -0.14], [0.08, -0.28], [0.26, -0.2]]],
];
const REACOES = [[0, 2], [2, 4], [4, 1], [1, 3], [3, 0]]; // pentagrama: cada reação parte de onde a anterior chegou

function Quimica() {
  const f = useCurrentFrame();
  const t = f / FPS;
  const yaw = lerp(-0.38, 0.38, ramp(f, -0.5, DUR + 0.5, INOUT));
  const cam = { pos: [Math.sin(yaw) * 9.5, 3.3 - 0.08 * t, -Math.cos(yaw) * 9.5] as V3, target: [0, 2.5, 0] as V3, fov: 42 };
  const P = projector(cam);
  const t0 = (k: number) => 1.2 + k * 1.5;
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Luz P={P} at={[0, CY, 0]} r={7} op={0.12} />
        <Grade P={P} cam={cam} step={1} op={0.1} x0={-10} x1={10} z0={-8} z1={8} />
        <Poeira P={P} f={f} n={60} span={18} op={0.25} />
        <path d={pathOf(Array.from({ length: 61 }, (_, i) => [R * Math.cos((i / 60) * Math.PI * 2), CY + R * Math.sin((i / 60) * Math.PI * 2), 0] as V3), P, true)} stroke={OSSO} strokeOpacity={0.18} strokeWidth={2} strokeDasharray="4 10" fill="none" />
        {REACOES.map(([a, b], k) => { const kk = ramp(f, t0(k), t0(k) + 0.9, INOUT); const A = no(a), B = no(b);
          const ini = lerp3(A, B, RN / (2 * R * Math.sin((2 * Math.PI) / 5))), fim = lerp3(B, A, RN / (2 * R * Math.sin((2 * Math.PI) / 5)));
          const q = P(lerp3(ini, fim, kk));
          return <g key={k}>
            <path d={pathOf(parcial([ini, fim], kk), P)} stroke={MUSGO} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.85} />
            {kk > 0 && kk < 1 && <circle cx={q.x} cy={q.y} r={0.09 * q.s} fill={MUSGO} />}
          </g>; })}
        {NOMES.map((nome, i) => { const c = no(i), q = P(c);
          // pulso: o nó acende quando uma reação chega nele
          const pulso = Math.max(...REACOES.map(([, b], k) => (b === i ? ramp(f, t0(k) + 0.8, t0(k) + 1.0) * (1 - ramp(f, t0(k) + 1.0, t0(k) + 1.9)) : 0)));
          const baixo = c[1] < CY;
          return <g key={i}>
            <circle cx={q.x} cy={q.y} r={RN * q.s} fill={FUNDO} stroke={OSSO} strokeWidth={3} />
            <circle cx={q.x} cy={q.y} r={(RN + 0.1 + 0.25 * (1 - pulso)) * q.s} fill="none" stroke={MUSGO} strokeWidth={4} opacity={pulso} />
            {ICONES[i].map((l, j) => <path key={j} d={pathOf(l.map(([u, v]) => [c[0] + u, c[1] + v, 0] as V3), P)} stroke={pulso > 0.3 ? MUSGO : OSSO} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />)}
            <Label P={P} at={[c[0], c[1] + (baixo ? -0.82 : 0.82), 0]} size={0.2} font="PlexMonoB">{nome}</Label>
          </g>; })}
        <Label P={P} at={[0, 0.02, -1.5]} size={0.34} font="PlexMonoB" opacity={ramp(f, 0, 0.4)}>CHEMISTRY ENGINE</Label>
      </svg>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="quimica" component={Quimica} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
