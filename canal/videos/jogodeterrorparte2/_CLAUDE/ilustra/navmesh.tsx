// navmesh (~15:00): na planta do mapa, a área navegável pequena (o inimigo preso) vs. grande (o inimigo chega ao jogador).
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { ERRO, FPS, FUNDO, Grade, Grao, INOUT, Label, Luz, MUSGO, OSSO, V3, Vinheta, css, lerp, lerp3, pathOf, projector, ramp, sec } from "./comum";

const DUR = 7.0;
const h = (i: number) => { const x = Math.sin(i * 91.7 + 13.3) * 43758.5453; return x - Math.floor(x); };
const INIMIGO: V3 = [-4.6, 0.02, -0.9], JOGADOR: V3 = [4.4, 0.02, 1.2];
const PEQ = { c: [-4.4, -0.8], r: 1.9 }, NV = 22;
const area = (k: number) => Array.from({ length: NV }, (_, i): V3 => {
  const a = (i / NV) * Math.PI * 2, n = 0.82 + 0.3 * h(i + 3);
  const p = [PEQ.c[0] + Math.cos(a) * PEQ.r * n, PEQ.c[1] + Math.sin(a) * PEQ.r * n * 0.85];
  const g = [0.2 + Math.cos(a) * 6.9 * (0.86 + 0.2 * h(i + 40)), 0.3 + Math.sin(a) * 3.7 * (0.85 + 0.22 * h(i + 70))];
  return [lerp(p[0], g[0], k), 0.01, lerp(p[1], g[1], k)];
});
// caminho do inimigo até o jogador, tabelado por distância
const VIA: V3[] = [INIMIGO, [-2.4, 0.02, -1.9], [0.4, 0.02, -1.4], [2.6, 0.02, 0.1], JOGADOR];
const TAB: { p: V3; l: number }[] = [];
{ let l = 0; for (let s = 0; s < VIA.length - 1; s++) for (let i = 0; i < 40; i++) { const p = lerp3(VIA[s], VIA[s + 1], i / 40); if (TAB.length) { const q = TAB[TAB.length - 1].p; l += Math.hypot(p[0] - q[0], p[2] - q[2]); } TAB.push({ p, l }); }
  const q = TAB[TAB.length - 1].p; TAB.push({ p: JOGADOR, l: l + Math.hypot(JOGADOR[0] - q[0], JOGADOR[2] - q[2]) }); }
const TOTAL = TAB[TAB.length - 1].l;
const em = (l: number) => TAB.find((x) => x.l >= l)?.p ?? JOGADOR;
const ate = (l: number) => TAB.filter((x) => x.l <= l).map((x) => x.p).concat([em(l)]);
const BORDA = TAB.find((x) => Math.hypot(x.p[0] - PEQ.c[0], (x.p[2] - PEQ.c[1]) / 0.85) > PEQ.r * 0.86)!.l;
const ARVORES = Array.from({ length: 70 }, (_, i): V3 => [(h(i) - 0.5) * 22, 0.01, (h(i + 200) - 0.5) * 12]).filter((p) => !TAB.some((x) => Math.hypot(x.p[0] - p[0], x.p[2] - p[2]) < 0.9));

function Navmesh() {
  const f = useCurrentFrame();
  const t = f / FPS;
  const yaw = lerp(-0.18, 0.12, ramp(f, 0, DUR, INOUT));
  const cam = { pos: [Math.sin(yaw) * 7.5, 12.5 - t * 0.2, -Math.cos(yaw) * 7.5] as V3, target: [0, 0, 0.2] as V3, fov: 46 };
  const P = projector(cam);

  const cresce = ramp(f, 3.1, 4.1, INOUT);
  const poli = area(cresce);
  const presa = t < 3.1;
  // fase 1: tenta e para na borda; fase 2: vai até o fim
  const l1 = lerp(0, BORDA, ramp(f, 0.6, 1.9, INOUT));
  const l2 = lerp(BORDA, TOTAL, ramp(f, 4.4, 6.6, INOUT));
  const lIni = presa ? l1 : l2;
  const tremor = presa && t > 1.9 ? Math.sin(t * 40) * 0.05 : 0;
  const pe = em(lIni), pIni: V3 = [pe[0] + tremor, pe[2] !== undefined ? 0.02 : 0.02, pe[2]];
  const qI = P(pIni), qJ = P(JOGADOR), qX = P(em(BORDA + 0.75));
  const alcancou = ramp(f, 6.5, 6.8);
  const falha = presa ? ramp(f, 1.95, 2.15) : 1 - ramp(f, 3.1, 3.3);
  const ang = Math.atan2(-(P(em(lIni + 0.2)).y - qI.y), P(em(lIni + 0.2)).x - qI.x);
  const tri = (s: number) => [0, 2.4, 3.9].map((a) => `${qI.x + Math.cos(-ang + a) * s * (a ? 0.7 : 1.2)},${qI.y + Math.sin(-ang + a) * s * (a ? 0.7 : 1.2)}`).join(" ");
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Luz P={P} at={[0, 0, 0]} r={12} op={0.08} />
        <Grade P={P} cam={cam} step={1} op={0.08} x0={-14} x1={14} z0={-9} z1={10} />
        {/* planta: rio e árvores */}
        <path d={pathOf(Array.from({ length: 50 }, (_, i): V3 => { const x = -12 + i * 0.5; return [x, 0.0, 4.9 + Math.sin(x * 0.4) * 0.8]; }), P)} stroke={OSSO} strokeOpacity={0.07} strokeWidth={70} fill="none" />
        {ARVORES.map((p, i) => { const q = P(p); return <circle key={i} cx={q.x} cy={q.y} r={(0.22 + 0.2 * h(i + 9)) * q.s} fill="none" stroke={OSSO} strokeOpacity={0.3} strokeWidth={1.5} />; })}
        {/* área navegável */}
        <path d={pathOf(poli, P, true)} fill={MUSGO} fillOpacity={0.2} stroke={MUSGO} strokeWidth={3} strokeLinejoin="round" opacity={ramp(f, 0, 0.4)} />
        <Label P={P} at={[lerp(-4.4, -3.0, cresce), 0, lerp(1.25, 4.0, cresce)]} size={0.36} color={OSSO} opacity={0.85 * ramp(f, 0.2, 0.6)}>ÁREA NAVEGÁVEL</Label>
        {/* caminho */}
        <path d={pathOf(ate(TOTAL), P)} stroke={OSSO} strokeWidth={2} strokeDasharray="4 10" fill="none" opacity={0.35} />
        <path d={pathOf(ate(lIni), P)} stroke={OSSO} strokeWidth={4} fill="none" strokeLinecap="round" />
        {/* falha na borda */}
        <g opacity={falha}>
          <path d={`M${qX.x - 30} ${qX.y - 30}L${qX.x + 30} ${qX.y + 30}M${qX.x + 30} ${qX.y - 30}L${qX.x - 30} ${qX.y + 30}`} stroke={ERRO} strokeWidth={7} strokeLinecap="round" />
        </g>
        {/* jogador e inimigo */}
        <circle cx={qJ.x} cy={qJ.y} r={0.3 * qJ.s} fill={OSSO} />
        <circle cx={qJ.x} cy={qJ.y} r={(0.55 + 0.1 * Math.sin(t * 3)) * qJ.s} fill="none" stroke={OSSO} strokeWidth={2} opacity={0.5} />
        <circle cx={qJ.x} cy={qJ.y} r={(0.6 + alcancou * 1.4) * qJ.s} fill="none" stroke={MUSGO} strokeWidth={4} opacity={alcancou * (1 - ramp(f, 6.8, 7.0))} />
        <polygon points={tri(0.42 * qI.s)} fill={OSSO} stroke={FUNDO} strokeWidth={3} />
      </svg>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="navmesh" component={Navmesh} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
