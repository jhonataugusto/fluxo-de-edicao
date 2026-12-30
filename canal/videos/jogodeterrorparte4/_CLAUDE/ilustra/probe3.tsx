// teste: onde fica a cabeça do boitatá (landidle, s 1, yaw 0)
import { Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, Grade, Label, V3 } from "./comum";
import { Bicho, Cena, camGrade } from "./fig";
function P3() {
  const f = useCurrentFrame(), v = Math.floor(f / 10);
  const cams = [{ pos: [0, 3, 12] as V3, target: [0, 1.5, 0] as V3, fov: 50 }, { pos: [12, 3, 0] as V3, target: [0, 1.5, 0] as V3, fov: 50 }, { pos: [0, 14, 0.01] as V3, target: [0, 0, 0] as V3, fov: 50 }];
  const cam = cams[v];
  return <Cena cam={cam} svg={(P) => <>
    <Grade P={P} cam={camGrade(cam)} step={1} op={0.3} x0={-8} x1={8} z0={-8} z1={8} />
    {[-6,-4,-2,0,2,4,6].map(x => <Label key={x} P={P} at={[x, 0.02, 0]} size={0.3}>{`x${x}`}</Label>)}
    {[-6,-4,-2,2,4,6].map(z => <Label key={z} P={P} at={[0, 0.02, z]} size={0.3}>{`z${z}`}</Label>)}
    {[1,2,3,4].map(y => <Label key={y} P={P} at={[-5, y, 0]} size={0.3}>{`y${y}`}</Label>)}
  </>}>
    <Bicho m="boitata" clip="landidle" t={1} pos={[0, 0, 0]} yaw={0} s={1} />
  </Cena>;
}
registerRoot(() => <Composition id="probe3" component={P3} width={1920} height={1080} fps={FPS} durationInFrames={30} />);
