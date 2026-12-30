// mapinguari (voz 2-3): chefe da noite; a névoa fecha o círculo, ele avança no ataque, agarra (você se solta clicando) e solta gás
import { Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, Grade, INOUT, Label, Luz, OSSO, Poeira, V3, lerp, pathOf, ramp, sec } from "./comum";
import { BRASA, Bicho, Cartao, Cena, anel, camGrade } from "./fig";

const DUR = 9, AC = BRASA, VC: V3 = [2.2, 0, 2.4];

function Mapinguari() {
  const f = useCurrentFrame(), t = f / FPS;
  const yaw = lerp(-0.45, 0.15, ramp(f, 0, DUR, INOUT)), r = lerp(11.5, 9.5, ramp(f, 0, DUR, INOUT));
  const cam = { pos: [Math.sin(yaw) * r, 2.6, Math.cos(yaw) * r] as V3, target: [0.6, 1.5, 0.6] as V3, fov: 40 };
  const kIn = ramp(f, 0, 0.8, INOUT), nevoa = ramp(f, 1.2, 3.0, INOUT), avanca = ramp(f, 3.0, 3.9, INOUT), kGrab = ramp(f, 4.6, 5.0, INOUT), kGas = ramp(f, 6.8, 7.4, INOUT);
  const pos: V3 = [lerp(-1.6, VC[0] - 1.0, avanca), 0, lerp(-1.2, VC[2] - 1.0, avanca)];
  const clip = t < 3.0 ? "idle" : t < 4.6 ? "rush" : t < 6.8 ? "grab" : "strike";
  const tc = t < 3.0 ? t : t < 4.6 ? t - 3.0 : t < 6.8 ? t - 4.6 : t - 6.8;
  const rot = Math.atan2(VC[0] - pos[0], VC[2] - pos[2]);
  const rn = lerp(9, 4.6, nevoa);
  return <Cena cam={cam} acento={AC} svg={(P) => <>
    <Luz P={P} at={[0, 1, 0]} r={8} op={0.12} />
    <Grade P={P} cam={camGrade(cam)} step={1} op={0.1} x0={-12} x1={12} z0={-10} z1={10} />
    <Poeira P={P} f={f} n={70} span={18} op={0.25} />
    {/* névoa fechando: três anéis tracejados que encolhem */}
    {[0, 0.35, 0.7].map((d, j) => <path key={j} d={pathOf(anel([0.3, 0.02, 0.6], rn + d), P, true)} stroke={OSSO} strokeOpacity={(0.35 - j * 0.1) * nevoa} strokeWidth={2} strokeDasharray="12 10" fill="none" />)}
    <path d={pathOf(anel([VC[0], 0.02, VC[2]], 0.5, 48), P, true)} stroke={kGrab ? AC : OSSO} strokeOpacity={0.6} strokeDasharray="6 6" strokeWidth={2} fill="none" />
    <Label P={P} at={[VC[0], 0.02, VC[2] + 0.9]} size={0.16} opacity={0.6}>VOCÊ</Label>
    {/* clique para se soltar: pulsos no alvo durante o agarrão */}
    {kGrab > 0 && kGas < 1 && [0, 1, 2].map((j) => { const u = (t * 3 + j / 3) % 1;
      return <path key={j} d={pathOf(anel([VC[0], 1.0, VC[2]], 0.3 + 0.9 * u, 40), P, true)} stroke={AC} strokeWidth={2.5} fill="none" opacity={(1 - u) * kGrab * (1 - kGas)} />; })}
    {/* gás: nuvem de anéis que se abre do monstro */}
    {kGas > 0 && Array.from({ length: 9 }, (_, j) => { const a = j * 2.4, u = Math.min(1, (t - 6.9) * 0.7 + j * 0.03); const c: V3 = [pos[0] + Math.cos(a) * 2.2 * u, 0.6 + 0.9 * Math.sin(j), pos[2] + Math.sin(a) * 2.2 * u];
      const q = P(c); return <circle key={j} cx={q.x} cy={q.y} r={(0.5 + 0.5 * u) * q.s * 0.6} fill={AC} fillOpacity={0.05 * kGas} stroke={AC} strokeOpacity={0.55 * kGas} strokeWidth={2} strokeDasharray="4 6" />; })}
    <Cartao P={P} o={[3.4, 3.6, -1.6]} titulo="MAPINGUARI" sub="CHEFE DA NOITE · 3 METROS" k={kIn * (1 - avanca)} cor={AC} w={2.6} />
    <Cartao P={P} o={[-3.6, 3.0, -1.6]} titulo="A NÉVOA FECHA" sub="O CÍRCULO TE PRENDE COM ELE" k={nevoa * (1 - avanca)} cor={AC} w={2.6} />
    <Cartao P={P} o={[-3.6, 3.0, -1.6]} titulo="AVANÇA NO ATAQUE" sub="PARAR NÃO TE SALVA MAIS" k={avanca * (1 - kGrab)} cor={AC} w={2.6} />
    <Cartao P={P} o={[-3.6, 3.0, -1.6]} titulo="AGARRÃO" sub="CLIQUE PARA SE SOLTAR" k={kGrab * (1 - kGas)} cor={AC} w={2.6} />
    <Cartao P={P} o={[-3.6, 3.0, -1.6]} titulo="GÁS" sub="TIRA O SEU FÔLEGO" k={kGas} cor={AC} w={2.6} />
  </>}>
    {kIn > 0.02 && <Bicho m="mapinguari" clip={clip} t={tc} pos={[pos[0], -(1 - kIn) * 1.5, pos[2]]} yaw={-rot} />}
  </Cena>;
}

registerRoot(() => <Composition id="mapinguari" component={Mapinguari} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
