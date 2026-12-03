// p07 (07:07): pose de referência mexida à mão ("tá vendo esse movimento?") → "replique isso" → a animação passa exatamente por aquele ângulo.
import { Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, Label, MUSGO, OSSO, V3, card, pathOf, projector, ramp, sec, lerp, Proj } from "./comum";
import { Boneco, Cartao, Marca, Palco, Pose, Seta, curva, pontaFaca, trilha } from "./pk";

const DUR = 11.3, FA = 1.35, KREF = 0.62;
const pose = (k: number): Pose => ({ om: lerp(0.9, 3.0, k), co: lerp(-0.2, 0.5, k), quadril: 0.25 });
const REF = pose(KREF);
/** vai e volta suave entre 0 e 1 */
const balanco = (t: number) => 0.5 - 0.5 * Math.cos(t * 2.4);

function P07() {
  const f = useCurrentFrame(), t = f / FPS;
  const cam = trilha(t, [
    [0, [-6.0, 2.6, -8.0], [-3.6, 1.9, 0]],
    [4.4, [-3.4, 2.4, -8.6], [-2.4, 1.9, 0]],
    [6.4, [1.6, 2.8, -8.8], [2.6, 1.7, 0]],
    [DUR, [4.6, 2.3, -7.8], [3.4, 1.7, 0]],
  ]);
  const P = projector(cam);
  const ptA = card([-3.4, 1.9, 0], 0.14), ptB = card([3.4, 1.9, 0], -0.14);
  const E = 1.05, bx = -0.25, by = -1.75;
  const mao = (pt: typeof ptA, p: Pose) => { const [u, v] = pontaFaca(p, FA); return pt(bx + u * E, by + v * E); };
  // referência: a mão "ajusta" a pose até o ângulo final
  const ajusta = ramp(f, 0.8, 2.4);
  const poseA = pose(lerp(0.25, KREF, ajusta));
  const k = balanco(Math.max(0, t - 6.0));
  const casa = Math.max(0, 1 - Math.abs(k - KREF) / 0.08) * ramp(f, 6.5, 7);
  const rastro = Array.from({ length: 12 }, (_, i) => mao(ptB, pose(balanco(Math.max(0, t - 6.0 - i * 0.025)))));
  const cursor = P(mao(ptA, poseA));
  return (
    <Palco P={P} cam={cam} f={f} luz={[lerp(-3, 3.4, ramp(f, 4.5, 6.5)), 2, 1]}>
      <g opacity={ramp(f, 0, 0.5)}>
        <Cartao P={P} pt={ptA} w={3.0} h={3.9} borda={0.5} />
        <Boneco P={P} pt={ptA} x={bx} y={by} pose={poseA} faca facaAng={FA} escala={E} />
        <Label P={P} at={ptA(0, 2.35)} size={0.3} font="BigShoulders" spacing={0.08}>REFERÊNCIA</Label>
        {/* a mão do autor puxando a ponta do facão */}
        <g opacity={ramp(f, 0.5, 0.8) * (1 - ramp(f, 2.6, 3.0))}>
          <circle cx={cursor.x} cy={cursor.y} r={0.16 * cursor.s} fill="none" stroke={MUSGO} strokeWidth={3} />
          <circle cx={cursor.x} cy={cursor.y} r={0.05 * cursor.s} fill={MUSGO} />
        </g>
      </g>
      <Seta P={P} pts={curva(ptA(1.7, 0.4), [0, 3.4, -0.6], ptB(-1.7, 0.4))} k={ramp(f, 3.0, 4.6)} cor={MUSGO} w={3} />
      <Label P={P} at={[0, 3.55, -0.6]} size={0.34} font="BigShoulders" spacing={0.08} color={MUSGO} opacity={ramp(f, 3.8, 4.3)}>REPLIQUE ISSO</Label>
      <g opacity={ramp(f, 4.8, 5.4)}>
        <Cartao P={P} pt={ptB} w={3.0} h={3.9} cor={MUSGO} borda={0.35 + 0.65 * casa} />
        <g opacity={0.55}><Boneco P={P} pt={ptB} x={bx} y={by} pose={REF} faca facaAng={FA} escala={E} cor={MUSGO} /></g>
        <path d={pathOf(rastro, P)} stroke={OSSO} strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.4} />
        <Boneco P={P} pt={ptB} x={bx} y={by} pose={pose(k)} faca facaAng={FA} escala={E} />
        <Label P={P} at={ptB(0, 2.35)} size={0.3} font="BigShoulders" spacing={0.08}>ANIMAÇÃO</Label>
        <Marca P={P} at={ptB(1.05, 1.45)} certo op={ramp(f, 7.0, 7.4)} r={0.2} />
        <Label P={P} at={ptB(0, -2.3)} size={0.24} spacing={0.08} color={MUSGO} opacity={ramp(f, 7.2, 7.6)}>MESMO ÂNGULO</Label>
      </g>
    </Palco>
  );
}

registerRoot(() => <Composition id="p07" component={P07} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
