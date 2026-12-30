import { Composition, registerRoot } from "raea";
import React from "react";
import { Grade, Label, V3 } from "./comum";
import { Bicho, Cena } from "./fig";
const M = ["matinta", "mapinguari", "saci", "capelobo", "boitata"];
function Probe() {
  const cam = { pos: [0, 1.6, 16] as V3, target: [0, 1.2, 0] as V3, fov: 40 };
  return <Cena cam={cam} svg={(P) => <><Grade P={P} cam={cam} step={1} op={0.25} x0={-10} x1={10} z0={-4} z1={4} />
    {[0, 1, 2, 3].map((h) => <Label key={h} P={P} at={[-9, h, 0]} size={0.3}>{h} m</Label>)}
    {M.map((m, i) => <Label key={m} P={P} at={[-6 + i * 3, -0.3, 0]} size={0.25}>{m}</Label>)}</>}>
    {M.map((m, i) => <Bicho key={m} m={m} t={0} pos={[-6 + i * 3, 0, 0]} />)}
  </Cena>;
}
registerRoot(() => <Composition id="probe" component={Probe} width={1920} height={1080} fps={60} durationInFrames={1} />);
