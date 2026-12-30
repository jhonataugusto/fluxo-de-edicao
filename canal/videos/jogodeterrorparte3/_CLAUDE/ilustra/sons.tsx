// sons (bloco D, lacuna): os sons das criaturas, um por monstro, 1,5 s cada (envelope real das faixas do jogo).
// A agulha anda junto do áudio (out/sons.wav entra no mp4 depois do render).
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, FUNDO, Grade, Grao, Label, Luz, MUSGO, OSSO, Poeira, V3, Vinheta, css, lerp, pathOf, projector, sec } from "./comum";
import sons from "./sons.json";

const SEG = 1.5, DUR = SEG * sons.length, PASSO = 0.07, LARG = 60 * PASSO, GAP = 1.4, Y0 = 1.25;
const x0 = (i: number) => i * (LARG + GAP);

function Sons() {
  const f = useCurrentFrame();
  const t = f / FPS;
  const i = Math.min(sons.length - 1, Math.floor(t / SEG));
  const xa = x0(i) + ((t - i * SEG) / SEG) * LARG; // agulha
  const cx = lerp(x0(0) + LARG / 2, x0(sons.length - 1) + LARG / 2, Math.min(1, t / (DUR - 0.3)));
  const cam = { pos: [cx - 2.6, 2.4, -6.2 + 0.5 * Math.sin(t * 0.5)] as V3, target: [cx + 0.6, Y0 - 0.1, 0.4] as V3, fov: 40, roll: -0.035 };
  const P = projector(cam);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Luz P={P} at={[xa, Y0, 0.5]} r={5} op={0.1} color={MUSGO} />
        <Grade P={P} cam={cam} step={1} op={0.1} x0={-6} x1={50} z0={-6} z1={12} />
        <Poeira P={P} f={f} n={80} cx={cx} span={22} op={0.25} />
        {sons.map((s, k) => {
          const ativo = k === i, passou = k < i;
          return <g key={k}>
            {s.rms.map((a, j) => {
              const x = x0(k) + j * PASSO;
              const tocado = passou || (ativo && x <= xa);
              const hh = 0.04 + a * 0.95;
              return <path key={j} d={pathOf([[x, Y0 - hh, 0], [x, Y0 + hh, 0]], P)} stroke={tocado && ativo ? MUSGO : OSSO}
                strokeOpacity={tocado ? 0.95 : 0.18} strokeWidth={Math.max(1, 0.04 * P([x, Y0, 0]).s)} strokeLinecap="round" />;
            })}
            <Label P={P} at={[x0(k) + LARG / 2, 0.02, -0.2]} size={0.26} color={OSSO} opacity={ativo ? 1 : passou ? 0.35 : 0.2} font="PlexMonoB">{s.nome}</Label>
            <Label P={P} at={[x0(k) + LARG / 2, 0.02, -0.75]} size={0.16} color={OSSO} opacity={ativo ? 0.6 : 0.15}>{`MONSTRO 0${k + 1} · SOM NO EDITOR`}</Label>
          </g>;
        })}
        <path d={pathOf([[xa, 0, 0], [xa, Y0 + 1.4, 0]], P)} stroke={MUSGO} strokeWidth={3} />
      </svg>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="sons" component={Sons} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
