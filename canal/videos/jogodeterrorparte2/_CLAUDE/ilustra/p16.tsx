// p16 (~16:17): começou a gerar sons e achou um sintetizador de pássaros: cada tecla solta uma onda e, depois, um pássaro.
import { Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, FUNDO, Grade, INOUT, Label, Luz, MUSGO, OSSO, Poeira, V3, lerp, pathOf, projector, ramp, sec } from "./comum";
import { h01 } from "./cena";
import { Quadro } from "./pecas";

const DUR = 11.5, NT = 12, TW = 0.42, X0 = -(NT * TW) / 2;
// sequência de teclas: (tecla, segundo)
const NOTAS: [number, number][] = Array.from({ length: 18 }, (_, i) => [Math.floor(h01(i + 20) * NT), 0.6 + i * 0.58]);
const PASSARO = 5.4; // a partir daqui as teclas soltam pássaros

function P16() {
  const f = useCurrentFrame();
  const t = f / FPS, k = ramp(f, 0, DUR, INOUT);
  const sobe = ramp(f, 5.0, 8.0, INOUT);
  const cam = { pos: [lerp(-3.4, 2.6, k), lerp(3.4, 2.2, sobe), lerp(-6.4, -7.6, sobe)] as V3, target: [lerp(-0.6, 0.6, k), lerp(0.7, 1.5, sobe), 0.6] as V3, fov: 44 };
  const P = projector(cam);
  const aperta = (i: number) => NOTAS.reduce((m, [n, s]) => (n === i && t >= s && t < s + 0.3 ? 1 : m), 0);
  const teclas = Array.from({ length: NT }, (_, i) => {
    const x = X0 + i * TW, d = aperta(i) * 0.06;
    const q = (dx: number, y: number, z: number): V3 => [x + dx, y - d, z];
    return <g key={i}>
      <path d={pathOf([q(0.02, 0.4, -0.6), q(TW - 0.02, 0.4, -0.6), q(TW - 0.02, 0.4, 0.8), q(0.02, 0.4, 0.8)], P, true)} fill={aperta(i) ? MUSGO : OSSO} opacity={0.92} />
      <path d={pathOf([q(0.02, 0.4, -0.6), q(TW - 0.02, 0.4, -0.6), q(TW - 0.02, 0.28, -0.6), q(0.02, 0.28, -0.6)], P, true)} fill={OSSO} opacity={0.5} />
    </g>;
  });
  const pretas = [0, 1, 3, 4, 5, 7, 8, 10].map((i) => { const x = X0 + (i + 1) * TW - 0.12;
    return <path key={i} d={pathOf([[x, 0.47, 0.1], [x + 0.24, 0.47, 0.1], [x + 0.24, 0.47, 0.8], [x, 0.47, 0.8]], P, true)} fill={FUNDO} />; });
  // o que sai de cada tecla: onda (antes) ou pássaro (depois)
  const saidas = NOTAS.map(([n, s], j) => {
    const age = t - s; if (age < 0 || age > 4) return null;
    const x0 = X0 + n * TW + TW / 2;
    if (s < PASSARO) {
      const y = 0.6 + age * 0.9, a = Math.max(0, 1 - age / 2.2);
      const pts = Array.from({ length: 17 }, (_, i): V3 => [x0 - 0.5 + i / 16, y + 0.12 * Math.sin(i * 1.4 + age * 8), 0.1]);
      return <path key={j} d={pathOf(pts, P)} stroke={OSSO} strokeWidth={3} fill="none" opacity={a} />;
    }
    const p: V3 = [x0 + age * (h01(j) - 0.5) * 1.6, 0.7 + age * 0.9 + age * age * 0.08, 0.1 - age * 0.3];
    const bat = Math.sin(t * 14 + j) * 0.3, w = 0.6;
    const asa = (sg: number): V3[] => [[p[0] + sg * w, p[1] + bat + 0.08, p[2]], [p[0] + sg * w * 0.45, p[1] + 0.02, p[2]], [p[0], p[1], p[2]]];
    return <g key={j} opacity={Math.min(1, age * 3) * Math.max(0, 1 - (age - 3) )}>
      {[1, -1].map((sg) => <path key={sg} d={pathOf(asa(sg), P)} stroke={MUSGO} strokeWidth={6} fill="none" strokeLinejoin="round" strokeLinecap="round" />)}
    </g>;
  });
  return <Quadro>
    <Luz P={P} at={[0, 1.2, 1]} r={7} op={0.1} />
    <Grade P={P} cam={cam} step={1} op={0.1} x0={-14} x1={14} z0={-8} z1={12} />
    <Poeira P={P} f={f} n={70} span={20} op={0.25} />
    <path d={pathOf([[X0 - 0.3, 0.3, -0.8], [-X0 + 0.3, 0.3, -0.8], [-X0 + 0.3, 0.3, 1.6], [X0 - 0.3, 0.3, 1.6]], P, true)} fill="#1A191D" stroke={OSSO} strokeOpacity={0.5} strokeWidth={2} />
    {[0, 1, 2, 3].map((i) => { const q = P([X0 + 0.4 + i * 0.5, 0.32, 1.25]); return <circle key={i} cx={q.x} cy={q.y} r={0.12 * q.s} fill="none" stroke={OSSO} strokeOpacity={0.6} strokeWidth={2} />; })}
    {teclas}{pretas}
    {saidas}
    <Label P={P} at={[0, 2.4, 0.2]} size={0.3} font="PlexMonoB" opacity={ramp(f, 0.8, 1.3) * (1 - ramp(f, 4.8, 5.3))}>SONS</Label>
    <Label P={P} at={[0, 3.9, 0.8]} size={0.4} font="BigShoulders" color={MUSGO} spacing={0.08} opacity={ramp(f, 6.4, 7.0)}>PÁSSAROS</Label>
  </Quadro>;
}

registerRoot(() => <Composition id="p16" component={P16} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
