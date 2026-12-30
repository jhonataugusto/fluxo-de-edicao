// Palco 3D das ilustrações do devlog #4: noite na mata com o monstro de verdade (o .glb do jogo), lua com raios na névoa,
// chão escuro, troncos sumindo no fundo, bloom e grade. Por cima, rótulos 2D alinhados à mesma câmera (projector do comum).
import { AbsoluteFill, useCurrentFrame } from "raea";
import { Bloom, DepthOfField, Fog, FogVolume, Grade, ToneMapping, VolumetricFog } from "raea/3d";
import { Camera3d } from "raea/camera";
import { AmbientLight, DirectionalLight, SpotLight } from "raea/light";
import { Cylinder, Mesh3d, Plane3d } from "raea/mesh";
import { StandardMaterial } from "raea/pbr";
import { Transform } from "raea/transform";
import React from "react";
import { Cam, FPS, FUNDO, Grao, OSSO, Proj, V3, Vinheta, css, projector } from "./comum";

export const h01 = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** Troncos em anel (raio r0..r1) em volta do centro, sumindo na névoa: dão escala e profundidade sem roubar o assunto. */
export function Troncos({ n = 80, r0 = 16, r1 = 32, cor = "#100e12" }: { n?: number; r0?: number; r1?: number; cor?: string }) {
  return <>{Array.from({ length: n }, (_, i) => {
    const a = h01(i) * Math.PI * 2, r = r0 + (r1 - r0) * h01(i + 40), h = 9 + 8 * h01(i + 80), w = 0.12 + 0.28 * h01(i + 120);
    return <Mesh3d key={i} name={`tronco${i}`} transform={Transform.fromXyz(Math.cos(a) * r, h / 2, Math.sin(a) * r)}>
      <Cylinder radius={w} half_height={h / 2} />
      <StandardMaterial base_color={cor} perceptual_roughness={0.95} />
    </Mesh3d>;
  })}</>;
}

/** O palco inteiro: câmera, luz da lua com raios, névoa baixa, chão, troncos, pós. `children` são o 3D do assunto; `por` o 2D por cima. */
export function Palco({ cam, children, por, lua = "#9fb2d6", nevoa = "#3a3550", foco, fstop = 2.8, exposicao = 1.0, acento, alvo = [0, 0, 0] as V3 }:
  { cam: Cam; children: React.ReactNode; por?: (P: Proj, f: number) => React.ReactNode; lua?: string; nevoa?: string; foco?: number; fstop?: number; exposicao?: number; acento?: string; alvo?: V3 }) {
  const f = useCurrentFrame();
  const P = projector(cam);
  const d = Math.hypot(cam.pos[0] - cam.target[0], cam.pos[1] - cam.target[1], cam.pos[2] - cam.target[2]);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <AbsoluteFill>
        <Camera3d transform={Transform.fromXyz(...cam.pos).lookingAt(cam.target)} projection={{ Perspective: { fov: ((cam.fov ?? 38) * Math.PI) / 180 } }}>
          <DepthOfField focal_distance={foco ?? d} aperture_f_stops={fstop} />
        </Camera3d>
        <ToneMapping mode="agx" exposure={exposicao} />
        <Bloom intensity={1.1} threshold={0.8} />
        <Grade temperature={-0.03} vignette={0.45} aberration={0.002} shadows={{ saturation: 0.85, contrast: 1.1, gamma: 1, gain: 1, lift: 0 }} />
        <Fog color={FUNDO} near={18} far={42} />
        <AmbientLight brightness={45} color="#5a5878" />
        {/* lua: contraluz fria por trás e um pouco de cima, com raios na névoa */}
        <DirectionalLight transform={Transform.fromXyz(-8, 14, -20).lookingAt(alvo)} illuminance={14000} color={lua} shadow_maps_enabled volumetric />
        {/* poça de luz de cima sobre o assunto: o "palco no escuro" */}
        <SpotLight transform={Transform.fromXyz(alvo[0] + 1.5, 13, alvo[2] + 4).lookingAt([alvo[0], 0, alvo[2]])} intensity={38000000} outer_angle={0.45} inner_angle={0.2}
          color="#d9dcef" range={30} shadow_maps_enabled soft_shadows_enabled volumetric />
        <VolumetricFog ambient={0.02} ambientColor={nevoa} />
        <FogVolume name="baixa" position={[alvo[0], 0.8, alvo[2]]} scale={[40, 2.2, 40]} density={0.12} color={nevoa} scattering={0.8} absorption={0.1} falloff={1} anisotropy={0.5} />
        <FogVolume name="ar" position={[alvo[0], 8, alvo[2]]} scale={[44, 16, 44]} density={0.03} color={nevoa} scattering={0.7} anisotropy={0.75} />
        <Mesh3d name="chao" transform={Transform.IDENTITY}>
          <Plane3d normal={[0, 1, 0]} half_size={[60, 60]} />
          <StandardMaterial base_color="#1d1a21" perceptual_roughness={0.95} />
        </Mesh3d>
        <Troncos />
        {children}
      </AbsoluteFill>
      {por && <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>{por(P, f)}</svg>}
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

/** Rótulo com linha de chamada: um ponto no 3D, a linha sobe em diagonal e o texto mono assenta no fim. k = 0..1 de entrada. */
export function Chamada({ P, at, dx, dy, texto, sub, k, cor = OSSO, acento }:
  { P: Proj; at: V3; dx: number; dy: number; texto: string; sub?: string; k: number; cor?: string; acento?: string }) {
  const q = P(at);
  if (!q.ok || k <= 0) return null;
  const x1 = q.x + dx * Math.min(1, k * 1.6), y1 = q.y + dy * Math.min(1, k * 1.6);
  const kt = Math.max(0, Math.min(1, (k - 0.45) / 0.55));
  const esq = dx < 0;
  return <g>
    <circle cx={q.x} cy={q.y} r={5} fill={acento ?? cor} opacity={Math.min(1, k * 3)} />
    <circle cx={q.x} cy={q.y} r={5 + 14 * k} fill="none" stroke={acento ?? cor} strokeWidth={1.5} opacity={0.6 * (1 - k)} />
    <path d={`M${q.x} ${q.y}L${x1} ${y1}L${x1 + (esq ? -1 : 1) * 60 * kt} ${y1}`} stroke={cor} strokeWidth={1.6} fill="none" opacity={0.85} />
    <text x={x1 + (esq ? -1 : 1) * 72} y={y1 - 2} fontFamily="PlexMonoB" fontSize={30} letterSpacing={4} fill={cor} textAnchor={esq ? "end" : "start"}
      dominantBaseline="middle" opacity={kt}>{texto}</text>
    {sub && <text x={x1 + (esq ? -1 : 1) * 72} y={y1 + 32} fontFamily="PlexMono" fontSize={21} letterSpacing={3} fill={acento ?? cor} textAnchor={esq ? "end" : "start"}
      dominantBaseline="middle" opacity={kt * 0.9}>{sub}</text>}
  </g>;
}

export const tempo = (f: number) => f / FPS;
