// Bloco E do devlog Umbriver #2: navmesh, a IA que não vê, música com o Claude, texturas, UI, lamparina, próximo devlog, Boiúna.
// Quadro 0 = 898,9667 s da voz. Tempos abaixo em segundos do bloco. Clipes cortados por prep_e.py (clips_e.ts).
import { AbsoluteFill, Composition, Easing, Img, Sequence, Video, interpolate, registerRoot, staticFile, useCurrentFrame } from "raea";
import { CLIPS } from "./clips_e";

const FPS = 60, DUR = 24105;
const FUNDO = "#0B0A0C", OSSO = "#E9E4DA", MUSGO = "#6E7F4A", ERRO = "#A8432F";
const css = `
@font-face { font-family: "BigShoulders"; src: url("${staticFile("e/BigShouldersDisplay-Black.ttf")}"); }
@font-face { font-family: "Montserrat"; src: url("${staticFile("e/Montserrat-ExtraBold.ttf")}"); }
@font-face { font-family: "PlexMono"; src: url("${staticFile("e/IBMPlexMono-Regular.ttf")}"); }`;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OUT = Easing.out(Easing.cubic);
const fr = (s: number) => Math.round(s * FPS);
const q = (s: number) => fr(s) - 2; // texto ~2 quadros antes da palavra
const ve = (f: number, s: number) => (f >= q(s) ? 1 : 0);
const abs = { position: "absolute" } as const;
const mono = { fontFamily: "PlexMono", color: OSSO, letterSpacing: 6, whiteSpace: "nowrap" } as const;

function Grao() {
  const f = useCurrentFrame();
  return <Img src={staticFile(`e/grao_${f % 3}.png`)} style={{ ...abs, left: 0, top: 0, width: 1920, height: 1080 }} />;
}

// trecho [a, b) do bloco, com o quadro local
function Em({ a, b, children }: { a: number; b: number; children: React.ReactNode }) {
  return <Sequence from={fr(a)} durationInFrames={fr(b) - fr(a)}>{children}</Sequence>;
}

// rótulo sobre gameplay, canto superior esquerdo, dentro da área segura
function Rotulo({ linhas, t0 }: { linhas: [string, number][]; t0: number }) {
  const f = useCurrentFrame() + fr(t0); // tempo do bloco
  return (
    <div style={{ ...abs, left: 120, top: 100, padding: "18px 28px", background: "rgba(11,10,12,0.72)" }}>
      {linhas.map(([txt, t], i) => (
        <div key={i} style={{ ...mono, fontSize: 40, lineHeight: 1.45, opacity: ve(f, t) }}>{txt}</div>
      ))}
    </div>
  );
}

// ---------- planta da malha de navegação ----------
const MX = 360, MY = 150, MW = 1200, MH = 660; // o mapa de teste
function Planta({ t0, grande }: { t0: number; grande: boolean }) {
  const l = useCurrentFrame(), f = l + fr(t0);
  const push = 1 + l * 0.00006;
  const pequena = { x: 470, y: 260, w: 360, h: 260 };
  const cresce = grande ? interpolate(f, [q(53.38), q(55.62)], [0, 1], { ...clamp, easing: OUT }) : 0;
  const ar = {
    x: interpolate(cresce, [0, 1], [pequena.x, MX + 30]), y: interpolate(cresce, [0, 1], [pequena.y, MY + 30]),
    w: interpolate(cresce, [0, 1], [pequena.w, MW - 60]), h: interpolate(cresce, [0, 1], [pequena.h, MH - 60]),
  };
  const desenha = grande ? 1 : interpolate(f, [q(24.42), q(24.42) + 40], [0, 1], { ...clamp, easing: OUT });
  const per = 2 * (pequena.w + pequena.h);
  const jog = { x: 1300, y: 560 };
  // os dois inimigos, de mãozinha dada; na segunda planta vêm atrás do jogador
  const vem = grande ? interpolate(f, [q(59.84) - 60, fr(59.4)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) }) : 0;
  const ix = interpolate(vem, [0, 1], [620, 1180]), iy = interpolate(vem, [0, 1], [390, 540]);
  const ignora = !grande && f >= q(28.42);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        <svg width={1920} height={1080} style={{ ...abs, left: 0, top: 0 }}>
          {/* grade do mapa */}
          {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={MX + i * 100} y1={MY} x2={MX + i * 100} y2={MY + MH} stroke={OSSO} opacity={0.08} />)}
          {Array.from({ length: 7 }, (_, i) => <line key={`h${i}`} x1={MX} y1={MY + i * 110} x2={MX + MW} y2={MY + i * 110} stroke={OSSO} opacity={0.08} />)}
          <rect x={MX} y={MY} width={MW} height={MH} fill="none" stroke={OSSO} strokeWidth={4} opacity={0.7} />
          {grande
            ? <rect x={ar.x} y={ar.y} width={ar.w} height={ar.h} fill={MUSGO} opacity={0.45} stroke={MUSGO} strokeWidth={5} />
            : <rect x={pequena.x} y={pequena.y} width={pequena.w} height={pequena.h} fill={MUSGO} fillOpacity={0.45 * desenha}
                stroke={MUSGO} strokeWidth={5} strokeDasharray={per} strokeDashoffset={per * (1 - desenha)} />}
          {/* inimigos de mãos dadas */}
          <g opacity={grande || f >= q(24.42) + 40 ? 1 : 0}>
            <line x1={ix - 22} y1={iy} x2={ix + 22} y2={iy} stroke={OSSO} strokeWidth={5} />
            <circle cx={ix - 30} cy={iy} r={15} fill={OSSO} />
            <circle cx={ix + 30} cy={iy} r={15} fill={OSSO} />
          </g>
          {/* jogador, fora da malha */}
          <g opacity={grande || f >= q(28.42) ? 1 : 0}>
            <circle cx={jog.x} cy={jog.y} r={18} fill="none" stroke={OSSO} strokeWidth={5} />
            <circle cx={jog.x} cy={jog.y} r={6} fill={OSSO} />
          </g>
          {ignora && <line x1={680} y1={390} x2={1280} y2={555} stroke={OSSO} strokeWidth={3} strokeDasharray="14 12" opacity={0.6} />}
        </svg>
        <div style={{ ...mono, ...abs, left: MX, top: MY - 62, fontSize: 32, opacity: 0.7 }}>{grande ? "L_AIPLAYGROUND · VISTA DE CIMA" : "MAPA DE TESTE · VISTA DE CIMA"}</div>
        {!grande && <div style={{ ...abs, left: pequena.x, top: pequena.y + pequena.h + 20, fontFamily: "Montserrat", fontSize: 40, color: MUSGO, whiteSpace: "nowrap" }}>
          <span style={{ opacity: ve(f, 24.42) }}>MALHA </span><span style={{ opacity: ve(f, 24.78) }}>DE </span><span style={{ opacity: ve(f, 24.86) }}>NAVEGAÇÃO</span>
        </div>}
        {!grande && <div style={{ ...mono, ...abs, left: jog.x - 60, top: jog.y + 40, fontSize: 32, opacity: ve(f, 28.42) }}>VOCÊ</div>}
        {grande && <div style={{ ...abs, left: MX + 50, top: MY + 50, fontFamily: "Montserrat", fontSize: 44, color: OSSO, whiteSpace: "nowrap" }}>
          <span style={{ opacity: ve(f, 53.38) }}>ÁREA </span><span style={{ opacity: ve(f, 55.62) }}>DE MAPEAMENTO </span>
          <span style={{ opacity: ve(f, 55.62), color: MUSGO }}>MAIOR</span>
        </div>}
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

// ---------- pôsteres ----------
function Poster({ t0, children }: { t0: number; children: (f: number) => React.ReactNode }) {
  const l = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${1 + l * 0.00008})` }}>{children(l + fr(t0))}</AbsoluteFill>
    </AbsoluteFill>
  );
}
const big = { fontFamily: "BigShoulders", color: OSSO, lineHeight: 0.92, whiteSpace: "nowrap" } as const;

// forma de onda real do trecho da música (46–52 s do take, RMS normalizado, 72 barras)
const ONDA = [0.66, 0.63, 0.81, 0.47, 0.5, 1.0, 0.8, 0.59, 0.67, 0.67, 0.55, 0.58, 0.69, 0.69, 0.62, 0.75, 0.89, 0.68, 0.65, 0.63, 0.7, 0.7, 0.75, 0.62,
  0.56, 0.53, 0.5, 0.54, 0.56, 0.45, 0.48, 0.46, 0.87, 0.7, 0.47, 0.49, 0.61, 0.7, 0.91, 0.74, 0.65, 0.49, 0.49, 0.53, 0.58, 0.72, 0.61, 0.49, 0.52,
  0.45, 0.56, 0.53, 0.6, 0.48, 0.47, 0.49, 0.51, 0.46, 0.48, 0.96, 0.82, 0.67, 0.63, 0.63, 0.68, 0.68, 0.62, 0.57, 0.56, 0.58, 0.88, 0.9];

function Onda({ f }: { f: number }) {
  const p = interpolate(f, [fr(214.72), fr(219.2)], [0, 1], clamp);
  const bw = 1400 / ONDA.length;
  return (
    <svg width={1920} height={1080} style={{ ...abs, left: 0, top: 0 }}>
      {ONDA.map((v, i) => (
        <rect key={i} x={260 + i * bw} y={540 - v * 200} width={bw - 6} height={v * 400} fill={i / ONDA.length < p ? MUSGO : OSSO}
          opacity={i / ONDA.length < p ? 1 : 0.18} />
      ))}
    </svg>
  );
}

// ---------- antes e depois das texturas ----------
function AntesDepois() {
  const f = useCurrentFrame() + fr(260.36), l = useCurrentFrame(), n = fr(270.28) - fr(260.36);
  const lado = (src: string, x: number, cor: string, tag: string, nome: string, t: number) => (
    <div style={{ ...abs, left: x, top: 0, width: 960, height: 1080, overflow: "hidden" }}>
      <Video src={staticFile(src)} startFrom={0} endAt={Math.ceil(n * 0.94)} playbackRate={0.94} muted
        style={{ ...abs, left: -480, top: 0, width: 1920, height: 1080, transform: `scale(${1.05 + l * 0.00005})` }} />
      <div style={{ ...abs, left: 70, top: 90, padding: "10px 22px", background: cor, ...mono, fontSize: 36 }}>{tag}</div>
      <div style={{ ...abs, left: 70, top: 160, ...big, fontSize: 150, opacity: ve(f, t), textShadow: "0 4px 24px rgba(0,0,0,0.7)" }}>{nome}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ background: FUNDO }}>
      {lado("e/c04.mp4", 0, ERRO, "ANTES", "SUPER MARIO", 266.88)}
      {lado("e/c26.mp4", 960, MUSGO, "DEPOIS", "PS2", 269.72)}
      <div style={{ ...abs, left: 957, top: 0, width: 6, height: 1080, background: FUNDO }} />
    </AbsoluteFill>
  );
}

function Bloco() {
  return (
    <AbsoluteFill style={{ background: FUNDO }}>
      <style>{css}</style>
      {CLIPS.map((c, i) => {
        const n = fr(c.ate) - fr(c.de), musica = c.vol > 0.5;
        return (
          <Sequence key={i} from={fr(c.de)} durationInFrames={n}>
            <Video src={staticFile(c.src)} startFrom={0} endAt={n} muted={c.vol === 0} volume={c.vol}
              fadeIn={musica ? 0.3 : 0.012} fadeOut={musica ? 0.3 : 0.012}
              style={{ ...abs, left: 0, top: 0, width: 1920, height: 1080 }} />
          </Sequence>
        );
      })}

      {/* 15:00 a malha de navegação */}
      <Em a={19.9} b={31.6}><Planta t0={19.9} grande={false} /></Em>
      <Em a={40.42} b={46.86}><Rotulo t0={40.42} linhas={[["FORA DA MALHA:", 40.42], ["TE IGNORA", 40.72]]} /></Em>
      <Em a={51.9} b={59.4}><Planta t0={51.9} grande /></Em>
      <Em a={77.2} b={85.6}><Rotulo t0={77.2} linhas={[["TUDO GERADO EM C++", 77.34], ["EM TEMPO DE EXECUÇÃO", 79.22]]} /></Em>
      <Em a={99.2} b={105.1}><Poster t0={99.2}>{(f) => (
        <div style={{ ...abs, left: 140, top: 170 }}>
          <div style={{ ...mono, fontSize: 40, opacity: 0.75 * ve(f, 100.24) }}>A IA SÓ ENTENDE</div>
          <div style={{ ...big, fontSize: 300 }}>
            <span style={{ opacity: ve(f, 101.0) }}>CÓDIGO.</span><br /><span style={{ opacity: ve(f, 102.22), color: MUSGO }}>TEXTO.</span>
          </div>
        </div>)}</Poster></Em>
      <Em a={109.3} b={114.5}><Rotulo t0={109.3} linhas={[["MCP → ENGINE", 109.54]]} /></Em>
      <Em a={121.3} b={130.9}><Rotulo t0={121.3} linhas={[["PRINT DA TELA", 121.5], ["PARA PODER ENXERGAR", 123.86]]} /></Em>
      <Em a={130.9} b={137.6}><Poster t0={130.9}>{(f) => (
        <div style={{ ...abs, left: 140, top: 260 }}>
          <div style={{ ...mono, fontSize: 40, opacity: 0.75 * ve(f, 132.72) }}>ATÉ ELA TER VISÃO DISSO</div>
          <div style={{ ...big, fontSize: 300 }}>
            <span style={{ opacity: ve(f, 135.06) }}>UM </span><span style={{ opacity: ve(f, 135.18), color: MUSGO }}>MILHÃO</span>
          </div>
          <div style={{ ...big, fontSize: 160, opacity: ve(f, 135.46) }}>DE TOKENS</div>
        </div>)}</Poster></Em>
      <Em a={158.8} b={165.2}><Poster t0={158.8}>{(f) => (
        <div style={{ ...abs, left: 140, top: 250 }}>
          <div style={{ ...mono, fontSize: 44, opacity: 0.8 * ve(f, 159.22) }}>CLAUDE <span style={{ opacity: ve(f, 161.16) }}>+ PYTHON</span></div>
          <div style={{ ...big, fontSize: 380, color: MUSGO, opacity: ve(f, 160.42) }}>MÚSICA</div>
        </div>)}</Poster></Em>
      <Em a={182.3} b={189.0}><Rotulo t0={182.3} linhas={[["GRILL-ME", 182.38], ["TEORIA MUSICAL", 184.36]]} /></Em>
      <Em a={205.8} b={214.72}><Rotulo t0={205.8} linhas={[["ENDER LILIES", 205.92], ["DARK SOULS", 206.8], ["SILENT HILL", 207.92], ["RESIDENT EVIL", 208.8]]} /></Em>
      <Em a={214.72} b={219.74}><Poster t0={214.72}>{(f) => (
        <>
          <Onda f={f} />
          <div style={{ ...mono, ...abs, left: 260, top: 230, fontSize: 36, opacity: 0.8 }}>TRECHO GERADO EM PYTHON</div>
        </>)}</Poster></Em>
      <Em a={230.9} b={238.0}><Rotulo t0={230.9} linhas={[["SINTETIZADOR", 231.04], ["DE PÁSSAROS", 233.66]]} /></Em>
      <Em a={260.36} b={270.28}><AntesDepois /></Em>
      <Em a={280.8} b={284.3}><Rotulo t0={280.8} linhas={[["REF: RESIDENT EVIL", 280.92]]} /></Em>
      <Em a={334.5} b={342.0}><Rotulo t0={334.5} linhas={[["LAMPARINA", 334.66], ["+ QUEROSENE", 338.14]]} /></Em>
      <Em a={358.36} b={373.4}><Poster t0={358.36}>{(f) => (
        <div style={{ ...abs, left: 140, top: 150 }}>
          <div style={{ ...big, fontSize: 220 }}><span style={{ opacity: ve(f, 360.74) }}>PRÓXIMO </span>
            <span style={{ opacity: ve(f, 362.0), color: MUSGO }}>DEVLOG</span></div>
          {[["PATRULHAS", 366.86], ["ACAMPAMENTO", 368.84], ["ITENS", 369.84], ["UM FINAL", 371.32]].map(([t, s], i) => (
            <div key={i} style={{ fontFamily: "Montserrat", fontSize: 60, color: OSSO, marginTop: i ? 4 : 40, opacity: ve(f, s as number) }}>{t as string}</div>
          ))}
        </div>)}</Poster></Em>
      <Em a={398.3} b={401.75}><AbsoluteFill>
        <div style={{ ...abs, left: 0, width: 1920, top: 330, textAlign: "center", fontFamily: "Montserrat", fontSize: 72, color: OSSO,
          textShadow: "0 4px 30px rgba(0,0,0,0.9)" }}>OBRIGADO</div>
      </AbsoluteFill></Em>
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="bloco-e" component={Bloco} width={1920} height={1080} fps={FPS} durationInFrames={DUR} />);
