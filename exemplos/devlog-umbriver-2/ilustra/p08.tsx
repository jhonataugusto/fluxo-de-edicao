// p08 (07:25): dois modelos: corpo inteiro (terceira pessoa, o que os amigos veem) e só os braços (primeira pessoa, o que a sua câmera vê), com animações separadas.
import { Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, Label, MUSGO, OSSO, FUNDO, V3, card, pathOf, projector, ramp, sec, Proj } from "./comum";
import { Boneco, Cartao, Palco, trilha } from "./pk";

const DUR = 13;
type Pt2 = (u: number, v: number) => V3;

/** Trilha de animação: losangos de chave e uma agulha andando. */
function Trilho({ P, pt, y, t, fase, op }: { P: Proj; pt: Pt2; y: number; t: number; fase: number; op: number }) {
  const x0 = -1.3, x1 = 1.3, ag = x0 + (((t * 0.45 + fase) % 1) * (x1 - x0));
  const a = P(pt(ag, y + 0.22)), b = P(pt(ag, y - 0.22));
  return <g opacity={op}>
    <path d={pathOf([pt(x0, y), pt(x1, y)], P)} stroke={OSSO} strokeOpacity={0.3} strokeWidth={1.5} />
    {[0, 0.22, 0.5, 0.71, 1].map((u, i) => { const c = P(pt(x0 + u * (x1 - x0), y)), r = 0.07 * c.s;
      return <rect key={i} x={c.x - r} y={c.y - r} width={2 * r} height={2 * r} fill={i % 2 ? OSSO : MUSGO} transform={`rotate(45 ${c.x} ${c.y})`} />; })}
    <path d={`M${a.x} ${a.y}L${b.x} ${b.y}`} stroke={MUSGO} strokeWidth={2.5} />
  </g>;
}

function Olho({ P, at, s = 0.22 }: { P: Proj; at: V3; s?: number }) {
  const q = P(at), r = s * q.s;
  return <g><path d={`M${q.x - r} ${q.y}Q${q.x} ${q.y - r * 0.9} ${q.x + r} ${q.y}Q${q.x} ${q.y + r * 0.9} ${q.x - r} ${q.y}Z`} fill={FUNDO} stroke={OSSO} strokeWidth={2} />
    <circle cx={q.x - r * 0.2} cy={q.y} r={r * 0.32} fill={OSSO} /></g>;
}

function P08() {
  const f = useCurrentFrame(), t = f / FPS;
  const cam = trilha(t, [
    [0, [-5.6, 2.7, -8.0], [-3.2, 1.9, 0]],
    [5.2, [-3.6, 2.4, -8.2], [-2.6, 1.9, 0]],
    [6.8, [2.0, 2.6, -7.8], [3.0, 1.9, 0]],
    [9.8, [3.8, 2.4, -7.6], [3.4, 1.9, 0]],
    [11.0, [0.6, 3.0, -11.6], [0.2, 1.8, 0]],
    [DUR, [-0.4, 2.8, -11.2], [0, 1.8, 0]],
  ]);
  const P = projector(cam);
  const ptA = card([-3.2, 1.9, 0], 0.14), ptB = card([3.2, 1.9, 0], -0.14);
  const E = 1.05, bx = -0.35, by = -1.5;
  const passo = Math.sin(t * 5.5);
  const andar = { quadril: passo * 0.38, om: 0.1 - passo * 0.35, co: -0.35, om2: -0.1 + passo * 0.35, co2: -0.35 };
  const mira = { om: 1.0 + Math.sin(t * 2.2) * 0.06, co: 0.45, om2: 1.35 + Math.sin(t * 2.2 + 0.4) * 0.06, co2: 0.15 };
  const EB = 1.8, bxB = -0.75, byB = -2.05;
  const olhoB: Pt2 = (u, v) => ptB(bxB + u * EB, byB + v * EB);
  const fr = (v: number) => pathOf([olhoB(0.12, 1.9), olhoB(1.25, v)], P);
  const eB = ramp(f, 5.6, 6.2);
  return (
    <Palco P={P} cam={cam} f={f} luz={[0, 2, 1]}>
      <g opacity={ramp(f, 0, 0.5)}>
        <Cartao P={P} pt={ptA} w={3.0} h={4.0} borda={0.5} />
        <Boneco P={P} pt={ptA} x={bx} y={by} pose={andar} escala={E} />
        {[[-1.9, 1.2, -0.9], [-1.6, 0.4, -1.3]].map(([u, v, z], i) => <g key={i} opacity={ramp(f, 1.0 + i * 0.3, 1.4 + i * 0.3)}><Olho P={P} at={[-3.2 + 2.4 + i * 0.2 + u * 0, 1.9 + v, z] as V3} /></g>)}
        <Label P={P} at={ptA(0, 2.45)} size={0.3} font="BigShoulders" spacing={0.08}>TERCEIRA PESSOA</Label>
        <Label P={P} at={ptA(0, 1.6)} size={0.18} spacing={0.08} opacity={0.8 * ramp(f, 1.6, 2.0)}>O QUE OS AMIGOS VEEM</Label>
        <Trilho P={P} pt={ptA} y={-1.75} t={t} fase={0} op={ramp(f, 2.2, 2.6)} />
      </g>
      <g opacity={eB}>
        <Cartao P={P} pt={ptB} w={3.0} h={4.0} cor={MUSGO} borda={0.6} />
        <path d={fr(2.45)} stroke={MUSGO} strokeWidth={1.5} strokeDasharray="6 6" />
        <path d={fr(1.2)} stroke={MUSGO} strokeWidth={1.5} strokeDasharray="6 6" />
        <Boneco P={P} pt={ptB} x={bxB} y={byB} pose={mira} escala={EB} tronco={false} pernas={false} cabeca={false} />
        <circle cx={P(olhoB(0.12, 1.9)).x} cy={P(olhoB(0.12, 1.9)).y} r={0.09 * P(olhoB(0.12, 1.9)).s} fill={MUSGO} />
        <Label P={P} at={ptB(0, 2.45)} size={0.3} font="BigShoulders" spacing={0.08}>PRIMEIRA PESSOA</Label>
        <Label P={P} at={ptB(0, 1.6)} size={0.18} spacing={0.08} opacity={0.8 * ramp(f, 7.2, 7.6)}>O QUE A SUA CÂMERA VÊ</Label>
        <Trilho P={P} pt={ptB} y={-1.75} t={t} fase={0.4} op={ramp(f, 7.8, 8.2)} />
      </g>
      <Label P={P} at={[0, -0.6, -0.8]} size={0.34} font="BigShoulders" spacing={0.08} color={MUSGO} opacity={ramp(f, 11.0, 11.5)}>ANIMAÇÕES SEPARADAS</Label>
    </Palco>
  );
}

registerRoot(() => <Composition id="p08" component={P08} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
