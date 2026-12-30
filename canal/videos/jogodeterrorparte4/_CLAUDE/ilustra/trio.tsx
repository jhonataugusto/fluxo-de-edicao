// trio (gancho, voz 1): Matinta, Boitatá e Saci entram um a um na grade; os dois primeiros ganham a marca de chefe; fecha com "sem game engine · do zero"
import { Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, Grade, INOUT, Label, Luz, OSSO, Poeira, V3, lerp, ramp, sec } from "./comum";
import { BRASA, Bicho, Cartao, Cena, ROXO, anel, camGrade } from "./fig";

const DUR = 8;
const B: { m: string; clip: string; x: number; z: number; nome: string; yaw: number; s?: number; y?: number; at: number; chefe: boolean }[] = [
  { m: "matinta", clip: "hover", x: -3.6, z: 0, nome: "MATINTA PEREIRA", yaw: 0.35, y: 0.5, at: 0.3, chefe: true },
  { m: "boitata", clip: "landidle", x: 0.3, z: -1.5, nome: "BOITATÁ", yaw: 0.35, s: 1.25, at: 1.3, chefe: true },
  { m: "saci", clip: "idle", x: 3.8, z: 0.8, nome: "SACI", yaw: -0.35, at: 2.3, chefe: false },
];

function Trio() {
  const f = useCurrentFrame(), t = f / FPS;
  const yaw = lerp(0.18, -0.18, ramp(f, 0, DUR, INOUT)), r = lerp(13, 11, ramp(f, 0, DUR, INOUT));
  const cam = { pos: [Math.sin(yaw) * r, 2.4, Math.cos(yaw) * r] as V3, target: [0, 1.5, 0] as V3, fov: 40 };
  const kChefe = ramp(f, 3.6, 4.4, INOUT), kFim = ramp(f, 5.6, 6.3, INOUT);
  return <Cena cam={cam} acento={ROXO} svg={(P) => <>
    <Luz P={P} at={[0, 1.2, 0]} r={9} op={0.12} />
    <Grade P={P} cam={camGrade(cam)} step={1} op={0.1} x0={-14} x1={14} z0={-10} z1={10} />
    <Poeira P={P} f={f} n={70} span={20} op={0.25} />
    {B.map((b, i) => { const k = ramp(f, b.at, b.at + 0.6, INOUT); return <g key={i} opacity={k}>
      <path d={(() => { const pts = anel([b.x, 0.02, b.z], 1.1 * (b.s ?? 1)); return pts.map((p, j) => { const q = P(p); return `${j ? "L" : "M"}${q.x.toFixed(1)} ${q.y.toFixed(1)}`; }).join(""); })()}
        fill="none" stroke={b.chefe ? BRASA : OSSO} strokeOpacity={b.chefe ? 0.5 + 0.4 * kChefe : 0.35} strokeWidth={b.chefe ? 1.5 + 1.5 * kChefe : 1.5} strokeDasharray={b.chefe && kChefe > 0 ? "" : "6 8"} />
      <Label P={P} at={[b.x + (b.m === "boitata" ? 0.6 : 0), 0.02, b.z + (b.m === "boitata" ? 3.2 : 1.9)]} size={0.26} font="PlexMonoB">{b.nome}</Label>
    </g>; })}
    <Cartao P={P} o={[-1.8, 4.4, -1.5]} titulo="2 LUTAS DE CHEFE" sub="MATINTA · BOITATÁ" k={kChefe * (1 - kFim)} cor={BRASA} w={2.6} />
    <Label P={P} at={[0, 4.2, -1.5]} size={0.42} font="PlexMonoB" opacity={kFim}>SEM GAME ENGINE</Label>
    <Label P={P} at={[0, 3.6, -1.5]} size={0.2} color={BRASA} opacity={kFim}>SEM UNREAL · SEM UNITY · DO ZERO</Label>
  </>}>
    {B.map((b, i) => { const k = ramp(f, b.at, b.at + 0.6, INOUT); return k > 0.02 &&
      <Bicho key={i} m={b.m} clip={b.clip} t={t} pos={[b.x, (b.y ?? 0) + 0.12 * Math.sin(t * 2.1) * (b.y ? 1 : 0) - (1 - k) * 0.8, b.z]} yaw={b.yaw} s={b.s ?? 1} />; })}
  </Cena>;
}

registerRoot(() => <Composition id="trio" component={Trio} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
