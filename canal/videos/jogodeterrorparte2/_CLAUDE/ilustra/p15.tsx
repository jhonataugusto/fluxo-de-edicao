// p15 (~15:31): mostrou ao chat como queria o som da TV na hora do jogo; o som chega na TV, e depois vêm muitos exemplos bons.
import { Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { Cantos, FPS, FUNDO, Grade, INOUT, Label, Luz, MUSGO, OSSO, OUT, Poeira, Proj, V3, card, lerp, lerp3, pathOf, projector, ramp, sec } from "./comum";
import { h01 } from "./cena";
import { Pt2, Quadro, rect } from "./pecas";

const DUR = 12.0;
const CHAT: V3 = [-3.6, 1.8, 0], TV: V3 = [3.4, 1.7, 0.6];

function Onda({ P, pt, u0, u1, v, amp, seed, t, cor = OSSO, op = 0.8 }: { P: Proj; pt: Pt2; u0: number; u1: number; v: number; amp: number; seed: number; t: number; cor?: string; op?: number }) {
  const n = 22;
  return <g>{Array.from({ length: n }, (_, i) => { const u = u0 + ((u1 - u0) * (i + 0.5)) / n;
    const a = amp * (0.25 + 0.75 * Math.abs(Math.sin(i * 0.7 + seed * 3 + t * 3 * (0.5 + h01(seed + i)))));
    return <path key={i} d={pathOf([pt(u, v - a), pt(u, v + a)], P)} stroke={cor} strokeOpacity={op} strokeWidth={Math.max(2, 0.05 * P(pt(u, v)).s)} strokeLinecap="round" />; })}</g>;
}

function P15() {
  const f = useCurrentFrame();
  const t = f / FPS;
  const ka = ramp(f, 0, 6, INOUT), kb = ramp(f, 5.4, 7.2, INOUT), kc = ramp(f, 7.2, 12, INOUT);
  const A = { pos: [lerp(-2.0, 0.4, ka), 2.6, -9.2] as V3, target: [lerp(-0.6, 0.6, ka), 1.6, 0.3] as V3 };
  const B = { pos: [lerp(-4.8, -3.4, kc), 2.9, lerp(-7.6, -8.4, kc)] as V3, target: [lerp(-2.8, -2.2, kc), 2.6, 0.6] as V3 };
  const cam = { pos: lerp3(A.pos, B.pos, kb), target: lerp3(A.target, B.target, kb), fov: 42 };
  const P = projector(cam);
  const ptC = card(CHAT, 0.25), ptT = card(TV, -0.25);
  const bolha = (i: number) => ramp(f, 0.2 + i * 0.4, 0.6 + i * 0.4, OUT);
  // ondas viajando do chat para a TV
  const viaja = ramp(f, 1.6, 2.2) * (1 - ramp(f, 6.5, 7.0));
  const arcos = Array.from({ length: 6 }, (_, i) => {
    const u = ((t * 0.35 + i / 6) % 1);
    const c = lerp3([CHAT[0] + 1.7, CHAT[1], CHAT[2] + 0.2], [TV[0] - 1.9, TV[1], TV[2]], u);
    const r = 0.35 + 0.25 * Math.sin(u * Math.PI);
    const pts = Array.from({ length: 13 }, (_, j): V3 => { const a = -0.9 + (1.8 * j) / 12; return [c[0] + r * Math.cos(a) * 0.4, c[1] + r * Math.sin(a), c[2]]; });
    return <path key={i} d={pathOf(pts, P)} stroke={MUSGO} strokeWidth={3} fill="none" opacity={viaja * Math.sin(u * Math.PI)} />;
  });
  const tocando = ramp(f, 2.6, 3.2);
  // exemplos: cartões em leque atrás do chat
  const leque = (i: number) => ramp(f, 7.0 + i * 0.45, 7.8 + i * 0.45, OUT);
  const escolhido = ramp(f, 10.0, 10.6);
  return <Quadro>
    <Luz P={P} at={[CHAT[0], CHAT[1], 1]} r={6} op={0.09} />
    <Luz P={P} at={[TV[0], TV[1], 1.5]} r={6} op={0.09 * (0.4 + tocando)} />
    <Grade P={P} cam={cam} step={1} op={0.1} x0={-14} x1={14} z0={-8} z1={12} />
    <Poeira P={P} f={f} n={70} span={24} op={0.25} />
    {/* exemplos */}
    {Array.from({ length: 5 }, (_, i) => {
      const k = leque(i); if (k <= 0) return null;
      const ang = -0.9 + i * 0.45;
      const o: V3 = [CHAT[0] + Math.sin(ang) * 3.6 * k, CHAT[1] + 2.0 * k + Math.cos(ang) * 0.4, CHAT[2] - 0.6 * k];
      const pt = card(o, ang * 0.35);
      const sel = i === 2 ? escolhido : 0;
      return <g key={i} opacity={k * (1 - 0.5 * escolhido * (i === 2 ? 0 : 1))}>
        <path d={rect(pt, P, -0.9, -0.45, 0.9, 0.45)} fill={FUNDO} stroke={sel > 0.5 ? MUSGO : OSSO} strokeOpacity={0.7} strokeWidth={2} />
        <Onda P={P} pt={pt} u0={-0.75} u1={0.75} v={0} amp={0.28} seed={i} t={t} cor={sel > 0.5 ? MUSGO : OSSO} op={0.75} />
      </g>;
    })}
    <Label P={P} at={[CHAT[0], CHAT[1] + 3.0, CHAT[2] - 0.6]} size={0.32} font="PlexMonoB" opacity={ramp(f, 8.0, 8.6)}>EXEMPLOS</Label>
    {/* o chat */}
    <path d={rect(ptC, P, -1.5, -1.6, 1.5, 1.6)} fill="#121014" stroke={OSSO} strokeOpacity={0.6} strokeWidth={2} />
    {[[-1.25, 0.95, 0.6, 1.2], [-0.4, 0.35, 1.25, 0.6], [-1.25, -0.4, 0.9, 0.0]].map(([u0, v0, u1, v1], i) =>
      <path key={i} d={rect(ptC, P, u0, v0, u1, v1)} fill={OSSO} opacity={(i === 1 ? 0.3 : 0.12) * bolha(i)} />)}
    <g opacity={bolha(3)}>
      <path d={rect(ptC, P, -1.25, -1.35, 1.25, -0.65)} fill={MUSGO} fillOpacity={0.18} stroke={MUSGO} strokeWidth={2} />
      <Onda P={P} pt={ptC} u0={-1.1} u1={1.1} v={-1.0} amp={0.22} seed={9} t={t} cor={MUSGO} op={0.9} />
    </g>
    <Label P={P} at={ptC(0, 1.95)} size={0.26} font="PlexMonoB" opacity={0.85}>CHAT</Label>
    {arcos}
    {/* a TV de tubo e o console */}
    <path d={rect(ptT, P, -1.6, -1.25, 1.6, 1.25)} fill="#18171B" stroke={OSSO} strokeOpacity={0.7} strokeWidth={2.5} />
    <path d={rect(ptT, P, -1.3, -0.95, 1.3, 0.95)} fill={OSSO} opacity={0.04 + 0.08 * tocando} />
    <Onda P={P} pt={ptT} u0={-1.0} u1={1.0} v={0} amp={0.45 * tocando + 0.02} seed={4} t={t} cor={OSSO} op={0.4 + 0.5 * tocando} />
    {[[-0.9, -1.25, -1.2, -1.6], [0.9, -1.25, 1.2, -1.6]].map(([a, b, c, d], i) => <path key={i} d={pathOf([ptT(a, b), ptT(c, d)], P)} stroke={OSSO} strokeOpacity={0.6} strokeWidth={3} />)}
    <path d={rect(card([TV[0] + 0.2, 0.25, TV[2] - 1.2], -0.25), P, -0.7, -0.18, 0.7, 0.18)} fill="#1A191D" stroke={OSSO} strokeOpacity={0.6} strokeWidth={2} />
    <Label P={P} at={ptT(0, 1.6)} size={0.26} font="PlexMonoB" opacity={0.85}>TV</Label>
    <Cantos P={P} pt={ptT} w={3.6} h={2.9} k={0.3} op={0.6 * tocando} color={MUSGO} />
  </Quadro>;
}

registerRoot(() => <Composition id="p15" component={P15} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
