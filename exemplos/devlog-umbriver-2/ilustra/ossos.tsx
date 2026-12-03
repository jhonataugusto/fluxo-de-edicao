// ossos: o esqueleto da Boiúna (32 ossos) ondulando, com a onda crescendo da cabeça até 90 cm no rabo.
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, FUNDO, Grade, Grao, INOUT, Label, Luz, MUSGO, OSSO, Poeira, V3, Vinheta, css, lerp3, pathOf, projector, ramp, sec } from "./comum";

const DUR = 7.0, N = 32, X0 = -6.5, X1 = 6.5, AMP = 1.7; // AMP: 90 cm desenhados fora de escala
const env = (u: number) => AMP * Math.pow(u, 1.6);

function Ossos() {
  const f = useCurrentFrame();
  const t = f / FPS;
  const k = ramp(f, 0, DUR, INOUT);
  const cx = -0.3 + k * 1.1;
  const cam = { pos: [cx, 8.6 - k * 1.2, -6.6 + k * 0.6] as V3, target: [cx, 0, 0.9] as V3, fov: 52, roll: 0 };
  const P = projector(cam);
  const onda = ramp(f, 1.3, 2.8, INOUT);
  const junta = (i: number): V3 => { const u = i / N; return [X0 + (X1 - X0) * u, 0.25, onda * env(u) * Math.sin(2 * Math.PI * (1.3 * u - 0.85 * t))]; };
  const js = Array.from({ length: N + 1 }, (_, i) => junta(i));
  const vis = (i: number) => ramp(f, 0.1 + i * 0.035, 0.3 + i * 0.035);
  const nVis = js.slice(0, N).filter((_, i) => vis(i) > 0.5).length;
  const envPts = (sg: number) => Array.from({ length: 60 }, (_, i): V3 => { const u = i / 59; return [X0 + (X1 - X0) * u, 0.01, sg * env(u)]; });
  const cauda = js[N];
  const medida = ramp(f, 2.6, 3.4);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Luz P={P} at={[0, 0, 0]} r={11} op={0.1} />
        <Grade P={P} cam={cam} step={1} op={0.1} x0={-14} x1={14} z0={-8} z1={10} />
        <Poeira P={P} f={f} n={60} span={30} op={0.25} />
        {/* envelope da onda: cresce até o rabo */}
        {[1, -1].map((sg) => <path key={sg} d={pathOf(envPts(sg), P)} stroke={MUSGO} strokeWidth={2.5} strokeDasharray="10 8" fill="none" opacity={0.85 * onda} />)}
        <path d={pathOf([[X0 - 0.5, 0.01, 0], [X1 + 0.5, 0.01, 0]], P)} stroke={OSSO} strokeOpacity={0.25} strokeWidth={1.5} strokeDasharray="3 8" />
        {/* sombras dos ossos no chão */}
        <path d={pathOf(js.map(([x, , z]) => [x, 0.0, z] as V3), P)} stroke={OSSO} strokeOpacity={0.12} strokeWidth={10} fill="none" strokeLinecap="round" />
        {/* ossos no estilo do Blender: losango da junta à ponta */}
        {js.slice(0, N).map((a, i) => {
          const b = js[i + 1], o = vis(i);
          if (o <= 0) return null;
          const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz), nx = -dz / l, nz = dx / l;
          const w = 0.21 * (1 - (i / N) * 0.55);
          const m: V3 = [a[0] + dx * 0.22, 0.25, a[2] + dz * 0.22];
          const lado = (sg: number): V3 => [m[0] + nx * w * sg, 0.25, m[2] + nz * w * sg];
          const cima: V3 = [m[0], 0.25 + w, m[2]];
          const qa = P(a);
          return <g key={i} opacity={o}>
            <path d={pathOf([a, lado(1), b, lado(-1)], P, true)} fill={OSSO} opacity={0.92} />
            <path d={pathOf([a, cima, b], P)} stroke={FUNDO} strokeOpacity={0.45} strokeWidth={1.5} fill="none" />
            <circle cx={qa.x} cy={qa.y} r={w * 0.55 * qa.s} fill={FUNDO} stroke={OSSO} strokeWidth={2} />
          </g>;
        })}
        {/* medida no rabo */}
        <g opacity={medida}>
          {(() => { const base: V3 = [X1, 0.01, 0], topo: V3 = [X1, 0.01, env(1)], q1 = P(base), q2 = P(topo), qc = P(cauda);
            return <g>
              <path d={pathOf([base, topo], P)} stroke={MUSGO} strokeWidth={4} />
              {[base, topo].map((p, i) => <path key={i} d={pathOf([[p[0] - 0.25, 0.01, p[2]], [p[0] + 0.25, 0.01, p[2]]], P)} stroke={MUSGO} strokeWidth={4} />)}
              <circle cx={qc.x} cy={qc.y} r={10} fill="none" stroke={MUSGO} strokeWidth={2.5} />
              <text x={(q1.x + q2.x) / 2 + 34} y={(q1.y + q2.y) / 2} fontFamily="BigShoulders" fontSize={74} fill={OSSO} dominantBaseline="middle">90 cm</text>
            </g>; })()}
        </g>
        <text x={130} y={210} fontFamily="BigShoulders" fontSize={170} fill={OSSO}>{nVis}</text>
        <text x={136} y={262} fontFamily="PlexMono" fontSize={34} letterSpacing={8} fill={OSSO} opacity={0.8 * ramp(f, 0.2, 0.6)}>OSSOS</text>
      </svg>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="ossos" component={Ossos} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
