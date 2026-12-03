// p19 (~18:21): desenvolvimento das patrulhas, do acampamento e dos itens: mapa com a ronda tracejada em volta do acampamento.
import { Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, FUNDO, Grade, INOUT, Label, Luz, MUSGO, OSSO, Poeira, V3, lerp, parcial, pathOf, projector, ramp, sec } from "./comum";
import { Quadro } from "./pecas";

const DUR = 5.2;
const ronda = (a: number): V3 => [3.2 * Math.cos(a) + 0.4 * Math.sin(3 * a), 0.03, 2.2 * Math.sin(a) + 0.3 * Math.cos(2 * a)];
const ITENS: [number, number][] = [[-3.9, -1.4], [2.6, 2.7], [4.1, -1.9], [-2.2, 2.9]];

function P19() {
  const f = useCurrentFrame();
  const t = f / FPS, k = ramp(f, 0, DUR, INOUT);
  const ang = lerp(-0.5, 0.35, k);
  const cam = { pos: [Math.sin(ang) * 7.4, lerp(7.6, 6.4, k), -Math.cos(ang) * 7.4] as V3, target: [0, 0, 0.3] as V3, fov: 46 };
  const P = projector(cam);
  const laco = Array.from({ length: 97 }, (_, i) => ronda((i / 96) * 2 * Math.PI));
  const desenha = ramp(f, 0.3, 2.2, INOUT);
  const vigia = ronda(t * 1.1);
  // barraca (pirâmide) e fogueira no centro
  const tenda = (x: number, z: number, s: number) => {
    const b: V3[] = [[x - s, 0, z - s], [x + s, 0, z - s], [x + s, 0, z + s], [x - s, 0, z + s]], top: V3 = [x, s * 1.4, z];
    return <g key={`${x}${z}`}>{[0, 1, 2, 3].map((i) => <path key={i} d={pathOf([b[i], b[(i + 1) % 4], top], P, true)} fill={OSSO} opacity={0.35 + 0.15 * (i % 2)} stroke={OSSO} strokeOpacity={0.7} strokeWidth={1.5} />)}</g>;
  };
  const fogo = P([0.2, 0.05, -0.4]);
  const chama = 1 + 0.15 * Math.sin(t * 9) + 0.08 * Math.sin(t * 23);
  const vItens = (i: number) => ramp(f, 1.8 + i * 0.3, 2.3 + i * 0.3);
  return <Quadro>
    <Luz P={P} at={[0.2, 0.2, -0.4]} r={6} op={0.12} color={MUSGO} />
    <Grade P={P} cam={cam} step={1} op={0.12} x0={-14} x1={14} z0={-10} z1={10} />
    <Poeira P={P} f={f} n={50} span={20} op={0.2} />
    <path d={pathOf(parcial(laco, desenha, 4), P)} stroke={MUSGO} strokeWidth={4} strokeDasharray="14 10" fill="none" />
    {tenda(-0.9, 0.5, 0.55)}{tenda(0.9, 0.7, 0.45)}
    <ellipse cx={fogo.x} cy={fogo.y} rx={0.4 * fogo.s} ry={0.18 * fogo.s} fill={MUSGO} opacity={0.35} />
    <path d={`M${fogo.x - 0.18 * fogo.s} ${fogo.y}Q${fogo.x} ${fogo.y - 0.8 * chama * fogo.s} ${fogo.x + 0.18 * fogo.s} ${fogo.y}Z`} fill={OSSO} opacity={0.9} />
    {/* o vigia na ronda */}
    {desenha > 0.99 && (() => { const q = P(vigia); return <g>
      <circle cx={q.x} cy={q.y} r={0.24 * q.s} fill={MUSGO} opacity={0.3} />
      <circle cx={q.x} cy={q.y} r={0.13 * q.s} fill={OSSO} />
    </g>; })()}
    {/* itens */}
    {ITENS.map(([x, z], i) => { const q = P([x, 0.05, z]), o = vItens(i);
      return <g key={i} opacity={o}>
        <rect x={q.x - 0.22 * q.s} y={q.y - 0.22 * q.s} width={0.44 * q.s} height={0.44 * q.s} fill={FUNDO} stroke={OSSO} strokeWidth={2.5} transform={`rotate(45 ${q.x} ${q.y})`} />
        <circle cx={q.x} cy={q.y} r={0.07 * q.s} fill={OSSO} />
      </g>; })}
    <Label P={P} at={[0, 2.0, 0.6]} size={0.32} font="PlexMonoB" opacity={ramp(f, 0.6, 1.1)}>ACAMPAMENTO</Label>
    <Label P={P} at={[4.0, 0.05, 0.4]} anchor="start" size={0.3} font="PlexMonoB" color={MUSGO} opacity={ramp(f, 1.6, 2.1)}>PATRULHA</Label>
    <Label P={P} at={[-3.9, 0.05, -2.2]} size={0.3} font="PlexMonoB" opacity={ramp(f, 2.4, 2.9)}>ITENS</Label>
  </Quadro>;
}

registerRoot(() => <Composition id="p19" component={P19} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
