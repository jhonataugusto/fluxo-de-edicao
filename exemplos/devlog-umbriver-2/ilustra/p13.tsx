// p13 (~11:10): a Boiúna gerada ficou boa, num estilo puxado das grandes referências de terror (névoa e mansão, genéricas).
import { Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { Cantos, FPS, Grade, INOUT, Label, Luz, MUSGO, OSSO, OUT, Poeira, Proj, V3, card, lerp, lerp3, pathOf, projector, ramp, sec } from "./comum";
import { Aneis, Cobra, h01 } from "./cena";
import { Pt2, Quadro, rect } from "./pecas";

const DUR = 8.6;
const RA: V3 = [-4.2, 2.4, 3], RB: V3 = [4.2, 2.4, 3];

function Neblina({ P, pt, f }: { P: Proj; pt: Pt2; f: number }) {
  const t = f / 60;
  return <g>
    <path d={rect(pt, P, -1.8, -1.2, 1.8, 1.2)} fill="#141317" stroke={OSSO} strokeOpacity={0.5} strokeWidth={2} />
    {Array.from({ length: 9 }, (_, i) => { const u = -1.5 + i * 0.37, hh = 0.9 + h01(i) * 0.9;
      return <path key={i} d={pathOf([pt(u - 0.04, -1.0), pt(u - 0.03, -1.0 + hh), pt(u + 0.03, -1.0 + hh), pt(u + 0.04, -1.0)], P, true)} fill={OSSO} opacity={0.1 + 0.15 * h01(i + 4)} />; })}
    {[-0.6, -0.2, 0.25].map((v, i) => <path key={i} d={rect(pt, P, -1.8, v - 0.12, 1.8, v + 0.12)} fill={OSSO} opacity={0.08 + 0.03 * Math.sin(t + i)} />)}
  </g>;
}

function Mansao({ P, pt }: { P: Proj; pt: Pt2 }) {
  return <g>
    <path d={rect(pt, P, -1.8, -1.2, 1.8, 1.2)} fill="#141317" stroke={OSSO} strokeOpacity={0.5} strokeWidth={2} />
    <path d={pathOf([pt(-1.3, -1.0), pt(-1.3, 0.1), pt(-0.6, 0.1), pt(0, 0.75), pt(0.6, 0.1), pt(1.3, 0.1), pt(1.3, -1.0)], P, true)} fill={OSSO} opacity={0.16} />
    {[-1.0, -0.6, 0.6, 1.0].flatMap((u) => [-0.6, -0.2].map((v) => <path key={`${u}${v}`} d={rect(pt, P, u - 0.1, v - 0.13, u + 0.1, v + 0.13)} fill={OSSO} opacity={0.45} />))}
    <path d={rect(pt, P, -0.18, -1.0, 0.18, -0.35)} fill={OSSO} opacity={0.3} />
  </g>;
}

const caminho = (u: number): V3 => [u - 3.2, 0, 0.7 * Math.sin(u * 1.1)];

function P13() {
  const f = useCurrentFrame();
  const t = f / FPS, k = ramp(f, 0, DUR, INOUT);
  const cam = { pos: [lerp(-2.2, 2.0, k), lerp(4.6, 2.9, k), lerp(-8.4, -7.0, k)] as V3, target: [lerp(-0.4, 0.4, k), 1.1, 1.2] as V3, fov: 46 };
  const P = projector(cam);
  const ptA = card(RA, -0.35), ptB = card(RB, 0.35);
  const vA = ramp(f, 0.3, 1.3, OUT), vB = ramp(f, 1.0, 2.0, OUT);
  const fio = ramp(f, 2.4, 3.6, INOUT);
  const cab = 2.6 + t * 0.25;
  const head = caminho(cab), meio = caminho(cab - 2.4);
  const estilo = ramp(f, 3.6, 4.4);
  return <Quadro>
    <Luz P={P} at={[0, 0.5, 1]} r={7} op={0.1} />
    <Grade P={P} cam={cam} step={1} op={0.1} x0={-14} x1={14} z0={-8} z1={12} />
    <Poeira P={P} f={f} n={70} span={22} op={0.25} />
    <g opacity={vA}>
      <Neblina P={P} pt={ptA} f={f} />
      <Label P={P} at={ptA(0, 1.6)} size={0.26} font="PlexMonoB" opacity={0.85}>REFERÊNCIA</Label>
    </g>
    <g opacity={vB}>
      <Mansao P={P} pt={ptB} />
      <Label P={P} at={ptB(0, 1.6)} size={0.26} font="PlexMonoB" opacity={0.85}>REFERÊNCIA</Label>
    </g>
    {/* fios das referências até a cobra */}
    {[ptA(1.8, -1.2), ptB(-1.8, -1.2)].map((a, i) => <path key={i} d={pathOf([a, lerp3(a, [meio[0], 0.3, meio[2]], fio)], P)} stroke={MUSGO} strokeWidth={2.5} strokeDasharray="8 7" />)}
    <Aneis P={P} f={f} at={(tt) => caminho(2.6 + tt * 0.25)} op={0.25} />
    <Cobra P={P} f={f} caminho={caminho} cab={cab} n={26} passo={0.2} larg={0.2} />
    <g opacity={estilo}>
      <Cantos P={P} pt={card([meio[0], 0.6, meio[2]])} w={5.6} h={1.6} k={0.3} op={0.9} color={MUSGO} />
      <Label P={P} at={[meio[0], 1.75, meio[2]]} size={0.3} font="BigShoulders" color={MUSGO} spacing={0.08}>ESTILO</Label>
    </g>
  </Quadro>;
}

registerRoot(() => <Composition id="p13" component={P13} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
