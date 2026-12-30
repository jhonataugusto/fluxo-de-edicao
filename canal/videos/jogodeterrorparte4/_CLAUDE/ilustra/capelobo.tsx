// capelobo (voz 2): o primeiro monstro era uma caixa que te seguia; a caixa vira o Capelobo, que fareja o rastro até você
import { Composition, registerRoot, useCurrentFrame } from "raea";
import { Cuboid, Mesh3d } from "raea/mesh";
import { StandardMaterial } from "raea/pbr";
import { Quat, Transform } from "raea/transform";
import React from "react";
import { FPS, Grade, INOUT, Label, Luz, OSSO, Poeira, V3, lerp, pathOf, ramp, sec } from "./comum";
import { Bicho, Cartao, Cena, MUSGO2, anel, camGrade } from "./fig";

const DUR = 8, AC = MUSGO2, ALVO: V3 = [2.6, 0, 3.2];

function Capelobo() {
  const f = useCurrentFrame(), t = f / FPS;
  const yaw = lerp(-0.35, 0.2, ramp(f, 0, DUR, INOUT)), r = lerp(8.2, 7.2, ramp(f, 0, DUR, INOUT));
  const cam = { pos: [Math.sin(yaw) * r, 2.1, Math.cos(yaw) * r] as V3, target: [0.9, 1.35, 1.3] as V3, fov: 40 };
  const kCx = ramp(f, 0.1, 0.6, INOUT), anda = ramp(f, 1.0, 2.8, INOUT), some = ramp(f, 3.0, 3.6, INOUT), kCap = ramp(f, 3.3, 4.2, INOUT);
  const cx: V3 = [lerp(-1.6, -0.2, anda), 0.6 + (1 - kCx) * 2.5, lerp(-1.2, 0.2, anda)];
  const clip = t < 6.2 ? "sniff" : "pounce", tc = t < 6.2 ? t : t - 6.2;
  const pegadas = Array.from({ length: 7 }, (_, i) => { const u = (i + 1) / 8; return [lerp(-0.2, ALVO[0], u) + (i % 2 ? 0.18 : -0.18), 0.02, lerp(0.2, ALVO[2], u)] as V3; });
  return <Cena cam={cam} acento={AC} svg={(P) => <>
    <Luz P={P} at={[0, 1, 0]} r={8} op={0.12} />
    <Grade P={P} cam={camGrade(cam)} step={1} op={0.1} x0={-12} x1={12} z0={-10} z1={10} />
    <Poeira P={P} f={f} n={60} span={18} op={0.25} />
    <path d={pathOf(anel([ALVO[0], 0.02, ALVO[2]], 0.55, 48), P, true)} stroke={OSSO} strokeOpacity={0.5} strokeDasharray="6 6" strokeWidth={2} fill="none" />
    <Label P={P} at={[ALVO[0], 0.02, ALVO[2] + 0.95]} size={0.16} opacity={0.6}>VOCÊ</Label>
    {anda > 0 && some < 1 && <path d={pathOf([[-1.6, 0.02, -1.2], [cx[0], 0.02, cx[2]]], P)} stroke={OSSO} strokeOpacity={0.4 * (1 - some)} strokeDasharray="4 8" strokeWidth={2} fill="none" />}
    {pegadas.map((p, i) => { const k = ramp(f, 4.4 + i * 0.18, 4.7 + i * 0.18); const q = P(p);
      return <ellipse key={i} cx={q.x} cy={q.y} rx={0.09 * q.s} ry={0.04 * q.s} fill={AC} opacity={0.8 * k} />; })}
    <Cartao P={P} o={[2.9, 2.5, -0.6]} titulo="O PRIMEIRO MONSTRO" sub="ERA UMA CAIXA QUE TE SEGUIA" k={kCx * (1 - some)} cor={AC} w={2.6} />
    <Cartao P={P} o={[2.9, 2.5, -0.6]} titulo="CAPELOBO" sub="CAÇADOR · FAREJA O SEU RASTRO" k={kCap} cor={AC} w={2.6} />
  </>}>
    {some < 0.98 && <Mesh3d name="caixa" transform={Transform.fromXyz(...cx).withRotation(Quat.fromEuler("XYZ", 0, anda * 1.2, 0)).withScale(1 - some)}>
      <Cuboid half_size={[0.6, 0.6, 0.6]} />
      <StandardMaterial base_color="#a39d93" perceptual_roughness={1} />
    </Mesh3d>}
    {kCap > 0.02 && <Bicho m="capelobo" clip={clip} t={tc} pos={[-0.2, -(1 - kCap) * 1.2, 0.2]} yaw={0.65} s={1.15} />}
  </Cena>;
}

registerRoot(() => <Composition id="capelobo" component={Capelobo} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
