// ouve (bloco E): o Corpo-Seco não vê. O jogador passa em silêncio e nada acontece; um passo faz barulho, a onda chega e ele vira.
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { ERRO, FPS, FUNDO, Grade, Grao, INOUT, Label, Luz, MUSGO, OSSO, V3, Vinheta, css, lerp, projector, ramp, sec } from "./comum";

const DUR = 7.0, CS: V3 = [0, 0.02, 0], PASSO = 3.4;
const xDe = (f: number) => lerp(-3.6, 3.2, ramp(f, 0.4, 5.6, INOUT));

function Ouve() {
  const f = useCurrentFrame();
  const t = f / FPS;
  const yaw = lerp(0.35, -0.2, ramp(f, 0, DUR, INOUT));
  const cam = { pos: [Math.sin(yaw) * 7, 6.5 - 0.2 * t, -Math.cos(yaw) * 7] as V3, target: [0, 0, 0.6] as V3, fov: 44 };
  const P = projector(cam);
  const jx = xDe(f), J: V3 = [jx, 0.02, 4.0];
  const onda = Math.max(0, t - PASSO), po = P([xDe(sec(PASSO)), 0.02, 4.0]);
  const vira = ramp(f, PASSO + 0.9, PASSO + 1.2, INOUT);
  const q = P(CS), qj = P(J);
  // ângulo na tela, do Corpo-Seco até o jogador
  const alvo = Math.atan2(qj.y - q.y, qj.x - q.x);
  const ang = lerp(-Math.PI / 2, alvo, vira), s = 0.45 * q.s;
  const tri = [0, 2.4, 3.9].map((a) => `${q.x + Math.cos(ang + a) * s * (a ? 0.7 : 1.3)},${q.y + Math.sin(ang + a) * s * (a ? 0.7 : 1.3)}`).join(" ");
  const qo = P([0, 1.3, 0]);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Luz P={P} at={CS} r={6} op={0.1} />
        <Grade P={P} cam={cam} step={1} op={0.1} x0={-10} x1={10} z0={-6} z1={8} />
        {Array.from({ length: 14 }, (_, i) => { const x = -3.6 + i * 0.5; if (x > jx) return null; const p = P([x, 0.02, 4.0 + (i % 2 ? 0.12 : -0.12)]);
          return <circle key={i} cx={p.x} cy={p.y} r={0.05 * p.s} fill={OSSO} opacity={0.25} />; })}
        {t > PASSO && [0, 0.25, 0.5].map((d, i) => { const r = Math.max(0, onda - d) * 3.2;
          return r > 0 && r < 5 ? <ellipse key={i} cx={po.x} cy={po.y} rx={r * po.s} ry={r * po.s * 0.55} fill="none" stroke={MUSGO} strokeWidth={3} opacity={1 - r / 5} /> : null; })}
        <circle cx={qj.x} cy={qj.y} r={0.28 * qj.s} fill={OSSO} />
        <polygon points={tri} fill={OSSO} stroke={FUNDO} strokeWidth={3} />
        <g opacity={ramp(f, 0.5, 1.0)}>
          <ellipse cx={qo.x} cy={qo.y} rx={0.35 * q.s} ry={0.18 * q.s} fill="none" stroke={OSSO} strokeWidth={3} />
          <circle cx={qo.x} cy={qo.y} r={0.08 * q.s} fill={OSSO} />
          <path d={`M${qo.x - 0.42 * q.s} ${qo.y + 0.25 * q.s}L${qo.x + 0.42 * q.s} ${qo.y - 0.25 * q.s}`} stroke={ERRO} strokeWidth={5} strokeLinecap="round" />
        </g>
        <Label P={P} at={[0, 0.02, -0.9]} size={0.26} font="PlexMonoB" opacity={ramp(f, 0.6, 1.1)}>CORPO-SECO</Label>
        <Label P={P} at={[0, 0.02, -1.4]} size={0.18} color={vira > 0.5 ? MUSGO : OSSO} opacity={0.8}>{vira > 0.5 ? "SÓ OUVE" : "NÃO VÊ"}</Label>
      </svg>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="ouve" component={Ouve} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
