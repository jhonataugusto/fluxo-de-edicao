// Bloco C do devlog Umbriver #2 (437,1333–701,2333 s da voz): o facão e o ângulo, troncos 1ª/3ª pessoa, nado, canoa, soldados, ragdoll.
// Tempos em segundos relativos ao início do bloco. Cortes vêm de media/c/segs.json (prep_c.py). Perfil jonato v2 "pôster em luto".
import { AbsoluteFill, Composition, Easing, Img, Sequence, Video, interpolate, registerRoot, staticFile, useCurrentFrame } from "raea";
import SEGS from "./media/c/segs.json";

const FPS = 60;
const DUR = 15846;
const FUNDO = "#0B0A0C", OSSO = "#E9E4DA", MUSGO = "#6E7F4A", ERRADO = "#A8432F";
const css = `
@font-face { font-family: "BigShoulders"; src: url("${staticFile("c/fonts/BigShouldersDisplay-Black.ttf")}"); }
@font-face { font-family: "Montserrat"; src: url("${staticFile("c/fonts/Montserrat-ExtraBold.ttf")}"); }
@font-face { font-family: "PlexMono"; src: url("${staticFile("c/fonts/IBMPlexMono-Regular.ttf")}"); }`;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OUT = Easing.out(Easing.cubic);
const fr = (s: number) => Math.round(s * FPS);
const q = (s: number) => fr(s) - 2; // texto entra ~2 quadros antes da palavra
const abs = { position: "absolute" } as const;
const VOL = 0.12;

function Grao() {
  const f = useCurrentFrame();
  return <Img src={staticFile(`c/grao_${f % 3}.png`)} style={{ ...abs, left: 0, top: 0, width: 1920, height: 1080 }} />;
}

function Clipe({ src, len }: { src: string; len: number }) {
  return <Video src={staticFile(src)} endAt={len} volume={VOL} style={{ ...abs, left: 0, top: 0, width: 1920, height: 1080 }} />;
}

// ---------- rótulos sobre o gameplay ----------
type Rot = { t: number; ate: number; txt: string; cor?: string; linha?: number };
const ROTULOS: Rot[] = [
  { t: 208.3, ate: 215.3, txt: "TETO" },
  { t: 208.9, ate: 215.3, txt: "CHÃO", linha: 1 },
  { t: 210.6, ate: 215.3, txt: "ÁGUA", cor: MUSGO, linha: 2 },
  { t: 228.1, ate: 236.7, txt: "RAGDOLL" },
  { t: 232.8, ate: 236.7, txt: "BONECO DE PANO", cor: MUSGO, linha: 1 },
];
function Rotulos() {
  const f = useCurrentFrame();
  return (
    <>
      {ROTULOS.filter((r) => f >= q(r.t) && f < fr(r.ate)).map((r) => (
        <div key={r.txt} style={{ ...abs, left: 110, top: 96 + (r.linha ?? 0) * 78, display: "flex", alignItems: "center",
          background: "rgba(11,10,12,0.82)", padding: "10px 22px 10px 0" }}>
          <div style={{ width: 10, alignSelf: "stretch", background: r.cor ?? OSSO, marginRight: 20 }} />
          <span style={{ fontFamily: "PlexMono", fontSize: 38, letterSpacing: 6, color: OSSO, whiteSpace: "nowrap" }}>{r.txt}</span>
        </div>
      ))}
    </>
  );
}

// ---------- M1 (24,0–36,9): documentário, o print flutuando ----------
function Print() {
  const f = useCurrentFrame() + fr(24.0);
  const ve = (t: number) => (f >= q(t) ? 1 : 0);
  const p = interpolate(f, [fr(24.0), fr(36.9)], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden", perspective: 1800 }}>
      <Img src={staticFile("c/print.png")} style={{ ...abs, left: 560, top: 190, width: 1240, height: 698,
        boxShadow: "0 40px 90px rgba(0,0,0,0.7)", outline: `2px solid ${OSSO}`,
        transform: `rotateY(${-14 + 6 * p}deg) rotateX(${4 - 2 * p}deg) scale(${0.96 + 0.06 * p}) translateX(${-30 * p}px)` }} />
      <div style={{ ...abs, left: 110, top: 300, fontFamily: "PlexMono", fontSize: 36, letterSpacing: 10, color: OSSO, opacity: 0.8 * ve(27.8) }}>UM PRINT</div>
      <div style={{ ...abs, left: 104, top: 360, width: 420, fontFamily: "Montserrat", fontSize: 64, lineHeight: 1.1, color: OSSO }}>
        <div style={{ opacity: ve(29.6) }}>DO ÂNGULO</div>
        <div style={{ opacity: ve(30.1) }}>QUE EU</div>
        <div style={{ opacity: ve(30.3), color: MUSGO }}>QUERIA</div>
      </div>
      <div style={{ ...abs, left: 110, top: 720, fontFamily: "PlexMono", fontSize: 32, letterSpacing: 8, color: OSSO, opacity: 0.7 * ve(36.0) }}>EM FORMA VISUAL</div>
    </AbsoluteFill>
  );
}

// ---------- M2 (36,9–48,6): o combo errado x o print do ângulo ----------
function LadoALado() {
  const f = useCurrentFrame();
  const len0 = fr(5.9), total = fr(48.6) - fr(36.9);
  const W = 820, H = 461, Y = 300;
  const quadro = (x: number, cor: string, rot: string, filho: any) => (
    <>
      <div style={{ ...abs, left: x, top: Y - 70, fontFamily: "PlexMono", fontSize: 34, letterSpacing: 6, color: OSSO, whiteSpace: "nowrap" }}>
        <span style={{ display: "inline-block", width: 14, height: 26, background: cor, marginRight: 16 }} />{rot}
      </div>
      <div style={{ ...abs, left: x, top: Y, width: W, height: H, overflow: "hidden", outline: `4px solid ${cor}` }}>{filho}</div>
    </>
  );
  const drift = interpolate(f, [0, total], [1, 1.04], clamp);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${drift})` }}>
        {quadro(110, ERRADO, "O QUE A IA FEZ", (
          <>
            <Sequence from={0} durationInFrames={len0}><Video src={staticFile("c/v00.mp4")} muted style={{ width: W, height: H }} /></Sequence>
            <Sequence from={len0} durationInFrames={total - len0}><Video src={staticFile("c/v01.mp4")} muted style={{ width: W, height: H }} /></Sequence>
          </>
        ))}
        {quadro(990, MUSGO, "O QUE EU QUERIA", <Img src={staticFile("c/print.png")} style={{ width: W, height: H }} />)}
        <div style={{ ...abs, left: 110, top: Y + H + 50, fontFamily: "Montserrat", fontSize: 56, color: OSSO, opacity: f >= q(37.6) - fr(36.9) ? 1 : 0 }}>
          E AÍ ELA ACERTA
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

// ---------- M3 (96,7–112,9): troncos separados sobre as mesmas pernas ----------
function Troncos() {
  const f = useCurrentFrame() + fr(96.7);
  const ve = (t: number) => (f >= q(t) ? 1 : 0);
  const sep = interpolate(f, [q(100.2), q(100.2) + 40], [0, 1], { ...clamp, easing: OUT });
  const cx = 960, quadril = 700, dx = 260 * sep;
  const tronco = (x: number, cor: string, op: number) => (
    <g opacity={op}>
      <line x1={x} y1={quadril} x2={x} y2={quadril - 230} stroke={cor} strokeWidth={34} strokeLinecap="round" />
      <circle cx={x} cy={quadril - 300} r={46} fill="none" stroke={cor} strokeWidth={10} />
      <line x1={x} y1={quadril - 200} x2={x - 110} y2={quadril - 90} stroke={cor} strokeWidth={20} strokeLinecap="round" />
      <line x1={x} y1={quadril - 200} x2={x + 110} y2={quadril - 90} stroke={cor} strokeWidth={20} strokeLinecap="round" />
    </g>
  );
  const ligacao = (x: number) => <path d={`M${cx},${quadril} Q${(cx + x) / 2},${quadril + 40} ${x},${quadril}`} fill="none" stroke={OSSO}
    strokeWidth={3} strokeDasharray="8 10" opacity={0.5 * sep} />;
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <div style={{ ...abs, left: 110, top: 96, fontFamily: "PlexMono", fontSize: 34, letterSpacing: 8, color: OSSO, opacity: 0.8 }}>UM JEITO DA UNREAL</div>
      <div style={{ ...abs, left: 110, top: 146, fontFamily: "Montserrat", fontSize: 62, color: OSSO, whiteSpace: "nowrap" }}>
        <span style={{ opacity: ve(99.5) }}>SEPARAR </span><span style={{ opacity: ve(100.0) }}>OS </span>
        <span style={{ opacity: ve(100.2), color: MUSGO }}>TRONCOS</span>
      </div>
      <svg width={1920} height={1080} style={{ ...abs, left: 0, top: 0 }}>
        {sep > 0 && ligacao(cx - dx)}{sep > 0 && ligacao(cx + dx)}
        {tronco(cx - dx, MUSGO, sep > 0 ? 1 : 0)}
        {tronco(cx + dx, OSSO, 1)}
        {/* as pernas: uma só */}
        <line x1={cx} y1={quadril} x2={cx - 70} y2={quadril + 190} stroke={OSSO} strokeWidth={28} strokeLinecap="round" />
        <line x1={cx} y1={quadril} x2={cx + 70} y2={quadril + 190} stroke={OSSO} strokeWidth={28} strokeLinecap="round" />
        <circle cx={cx} cy={quadril} r={18} fill={FUNDO} stroke={OSSO} strokeWidth={6} />
      </svg>
      <div style={{ ...abs, left: cx - dx - 160, width: 320, top: 250, textAlign: "center", fontFamily: "PlexMono", fontSize: 34, letterSpacing: 6,
        color: MUSGO, opacity: ve(104.3) }}>1ª PESSOA</div>
      <div style={{ ...abs, left: cx + dx - 160, width: 320, top: 250, textAlign: "center", fontFamily: "PlexMono", fontSize: 34, letterSpacing: 6,
        color: OSSO, opacity: ve(105.5) }}>3ª PESSOA</div>
      <div style={{ ...abs, left: cx + 120, top: quadril + 110, fontFamily: "PlexMono", fontSize: 34, letterSpacing: 6, color: OSSO,
        opacity: ve(106.6), whiteSpace: "nowrap" }}>PERNAS JUNTAS</div>
    </AbsoluteFill>
  );
}

function BlocoC() {
  return (
    <AbsoluteFill style={{ background: FUNDO }}>
      <style>{css}</style>
      {(SEGS as { src: string; a: number; b: number }[]).map((s) => {
        const len = (s.b >= DUR / FPS ? DUR : fr(s.b)) - fr(s.a);
        return <Sequence key={s.src} from={fr(s.a)} durationInFrames={len} name={s.src}><Clipe src={s.src} len={len} /></Sequence>;
      })}
      <Sequence from={fr(24.0)} durationInFrames={fr(36.9) - fr(24.0)} name="m1-print"><Print /></Sequence>
      <Sequence from={fr(36.9)} durationInFrames={fr(48.6) - fr(36.9)} name="m2-lado"><LadoALado /></Sequence>
      <Sequence from={fr(96.7)} durationInFrames={fr(112.9) - fr(96.7)} name="m3-troncos"><Troncos /></Sequence>
      <Rotulos />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="bloco-c" component={BlocoC} width={1920} height={1080} fps={FPS} durationInFrames={DUR} />);
