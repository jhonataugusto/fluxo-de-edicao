// p14 (~14:40): a IA se liga à engine por MCP, mas não enxerga a interface: precisa tirar print atrás de print,
// e cada print gasta token, até ela finalmente "ver" o problema. Três momentos: cabo MCP / prints / medidor e visão.
import { Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { Cantos, FPS, FUNDO, Grade, INOUT, Label, Luz, MUSGO, OSSO, OUT, Poeira, Proj, V3, card, lerp, lerp3, pathOf, projector, ramp, sec } from "./comum";
import { Olho, Quadro, rect } from "./pecas";

const DUR = 18.0;
const IA: V3 = [-4.2, 1.9, 0], ENG: V3 = [0.6, 1.2, 0.4], TELA: V3 = [5.6, 2.0, 1.2];
const PRINTS = [6.6, 7.7, 8.6, 9.4, 10.1, 10.7, 11.3, 11.8, 12.3, 12.7, 13.1, 13.5, 13.85, 14.2, 14.5, 14.8];
const VOO = 1.6; // s da tela até a pilha
const VISTO = 15.6;

const bez = (a: V3, b: V3, c: V3, t: number): V3 => lerp3(lerp3(a, b, t), lerp3(b, c, t), t);

function Engine({ P }: { P: Proj }) {
  const s = 0.9, [x, y, z] = ENG;
  const v = (i: number, j: number, k: number): V3 => [x + i * s, y + j * s, z + k * s];
  const fr = [v(-1, -1, -1), v(1, -1, -1), v(1, 1, -1), v(-1, 1, -1)], tp = [v(-1, 1, -1), v(1, 1, -1), v(1, 1, 1), v(-1, 1, 1)], ld = [v(1, -1, -1), v(1, -1, 1), v(1, 1, 1), v(1, 1, -1)];
  const pt = card([x, y, z - s - 0.01]);
  return <g>
    <path d={pathOf(tp, P, true)} fill="#1A191D" stroke={OSSO} strokeOpacity={0.5} strokeWidth={1.5} />
    <path d={pathOf(ld, P, true)} fill="#141317" stroke={OSSO} strokeOpacity={0.5} strokeWidth={1.5} />
    <path d={pathOf(fr, P, true)} fill="#18171B" stroke={OSSO} strokeOpacity={0.7} strokeWidth={2} />
    {/* engrenagem simples na face */}
    <path d={pathOf(Array.from({ length: 49 }, (_, i): V3 => { const a = (i / 48) * 2 * Math.PI, r = 0.42 + (Math.floor(i / 3) % 2 ? 0 : 0.1); return pt(r * Math.cos(a), r * Math.sin(a)); }), P, true)} fill={OSSO} opacity={0.85} />
    {(() => { const q = P(pt(0, 0)); return <circle cx={q.x} cy={q.y} r={0.17 * q.s} fill={FUNDO} />; })()}
    <Label P={P} at={[x, y - s - 0.35, z - s]} size={0.26} font="PlexMonoB">ENGINE</Label>
  </g>;
}

function Interface({ P, flash, alvo }: { P: Proj; flash: number; alvo: number }) {
  const pt = card(TELA, -0.25);
  const R = (a: number, b: number, c: number, d: number) => rect(pt, P, a, b, c, d);
  return <g>
    <path d={R(-2.2, -1.4, 2.2, 1.4)} fill="#121014" stroke={OSSO} strokeOpacity={0.6} strokeWidth={2} />
    <path d={R(-2.2, 1.15, 2.2, 1.4)} fill={OSSO} opacity={0.14} />
    <path d={R(-2.05, -1.25, -1.0, 1.0)} fill={OSSO} opacity={0.07} />
    {[0.75, 0.45, 0.15, -0.15, -0.45].map((v, i) => <path key={i} d={R(-1.95, v - 0.07, -1.1 - (i % 2) * 0.25, v + 0.07)} fill={OSSO} opacity={0.3} />)}
    <path d={R(-0.85, -0.2, 2.05, 1.0)} fill={OSSO} opacity={0.05} stroke={OSSO} strokeOpacity={0.2} />
    {Array.from({ length: 6 }, (_, i) => <path key={i} d={R(-0.75 + (i % 3) * 0.95, -1.2 + Math.floor(i / 3) * 0.48, -0.0 + (i % 3) * 0.95, -0.85 + Math.floor(i / 3) * 0.48)} fill={OSSO} opacity={0.12} />)}
    {/* o problema: um elemento torto, fora do lugar */}
    {(() => { const c: V3 = pt(0.85, 0.4); const rot = (u: number, v: number) => pt(0.85 + u * Math.cos(0.3) - v * Math.sin(0.3), 0.4 + u * Math.sin(0.3) + v * Math.cos(0.3));
      void c; return <path d={pathOf([rot(-0.7, -0.3), rot(0.7, -0.3), rot(0.7, 0.3), rot(-0.7, 0.3)], P, true)} fill={OSSO} opacity={0.22} stroke={OSSO} strokeOpacity={0.5} strokeDasharray="5 5" />; })()}
    <g opacity={alvo}><Cantos P={P} pt={(u, v) => pt(0.85 + u, 0.4 + v)} w={2.0} h={1.2} k={0.25} op={1} color={MUSGO} /></g>
    <path d={R(-2.2, -1.4, 2.2, 1.4)} fill={OSSO} opacity={0.14 * flash} />
    <Label P={P} at={pt(0, 1.75)} size={0.24} font="PlexMonoB" opacity={0.85}>INTERFACE</Label>
  </g>;
}

function P14() {
  const f = useCurrentFrame();
  const t = f / FPS;
  // câmera: (A) cabo IA ↔ engine, (B) viaja até a interface, (C) recua alto mostrando tudo
  const a: [V3, V3] = [[lerp(-3.4, -1.6, ramp(f, 0, 6, INOUT)), 2.9, -10.2 + ramp(f, 0, 6, INOUT) * 0.8], [-1.6, 1.5, 0.3]];
  const b: [V3, V3] = [[lerp(3.4, 4.6, ramp(f, 6, 12, INOUT)), 2.4, -5.2], [lerp(5.0, 4.4, ramp(f, 6, 12, INOUT)), 1.8, 1.0]];
  const c: [V3, V3] = [[lerp(-2.6, -1.0, ramp(f, 12, 18, INOUT)), 3.6, -12.9 + ramp(f, 12, 18, INOUT) * 1.0], [0.2, 1.35, 0.6]];
  const kb = ramp(f, 5.2, 6.8, INOUT), kc = ramp(f, 11.4, 13.0, INOUT);
  let cam = { pos: lerp3(a[0], b[0], kb), target: lerp3(a[1], b[1], kb), fov: 42 };
  cam = { pos: lerp3(cam.pos, c[0], kc), target: lerp3(cam.target, c[1], kc), fov: 42 };
  const P = projector(cam);

  // cabo MCP: da base da IA até a engine, pelo chão
  const c0: V3 = [IA[0] + 0.9, 0.02, IA[2]], c2: V3 = [ENG[0] - 1.0, 0.02, ENG[2] - 0.2], c1: V3 = [-1.6, 0.02, -1.6];
  const cabo = ramp(f, 0.6, 2.2, OUT);
  const cpts = Array.from({ length: 41 }, (_, i) => bez(c0, c1, c2, (i / 40) * cabo));
  // vê: o olho abre no fim
  const aberto = ramp(f, VISTO, VISTO + 0.7, OUT);
  const ptIA = card(IA, 0.15);
  // prints: flash na tela e cópia voando até a pilha ao lado da IA
  const flashes = PRINTS.reduce((m, p) => Math.max(m, t >= p && t < p + 0.25 ? 1 - (t - p) / 0.25 : 0), 0);
  const chegaram = PRINTS.filter((p) => t >= p + VOO).length;
  const medidor = Math.min(1, chegaram / PRINTS.length * 0.92 + ramp(f, VISTO - 0.4, VISTO + 0.3) * 0.08);
  const ptT = card(TELA, -0.25);
  const PILHA: V3 = [IA[0] + 0.3, 0.05, IA[2] - 1.9];
  const voos = PRINTS.map((p, i) => {
    const k = (t - p) / VOO;
    if (k <= 0) return null;
    const kk = Math.min(1, k), e = OUT(kk);
    const fim: V3 = [PILHA[0] + (i % 2 ? 0.08 : -0.08), PILHA[1] + i * 0.045, PILHA[2] + (i % 3) * 0.05];
    const o = bez(TELA, [3.2, 3.4, -2.6], fim, e);
    const sz = lerp(1.0, 0.36, e), deitado = e;
    // cartão do print: em pé na saída, deitado na pilha
    const q = (u: number, v: number): V3 => [o[0] + u * sz * 2.2, o[1] + v * sz * 1.4 * (1 - deitado), o[2] + v * sz * 1.4 * deitado];
    return <g key={i}>
      <path d={pathOf([q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)], P, true)} fill="#1B1A1E" stroke={OSSO} strokeWidth={1.5} strokeOpacity={0.8} />
      <path d={pathOf([q(-1, 0.75), q(1, 0.75), q(1, 1), q(-1, 1)], P, true)} fill={OSSO} opacity={0.25} />
      <path d={pathOf([q(-0.9, -0.8), q(-0.45, -0.8), q(-0.45, 0.6), q(-0.9, 0.6)], P, true)} fill={OSSO} opacity={0.12} />
    </g>;
  });
  // medidor de tokens: coluna em pé ao lado da IA, sem número
  const M: V3 = [IA[0] - 2.1, 0, IA[2] + 0.2], MH = 3.6;
  const ptM = card(M, 0.15);
  const pulsos = cabo >= 1 ? [0, 1, 2, 3].map((i) => { const u = ((t * 0.45 + i / 4) % 1); return bez(c0, c1, c2, u); }) : [];
  const viewfinder = ramp(f, 6.0, 6.5) * (1 - ramp(f, 15.2, 15.6));

  return <Quadro>
    <Luz P={P} at={[IA[0], IA[1], 1]} r={6} op={0.1} />
    <Luz P={P} at={[TELA[0], TELA[1], 2]} r={6} op={0.08} />
    <Grade P={P} cam={cam} step={1} op={0.1} x0={-14} x1={14} z0={-10} z1={12} />
    <Poeira P={P} f={f} n={80} span={28} op={0.25} />

    {/* cabo MCP */}
    <path d={pathOf(cpts, P)} stroke={MUSGO} strokeWidth={Math.max(3, 0.09 * P(c1).s)} fill="none" strokeLinecap="round" />
    {pulsos.map((p, i) => { const q = P([p[0], 0.06, p[2]]); return <circle key={i} cx={q.x} cy={q.y} r={0.09 * q.s} fill={OSSO} />; })}
    <g opacity={ramp(f, 1.8, 2.4)}>
      {(() => { const pc = bez(c0, c1, c2, 0.5); return <Label P={P} at={[pc[0] + 0.4, 0.75, pc[2]]} size={0.42} font="BigShoulders" color={MUSGO} spacing={0.08}>MCP</Label>; })()}
    </g>
    {/* pés dos dois lados do cabo */}
    {[[IA[0], IA[2]], [ENG[0], ENG[2]]].map(([x, z], i) => { const q = P([x, 0.01, z]); return <ellipse key={i} cx={q.x} cy={q.y} rx={1.0 * q.s} ry={0.25 * q.s} fill={OSSO} opacity={0.06} />; })}
    <path d={pathOf([[IA[0], 0, IA[2]], [IA[0], IA[1] - 0.75, IA[2]]], P)} stroke={OSSO} strokeOpacity={0.35} strokeWidth={2} />

    <Engine P={P} />
    <Interface P={P} flash={flashes} alvo={ramp(f, VISTO, VISTO + 0.6)} />
    {/* visor de câmera sobre a interface enquanto tira print */}
    <g opacity={viewfinder}><Cantos P={P} pt={ptT} w={4.9} h={3.3} k={0.45} op={0.9} /></g>
    <g opacity={viewfinder * ramp(f, 6.2, 6.8)}><Label P={P} at={ptT(0, -1.85)} size={0.26} font="PlexMonoB">PRINT</Label></g>

    {/* pilha de prints e voos */}
    {voos}
    {/* a IA: olho cego que só abre no fim */}
    <circle cx={P(IA).x} cy={P(IA).y} r={1.35 * P(IA).s} fill={FUNDO} stroke={OSSO} strokeOpacity={0.35} strokeWidth={2} />
    <Olho P={P} pt={ptIA} r={0.95} aberto={aberto} />
    <Label P={P} at={ptIA(0, 1.75)} size={0.3} font="PlexMonoB" opacity={1 - aberto}>IA</Label>
    <Label P={P} at={ptIA(0, 1.75)} size={0.34} font="BigShoulders" color={MUSGO} opacity={aberto}>VISÃO</Label>

    {/* medidor de tokens */}
    <g opacity={ramp(f, 6.5, 7.3)}>
      <path d={rect(ptM, P, -0.28, 0, 0.28, MH)} fill="none" stroke={OSSO} strokeOpacity={0.7} strokeWidth={2} />
      <path d={rect(ptM, P, -0.2, 0.08, 0.2, 0.08 + (MH - 0.16) * medidor)} fill={medidor > 0.85 ? OSSO : MUSGO} opacity={0.9} />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={pathOf([ptM(0.28, (MH * (i + 1)) / 10), ptM(0.45, (MH * (i + 1)) / 10)], P)} stroke={OSSO} strokeOpacity={0.5} strokeWidth={1.5} />)}
      <Label P={P} at={ptM(0, MH + 0.4)} size={0.26} font="PlexMonoB">TOKENS</Label>
    </g>
  </Quadro>;
}

registerRoot(() => <Composition id="p14" component={P14} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
