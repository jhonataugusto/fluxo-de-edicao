// doistempos (~06:40): a checagem rodando a cada 2 quadros vs. todo quadro, no ritmo "travadinho" de animação em 2 tempos.
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, FUNDO, Grade, Grao, INOUT, Label, Luz, MUSGO, OSSO, Poeira, Proj, V3, Vinheta, css, lerp, pathOf, projector, ramp, sec } from "./comum";

const DUR = 6.0, CEL = 14, LARG = 0.62, RITMO = 5; // quadros do diagrama por segundo (devagar para ler)
const X0 = -(CEL * LARG) / 2;

function Fita({ P, y, z, passo, q, entra, rotulo }: { P: Proj; y: number; z: number; passo: number; q: number; entra: number; rotulo: string }) {
  const cel: React.ReactNode[] = [];
  const atual = q % CEL;
  for (let i = 0; i < CEL; i++) {
    const x = X0 + i * LARG + LARG / 2, w = LARG * 0.42;
    const vis = Math.max(0, Math.min(1, entra * CEL - i));
    if (vis <= 0) continue;
    const quad = [[x - w, y - w, z], [x + w, y - w, z], [x + w, y + w, z], [x - w, y + w, z]] as V3[];
    const ja = i <= atual;
    const checa = i % passo === 0;
    const c = P([x, y, z]);
    cel.push(<g key={i} opacity={vis}>
      <path d={pathOf(quad, P, true)} fill={i === atual ? OSSO : "none"} fillOpacity={0.1} stroke={OSSO} strokeOpacity={i === atual ? 0.9 : 0.35} strokeWidth={i === atual ? 2.5 : 1.5} />
      {ja && checa && <circle cx={c.x} cy={c.y} r={0.13 * c.s} fill={MUSGO} />}
      {ja && !checa && <circle cx={c.x} cy={c.y} r={0.07 * c.s} fill="none" stroke={OSSO} strokeOpacity={0.3} strokeWidth={1.5} />}
    </g>);
  }
  // a bolinha que a checagem "vê": anda a cada quadro checado
  const visto = Math.floor(q / passo) * passo;
  const xv = X0 + (visto % CEL) * LARG + LARG / 2;
  const pv = P([xv, y + 0.75 + Math.sin(((visto % CEL) / CEL) * Math.PI) * 0.35, z]);
  const trilho = Array.from({ length: 40 }, (_, i): V3 => { const u = i / 39; return [X0 + LARG / 2 + u * (CEL - 1) * LARG, y + 0.75 + Math.sin(u * Math.PI * ((CEL - 1) / CEL)) * 0.35, z]; });
  return <g>
    <path d={pathOf(trilho, P)} stroke={OSSO} strokeOpacity={0.18 * entra} strokeWidth={1.5} strokeDasharray="3 7" fill="none" />
    {cel}
    {entra > 0.9 && <circle cx={pv.x} cy={pv.y} r={0.16 * pv.s} fill={OSSO} />}
    <Label P={P} at={[X0 - 0.05, y - 0.55, z]} size={0.2} anchor="start" opacity={0.85 * entra}>{rotulo}</Label>
  </g>;
}

function DoisTempos() {
  const f = useCurrentFrame();
  const t = f / FPS;
  const k = ramp(f, 0, DUR, INOUT);
  const cam = { pos: [lerp(-3.4, 2.2, k), lerp(2.9, 2.2, k), lerp(-7.6, -7.0, k)] as V3, target: [lerp(-0.8, 0.6, k), 1.35, 0.2] as V3, fov: 42, roll: lerp(0.03, -0.02, k) };
  const P = projector(cam);
  const q = Math.max(0, Math.floor((t - 0.9) * RITMO));
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Luz P={P} at={[0, 1.5, 1]} r={9} op={0.1} />
        <Grade P={P} cam={cam} step={0.62} op={0.1} x0={-12} x1={12} z0={-6} z1={10} y={-0.4} />
        <Poeira P={P} f={f} n={60} span={20} op={0.25} />
        <Fita P={P} y={2.35} z={0.7} passo={1} q={q} entra={ramp(f, 0, 0.8)} rotulo="TODO QUADRO" />
        <Fita P={P} y={0.35} z={-0.5} passo={2} q={q} entra={ramp(f, 0.25, 1.05)} rotulo="A CADA 2 QUADROS" />
      </svg>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="doistempos" component={DoisTempos} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
