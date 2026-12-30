// p00 (03:00): a moldura marrom do bug voltando na tela do jogo de novo e de novo, e a irritação subindo.
import { Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { ERRO, FPS, Label, OSSO, V3, card, pathOf, projector, ramp, sec, lerp, INOUT } from "./comum";
import { Cartao, Palco, quad } from "./pk";

const DUR = 4.2, FLASH = [0.45, 1.6, 2.75];

function P00() {
  const f = useCurrentFrame(), t = f / FPS, k = ramp(f, 0, DUR, INOUT);
  const cam = { pos: [lerp(-2.4, 1.6, k), lerp(2.2, 1.7, k), lerp(-9.2, -8.0, k)] as V3, target: [lerp(-0.3, 0.6, k), 1.55, 0] as V3, fov: 42, roll: lerp(-0.02, 0.015, k) };
  const P = projector(cam);
  const pt = card([0, 1.6, 0], 0.1);
  const W = 5.6, H = 3.15;
  // a moldura acende de repente e some devagar, três vezes
  const brilho = FLASH.reduce((a, t0) => { const d = t - t0; return d < 0 ? a : Math.max(a, d < 0.08 ? d / 0.08 : Math.exp(-(d - 0.08) * 2.2)); }, 0);
  const n = FLASH.filter((t0) => t >= t0).length;
  const borda = (m: number) => pathOf(quad(pt, W - m, H - m), P, true);
  const chao: V3[] = [pt(-W / 2 + 0.2, -0.55), pt(-1, -0.4), pt(0.8, -0.6), pt(W / 2 - 0.2, -0.45)];
  const arv = [-2.0, -1.3, 1.2, 2.1].map((x, i) => pathOf([pt(x, -0.5), pt(x, 0.55 + (i % 2) * 0.35)], P));
  const meter = Math.min(1, n / 3) * ramp(f, FLASH[0], DUR - 0.2) ;
  const mx = W / 2 + 0.7;
  return (
    <Palco P={P} cam={cam} f={f} luz={[0, 1.6, 1]}>
      <Cartao P={P} pt={pt} w={W} h={H} borda={0.35} />
      <path d={pathOf(chao, P)} stroke={OSSO} strokeOpacity={0.35} strokeWidth={2} fill="none" />
      {arv.map((d, i) => <path key={i} d={d} stroke={OSSO} strokeOpacity={0.25} strokeWidth={6} />)}
      {/* a moldura marrom do bug */}
      <path d={borda(0.15)} fill="none" stroke={ERRO} strokeWidth={P(pt(0, 0)).s * 0.22} opacity={brilho} />
      <path d={borda(0.7)} fill="none" stroke={ERRO} strokeWidth={P(pt(0, 0)).s * 0.06} opacity={brilho * 0.45} />
      {/* traços de contagem: cada volta deixa um risco */}
      {Array.from({ length: n }, (_, i) => { const e = ramp(f, FLASH[i], FLASH[i] + 0.25);
        return <path key={i} d={pathOf([pt(-W / 2 + 0.3 + i * 0.32, H / 2 + 0.25), pt(-W / 2 + 0.3 + i * 0.32 + 0.12 * e, H / 2 + 0.25 + 0.55 * e)], P)} stroke={ERRO} strokeWidth={5} strokeLinecap="round" />; })}
      <Label P={P} at={pt(-W / 2 + 1.35, H / 2 + 0.52)} size={0.3} font="BigShoulders" anchor="start" spacing={0.08} color={OSSO} opacity={ramp(f, FLASH[1], FLASH[1] + 0.3)}>DE NOVO</Label>
      {/* medidor de irritação, sem número */}
      <path d={pathOf([pt(mx, -H / 2), pt(mx, H / 2)], P)} stroke={OSSO} strokeOpacity={0.2} strokeWidth={P(pt(mx, 0)).s * 0.2} />
      <path d={pathOf([pt(mx, -H / 2), pt(mx, -H / 2 + H * meter)], P)} stroke={ERRO} strokeWidth={P(pt(mx, 0)).s * 0.2} />
      <Label P={P} at={pt(mx, -H / 2 - 0.35)} size={0.2} opacity={0.8}>IRRITAÇÃO</Label>
    </Palco>
  );
}

registerRoot(() => <Composition id="p00" component={P00} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
