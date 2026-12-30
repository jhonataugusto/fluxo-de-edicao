// matinta (GPU): o modelo otimizado do jogo com o clipe "pairar", facetas chapadas em tom de osso e linha de contorno/dobra
// do Outline (traço de desenho); grade, poeira e fichas do #3 por cima em SVG, na mesma câmera
import { AbsoluteFill, Composition, registerRoot, staticFile, useCurrentFrame } from "raea";
import { Model, Outline, ToneMapping, grow } from "raea/3d";
import { Camera3d } from "raea/camera";
import { AmbientLight, DirectionalLight, PointLight } from "raea/light";
import { Mesh3d } from "raea/mesh";
import { Refinish, StandardMaterial } from "raea/pbr";
import { Quat } from "raea/transform";
import { Transform } from "raea/transform";
import React from "react";
import { Cantos, FPS, FUNDO, Grade, Grao, INOUT, Label, Luz, OSSO, Poeira, V3, Vinheta, card, css, lerp, parcial, pathOf, projector, ramp, sec } from "./comum";

const DUR = 9, ROXO = "#8f6bc9", ALTO = 1.5, ESC = 0.42;
const PEDRA = [0, 1, 2, 3, 4].map((i) => grow.boulder({ size: 0.3, squash: 0.75, rough: 0.2, seed: i + 3 }));
const anel = (c: V3, r: number, n = 64): V3[] => Array.from({ length: n + 1 }, (_, i) => [c[0] + r * Math.cos((i / n) * 2 * Math.PI), c[1], c[2] + r * Math.sin((i / n) * 2 * Math.PI)]);

function Cartao({ P, o, titulo, sub, k }: { P: ReturnType<typeof projector>; o: V3; titulo: string; sub: string; k: number }) {
  if (k <= 0) return null;
  const pt = card(o, 0);
  return <g opacity={k}>
    <path d={pathOf([pt(-0.95, -0.42), pt(0.95, -0.42), pt(0.95, 0.42), pt(-0.95, 0.42)], P, true)} fill={FUNDO} fillOpacity={0.85} stroke={OSSO} strokeOpacity={0.22} />
    <Cantos P={P} pt={pt} w={1.9} h={0.84} k={0.18} op={0.85} />
    <Label P={P} at={pt(0, 0.11)} size={0.19} font="PlexMonoB">{titulo}</Label>
    <Label P={P} at={pt(0, -0.17)} size={0.1} color={ROXO} opacity={0.9}>{sub}</Label>
  </g>;
}

function Matinta() {
  const f = useCurrentFrame(), t = f / FPS;
  const yaw = lerp(-0.5, 0.35, ramp(f, 0, DUR, INOUT)), r = lerp(8.2, 6.8, ramp(f, 0, DUR, INOUT));
  const cam = { pos: [Math.sin(yaw) * r, 2.3 + 0.06 * t, Math.cos(yaw) * r] as V3, target: [0, 2.35, 0] as V3, fov: 40 };
  const P = projector(cam);
  const voo: V3 = [0, ALTO + 0.12 * Math.sin(t * 2.1), 0];
  const kIn = ramp(f, 0, 0.9, INOUT), kIl = ramp(f, 1.8, 2.6, INOUT), kTk = ramp(f, 3.6, 4.0, INOUT), kAs = ramp(f, 6.2, 6.8, INOUT);
  const copias: V3[] = [[-2.3, ALTO - 0.1 + 0.12 * Math.sin(t * 2.1 + 1), -1.2], [2.3, ALTO - 0.1 + 0.12 * Math.sin(t * 2.1 + 2), -1.2]];
  const alvo: V3 = [0.4, 1.0, 5.2];
  const pedras = [0, 1, 2, 3, 4].map((j) => {
    const sai = 5.0 + j * 0.3, a = -t * 2.6 + (j * 2 * Math.PI) / 5;
    const roda: V3 = [voo[0] + 1.3 * Math.cos(a), voo[1] + 2.0 + 0.15 * Math.sin(a * 2), voo[2] + 1.3 * Math.sin(a)];
    const u = Math.max(0, Math.min(1, (t - sai) / 0.45));
    return { p: (u > 0 ? [lerp(roda[0], alvo[0], u), lerp(roda[1], alvo[1], u), lerp(roda[2], alvo[2], u)] : roda) as V3, u, roda, a };
  });
  const q0 = P([0, 0, 0]);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <Camera3d transform={Transform.fromXyz(...cam.pos).lookingAt(cam.target)} projection={{ Perspective: { fov: (40 * Math.PI) / 180 } }} />
      <ToneMapping mode="agx" exposure={1.0} />
      <Outline color={OSSO} width={2.5} depth={0.03} normal={0.2} />
      <AmbientLight brightness={70} color="#8a86a0" />
      <DirectionalLight transform={Transform.fromXyz(-4, 6, 5).lookingAt([0, 2, 0])} illuminance={5200} color="#f2ece2" />
      <DirectionalLight transform={Transform.fromXyz(5, 3, -4).lookingAt([0, 2, 0])} illuminance={2500} color="#b9a6e0" />
      {kIn > 0.02 && <Refinish materials={[{ material: "matinta", color: "#a39d93", map: null, roughness: 1 }]}>
        <Model src={staticFile("matinta_anim.glb")} animation="hover" time={t} position={voo} scale={ESC} rotation={[0, 0, 0]} allowOverlap />
      </Refinish>}
      {kIl > 0.02 && copias.map((c, j) => <Refinish key={j} materials={[{ material: "matinta", color: "#2e2346", map: null, roughness: 1, emissive: "#120a22" }]}>
        <Model src={staticFile("matinta_anim.glb")} animation="hover" time={t + 0.4 * (j + 1)} position={[c[0], c[1] - (1 - kIl) * 0.6, c[2]]} scale={ESC} rotation={[0, j ? -0.35 : 0.35, 0]} allowOverlap />
      </Refinish>)}
      {kTk > 0.02 && pedras.map(({ p, u, a }, j) => u < 1 && <Mesh3d key={j} name={`pedra${j}`} shape={PEDRA[j]} transform={Transform.fromXyz(...p).withRotation(Quat.fromEuler("XYZ", a, a * 1.3, 0))}><StandardMaterial base_color="#5e5953" perceptual_roughness={1} /></Mesh3d>)}
      {kTk > 0.02 && <PointLight transform={Transform.fromXyz(voo[0], voo[1] + 2.2, voo[2])} intensity={60000 * kTk} color={ROXO} range={6} />}
      <AbsoluteFill>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <Luz P={P} at={[0, 2, 0]} r={4} color={ROXO} op={0.06 * (kIl + kAs)} />
          <Grade P={P} cam={cam} step={1} op={0.1} x0={-12} x1={12} z0={-10} z1={10} />
          <Poeira P={P} f={f} n={70} span={18} op={0.25} />
          <ellipse cx={q0.x} cy={q0.y} rx={0.7 * q0.s} ry={0.18 * q0.s} fill="#000" opacity={0.45 * kIn} />
          <path d={pathOf(parcial([[0, 0, 0], [0, ALTO - 0.05, 0]], kIn), P)} stroke={OSSO} strokeOpacity={0.35} strokeDasharray="4 7" strokeWidth={1.5} fill="none" />
          {kAs > 0 && [0, 1, 2].map((j) => { const u = (Math.max(0, t - 6.4) * 0.6 + j / 3) % 1;
            return <path key={j} d={pathOf(anel([0, 0.02, 0], 0.6 + 6 * u), P, true)} stroke={ROXO} strokeWidth={2.4} strokeDasharray="10 8" fill="none" opacity={kAs * (1 - u)} />; })}
          {kTk > 0 && pedras.map(({ p, u, roda }, j) => u > 0 && u < 1 && <path key={j} d={pathOf([roda, p], P)} stroke={ROXO} strokeWidth={2} strokeOpacity={0.7} strokeDasharray="3 6" fill="none" />)}
          <path d={pathOf(anel([alvo[0], 0.02, alvo[2]], 0.55, 48), P, true)} stroke={OSSO} strokeOpacity={0.5 * kTk} strokeDasharray="6 6" strokeWidth={2} fill="none" />
          <Label P={P} at={[alvo[0], 0.02, alvo[2] + 0.95]} size={0.16} opacity={0.6 * kTk}>VOCÊ</Label>
          <Cartao P={P} o={[-3.2, 3.9, -2.2]} titulo="ILUSÕES" sub="2 CÓPIAS DE PLASMA" k={kIl} />
          <Cartao P={P} o={[3.2, 3.9, -2.2]} titulo="TELECINESE" sub="5 PEDRAS · 14 M/S" k={kTk} />
          <Cartao P={P} o={[2.4, 1.0, 0.2]} titulo="ASSOBIO" sub="ZERA O FÔLEGO ATÉ 14 M" k={kAs} />
          <Label P={P} at={[-2.4, 0.02, 0.5]} size={0.26} font="PlexMonoB" opacity={ramp(f, 0.5, 1.1) * (1 - kAs)}>MATINTA PEREIRA</Label>
          <Label P={P} at={[-2.4, 0.02, 1.55]} size={0.13} opacity={0.6 * ramp(f, 0.9, 1.5) * (1 - kAs)}>CHEFE · PAIRA A 4,5 M</Label>
        </svg>
        <Vinheta />
        <Grao />
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="matinta" component={Matinta} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
