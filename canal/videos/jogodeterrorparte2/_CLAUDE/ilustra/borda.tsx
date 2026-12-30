// borda (~03:00): um pós-processo não carregado deixava uma borda marrom piscando na tela do jogo (placeholder de textura);
// a IA achou a resposta num fórum da Unreal.
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { Cantos, FPS, FUNDO, Grade, Grao, INOUT, Label, Luz, MUSGO, OSSO, OUT, Poeira, Proj, V3, Vinheta, card, css, lerp, lerp3, pathOf, projector, ramp, sec } from "./comum";

const DUR = 7.0;
const MARROM = "#5B3F2B"; // a cor do defeito (o placeholder), não um acento
const TELA: V3 = [-1.4, 1.7, 0];
const TW = 4.8, TH = 2.7, B = 0.22;
const h = (i: number) => { const x = Math.sin(i * 57.3 + 7.1) * 43758.5453; return x - Math.floor(x); };

function Tela({ P, pt, borda }: { P: Proj; pt: (u: number, v: number) => V3; borda: number }) {
  const R = (u0: number, v0: number, u1: number, v1: number) => pathOf([pt(u0, v0), pt(u1, v0), pt(u1, v1), pt(u0, v1)], P, true);
  const arv = (u: number, base: number, hh: number, w: number) => pathOf([pt(u - w, base), pt(u, base + hh), pt(u + w, base)], P, true);
  const tijolos: React.ReactNode[] = [];
  if (borda > 0) {
    const fil = (v: number, i: number) => <path key={`h${i}`} d={pathOf([pt(-TW / 2, v), pt(TW / 2, v)], P)} stroke={FUNDO} strokeOpacity={0.5} strokeWidth={1} />;
    [TH / 2 - B / 2, -TH / 2 + B / 2].forEach((v, i) => tijolos.push(fil(v, i)));
    for (let u = -TW / 2; u < TW / 2; u += 0.3) { [[TH / 2 - B, TH / 2 - B / 2], [-TH / 2 + B / 2, -TH / 2]].forEach(([a, b], j) =>
      tijolos.push(<path key={`v${u.toFixed(2)}${j}`} d={pathOf([pt(u + (j ? 0.15 : 0), a), pt(u + (j ? 0.15 : 0), b)], P)} stroke={FUNDO} strokeOpacity={0.5} strokeWidth={1} />)); }
  }
  return <g>
    <path d={R(-TW / 2, -TH / 2, TW / 2, TH / 2)} fill="#121014" stroke={OSSO} strokeOpacity={0.6} strokeWidth={2} />
    {(() => { const q = P(pt(1.3, 0.75)); return <circle cx={q.x} cy={q.y} r={0.25 * q.s} fill={OSSO} opacity={0.85} />; })()}
    <path d={R(-TW / 2, -TH / 2, TW / 2, -0.55)} fill={OSSO} opacity={0.06} />
    {Array.from({ length: 16 }, (_, i) => <path key={`f${i}`} d={arv(-2.0 + i * 0.27 + h(i) * 0.06, -0.75, 0.9 + h(i + 3) * 0.6, 0.18)} fill="#2A272C" />)}
    {Array.from({ length: 10 }, (_, i) => <path key={`n${i}`} d={arv(-2.0 + i * 0.44 + h(i + 9) * 0.1, -1.35, 1.4 + h(i + 5) * 0.8, 0.28)} fill="#060507" />)}
    <g opacity={borda}>
      <path d={R(-TW / 2, TH / 2 - B, TW / 2, TH / 2)} fill={MARROM} />
      <path d={R(-TW / 2, -TH / 2, TW / 2, -TH / 2 + B)} fill={MARROM} />
      <path d={R(-TW / 2, -TH / 2, -TW / 2 + B, TH / 2)} fill={MARROM} />
      <path d={R(TW / 2 - B, -TH / 2, TW / 2, TH / 2)} fill={MARROM} />
      {tijolos}
    </g>
  </g>;
}

function Forum({ P, pt, ok }: { P: Proj; pt: (u: number, v: number) => V3; ok: number }) {
  const R = (u0: number, v0: number, u1: number, v1: number) => pathOf([pt(u0, v0), pt(u1, v0), pt(u1, v1), pt(u0, v1)], P, true);
  const post = (v: number, n: number, i: number, destaque = false) => {
    const q = P(pt(-1.35, v));
    return <g key={i}>
      <circle cx={q.x} cy={q.y} r={0.13 * q.s} fill={destaque ? MUSGO : OSSO} opacity={destaque ? 1 : 0.35} />
      {Array.from({ length: n }, (_, j) => <path key={j} d={R(-1.1, v + 0.1 - j * 0.16, -1.1 + (j === n - 1 ? 1.3 : 2.3) - h(i * 7 + j) * 0.4, v + 0.04 - j * 0.16)} fill={OSSO} opacity={destaque ? 0.85 : 0.25} />)}
    </g>;
  };
  return <g>
    <path d={R(-1.6, -1.9, 1.6, 1.9)} fill={FUNDO} fillOpacity={0.92} stroke={OSSO} strokeOpacity={0.35} strokeWidth={1.5} />
    <path d={R(-1.6, 1.55, 1.6, 1.9)} fill={OSSO} opacity={0.12} />
    <Label P={P} at={pt(-1.42, 1.72)} size={0.15} anchor="start" opacity={0.8}>FÓRUM DA UNREAL</Label>
    {post(1.2, 3, 0)}
    {post(0.45, 2, 1)}
    {post(-0.2, 3, 2)}
    <g opacity={ok}>
      <path d={R(-1.5, -1.75, 1.5, -0.95)} fill={MUSGO} fillOpacity={0.15} stroke={MUSGO} strokeWidth={2} />
      {post(-1.2, 3, 3, true)}
    </g>
  </g>;
}

function Borda() {
  const f = useCurrentFrame();
  const t = f / FPS;
  // câmera: abre na tela, mergulha na quina com a borda, recua para mostrar o fórum
  const zoom = ramp(f, 1.3, 2.4, INOUT), volta = ramp(f, 3.0, 4.3, INOUT);
  const quina: V3 = [TELA[0] + TW / 2 - 0.3, TELA[1] + TH / 2 - 0.3, 0];
  const c0 = { pos: [TELA[0] - 0.8, TELA[1] + 0.4, -7.2] as V3, target: TELA };
  const c1 = { pos: [quina[0] - 0.6, quina[1] + 0.15, -3.0] as V3, target: quina };
  const c2 = { pos: [1.4 + t * 0.12, 2.3, -9.4] as V3, target: [0.9, 1.5, 0.5] as V3 };
  let cam = { pos: lerp3(c0.pos, c1.pos, zoom), target: lerp3(c0.target, c1.target, zoom), fov: 40 };
  cam = { pos: lerp3(cam.pos, c2.pos, volta), target: lerp3(cam.target, c2.target, volta), fov: 40 };
  const P = projector(cam);
  const ptT = card(TELA, 0.1);
  const pisca = (t > 0.45 && t < 0.62) || (t > 0.85 && t < 1.0) ? 1 : 0;
  const carregado = ramp(f, 5.0, 5.4);
  const borda = t < 1.25 ? pisca : 1 - carregado;
  const rot = ramp(f, 2.2, 2.6) * (1 - ramp(f, 3.0, 3.4));
  const vemForum = ramp(f, 3.3, 4.4, OUT);
  const ptF = card(lerp3([7, 2.6, 5], [3.4, 1.6, 0.9], vemForum), lerp(-0.9, -0.28, vemForum));
  const chip: V3 = [TELA[0] - 1.4, TELA[1] - TH / 2 - 0.55, -0.4];
  const pc = card(chip, 0.1);
  const vemChip = ramp(f, 3.6, 4.1);
  const qa = P(ptT(TW / 2 - B / 2, TH / 2 - 0.45)), ql = P([quina[0] - 0.2, quina[1] + 0.5, -0.1]);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Luz P={P} at={[TELA[0], TELA[1], 1]} r={7} op={0.1} />
        <Luz P={P} at={[3.4, 1.6, 1.5]} r={5} op={0.08 * vemForum} />
        <Grade P={P} cam={cam} step={1} op={0.1} y={-0.4} x0={-14} x1={14} z0={-8} z1={12} />
        <Poeira P={P} f={f} n={70} span={22} op={0.25} />
        <Tela P={P} pt={ptT} borda={borda} />
        <Cantos P={P} pt={ptT} w={TW + 0.3} h={TH + 0.3} k={0.3} op={0.6} />
        {/* rótulo da quina */}
        <g opacity={rot}>
          <circle cx={qa.x} cy={qa.y} r={0.05 * qa.s} fill="none" stroke={OSSO} strokeWidth={3} />
          <path d={`M${qa.x} ${qa.y}L${ql.x} ${ql.y}`} stroke={OSSO} strokeWidth={2} />
          <Label P={P} at={[quina[0] - 0.25, quina[1] + 0.54, -0.1]} size={0.065} anchor="end">PLACEHOLDER DE TEXTURA</Label>
        </g>
        {/* o pós-processo: tracejado (não carregado) → cheio (carregado) */}
        <g opacity={vemChip}>
          <path d={pathOf([pc(-0.75, -0.2), pc(0.75, -0.2), pc(0.75, 0.2), pc(-0.75, 0.2)], P, true)} fill={MUSGO} fillOpacity={0.3 * carregado}
            stroke={carregado > 0.5 ? MUSGO : OSSO} strokeWidth={2.5} strokeDasharray={carregado > 0.5 ? undefined : "6 6"} />
          <Label P={P} at={pc(0, 0)} size={0.16} opacity={0.6 + 0.4 * carregado}>PÓS-PROCESSO</Label>
        </g>
        <g opacity={vemForum}><Forum P={P} pt={ptF} ok={ramp(f, 4.5, 4.9)} /></g>
        {/* a resposta do fórum vai até o pós-processo */}
        {vemForum > 0.99 && (() => { const a = ptF(-1.5, -1.35), b = pc(0.75, 0); const k = ramp(f, 4.6, 5.1, INOUT);
          return <path d={pathOf([a, lerp3(a, b, k)], P)} stroke={MUSGO} strokeWidth={2.5} strokeDasharray="8 6" />; })()}
      </svg>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="borda" component={Borda} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
