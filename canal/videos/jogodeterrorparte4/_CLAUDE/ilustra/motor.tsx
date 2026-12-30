// motor (voz 2): sem game engine; as camadas que o jogo precisa, uma a uma, empilhadas à mão em Rust, sem biblioteca
import { Composition, registerRoot, useCurrentFrame } from "raea";
import { Cuboid, Mesh3d } from "raea/mesh";
import { StandardMaterial } from "raea/pbr";
import { Transform } from "raea/transform";
import React from "react";
import { FPS, Grade, INOUT, Label, Luz, OSSO, Poeira, V3, lerp, ramp, sec } from "./comum";
import { Cartao, Cena, OURO, camGrade } from "./fig";

const DUR = 8, AC = OURO;
const CAM = [["JANELA", "WIN32 NA MÃO"], ["SOM", "MIXER PRÓPRIO"], ["REDE", "CO-OP DO ZERO"], ["RENDER", "VULKAN NA GPU"], ["JOGO", "MONSTROS · MUNDO · IA"]];

function Motor() {
  const f = useCurrentFrame(), t = f / FPS;
  const yaw = lerp(-0.55, -0.15, ramp(f, 0, DUR, INOUT)), r = lerp(10, 8.6, ramp(f, 0, DUR, INOUT));
  const cam = { pos: [Math.sin(yaw) * r, 3.6, Math.cos(yaw) * r] as V3, target: [1.0, 2.0, 0] as V3, fov: 40 };
  const kFim = ramp(f, 5.6, 6.3, INOUT);
  return <Cena cam={cam} acento={AC} svg={(P) => <>
    <Luz P={P} at={[0, 1.5, 0]} r={8} op={0.12} />
    <Grade P={P} cam={camGrade(cam)} step={1} op={0.1} x0={-12} x1={12} z0={-10} z1={10} />
    <Poeira P={P} f={f} n={60} span={18} op={0.25} />
    {CAM.map(([n, s], i) => { const k = ramp(f, 0.4 + i * 0.8, 0.9 + i * 0.8, INOUT); const y = 0.35 + i * 0.8;
      return <g key={i} opacity={k}>
        <Label P={P} at={[1.9, y + 0.07, 1.1]} size={0.24} font="PlexMonoB" anchor="start">{n}</Label>
        <Label P={P} at={[1.9, y - 0.2, 1.1]} size={0.12} color={i === 3 ? AC : OSSO} anchor="start" opacity={0.75}>{s}</Label>
      </g>; })}
    <Cartao P={P} o={[-2.4, 4.3, -1]} titulo="SEM GAME ENGINE" sub="RUST · ZERO BIBLIOTECAS · GUIADO POR IA" k={kFim} cor={AC} w={3.6} />
  </>}>
    {CAM.map((_, i) => { const k = ramp(f, 0.4 + i * 0.8, 0.9 + i * 0.8, INOUT); const y = 0.35 + i * 0.8 + (1 - k) * 2.5;
      return k > 0.02 && <Mesh3d key={i} name={`camada${i}`} transform={Transform.fromXyz(0, y, 0).withScale(0.4 + 0.6 * k)}>
        <Cuboid half_size={[1.6 - i * 0.12, 0.3, 1.1 - i * 0.08]} />
        <StandardMaterial base_color={i === 3 ? "#8c7a52" : "#a39d93"} perceptual_roughness={1} />
      </Mesh3d>; })}
  </Cena>;
}

registerRoot(() => <Composition id="motor" component={Motor} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
