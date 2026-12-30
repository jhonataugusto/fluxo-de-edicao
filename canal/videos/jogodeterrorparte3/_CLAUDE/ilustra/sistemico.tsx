// sistemico: uma regra no centro se propaga por uma rede de pinos no chão; poucas regras, muitos comportamentos. Câmera desce em órbita.
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, FUNDO, Grade, Grao, INOUT, Label, Luz, MUSGO, OSSO, Poeira, V3, Vinheta, css, lerp, parcial, pathOf, projector, ramp, sec } from "./comum";

const DUR = 6;
// anéis: (raio, quantidade); cada nó liga ao nó do anel de dentro mais próximo em ângulo
const ANEIS: [number, number][] = [[0, 1], [1.7, 3], [3.5, 8], [5.4, 16]];
type No = { p: [number, number]; pai: number; nivel: number };
const NOS: No[] = [];
ANEIS.forEach(([r, n], nivel) => {
  const ini = NOS.length - (nivel ? ANEIS[nivel - 1][1] : 0);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + nivel * 0.4;
    const p: [number, number] = [r * Math.cos(a), r * Math.sin(a)];
    let pai = -1, best = 1e9;
    for (let j = ini; nivel && j < ini + ANEIS[nivel - 1][1]; j++) { const d = Math.hypot(NOS[j].p[0] - p[0], NOS[j].p[1] - p[1]); if (d < best) { best = d; pai = j; } }
    NOS.push({ p, pai, nivel });
  }
});
if (!(NOS.length === 28 && NOS.every((n, i) => (i === 0) === (n.pai < 0)))) throw new Error("rede: 28 nós, só a raiz sem pai");
const H = (nivel: number) => (nivel ? 1.5 - nivel * 0.33 : 2.3);

function Sistemico() {
  const f = useCurrentFrame();
  const t = f / FPS;
  const yaw = lerp(-0.4, 0.25, ramp(f, -0.5, DUR + 0.5, INOUT));
  const cam = { pos: [Math.sin(yaw) * 13.5, 7.2 - 0.45 * t, -Math.cos(yaw) * 13.5] as V3, target: [0, 0.5, 0.3] as V3, fov: 42 };
  const P = projector(cam);
  const chega = (nivel: number) => 0.5 + nivel * 1.15; // segundo em que a onda chega no anel
  const onda = lerp(0, 6.4, ramp(f, 0.5, 4.6, (x) => x));
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Luz P={P} at={[0, 1, 0]} r={8} op={0.12} />
        <Grade P={P} cam={cam} step={1} op={0.1} x0={-12} x1={12} z0={-9} z1={9} />
        <Poeira P={P} f={f} n={60} span={20} op={0.25} />
        <path d={pathOf(Array.from({ length: 73 }, (_, i) => [onda * Math.cos((i / 72) * Math.PI * 2), 0.02, onda * Math.sin((i / 72) * Math.PI * 2)] as V3), P, true)} stroke={MUSGO} strokeWidth={3} strokeOpacity={0.6 * (1 - ramp(f, 4.2, 4.8))} fill="none" />
        {NOS.map((n, i) => { if (n.pai < 0) return null; const a = NOS[n.pai];
          return <path key={`e${i}`} d={pathOf(parcial([[a.p[0], H(a.nivel), a.p[1]], [n.p[0], H(n.nivel), n.p[1]]], ramp(f, chega(n.nivel) - 1.0, chega(n.nivel), INOUT), 12), P)} stroke={OSSO} strokeOpacity={0.5} strokeWidth={2} fill="none" />; })}
        {NOS.map((n, i) => { const k = n.nivel ? ramp(f, chega(n.nivel) - 0.1, chega(n.nivel) + 0.25) : 1; const top: V3 = [n.p[0], H(n.nivel), n.p[1]], q = P(top);
          const quente = n.nivel === 0 ? 1 : k * (1 - ramp(f, chega(n.nivel) + 0.3, chega(n.nivel) + 1.1));
          return <g key={i} opacity={0.25 + 0.75 * k}>
            <path d={pathOf([[n.p[0], 0, n.p[1]], top], P)} stroke={OSSO} strokeOpacity={0.35} strokeWidth={1.5} />
            <circle cx={q.x} cy={q.y} r={(n.nivel ? 0.16 : 0.3) * q.s} fill={quente > 0.4 ? MUSGO : FUNDO} stroke={quente > 0.4 ? MUSGO : OSSO} strokeWidth={3} />
          </g>; })}
        <Label P={P} at={[0, 3.0, 0]} size={0.32} font="PlexMonoB" color={MUSGO}>REGRA</Label>
        <Label P={P} at={[0, 0.02, -6.1]} size={0.42} font="PlexMonoB" opacity={ramp(f, 0, 0.4)}>SYSTEMIC GAME DESIGN</Label>
      </svg>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="sistemico" component={Sistemico} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
