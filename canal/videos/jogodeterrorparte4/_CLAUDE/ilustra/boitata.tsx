// boitatá (voz 7): rasteja no jogo; retopologia (3.354 triângulos), a espiral que bugou a cara virou corpo reto, e as partículas de fogo
import { Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, Grade, INOUT, Label, Luz, OSSO, Poeira, V3, lerp, pathOf, ramp, sec } from "./comum";
import { BRASA, Bicho, Cartao, Cena, camGrade } from "./fig";

const DUR = 9.5, AC = BRASA;

function Boitata() {
  const f = useCurrentFrame(), t = f / FPS;
  const yaw = lerp(0.35, -0.2, ramp(f, 0, DUR, INOUT)), r = lerp(12, 10, ramp(f, 0, DUR, INOUT));
  const cam = { pos: [Math.sin(yaw) * r, 3.4, Math.cos(yaw) * r] as V3, target: [0, 0.8, 0] as V3, fov: 40 };
  const kIn = ramp(f, 0, 0.8, INOUT), kRe = ramp(f, 2.4, 2.9, INOUT) * (1 - ramp(f, 5.0, 5.4)), kEs = ramp(f, 5.3, 5.8, INOUT) * (1 - ramp(f, 7.4, 7.8)), kFo = ramp(f, 7.6, 8.1, INOUT);
  const anda = t * 0.3, cab: V3 = [1.2 - anda, 0, 0.4];
  const reta = ramp(f, 6.0, 7.0, INOUT);
  // espiral (como veio a 1ª geração) que se desenrola numa linha reta (a versão que deu certo)
  const espiral: V3[] = Array.from({ length: 120 }, (_, i) => { const u = i / 119, a = u * 4 * Math.PI, rr = 0.25 + 1.3 * u;
    const sp: V3 = [-3.6 + Math.cos(a) * rr, 0.03, 2.4 + Math.sin(a) * rr], rt: V3 = [-5.2 + u * 3.2, 0.03, 2.4]; return [lerp(sp[0], rt[0], reta), 0.03, lerp(sp[2], rt[2], reta)]; });
  return <Cena cam={cam} acento={AC} svg={(P) => <>
    <Luz P={P} at={[0, 0.6, 0]} r={9} op={0.12} />
    <Luz P={P} at={cab} r={3} color={AC} op={0.1 * kFo} />
    <Grade P={P} cam={camGrade(cam)} step={1} op={0.1} x0={-14} x1={14} z0={-10} z1={10} />
    <Poeira P={P} f={f} n={60} span={20} op={0.25} />
    {kEs > 0 && <g opacity={kEs}><path d={pathOf(espiral, P)} stroke={reta > 0.9 ? OSSO : AC} strokeWidth={3} fill="none" />
      <Label P={P} at={[-3.6, 0.03, 4.3]} size={0.2} color={reta > 0.5 ? OSSO : AC} font="PlexMonoB">{reta > 0.5 ? "CORPO RETO" : "ESPIRAL"}</Label></g>}
    {kFo > 0 && Array.from({ length: 48 }, (_, j) => { const u = ((t * 0.6 + j * 0.137) % 1); const x = cab[0] + 0.4 + (j % 24) * 0.16, y = 0.3 + u * 2.2, z = cab[2] - 0.3 + Math.sin(j) * 0.35;
      const q = P([x, y, z]); return <circle key={j} cx={q.x} cy={q.y} r={Math.max(2, 0.05 * q.s * (1 - u))} fill={AC} opacity={kFo * (1 - u)} />; })}
    <Cartao P={P} o={[3.6, 3.4, -2]} titulo="BOITATÁ" sub="COBRA DE FOGO · 30 METROS" k={kIn * (1 - kRe)} cor={AC} w={3.4} />
    <Cartao P={P} o={[3.6, 3.4, -2]} titulo="RETOPOLOGIA" sub="3.354 TRIÂNGULOS NO JOGO" k={kRe} cor={AC} w={3.4} />
    <Cartao P={P} o={[3.6, 3.4, -2]} titulo="A ESPIRAL BUGOU A CARA" sub="REFEITA COM O CORPO RETO" k={kEs} cor={AC} w={3.6} />
    <Cartao P={P} o={[3.6, 3.4, -2]} titulo="PARTÍCULAS DE FOGO" sub="ANTES SOLTAVAM ÁGUA" k={kFo} cor={AC} w={3.4} />
  </>}>
    {kIn > 0.02 && <Bicho m="boitata" clip="landmove" t={t} pos={[cab[0], -(1 - kIn) * 1.0, cab[2]]} yaw={-Math.PI / 2} s={0.55} />}
  </Cena>;
}

registerRoot(() => <Composition id="boitata" component={Boitata} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
