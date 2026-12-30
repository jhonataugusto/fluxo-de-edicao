// Bloco D do devlog Umbriver #2 (701,2333–898,9667 s da voz): braço de violão, a Boiúna, o lápis, o corpo em S, o bug de não ver, o Capelobo novo.
// Tempos em segundos relativos ao início do bloco (palavra − 701,2333). Perfil jonato v2 "pôster em luto".
import { AbsoluteFill, Composition, Easing, Img, Sequence, Video, interpolate, registerRoot, staticFile, useCurrentFrame } from "raea";

const FPS = 60;
const DUR = 11864;
const FUNDO = "#0B0A0C", OSSO = "#E9E4DA", MUSGO = "#6E7F4A", ERRADO = "#A8432F";
const css = `
@font-face { font-family: "BigShoulders"; src: url("${staticFile("d/BigShouldersDisplay-Black.ttf")}"); }
@font-face { font-family: "Montserrat"; src: url("${staticFile("d/Montserrat-ExtraBold.ttf")}"); }
@font-face { font-family: "PlexMono"; src: url("${staticFile("d/IBMPlexMono-Regular.ttf")}"); }`;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OUT = Easing.out(Easing.cubic);
const fr = (s: number) => Math.round(s * FPS);
const q = (s: number) => fr(s) - 2; // texto entra ~2 quadros antes da palavra
const abs = { position: "absolute" } as const;

function Grao() {
  const f = useCurrentFrame();
  return <Img src={staticFile(`d/grao_${f % 3}.png`)} style={{ ...abs, left: 0, top: 0, width: 1920, height: 1080 }} />;
}

// ---------- gameplay: um clipe por trecho ----------
// Os takes ficam em media/d como hard links dos originais (disco cheio: nada de cópia); o recorte é feito aqui.
type Modo = "jogo" | "editor";
type Corte = [string, string, number, Modo, number, number]; // id, take, início no take (s), recorte, início, fim (s do bloco)
const CORTES: Corte[] = [
  ["c01", "11-30_08-45", 3.0, "jogo", 0, 7.3], ["c02", "11-30_08-45", 10.0, "jogo", 7.3, 13.1],
  ["c03", "11-30_08-45", 17.0, "jogo", 13.1, 19.2], ["c04", "11-30_08-45", 25.0, "jogo", 19.2, 24.0],
  ["c05", "11-30_08-45", 28.4, "jogo", 24.0, 31.5], ["c06", "11-27_14-08", 28.0, "jogo", 31.5, 38.0],
  ["c07", "11-27_14-12", 0.0, "jogo", 55.3, 61.2],
  ["c10", "11-28_09-11", 17.0, "jogo", 73.6, 79.0], ["c11", "11-28_09-09", 44.0, "jogo", 79.0, 85.4],
  ["c12", "11-28_09-09", 28.0, "jogo", 85.4, 91.2], ["c13", "11-28_09-11", 4.0, "jogo", 91.2, 95.5],
  ["c13b", "11-29_00-16", 20.0, "editor", 95.5, 99.3], ["c14", "11-29_00-16", 69.0, "editor", 99.3, 105.4],
  ["c15", "11-29_23-15", 0.5, "jogo", 120.0, 126.2], ["c16", "11-29_23-15", 24.0, "jogo", 126.2, 133.0],
  ["c17", "11-29_23-14-39", 30.0, "jogo", 133.0, 138.8], ["c18", "11-29_23-15", 2.0, "jogo", 138.8, 140.6],
  ["c18b", "11-29_23-15", 35.0, "jogo", 140.6, 141.9], ["c18c", "11-29_23-14-39", 59.0, "jogo", 141.9, 145.7],
  ["c19", "11-29_23-20", 21.0, "jogo", 145.7, 149.0], ["c20", "11-29_23-22", 20.0, "jogo", 149.0, 156.0],
  ["c21", "11-29_23-14-02", 1.0, "editor", 156.0, 161.0], ["c22", "11-28_17-30", 0.5, "editor", 161.0, 166.3],
  ["c23", "11-28_17-30", 9.0, "editor", 166.3, 171.9], ["c24", "11-29_23-14-39", 63.0, "jogo", 171.9, 177.1],
  ["c25", "11-27_10-33", 25.0, "jogo", 177.1, 184.4], ["c26", "11-27_12-49", 6.0, "jogo", 184.4, 189.3],
  ["c27", "11-27_10-45", 10.5, "jogo", 189.3, 194.2], ["c28", "11-27_12-49", 2.0, "jogo", 194.2, DUR / FPS],
];
// jogo: tira a faixa da barra de tarefas à esquerda (x<40); editor: só a viewport da Unreal (930x523 em 280,178)
const RECORTE: Record<Modo, { x: number; y: number; w: number }> = { jogo: { x: 40, y: 0, w: 1880 }, editor: { x: 280, y: 178, w: 930 } };

function Clipe({ take, src, modo, len }: { take: string; src: number; modo: Modo; len: number }) {
  const r = RECORTE[modo], k = 1920 / r.w, ini = fr(src);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: FUNDO }}>
      <Video src={staticFile(`d/t_${take}.mkv`)} startFrom={ini} endAt={ini + len} muted
        style={{ ...abs, left: -r.x * k, top: -r.y * k, width: 1920 * k, height: 1080 * k }} />
    </AbsoluteFill>
  );
}

// ---------- rótulos sobre o gameplay ----------
type Rot = { t: number; ate: number; txt: string; cor?: string; linha?: number; risca?: number };
const ROTULOS: Rot[] = [
  { t: 21.8, ate: 31.5, txt: "FÍSICA DA ENGINE" },
  { t: 55.8, ate: 67.9, txt: "CONCEPTS · CHATGPT" },
  { t: 74.5, ate: 79.0, txt: "MODELO 3D" },
  { t: 79.1, ate: 85.4, txt: "TRIPO · MESHY" },
  { t: 100.1, ate: 105.4, txt: "CÂMERA DE CIMA" },
  { t: 140.0, ate: 145.7, txt: "PAREDE", cor: MUSGO },
  { t: 141.4, ate: 145.7, txt: "ÁRVORE", cor: MUSGO, linha: 1 },
  { t: 142.3, ate: 145.7, txt: "RAMPA", cor: MUSGO, linha: 2 },
  { t: 146.0, ate: 149.7, txt: "ANDAR NA ÁGUA", risca: 148.1 },
  { t: 148.1, ate: 149.7, txt: "NADAR", cor: MUSGO, linha: 1 },
  { t: 154.8, ate: 156.0, txt: "NÃO ME ENXERGAVA" },
  { t: 161.7, ate: 171.9, txt: "CAPELOBO · MESMO BUG" },
  { t: 172.7, ate: 177.1, txt: "SAIU E VOLTOU DO RANGE" },
  { t: 174.3, ate: 177.1, txt: "IGNORADO", cor: ERRADO, linha: 1 },
  { t: 178.8, ate: 184.4, txt: "CAPELOBO · MODELO NOVO" },
  { t: 185.4, ate: 189.3, txt: "MESHY · TRIPO" },
  { t: 190.7, ate: 194.2, txt: "1 ÂNGULO" },
  { t: 193.0, ate: 194.2, txt: "OLHO TORTO", cor: ERRADO, linha: 1 },
  { t: 194.9, ate: DUR / FPS, txt: "VÁRIOS ÂNGULOS", cor: MUSGO },
];

function Rotulos() {
  const f = useCurrentFrame();
  return (
    <>
      {ROTULOS.filter((r) => f >= q(r.t) && f < fr(r.ate)).map((r) => {
        const risco = r.risca !== undefined ? interpolate(f, [q(r.risca), q(r.risca) + 10], [0, 1], { ...clamp, easing: OUT }) : 0;
        return (
          <div key={r.txt} style={{ ...abs, left: 110, top: 96 + (r.linha ?? 0) * 78, display: "flex", alignItems: "center",
            background: "rgba(11,10,12,0.82)", padding: "10px 22px 10px 0" }}>
            <div style={{ width: 10, alignSelf: "stretch", background: r.cor ?? OSSO, marginRight: 20 }} />
            <span style={{ position: "relative", fontFamily: "PlexMono", fontSize: 38, letterSpacing: 6, color: OSSO, whiteSpace: "nowrap" }}>
              {r.txt}
              {risco > 0 && <span style={{ ...abs, left: 0, top: "52%", height: 5, width: `${risco * 100}%`, background: OSSO }} />}
            </span>
          </div>
        );
      })}
    </>
  );
}

// ---------- M1 (38,0–49,9): o braço de corda de violão → o tranco procedural ----------
const M1 = { ini: 38.0, braco: 40.7, tiro1: 39.6, cordas: 44.5, tiro2: 45.8, corrigi: 47.2, tiroB: 47.5, fim: 49.9 };
// antes: a física da engine fazendo o braço vibrar como corda
const corda = (t: number) => (t <= 0 ? 0 : Math.exp(-t / 1.5) * Math.sin(2 * Math.PI * 3.1 * t));
const antes = (s: number) => corda(s - M1.tiro1) + corda(s - M1.tiro2);
// depois: HitFlinchAngleDeg (commit 749cc7e): sobe em seno até o pico em 20% da duração e volta em queda quadrática
const FLINCH = 1.0;
const tranco = (t: number) => {
  if (t <= 0 || t >= FLINCH) return 0;
  const pico = FLINCH * 0.2;
  if (t <= pico) return Math.sin((t / pico) * Math.PI / 2);
  const r = 1 - (t - pico) / (FLINCH - pico);
  return r * r;
};
const depois = (s: number) => tranco(s - M1.tiroB);
const GX = 980, GW = 820, GY = 560, GA = 170; // gráfico: eixo do tempo em y=GY

function caminho(fn: (s: number) => number, s0: number, s1: number, ate: number) {
  const pts: string[] = [];
  const fim = Math.min(ate, s1);
  for (let s = s0; s <= fim; s += 1 / 120) pts.push(`${(GX + ((s - s0) / (s1 - s0)) * GW).toFixed(1)},${(GY - fn(s) * GA).toFixed(1)}`);
  return pts.length > 1 ? "M" + pts.join(" L") : "";
}

function Violao() {
  const f = useCurrentFrame() + fr(M1.ini);
  const s = f / FPS;
  const fase2 = f >= q(M1.corrigi);
  const v = fase2 ? depois(s) : antes(s);
  const cor = fase2 ? MUSGO : ERRADO;
  const ang = -v * 38; // graus no ombro
  const ombro = { x: 200, y: 560 };
  const L = 280;
  const a = (ang * Math.PI) / 180;
  const cot = { x: ombro.x + L * Math.cos(a), y: ombro.y + L * Math.sin(a) };
  // antebraço: na física ele chicoteia atrasado; no tranco segue junto
  const a2 = a + (fase2 ? 0 : (-antes(s - 0.08) * 30 * Math.PI) / 180);
  const mao = { x: cot.x + 220 * Math.cos(a2), y: cot.y + 260 * Math.sin(a2) };
  const ve = (t: number) => (f >= q(t) ? 1 : 0);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <div style={{ ...abs, left: 110, top: 96, fontFamily: "PlexMono", fontSize: 34, letterSpacing: 8, color: OSSO, opacity: 0.8 }}>
        {fase2 ? "DEPOIS · TRANCO PROCEDURAL" : "ANTES · FÍSICA DA ENGINE"}
      </div>
      <div style={{ ...abs, left: 110, top: 146, fontFamily: "Montserrat", fontSize: 64, color: OSSO, whiteSpace: "nowrap" }}>
        {fase2 ? <span>SÓ NO OSSO ATINGIDO</span> : (
          <>
            <span style={{ opacity: ve(M1.braco) }}>O BRAÇO </span>
            <span style={{ opacity: ve(M1.cordas) }}>VIRAVA CORDA DE </span>
            <span style={{ opacity: ve(45.0), color: ERRADO }}>VIOLÃO</span>
          </>
        )}
      </div>
      <svg width={1920} height={1080} style={{ ...abs, left: 0, top: 0 }}>
        {/* o braço: ombro, cotovelo, mão */}
        <line x1={ombro.x} y1={ombro.y} x2={cot.x} y2={cot.y} stroke={OSSO} strokeWidth={26} strokeLinecap="round" />
        <line x1={cot.x} y1={cot.y} x2={mao.x} y2={mao.y} stroke={OSSO} strokeWidth={20} strokeLinecap="round" opacity={0.85} />
        <circle cx={ombro.x} cy={ombro.y} r={22} fill={FUNDO} stroke={OSSO} strokeWidth={6} />
        <circle cx={cot.x} cy={cot.y} r={16} fill={fase2 ? MUSGO : FUNDO} stroke={OSSO} strokeWidth={5} />
        {/* gráfico: ângulo × tempo */}
        <line x1={GX} y1={GY} x2={GX + GW} y2={GY} stroke={OSSO} strokeWidth={2} opacity={0.35} />
        <line x1={GX} y1={GY - GA - 30} x2={GX} y2={GY + GA + 30} stroke={OSSO} strokeWidth={2} opacity={0.35} />
        {fase2 && <line x1={GX} y1={GY - GA} x2={GX + GW} y2={GY - GA} stroke={OSSO} strokeWidth={2} strokeDasharray="10 10" opacity={0.5} />}
        {fase2 && <path d={caminho(antes, 38.6, M1.corrigi, M1.corrigi)} fill="none" stroke={ERRADO} strokeWidth={3} opacity={0.22} />}
        <path d={fase2 ? caminho(depois, M1.corrigi, M1.fim, s) : caminho(antes, 38.6, M1.corrigi, s)} fill="none" stroke={cor} strokeWidth={6}
          strokeLinejoin="round" />
      </svg>
      <div style={{ ...abs, left: GX + GW - 300, top: GY + GA + 44, width: 300, textAlign: "right", fontFamily: "PlexMono", fontSize: 28,
        letterSpacing: 6, color: OSSO, opacity: 0.6 }}>TEMPO →</div>
      <div style={{ ...abs, left: GX + 16, top: GY - GA - 74, fontFamily: "PlexMono", fontSize: 28, letterSpacing: 6, color: OSSO, opacity: 0.6 }}>
        {fase2 ? "ÂNGULO MÁXIMO" : "ÂNGULO DO OSSO"}
      </div>
      <div style={{ ...abs, left: GX + 16, top: GY + GA + 44, fontFamily: "PlexMono", fontSize: 28, letterSpacing: 4, color: OSSO,
        opacity: fase2 ? 0.6 : 0 }}>COMMIT 749cc7e</div>
    </AbsoluteFill>
  );
}

// ---------- M2 (49,9–55,3): pôster BOIÚNA ----------
function Poster() {
  const f = useCurrentFrame() + fr(49.9);
  const ve = (t: number) => (f >= q(t) ? 1 : 0);
  const push = interpolate(f, [fr(49.9), fr(55.3)], [1, 1.04], clamp);
  const barra = interpolate(f, [q(53.1) + 2, q(53.1) + 16], [0, 760], { ...clamp, easing: OUT });
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        <div style={{ ...abs, left: 150, top: 220, fontFamily: "PlexMono", fontSize: 40, letterSpacing: 12, color: OSSO, whiteSpace: "nowrap" }}>
          <span style={{ opacity: ve(50.3) }}>A VEZ </span>
          <span style={{ opacity: ve(51.4) }}>DA MINHA </span>
          <span style={{ opacity: ve(52.2) }}>COBRA</span>
        </div>
        <div style={{ ...abs, left: 136, top: 300, fontFamily: "BigShoulders", fontSize: 400, lineHeight: 1, color: OSSO, opacity: ve(53.1) }}>BOIÚNA</div>
        <div style={{ ...abs, left: 150, top: 720, height: 12, width: barra, background: MUSGO }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

// ---------- concept parado com deriva (61,2–67,9) ----------
function ConceptLado() {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <Img src={staticFile("d/s_side.png")} style={{ ...abs, left: 0, top: 0, width: 1920, height: 1080,
        transform: `scale(${interpolate(f, [0, fr(6.7)], [1.02, 1.09], clamp)}) translateX(${interpolate(f, [0, fr(6.7)], [0, -30], clamp)}px)` }} />
    </AbsoluteFill>
  );
}

// ---------- inspirações (67,9–73,6) ----------
function Inspira() {
  const f = useCurrentFrame() + fr(67.9);
  const ve = (t: number) => (f >= q(t) ? 1 : 0);
  const push = interpolate(f, [fr(67.9), fr(73.6)], [1, 1.035], clamp);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        <Img src={staticFile("d/s_front.png")} style={{ ...abs, left: 1160, top: 110, height: 860, width: 639,
          filter: "grayscale(1) contrast(1.35) brightness(0.8)", opacity: 0.9 }} />
        <div style={{ ...abs, left: 1160, top: 110, width: 639, height: 860, background: MUSGO, mixBlendMode: "multiply", opacity: 0.55 }} />
        <div style={{ ...abs, left: 150, top: 250, fontFamily: "PlexMono", fontSize: 38, letterSpacing: 12, color: OSSO, opacity: 0.8 }}>INSPIRAÇÕES</div>
        <div style={{ ...abs, left: 140, top: 300, fontFamily: "BigShoulders", fontSize: 200, lineHeight: 1.02, color: OSSO, whiteSpace: "nowrap" }}>
          <div style={{ opacity: ve(68.2) }}>SILENT HILL</div>
          <div style={{ opacity: ve(70.1) }}>RESIDENT EVIL</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

// ---------- o lápis (105,4–108,9): paga o gancho ----------
function Lapis() {
  const f = useCurrentFrame() + fr(105.4);
  const t = q(106.3); // "lápis"
  const k = interpolate(f, [t - 6, t], [0, 1], { ...clamp, easing: OUT });
  const push = interpolate(f, [fr(105.4), fr(108.9)], [1, 1.07], clamp);
  const regua = interpolate(f, [t, t + 24], [0, 1], { ...clamp, easing: OUT });
  // a cobra reta na visão de cima, em coordenadas do recorte
  const A = { x: 1736, y: -36 }, B = { x: 496, y: 1084 };
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "60% 45%" }}>
        <Img src={staticFile("d/s_lapis.png")} style={{ ...abs, left: 0, top: 0, width: 1920, height: 1080,
          filter: `grayscale(${k}) brightness(${1 - 0.55 * k}) contrast(${1 + 0.2 * k})` }} />
        <svg width={1920} height={1080} style={{ ...abs, left: 0, top: 0 }}>
          <line x1={A.x} y1={A.y} x2={A.x + (B.x - A.x) * regua} y2={A.y + (B.y - A.y) * regua} stroke={MUSGO} strokeWidth={8}
            strokeDasharray="28 14" opacity={regua > 0 ? 1 : 0} />
        </svg>
      </AbsoluteFill>
      <div style={{ ...abs, left: 130, top: 290, fontFamily: "PlexMono", fontSize: 40, letterSpacing: 12, color: OSSO, opacity: f >= q(105.5) ? 0.85 : 0 }}>
        ANDANDO QUE NEM UM
      </div>
      <div style={{ ...abs, left: 116, top: 372, fontFamily: "BigShoulders", fontSize: 380, lineHeight: 1, color: OSSO, opacity: f >= t ? 1 : 0 }}>LÁPIS</div>
      <div style={{ ...abs, left: 130, top: 770, fontFamily: "PlexMono", fontSize: 40, letterSpacing: 12, color: MUSGO, opacity: f >= q(107.1) ? 1 : 0 }}>
        MUITO RETO
      </div>
    </AbsoluteFill>
  );
}

// ---------- M3 (108,9–120,0): o corpo segue o rastro da cabeça, em S ----------
const M3 = { ini: 108.9, segue: 111.4, rastro: 112.5, cabeca: 114.2, ondula: 117.0, fim: 120.0 };
const N = 48, CORPO = 760, X0 = 640, VEL = 105, AMP = 46; // AMP px = 90 cm no rabo
const trilha = (x: number) => 600 + 105 * Math.sin((x - X0) / 165); // por onde a cabeça passou

function Esquema() {
  const f = useCurrentFrame() + fr(M3.ini);
  const s = f / FPS;
  const hx = X0 + (s - M3.ini) * VEL; // cabeça andando para a direita
  const k = interpolate(f, [q(M3.segue), q(M3.segue) + 36], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const w = interpolate(f, [q(M3.ondula), q(M3.ondula) + 40], [0, 1], clamp);
  const hy = trilha(hx) * k + 600 * (1 - k);
  const pts = Array.from({ length: N }, (_, i) => {
    const d = (i / (N - 1)) * CORPO; // distância atrás da cabeça
    const x = hx - d;
    const yReto = 600 + (hy - 600);
    const ySegue = trilha(x) + w * (d / CORPO) * AMP * Math.sin(d / 120 - s * 5.2);
    return { x, y: yReto * (1 - k) + ySegue * k, r: 30 - (i / (N - 1)) * 20 };
  });
  const cauda = pts[N - 1];
  const ve = (t: number) => (f >= q(t) ? 1 : 0);
  const rastroOp = interpolate(f, [q(M3.rastro), q(M3.rastro) + 20], [0, 0.55], clamp);
  const rastroPts = Array.from({ length: 80 }, (_, i) => {
    const x = hx - CORPO - 200 + (i / 79) * (CORPO + 200);
    return `${x.toFixed(1)},${trilha(x).toFixed(1)}`;
  }).join(" ");
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <svg width={1920} height={1080} style={{ ...abs, left: 0, top: 0 }}>
        {Array.from({ length: 21 }, (_, i) => (
          <line key={i} x1={i * 96} y1={300} x2={i * 96} y2={900} stroke={OSSO} strokeWidth={1} opacity={0.06} />
        ))}
        <polyline points={rastroPts} fill="none" stroke={OSSO} strokeWidth={3} strokeDasharray="6 12" opacity={rastroOp} />
        <polyline points={pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")} fill="none" stroke={k < 0.5 ? ERRADO : MUSGO}
          strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" opacity={0.95} />
        {pts.map((p, i) => i % 4 === 0 && <circle key={i} cx={p.x} cy={p.y} r={p.r * 0.28} fill={FUNDO} opacity={0.6} />)}
        <circle cx={pts[0].x} cy={pts[0].y} r={30} fill={OSSO} />
        {/* 90 cm no rabo */}
        {w > 0 && (
          <g opacity={w}>
            <line x1={cauda.x - 60} y1={trilha(cauda.x) - AMP} x2={cauda.x - 60} y2={trilha(cauda.x) + AMP} stroke={OSSO} strokeWidth={4} />
            <line x1={cauda.x - 74} y1={trilha(cauda.x) - AMP} x2={cauda.x - 46} y2={trilha(cauda.x) - AMP} stroke={OSSO} strokeWidth={4} />
            <line x1={cauda.x - 74} y1={trilha(cauda.x) + AMP} x2={cauda.x - 46} y2={trilha(cauda.x) + AMP} stroke={OSSO} strokeWidth={4} />
          </g>
        )}
      </svg>
      {w > 0 && (
        <div style={{ ...abs, left: Math.max(110, cauda.x - 300), top: trilha(cauda.x) + AMP + 30, fontFamily: "PlexMono", fontSize: 34,
          letterSpacing: 4, color: OSSO, opacity: w, whiteSpace: "nowrap" }}>ATÉ 90 CM NO RABO</div>
      )}
      <div style={{ ...abs, left: pts[0].x - 80, top: pts[0].y - 110, fontFamily: "PlexMono", fontSize: 34, letterSpacing: 6, color: OSSO,
        opacity: ve(M3.cabeca) }}>CABEÇA</div>
      <div style={{ ...abs, left: 110, top: 96, fontFamily: "PlexMono", fontSize: 34, letterSpacing: 8, color: OSSO, opacity: 0.8 }}>
        {k < 0.5 ? "ANTES · UM LÁPIS" : "VISTA DE CIMA"}
      </div>
      <div style={{ ...abs, left: 110, top: 146, fontFamily: "Montserrat", fontSize: 62, color: OSSO, whiteSpace: "nowrap" }}>
        <span style={{ opacity: ve(M3.segue) }}>O CORPO SEGUE </span>
        <span style={{ opacity: ve(M3.rastro) }}>O RASTRO </span>
        <span style={{ opacity: ve(M3.cabeca) }}>DA CABEÇA</span>
      </div>
      <div style={{ ...abs, right: 110, top: 96, fontFamily: "BigShoulders", fontSize: 220, lineHeight: 1, color: MUSGO, opacity: ve(119.5) }}>S</div>
    </AbsoluteFill>
  );
}

function BlocoD() {
  return (
    <AbsoluteFill style={{ background: FUNDO }}>
      <style>{css}</style>
      {CORTES.map(([n, take, src, modo, a, b]) => {
        const len = (b >= DUR / FPS ? DUR : fr(b)) - fr(a);
        return (
          <Sequence key={n} from={fr(a)} durationInFrames={len} name={n}>
            <Clipe take={take} src={src} modo={modo} len={len} />
          </Sequence>
        );
      })}
      <Sequence from={fr(38.0)} durationInFrames={fr(49.9) - fr(38.0)} name="m1-violao"><Violao /></Sequence>
      <Sequence from={fr(49.9)} durationInFrames={fr(55.3) - fr(49.9)} name="m2-boiuna"><Poster /></Sequence>
      <Sequence from={fr(61.2)} durationInFrames={fr(67.9) - fr(61.2)} name="concept"><ConceptLado /></Sequence>
      <Sequence from={fr(67.9)} durationInFrames={fr(73.6) - fr(67.9)} name="inspira"><Inspira /></Sequence>
      <Sequence from={fr(105.4)} durationInFrames={fr(108.9) - fr(105.4)} name="lapis"><Lapis /></Sequence>
      <Sequence from={fr(108.9)} durationInFrames={fr(120.0) - fr(108.9)} name="m3-esquema"><Esquema /></Sequence>
      <Rotulos />
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => <Composition id="bloco-d" component={BlocoD} width={1920} height={1080} fps={FPS} durationInFrames={DUR} />);
