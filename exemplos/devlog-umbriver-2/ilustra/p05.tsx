// p05 (06:30): a IA chuta uma animação de facão; eu mando um print com o ângulo que eu queria, e ela passa a acertar.
import { Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { Cantos, ERRO, FPS, Label, MUSGO, OSSO, V3, card, pathOf, projector, ramp, sec, lerp, lerp3, INOUT, Proj } from "./comum";
import { Boneco, Cartao, IA, Marca, Palco, Pose, Seta, curva, pontaFaca, trilha } from "./pk";

const DUR = 12;
const NIA: V3 = [-4.2, 2.6, 0.6], OUTC: V3 = [-1.0, 1.9, 0], PRINT: V3 = [4.2, 1.9, -0.4];
const CICLO = 1.4;
const fase = (t: number) => { const c = (((t % CICLO) + CICLO) % CICLO) / CICLO; return c < 0.55 ? 1 - Math.pow(1 - c / 0.55, 2) : c < 0.68 ? 1 - Math.pow((c - 0.55) / 0.13, 0.7) : 0; };
const errada = (k: number): Pose => ({ om: lerp(0.9, 1.7, k), co: lerp(0.3, -0.1, k) });
const certa = (k: number): Pose => ({ om: lerp(1.0, 2.9, k), co: lerp(-0.2, 0.5, k), quadril: 0.25 });
const REF: Pose = { om: 2.2, co: 0.35, quadril: 0.25 }, FA = 1.35;

function Animacao({ P, pt, t, ok }: { P: Proj; pt: (u: number, v: number) => V3; t: number; ok: number }) {
  const E = 0.95, bx = -0.2, by = -1.55;
  const lado = (certo: boolean, op: number) => { if (op <= 0) return null; const pose = certo ? certa : errada, fa = certo ? FA : 0.05;
    const rastro = Array.from({ length: 12 }, (_, i) => { const [u, v] = pontaFaca(pose(fase(t - i * 0.02)), fa); return pt(bx + u * E, by + v * E); });
    return <g opacity={op}>
      <path d={pathOf(rastro, P)} stroke={certo ? MUSGO : ERRO} strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.6} />
      <Boneco P={P} pt={pt} x={bx} y={by} pose={pose(fase(t))} faca facaAng={fa} escala={E} />
    </g>; };
  return <g>{lado(false, 1 - ok)}{lado(true, ok)}</g>;
}

function P05() {
  const f = useCurrentFrame(), t = f / FPS;
  const cam = trilha(t, [
    [0, [-4.4, 2.8, -8.0], [-2.4, 2.0, 0]],
    [3.6, [-2.4, 2.6, -8.4], [-1.4, 2.0, 0]],
    [5.0, [2.6, 2.7, -7.6], [4.0, 1.9, 0]],
    [8.2, [4.6, 2.4, -7.4], [4.2, 1.9, 0]],
    [9.6, [-0.6, 2.9, -9.2], [-1.8, 2.0, 0]],
    [DUR, [-2.2, 2.6, -8.4], [-2.2, 2.0, 0]],
  ]);
  const P = projector(cam);
  const ptO = card(OUTC, 0.08);
  const ok = ramp(f, 10.2, 10.7);
  // print: voa até a IA no fim
  const voa = ramp(f, 8.6, 9.9, INOUT);
  const arcoVoo = curva(PRINT, [0.0, 7.0, 2.0], NIA, 60), pc = arcoVoo[Math.round(voa * 59)], esc = lerp(1, 0.15, voa);
  const ptP = card(pc, lerp(-0.12, 0.3, voa));
  const sp = (u: number, v: number) => ptP(u * esc, v * esc);
  const E = 1.0, bx = -0.25, by = -1.65;
  const [hx, hy] = [0.05 + Math.sin(REF.om!) * 0.34 + Math.sin(REF.om! + REF.co!) * 0.32, 1.62 - Math.cos(REF.om!) * 0.34 - Math.cos(REF.om! + REF.co!) * 0.32];
  const H = (r: number, a: number) => sp(bx + (hx + Math.sin(a) * r) * E, by + (hy - Math.cos(a) * r) * E);
  const aBraco = REF.om! + REF.co!, aLam = aBraco + FA;
  const transf = ramp(f, 5.6, 6.6);
  const arcoAng = Array.from({ length: 20 }, (_, i) => H(0.42, aBraco + (FA * i) / 19 * transf));
  const ticks = Array.from({ length: 13 }, (_, i) => { const a = aBraco - 0.4 + i * 0.26; return pathOf([H(0.62, a), H(i % 3 ? 0.68 : 0.74, a)], P); });
  return (
    <Palco P={P} cam={cam} f={f} luz={lerp3([-2, 2, 1], [4, 2, 1], ramp(f, 4, 6))}>
      <IA P={P} at={NIA} t={t} fala={t < 1.2 || (t > 9.8 && t < 10.6)} op={ramp(f, 0, 0.4)} />
      <Label P={P} at={[NIA[0], NIA[1] + 1.2, NIA[2]]} size={0.22} opacity={0.75}>IA</Label>
      <Seta P={P} pts={curva([NIA[0] + 0.95, NIA[1], NIA[2]], [-2.6, 2.9, 0.3], [OUTC[0] - 1.5, OUTC[1] + 0.6, OUTC[2]])} k={ramp(f, 0.3, 0.9)} w={2} dash="6 8" />
      <Cartao P={P} pt={ptO} w={2.6} h={3.4} cor={ok > 0.5 ? MUSGO : ERRO} borda={0.8} op={ramp(f, 0.4, 0.9)} />
      <g opacity={ramp(f, 0.6, 1.0)}><Animacao P={P} pt={ptO} t={t} ok={ok} /></g>
      <Label P={P} at={ptO(0, 2.05)} size={0.26} font="BigShoulders" spacing={0.08} opacity={ramp(f, 0.8, 1.2)}>ANIMAÇÃO</Label>
      <Marca P={P} at={ptO(1.0, 1.35)} certo={false} op={ramp(f, 1.6, 1.9) * (1 - ok)} r={0.2} />
      <Marca P={P} at={ptO(1.0, 1.35)} certo op={ok} r={0.2} />

      {/* o print com o ângulo */}
      <g opacity={ramp(f, 4.0, 4.6) * (1 - ramp(f, 9.7, 10.0))}>
        <Cartao P={P} pt={sp} w={2.8} h={3.6} borda={0.4} fill={0.92} />
        <Cantos P={P} pt={sp} w={3.1 * 1} h={3.9} k={0.3} op={0.8 * (1 - voa)} />
        <Boneco P={P} pt={sp} x={bx} y={by} pose={REF} faca facaAng={FA} escala={E} />
        <g opacity={ramp(f, 5.4, 5.9) * (1 - voa)}>
          {ticks.map((d, i) => <path key={i} d={d} stroke={OSSO} strokeOpacity={0.6} strokeWidth={1.5} />)}
          <path d={pathOf([H(0, 0), H(1.0, aBraco)], P)} stroke={OSSO} strokeOpacity={0.5} strokeWidth={1.5} strokeDasharray="4 6" />
          <path d={pathOf([H(0, 0), H(1.0, aBraco + FA * transf)], P)} stroke={MUSGO} strokeWidth={2} strokeDasharray="4 6" />
          <path d={pathOf(arcoAng, P)} stroke={MUSGO} strokeWidth={4} fill="none" strokeLinecap="round" />
        </g>
        <Label P={P} at={sp(0, 2.15)} size={0.26} font="BigShoulders" spacing={0.08} opacity={1 - voa}>PRINT</Label>
        <Label P={P} at={sp(0.85, -0.9)} size={0.26} font="BigShoulders" spacing={0.08} color={MUSGO} opacity={ramp(f, 6.4, 6.8) * (1 - voa)}>ÂNGULO</Label>
      </g>
      {aLam > 99 && null}
    </Palco>
  );
}

registerRoot(() => <Composition id="p05" component={P05} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
