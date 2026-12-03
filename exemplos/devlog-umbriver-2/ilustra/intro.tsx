// intro: vinheta do episódio. A Boiúna (em elos) atravessa o rio da floresta à noite; a câmera passa rente à água,
// sobe por cima dela e revela o título BOIÚNA, que fica em leve deriva para o corte voltar à fala.
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, FUNDO, Grade, Grao, INOUT, Label, Luz, MUSGO, OSSO, Poeira, V3, Vinheta, css, lerp3, projector, ramp, sec } from "./comum";
import { Aneis, Arvore, Cobra, Nevoa, Rio, arvores } from "./cena";

const DUR = 9.0;
const ZC = 5; // onde a cobra cruza o rio
const caminho = (u: number): V3 => [u, 0, ZC + 1.9 * Math.sin(0.7 * u)];
const cabeca = (t: number) => -3.5 + 1.8 * t;
const ARV = arvores(46, -10, 42, 3.4, 7);
const TITULO: V3 = [0, 3.7, 20];

function Intro() {
  const f = useCurrentFrame();
  const t = f / FPS;
  const k = ramp(f, 0, 6.2, INOUT), d = Math.max(0, t - 6.2);
  const pos = lerp3([-0.6, 6.8, -4.5], [0.4, 3.9, 8.2], k);
  const hx = Math.max(-2.2, Math.min(2.2, caminho(cabeca(t))[0] * 0.7));
  const tgt = lerp3([hx, 0.3, ZC], [0, 3.5, TITULO[2]], ramp(f, 2.8, 6.2, INOUT));
  const cam = { pos: [pos[0] - d * 0.05, pos[1] + d * 0.03, pos[2] + d * 0.22] as V3, target: [tgt[0] - d * 0.03, tgt[1], tgt[2]] as V3, fov: 44, roll: -0.04 * (1 - k) };
  const P = projector(cam);
  const dist = (z: number, x: number) => Math.hypot(x - cam.pos[0], z - cam.pos[2]);
  const ordem = ARV.slice().sort((a, b) => dist(b.z, b.x) - dist(a.z, a.x));
  const dCobra = dist(ZC, 0);
  const longe = ordem.filter((a) => dist(a.z, a.x) > dCobra), perto = ordem.filter((a) => dist(a.z, a.x) <= dCobra);
  const entra = ramp(f, 0, 0.8);
  const tit = ramp(f, 5.0, 6.6), sub = ramp(f, 6.0, 6.9), dado = ramp(f, 6.5, 7.4);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: entra }}>
        <Luz P={P} at={[0, 6, 34]} r={26} op={0.2} />
        <Luz P={P} at={TITULO} r={9} op={0.10 * tit} color={MUSGO} />
        <Grade P={P} cam={cam} step={2} op={0.07} x0={-24} x1={24} z0={-10} z1={44} />
        <Rio P={P} f={f} z0={-10} z1={44} />
        <Nevoa P={P} f={f} zs={[30, 22, 14]} op={0.06} />
        {longe.map((a) => <Arvore key={a.seed} P={P} a={a} />)}
        <Aneis P={P} f={f} at={(tt) => caminho(cabeca(tt))} />
        <Cobra P={P} f={f} caminho={caminho} cab={cabeca(t)} larg={0.42} passo={0.3} n={44} />
        {perto.map((a) => <Arvore key={a.seed} P={P} a={a} />)}
        <Poeira P={P} f={f} n={70} span={26} op={0.22} />
        <Label P={P} at={TITULO} size={2.7} font="BigShoulders" opacity={tit} spacing={0.04}>BOIÚNA</Label>
        <Label P={P} at={[0, 2.05, 20]} size={0.32} opacity={0.85 * sub} spacing={0.3}>UMBRIVER · DEVLOG #2</Label>
        <Label P={P} at={[0, 1.6, 20]} size={0.22} color={MUSGO} opacity={dado} spacing={0.3}>317 COMMITS · 7 DIAS</Label>
      </svg>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="intro" component={Intro} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
