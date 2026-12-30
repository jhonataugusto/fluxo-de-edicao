// final (voz 12, de "a ideia é trazer um conteúdo divertido" até depois do "fui!"): os cinco monstros sobem na grade,
// "OBRIGADO" no agradecimento, somem no "fui!" e fica o fecho do devlog até escurecer
import { Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, FUNDO, Grade, INOUT, Label, Luz, Poeira, V3, lerp, ramp, sec } from "./comum";
import { BRASA, Bicho, Cartao, Cena, MUSGO2, OURO, ROXO, anel, camGrade } from "./fig";

const DUR = 14.5, AC = BRASA;
const OBRIGADO = 7.6, FUI = 8.85; // segundos locais, casados com a fala (1078,0 e 1079,24 na sequência; começa em 1070,39)

const B: { m: string; clip: string; p: V3; yaw: number; s?: number; voa?: boolean; at: number; cor: string }[] = [
  { m: "matinta", clip: "hover", p: [-4.8, 0.5, 0.2], yaw: 0.5, voa: true, at: 0.2, cor: ROXO },
  { m: "saci", clip: "idle", p: [-2.4, 0, 2.0], yaw: 0.2, at: 0.45, cor: "#a8432f" },
  { m: "mapinguari", clip: "idle", p: [0, 0, -1.4], yaw: 0, at: 0.7, cor: BRASA },
  { m: "capelobo", clip: "sniff", p: [2.5, 0, 1.9], yaw: -0.35, at: 0.95, cor: MUSGO2 },
  { m: "boitata", clip: "landidle", p: [5.0, 0, -0.2], yaw: -0.6, s: 0.8, at: 1.2, cor: BRASA },
];

function Final() {
  const f = useCurrentFrame(), t = f / FPS;
  const yaw = lerp(-0.12, 0.12, ramp(f, 0, DUR, INOUT)), r = lerp(13, 15.5, ramp(f, 0, DUR, INOUT));
  const cam = { pos: [Math.sin(yaw) * r, 3.0, Math.cos(yaw) * r] as V3, target: [0, 2.7, 0] as V3, fov: 40 };
  const kCard = ramp(f, 1.2, 1.8, INOUT) * (1 - ramp(f, OBRIGADO - 0.4, OBRIGADO)), kObr = ramp(f, OBRIGADO, OBRIGADO + 0.5, INOUT);
  const kSai = ramp(f, FUI + 0.05, FUI + 0.9, INOUT), kFecho = ramp(f, FUI + 0.6, FUI + 1.4, INOUT), kPreto = ramp(f, DUR - 2.0, DUR - 0.1, INOUT);
  return <Cena cam={cam} acento={AC} svg={(P) => <>
    <Luz P={P} at={[0, 1.2, 0]} r={10} op={0.12 + 0.06 * kObr * (1 - kSai)} />
    <Grade P={P} cam={camGrade(cam)} step={1} op={0.1} x0={-16} x1={16} z0={-12} z1={10} />
    <Poeira P={P} f={f} n={80} span={22} op={0.25} />
    {B.map((b, i) => { const k = ramp(f, b.at, b.at + 0.6, INOUT) * (1 - kSai); return k > 0 && <path key={i}
      d={anel([b.p[0], 0.02, b.p[2]], 1.0 * (b.s ?? 1)).map((p, j) => { const q = P(p); return `${j ? "L" : "M"}${q.x.toFixed(1)} ${q.y.toFixed(1)}`; }).join("")}
      fill="none" stroke={b.cor} strokeOpacity={k * (0.45 + 0.4 * kObr)} strokeWidth={1.5 + 1.5 * kObr} strokeDasharray={kObr > 0 ? "" : "6 8"} />; })}
    <Cartao P={P} o={[0, 5.0, -2]} titulo="DEVLOG UMBRIVER" sub="UM JOGO DE TERROR FEITO POR HOBBY" k={kCard} cor={AC} w={4.0} />
    <Label P={P} at={[0, 4.9, -2]} size={0.62} font="PlexMonoB" opacity={kObr * (1 - kFecho)}>OBRIGADO!</Label>
    <Label P={P} at={[0, 2.6, -2]} size={0.7} font="PlexMonoB" opacity={kFecho}>UMBRIVER</Label>
    <Label P={P} at={[0, 1.85, -2]} size={0.2} color={OURO} opacity={kFecho}>ATÉ O PRÓXIMO DEVLOG</Label>
    <rect x={0} y={0} width={1920} height={1080} fill={FUNDO} opacity={kPreto} />
  </>}>
    {B.map((b, i) => { const k = ramp(f, b.at, b.at + 0.6, INOUT); const y = (b.voa ? b.p[1] + 0.12 * Math.sin(t * 2.1) : 0) - (1 - k) * 1.2 - kSai * 2.4;
      return k > 0.02 && kSai < 0.98 && <Bicho key={i} m={b.m} clip={b.clip} t={t} pos={[b.p[0], y, b.p[2]]} yaw={b.yaw} s={b.s ?? 1} />; })}
  </Cena>;
}

registerRoot(() => <Composition id="final" component={Final} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
