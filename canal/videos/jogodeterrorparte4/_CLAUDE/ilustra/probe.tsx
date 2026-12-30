// prova de escala: um modelo ao lado de um cubo de 1 m, câmera fixa
import { AbsoluteFill, Composition, registerRoot, staticFile } from "raea";
import { Model } from "raea/3d";
import { Camera3d } from "raea/camera";
import { AmbientLight, DirectionalLight } from "raea/light";
import { Cuboid, Mesh3d } from "raea/mesh";
import { StandardMaterial } from "raea/pbr";
import { Transform } from "raea/transform";

const M = ["boitata", "mapinguari", "matinta", "saci", "capelobo"];

function Probe({ m }: { m: string }) {
  return (
    <AbsoluteFill style={{ background: "#202024" }}>
      <Camera3d transform={Transform.fromXyz(0, 6, 30).lookingAt([0, 1, 0])} projection={{ Perspective: { fov: (40 * Math.PI) / 180 } }} />
      <AmbientLight brightness={300} />
      <DirectionalLight transform={Transform.fromXyz(3, 6, 4).lookingAt([0, 0, 0])} illuminance={9000} />
      <Mesh3d transform={Transform.fromXyz(-3, 0.5, 0)}><Cuboid half_size={[0.5, 0.5, 0.5]} /><StandardMaterial base_color="#e9e4da" /></Mesh3d>
      <Model src={staticFile(m + ".glb")} position={[1, 0, 0]} />
    </AbsoluteFill>
  );
}

registerRoot(() => <>{M.map((m) => <Composition key={m} id={m} component={() => <Probe m={m} />} width={960} height={540} fps={60} durationInFrames={1} />)}</>);
