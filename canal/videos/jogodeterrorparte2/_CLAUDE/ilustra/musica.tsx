// musica (~17:15): a forma de onda da música (envelope real de MUS_Menu_AmazonianLullaby, 12 s a partir de 0:20), com a câmera
// correndo junto da agulha.
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, FUNDO, Grade, Grao, INOUT, Luz, MUSGO, OSSO, Poeira, V3, Vinheta, css, lerp, pathOf, projector, ramp, sec } from "./comum";
import onda from "./onda.json";

const DUR = 6.0, N = onda.rms.length, PASSO = 0.085, X0 = -(N * PASSO) / 2, Y0 = 1.25;

function Musica() {
  const f = useCurrentFrame();
  const t = f / FPS;
  const k = ramp(f, 0, DUR, (x) => x);
  const xa = lerp(X0 + 1.5, -X0 - 1.5, k); // agulha
  const ent = ramp(f, 0, 0.6, INOUT);
  const cam = { pos: [xa - lerp(4.2, 2.8, ent), 2.3 - 0.5 * ent, -6.4 + 0.8 * Math.sin(t * 0.6)] as V3, target: [xa + 1.2, Y0 - 0.1, 0.6] as V3, fov: 40, roll: -0.04 };
  const P = projector(cam);
  const barras: React.ReactNode[] = [];
  for (let i = 0; i < N; i++) {
    const x = X0 + i * PASSO;
    if (Math.abs(x - xa) > 11) continue;
    const a = onda.rms[i] * 0.85 + onda.peak[i] * 0.35;
    const passou = x <= xa;
    const perto = Math.max(0, 1 - Math.abs(x - xa) / 0.5);
    const hh = 0.06 + a * 1.0 * (passou ? 1 : 0.75) + perto * 0.12;
    const s = P([x, Y0, 0]).s;
    barras.push(<path key={i} d={pathOf([[x, Y0 - hh, 0], [x, Y0 + hh, 0]], P)} stroke={passou ? OSSO : OSSO} strokeOpacity={passou ? 0.95 : 0.16} strokeWidth={Math.max(1, 0.045 * s)} strokeLinecap="round" />);
  }
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Luz P={P} at={[xa, Y0, 0.5]} r={6} op={0.09} />
        <Grade P={P} cam={cam} step={1} op={0.1} x0={-14} x1={14} z0={-6} z1={12} />
        <Poeira P={P} f={f} n={70} cx={xa} span={20} op={0.25} />
        <path d={pathOf([[X0, Y0, 0], [-X0, Y0, 0]], P)} stroke={OSSO} strokeOpacity={0.15} strokeWidth={1} />
        {barras}
        {/* agulha */}
        <path d={pathOf([[xa, 0, 0], [xa, Y0 + 1.6, 0]], P)} stroke={MUSGO} strokeWidth={4} />
        {(() => { const q = P([xa, Y0 + 1.6, 0]); return <circle cx={q.x} cy={q.y} r={0.08 * q.s} fill={MUSGO} />; })()}
        {(() => { const q = P([xa, 0, 0]); return <ellipse cx={q.x} cy={q.y} rx={0.5 * q.s} ry={0.12 * q.s} fill={MUSGO} opacity={0.35} />; })()}
      </svg>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="musica" component={Musica} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
