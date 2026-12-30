// p12 (~10:02): o soldado se jogava no chão duro como uma tábua; depois da correção ele fica de pé.
import { Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { ERRO, FPS, Grade, INOUT, Label, Luz, MUSGO, OSSO, Poeira, V3, lerp, pathOf, projector, ramp, sec } from "./comum";
import { Boneco, EM_PE, Quadro } from "./pecas";

const DUR = 4.3;
const A = -2.2, B = 2.2;

function P12() {
  const f = useCurrentFrame();
  const k = ramp(f, 0, DUR, INOUT);
  const cam = { pos: [lerp(-3.6, 2.4, k), 1.9, -6.2] as V3, target: [lerp(-2.0, 1.2, k), 0.9, 0] as V3, fov: 40 };
  const P = projector(cam);
  // antes: cai rígido em volta do pé, com um quique seco (é o defeito)
  const tq = f / FPS;
  const qu = tq < 0.4 ? 0 : Math.min(1, ((tq - 0.4) / 0.6) ** 2);
  const th = qu * (Math.PI / 2 - 0.06) + (tq > 1.0 && tq < 1.2 ? -0.06 * Math.sin(((tq - 1.0) / 0.2) * Math.PI) : 0);
  const tomb = (p: V3): V3 => [A + p[0] - p[1] * Math.sin(th), p[1] * Math.cos(th) + 0.04 + p[0] * Math.sin(th) * 0, p[2]];
  const fant = (p: V3): V3 => [A + p[0], p[1], p[2]];
  const arco = Array.from({ length: 20 }, (_, i): V3 => { const a = (i / 19) * qu * (Math.PI / 2); return [A - 1.9 * Math.sin(a), 1.9 * Math.cos(a), 0.3]; });
  const ok = ramp(f, 1.6, 2.4);
  const respira = 0.012 * Math.sin(tq * 3);
  const pe = (p: V3): V3 => [B + p[0], p[1] * (1 + respira), p[2]];
  return <Quadro>
    <Luz P={P} at={[A, 0.5, 1]} r={4} op={0.06} color={ERRO} />
    <Luz P={P} at={[B, 1, 1]} r={5} op={0.1} />
    <Grade P={P} cam={cam} step={0.5} op={0.12} x0={-8} x1={8} z0={-5} z1={6} />
    <Poeira P={P} f={f} n={50} span={14} op={0.2} />
    <Boneco P={P} pose={EM_PE} tr={fant} op={0.12} />
    <path d={pathOf(arco, P)} stroke={ERRO} strokeWidth={2.5} strokeDasharray="6 6" fill="none" />
    <Boneco P={P} pose={EM_PE} tr={tomb} cor={ERRO} />
    <Label P={P} at={[A, 2.45, 0]} size={0.24} font="PlexMonoB" color={ERRO}>ANTES</Label>
    <g opacity={ok}>
      {(() => { const q = P([B, 0.01, 0]); return <ellipse cx={q.x} cy={q.y} rx={0.6 * q.s} ry={0.14 * q.s} fill={MUSGO} opacity={0.35} />; })()}
      <Boneco P={P} pose={EM_PE} tr={pe} cor={OSSO} />
      <Label P={P} at={[B, 2.45, 0]} size={0.24} font="PlexMonoB" color={MUSGO}>DEPOIS</Label>
    </g>
  </Quadro>;
}

registerRoot(() => <Composition id="p12" component={P12} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
