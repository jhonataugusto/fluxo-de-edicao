// lapis (~13:15): a cobra rígida girando como um lápis → o corpo seguindo o rastro da cabeça em S. Vista de cima, em perspectiva.
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { ERRO, FPS, FUNDO, Grade, Grao, INOUT, Label, Luz, MUSGO, OSSO, Poeira, Proj, V3, Vinheta, css, lerp, lerp3, pathOf, projector, ramp, sec, tubo } from "./comum";

const DUR = 7.5;
const A: V3 = [-7, 0, 0];
const COMP = 4.2; // comprimento do corpo

/** Lápis/cobra rígida: um bastão com facetas e ponta (a cabeça), girando no próprio centro. */
function Lapis({ P, th, op, ghost = false }: { P: Proj; th: number; op: number; ghost?: boolean }) {
  const c = Math.cos(th), s = Math.sin(th);
  const at = (u: number, v: number): V3 => [A[0] + u * c - v * s, 0.02, A[2] + u * s + v * c];
  const r = 0.26;
  const corpo = [at(-COMP / 2, -r), at(COMP / 2 - 0.7, -r), at(COMP / 2 - 0.7, r), at(-COMP / 2, r)];
  const ponta = [at(COMP / 2 - 0.7, -r), at(COMP / 2, 0), at(COMP / 2 - 0.7, r)];
  const grafite = [at(COMP / 2 - 0.22, -0.08), at(COMP / 2, 0), at(COMP / 2 - 0.22, 0.08)];
  if (ghost) return <path d={pathOf(corpo.concat([at(COMP / 2, 0)]), P, true)} fill={ERRO} opacity={op} />;
  return <g opacity={op}>
    <path d={pathOf(corpo, P, true)} fill={OSSO} />
    {[-0.09, 0.09].map((v) => <path key={v} d={pathOf([at(-COMP / 2, v), at(COMP / 2 - 0.7, v)], P)} stroke={FUNDO} strokeOpacity={0.35} strokeWidth={2} />)}
    <path d={pathOf([at(-COMP / 2 + 0.35, -r), at(-COMP / 2 + 0.35, r)], P)} stroke={FUNDO} strokeOpacity={0.5} strokeWidth={3} />
    <path d={pathOf(ponta, P, true)} fill={OSSO} opacity={0.75} />
    <path d={pathOf(grafite, P, true)} fill={FUNDO} />
  </g>;
}

// --- caminho em S da cabeça, tabelado por comprimento de arco ---
const caminho = (u: number): V3 => [u, 0.02, 1.35 * Math.sin(1.15 * (u - 4)) * Math.min(1, Math.max(0, (u - 2) / 2))];
const TAB: { p: V3; l: number }[] = [];
{ let l = 0, prev = caminho(-4); for (let u = -4; u <= 13; u += 0.01) { const p = caminho(u); l += Math.hypot(p[0] - prev[0], p[2] - prev[2]); TAB.push({ p, l }); prev = p; } }
const naDistancia = (l: number): V3 => {
  let lo = 0, hi = TAB.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (TAB[m].l < l) lo = m; else hi = m; }
  const a = TAB[lo], b = TAB[hi], k = (l - a.l) / Math.max(1e-6, b.l - a.l);
  return lerp3(a.p, b.p, Math.max(0, Math.min(1, k)));
};
const L0 = TAB.find((x) => x.p[0] >= 3)!.l; // onde a cabeça começa

function Cobra() {
  const f = useCurrentFrame();
  const t = f / FPS;

  // câmera: alta, orbitando o lápis; depois grua até o rastro e acompanha a cabeça
  const cabL = L0 + Math.max(0, t - 3.3) * 1.9;
  const cab = naDistancia(cabL);
  const vai = ramp(f, 3.0, 4.1, INOUT);
  const orb = -0.5 + t * 0.09;
  const c1 = { pos: [A[0] + Math.sin(orb) * 7.5, 6.6 - t * 0.12, A[2] - Math.cos(orb) * 7.5] as V3, target: [A[0], 0, A[2] + 0.3] as V3 };
  const alvo: V3 = [lerp(6.2, cab[0] - 0.6, ramp(f, 4.1, 7.5, INOUT)), 0, 0.2];
  const c2 = { pos: [alvo[0] - 2.0, 6.2, alvo[2] - 5.6] as V3, target: [alvo[0], 0, alvo[2] - 0.5] as V3 };
  const cam = { pos: lerp3(c1.pos, c2.pos, vai), target: lerp3(c1.target, c2.target, vai), fov: 40 };
  const P = projector(cam);

  // A: girando como lápis
  const th = 0.4 + t * 2.3;
  const entraA = ramp(f, 0, 0.4);
  const raio = COMP / 2;
  const circ = Array.from({ length: 73 }, (_, i): V3 => { const a = (i / 72) * Math.PI * 2; return [A[0] + Math.cos(a) * raio, 0.01, A[2] + Math.sin(a) * raio]; });
  const arco = Array.from({ length: 20 }, (_, i): V3 => { const a = th - 1.0 + i / 19; return [A[0] + Math.cos(a) * (raio + 0.35), 0.01, A[2] + Math.sin(a) * (raio + 0.35)]; });
  const setaA = (() => { const a = th + 0.02, r = raio + 0.35; const p: V3 = [A[0] + Math.cos(a) * r, 0.01, A[2] + Math.sin(a) * r];
    const tg = [-Math.sin(a), Math.cos(a)], nr = [Math.cos(a), Math.sin(a)];
    return [[p[0] - tg[0] * 0.3 + nr[0] * 0.16, 0.01, p[2] - tg[1] * 0.3 + nr[1] * 0.16], [p[0] + tg[0] * 0.05, 0.01, p[2] + tg[1] * 0.05], [p[0] - tg[0] * 0.3 - nr[0] * 0.16, 0.01, p[2] - tg[1] * 0.3 - nr[1] * 0.16]] as V3[]; })();

  // B: corpo seguindo o rastro (cada segmento ocupa onde a cabeça já passou)
  const entraB = ramp(f, 3.5, 4.2);
  const N = 30, passo = 3.9 / N;
  const corpo = Array.from({ length: N }, (_, i) => naDistancia(cabL - i * passo));
  const rastroIni = L0 - 4.4;
  const rastro = Array.from({ length: 80 }, (_, i) => naDistancia(lerp(rastroIni, cabL, i / 79)));
  const migalhas: React.ReactNode[] = [];
  for (let l = L0 - 4.1; l < cabL - 0.3; l += 0.55) {
    const p = naDistancia(l), q = P(p);
    const cauda = cabL - (N - 1) * passo;
    const op = l < cauda ? Math.max(0, 1 - (cauda - l) / 1.5) : 1;
    if (q.ok) migalhas.push(<circle key={l.toFixed(2)} cx={q.x} cy={q.y} r={0.09 * q.s} fill={MUSGO} opacity={op} />);
  }
  const prox = naDistancia(cabL + 1.6);
  const futuro = Array.from({ length: 24 }, (_, i) => naDistancia(lerp(cabL + 0.5, cabL + 2.8, i / 23)));
  const qc = P(corpo[0]), d0 = corpo[0], d1 = corpo[1];
  const dir = [d0[0] - d1[0], d0[2] - d1[2]], ld = Math.hypot(dir[0], dir[1]) || 1;
  const olho = (sg: number): V3 => [d0[0] - (dir[0] / ld) * 0.05 + (-dir[1] / ld) * 0.16 * sg, 0.03, d0[2] - (dir[1] / ld) * 0.05 + (dir[0] / ld) * 0.16 * sg];

  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Luz P={P} at={[A[0], 0, A[2]]} r={8} op={0.1} />
        <Luz P={P} at={[cab[0] - 1.5, 0, 0]} r={9} op={0.1} />
        <Grade P={P} cam={cam} step={1.5} op={0.12} x0={-16} x1={16} z0={-8} z1={12} />
        <Poeira P={P} f={f} n={60} span={30} op={0.25} />

        {/* --- A: lápis --- */}
        <g opacity={1 - ramp(f, 3.6, 4.4) * 0.7}>
          <path d={pathOf(circ, P, true)} stroke={ERRO} strokeWidth={2} strokeDasharray="6 9" fill="none" opacity={0.7 * entraA} />
          <path d={pathOf(arco, P)} stroke={ERRO} strokeWidth={4} fill="none" strokeLinecap="round" opacity={entraA} />
          <path d={pathOf(setaA, P, true)} fill={ERRO} opacity={entraA} />
          {[0.18, 0.12, 0.06].map((d, i) => <Lapis key={i} P={P} th={th - d * 2.3} op={0.12 * (i + 1) * entraA} ghost />)}
          <Lapis P={P} th={th} op={entraA} />
          <Label P={P} at={[A[0] - 0.1, 0, A[2] + raio + 1.25]} size={0.95} font="BigShoulders" spacing={0.04} opacity={ramp(f, 0.2, 0.6)}>LÁPIS</Label>
        </g>

        {/* ligação pelo chão */}
        <path d={pathOf([[-3.8, 0.01, 0], [2.4, 0.01, 0]], P)} stroke={OSSO} strokeOpacity={0.35} strokeWidth={2} strokeDasharray="4 10" fill="none" />

        {/* --- B: rastro --- */}
        <g opacity={entraB}>
          <path d={pathOf(rastro, P)} stroke={MUSGO} strokeWidth={3} strokeDasharray="10 9" fill="none" opacity={0.9} />
          <path d={pathOf(futuro, P)} stroke={OSSO} strokeWidth={1.5} strokeDasharray="3 9" fill="none" opacity={0.3} />
          {migalhas}
          <path d={tubo(corpo, P, 0.5, 0.06)} fill={OSSO} />
          {[[0, 0.3], [0.2, 0.22]].map(([k, r]) => { const p = naDistancia(cabL + k), q = P(p); return <circle key={k} cx={q.x} cy={q.y} r={r * q.s} fill={OSSO} />; })}
          {corpo.slice(2).filter((_, i) => i % 3 === 0).map((p, i) => { const q = P(p); return <circle key={i} cx={q.x} cy={q.y} r={0.035 * q.s} fill={FUNDO} opacity={0.4} />; })}
          {[1, -1].map((sg) => { const q = P(olho(sg)); return <circle key={sg} cx={q.x} cy={q.y} r={0.055 * q.s} fill={FUNDO} />; })}
          <Label P={P} at={[prox[0] + 0.4, 0, 2.6]} size={0.95} font="BigShoulders" spacing={0.04} opacity={ramp(f, 4.2, 4.7)}>RASTRO</Label>
          {qc.ok && <circle cx={qc.x} cy={qc.y} r={0.5 * qc.s} fill="none" stroke={MUSGO} strokeWidth={2} opacity={0.6} />}
        </g>
      </svg>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="lapis" component={Cobra} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
