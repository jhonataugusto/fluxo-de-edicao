// transecam (bloco G): o que o transe faz com a câmera do jogador. O cone de visão trava na Mula, depois zoom, shake e aberração cromática.
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { Cantos, FPS, FUNDO, Grade, Grao, INOUT, Label, Luz, MUSGO, OSSO, Poeira, Proj, V3, Vinheta, card, css, lerp, lerp3, pathOf, projector, ramp, sec } from "./comum";

const DUR = 8;
type UV = [number, number];
const CORPO: UV[] = [[-0.9, 1.3], [0.65, 1.35], [1.0, 1.8], [1.18, 1.68], [0.9, 1.1], [0.7, 0.8], [-0.8, 0.8]];
const PERNAS: UV[][] = [[[-0.75, 0.8], [-0.85, 0]], [[-0.5, 0.8], [-0.45, 0]], [[0.45, 0.8], [0.4, 0]], [[0.7, 0.85], [0.8, 0]], [[-0.9, 1.3], [-1.2, 1.1], [-1.25, 0.6]]];
const CHAMA: UV[] = [[-0.16, 0], [-0.24, 0.25], [-0.1, 0.5], [0, 0.9], [0.1, 0.5], [0.24, 0.25], [0.16, 0]];

/** Mula de perfil num cartão: corpo sem cabeça e a chama no pescoço. du desloca tudo (aberração). */
function Mula({ P, t, du = 0, cor = OSSO, op = 1 }: { P: Proj; t: number; du?: number; cor?: string; op?: number }) {
  const pt = card([3 + du, 0, 0]);
  const m = (l: UV[]) => l.map(([u, v]) => pt(u, v));
  return <g opacity={op}>
    {PERNAS.map((l, i) => <path key={i} d={pathOf(m(l), P)} stroke={cor} strokeWidth={5} strokeLinecap="round" fill="none" />)}
    <path d={pathOf(m(CORPO), P, true)} fill={du ? "none" : FUNDO} stroke={cor} strokeWidth={5} strokeLinejoin="round" />
    <path d={pathOf(CHAMA.map(([u, v], i) => pt(1.09 + u + 0.04 * Math.sin(t * 7 + i), 1.74 + v * (1 + 0.1 * Math.sin(t * 9)))), P, true)} fill={du ? "none" : MUSGO} stroke={du ? cor : MUSGO} strokeWidth={3} />
  </g>;
}

function TranseCam() {
  const f = useCurrentFrame();
  const t = f / FPS;
  const zoom = ramp(f, 3, 4.6, INOUT);
  const sh = t < 4.6 ? 0 : t < 6 ? 0.07 : 0.025;
  const pos = lerp3([-1.5, 2.6, -10.5], [2.4, 1.9, -5.8], zoom);
  const cam = { pos: [pos[0] + lerp(-0.6, 0.6, t / DUR) + Math.sin(t * 47) * sh, pos[1] + Math.cos(t * 61) * sh, pos[2]] as V3, target: lerp3([-0.3, 1.4, 0], [3, 1.25, 0], zoom), fov: 42 };
  const P = projector(cam);
  const E: V3 = [-4, 1.5, 0];
  const T = lerp3([-1, 4, 3], [3.1, 1.3, 0], ramp(f, 0.2, 1.2, INOUT));
  const cone: V3[] = [E, [T[0], T[1] + 1.2, T[2]], [T[0], T[1] - 1.2, T[2]]];
  const ce = card(E);
  const ab = ramp(f, 6, 6.5) * 0.09;
  const palavra = t < 1.2 ? "" : t < 3 ? "TRAVA" : t < 4.6 ? "ZOOM" : t < 6 ? "SHAKE" : "ABERRAÇÃO CROMÁTICA";
  const ini = t < 3 ? 1.2 : t < 4.6 ? 3 : t < 6 ? 4.6 : 6;
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Luz P={P} at={[3, 1.3, 0.5]} r={6} op={0.1} />
        <Grade P={P} cam={cam} step={1} op={0.1} x0={-12} x1={12} z0={-8} z1={8} />
        <Poeira P={P} f={f} n={50} span={18} op={0.2} />
        <path d={pathOf(cone, P, true)} fill={OSSO} fillOpacity={0.05} stroke={OSSO} strokeOpacity={0.4} strokeWidth={2} strokeDasharray="6 8" />
        <path d={pathOf([ce(-0.6, -0.25), ce(-0.1, -0.25), ce(-0.1, 0.25), ce(-0.6, 0.25)], P, true)} fill={FUNDO} stroke={OSSO} strokeWidth={4} />
        <path d={pathOf([ce(-0.1, 0), ce(0.15, 0.2), ce(0.15, -0.2)], P, true)} fill={FUNDO} stroke={OSSO} strokeWidth={4} />
        {ab > 0 && <Mula P={P} t={t} du={-ab} cor={MUSGO} op={0.8} />}
        {ab > 0 && <Mula P={P} t={t} du={ab} cor={OSSO} op={0.45} />}
        <Mula P={P} t={t} />
        <Cantos P={P} pt={card([3, 1.3, 0])} w={3.4} h={3.2} k={0.4} op={0.8 * ramp(f, 1.0, 1.4)} />
        <Label P={P} at={[lerp(-0.3, 3, zoom), 0.02, -1.2]} size={lerp(0.36, 0.22, zoom)} font="PlexMonoB" opacity={ramp(f, ini, ini + 0.2)}>{palavra}</Label>
      </svg>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="transecam" component={TranseCam} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
