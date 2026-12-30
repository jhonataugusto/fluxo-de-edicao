// matinta: a Matinta Pereira (modelo do jogo) voando na mata à noite. Clones de plasma roxo giram em volta, pedras levitam
// (telecinese) e o pesquisador está preso num círculo de transe no chão. Câmera baixa em meia órbita, olhando para cima.
import { Composition, registerRoot, staticFile, useCurrentFrame } from "raea";
import { Fire, Model, grow } from "raea/3d";
import { PointLight } from "raea/light";
import { Refinish } from "raea/pbr";
import { LinearRgba, Srgba } from "raea/color";
import { Mesh3d, Torus } from "raea/mesh";
import { StandardMaterial } from "raea/pbr";
import { Quat, Transform } from "raea/transform";
import React from "react";
import { FPS, INOUT, OSSO, V3, lerp, ramp, sec } from "./comum";
import { Chamada, Palco, h01, tempo } from "./palco";

const PESQ = 4, DUR = 9, ROXO = "#8a5be0", ALTO: V3 = [0, 2.9, 0];
const brilho = (c: string, k: number) => LinearRgba.from(Srgba.hex(c)).mul(k);
const PEDRAS = Array.from({ length: 7 }, (_, i) => ({ s: grow.boulder({ size: 0.35 + 0.35 * h01(i + 3), squash: 0.7, rough: 0.5, seed: i + 1 }), a: (i / 7) * Math.PI * 2 + 0.4, r: 3.4 + 0.8 * h01(i + 9), y: 1.6 + 1.6 * h01(i + 17) }));

function Matinta() {
  const t = tempo(useCurrentFrame());
  const f = Math.round(t * FPS);
  const k = ramp(f, 0, DUR, INOUT);
  const ang = lerp(-0.75, 0.55, k);
  const cam = { pos: [Math.sin(ang) * 12.5, 1.3 + 0.5 * k, Math.cos(ang) * 12.5] as V3, target: [0.4, 2.0, 0] as V3, fov: 38 };
  const voo: V3 = [ALTO[0], ALTO[1] + 0.18 * Math.sin(t * 2.1), ALTO[2]];
  const clones = ramp(f, 1.2, 3.0);
  const tele = ramp(f, 3.0, 5.0);
  const transe = ramp(f, 4.6, 6.2);
  const anel: V3 = [3.4, 0.03, -0.6];
  return (
    <Palco cam={cam} nevoa="#352a4d" alvo={[0.5, 0, 0]} por={(P) => <>
      <text x={96} y={104} fontFamily="PlexMono" fontSize={24} letterSpacing={6} fill={OSSO} opacity={0.7 * ramp(f, 0.2, 0.8)}>CHEFE · MATINTA PEREIRA</text>
      <Chamada P={P} at={[voo[0], voo[1] + 0.9, voo[2]]} dx={-170} dy={-150} texto="VOA" sub="AGARRA, LEVA PRA CIMA E SOLTA" k={ramp(f, 1.6, 2.8)} acento={ROXO} />
      <Chamada P={P} at={[Math.cos(PEDRAS[2].a) * PEDRAS[2].r, PEDRAS[2].y * tele + 0.3, Math.sin(PEDRAS[2].a) * PEDRAS[2].r]} dx={180} dy={-120} texto="TELECINESE" sub="PEDRAS EM RAJADA" k={ramp(f, 3.8, 5.0)} acento={ROXO} />
      <Chamada P={P} at={anel} dx={190} dy={70} texto="TRANSE" sub="VOCÊ PERDE O CONTROLE" k={ramp(f, 5.6, 6.8)} acento={ROXO} />
    </>}>
      {/* a Matinta, com o próprio brilho roxo vindo de baixo */}
      <Model src={staticFile("matinta.glb")} position={voo} rotation={[0.12, -ang * 0.5, 0]} scale={1.55} />
      <PointLight transform={Transform.fromXyz(voo[0] + 2, voo[1] + 1.5, voo[2] + 4)} intensity={260000} color="#e8d9c4" range={12} />
      <PointLight transform={Transform.fromXyz(voo[0], voo[1] - 1.2, voo[2] + 1.0)} intensity={90000 * (0.4 + 0.6 * clones)} color={ROXO} range={9} />
      {/* clones de plasma: o mesmo corpo, pintado de roxo, girando e piscando */}
      <Refinish materials={[{ material: "matinta", color: "#3a1f6e", map: null, roughness: 0.2 }]}>
        {[0, 1, 2].map((i) => { const a = t * 0.9 + (i / 3) * Math.PI * 2 + 1.0, r = 4.4 * clones;
          const p: V3 = [Math.cos(a) * r, 1.5 + 0.25 * Math.sin(t * 3 + i), Math.sin(a) * r];
          return clones > 0.05 ? <React.Fragment key={i}>
            <Model name={`clone${i}`} src={staticFile("matinta.glb")} position={p} rotation={[0, -a + Math.PI / 2, 0]} scale={1.0 * clones} />
            <PointLight transform={Transform.fromXyz(p[0], p[1], p[2] + 0.6)} intensity={25000 * clones} color={ROXO} range={4} />
          </React.Fragment> : null; })}
      </Refinish>
      {/* telecinese: pedras saem do chão e giram em volta */}
      {PEDRAS.map((p, i) => { const a = p.a + t * 0.25 * tele; const y = lerp(0.1, p.y, ramp(f, 3.0 + i * 0.12, 4.6 + i * 0.12));
        return <Mesh3d key={i} name={`pedra${i}`} shape={p.s} transform={Transform.fromXyz(Math.cos(a) * p.r, y, Math.sin(a) * p.r).withRotation(Quat.fromEuler("XYZ", t * 0.7 + i, t * 0.5, 0))}>
          <StandardMaterial base_color="#4a4450" perceptual_roughness={0.85} emissive={brilho(ROXO, 0.04 * tele)} />
        </Mesh3d>; })}
      {/* transe: anéis subindo do chão num ponto, com uma coluna de luz roxa */}
      {[0, 1, 2].map((j) => { const u = ((t * 0.55 + j / 3) % 1);
        return <Mesh3d key={j} name={`anel${j}`} transform={Transform.fromXyz(anel[0], 0.03 + 2.4 * u * transe, anel[2]).withRotation(Quat.fromEuler("XYZ", Math.PI / 2, 0, 0)).withScale(lerp(0.3, 1, transe) * (1.1 - 0.5 * u))}>
          <Torus major_radius={1.1} minor_radius={0.02} />
          <StandardMaterial base_color={ROXO} emissive={brilho(ROXO, 7 * transe * (1 - u))} unlit />
        </Mesh3d>; })}
      <PointLight transform={Transform.fromXyz(anel[0], 0.6, anel[2])} intensity={40000 * transe} color={ROXO} range={5} />
    </Palco>
  );
}

registerRoot(() => <Composition id="matinta" component={Matinta} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
