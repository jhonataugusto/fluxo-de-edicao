// neblina: a neblina fazia o papel de céu (branca de dia, laranja de tarde, preta de noite); no fim ela abre e aparece o céu de verdade.
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, FUNDO, Grade, Grao, INOUT, Label, Luz, MUSGO, OSSO, Poeira, V3, Vinheta, css, lerp, pathOf, projector, ramp, sec } from "./comum";

const DUR = 8, R = 6.2, ZD = 4;
const h01 = (i: number) => { const x = Math.sin(i * 57.3 + 7.1) * 43758.5453; return x - Math.floor(x); };
const ARVORES: [number, number, number][] = [[-4.6, 2.6, 3.0], [-3.0, 1.2, 2.3], [-1.2, 2.8, 3.4], [1.5, 2.4, 2.9], [3.2, 1.0, 2.2], [4.8, 2.7, 3.2], [-5.6, 0.6, 2.0], [5.8, 0.4, 2.1]];
// estrelas dentro da silhueta do domo, logo atrás dele
const ESTRELAS = Array.from({ length: 90 }, (_, i) => { const a = h01(i) * Math.PI, r = Math.sqrt(h01(i + 200)) * (R - 0.4); return [r * Math.cos(a), 0.4 + r * Math.sin(a) * 0.92, ZD + 0.3, 0.02 + 0.035 * h01(i + 400)] as [number, number, number, number]; });
// meio domo: do ângulo a0 ao a1 (0 = direita, PI = esquerda), deslocado em x
const fatia = (a0: number, a1: number, dx: number): V3[] => [[dx, 0, ZD], ...Array.from({ length: 25 }, (_, i) => { const a = lerp(a0, a1, i / 24); return [dx + R * Math.cos(a), R * Math.sin(a), ZD] as V3; })];
const FASES = [["DIA", OSSO, FUNDO], ["TARDE", MUSGO, FUNDO], ["NOITE", "#060507", OSSO]];

function Neblina() {
  const f = useCurrentFrame();
  const t = f / FPS;
  const yaw = lerp(-0.24, 0.24, ramp(f, -0.5, DUR + 0.5, INOUT));
  const d = lerp(13.5, 11, ramp(f, 0, DUR, (x) => x));
  const cam = { pos: [Math.sin(yaw) * d, 2.6, -Math.cos(yaw) * d] as V3, target: [0, 2.9, ZD] as V3, fov: 42 };
  const P = projector(cam);
  const k1 = ramp(f, 1.6, 2.1, INOUT), k2 = ramp(f, 3.3, 3.8, INOUT);     // dia → tarde → noite
  const abre = ramp(f, 5.2, 6.8, INOUT);
  const dx = abre * 7.5, opD = 1 - 0.9 * abre;
  const lua = P([2.6, 4.3, ZD + 0.3]);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Luz P={P} at={[0, 2.5, ZD]} r={9} op={0.1} />
        <Grade P={P} cam={cam} step={1} op={0.1} x0={-14} x1={14} z0={-8} z1={10} />
        <g opacity={abre}>
          {ESTRELAS.map(([x, y, z, s], i) => { const q = P([x, y, z]); return <circle key={i} cx={q.x} cy={q.y} r={Math.max(1, s * q.s)} fill={OSSO} opacity={0.5 + 0.5 * Math.sin(t * 2 + i)} />; })}
          {lua.ok && <g><circle cx={lua.x} cy={lua.y} r={0.5 * lua.s} fill={OSSO} /><circle cx={lua.x + 0.24 * lua.s} cy={lua.y - 0.1 * lua.s} r={0.45 * lua.s} fill={FUNDO} /></g>}
        </g>
        {[[Math.PI / 2, Math.PI, -dx], [0, Math.PI / 2, dx]].map(([a0, a1, x], j) => <g key={j} opacity={opD}>
          {FASES.map(([, cor], i) => <path key={i} d={pathOf(fatia(a0, a1, x), P, true)} fill={cor} opacity={i === 0 ? 1 : i === 1 ? k1 : k2} />)}
          <path d={pathOf(fatia(a0, a1, x).slice(1), P)} stroke={OSSO} strokeOpacity={0.6} strokeWidth={2.5} fill="none" />
        </g>)}
        {FASES.map(([nome, , cor], i) => { const op = (i === 0 ? 1 - k1 : i === 1 ? k1 * (1 - k2) : k2) * (1 - ramp(f, 5.0, 5.4));
          return <Label key={i} P={P} at={[0, 4.6, ZD]} size={0.5} font="PlexMonoB" color={cor} opacity={op}>{nome}</Label>; })}
        {ARVORES.map(([x, z, h], i) => <g key={i}>
          <path d={pathOf([[x, 0, z], [x, h * 0.4, z]], P)} stroke={OSSO} strokeOpacity={0.7} strokeWidth={3} />
          <path d={pathOf([[x - h * 0.24, h * 0.3, z], [x, h, z], [x + h * 0.24, h * 0.3, z]], P, true)} stroke={OSSO} strokeOpacity={0.7} strokeWidth={2.5} fill={FUNDO} />
        </g>)}
        <Poeira P={P} f={f} n={60} span={20} op={0.25} />
        <Label P={P} at={[0, 0.02, -1.6]} size={0.4} font="PlexMonoB" opacity={ramp(f, 0, 0.4) * (1 - ramp(f, 5.0, 5.5))}>NEBLINA = CÉU FALSO</Label>
        <Label P={P} at={[0, 0.02, -1.6]} size={0.4} font="PlexMonoB" opacity={ramp(f, 5.8, 6.4)}>CÉU DE VERDADE</Label>
      </svg>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="neblina" component={Neblina} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
