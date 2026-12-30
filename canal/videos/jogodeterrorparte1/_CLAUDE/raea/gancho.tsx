// Gancho do devlog Umbriver #1: IL-17 (6,85–13,6 s) e IL-2 (48,5–51,2 s). Perfil jonato v2, modo pôster.
// Tempos das palavras (da transcrição da voz cortada) relativos ao início de cada ilustração, em segundos.
import { AbsoluteFill, Composition, Easing, Img, interpolate, registerRoot, staticFile, useCurrentFrame } from "raea";

const FPS = 60;
const FUNDO = "#0B0A0C", OSSO = "#E9E4DA", ACENTO = "#C8642E";
const css = `
@font-face { font-family: "BigShoulders"; src: url("${staticFile("fonts/BigShouldersDisplay-Black.ttf")}"); }
@font-face { font-family: "Montserrat"; src: url("${staticFile("fonts/Montserrat-ExtraBold.ttf")}"); }
@font-face { font-family: "PlexMono"; src: url("${staticFile("fonts/IBMPlexMono-Regular.ttf")}"); }`;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OUT = Easing.out(Easing.cubic);
const q = (s: number) => Math.round(s * FPS) - 2; // o texto entra ~2 quadros antes da palavra
const ve = (f: number, s: number) => (f >= q(s) ? 1 : 0);

function Grao() {
  const f = useCurrentFrame();
  return <Img src={staticFile(`grao_${f % 3}.png`)} style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080 }} />;
}

// ---------- IL-17 ----------
const W17 = { feito: 0.05, exclus: 0.47, por: 1.25, ia: 1.55, artificial: 2.09, naoFoi: 2.81, foram: 3.65, muitas: 3.83,
  delas: 4.57, rodadas1: 5.27, rodadas2: 5.57 };
const NOMES: [string, number][] = [["OPUS", W17.foram], ["SONNET", W17.muitas], ["CODEX", 4.1], ["FABLE", 4.33], ["HAIKU", W17.delas]];

function IL17() {
  const f = useCurrentFrame();
  const acento = f >= q(W17.artificial) && f < q(W17.naoFoi);
  const punch = interpolate(f, [q(W17.artificial), q(W17.artificial) + 12], [1.06, 1], { ...clamp, easing: OUT });
  const vai = interpolate(f, [q(W17.naoFoi), q(W17.naoFoi) + 21], [0, 1], { ...clamp, easing: OUT }); // título sobe e encolhe
  const push = interpolate(f, [0, 405], [1, 1.04], clamp);
  const n = interpolate(f, [q(W17.rodadas2), q(W17.rodadas2) + 50], [0, 870], { ...clamp, easing: OUT });
  const corTexto = acento ? FUNDO : OSSO;
  return (
    <AbsoluteFill style={{ background: acento ? ACENTO : FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        {/* título: centro (fase A) → canto superior esquerdo (fase B) */}
        <div style={{ position: "absolute", left: interpolate(vai, [0, 1], [0, 140]), top: interpolate(vai, [0, 1], [390, 110]),
          width: interpolate(vai, [0, 1], [1920, 900]), textAlign: vai > 0.5 ? "left" : "center",
          transform: `scale(${interpolate(vai, [0, 1], [punch, 0.42])})`, transformOrigin: vai > 0.5 ? "0% 0%" : "50% 50%" }}>
          <div style={{ fontFamily: "PlexMono", fontSize: 34, letterSpacing: 12, color: corTexto, opacity: ve(f, W17.exclus) * (1 - vai), marginBottom: 6 }}>
            EXCLUSIVAMENTE
          </div>
          <div style={{ fontFamily: "BigShoulders", fontSize: 300, lineHeight: 0.92, color: corTexto, whiteSpace: "nowrap" }}>
            <span style={{ opacity: ve(f, W17.feito) }}>FEITO </span>
            <span style={{ opacity: ve(f, W17.por) }}>POR </span>
            <span style={{ opacity: ve(f, W17.ia) }}>IA</span>
          </div>
        </div>
        {/* fase B: as IAs, uma por batida */}
        {NOMES.map(([nome, t], i) => (
          <div key={nome} style={{ position: "absolute", left: 140, top: 330 + i * 104, display: "flex", alignItems: "baseline", opacity: ve(f, t) }}>
            <span style={{ fontFamily: "PlexMono", fontSize: 26, color: OSSO, opacity: 0.55, width: 70 }}>{`0${i + 1}`}</span>
            <span style={{ fontFamily: "Montserrat", fontSize: 84, color: OSSO, letterSpacing: 2 }}>{nome}</span>
          </div>
        ))}
        {/* "foram muitas rodadas": o contador, único acento da fase B */}
        <div style={{ position: "absolute", right: 150, top: 380, textAlign: "right", opacity: ve(f, W17.rodadas1) }}>
          <div style={{ fontFamily: "PlexMono", fontSize: 30, letterSpacing: 8, color: OSSO }}>RODADAS</div>
          <div style={{ fontFamily: "BigShoulders", fontSize: 260, lineHeight: 1, color: ACENTO }}>~{Math.round(n)}</div>
          <div style={{ fontFamily: "PlexMono", fontSize: 26, letterSpacing: 4, color: OSSO, opacity: 0.7 }}>PEDIDOS EM 12 DIAS DE UNREAL</div>
        </div>
      </AbsoluteFill>
      <Grao />
    </AbsoluteFill>
  );
}

// ---------- IL-2 ----------
const W2 = { fica: 0.08, vamos: 1.26 };

function IL2() {
  const f = useCurrentFrame();
  const push = interpolate(f, [0, 162], [1, 1.04], clamp);
  const bate = q(W2.vamos);
  const tremor = f >= bate && f < bate + 4 ? (f % 2 ? 7 : -7) : 0;
  const barra = interpolate(f, [bate + 2, bate + 14], [0, 620], { ...clamp, easing: OUT });
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 50%" }}>
        <Img src={staticFile(`capelobo_xerox_${Math.floor(f / 20) % 3}.png`)}
          style={{ position: "absolute", left: 1060, top: 200, height: 900 }} />
        <div style={{ position: "absolute", left: 140, top: 330, fontFamily: "PlexMono", fontSize: 36, letterSpacing: 10, color: OSSO, opacity: ve(f, W2.fica) }}>
          DEVLOG #1
        </div>
        <div style={{ position: "absolute", left: 128, top: 390, fontFamily: "BigShoulders", fontSize: 250, lineHeight: 0.9, color: OSSO,
          opacity: f >= bate ? 1 : 0, transform: `translateX(${tremor}px)` }}>
          UMBRIVER
        </div>
        <div style={{ position: "absolute", left: 140, top: 632, height: 10, width: barra, background: ACENTO }} />
      </AbsoluteFill>
      <Grao />
    </AbsoluteFill>
  );
}

// ---------- IL-25 (2,6–6,85 s): "é o meu primeiro monstro do meu jogo de terror, baseado na Amazônia" ----------
// Ficha do monstro no lugar do plano noturno que saía preto. O Capelobo sai do escuro; os rótulos entram nas palavras.
const W25 = { primeiro: 0.24, jogo: 2.1, baseado: 2.92, amazonia: 3.54 };

function IL25() {
  const f = useCurrentFrame();
  const surge = interpolate(f, [0, 30], [0, 1], { ...clamp, easing: OUT });
  const push = interpolate(f, [0, 255], [1, 1.05], clamp);
  const barra = interpolate(f, [q(W25.amazonia), q(W25.amazonia) + 12], [0, 520], { ...clamp, easing: OUT });
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "35% 45%" }}>
        <Img src={staticFile(`capelobo_xerox_${Math.floor(f / 20) % 3}.png`)}
          style={{ position: "absolute", left: 200, top: 120, height: 1000, opacity: surge }} />
        <div style={{ position: "absolute", left: 1150, top: 300, width: 640 }}>
          <div style={{ fontFamily: "PlexMono", fontSize: 32, letterSpacing: 10, color: OSSO, opacity: ve(f, W25.primeiro) }}>MONSTRO 01</div>
          <div style={{ fontFamily: "BigShoulders", fontSize: 150, lineHeight: 0.95, color: OSSO, marginTop: 6, opacity: surge }}>CAPELOBO</div>
          <div style={{ fontFamily: "PlexMono", fontSize: 32, letterSpacing: 6, color: OSSO, marginTop: 26, opacity: ve(f, W25.jogo) }}>JOGO DE TERROR</div>
          <div style={{ fontFamily: "PlexMono", fontSize: 32, letterSpacing: 6, color: OSSO, marginTop: 12, opacity: ve(f, W25.baseado) }}>
            BASEADO NA <span style={{ color: ACENTO, opacity: ve(f, W25.amazonia) }}>AMAZÔNIA</span>
          </div>
          <div style={{ height: 8, width: barra, background: ACENTO, marginTop: 18 }} />
        </div>
      </AbsoluteFill>
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => (
  <>
    <Composition id="il17" component={IL17} width={1920} height={1080} fps={FPS} durationInFrames={405} />
    <Composition id="il2" component={IL2} width={1920} height={1080} fps={FPS} durationInFrames={162} />
    <Composition id="il25" component={IL25} width={1920} height={1080} fps={FPS} durationInFrames={255} />
  </>
));
