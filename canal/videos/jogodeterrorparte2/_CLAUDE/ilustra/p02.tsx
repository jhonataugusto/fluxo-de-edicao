// p02 (04:47–05:18): a IA entendeu mal a especificação e gerou texto demais → peço um resumo → 7 rodadas de fix até polir.
import { Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { ERRO, FPS, Label, MUSGO, OSSO, V3, card, lerp, lerp3, pathOf, projector, ramp, sec, INOUT } from "./comum";
import { Cartao, IA, Linhas, Marca, Palco, Seta, curva, trilha } from "./pk";

const DUR = 20;
const NIA: V3 = [1.2, 2.3, 1.2];
const SPEC: V3 = [-3.2, 1.7, 0];
const N = 10, T_FOLHA = 3.7;
const pilha = (i: number): V3 => [4.4 + i * 0.1, 1.45 + i * 0.13, 1.4 - i * 0.32];
const RES: V3 = [7.6, 1.2, -1.0];
const FIX = Array.from({ length: 7 }, (_, i) => ({ o: [11 + i * 1.75, 0.95 + Math.sin(i * 0.9) * 0.25, 0.6 - i * 0.35] as V3, t: 13.6 + i * 0.75 }));

function P02() {
  const f = useCurrentFrame(), t = f / FPS;
  const cam = trilha(t, [
    [0, [-3.4, 2.9, -8.6], [-0.9, 2.1, 0.4]],
    [6.8, [-0.4, 2.7, -9.2], [1.8, 2.2, 0.6]],
    [8.5, [3.6, 2.5, -7.4], [5.6, 2.0, 0.2]],
    [12.6, [6.4, 2.0, -6.0], [7.4, 1.6, -0.6]],
    [14.2, [10.4, 2.9, -8.2], [13.4, 1.9, 0]],
    [DUR, [19.6, 2.6, -9.8], [18.0, 2.0, -1.0]],
  ]);
  const P = projector(cam);

  // A: especificação com a linha mal entendida, indo para a IA que devolve uma pilha de folhas
  const ptS = card(SPEC, 0.18);
  const eS = ramp(f, 0, 0.6), kS = ramp(f, 0.2, 1.6);
  const red = ramp(f, 2.4, 2.8);
  const linhaRed: V3 = ptS(-0.2, 0.05);
  const fala = t > 1.8 && t < 7.2;
  const somePilha = ramp(f, 8.6, 10.6, INOUT);

  const folhas = Array.from({ length: N }, (_, i) => {
    const k = ramp(f, T_FOLHA + i * 0.28, T_FOLHA + i * 0.28 + 0.6);
    if (k <= 0) return null;
    const ida = lerp3(NIA, pilha(i), k);
    const o = lerp3(ida, RES, ramp(f, 8.6 + (N - 1 - i) * 0.12, 9.6 + (N - 1 - i) * 0.12, INOUT));
    const pt = card(o, lerp(0.4, -0.12, k));
    const esc = lerp(0.3, 1, k) * (1 - 0.75 * somePilha);
    return <g key={i} opacity={Math.min(1, k * 2) * (1 - ramp(f, 9.2 + (N - 1 - i) * 0.12, 9.5 + (N - 1 - i) * 0.12))}>
      <Cartao P={P} pt={pt} w={2.2 * esc} h={2.8 * esc} />
      <Linhas P={P} pt={pt} w={1.7 * esc} h={2.3 * esc} n={12} />
    </g>;
  });

  // B: o resumo
  const eR = ramp(f, 9.7, 10.4);
  const ptR = card(RES, -0.15);

  // C: 7 rodadas de fix
  const trilhoFix = FIX.map((x) => [x.o[0], 0, x.o[2]] as V3);
  return (
    <Palco P={P} cam={cam} f={f} luz={lerp3([0, 1.8, 1], [14, 1.4, 0], ramp(f, 12, 15, INOUT))}>
      {/* --- A --- */}
      <g opacity={eS}>
        <Cartao P={P} pt={ptS} w={3.0} h={3.6} />
        <Linhas P={P} pt={ptS} w={2.4} h={2.8} n={10} k={kS} cy={-0.15} destaque={red > 0 ? 4 : -1} />
        <Label P={P} at={ptS(-1.3, 2.15)} size={0.26} anchor="start" font="BigShoulders" spacing={0.06}>ESPECIFICAÇÃO</Label>
      </g>
      <g opacity={red}>
        <Seta P={P} pts={curva(ptS(1.2, -0.15), [-0.9, 0.9, -0.6], [-0.5, 0.45, -0.8])} k={ramp(f, 2.7, 3.3)} cor={ERRO} w={2.5} />
        <Label P={P} at={[-0.5, 0.05, -0.8]} size={0.24} color={ERRO} font="BigShoulders" spacing={0.08}>MAL ENTENDIDO</Label>
      </g>
      <Seta P={P} pts={curva(ptS(1.6, 1.2), [-0.8, 2.9, 1.0], [NIA[0] - 1.0, NIA[1] + 0.1, NIA[2]])} k={ramp(f, 1.3, 2.0)} w={2} dash="6 8" />
      <IA P={P} at={NIA} t={t} fala={fala} op={ramp(f, 0.4, 1.0) * (1 - 0.6 * ramp(f, 11, 13))} />
      <Label P={P} at={[NIA[0], NIA[1] + 1.25, NIA[2]]} size={0.22} opacity={0.75 * ramp(f, 0.6, 1.0)}>IA</Label>
      {folhas}
      <Label P={P} at={[5.0, 4.6, 0.4]} size={0.4} font="BigShoulders" spacing={0.06} opacity={ramp(f, 5.2, 5.8) * (1 - somePilha)}>MUITO TEXTO</Label>

      {/* --- B --- */}
      <g opacity={eR * (1 - 0.5 * ramp(f, 13, 14.5))}>
        <Cartao P={P} pt={ptR} w={2.6} h={1.8} cor={MUSGO} borda={1} />
        <Linhas P={P} pt={ptR} w={2.0} h={0.8} n={3} k={ramp(f, 10.2, 11.2)} op={0.8} />
        <Label P={P} at={ptR(0, 1.3)} size={0.34} font="BigShoulders" spacing={0.08} color={OSSO}>RESUMO</Label>
      </g>

      {/* --- C --- */}
      <path d={pathOf(trilhoFix.slice(0, 1 + Math.floor(ramp(f, 13.3, 18.6) * 6.999)), P)} stroke={MUSGO} strokeWidth={2} strokeDasharray="10 10" opacity={0.6} />
      {FIX.map(({ o, t: t0 }, i) => {
        const e = ramp(f, t0, t0 + 0.4), ok = ramp(f, t0 + 0.4, t0 + 0.7);
        if (e <= 0) return null;
        const pt = card(o, -0.1);
        const q = P(o);
        const bugs = Math.max(0, 3 - i * 0.5) * (1 - ok);
        return <g key={i} opacity={e}>
          <path d={pathOf([[o[0], 0, o[2]], [o[0], o[1] - 0.55, o[2]]], P)} stroke={OSSO} strokeOpacity={0.25} strokeWidth={1.2} />
          <Cartao P={P} pt={pt} w={1.3} h={1.1} cor={ok > 0.5 ? MUSGO : ERRO} borda={0.9} />
          {Array.from({ length: Math.ceil(bugs) }, (_, j) => { const b = P(pt(-0.35 + j * 0.35, -0.2)); return <circle key={j} cx={b.x} cy={b.y} r={0.07 * b.s} fill={ERRO} opacity={Math.min(1, bugs - j)} />; })}
          <Marca P={P} at={pt(0, -0.18)} certo op={ok} r={0.22} />
          <Label P={P} at={pt(0, 0.27)} size={0.2} font="PlexMonoB" spacing={0.02} opacity={0.9}>{`FIX-00${i + 1}`}</Label>
          {q.ok && null}
        </g>;
      })}
      <Label P={P} at={[16.6, 2.9, -0.6]} size={0.5} font="BigShoulders" spacing={0.08} color={MUSGO} opacity={ramp(f, 18.9, 19.4)}>POLIDO</Label>
    </Palco>
  );
}

registerRoot(() => <Composition id="p02" component={P02} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
