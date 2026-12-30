// eixos (bloco H): o eixo que aponta para cima muda de nome entre os programas (Unity/Godot: Y; Blender/Unreal: Z). A casa importada chega deitada e levanta quando o eixo é convertido.
// A câmera atravessa do lado Y para cima até o lado Z para cima.
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, FUNDO, Grade, Grao, INOUT, Label, Luz, MUSGO, OSSO, Poeira, Proj, V3, Vinheta, css, lerp, pathOf, projector, ramp, sec } from "./comum";

const DUR = 9, LX = -4.5, RX = 4.5;
const FACE: [number, number][] = [[-0.6, 0], [0.6, 0], [0.6, 0.9], [0, 1.4], [-0.6, 0.9]];

/** Casa de traço tombada de lado pelo ângulo a (giro no plano da fachada), sempre apoiada no chão. */
function Casa({ P, x, a, op = 1 }: { P: Proj; x: number; a: number; op?: number }) {
  const rot = (px: number, y: number, z: number): V3 => [px * Math.cos(a) + y * Math.sin(a), y * Math.cos(a) - px * Math.sin(a), z];
  const fr = FACE.map(([u, v]) => rot(u, v, -0.6)), bk = FACE.map(([u, v]) => rot(u, v, 0.6));
  const sobe = -Math.min(...fr.map((p) => p[1]), ...bk.map((p) => p[1]));
  const w = (p: V3): V3 => [x + p[0], p[1] + sobe, p[2]];
  return <g opacity={op} stroke={OSSO} strokeWidth={4} strokeLinejoin="round" fill="none">
    <path d={pathOf(bk.map(w), P, true)} strokeOpacity={0.5} />
    {fr.map((p, i) => <path key={i} d={pathOf([w(p), w(bk[i])], P)} strokeOpacity={0.5} />)}
    <path d={pathOf(fr.map(w), P, true)} fill={FUNDO} />
  </g>;
}

function Gizmo({ P, x, cima, fundo }: { P: Proj; x: number; cima: string; fundo: string }) {
  const o: V3 = [x, 0.02, 0];
  const eixo = (to: V3, nome: string, cor: string, w: number) => <g>
    <path d={pathOf([o, to], P)} stroke={cor} strokeWidth={w} strokeLinecap="round" />
    <Label P={P} at={[to[0] * 1.0 + (to[0] - x) * 0.18, to[1] + (to[1] > 1 ? 0.3 : 0), to[2] + to[2] * 0.2]} size={0.3} font="PlexMonoB" color={cor}>{nome}</Label>
  </g>;
  return <g>
    {eixo([x + 1.3, 0.02, 0], "X", OSSO, 4)}
    {eixo([x, 0.02, 1.5], fundo, OSSO, 4)}
    {eixo([x, 1.7, 0], cima, MUSGO, 7)}
  </g>;
}

function Eixos() {
  const f = useCurrentFrame();
  const t = f / FPS;
  const k = ramp(f, 2.0, 5.0, INOUT);
  const cam = { pos: [lerp(LX - 1, RX + 0.2, k) + 0.1 * t, 3.7, -6.8] as V3, target: [lerp(LX, RX, k), 1.0, 0.3] as V3, fov: 42, roll: -0.02 };
  const P = projector(cam);
  const a = lerp(Math.PI / 2, 0, ramp(f, 6.6, 7.5, INOUT));
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Luz P={P} at={[cam.target[0], 1, 0.5]} r={7} op={0.1} />
        <Grade P={P} cam={cam} step={1} op={0.1} x0={-14} x1={14} z0={-6} z1={10} />
        <Poeira P={P} f={f} n={60} span={26} op={0.2} />
        <Gizmo P={P} x={LX - 1.6} cima="Y" fundo="Z" />
        <Casa P={P} x={LX + 1.4} a={0} />
        <Label P={P} at={[LX, 0.02, -1.5]} size={0.2} font="PlexMonoB" opacity={ramp(f, 0.2, 0.6)}>UNITY · GODOT</Label>
        <Label P={P} at={[LX, 0.02, -2.4]} size={0.18} color={MUSGO} opacity={ramp(f, 0.6, 1.0)}>Y PARA CIMA</Label>
        <Gizmo P={P} x={RX - 1.6} cima="Z" fundo="Y" />
        <Casa P={P} x={RX + 1.4} a={a} op={lerp(0.65, 1, ramp(f, 6.6, 7.5))} />
        <Label P={P} at={[RX, 0.02, -1.5]} size={0.2} font="PlexMonoB">BLENDER · UNREAL</Label>
        <Label P={P} at={[RX, 0.02, -2.4]} size={0.18} color={MUSGO}>Z PARA CIMA</Label>
        <Label P={P} at={[RX + 1.6, 2.2, 0]} size={0.18} opacity={0.85 * ramp(f, 6.4, 6.8)}>{t < 7.4 ? "CONVERTE O EIXO" : "CORRIGIDO"}</Label>
      </svg>
      <div style={{ position: "absolute", right: 70, bottom: 34, textAlign: "right", fontFamily: "PlexMono", fontSize: 22, letterSpacing: 2, color: OSSO, opacity: 0.8 * ramp(f, 5.4, 5.8) * (1 - ramp(f, 8.4, 8.8)) }}>CORREÇÃO: O BLENDER TAMBÉM É Z PARA CIMA</div>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="eixos" component={Eixos} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
