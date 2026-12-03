// p04 (06:13): o golpe de facão que a IA não acertava (lâmina na linha do braço, golpe curto) × o golpe certo (arco de cima para baixo).
import { Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { ERRO, FPS, Label, MUSGO, OSSO, V3, card, pathOf, projector, ramp, sec, lerp, Proj } from "./comum";
import { Boneco, Marca, Palco, Pose, pontaFaca, trilha } from "./pk";

const DUR = 9.7, CICLO = 1.5, ESC = 1.9;
type Pt2 = (u: number, v: number) => V3;
/** Golpe: sobe devagar, desce rápido, volta. 0 = guarda, 1 = no alto. */
const fase = (t: number) => { const c = (((t % CICLO) + CICLO) % CICLO) / CICLO;
  if (c < 0.5) return 1 - Math.pow(1 - c / 0.5, 2); if (c < 0.62) return 1 - Math.pow((c - 0.5) / 0.12, 0.7) * 1.25; return lerp(-0.25, 0, (c - 0.62) / 0.38); };
const poseErrada = (k: number): Pose => ({ om: lerp(0.9, 1.75, k), co: lerp(0.3, -0.15, k), quadril: 0.15 });
const poseCerta = (k: number): Pose => ({ om: lerp(1.0, 3.0, k), co: lerp(-0.2, 0.5, k), quadril: 0.25 });

function Lado({ P, pt, t, certo, op }: { P: Proj; pt: Pt2; t: number; certo: boolean; op: number }) {
  const pose = certo ? poseCerta : poseErrada, fa = certo ? 1.35 : 0.05, cor = certo ? MUSGO : ERRO;
  const rastro = Array.from({ length: 14 }, (_, i) => { const [u, v] = pontaFaca(pose(fase(t - i * 0.02)), fa); return pt(u * ESC, v * ESC); });
  const arco = Array.from({ length: 30 }, (_, i) => { const [u, v] = pontaFaca(pose(1.0 - (i / 29) * 1.25), fa); return pt(u * ESC, v * ESC); });
  return <g opacity={op}>
    <path d={pathOf(arco, P)} stroke={cor} strokeWidth={2} strokeDasharray="6 8" fill="none" opacity={0.7} />
    <path d={pathOf(rastro, P)} stroke={cor} strokeWidth={10} strokeLinecap="round" fill="none" opacity={0.55} />
    <Boneco P={P} pt={pt} pose={pose(fase(t))} faca facaAng={fa} escala={ESC} />
    <Marca P={P} at={pt(1.7, 4.0)} certo={certo} r={0.32} />
  </g>;
}

function P04() {
  const f = useCurrentFrame(), t = f / FPS;
  const cam = trilha(t, [
    [0, [-5.6, 2.8, -10.2], [-3.4, 2.15, 0]],
    [4.2, [-3.8, 2.4, -9.4], [-2.8, 2.15, 0]],
    [5.6, [2.2, 2.8, -10.0], [3.0, 2.15, 0]],
    [DUR, [4.8, 2.4, -9.2], [3.4, 2.15, 0]],
  ]);
  const P = projector(cam);
  const ptA = card([-3.4, 0, 0], 0.15), ptB = card([3.0, 0, 0], -0.15);
  return (
    <Palco P={P} cam={cam} f={f} luz={[lerp(-3, 3, ramp(f, 4, 6)), 2, 1]}>
      <Lado P={P} pt={ptA} t={t} certo={false} op={ramp(f, 0, 0.5)} />
      <Lado P={P} pt={ptB} t={t + 0.4} certo op={ramp(f, 4.4, 5.0)} />
      <path d={pathOf([[-1.6, 0, -0.5], [1.4, 0, -0.5]], P)} stroke={OSSO} strokeOpacity={0.4 * ramp(f, 4, 4.8)} strokeWidth={2} strokeDasharray="12 10" />
      <Label P={P} at={ptA(0.4, -0.4)} size={0.3} font="BigShoulders" spacing={0.08} color={ERRO} opacity={ramp(f, 0.6, 1.0)}>O QUE SAÍA</Label>
      <Label P={P} at={ptB(0.4, -0.4)} size={0.3} font="BigShoulders" spacing={0.08} color={MUSGO} opacity={ramp(f, 5.0, 5.4)}>O QUE EU QUERIA</Label>
    </Palco>
  );
}

registerRoot(() => <Composition id="p04" component={P04} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
