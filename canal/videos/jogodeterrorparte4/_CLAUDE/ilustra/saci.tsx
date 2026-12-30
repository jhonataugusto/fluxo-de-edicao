// saci (voz 6): redemoinho, baforada que tira a visão, roubo do inventário (a lamparina) e a fraqueza: a peneira
import { Composition, registerRoot, useCurrentFrame } from "raea";
import { Cylinder, Mesh3d } from "raea/mesh";
import { StandardMaterial } from "raea/pbr";
import { Transform } from "raea/transform";
import React from "react";
import { FPS, Grade, INOUT, Label, Luz, OSSO, Poeira, V3, lerp, pathOf, ramp, sec } from "./comum";
import { Bicho, Cartao, Cena, anel, camGrade } from "./fig";

const DUR = 9.5, AC = "#a8432f", VC: V3 = [2.4, 0, 2.2], S: V3 = [-0.4, 0, 0];
const helice = (c: V3, r: number, h: number, a0: number, n = 90): V3[] => Array.from({ length: n }, (_, i) => { const u = i / (n - 1), a = a0 + u * 9; return [c[0] + Math.cos(a) * r * (0.4 + u), c[1] + u * h, c[2] + Math.sin(a) * r * (0.4 + u)]; });

function Saci() {
  const f = useCurrentFrame(), t = f / FPS;
  const yaw = lerp(-0.3, 0.25, ramp(f, 0, DUR, INOUT)), r = lerp(8.6, 7.4, ramp(f, 0, DUR, INOUT));
  const cam = { pos: [Math.sin(yaw) * r, 2.3, Math.cos(yaw) * r] as V3, target: [0.7, 1.3, 0.8] as V3, fov: 40 };
  const kIn = ramp(f, 0, 0.7, INOUT), kGi = ramp(f, 1.4, 1.8, INOUT) * (1 - ramp(f, 3.2, 3.5)), kBa = ramp(f, 3.5, 3.9, INOUT) * (1 - ramp(f, 5.3, 5.6));
  const kRo = ramp(f, 5.6, 6.0, INOUT) * (1 - ramp(f, 7.6, 7.9)), kPe = ramp(f, 7.8, 8.3, INOUT);
  const clip = t < 1.4 ? "idle" : t < 3.4 ? "whirl" : t < 5.5 ? "puff" : t < 7.8 ? "steal" : "laugh";
  const tc = t < 1.4 ? t : t < 3.4 ? t - 1.4 : t < 5.5 ? t - 3.4 : t < 7.8 ? t - 5.5 : t - 7.8;
  const voo = ramp(f, 6.0, 6.9, INOUT);
  const lamp: V3 = [lerp(VC[0], S[0] + 0.5, voo), 1.0 + Math.sin(voo * Math.PI) * 1.2, lerp(VC[2], S[2] + 0.3, voo)];
  return <Cena cam={cam} acento={AC} svg={(P) => <>
    <Luz P={P} at={[0, 1, 0]} r={8} op={0.12} />
    <Luz P={P} at={lamp} r={1.6} color="#e8c27a" op={0.18 * (kRo > 0 ? 1 : 0.6) * kIn} />
    <Grade P={P} cam={camGrade(cam)} step={1} op={0.1} x0={-12} x1={12} z0={-10} z1={10} />
    <Poeira P={P} f={f} n={60} span={18} op={0.25} />
    <path d={pathOf(anel([VC[0], 0.02, VC[2]], 0.5, 48), P, true)} stroke={OSSO} strokeOpacity={0.5} strokeDasharray="6 6" strokeWidth={2} fill="none" />
    <Label P={P} at={[VC[0], 0.02, VC[2] + 0.9]} size={0.16} opacity={0.6}>VOCÊ</Label>
    {kGi > 0 && [0, 2.1, 4.2].map((a0, j) => <path key={j} d={pathOf(helice(S, 0.7, 2.8, a0 + t * 9), P)} stroke={j ? OSSO : AC} strokeOpacity={(j ? 0.35 : 0.8) * kGi} strokeWidth={2} fill="none" strokeDasharray={j ? "5 7" : ""} />)}
    {kBa > 0 && Array.from({ length: 10 }, (_, j) => { const u = Math.min(1, (t - 3.7) * 0.8 + j * 0.05); const c: V3 = [lerp(S[0] + 0.3, VC[0], u * 0.75) + Math.sin(j * 3) * 0.4 * u, 1.4 + Math.cos(j * 2) * 0.5 * u, lerp(S[2] + 0.3, VC[2], u * 0.75) + Math.cos(j * 5) * 0.4 * u];
      const q = P(c); return <circle key={j} cx={q.x} cy={q.y} r={(0.2 + 0.5 * u) * q.s} fill={OSSO} fillOpacity={0.06 * kBa} stroke={OSSO} strokeOpacity={0.45 * kBa} strokeDasharray="3 6" strokeWidth={1.8} />; })}
    {kRo > 0 && voo > 0 && voo < 1 && <path d={pathOf(Array.from({ length: 20 }, (_, i) => { const u = (i / 19) * voo; return [lerp(VC[0], S[0] + 0.5, u), 1.0 + Math.sin(u * Math.PI) * 1.2, lerp(VC[2], S[2] + 0.3, u)] as V3; }), P)} stroke={AC} strokeWidth={2} strokeDasharray="4 6" fill="none" opacity={kRo} />}
    {kPe > 0 && (() => { const c: V3 = [S[0], 3.1, S[2]], pts: V3[] = Array.from({ length: 49 }, (_, i) => [c[0] + 0.6 * kPe * Math.cos(i / 48 * 2 * Math.PI), c[1] + 0.6 * kPe * Math.sin(i / 48 * 2 * Math.PI), c[2]]); const q = P(c);
      return <g opacity={kPe}><path d={pathOf(pts, P, true)} stroke={AC} strokeWidth={3} fill="none" />
        {[-2, -1, 0, 1, 2].map((i) => <React.Fragment key={i}><path d={pathOf([[c[0] + i * 0.2 * kPe, c[1] - Math.sqrt(0.36 - (i * 0.2) ** 2) * kPe, c[2]], [c[0] + i * 0.2 * kPe, c[1] + Math.sqrt(0.36 - (i * 0.2) ** 2) * kPe, c[2]]], P)} stroke={AC} strokeOpacity={0.6} strokeWidth={1.5} />
          <path d={pathOf([[c[0] - Math.sqrt(0.36 - (i * 0.2) ** 2) * kPe, c[1] + i * 0.2 * kPe, c[2]], [c[0] + Math.sqrt(0.36 - (i * 0.2) ** 2) * kPe, c[1] + i * 0.2 * kPe, c[2]]], P)} stroke={AC} strokeOpacity={0.6} strokeWidth={1.5} /></React.Fragment>)}
        <circle cx={q.x} cy={q.y} r={2} fill={AC} /></g>; })()}
    <Cartao P={P} o={[3.4, 3.3, -1.4]} titulo="SACI" sub="O LADRÃO QUE NÃO MATA" k={kIn * (1 - kGi)} cor={AC} w={2.4} />
    <Cartao P={P} o={[3.4, 3.3, -1.4]} titulo="REDEMOINHO" sub="GIRA E SURGE ATRÁS DE VOCÊ" k={kGi} cor={AC} w={2.4} />
    <Cartao P={P} o={[3.4, 3.3, -1.4]} titulo="BAFORADA" sub="VOCÊ PARA DE ENXERGAR" k={kBa} cor={AC} w={2.4} />
    <Cartao P={P} o={[3.4, 3.3, -1.4]} titulo="ROUBO" sub="LEVOU A MINHA LAMPARINA" k={kRo} cor={AC} w={2.4} />
    <Cartao P={P} o={[3.4, 3.3, -1.4]} titulo="FRAQUEZA" sub="UMA PENEIRA PRENDE O SACI" k={kPe} cor={AC} w={2.4} />
  </>}>
    {kIn > 0.02 && <Bicho m="saci" clip={clip} t={tc} pos={[S[0], -(1 - kIn) * 1.5, S[2]]} yaw={-0.6} />}
    <Mesh3d name="lamparina" transform={Transform.fromXyz(...lamp)}><Cylinder radius={0.09} half_height={0.14} /><StandardMaterial base_color="#a39d93" perceptual_roughness={1} emissive="#3a2a10" /></Mesh3d>
  </Cena>;
}

registerRoot(() => <Composition id="saci" component={Saci} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
