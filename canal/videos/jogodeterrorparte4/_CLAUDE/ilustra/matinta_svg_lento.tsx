// matinta: a chefe que voa, desenhada em vetor a partir do modelo do jogo (clipe "pairar"); ilusões, telecinese e assobio
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { Cantos, FPS, FUNDO, Grade, Grao, INOUT, Label, Luz, OSSO, Poeira, V3, Vinheta, card, css, lerp, parcial, pathOf, projector, ramp, sec } from "./comum";
import { Corpo, Malha } from "./malha";
import hover from "./malhas/matinta_hover.json";

const DUR = 9, ROXO = "#8f6bc9", ALTO = 1.5;
const M = hover as Malha;

// pedra facetada: icosaedro com os vértices puxados ao acaso (sempre o mesmo)
const PEDRA: Malha = (() => {
  const g = (1 + Math.sqrt(5)) / 2;
  const v = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]];
  const f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  const q = v.flatMap((p, i) => { const r = 0.16 * (0.8 + 0.4 * Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1)) / Math.hypot(1, g); return [p[0] * r, p[1] * r + 0.2, p[2] * r]; });
  return { tris: f.map(([a, b, c]) => [a, c, b]), cor: f.map(() => "#9a9488"), quadros: [q] };
})();

function Cartao({ P, o, titulo, sub, k, cor = OSSO }: { P: ReturnType<typeof projector>; o: V3; titulo: string; sub: string; k: number; cor?: string }) {
  if (k <= 0) return null;
  const pt = card(o, 0);
  return <g opacity={k}>
    <path d={pathOf([pt(-0.95, -0.42), pt(0.95, -0.42), pt(0.95, 0.42), pt(-0.95, 0.42)], P, true)} fill={FUNDO} fillOpacity={0.85} stroke={OSSO} strokeOpacity={0.22} />
    <Cantos P={P} pt={pt} w={1.9} h={0.84} k={0.18} op={0.85} />
    <Label P={P} at={pt(0, 0.11)} size={0.19} font="PlexMonoB">{titulo}</Label>
    <Label P={P} at={pt(0, -0.17)} size={0.1} color={cor} opacity={0.85}>{sub}</Label>
  </g>;
}

const anel = (c: V3, r: number, n = 64): V3[] => Array.from({ length: n + 1 }, (_, i) => [c[0] + r * Math.cos((i / n) * 2 * Math.PI), c[1], c[2] + r * Math.sin((i / n) * 2 * Math.PI)]);

function Matinta() {
  const f = useCurrentFrame(), t = f / FPS;
  const yaw = lerp(-0.5, 0.35, ramp(f, 0, DUR, INOUT)), r = lerp(8.2, 6.8, ramp(f, 0, DUR, INOUT));
  const cam = { pos: [Math.sin(yaw) * r, 2.3 + 0.06 * t, Math.cos(yaw) * r] as V3, target: [0, 2.35, 0] as V3, fov: 40 };
  const P = projector(cam);
  const voo: V3 = [0, ALTO + 0.12 * Math.sin(t * 2.1), 0];
  const kIn = ramp(f, 0, 0.9, INOUT);
  // ilusões: entram aos 1,8 s dos lados, um pouco atrás
  const kIl = ramp(f, 1.8, 2.6, INOUT);
  const copias: V3[] = [[-2.3, ALTO - 0.1 + 0.12 * Math.sin(t * 2.1 + 1), -1.2], [2.3, ALTO - 0.1 + 0.12 * Math.sin(t * 2.1 + 2), -1.2]];
  // telecinese: 5 pedras giram em sentido horário e saem uma a uma a cada 0,3 s no alvo
  const alvo: V3 = [0.4, 1.0, 5.2];
  const kTk = ramp(f, 3.6, 4.0, INOUT);
  const pedras = [0, 1, 2, 3, 4].map((j) => {
    const sai = 5.0 + j * 0.3, a = -t * 2.6 + (j * 2 * Math.PI) / 5;
    const roda: V3 = [voo[0] + 1.3 * Math.cos(a), voo[1] + 0.3 + 0.15 * Math.sin(a * 2), voo[2] + 1.3 * Math.sin(a)];
    const u = Math.max(0, Math.min(1, (t - sai) / 0.45));
    return { p: (u > 0 ? [lerp(roda[0], alvo[0], u), lerp(roda[1], alvo[1], u), lerp(roda[2], alvo[2], u)] : roda) as V3, u, rastro: u > 0 && u < 1 ? roda : null, a };
  });
  // assobio: anéis no chão a partir de 6,4 s
  const kAs = ramp(f, 6.2, 6.8, INOUT);
  const q0 = P([0, 0, 0]);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Luz P={P} at={[0, 1.5, 0]} r={8} op={0.12} />
        <Luz P={P} at={[0, 2, 0]} r={4} color={ROXO} op={0.08 * (kIl + kAs)} />
        <Grade P={P} cam={cam} step={1} op={0.1} x0={-12} x1={12} z0={-10} z1={10} />
        <Poeira P={P} f={f} n={70} span={18} op={0.25} />
        {/* sombra e linha de altura: ela paira */}
        <ellipse cx={q0.x} cy={q0.y} rx={0.7 * q0.s} ry={0.18 * q0.s} fill="#000" opacity={0.45 * kIn} />
        <path d={pathOf(parcial([[0, 0, 0], [0, ALTO - 0.05, 0]], kIn), P)} stroke={OSSO} strokeOpacity={0.35} strokeDasharray="4 7" strokeWidth={1.5} fill="none" />
        {kAs > 0 && [0, 1, 2].map((j) => {
          const u = (Math.max(0, t - 6.4) * 0.6 + j / 3) % 1;
          return <path key={j} d={pathOf(anel([0, 0.02, 0], 0.6 + 6 * u), P, true)} stroke={ROXO} strokeWidth={2.4} strokeDasharray="10 8" fill="none" opacity={kAs * (1 - u)} />;
        })}
        {/* alvo: onde o jogador está */}
        <path d={pathOf(anel([alvo[0], 0.02, alvo[2]], 0.55, 48), P, true)} stroke={OSSO} strokeOpacity={0.5 * kTk} strokeDasharray="6 6" strokeWidth={2} fill="none" />
        <Label P={P} at={[alvo[0], 0.02, alvo[2] + 0.95]} size={0.16} opacity={0.6 * kTk}>VOCÊ</Label>
        {copias.map((c, j) => <Corpo key={j} m={M} P={P} cam={cam.pos} pos={c} yaw={j ? -0.35 : 0.35} t={t * 0.55 + 0.3 * j} cheio={false} linha={ROXO} op={kIl * (0.75 + 0.25 * Math.sin(t * 9 + j))} />)}
        <Corpo m={M} P={P} cam={cam.pos} pos={voo} escala={1.25} t={t * 0.55} op={kIn} />
        {kTk > 0 && pedras.map(({ p, u, rastro, a }, j) => u < 1 && <g key={j} opacity={kTk}>
          {rastro && <path d={pathOf([rastro, p], P)} stroke={ROXO} strokeWidth={2} strokeOpacity={0.7} strokeDasharray="3 6" fill="none" />}
          <Corpo m={PEDRA} P={P} cam={cam.pos} pos={[p[0], p[1] - 0.2, p[2]]} yaw={a * 1.7} linha={ROXO} facetas={0.6} />
        </g>)}
        <Cartao P={P} o={[-3.2, 3.9, -2.2]} titulo="ILUSÕES" sub="2 CÓPIAS DE PLASMA" k={kIl} cor={ROXO} />
        <Cartao P={P} o={[3.2, 3.9, -2.2]} titulo="TELECINESE" sub="5 PEDRAS · 14 M/S" k={kTk} cor={ROXO} />
        <Cartao P={P} o={[2.4, 1.0, 0.2]} titulo="ASSOBIO" sub="ZERA O FÔLEGO ATÉ 14 M" k={kAs} cor={ROXO} />
        <Label P={P} at={[-2.4, 0.02, 0.5]} size={0.26} font="PlexMonoB" opacity={ramp(f, 0.5, 1.1) * (1 - kAs)}>MATINTA PEREIRA</Label>
        <Label P={P} at={[-2.4, 0.02, 1.55]} size={0.13} opacity={0.6 * ramp(f, 0.9, 1.5) * (1 - kAs)}>CHEFE · PAIRA A 4,5 M</Label>
      </svg>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="matinta" component={Matinta} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
