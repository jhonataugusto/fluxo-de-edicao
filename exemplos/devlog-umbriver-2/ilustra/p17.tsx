// p17 (~17:03): uma UI nova do zero, a partir de referências de inventário (grade e maleta, genéricas) que viram a mochila nova.
import { Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { Cantos, FPS, FUNDO, Grade, INOUT, Label, Luz, MUSGO, OSSO, OUT, Poeira, Proj, V3, card, lerp, lerp3, pathOf, projector, ramp, sec } from "./comum";
import { Pt2, Quadro, rect } from "./pecas";

const DUR = 9.9;
const RA: V3 = [-3.9, 2.0, 0.6], RB: V3 = [3.9, 2.0, 0.6], MO: V3 = [0, 1.9, 0];

/** Itens genéricos num slot: 0 caixa, 1 frasco, 2 faca, 3 cartucho. */
function Item({ P, pt, u, v, s, tipo, cor = OSSO }: { P: Proj; pt: Pt2; u: number; v: number; s: number; tipo: number; cor?: string }) {
  const q = (a: number, b: number) => pt(u + a * s, v + b * s);
  const forma = [
    [q(-0.3, -0.25), q(0.3, -0.25), q(0.3, 0.2), q(-0.3, 0.2)],
    [q(-0.18, -0.3), q(0.18, -0.3), q(0.18, 0.1), q(0.07, 0.18), q(0.07, 0.32), q(-0.07, 0.32), q(-0.07, 0.18), q(-0.18, 0.1)],
    [q(-0.35, 0.3), q(-0.25, 0.32), q(0.25, -0.18), q(0.35, -0.32), q(0.18, -0.25)],
    [q(-0.1, -0.32), q(0.1, -0.32), q(0.1, 0.22), q(0, 0.32), q(-0.1, 0.22)],
  ][tipo % 4];
  return <path d={pathOf(forma, P, true)} fill={cor} opacity={0.85} />;
}

function Inventario({ P, pt, cols, rows, cel, itens, cor = OSSO }: { P: Proj; pt: Pt2; cols: number; rows: number; cel: number; itens: [number, number, number][]; cor?: string }) {
  const w = cols * cel, h = rows * cel;
  return <g>
    {Array.from({ length: cols * rows }, (_, i) => { const c = i % cols, r = Math.floor(i / cols), u = -w / 2 + c * cel, v = h / 2 - (r + 1) * cel;
      return <path key={i} d={rect(pt, P, u + 0.04, v + 0.04, u + cel - 0.04, v + cel - 0.04)} fill={FUNDO} stroke={cor} strokeOpacity={0.4} strokeWidth={1.5} />; })}
    {itens.map(([c, r, tp], i) => <Item key={i} P={P} pt={pt} u={-w / 2 + (c + 0.5) * cel} v={h / 2 - (r + 0.5) * cel} s={cel * 0.9} tipo={tp} cor={cor} />)}
  </g>;
}

function P17() {
  const f = useCurrentFrame();
  const k = ramp(f, 0, DUR, INOUT), junta = ramp(f, 4.4, 6.4, INOUT);
  const cam = { pos: [lerp(-2.0, 1.6, k), lerp(2.8, 2.3, k), lerp(-8.8, -7.6, junta)] as V3, target: [lerp(-0.2, 0.2, k), 2.1, 0.3] as V3, fov: 42 };
  const P = projector(cam);
  const vA = ramp(f, 0.2, 1.2, OUT), vB = ramp(f, 0.9, 1.9, OUT);
  // as referências se aproximam e somem enquanto a mochila nasce entre elas
  const oA = lerp3(RA, [-1.2, 1.9, 0.4], junta), oB = lerp3(RB, [1.2, 1.9, 0.4], junta);
  const ptA = card(oA, lerp(-0.3, 0, junta)), ptB = card(oB, lerp(0.3, 0, junta));
  const some = 1 - ramp(f, 5.6, 6.6);
  const nasce = ramp(f, 5.8, 7.0, OUT);
  const ptM = card(MO);
  return <Quadro>
    <Luz P={P} at={[0, 1.9, 1]} r={7} op={0.1} />
    <Grade P={P} cam={cam} step={1} op={0.1} x0={-14} x1={14} z0={-8} z1={12} />
    <Poeira P={P} f={f} n={70} span={22} op={0.25} />
    <g opacity={vA * some}>
      <path d={rect(ptA, P, -1.7, -1.3, 1.7, 1.3)} fill="#121014" stroke={OSSO} strokeOpacity={0.5} strokeWidth={2} />
      <Inventario P={P} pt={ptA} cols={5} rows={4} cel={0.55} itens={[[0, 0, 0], [1, 0, 1], [3, 1, 3], [2, 2, 2], [4, 3, 1], [0, 3, 3]]} />
      <Label P={P} at={ptA(0, 1.7)} size={0.24} font="PlexMonoB" opacity={0.85}>REFERÊNCIA</Label>
    </g>
    <g opacity={vB * some}>
      {/* maleta: alça + caixa com itens encaixados */}
      <path d={pathOf([ptB(-0.4, 1.0), ptB(-0.4, 1.3), ptB(0.4, 1.3), ptB(0.4, 1.0)], P)} stroke={OSSO} strokeOpacity={0.6} strokeWidth={4} fill="none" />
      <path d={rect(ptB, P, -1.7, -1.1, 1.7, 1.0)} fill="#121014" stroke={OSSO} strokeOpacity={0.6} strokeWidth={2.5} />
      <Inventario P={P} pt={(u, v) => ptB(u, v - 0.05)} cols={6} rows={3} cel={0.52} itens={[[0, 0, 2], [2, 0, 0], [3, 1, 1], [5, 2, 3], [1, 2, 0]]} />
      <Label P={P} at={ptB(0, 1.7)} size={0.24} font="PlexMonoB" opacity={0.85}>REFERÊNCIA</Label>
    </g>
    {/* a mochila nova */}
    <g opacity={nasce}>
      <path d={pathOf([ptM(-1.5, -1.5), ptM(1.5, -1.5), ptM(1.6, 1.0), ptM(0.9, 1.6), ptM(-0.9, 1.6), ptM(-1.6, 1.0)], P, true)} fill="#16151A" stroke={OSSO} strokeOpacity={0.7} strokeWidth={2.5} />
      <path d={pathOf([ptM(-0.5, 1.6), ptM(-0.4, 2.0), ptM(0.4, 2.0), ptM(0.5, 1.6)], P)} stroke={OSSO} strokeOpacity={0.6} strokeWidth={4} fill="none" />
      <Inventario P={P} pt={(u, v) => ptM(u, v - 0.2)} cols={5} rows={4} cel={0.5 * lerp(0.7, 1, nasce)} cor={OSSO}
        itens={[[0, 0, 1], [1, 0, 3], [2, 1, 2], [4, 1, 0], [3, 3, 1]]} />
      <Cantos P={P} pt={ptM} w={3.8} h={4.0} k={0.35} op={0.9 * ramp(f, 6.8, 7.4)} color={MUSGO} />
      <Label P={P} at={ptM(0, 2.5)} size={0.42} font="BigShoulders" color={MUSGO} spacing={0.08} opacity={ramp(f, 6.8, 7.4)}>MOCHILA</Label>
    </g>
  </Quadro>;
}

registerRoot(() => <Composition id="p17" component={P17} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
