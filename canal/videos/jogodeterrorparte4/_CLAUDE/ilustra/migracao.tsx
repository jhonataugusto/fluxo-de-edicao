// migração (voz 12): o projeto saiu da Unreal para Rust do zero; menos tokens, sem MCP no meio; celular nos planos, Steam primeiro
import { Composition, registerRoot, useCurrentFrame } from "raea";
import { Cuboid, Mesh3d } from "raea/mesh";
import { StandardMaterial } from "raea/pbr";
import { Transform } from "raea/transform";
import React from "react";
import { FPS, Grade, INOUT, Label, Luz, OSSO, Poeira, V3, lerp, pathOf, ramp, sec } from "./comum";
import { Cartao, Cena, OURO, camGrade } from "./fig";

const DUR = 8, AC = OURO;

function Migracao() {
  const f = useCurrentFrame(), t = f / FPS;
  const yaw = lerp(-0.2, 0.15, ramp(f, 0, DUR, INOUT)), r = lerp(11, 9.8, ramp(f, 0, DUR, INOUT));
  const cam = { pos: [Math.sin(yaw) * r, 3.2, Math.cos(yaw) * r] as V3, target: [0, 1.4, 0] as V3, fov: 40 };
  const kA = ramp(f, 0.2, 0.8, INOUT), kV = ramp(f, 1.2, 2.6, INOUT), kB = ramp(f, 2.2, 2.8, INOUT), kT = ramp(f, 3.4, 4.0, INOUT) * (1 - ramp(f, 5.4, 5.8)), kM = ramp(f, 5.6, 6.2, INOUT);
  const A: V3 = [-3.2, 0, 0], B: V3 = [3.2, 0, 0];
  const hA = 2.4, hB = 0.6;
  return <Cena cam={cam} acento={AC} svg={(P) => <>
    <Luz P={P} at={[0, 1.2, 0]} r={9} op={0.12} />
    <Grade P={P} cam={camGrade(cam)} step={1} op={0.1} x0={-14} x1={14} z0={-10} z1={10} />
    <Poeira P={P} f={f} n={60} span={20} op={0.25} />
    <path d={pathOf(Array.from({ length: 30 }, (_, i) => { const u = (i / 29) * kV; return [lerp(-1.9, 1.9, u), 2.0 + Math.sin(u * Math.PI) * 1.2, 0] as V3; }), P)} stroke={AC} strokeWidth={3} strokeDasharray="8 8" fill="none" />
    <Label P={P} at={[A[0], 0.02, 1.6]} size={0.3} font="PlexMonoB" opacity={kA}>UNREAL</Label>
    <Label P={P} at={[B[0], 0.02, 1.6]} size={0.3} font="PlexMonoB" color={AC} opacity={kB}>RUST</Label>
    <Label P={P} at={[A[0], hA + 1.0, 0]} size={0.16} opacity={kT}>TOKENS</Label>
    <Label P={P} at={[B[0], hB + 0.9, 0]} size={0.16} color={AC} opacity={kT}>TOKENS</Label>
    <Cartao P={P} o={[0, 4.6, -1.5]} titulo="DA UNREAL PARA RUST" sub="O MESMO JOGO, REFEITO DO ZERO" k={kB * (1 - kT) * (1 - kM)} cor={AC} w={3.6} />
    <Cartao P={P} o={[0, 4.6, -1.5]} titulo="MENOS TOKENS" sub="SEM MCP NO MEIO · A IA LÊ O CÓDIGO" k={kT} cor={AC} w={3.6} />
    <Cartao P={P} o={[0, 4.6, -1.5]} titulo="PRÓXIMOS PASSOS" sub="STEAM PRIMEIRO · CELULAR NOS PLANOS" k={kM} cor={AC} w={3.8} />
  </>}>
    {kA > 0.02 && <Mesh3d name="unreal" transform={Transform.fromXyz(A[0], (hA * kA) / 2, A[2])}><Cuboid half_size={[0.9, (hA * kA) / 2, 0.9]} /><StandardMaterial base_color="#6f6a63" perceptual_roughness={1} /></Mesh3d>}
    {kB > 0.02 && <Mesh3d name="rust" transform={Transform.fromXyz(B[0], (hB * kB) / 2, B[2])}><Cuboid half_size={[0.9, (hB * kB) / 2, 0.9]} /><StandardMaterial base_color="#8c7a52" perceptual_roughness={1} /></Mesh3d>}
    {kM > 0.02 && <Mesh3d name="celular" transform={Transform.fromXyz(B[0] + 1.7, 0.75 * kM, 0.6)}><Cuboid half_size={[0.24, 0.45 * kM, 0.04]} /><StandardMaterial base_color="#a39d93" perceptual_roughness={1} /></Mesh3d>}
  </Cena>;
}

registerRoot(() => <Composition id="migracao" component={Migracao} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
