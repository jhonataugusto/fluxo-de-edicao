// Bloco A do devlog Umbriver #2 (0,0000–176,4833 s da sequência): abertura fria com a Boiúna, Capelobo do moonwalk,
// iluminação nativa, névoa com o sol, a noite. Perfil jonato v2 "pôster em luto". Mídia em media/a/ (prep_a.py).
import { AbsoluteFill, Composition, Easing, Img, Sequence, Video, interpolate, registerRoot, staticFile, useCurrentFrame } from "raea";

const FPS = 60;
const FUNDO = "#0B0A0C", OSSO = "#E9E4DA", MUSGO = "#6E7F4A";
const A = (p: string) => staticFile(`a/${p}`);
const css = `
@font-face { font-family: "BigShoulders"; src: url("${A("BigShouldersDisplay-Black.ttf")}"); }
@font-face { font-family: "Montserrat"; src: url("${A("Montserrat-ExtraBold.ttf")}"); }
@font-face { font-family: "PlexMono"; src: url("${A("IBMPlexMono-Regular.ttf")}"); }`;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OUT = Easing.out(Easing.cubic);
const fr = (s: number) => Math.round(s * FPS);
const q = (s: number) => fr(s) - 2; // o texto entra ~2 quadros antes da palavra
const ve = (f: number, s: number) => (f >= q(s) ? 1 : 0);
const cheio = { position: "absolute", left: 0, top: 0, width: 1920, height: 1080 } as const;
const DUR = 10589;
const VOL = 0.12;

// [arquivo, início, fim] em segundos da sequência; cada arquivo começa no próprio quadro 0.
const CLIPES: [string, number, number][] = [
  ["h1", 0, 1.6], ["h2", 1.6, 3.0], ["h3", 3.0, 5.1], ["h4", 5.1, 7.4], ["h5", 7.4, 10.3], ["h6", 10.3, 12.1],
  ["p0", 12.1, 16.4], ["c7", 16.4, 21.7], ["c8", 21.7, 26.1], ["c9", 26.1, 31.4], ["c10", 31.4, 35.15],
  ["c11", 37.2, 40.6], ["c12", 40.6, 42.9], ["c13", 42.9, 45.1], ["c14", 45.1, 48.1], ["c15", 48.1, 50.9],
  ["c16", 50.9, 55.9], ["c17", 55.9, 60.7],
  ["c18", 60.7, 66.1], ["c19", 66.1, 70.1], ["c20", 70.1, 74.4], ["c21", 74.4, 78.3], ["c22", 78.3, 84.0],
  ["c23", 84.0, 87.7], ["c24", 87.7, 90.1],
  ["c25", 90.1, 94.1], ["c26", 94.1, 98.9], ["c27", 98.9, 103.6], ["c28", 103.6, 107.9], ["c29", 107.9, 112.4],
  ["c30", 112.4, 116.4], ["c31", 116.4, 119.5], ["c32", 119.5, 124.5], ["c33", 124.5, 130.2], ["c34", 130.2, 133.7],
  ["c35", 133.7, 138.3], ["c36", 138.3, 142.4], ["c37", 142.4, 147.4], ["c38", 147.4, 152.4], ["c39", 152.4, 157.5],
  ["c40", 157.5, 162.3], ["c41", 162.3, 166.5], ["c42", 166.5, 169.1], ["c43", 169.1, 173.6], ["c44", 173.6, 176.4833],
];

function Grao() {
  const f = useCurrentFrame();
  return <Img src={A(`grao_${f % 3}.png`)} style={cheio} />;
}

function Rotulo({ children, de, ate }: { children: any; de: number; ate: number }) {
  const f = useCurrentFrame();
  if (f < q(de) || f >= fr(ate)) return null;
  return (
    <div style={{ position: "absolute", left: 110, top: 90, padding: "14px 22px", background: "rgba(11,10,12,0.78)", borderLeft: `8px solid ${MUSGO}` }}>
      {children}
    </div>
  );
}
const mono = { fontFamily: "PlexMono", fontSize: 30, letterSpacing: 8, color: OSSO } as const;
const grande = { fontFamily: "BigShoulders", fontSize: 110, lineHeight: 1, color: OSSO } as const;

// ---------- pôster BOIÚNA (12,1–16,4 s): "uma cobra colossal. A maior cobra do Amazonas que você pode ver em um jogo." ----------
function Poster() {
  const f = useCurrentFrame() + fr(12.1); // tempo da sequência
  const bate = q(12.2);
  const tremor = f === bate ? 10 : f === bate + 1 ? -8 : 0;
  const esc = interpolate(f, [bate, bate + 4], [1.08, 1], clamp);
  const push = interpolate(f, [fr(12.1), fr(16.4)], [1, 1.04], clamp);
  const barra = interpolate(f, [q(15.0), q(15.0) + 14], [0, 760], { ...clamp, easing: OUT });
  const pal: [string, number][] = [["A", 13.5], ["MAIOR", 13.8], ["COBRA", 14.1], ["DO", 14.6], ["AMAZONAS", 15.0]];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ background: FUNDO, opacity: 0.86 }} />
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        <div style={{ position: "absolute", left: 0, width: 1920, top: 250, textAlign: "center", ...mono, fontSize: 34, letterSpacing: 14, opacity: 0.75 }}>
          UMBRIVER · MONSTRO NOVO
        </div>
        <div style={{ position: "absolute", left: 0, width: 1920, top: 300, textAlign: "center", fontFamily: "BigShoulders", fontSize: 330,
          lineHeight: 1, color: OSSO, opacity: f >= bate ? 1 : 0, transform: `translateX(${tremor}px) scale(${esc})` }}>
          BOIÚNA
        </div>
        <div style={{ position: "absolute", left: 0, width: 1920, top: 680, textAlign: "center", fontFamily: "Montserrat", fontSize: 54, letterSpacing: 4, color: OSSO }}>
          {pal.map(([p, t]) => (
            <span key={p} style={{ opacity: ve(f, t), color: p === "AMAZONAS" ? MUSGO : OSSO }}>{p} </span>
          ))}
        </div>
        <div style={{ position: "absolute", left: 960 - barra / 2, top: 770, width: barra, height: 10, background: MUSGO }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

// ---------- o lápis (35,15–37,2 s): "ela saiu de um lápis girando" ----------
function Lapis() {
  const f = useCurrentFrame(); // 0 = 35,15 s
  const congela = fr(35.35) - fr(35.15), solta = fr(36.45) - fr(35.15);
  const parado = f >= congela && f < solta;
  const esc = interpolate(f, [congela, congela + 5], [1.06, 1], clamp);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      {f < congela && <Video src={A("lp.mp4")} startFrom={0} endAt={congela} volume={VOL} style={cheio} />}
      {parado && (
        <>
          <Img src={A("lapis.png")} style={{ ...cheio, filter: "grayscale(1) contrast(1.2) brightness(0.55)", transform: `scale(${esc})` }} />
          <div style={{ position: "absolute", left: 0, width: 1920, top: 330, textAlign: "center", fontFamily: "BigShoulders", fontSize: 300, lineHeight: 1, color: OSSO }}>
            LÁPIS
          </div>
          <div style={{ position: "absolute", left: 0, width: 1920, top: 650, textAlign: "center", ...mono, fontSize: 34 }}>
            A BOIÚNA, NO COMEÇO
          </div>
        </>
      )}
      <Sequence from={solta}>
        <Video src={A("lp.mp4")} startFrom={congela} endAt={congela + 60} volume={VOL} style={cheio} />
      </Sequence>
    </AbsoluteFill>
  );
}

function Bloco() {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      {CLIPES.map(([n, a, b]) => (
        <Sequence key={n} from={fr(a)} durationInFrames={fr(b) - fr(a)}>
          <Video src={A(`${n}.mp4`)} startFrom={0} endAt={fr(b) - fr(a)} volume={VOL} style={cheio} />
        </Sequence>
      ))}
      <Sequence from={fr(12.1)} durationInFrames={fr(16.4) - fr(12.1)}><Poster /></Sequence>
      <Sequence from={fr(35.15)} durationInFrames={fr(37.2) - fr(35.15)}><Lapis /></Sequence>

      {/* moonwalk: o Capelobo andando de costas (zoom do horizonte) */}
      <Rotulo de={82.2} ate={86.2}>
        <div style={mono}>BUG DO CAPELOBO</div>
        <div style={grande}>MOONWALK</div>
      </Rotulo>
      {/* iluminação nativa da Unreal */}
      <Rotulo de={111.6} ate={116.4}>
        <div style={mono}>
          <span style={{ opacity: ve(f, 111.6) }}>ILUMINAÇÃO </span>
          <span style={{ opacity: ve(f, 113.4) }}>NATIVA</span>
        </div>
        <div style={{ ...grande, opacity: ve(f, 112.4) }}>UNREAL</div>
      </Rotulo>
      {/* névoa com o sol */}
      <Rotulo de={119.6} ate={124.5}>
        <div style={grande}>
          <span>NÉVOA </span>
          <span style={{ opacity: ve(f, 121.9), color: MUSGO }}>+ SOL</span>
        </div>
        <div style={{ ...mono, opacity: ve(f, 124.6) }}>REALISTA?</div>
      </Rotulo>
      {/* a noite */}
      <Rotulo de={132.9} ate={136.3}>
        <div style={mono}>RESULTADO</div>
        <div style={grande}>A NOITE</div>
      </Rotulo>
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="bloco-a" component={Bloco} width={1920} height={1080} fps={FPS} durationInFrames={DUR} />);
