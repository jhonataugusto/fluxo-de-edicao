// facao (~07:17): o facão segurado no ângulo errado (lâmina na linha do braço) × certo (lâmina quase em ângulo reto com o antebraço).
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { Cantos, ERRO, FPS, FUNDO, Grade, Grao, INOUT, Luz, MUSGO, OSSO, Poeira, Proj, V3, Vinheta, card, css, lerp, pathOf, projector, ramp, sec, tubo } from "./comum";

const DUR = 6.5;
type Pt2 = (u: number, v: number) => V3;

/** Golpe: sobe devagar, desce rápido (antecipação e corte), a cada 1,6 s. */
const golpe = (t: number, fase: number) => {
  const c = ((t + fase) % 1.6) / 1.6;
  if (c < 0.55) return lerp(0.35, 1.25, 1 - Math.pow(1 - c / 0.55, 2));
  if (c < 0.68) return lerp(1.25, -0.55, Math.pow((c - 0.55) / 0.13, 0.7));
  return lerp(-0.55, 0.35, (c - 0.68) / 0.32 * ((c - 0.68) / 0.32) * (3 - 2 * ((c - 0.68) / 0.32)));
};

function Mao({ P, pt, braco, offset, cor, op }: { P: Proj; pt: Pt2; braco: number; offset: number; cor: string; op: number }) {
  const E = [-1.4, -1.25];
  const H = [E[0] + Math.cos(braco) * 1.3, E[1] + Math.sin(braco) * 1.3];
  const a = braco + offset, ca = Math.cos(a), sa = Math.sin(a);
  const at = (x: number, y: number) => pt(H[0] + x * ca - y * sa, H[1] + x * sa + y * ca);
  const lamina = [at(0.12, -0.1), at(1.55, -0.15), at(1.95, 0.04), at(1.72, 0.17), at(0.12, 0.11)];
  const cabo = [at(-0.6, -0.08), at(0.02, -0.09), at(0.02, 0.09), at(-0.6, 0.08)];
  const ex = Math.cos(braco), ey = Math.sin(braco);
  const arcoR = 0.75;
  const arco = Array.from({ length: 20 }, (_, i) => { const b = braco + (offset * i) / 19; return pt(H[0] + Math.cos(b) * arcoR, H[1] + Math.sin(b) * arcoR); });
  const q = P(pt(H[0], H[1]));
  return <g opacity={op}>
    <path d={pathOf([pt(H[0], H[1]), pt(H[0] + ex * 1.05, H[1] + ey * 1.05)], P)} stroke={OSSO} strokeOpacity={0.35} strokeWidth={1.5} strokeDasharray="4 6" />
    {Math.abs(offset) > 0.05 && <path d={pathOf(arco, P)} stroke={cor} strokeWidth={4} fill="none" strokeLinecap="round" />}
    <path d={tubo([pt(E[0] - 0.4, E[1] - 0.3), pt(E[0], E[1]), pt(H[0], H[1])], P, 0.62, 0.42)} fill={OSSO} />
    <path d={pathOf(lamina, P, true)} fill={OSSO} />
    <path d={pathOf([lamina[0], lamina[1], lamina[2]], P)} stroke={FUNDO} strokeOpacity={0.5} strokeWidth={2} fill="none" />
    <path d={pathOf(cabo, P, true)} fill={OSSO} opacity={0.55} />
    <circle cx={q.x} cy={q.y} r={0.3 * q.s} fill={OSSO} />
  </g>;
}

function Rastro({ P, pt, t, fase, offset, cor }: { P: Proj; pt: Pt2; t: number; fase: number; offset: number; cor: string }) {
  const E = [-1.4, -1.25];
  const pts = Array.from({ length: 16 }, (_, i) => { const tt = t - i * 0.018; const b = golpe(tt, fase), H = [E[0] + Math.cos(b) * 1.3, E[1] + Math.sin(b) * 1.3];
    return pt(H[0] + Math.cos(b + offset) * 1.9, H[1] + Math.sin(b + offset) * 1.9); });
  return <path d={pathOf(pts, P)} stroke={cor} strokeWidth={9} strokeLinecap="round" fill="none" opacity={0.55} />;
}

function Facao() {
  const f = useCurrentFrame();
  const t = f / FPS;
  const k = ramp(f, 0, DUR, INOUT);
  const cam = { pos: [lerp(-1.1, 0.7, k), lerp(1.7, 1.2, k), lerp(-9.0, -8.1, k)] as V3, target: [lerp(-0.1, 0.45, k), 0.75, 0] as V3, fov: 42 };
  const P = projector(cam);
  const ptA = card([-2.75, 0.9, 0], 0.08), ptB = card([3.35, 0.9, 0.4], -0.08);
  const eA = ramp(f, 0, 0.5), eB = ramp(f, 0.4, 0.9);
  const bA = golpe(t, 0.3), bB = golpe(t, 1.1);
  const marca = (pt: Pt2, certo: boolean, op: number) => {
    const c = P(pt(1.55, 1.5)), r = 0.24 * c.s;
    return <g opacity={op} stroke={certo ? MUSGO : ERRO} strokeWidth={8} strokeLinecap="round" fill="none">
      {certo ? <path d={`M${c.x - r} ${c.y}L${c.x - r * 0.25} ${c.y + r * 0.75}L${c.x + r} ${c.y - r * 0.8}`} />
        : <path d={`M${c.x - r} ${c.y - r}L${c.x + r} ${c.y + r}M${c.x + r} ${c.y - r}L${c.x - r} ${c.y + r}`} />}
    </g>;
  };
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Luz P={P} at={[-3.5, 1, 1]} r={6} op={0.08} />
        <Luz P={P} at={[3.5, 1, 1]} r={6} op={0.1} />
        <Grade P={P} cam={cam} step={1} op={0.1} y={-1.6} x0={-14} x1={14} z0={-8} z1={12} />
        <Poeira P={P} f={f} n={70} span={24} op={0.25} />
        <g opacity={eA}><Cantos P={P} pt={ptA} w={5.0} h={3.9} op={0.5} /></g>
        <g opacity={eB}><Cantos P={P} pt={ptB} w={5.0} h={3.9} op={0.5} /></g>
        <Rastro P={P} pt={ptA} t={t} fase={0.3} offset={0} cor={ERRO} />
        <Mao P={P} pt={ptA} braco={bA} offset={0} cor={ERRO} op={eA} />
        <Rastro P={P} pt={ptB} t={t} fase={1.1} offset={1.25} cor={MUSGO} />
        <Mao P={P} pt={ptB} braco={bB} offset={1.25} cor={MUSGO} op={eB} />
        {marca(ptA, false, ramp(f, 0.6, 0.9))}
        {marca(ptB, true, ramp(f, 1.0, 1.3))}
      </svg>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="facao" component={Facao} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
