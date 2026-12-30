// p18 (~17:25): sem entender muito de UI, partir de uma pronta já dá o rumo: a bússola gira e aponta para a UI pronta.
import { Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, FUNDO, Grade, INOUT, Label, Luz, MUSGO, OSSO, OUT, Poeira, V3, card, lerp, lerp3, parcial, pathOf, projector, ramp, sec } from "./comum";
import { Quadro, rect } from "./pecas";

const DUR = 5.4;
const C: V3 = [-2.6, 0.05, 0], UI: V3 = [3.0, 1.8, 2.2];

function P18() {
  const f = useCurrentFrame();
  const t = f / FPS, k = ramp(f, 0, DUR, INOUT);
  const cam = { pos: [lerp(-4.4, -1.0, k), lerp(4.6, 3.4, k), lerp(-6.4, -7.6, k)] as V3, target: [lerp(-1.2, 0.4, k), 1.3, 1.0] as V3, fov: 44 };
  const P = projector(cam);
  // agulha: gira perdida e assenta na direção da UI, com um leve balanço
  const alvo = Math.atan2(UI[2] - C[2], UI[0] - C[0]);
  const ass = ramp(f, 1.2, 2.4, OUT);
  const ang = lerp(t * 5.5 + 1.0, alvo + 0.08 * Math.sin(t * 6) * (1 - ramp(f, 2.4, 3.4)), ass);
  const R = 1.3;
  const circ = (r: number, y = 0.05) => Array.from({ length: 49 }, (_, i): V3 => [C[0] + r * Math.cos((i / 48) * 2 * Math.PI), y, C[2] + r * Math.sin((i / 48) * 2 * Math.PI)]);
  const at = (fw: number, sd: number): V3 => [C[0] + Math.cos(ang) * fw - Math.sin(ang) * sd, 0.12, C[2] + Math.sin(ang) * fw + Math.cos(ang) * sd];
  const marcas = Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 2 * Math.PI, r0 = i % 4 ? R * 0.88 : R * 0.78;
    return <path key={i} d={pathOf([[C[0] + r0 * Math.cos(a), 0.06, C[2] + r0 * Math.sin(a)], [C[0] + R * 0.97 * Math.cos(a), 0.06, C[2] + R * 0.97 * Math.sin(a)]], P)} stroke={OSSO} strokeOpacity={0.6} strokeWidth={2} />; });
  const rumo = ramp(f, 2.4, 3.6, INOUT);
  const pts: V3[] = [at(R * 1.05, 0), [0.4, 0.05, 1.4], [UI[0] - 1.4, 0.05, UI[2] - 0.2], [UI[0] - 1.4, 0.8, UI[2] - 0.2]];
  const ptU = card(UI, -0.4);
  const vUI = ramp(f, 0.4, 1.4, OUT), ok = ramp(f, 3.4, 4.0);
  return <Quadro>
    <Luz P={P} at={[C[0], 0.5, C[2]]} r={5} op={0.1} />
    <Luz P={P} at={[UI[0], UI[1], UI[2] + 1]} r={5} op={0.08 * (0.4 + ok)} />
    <Grade P={P} cam={cam} step={1} op={0.1} x0={-14} x1={14} z0={-8} z1={12} />
    <Poeira P={P} f={f} n={60} span={18} op={0.25} />
    {/* bússola */}
    <path d={pathOf(circ(R), P, true)} fill="#16151A" stroke={OSSO} strokeOpacity={0.8} strokeWidth={3} />
    <path d={pathOf(circ(R * 0.7, 0.06), P, true)} fill="none" stroke={OSSO} strokeOpacity={0.2} strokeWidth={1.5} />
    {marcas}
    <path d={pathOf([at(R * 0.85, 0), at(0, 0.13), at(0, -0.13)], P, true)} fill={MUSGO} />
    <path d={pathOf([at(-R * 0.7, 0), at(0, 0.13), at(0, -0.13)], P, true)} fill={OSSO} opacity={0.7} />
    {(() => { const q = P([C[0], 0.14, C[2]]); return <circle cx={q.x} cy={q.y} r={0.08 * q.s} fill={FUNDO} stroke={OSSO} strokeWidth={2} />; })()}
    {/* o rumo até a UI pronta */}
    <path d={pathOf(parcial(pts, rumo), P)} stroke={MUSGO} strokeWidth={3} strokeDasharray="10 8" fill="none" />
    <g opacity={vUI}>
      <path d={rect(ptU, P, -1.4, -1.0, 1.4, 1.0)} fill="#121014" stroke={ok > 0.5 ? MUSGO : OSSO} strokeOpacity={0.8} strokeWidth={2.5} />
      <path d={rect(ptU, P, -1.4, 0.75, 1.4, 1.0)} fill={OSSO} opacity={0.15} />
      {Array.from({ length: 8 }, (_, i) => { const u = -1.15 + (i % 4) * 0.6, v = 0.25 - Math.floor(i / 4) * 0.6;
        return <path key={i} d={rect(ptU, P, u, v - 0.22, u + 0.45, v + 0.22)} fill={OSSO} opacity={0.16} />; })}
      <Label P={P} at={ptU(0, 1.4)} size={0.28} font="PlexMonoB" color={ok > 0.5 ? MUSGO : OSSO}>UI PRONTA</Label>
    </g>
    <Label P={P} at={[C[0], 0.06, C[2] - R - 0.45]} size={0.24} font="PlexMonoB" opacity={0.75}>RUMO</Label>
  </Quadro>;
}

registerRoot(() => <Composition id="p18" component={P18} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
