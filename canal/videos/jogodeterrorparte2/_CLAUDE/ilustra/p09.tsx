// p09 (07:49): a solução que ficou: o corpo cortado na cintura, as mesmas pernas recebendo o tronco de terceira pessoa ou o de primeira.
import { Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, Label, MUSGO, OSSO, V3, card, pathOf, projector, ramp, sec, lerp, INOUT } from "./comum";
import { Boneco, Palco, Seta, curva, trilha } from "./pk";

const DUR = 10, E = 2.0;

function P09() {
  const f = useCurrentFrame(), t = f / FPS;
  const cam = trilha(t, [
    [0, [-4.4, 3.0, -10.4], [0, 2.3, 0]],
    [4.6, [0.6, 2.6, -11.0], [-0.2, 2.1, 0]],
    [DUR, [4.6, 3.2, -10.4], [-0.8, 1.9, 0]],
  ]);
  const P = projector(cam);
  const pt = card([0, 0, 0], 0.0);
  const cint = 1.0 * E;
  const passo = Math.sin(t * 3) * 0.12;
  // tronco 3P: desce, encaixa, depois sai para a esquerda e fica como fantasma
  const d3 = 1 - ramp(f, 0.6, 1.9, INOUT), sai = ramp(f, 4.2, 5.2, INOUT);
  const x3 = lerp(0, -3.2, sai), y3 = d3 * 1.0 + Math.sin(sai * Math.PI) * 0.8;
  const d1 = 1 - ramp(f, 5.0, 6.3, INOUT);
  const mira = { om: 1.0 + Math.sin(t * 2) * 0.05, co: 0.45, om2: 1.35, co2: 0.15 };
  const olho = P(pt(0.08 * E + 0.1, 1.88 * E + d1 * 1.6 - 0.1));
  const encaixe = (t0: number) => { const k = ramp(f, t0, t0 + 0.5); return k > 0 && k < 1 ? 1 - k : 0; };
  return (
    <Palco P={P} cam={cam} f={f} luz={[0, 2, 1]}>
      {/* pernas: sempre as mesmas */}
      <Boneco P={P} pt={pt} escala={E} pose={{ quadril: passo }} tronco={false} cabeca={false} bracos={false} />
      <path d={pathOf([pt(-1.4, cint), pt(1.4, cint)], P)} stroke={MUSGO} strokeWidth={2} strokeDasharray="10 8" opacity={ramp(f, 0.2, 0.6)} />
      <Label P={P} at={pt(1.55, cint)} size={0.2} anchor="start" spacing={0.1} color={MUSGO} opacity={ramp(f, 0.3, 0.7)}>CINTURA</Label>
      {[1.9, 6.3].map((t0, i) => { const k = encaixe(t0), c = P(pt(0, cint)); return k > 0 ? <ellipse key={i} cx={c.x} cy={c.y} rx={(1.2 - k) * 0.9 * c.s} ry={(1.2 - k) * 0.2 * c.s} fill="none" stroke={MUSGO} strokeWidth={3} opacity={k} /> : null; })}
      {/* tronco de terceira pessoa */}
      <g opacity={ramp(f, 0.3, 0.7) * (1 - 0.55 * sai)}>
        <Boneco P={P} pt={pt} x={x3} y={y3} escala={E} pernas={false} pose={{ om: 0.15 - passo, om2: -0.15 + passo }} />
      </g>
      <Label P={P} at={pt(x3 - 1.3, 3.3 + y3)} size={0.3} font="BigShoulders" anchor="end" spacing={0.08} opacity={ramp(f, 1.2, 1.6) * (1 - 0.4 * sai)}>TERCEIRA PESSOA</Label>
      {/* tronco de primeira pessoa: só os braços e a câmera */}
      <g opacity={ramp(f, 4.8, 5.2)}>
        <Boneco P={P} pt={pt} y={d1 * 1.6} escala={E} pernas={false} cabeca={false} pose={mira} />
        <circle cx={olho.x} cy={olho.y} r={0.09 * olho.s} fill={MUSGO} />
        <path d={pathOf([pt(0.26, 1.78 * E + d1 * 1.6), pt(2.2, 1.78 * E + d1 * 1.6 + 0.7)], P)} stroke={MUSGO} strokeWidth={1.5} strokeDasharray="6 6" />
        <path d={pathOf([pt(0.26, 1.78 * E + d1 * 1.6), pt(2.2, 1.78 * E + d1 * 1.6 - 0.9)], P)} stroke={MUSGO} strokeWidth={1.5} strokeDasharray="6 6" />
        <Label P={P} at={pt(1.3, 4.6 + d1 * 1.6)} size={0.3} font="BigShoulders" spacing={0.08} opacity={ramp(f, 6.0, 6.4)}>PRIMEIRA PESSOA</Label>
      </g>
      <Seta P={P} pts={curva([-2.2, 0.15, -0.6], [-1.1, -0.1, -0.9], [-0.4, 0.15, -0.6])} k={ramp(f, 7.0, 7.8)} cor={MUSGO} w={2.5} />
      <Label P={P} at={[0, -0.45, -1.0]} size={0.36} font="BigShoulders" spacing={0.08} color={MUSGO} opacity={ramp(f, 7.4, 7.9)}>MESMAS PERNAS</Label>
      {OSSO && null}
    </Palco>
  );
}

registerRoot(() => <Composition id="p09" component={P09} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
