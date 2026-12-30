// fecho: o cenário do Umbriver à noite em camadas (serra de copas, rio, névoa, refúgio com a lamparina acesa),
// a Boiúna passando no rio ao fundo e a câmera recuando devagar. Baixo da tela e lado direito livres para as telas finais.
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, FUNDO, Grade, Grao, INOUT, Luz, MUSGO, OSSO, Poeira, Proj, V3, Vinheta, css, lerp3, pathOf, projector, ramp, sec } from "./comum";
import { Arvore, Cobra, Nevoa, Rio, SILH, arvores, h01 } from "./cena";

const DUR = 12.0;
const CASA: V3 = [-5.6, 0, 9];
const ARV = arvores(60, -8, 46, 3.4, 21).filter((a) => Math.hypot(a.x - CASA[0], a.z - CASA[2]) > 3 && !(a.x > 2 && a.z < 16));
const caminho = (u: number): V3 => [u - 0.9, 0, 30 + 2.4 * Math.sin(0.75 * u)];
const LAMP: V3 = [CASA[0] + 1.05, 2.2, CASA[2] - 0.85];

/** Refúgio em palafita: plataforma, paredes, telhado de duas águas, janela acesa e a lamparina na varanda. */
function Refugio({ P, f }: { P: Proj; f: number }) {
  const [cx, , cz] = CASA, w = 1.3, d = 1.0, y0 = 0.8, y1 = 2.4, yt = 3.3;
  const p = (x: number, y: number, z: number): V3 => [cx + x, y, cz + z];
  const face = (pts: V3[], fill: string, so = 0.32) => <path d={pathOf(pts, P, true)} fill={fill} stroke={OSSO} strokeOpacity={so} strokeWidth={1.3} strokeLinejoin="round" />;
  const pisca = 0.85 + 0.15 * Math.sin(f * 0.21) * Math.sin(f * 0.07);
  return <g>
    {[[-w, -d], [w, -d], [-w, d], [w, d]].map(([x, z], i) => <path key={i} d={pathOf([p(x, 0, z), p(x, y0, z)], P)} stroke={OSSO} strokeOpacity={0.35} strokeWidth={2} />)}
    {face([p(-w - 0.2, y0, -d - 0.5), p(w + 0.2, y0, -d - 0.5), p(w + 0.2, y0, d), p(-w - 0.2, y0, d)], SILH)}
    {face([p(w, y0, -d), p(w, y0, d), p(w, y1, d), p(w, y1, -d)], "#17161B")}
    {face([p(-w, y0, -d), p(w, y0, -d), p(w, y1, -d), p(0, yt, -d), p(-w, y1, -d)], SILH)}
    {face([p(w + 0.25, y1 - 0.1, -d - 0.3), p(0, yt + 0.05, -d - 0.3), p(0, yt + 0.05, d + 0.2), p(w + 0.25, y1 - 0.1, d + 0.2)], "#1A191E", 0.4)}
    {face([p(-0.75, 1.3, -d - 0.01), p(-0.2, 1.3, -d - 0.01), p(-0.2, 1.95, -d - 0.01), p(-0.75, 1.95, -d - 0.01)], "#8C8466", 0)}
    <path d={pathOf([p(-0.75, 1.3, -d - 0.01), p(-0.2, 1.3, -d - 0.01), p(-0.2, 1.95, -d - 0.01), p(-0.75, 1.95, -d - 0.01)], P, true)} fill={MUSGO} opacity={0.35 * pisca} />
    <path d={pathOf([p(w + 0.05, y1 - 0.05, -d - 0.85), LAMP], P)} stroke={OSSO} strokeOpacity={0.5} strokeWidth={1.2} />
    <Luz P={P} at={LAMP} r={2.6} op={0.22 * pisca} color="#F0D9A8" />
    <Luz P={P} at={LAMP} r={1.2} op={0.7 * pisca} color="#F0D9A8" />
    {(() => { const q = P(LAMP); return <rect x={q.x - 0.09 * q.s} y={q.y} width={0.18 * q.s} height={0.3 * q.s} rx={0.04 * q.s} fill="#F6E7C6" />; })()}
  </g>;
}

/** Serra de copas no horizonte: uma faixa de massas sobrepostas. */
function Serra({ P }: { P: Proj }) {
  return <g>{Array.from({ length: 46 }, (_, i) => {
    const x = -46 + i * 2.1 + h01(i + 500) * 1.2, z = 52 + h01(i + 520) * 6, r = 2.2 + h01(i + 540) * 2.4, h = 4 + h01(i + 560) * 4;
    const q = P([x, h, z]), b = P([x, 0, z]);
    if (!q.ok) return null;
    return <g key={i}>
      <rect x={q.x - r * 0.5 * q.s} y={q.y} width={r * q.s} height={b.y - q.y} fill="#100F13" />
      <ellipse cx={q.x} cy={q.y} rx={r * 1.1 * q.s} ry={r * 0.7 * q.s} fill="#100F13" stroke={OSSO} strokeOpacity={0.1} />
    </g>;
  })}</g>;
}

function Fecho() {
  const f = useCurrentFrame();
  const t = f / FPS;
  const k = ramp(f, 0, DUR, INOUT);
  const cam = { pos: lerp3([-1.8, 2.4, 1.5], [0.2, 3.6, -9], k), target: lerp3([-1.2, 2.0, 24], [0.6, 2.6, 26], k), fov: 46 };
  const P = projector(cam);
  const dist = (a: { x: number; z: number }) => Math.hypot(a.x - cam.pos[0], a.z - cam.pos[2]);
  const ordem = ARV.slice().sort((a, b) => dist(b) - dist(a));
  const dc = dist({ x: CASA[0], z: CASA[2] }), ds = dist({ x: 0, z: 30 });
  const lua: V3 = [9, 15, 70];
  const entra = ramp(f, 0, 1.0), txt = ramp(f, 6.5, 8.0);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: entra }}>
        <Luz P={P} at={lua} r={40} op={0.16} />
        {(() => { const q = P(lua); return <circle cx={q.x} cy={q.y} r={1.6 * q.s} fill={OSSO} opacity={0.85} />; })()}
        <Serra P={P} />
        <Grade P={P} cam={cam} step={2} op={0.05} x0={-24} x1={24} z0={-12} z1={50} />
        <Rio P={P} f={f} z0={-14} z1={56} />
        <Nevoa P={P} f={f} zs={[46, 38, 32, 24]} op={0.08} />
        {ordem.filter((a) => dist(a) > ds).map((a) => <Arvore key={a.seed} P={P} a={a} />)}
        <Cobra P={P} f={f} caminho={caminho} cab={-5 + 0.85 * t} n={34} passo={0.34} larg={0.45} op={0.9} />
        {ordem.filter((a) => dist(a) <= ds && dist(a) > dc).map((a) => <Arvore key={a.seed} P={P} a={a} />)}
        <Nevoa P={P} f={f} zs={[16, 10]} op={0.06} />
        <Refugio P={P} f={f} />
        {ordem.filter((a) => dist(a) <= dc).map((a) => <Arvore key={a.seed} P={P} a={a} />)}
        <Poeira P={P} f={f} n={80} cx={-2} span={30} op={0.22} />
      </svg>
      {/* baixo da tela escuro e limpo: barra do YouTube */}
      <div style={{ position: "absolute", left: 0, top: 760, width: 1920, height: 320, background: `linear-gradient(rgba(11,10,12,0), ${FUNDO} 75%)` }} />
      <div style={{ position: "absolute", left: 140, top: 150, fontFamily: "PlexMono", fontSize: 30, letterSpacing: 12, color: OSSO, opacity: 0.85 * txt }}>OBRIGADO</div>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="fecho" component={Fecho} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
