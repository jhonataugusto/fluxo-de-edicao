// grill (~05:40): a IA entrevistando antes de construir o sistema de interagíveis. Perguntas e respostas reais do
// docs/features/interaction-base/grill.md (decisões 2, 3, 4 e 8), encurtadas.
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, FUNDO, Grade, Grao, INOUT, Label, Luz, MUSGO, OSSO, OUT, Poeira, Proj, V3, Vinheta, card, parcial, css, lerp, lerp3, pathOf, projector, ramp, sec } from "./comum";

const DUR = 7.0;
const NO: V3 = [3.2, 2.0, 3.0]; // a IA, ao fundo
const QA: [string, string][] = [
  ["Precisa de outra tecla além do E?", "Tudo no E"],
  ["Como escolher o objeto sem mira exata?", "Pré-seleção de perto"],
  ["O nome vem do próprio objeto?", "Sim, ele se descreve"],
  ["Levar dano interrompe a ação?", "Sim, e nada é gasto"],
];
const T0 = [0.25, 1.45, 2.65, 3.85];
const destino = (i: number): V3 => [-1.9 + i * 0.32, 3.15 - i * 1.02, -i * 0.45];
const TECLA: V3 = [3.0, 0.75, -1.2];

function Cartao({ P, i, f }: { P: Proj; i: number; f: number }) {
  const k = ramp(f, T0[i], T0[i] + 0.7, OUT);
  if (k <= 0) return null;
  const o = lerp3(NO, destino(i), k);
  const pt = card(o, lerp(0.5, 0.12, k));
  const w = 5.3, h = 0.95;
  const resp = ramp(f, T0[i] + 0.65, T0[i] + 0.9);
  const [q, a] = QA[i];
  const cw = 0.13 * a.length + 0.36;
  return <g opacity={Math.min(1, k * 1.5)}>
    <path d={pathOf([pt(-w / 2, -h / 2), pt(w / 2, -h / 2), pt(w / 2, h / 2), pt(-w / 2, h / 2)], P, true)} fill={FUNDO} fillOpacity={0.9} stroke={OSSO} strokeOpacity={0.3} strokeWidth={1.5} />
    <path d={pathOf([pt(-w / 2, -h / 2), pt(-w / 2, h / 2)], P)} stroke={OSSO} strokeWidth={4} />
    <Label P={P} at={pt(-w / 2 + 0.25, 0.2)} size={0.2} anchor="start" spacing={0.02}>{q}</Label>
    <g opacity={resp}>
      <path d={pathOf([pt(-w / 2 + 0.22, -0.38), pt(-w / 2 + 0.22 + cw, -0.38), pt(-w / 2 + 0.22 + cw, -0.05), pt(-w / 2 + 0.22, -0.05)], P, true)} fill={MUSGO} fillOpacity={0.25} stroke={MUSGO} strokeWidth={2} />
      <Label P={P} at={pt(-w / 2 + 0.4, -0.215)} size={0.21} font="Montserrat" anchor="start" spacing={0.01}>{a}</Label>
    </g>
  </g>;
}

function Grill() {
  const f = useCurrentFrame();
  const t = f / FPS;
  const k = ramp(f, 0, DUR, INOUT);
  const cam = { pos: [lerp(-0.6, 1.6, k), lerp(2.4, 2.0, k), lerp(-8.6, -9.6, k)] as V3, target: [lerp(-0.2, 0.7, k), 1.55, 0] as V3, fov: 42, roll: lerp(-0.02, 0.02, k) };
  const P = projector(cam);
  const qn = P(NO);
  const fala = T0.some((x) => t > x - 0.1 && t < x + 0.4);
  const fim = ramp(f, 5.1, 5.9, INOUT);
  const qt = P(TECLA), s = qt.s;
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Luz P={P} at={NO} r={5} op={0.14} />
        <Grade P={P} cam={cam} step={1} op={0.1} y={-0.6} x0={-14} x1={14} z0={-8} z1={12} />
        <Poeira P={P} f={f} n={70} span={22} op={0.25} />
        {/* a IA: núcleo com anéis que pulsam quando pergunta */}
        {[0.35, 0.6, 0.9].map((r, i) => <circle key={i} cx={qn.x} cy={qn.y} r={r * qn.s * (1 + (fala ? 0.08 * Math.sin(t * 14 + i) : 0))} fill="none" stroke={OSSO} strokeOpacity={0.5 - i * 0.13} strokeWidth={2} strokeDasharray={i === 2 ? "4 8" : undefined} transform={`rotate(${t * (20 + i * 15)} ${qn.x} ${qn.y})`} />)}
        <circle cx={qn.x} cy={qn.y} r={0.16 * qn.s} fill={OSSO} />
        <Label P={P} at={[NO[0], NO[1] - 1.25, NO[2]]} size={0.22} opacity={0.75 * ramp(f, 0, 0.4)}>IA</Label>
        {/* respostas convergem para a tecla E */}
        {QA.map((_, i) => { const d = destino(i), from: V3 = [d[0] + 2.75, d[1] - 0.2, d[2]];
          const mid: V3 = [lerp(from[0], TECLA[0], 0.5) + 0.4, lerp(from[1], TECLA[1], 0.3), lerp(from[2], TECLA[2], 0.5)];
          const pts = Array.from({ length: 20 }, (_, j): V3 => { const u = j / 19, m = 1 - u; return [m * m * from[0] + 2 * m * u * mid[0] + u * u * TECLA[0], m * m * from[1] + 2 * m * u * mid[1] + u * u * TECLA[1], m * m * from[2] + 2 * m * u * mid[2] + u * u * TECLA[2]]; });
          return <path key={i} d={pathOf(parcial(pts, ramp(f, 5.1 + i * 0.12, 5.8 + i * 0.12, INOUT), 2), P)} stroke={MUSGO} strokeWidth={2.5} fill="none" />; })}
        <g opacity={fim} transform={`translate(${qt.x} ${qt.y}) scale(${0.85 + 0.15 * fim}) translate(${-qt.x} ${-qt.y})`}>
          <rect x={qt.x - 0.5 * s} y={qt.y - 0.5 * s} width={s} height={s} rx={0.14 * s} fill={OSSO} />
          <rect x={qt.x - 0.5 * s} y={qt.y + 0.36 * s} width={s} height={0.14 * s} rx={0.07 * s} fill={FUNDO} opacity={0.25} />
          <text x={qt.x} y={qt.y + 0.02 * s} fontFamily="BigShoulders" fontSize={0.72 * s} fill={FUNDO} textAnchor="middle" dominantBaseline="middle">E</text>
        </g>
        {QA.map((_, i) => <Cartao key={i} P={P} i={i} f={f} />)}
      </svg>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="grill" component={Grill} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
