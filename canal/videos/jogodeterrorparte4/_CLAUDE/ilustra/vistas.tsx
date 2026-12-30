// vistas: cada monstro do jogo de 3/4, câmera longa (quase ortográfica), luz dura de lado; sai em PNG com alfa para vetorizar
import { AbsoluteFill, Composition, registerRoot, staticFile } from "raea";
import { Model } from "raea/3d";
import { Camera3d } from "raea/camera";
import { AmbientLight, DirectionalLight } from "raea/light";
import { Transform } from "raea/transform";

// [modelo, giro, altura do centro, distância]
const V: [string, number, number, number][] = [["matinta", -0.5, 2.0, 100], ["mapinguari", -0.55, 1.4, 68], ["saci", -0.5, 2.0, 95], ["capelobo", -0.5, 0.8, 56], ["boitata", -1.45, 0.8, 230]];

function Vista({ m, giro, cy, d }: { m: string; giro: number; cy: number; d: number }) {
  return (
    <AbsoluteFill>
      <Camera3d transform={Transform.fromXyz(0, cy + 0.3, d).lookingAt([0, cy, 0])} projection={{ Perspective: { fov: (4.4 * Math.PI) / 180 } }} />
      <AmbientLight brightness={120} />
      <DirectionalLight transform={Transform.fromXyz(-4, 5, 4).lookingAt([0, 0.8, 0])} illuminance={9000} />
      <DirectionalLight transform={Transform.fromXyz(5, 2, -3).lookingAt([0, 0.8, 0])} illuminance={4000} />
      <Model src={staticFile(m + ".glb")} position={[0, 0, 0]} rotation={[0, giro, 0]} />
    </AbsoluteFill>
  );
}

registerRoot(() => <>{V.map(([m, g, cy, d]) => <Composition key={m} id={m} component={() => <Vista m={m} giro={g} cy={cy} d={d} />} width={1400} height={1400} fps={60} durationInFrames={1} />)}</>);
