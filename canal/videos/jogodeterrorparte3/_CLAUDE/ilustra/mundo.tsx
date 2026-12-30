// mundo (bloco E): o inimigo usa o mundo como você. Três pontos no chão (bandagem, porta, baú); o jogador passa por eles,
// depois o inimigo faz o mesmo caminho. A câmera atravessa da esquerda para a direita.
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, FUNDO, Grade, Grao, INOUT, Label, Luz, MUSGO, OSSO, Proj, V3, Vinheta, css, lerp, pathOf, projector, ramp, sec } from "./comum";

const DUR = 8.0;
const PONTOS = [{ x: -4, nome: "BANDAGEM" }, { x: 0, nome: "PORTA" }, { x: 4, nome: "BAÚ" }];

function Icone({ P, x, nome, uso }: { P: Proj; x: number; nome: string; uso: number }) {
  const c = uso > 0 ? MUSGO : OSSO;
  if (nome === "BANDAGEM") {
    const w = 0.16 * P([x, 0.6, 0]).s;
    return <g>
      <path d={pathOf([[x - 0.35, 0.6, 0], [x + 0.35, 0.6, 0]], P)} stroke={c} strokeWidth={w} />
      <path d={pathOf([[x, 0.25, 0], [x, 0.95, 0]], P)} stroke={c} strokeWidth={w} />
    </g>;
  }
  if (nome === "PORTA") {
    const a = uso * 1.2;
    const fx = x - 0.4 + Math.cos(a) * 0.8, fz = -Math.sin(a) * 0.8;
    return <g>
      <path d={pathOf([[x - 0.4, 0, 0], [x - 0.4, 1.5, 0], [x + 0.4, 1.5, 0], [x + 0.4, 0, 0]], P)} stroke={OSSO} strokeOpacity={0.4} strokeWidth={2} fill="none" />
      <path d={pathOf([[x - 0.4, 0, 0], [x - 0.4, 1.5, 0], [fx, 1.5, fz], [fx, 0, fz]], P, true)} fill={FUNDO} stroke={c} strokeWidth={3} />
    </g>;
  }
  const tp = uso * 1.3, ty = 0.55 + Math.sin(tp) * 0.5, tz = 0.5 - Math.cos(tp) * 0.5;
  return <g>
    <path d={pathOf([[x - 0.5, 0, 0], [x - 0.5, 0.55, 0], [x + 0.5, 0.55, 0], [x + 0.5, 0, 0]], P, true)} fill={FUNDO} stroke={c} strokeWidth={3} />
    <path d={pathOf([[x - 0.5, 0.55, 0.5], [x + 0.5, 0.55, 0.5], [x + 0.5, ty, tz], [x - 0.5, ty, tz]], P, true)} fill={FUNDO} stroke={c} strokeWidth={3} />
  </g>;
}

function Mundo() {
  const f = useCurrentFrame();
  const t = f / FPS;
  const k = ramp(f, 0, DUR, INOUT);
  const cam = { pos: [lerp(-5, 5, k), 3.2, -6.5] as V3, target: [lerp(-3, 3, k), 0.6, 0.5] as V3, fov: 42, roll: -0.03 };
  const P = projector(cam);
  const fase2 = t > 3.85;
  const x = fase2 ? lerp(-6, 6, ramp(f, 3.9, 7.4, INOUT)) : lerp(-6, 6, ramp(f, 0.3, 3.8, INOUT));
  const q = P([x, 0.02, 1.2]);
  const s = 0.4 * q.s;
  const tri = [0, 2.4, 3.9].map((a) => `${q.x + Math.cos(a) * s * (a ? 0.7 : 1.3)},${q.y + Math.sin(a) * s * (a ? 0.7 : 1.3)}`).join(" ");
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Luz P={P} at={[cam.target[0], 0.6, 0]} r={7} op={0.09} />
        <Grade P={P} cam={cam} step={1} op={0.1} x0={-12} x1={12} z0={-6} z1={10} />
        <path d={pathOf([[-6, 0.02, 1.2], [6, 0.02, 1.2]], P)} stroke={OSSO} strokeOpacity={0.3} strokeWidth={2} strokeDasharray="4 10" />
        {PONTOS.map((p, i) => <g key={i}>
          <Icone P={P} x={p.x} nome={p.nome} uso={Math.max(0, Math.min(1, (x - p.x + 0.3) / 0.6))} />
          <Label P={P} at={[p.x, 0.02, -0.6]} size={0.2} font="PlexMonoB" opacity={0.85}>{p.nome}</Label>
        </g>)}
        {fase2 ? <polygon points={tri} fill={MUSGO} stroke={FUNDO} strokeWidth={3} /> : <circle cx={q.x} cy={q.y} r={0.28 * q.s} fill={OSSO} />}
        <Label P={P} at={[cam.target[0], 0.02, 2.7]} size={0.2} opacity={0.75}>{fase2 ? "O INIMIGO TAMBÉM" : "VOCÊ"}</Label>
      </svg>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="mundo" component={Mundo} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
