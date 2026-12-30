// p03 (05:44): a IA fez a checagem em 2 tempos, como a animação, e deixava passar o objeto à frente; depois checa todo quadro.
import { Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { ERRO, FPS, Label, MUSGO, OSSO, FUNDO, V3, pathOf, projector, ramp, sec, Proj } from "./comum";
import { Marca, Palco, trilha } from "./pk";

const DUR = 14, CEL = 12, LARG = 0.72, RITMO = 3.2;
const OBJ = [3, 7, 11]; // quadros em que o objeto está à frente (ímpares: a checagem de 2 em 2 nunca vê)

function Fita({ P, y, z, x0, passo, q, entra, rotulo, cor }: { P: Proj; y: number; z: number; x0: number; passo: number; q: number; entra: number; rotulo: string; cor: string }) {
  return <g opacity={entra}>
    {Array.from({ length: CEL }, (_, i) => {
      const x = x0 + i * LARG, w = LARG * 0.42, c = P([x, y, z]);
      const ja = i <= q, checa = i % passo === 0, obj = OBJ.includes(i);
      const quad: V3[] = [[x - w, y - w, z], [x + w, y - w, z], [x + w, y + w, z], [x - w, y + w, z]];
      const visto = ja && checa && obj, perdido = ja && !checa && obj;
      return <g key={i}>
        <path d={pathOf(quad, P, true)} fill={i === q ? OSSO : FUNDO} fillOpacity={i === q ? 0.12 : 0.8} stroke={perdido ? ERRO : visto ? MUSGO : OSSO} strokeOpacity={i === q || perdido || visto ? 0.95 : 0.35} strokeWidth={i === q || perdido || visto ? 3 : 1.5} />
        {obj && <rect x={c.x - 0.13 * c.s} y={c.y - 0.13 * c.s} width={0.26 * c.s} height={0.26 * c.s} fill={OSSO} opacity={0.55} transform={`rotate(45 ${c.x} ${c.y})`} />}
        {ja && checa && <circle cx={c.x} cy={c.y + 0.58 * c.s} r={0.09 * c.s} fill={cor} />}
        {ja && !checa && <circle cx={c.x} cy={c.y + 0.58 * c.s} r={0.06 * c.s} fill="none" stroke={OSSO} strokeOpacity={0.3} strokeWidth={1.5} />}
        {perdido && <Marca P={P} at={[x, y + 0.75, z]} certo={false} r={0.16} />}
        {visto && <Marca P={P} at={[x, y + 0.75, z]} certo r={0.16} />}
      </g>;
    })}
    <Label P={P} at={[x0 - 0.3, y - 0.95, z]} size={0.24} font="BigShoulders" anchor="start" spacing={0.06} color={cor}>{rotulo}</Label>
  </g>;
}

/** Olho da IA: lança um raio para o quadro atual só quando checa. */
function Olho({ P, at, alvo, ativo }: { P: Proj; at: V3; alvo: V3; ativo: number }) {
  const q = P(at), a = P(alvo), r = 0.42 * q.s;
  return <g>
    <path d={`M${q.x - r} ${q.y}Q${q.x} ${q.y - r * 0.9} ${q.x + r} ${q.y}Q${q.x} ${q.y + r * 0.9} ${q.x - r} ${q.y}Z`} fill="none" stroke={OSSO} strokeWidth={2.5} />
    <circle cx={q.x} cy={q.y} r={r * 0.32} fill={OSSO} />
    <path d={`M${q.x} ${q.y + r * 0.4}L${a.x} ${a.y}`} stroke={OSSO} strokeWidth={2} strokeDasharray="5 6" opacity={ativo * 0.8} />
  </g>;
}

function P03() {
  const f = useCurrentFrame(), t = f / FPS;
  const X0 = -((CEL - 1) * LARG) / 2;
  const cam = trilha(t, [
    [0, [-4.5, 3.2, -8.2], [-1.0, 1.5, 0]],
    [6.4, [1.5, 2.6, -8.6], [0.8, 1.5, 0]],
    [7.6, [-3.6, 2.4, -8.0], [-0.6, 1.4, 0]],
    [DUR, [3.2, 3.2, -8.8], [0.8, 1.4, 0]],
  ]);
  const P = projector(cam);
  const qA = Math.min(CEL - 1, Math.max(-1, Math.floor((t - 1.0) * RITMO)));
  const qB = Math.min(CEL - 1, Math.max(-1, Math.floor((t - 8.0) * RITMO)));
  const yA = 1.2, yB = 1.2, z = 0;
  const OA: V3 = [X0 + 1, yA + 2.0, z - 0.4], OB: V3 = [X0 + 1, yB + 2.0, z - 0.4];
  return (
    <Palco P={P} cam={cam} f={f} gy={-1.6} luz={[0, 1, 1]}>
      <g opacity={1 - ramp(f, 6.9, 7.4)}>
        <Fita P={P} y={yA} z={z} x0={X0} passo={2} q={qA} entra={ramp(f, 0, 0.7)} rotulo="EM 2 TEMPOS" cor={ERRO} />
        <Olho P={P} at={OA} alvo={[X0 + Math.max(0, qA) * LARG, yA + 0.3, z]} ativo={qA >= 0 && qA % 2 === 0 ? 1 : 0} />
        <Label P={P} at={[0, yA + 2.2, z]} size={0.34} font="BigShoulders" color={ERRO} spacing={0.08} opacity={ramp(f, 5.0, 5.4) * (1 - ramp(f, 7.2, 7.8))}>PASSOU DIRETO</Label>
      </g>
      <g opacity={ramp(f, 7.35, 7.9)}>
        <Fita P={P} y={yB} z={z} x0={X0} passo={1} q={qB} entra={1} rotulo="TODO QUADRO" cor={MUSGO} />
        <Olho P={P} at={OB} alvo={[X0 + Math.max(0, qB) * LARG, yB + 0.3, z]} ativo={qB >= 0 ? 1 : 0} />
        <Label P={P} at={[0, yB + 2.2, z]} size={0.34} font="BigShoulders" color={MUSGO} spacing={0.08} opacity={ramp(f, 12.2, 12.6)}>ACHOU</Label>
      </g>
    </Palco>
  );
}

registerRoot(() => <Composition id="p03" component={P03} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
