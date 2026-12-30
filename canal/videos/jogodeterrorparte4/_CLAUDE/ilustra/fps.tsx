// fps (voz 2): o render saiu da CPU e foi para a GPU: de 30 quadros por segundo para 100 a 250 (pico perto de 300)
import { Composition, registerRoot, useCurrentFrame } from "raea";
import { Cuboid, Mesh3d } from "raea/mesh";
import { StandardMaterial } from "raea/pbr";
import { Transform } from "raea/transform";
import React from "react";
import { FPS, Grade, INOUT, Label, Luz, OSSO, Poeira, V3, lerp, pathOf, ramp, sec } from "./comum";
import { Cartao, Cena, OURO, camGrade } from "./fig";

const DUR = 7, AC = OURO, M = 0.016; // metros por fps

function Fps() {
  const f = useCurrentFrame(), t = f / FPS;
  const yaw = lerp(-0.35, 0.1, ramp(f, 0, DUR, INOUT)), r = lerp(10.5, 9.2, ramp(f, 0, DUR, INOUT));
  const cam = { pos: [Math.sin(yaw) * r, 2.6, Math.cos(yaw) * r] as V3, target: [0, 2.2, 0] as V3, fov: 40 };
  const kC = ramp(f, 0.3, 1.2, INOUT), kG = ramp(f, 2.0, 4.2, INOUT), kTopo = ramp(f, 4.6, 5.4, INOUT);
  const vC = Math.round(30 * kC), vG = Math.round(30 + 220 * kG);
  const hC = vC * M, hG = vG * M;
  return <Cena cam={cam} acento={AC} svg={(P) => <>
    <Luz P={P} at={[0, 1.5, 0]} r={8} op={0.12} />
    <Grade P={P} cam={camGrade(cam)} step={1} op={0.1} x0={-12} x1={12} z0={-10} z1={10} />
    <Poeira P={P} f={f} n={60} span={18} op={0.25} />
    {[60, 120, 180, 240, 300].map((v) => <g key={v} opacity={0.35}>
      <path d={pathOf([[-2.6, v * M, -0.6], [2.6, v * M, -0.6]], P)} stroke={OSSO} strokeDasharray="4 8" strokeWidth={1.2} />
      <Label P={P} at={[-3.1, v * M, -0.6]} size={0.13}>{`${v}`}</Label></g>)}
    <path d={pathOf([[-2.6, 300 * M, -0.6], [2.6, 300 * M, -0.6]], P)} stroke={AC} strokeOpacity={kTopo} strokeWidth={2.5} />
    <Label P={P} at={[0, 300 * M + 0.3, -0.6]} size={0.15} color={AC} opacity={kTopo}>PICO · PERTO DE 300</Label>
    <Label P={P} at={[-1.3, hC + 0.45, 0]} size={0.42} font="PlexMonoB" opacity={kC}>{`${vC}`}</Label>
    <Label P={P} at={[1.3, hG + 0.45, 0]} size={0.42} font="PlexMonoB" color={kG > 0.02 ? OSSO : OSSO} opacity={kG > 0 ? 1 : 0}>{`${vG}`}</Label>
    <Label P={P} at={[-1.3, 0.02, 1.4]} size={0.22} font="PlexMonoB" opacity={kC}>CPU</Label>
    <Label P={P} at={[1.3, 0.02, 1.4]} size={0.22} font="PlexMonoB" color={AC} opacity={ramp(f, 1.8, 2.2)}>GPU</Label>
    <Cartao P={P} o={[-4.4, 3.6, -1.2]} titulo="QUADROS POR SEGUNDO" sub="DE 30 PARA 100 A 250" k={ramp(f, 1.4, 2.0)} cor={AC} w={3.2} />
  </>}>
    {kC > 0.02 && <Mesh3d name="cpu" transform={Transform.fromXyz(-1.3, hC / 2, 0)}><Cuboid half_size={[0.55, Math.max(0.01, hC / 2), 0.55]} /><StandardMaterial base_color="#a39d93" perceptual_roughness={1} /></Mesh3d>}
    {kG > 0.02 && <Mesh3d name="gpu" transform={Transform.fromXyz(1.3, hG / 2, 0)}><Cuboid half_size={[0.55, hG / 2, 0.55]} /><StandardMaterial base_color="#8c7a52" perceptual_roughness={1} /></Mesh3d>}
  </Cena>;
}

registerRoot(() => <Composition id="fps" component={Fps} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
