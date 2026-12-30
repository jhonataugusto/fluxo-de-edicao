// textura (bloco H, 15 s): os passos da textura (desenho 4K -> nitidez -> encolhe pra 256 -> nitidez final) como cartões
// em perspectiva; a câmera passa por eles e termina de perto no resultado, com o pixel duro à mostra.
import { AbsoluteFill, Composition, Img, registerRoot, staticFile, useCurrentFrame } from "raea";
import React from "react";
import { FPS, FUNDO, Grao, INOUT, MUSGO, OSSO, Vinheta, css, lerp, ramp, sec } from "./comum";

const DUR = 15.0;
const PASSOS = [["passo0_desenho_4k.png", "DESENHA EM 4K"], ["passo1_4k_nitidez.png", "NITIDEZ"], ["passo2_box_256.png", "ENCOLHE PRA 256"], ["passo3_nitidez_final.png", "PIXEL DURO"]];

function Textura() {
  const f = useCurrentFrame();
  const k = ramp(f, 0.3, 11.5, INOUT);            // trilho da câmera pelos 4 cartões
  const zoom = ramp(f, 11.5, 14.6, INOUT);         // fim: chega perto do resultado
  const camX = lerp(0, 3 * 760, k);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <div style={{ position: "absolute", inset: 0, perspective: 1400, perspectiveOrigin: "50% 45%" }}>
        {PASSOS.map(([img, rot], i) => {
          const x = i * 760 - camX;
          const ativo = Math.max(0, 1 - Math.abs(x) / 760);
          const ent = ramp(f, 0.2 + i * 0.25, 0.9 + i * 0.25, INOUT);
          const s = 1 + (i === 3 ? zoom * 1.9 : 0);
          return <div key={i} style={{ position: "absolute", left: 960 - 300 + x, top: 210, width: 600, height: 600, opacity: ent * (0.35 + 0.65 * ativo),
            transform: `translateZ(${-260 + ativo * 220}px) rotateY(${-x / 26}deg) scale(${s})`, transformOrigin: "50% 50%" }}>
            <Img src={staticFile(img)} style={{ width: 600, height: 600, objectFit: "cover", imageRendering: i >= 2 ? "pixelated" : "auto",
              outline: `2px solid ${i === 3 ? MUSGO : OSSO}`, outlineOffset: 10 }} />
            <div style={{ position: "absolute", top: 640, width: 600, textAlign: "center", fontFamily: "PlexMonoB", fontSize: 30, letterSpacing: 4,
              color: i === 3 ? MUSGO : OSSO, opacity: ativo * (1 - zoom) }}>{`0${i + 1} · ${rot}`}</div>
          </div>;
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 90, textAlign: "center", fontFamily: "BigShoulders", fontSize: 120, color: OSSO,
        letterSpacing: 2, opacity: ramp(f, 12.6, 13.2) * (1 - ramp(f, 14.6, 15)) }}>IGUAL AO PS2</div>
      <Vinheta />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="textura" component={Textura} width={1920} height={1080} fps={FPS} durationInFrames={sec(DUR)} />);
