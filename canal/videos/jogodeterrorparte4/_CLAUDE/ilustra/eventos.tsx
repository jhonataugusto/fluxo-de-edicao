// eventos (voz 11): a mesma floresta em outra dimensão, com eventos que mudam a noite; a chuva de sangue em destaque
import { Composition, registerRoot, useCurrentFrame } from "raea";
import { Cylinder, Mesh3d } from "raea/mesh";
import { StandardMaterial } from "raea/pbr";
import { Transform } from "raea/transform";
import React from "react";
import { FPS, Grade, INOUT, Label, Luz, OSSO, Poeira, V3, lerp, pathOf, ramp, sec } from "./comum";
import { Cartao, Cena, anel, camGrade } from "./fig";

const DUR = 8.5, AC = "#a8432f";
const EV = ["ECLIPSE", "CÉU VERMELHO", "CHUVA", "CHUVA DE SANGUE", "CHEIA", "GÁS", "QUEIMADA"];
const h = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const ARV = Array.from({ length: 34 }, (_, i) => { const a = h(i) * 6.283, r = 1.2 + 3.4 * h(i + 50); return { p: [Math.cos(a) * r, 0, Math.sin(a) * r] as V3, alt: 1.6 + 2.2 * h(i + 9), w: 0.06 + 0.08 * h(i + 3) }; });

function Eventos() {
  const f = useCurrentFrame(), t = f / FPS;
  const yaw = 0.25 + t * 0.06, r = lerp(15, 13.5, ramp(f, 0, DUR, INOUT));
  const cam = { pos: [Math.sin(yaw) * r, 5.2, Math.cos(yaw) * r] as V3, target: [0, 1.8, 0] as V3, fov: 40 };
  const kIn = ramp(f, 0, 0.8, INOUT), kSa = ramp(f, 4.6, 5.3, INOUT);
  return <Cena cam={cam} acento={AC} svg={(P) => <>
    <Luz P={P} at={[0, 1, 0]} r={9} op={0.12} />
    <Luz P={P} at={[0, 3, 0]} r={7} color={AC} op={0.14 * kSa} />
    <Grade P={P} cam={camGrade(cam)} step={1} op={0.1} x0={-14} x1={14} z0={-12} z1={12} />
    <Poeira P={P} f={f} n={60} span={20} op={0.25 * (1 - kSa)} />
    <path d={pathOf(anel([0, 0.02, 0], 5.2), P, true)} stroke={OSSO} strokeOpacity={0.35 * kIn} strokeWidth={2} strokeDasharray="10 8" fill="none" />
    {EV.map((n, i) => { const a = (i / EV.length) * 6.283 + 0.4, k = ramp(f, 0.8 + i * 0.4, 1.2 + i * 0.4, INOUT), sangue = i === 3;
      const p: V3 = [Math.cos(a) * 5.6, 3.6 + 0.5 * Math.sin(i * 2.3), Math.sin(a) * 5.6];
      return <g key={i} opacity={k * (sangue ? 1 : 1 - 0.6 * kSa)}>
        <path d={pathOf([[Math.cos(a) * 5.2, 0.02, Math.sin(a) * 5.2], p], P)} stroke={sangue ? AC : OSSO} strokeOpacity={0.5} strokeDasharray="3 6" strokeWidth={1.5} />
        <Label P={P} at={p} size={sangue ? 0.3 + 0.1 * kSa : 0.24} font="PlexMonoB" color={sangue && kSa > 0 ? AC : OSSO}>{n}</Label></g>; })}
    {kSa > 0 && Array.from({ length: 90 }, (_, j) => { const x = (h(j) - 0.5) * 11, z = (h(j + 7) - 0.5) * 11, u = (t * 1.6 + h(j + 3)) % 1, y = 6 - u * 6;
      const a = P([x, y, z]), b = P([x, y - 0.5, z]); return <line key={j} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={AC} strokeWidth={1.6} opacity={0.75 * kSa} />; })}
    <Cartao P={P} o={[0, 6.4, -5]} titulo="OUTRA DIMENSÃO" sub="A MESMA FLORESTA · EVENTOS DIFERENTES" k={kIn * (1 - kSa)} cor={AC} w={3.8} />
    <Cartao P={P} o={[0, 6.4, -5]} titulo="CHUVA DE SANGUE" sub="UMA NOITE APOCALÍPTICA" k={kSa} cor={AC} w={3.4} />
  </>}>
    {ARV.map((a, i) => { const k = ramp(f, 0.2 + i * 0.02, 0.8 + i * 0.02, INOUT); return k > 0.02 &&
      <Mesh3d key={i} name={`arv${i}`} transform={Transform.fromXyz(a.p[0], (a.alt * k) / 2, a.p[2])}><Cylinder radius={a.w} half_height={(a.alt * k) / 2} /><StandardMaterial base_color={kSa > 0 ? "#9a7f78" : "#a39d93"} perceptual_roughness={1} /></Mesh3d>; })}
  </Cena>;
}

registerRoot(() => <Composition id="eventos" component={Eventos} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
