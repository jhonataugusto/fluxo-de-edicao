// p06 (06:46): tentativa falha atrás de tentativa gastando token à toa × ajustar o modelo direto no editor 3D, que ela entende na hora.
import { Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { ERRO, FPS, Label, MUSGO, OSSO, V3, card, pathOf, projector, ramp, sec, lerp, INOUT } from "./comum";
import { Boneco, Cartao, Marca, Palco, trilha } from "./pk";

const DUR = 12, NT = 5, T0 = 0.4, PASSO = 1.15;
const MED: V3 = [1.6, 0.4, -0.6];

function P06() {
  const f = useCurrentFrame(), t = f / FPS;
  const cam = trilha(t, [
    [0, [-4.4, 3.0, -9.0], [-1.6, 1.9, 0]],
    [6.0, [-1.6, 2.8, -9.6], [-0.4, 1.9, 0]],
    [7.6, [4.6, 2.8, -8.6], [5.6, 1.65, 0]],
    [DUR, [7.2, 2.4, -8.2], [6.0, 1.65, 0]],
  ]);
  const P = projector(cam);
  const n = Math.max(0, Math.min(NT, Math.floor((t - T0) / PASSO) + 1));
  const nivel = Math.min(1, (t - T0) / (PASSO * NT)) * 0.92;
  const sM = P(MED).s;
  // B: o modelo no editor 3D, braço girado direto pelo gizmo
  const ptE = card([6.0, 1.9, 0], -0.12);
  const gira = ramp(f, 8.4, 9.6, INOUT);
  const pose = { om: lerp(1.3, 2.2, gira), co: lerp(0.2, 0.35, gira), quadril: 0.2 };
  const E = 1.05, bx = -0.2, by = -1.75;
  const ombro = P(ptE(bx + 0.05 * E, by + 1.62 * E));
  return (
    <Palco P={P} cam={cam} f={f} luz={[lerp(-1.5, 6, ramp(f, 6, 8)), 2, 1]}>
      {Array.from({ length: n }, (_, i) => {
        const e = ramp(f, T0 + i * PASSO, T0 + i * PASSO + 0.4);
        const pt = card([-3.4 + i * 0.55, 1.9 + i * 0.12, 0.2 - i * 0.55], 0.2);
        return <g key={i} opacity={e * (1 - 0.5 * ramp(f, 7, 8))}>
          <Cartao P={P} pt={pt} w={2.0} h={2.6} cor={ERRO} borda={0.8} fill={0.95} />
          <Boneco P={P} pt={pt} x={-0.15} y={-1.2} pose={{ om: 1.2 + (i % 3) * 0.25, co: 0.3 - i * 0.12 }} faca facaAng={0.1 + i * 0.15} escala={0.75} />
          <Marca P={P} at={pt(0.6, 0.9)} certo={false} r={0.16} />
        </g>;
      })}
      <Label P={P} at={[-1.4, 4.2, -1.0]} size={0.3} font="BigShoulders" spacing={0.08} color={ERRO} opacity={ramp(f, 3.0, 3.4) * (1 - ramp(f, 7, 7.6))}>TENTATIVAS</Label>
      {/* medidor de tokens: sobe a cada tentativa e para quando o ajuste é direto */}
      <g opacity={ramp(f, 0.2, 0.6)}>
        <path d={pathOf([MED, [MED[0], MED[1] + 3.2, MED[2]]], P)} stroke={OSSO} strokeOpacity={0.18} strokeWidth={0.32 * sM} />
        <path d={pathOf([MED, [MED[0], MED[1] + 3.2 * Math.max(0.02, nivel), MED[2]]], P)} stroke={ERRO} strokeWidth={0.32 * sM} />
        <Label P={P} at={[MED[0], MED[1] - 0.4, MED[2]]} size={0.22} spacing={0.1}>TOKENS</Label>
      </g>
      {/* B */}
      <g opacity={ramp(f, 6.8, 7.4)}>
        <Cartao P={P} pt={ptE} w={3.0} h={3.9} cor={MUSGO} borda={gira > 0.9 ? 1 : 0.4} />
        <path d={pathOf([ptE(-1.5, -1.0), ptE(1.5, -1.0)], P)} stroke={OSSO} strokeOpacity={0.12} />
        <Boneco P={P} pt={ptE} x={bx} y={by} pose={pose} faca facaAng={1.35} escala={E} />
        <circle cx={ombro.x} cy={ombro.y} r={0.55 * ombro.s} fill="none" stroke={MUSGO} strokeWidth={3} strokeDasharray="10 7" transform={`rotate(${t * 40} ${ombro.x} ${ombro.y})`} opacity={ramp(f, 7.8, 8.2)} />
        <Label P={P} at={ptE(0, 2.35)} size={0.3} font="BigShoulders" spacing={0.08}>EDITOR 3D</Label>
        <Marca P={P} at={ptE(1.05, 1.45)} certo op={ramp(f, 9.7, 10.0)} r={0.22} />
        <Label P={P} at={ptE(0, -2.35)} size={0.26} font="BigShoulders" spacing={0.08} color={MUSGO} opacity={ramp(f, 9.9, 10.3)}>DIRETO NO MODELO</Label>
      </g>
    </Palco>
  );
}

registerRoot(() => <Composition id="p06" component={P06} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
