// violao (~11:41): o braço vibrando como corda de violão (física da malha) → o tranco procedural (sobe rápido e volta sem balançar).
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { tubo, Cantos, Grade, Grao, INOUT, Label, Luz, MUSGO, ERRO, OSSO, FUNDO, Poeira, Proj, V3, Vinheta, card, css, parcial, FPS, lerp3, pathOf, ramp, scaleOf, sec } from "./comum";

const DUR = 7.0;
const A: V3 = [-6, 1.5, 0], B: V3 = [6, 1.5, 0];
const GA: V3 = [-4.3, 0.55, -1.7], GB: V3 = [7.7, 0.55, -1.7];
const TIROS_A = [0.55, 1.85], TIROS_B = [4.45, 5.6];
const S: [number, number] = [-1.75, -0.15], M: [number, number] = [1.35, 0.12];

/** Deslocamento da "corda" (meio do braço), em unidades: amortece devagar e nunca assenta. */
const corda = (t: number) => {
  let a = 0, b = 0;
  for (const t0 of TIROS_A) { const k = t - t0; if (k >= 0) { const e = 0.34 * Math.exp(-0.5 * k); a += e * Math.sin(2 * Math.PI * 4.6 * k); b += e * 0.4 * Math.sin(2 * Math.PI * 9.9 * k); } }
  return [a, b];
};
/** Tranco: resposta de sistema criticamente amortecido (sobe em ~4 quadros e volta sem passar do zero). */
const tranco = (t: number) => TIROS_B.reduce((s, t0) => { const k = t - t0; if (k < 0) return s; const p = 0.075; return s + 0.42 * (k / p) * Math.exp(1 - k / p); }, 0);

function bracoCorda(t: number, pt: (u: number, v: number) => V3) {
  const [a, b] = corda(t);
  const dx = M[0] - S[0], dy = M[1] - S[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
  return Array.from({ length: 33 }, (_, i) => { const u = i / 32; const d = a * Math.sin(Math.PI * u) + b * Math.sin(2 * Math.PI * u);
    return pt(S[0] + dx * u + nx * d, S[1] + dy * u + ny * d); });
}
function bracoRigido(th: number, pt: (u: number, v: number) => V3) {
  const dx = M[0] - S[0], dy = M[1] - S[1], c = Math.cos(th), s = Math.sin(th);
  return Array.from({ length: 9 }, (_, j) => { const i = j / 8; return pt(S[0] + (dx * c - dy * s) * i, S[1] + (dx * s + dy * c) * i); });
}

/** Pistola desenhada no referencial da mão (x ao longo do braço). */
function Pistola({ P, pts, cor }: { P: Proj; pts: V3[]; cor: string }) {
  const h = pts[pts.length - 1], g = pts[pts.length - 2];
  const ex = [h[0] - g[0], h[1] - g[1], h[2] - g[2]], l = Math.hypot(ex[0], ex[1], ex[2]);
  const ux = [ex[0] / l, ex[1] / l, ex[2] / l], uy = [-ux[1], ux[0], 0];
  const at = (x: number, y: number): V3 => [h[0] + ux[0] * x + uy[0] * y, h[1] + ux[1] * x + uy[1] * y, h[2] + ux[2] * x];
  const corpo = [at(-0.12, 0.08), at(0.78, 0.08), at(0.78, 0.26), at(-0.16, 0.26)];
  const cabo = [at(-0.12, 0.1), at(0.12, 0.1), at(0.02, -0.34), at(-0.22, -0.34)];
  return <g fill={cor}>
    <path d={pathOf(corpo, P, true)} /><path d={pathOf(cabo, P, true)} />
    <circle cx={P(h).x} cy={P(h).y} r={0.17 * P(h).s} />
  </g>;
}
const ponta = (pts: V3[]) => { const h = pts[pts.length - 1], g = pts[pts.length - 2]; const ex = [h[0] - g[0], h[1] - g[1]], l = Math.hypot(ex[0], ex[1]);
  return [h[0] + (ex[0] / l) * 0.95 - (ex[1] / l) * 0.17, h[1] + (ex[1] / l) * 0.95 + (ex[0] / l) * 0.17, h[2]] as V3; };

function Clarao({ P, at, t, tiros }: { P: Proj; at: V3; t: number; tiros: number[] }) {
  const k = tiros.map((t0) => t - t0).find((x) => x >= 0 && x < 0.3);
  if (k === undefined) return null;
  const q = P(at), r = q.s;
  const raio = 0.25 + k * 3.2;
  return <g>
    {k < 0.05 && <path d={Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2, rr = (i % 2 ? 0.12 : 0.42) * r;
      return `${i ? "L" : "M"}${q.x + Math.cos(a) * rr * 1.3} ${q.y + Math.sin(a) * rr}`; }).join("") + "Z"} fill={OSSO} />}
    <circle cx={q.x} cy={q.y} r={raio * r} fill="none" stroke={OSSO} strokeWidth={2} opacity={Math.max(0, 0.6 - k * 2)} />
  </g>;
}

function Grafico({ P, o, t0, t1, t, fn, cor, ganho, entra }: { P: Proj; o: V3; t0: number; t1: number; t: number; fn: (t: number) => number; cor: string; ganho: number; entra: number }) {
  const pt = card(o, -0.12);
  const w = 3.2, h = 1.25, x = (tt: number) => -w / 2 + 0.15 + ((tt - t0) / (t1 - t0)) * (w - 0.3);
  const fim = Math.min(t, t1);
  const n = Math.max(2, Math.round(((fim - t0) / (t1 - t0)) * 220));
  const curva: V3[] = fim > t0 ? Array.from({ length: n }, (_, i) => { const tt = t0 + ((fim - t0) * i) / (n - 1); return pt(x(tt), fn(tt) * ganho); }) : [];
  const s = scaleOf([pt(0, 0)], P);
  const cab = curva[curva.length - 1];
  return <g opacity={entra}>
    <path d={pathOf([pt(-w / 2, -h / 2), pt(w / 2, -h / 2), pt(w / 2, h / 2), pt(-w / 2, h / 2)], P, true)} fill={FUNDO} fillOpacity={0.82} stroke={OSSO} strokeOpacity={0.16} strokeWidth={1} />
    <Cantos P={P} pt={pt} w={w} h={h} k={0.22} op={0.7} />
    <path d={pathOf(parcial([pt(-w / 2 + 0.15, 0), pt(w / 2 - 0.15, 0)], entra), P)} stroke={OSSO} strokeOpacity={0.35} strokeWidth={1.2} strokeDasharray="4 6" />
    {curva.length > 1 && <path d={pathOf(curva, P)} stroke={cor} strokeWidth={0.05 * s} fill="none" strokeLinejoin="round" strokeLinecap="round" />}
    {cab && <circle cx={P(cab).x} cy={P(cab).y} r={0.07 * s} fill={OSSO} />}
  </g>;
}

/** Ombro e tronco sugeridos em linha, saindo do cartão para baixo. */
function Tronco({ P, pt, op }: { P: Proj; pt: (u: number, v: number) => V3; op: number }) {
  const arco = (r: number, a0: number, a1: number) => Array.from({ length: 14 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / 13; return pt(S[0] - 0.05 + Math.cos(a) * r, S[1] + Math.sin(a) * r); });
  return <g opacity={op}>
    <path d={pathOf(arco(0.3, 0, Math.PI * 2), P, true)} fill={OSSO} />
    <path d={pathOf([pt(S[0] - 0.25, S[1] + 0.32), pt(-2.35, 0.1), pt(-2.55, -0.7), pt(-2.6, -1.35)], P)} stroke={OSSO} strokeWidth={2} fill="none" opacity={0.55} />
    <path d={pathOf([pt(S[0] + 0.1, S[1] - 0.3), pt(-1.55, -0.9), pt(-1.6, -1.35)], P)} stroke={OSSO} strokeWidth={2} fill="none" opacity={0.35} />
  </g>;
}

function Violao() {
  const f = useCurrentFrame();
  const t = f / FPS;
  // câmera: fica no problema, atravessa pelo chão até a solução
  const vai = ramp(f, 3.15, 4.15, INOUT);
  const c1 = { pos: lerp3([-8.7, 2.1, -8.4], [-7.3, 1.75, -7.0], t / 3.2) as V3, target: lerp3([-5.5, 1.35, 0], [-5.3, 1.3, 0], t / 3.2) as V3 };
  const k2 = Math.max(0, (t - 4.15) / (DUR - 4.15));
  const c2 = { pos: lerp3([4.4, 2.15, -8.2], [5.5, 1.75, -7.0], k2) as V3, target: lerp3([6.5, 1.35, 0], [6.7, 1.3, 0], k2) as V3 };
  const cam = { pos: lerp3(c1.pos, c2.pos, vai), target: lerp3(c1.target, c2.target, vai), fov: 38, roll: Math.sin(t * 0.5) * 0.012 };
  const P = projectorOf(cam);

  const ptA = card(A, 0.1), ptB = card(B, -0.1);
  const entraA = ramp(f, 0, 0.45), entraB = ramp(f, 3.6, 4.3);
  const armA = bracoCorda(t, ptA);
  const fantasmas = [3, 6].map((d) => bracoCorda(Math.max(0, t - d / FPS), ptA));
  const [amp] = [TIROS_A.reduce((s, t0) => (t >= t0 ? s + 0.34 * Math.exp(-0.5 * (t - t0)) : s), 0)];
  const envelope = (sg: number) => Array.from({ length: 25 }, (_, i) => { const u = i / 24; return ptA(S[0] + (M[0] - S[0]) * u, S[1] + (M[1] - S[1]) * u + sg * amp * Math.sin(Math.PI * u)); });
  const th = tranco(t);
  const armB = bracoRigido(th, ptB);
  const sA = scaleOf(armA, P), sB = scaleOf(armB, P);
  const rastroB = [0.05, 0.1, 0.15].map((d) => bracoRigido(tranco(t - d), ptB));

  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Luz P={P} at={[-6, 1.6, 1]} r={7} op={0.09} />
        <Luz P={P} at={[6, 1.6, 1]} r={7} op={0.09} color={OSSO} />
        <Grade P={P} cam={cam} />
        <Poeira P={P} f={f} n={90} span={34} />
        {/* ligação pelo chão: o olho atravessa junto com a câmera */}
        <path d={pathOf(parcial([[-3.6, 0, -0.6], [3.6, 0, -0.6]], ramp(f, 3.0, 4.0, INOUT)), P)} stroke={MUSGO} strokeWidth={3} strokeDasharray="14 12" fill="none" opacity={0.7} />

        {/* --- A: física --- */}
        <g opacity={1 - ramp(f, 4.4, 5.0) * 0.6}>
          <Cantos P={P} pt={ptA} w={4.6} h={3.0} op={0.55 * entraA} />
          <path d={pathOf(envelope(1), P)} stroke={ERRO} strokeWidth={1.5} strokeDasharray="5 7" fill="none" opacity={0.75} />
          <path d={pathOf(envelope(-1), P)} stroke={ERRO} strokeWidth={1.5} strokeDasharray="5 7" fill="none" opacity={0.75} />
          {fantasmas.map((g, i) => <path key={i} d={pathOf(g, P)} stroke={OSSO} strokeWidth={0.3 * sA} strokeLinecap="round" fill="none" opacity={0.16 / (i + 1)} />)}
          <Tronco P={P} pt={ptA} op={entraA} />
          <path d={tubo(armA, P, 0.42, 0.2)} fill={OSSO} opacity={entraA} />
          <g opacity={entraA}><Pistola P={P} pts={armA} cor={OSSO} /></g>
          <Clarao P={P} at={ponta(armA)} t={t} tiros={TIROS_A} />
          <Label P={P} at={ptA(-2.1, 1.25)} size={0.62} font="BigShoulders" anchor="start" opacity={ramp(f, 0.15, 0.5)} spacing={0.04}>FÍSICA</Label>
          <Grafico P={P} o={GA} t0={0.3} t1={3.4} t={t} fn={(x) => corda(x)[0]} cor={ERRO} ganho={1.35} entra={ramp(f, 0.3, 0.8)} />
        </g>

        {/* --- B: tranco procedural --- */}
        <g opacity={entraB}>
          <Cantos P={P} pt={ptB} w={4.6} h={3.0} op={0.55} />
          {rastroB.map((g, i) => <path key={i} d={pathOf(g, P)} stroke={OSSO} strokeWidth={0.3 * sB} strokeLinecap="round" fill="none" opacity={0.12 / (i + 1)} />)}
          <Tronco P={P} pt={ptB} op={1} />
          <path d={tubo(armB, P, 0.42, 0.2)} fill={OSSO} />
          <Pistola P={P} pts={armB} cor={OSSO} />
          <Clarao P={P} at={ponta(armB)} t={t} tiros={TIROS_B} />
          {/* arco do ângulo do tranco */}
          <path d={pathOf(Array.from({ length: 16 }, (_, i) => { const a = (th * i) / 15 + Math.atan2(M[1] - S[1], M[0] - S[0]); return ptB(S[0] + Math.cos(a) * 1.9, S[1] + Math.sin(a) * 1.9); }), P)}
            stroke={MUSGO} strokeWidth={4} fill="none" strokeLinecap="round" />
          <Label P={P} at={ptB(-2.1, 1.25)} size={0.62} font="BigShoulders" anchor="start" spacing={0.04} opacity={ramp(f, 3.9, 4.3)}>TRANCO</Label>
          <Label P={P} at={ptB(-2.08, 0.86)} size={0.2} anchor="start" opacity={0.7 * ramp(f, 4.0, 4.4)}>PROCEDURAL</Label>
          <Grafico P={P} o={GB} t0={4.15} t1={6.9} t={t} fn={tranco} cor={MUSGO} ganho={1.15} entra={ramp(f, 4.0, 4.5)} />
        </g>
      </svg>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

import { projector as projectorOf } from "./comum";

registerRoot(() => <Composition id="violao" component={Violao} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
