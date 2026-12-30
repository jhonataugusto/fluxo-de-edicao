// run: o ciclo do jogo num anel no chão: LOBBY → RUN de 30–40 min → RECOMPENSA → LOBBY. Um marcador percorre o anel; câmera em órbita.
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, FUNDO, Grade, Grao, INOUT, Label, Luz, MUSGO, OSSO, Poeira, V3, Vinheta, css, lerp, pathOf, projector, ramp, sec } from "./comum";

const DUR = 7, R = 3.4;
// ângulo 0 = frente (perto da câmera); o marcador anda no sentido horário visto de cima
const no = (a: number, r = R, y = 0.02): V3 => [-r * Math.sin(a), y, -r * Math.cos(a)];
const arco = (a0: number, a1: number, r = R): V3[] => Array.from({ length: 49 }, (_, i) => no(lerp(a0, a1, i / 48), r));
const T3 = (Math.PI * 2) / 3;
const ESTACOES = [{ a: 0, nome: "LOBBY" }, { a: T3, nome: "RUN · 30–40 MIN" }, { a: 2 * T3, nome: "RECOMPENSA" }];
// ícones no plano vertical do pino: casa, relógio (ponteiros), baú
const ICONES: [number, number][][][] = [
  [[[-0.4, 0], [-0.4, 0.45], [0, 0.8], [0.4, 0.45], [0.4, 0], [-0.4, 0]], [[-0.1, 0], [-0.1, 0.3], [0.1, 0.3], [0.1, 0]]],
  [[[0, 0.4], [0, 0.68]], [[0, 0.4], [0.2, 0.3]]],
  [[[-0.42, 0], [-0.42, 0.5], [0.42, 0.5], [0.42, 0], [-0.42, 0]], [[-0.42, 0.32], [0.42, 0.32]], [[0, 0.24], [0, 0.4]]],
];

function Run() {
  const f = useCurrentFrame();
  const t = f / FPS;
  const yaw = lerp(-0.32, 0.32, ramp(f, -0.5, DUR + 0.5, INOUT));
  const cam = { pos: [Math.sin(yaw) * 8.6, 4.3 - 0.1 * t, -Math.cos(yaw) * 8.6] as V3, target: [0, 0.55, 0] as V3, fov: 42 };
  const P = projector(cam);
  // o marcador para um instante em cada estação
  const am = T3 * (ramp(f, 0.4, 2.3, INOUT) + ramp(f, 2.8, 4.3, INOUT) + ramp(f, 4.8, 6.4, INOUT));
  const m = no(am, R, 0.12), qm = P(m);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Luz P={P} at={[0, 0.8, 0]} r={8} op={0.11} />
        <Luz P={P} at={m} r={2.2} color={MUSGO} op={0.22} />
        <Grade P={P} cam={cam} step={1} op={0.1} x0={-10} x1={10} z0={-8} z1={8} />
        <Poeira P={P} f={f} n={60} span={18} op={0.25} />
        <path d={pathOf(arco(0, Math.PI * 2), P, true)} stroke={OSSO} strokeOpacity={0.35} strokeWidth={3} fill="none" />
        {am > 0.01 && <path d={pathOf(arco(0, am), P)} stroke={MUSGO} strokeWidth={6} strokeLinecap="round" fill="none" />}
        {[0.5, 1.5, 2.5].map((k) => { const a = k * T3; // setas de sentido no meio de cada trecho
          return <path key={k} d={pathOf([no(a - 0.07, R - 0.22), no(a + 0.05, R), no(a - 0.07, R + 0.22)], P)} stroke={OSSO} strokeOpacity={0.6} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" />; })}
        {ESTACOES.map((e, i) => { const b = no(e.a), q = P(b);
          const ativo = Math.max(0, 1 - Math.abs(((am - e.a + Math.PI) % (Math.PI * 2)) - Math.PI) / 0.5);
          const qc = P([b[0], 0.4, b[2]]);
          return <g key={i}>
            <circle cx={q.x} cy={q.y} r={0.16 * q.s} fill={FUNDO} stroke={OSSO} strokeWidth={3} />
            {i === 1 && <circle cx={qc.x} cy={qc.y - 0.0 * qc.s} r={0.4 * qc.s} fill={FUNDO} stroke={ativo > 0.5 ? MUSGO : OSSO} strokeWidth={4} />}
            {ICONES[i].map((l, j) => <path key={j} d={pathOf(l.map(([u, v]) => [b[0] + u, v + (i === 1 ? 0 : 0.0), b[2]] as V3), P)} stroke={ativo > 0.5 ? MUSGO : OSSO} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill={j === 0 && i !== 1 ? FUNDO : "none"} />)}
            <Label P={P} at={i === 0 ? [0, 0.02, -R - 0.75] : [b[0], 1.3, b[2]]} size={i === 0 ? 0.32 : 0.28} font="PlexMonoB">{e.nome}</Label>
          </g>; })}
        {qm.ok && <circle cx={qm.x} cy={qm.y} r={0.2 * qm.s} fill={MUSGO} />}
      </svg>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="run" component={Run} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
