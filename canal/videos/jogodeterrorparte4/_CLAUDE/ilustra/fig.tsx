// palco aprovado (devlog #4): monstros do jogo na GPU (Model + Refinish em osso + Outline) e o visual do #3 por cima em SVG
import { AbsoluteFill, staticFile } from "raea";
import { Model, Outline, ToneMapping } from "raea/3d";
import { Camera3d } from "raea/camera";
import { AmbientLight, DirectionalLight } from "raea/light";
import { Refinish } from "raea/pbr";
import { Transform } from "raea/transform";
import React from "react";
import { Cam, Cantos, FUNDO, Grao, Label, OSSO, Proj, V3, Vinheta, card, css, pathOf, projector } from "./comum";

export const ROXO = "#8f6bc9", BRASA = "#b4532a", MUSGO2 = "#7d9a6a", OURO = "#b89a4e";
// escala de cada .glb para a altura de jogo (calibrada no probe)
export const ESCALA: Record<string, number> = { matinta: 0.55, mapinguari: 1.25, saci: 0.51, capelobo: 0.8, boitata: 1.0 };

/** projector do comum espelhado em x: a câmera do Bevy e a do SVG concordam (no comum, a direita da tela é -x). */
export function proj(cam: Cam): Proj { const P0 = projector({ ...cam, pos: [-cam.pos[0], cam.pos[1], cam.pos[2]], target: [-cam.target[0], cam.target[1], cam.target[2]] }); return (p) => P0([-p[0], p[1], p[2]]); }
export const camGrade = (cam: Cam): Cam => ({ ...cam, pos: [-cam.pos[0], cam.pos[1], cam.pos[2]], target: [-cam.target[0], cam.target[1], cam.target[2]] });

export const anel = (c: V3, r: number, n = 64): V3[] => Array.from({ length: n + 1 }, (_, i) => [c[0] + r * Math.cos((i / n) * 2 * Math.PI), c[1], c[2] + r * Math.sin((i / n) * 2 * Math.PI)]);

/** O monstro em osso (ou escuro no acento, para cópias e silhuetas). */
export function Bicho({ m, clip, t, pos, yaw = 0, s = 1, cor = "#a39d93", brilho }: { m: string; clip?: string; t: number; pos: V3; yaw?: number; s?: number; cor?: string; brilho?: string }) {
  return <Refinish materials={[{ material: m, color: cor, map: null, roughness: 1, ...(brilho ? { emissive: brilho } : {}) }]}>
    <Model src={staticFile(`${m}_anim.glb`)} animation={clip} time={t} position={pos} scale={(ESCALA[m] ?? 0.42) * s} rotation={[0, yaw, 0]} allowOverlap />
  </Refinish>;
}

/** Câmera, luzes e traço; children = coisas 3D; svg = camada do #3 por cima. */
export function Cena({ cam, children, svg, acento = ROXO }: { cam: Cam; children?: React.ReactNode; svg?: (P: Proj) => React.ReactNode; acento?: string }) {
  const P = proj(cam);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <Camera3d transform={Transform.fromXyz(...cam.pos).lookingAt(cam.target)} projection={{ Perspective: { fov: ((cam.fov ?? 40) * Math.PI) / 180 } }} />
      <ToneMapping mode="agx" exposure={1.0} />
      <Outline color={OSSO} width={2.5} depth={0.03} normal={0.2} />
      <AmbientLight brightness={70} color="#8a86a0" />
      <DirectionalLight transform={Transform.fromXyz(-4, 6, 5).lookingAt(cam.target)} illuminance={5200} color="#f2ece2" />
      <DirectionalLight transform={Transform.fromXyz(5, 3, -4).lookingAt(cam.target)} illuminance={2500} color={acento} />
      {children}
      <AbsoluteFill>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>{svg?.(P)}</svg>
        <Vinheta />
        <Grao />
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

export function Cartao({ P, o, titulo, sub, k, cor = ROXO, w = 1.9 }: { P: Proj; o: V3; titulo: string; sub?: string; k: number; cor?: string; w?: number }) {
  if (k <= 0) return null;
  const pt = card(o, 0), h = sub ? 0.84 : 0.56;
  return <g opacity={k}>
    <path d={pathOf([pt(-w / 2, -h / 2), pt(w / 2, -h / 2), pt(w / 2, h / 2), pt(-w / 2, h / 2)], P, true)} fill={FUNDO} fillOpacity={0.85} stroke={OSSO} strokeOpacity={0.22} />
    <Cantos P={P} pt={pt} w={w} h={h} k={0.18} op={0.85} />
    <Label P={P} at={pt(0, sub ? 0.11 : 0)} size={0.19} font="PlexMonoB">{titulo}</Label>
    {sub && <Label P={P} at={pt(0, -0.17)} size={0.1} color={cor} opacity={0.9}>{sub}</Label>}
  </g>;
}
