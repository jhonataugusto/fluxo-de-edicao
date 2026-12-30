// Bloco b do devlog Umbriver #1: "não é só um prompt" (G-3, G-4, IL-6, IL-21, IL-7 em 3 trechos, G-6, G-5).
// Perfil jonato v2 ("pôster em luto"). Tempos das palavras relativos ao início de cada trecho (trechos_ilustracoes.txt).
// Material real do repositório em media/b/repo.json, extraído do Umbriver (caminhos mostrados a partir de Umbriver\).
import { AbsoluteFill, Composition, Easing, Img, interpolate, registerRoot, staticFile, useCurrentFrame } from "raea";
import repo from "./media/b/repo.json";

const FPS = 60;
const FUNDO = "#0B0A0C", OSSO = "#E9E4DA", ACENTO = "#C8642E", PAINEL = "#141215";
const MONO = "PlexMono", MONOB = "PlexMonoB", MONT = "Montserrat", BIG = "BigShoulders";
const css = `
@font-face { font-family: "BigShoulders"; src: url("${staticFile("fonts/BigShouldersDisplay-Black.ttf")}"); }
@font-face { font-family: "Montserrat"; src: url("${staticFile("fonts/Montserrat-ExtraBold.ttf")}"); }
@font-face { font-family: "PlexMono"; src: url("${staticFile("fonts/IBMPlexMono-Regular.ttf")}"); }
@font-face { font-family: "PlexMonoB"; src: url("${staticFile("fonts/IBMPlexMono-Bold.ttf")}"); }`;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OUT = Easing.out(Easing.cubic);
const SINE = Easing.inOut(Easing.sin);
const LIN = (x: number) => x;
const q = (s: number) => Math.round(s * FPS) - 2; // o texto entra ~2 quadros antes da palavra
const ve = (f: number, s: number) => (f >= q(s) ? 1 : 0);
const lerp = (f: number, a: number, b: number, v0: number, v1: number, e: (x: number) => number = OUT) =>
  interpolate(f, [a, b], [v0, v1], { ...clamp, easing: e });
const osso = (a: number) => `rgba(233,228,218,${a})`;
const C01 = (x: number) => Math.max(0, Math.min(1, x));
const abs = { position: "absolute" } as const;

const L = repo as { grillWG: string[]; grillPM: string[]; prdPM: string[]; planPM: string[]; claude: string[];
  rules: string[]; features: string[]; log: [string, string][] };

function Grao() {
  const f = useCurrentFrame();
  return <Img src={staticFile(`grao_${f % 3}.png`)} style={{ ...abs, left: 0, top: 0, width: 1920, height: 1080 }} />;
}

// quebra uma linha em linhas visuais de até n caracteres (fonte mono), guardando onde cada uma começa
function wrap(t: string, n: number): { s: number; t: string }[] {
  const rows: { s: number; t: string }[] = [];
  let s = 0, e = 0;
  const re = /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(t))) {
    const ws = m.index, we = ws + m[0].length;
    if (we - s > n && e > s) { rows.push({ s, t: t.slice(s, e) }); s = ws; }
    e = we;
  }
  rows.push({ s, t: t.slice(s, e) });
  return rows;
}

// texto digitado no ritmo da fala: cada palavra começa ~2 quadros antes de ser dita
function digita(f: number, ws: [string, number][], rate = 2) {
  let out = "";
  ws.forEach(([w, t], i) => {
    if (f < q(t)) return;
    const prox = ws[i + 1];
    const k = prox && f >= q(prox[1]) ? w.length : Math.floor((f - q(t)) / rate) + 1;
    out += w.slice(0, k);
  });
  return out;
}

function Cursor({ f, cor = OSSO, h = 1 }: { f: number; cor?: string; h?: number }) {
  return <span style={{ display: "inline-block", width: 4, height: `${h}em`, marginLeft: 4, verticalAlign: "-0.15em",
    background: cor, opacity: Math.floor(f / 30) % 2 ? 0.15 : 1 }} />;
}

// =====================================================================================================
// G-3 · 840 quadros · a página real de docs\features\world-generation\grill.md, linha 38 no acento
// =====================================================================================================
const G3D = (() => {
  const W = 1240, FS = 20, LH = 31, PADX = 88;
  const CH = Math.floor((W - PADX - 44) / (FS * 0.6));
  const alvo = L.grillWG[37];
  const hs = alvo.indexOf("a geração de 1 km levou"), he = alvo.indexOf("30 s.", hs) + 5;
  type Row = { y: number; k: "h1" | "h2" | "t"; t: string; n?: number; li: number; s: number };
  const rows: Row[] = [];
  let y = 36;
  L.grillWG.forEach((ln, i) => {
    if (!ln.trim()) { y += 14; return; }
    if (ln.startsWith("# ")) { rows.push({ y, k: "h1", t: ln.slice(2), n: i + 1, li: i, s: 0 }); y += 84; return; }
    if (ln.startsWith("## ")) { rows.push({ y, k: "h2", t: ln.slice(3), n: i + 1, li: i, s: 0 }); y += 62; return; }
    wrap(ln, CH).forEach((r, j) => { rows.push({ y, k: "t", t: r.t, n: j ? undefined : i + 1, li: i, s: r.s }); y += LH; });
  });
  const r38 = rows.filter((r) => r.li === 37);
  return { rows, W, FS, LH, PADX, hs, he, yc: r38[0].y + (r38.length * LH) / 2, alto: y + 300 };
})();

function G3() {
  const f = useCurrentFrame();
  const { rows, W, FS, LH, PADX, hs, he, yc, alto } = G3D;
  const FOCO = 500, TOPO = 190; // a linha 38 para no y 500 da tela
  const scroll = interpolate(f, [0, q(11.0)], [0, yc - (FOCO - TOPO)], { ...clamp, easing: SINE }) + lerp(f, q(11.0), 840, 0, 26, LIN);
  const ry = lerp(f, 0, 840, -17, -10, LIN), rx = lerp(f, 0, 840, 10, 6, LIN), tx = lerp(f, 0, 840, 40, -60, LIN);
  const tA = q(12.74); // "especificações"
  const acc = f >= tA;
  const hl = hs + (he - hs) * lerp(f, tA, tA + 26, 0, 1, LIN);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden", perspective: "1700px" }}>
      <style>{css}</style>
      <div style={{ ...abs, left: (1920 - W) / 2 + 30, top: TOPO, width: W, height: alto, background: PAINEL,
        border: `1px solid ${osso(0.12)}`, transformOrigin: `50% ${FOCO - TOPO}px`,
        transform: `translateX(${tx}px) rotateY(${ry}deg) rotateX(${rx}deg) translateY(${-scroll}px)` }}>
        {rows.map((r, i) => {
          const sy = TOPO + r.y - scroll;
          if (sy < -300 || sy > 1400) return null;
          const foco = 1 - 0.5 * C01(Math.abs(sy - FOCO) / 560);
          const e38 = r.li === 37;
          const op = foco * (acc && !e38 ? lerp(f, tA, tA + 20, 1, 0.55) : 1);
          const num = r.n !== undefined ? (
            <div style={{ ...abs, left: 0, width: 58, textAlign: "right", top: r.y + (r.k === "t" ? 0 : r.k === "h1" ? 18 : 10),
              fontFamily: MONO, fontSize: 16, lineHeight: `${LH}px`, color: e38 && acc ? ACENTO : osso(0.3), opacity: foco }}>{r.n}</div>
          ) : null;
          if (r.k !== "t") return (
            <div key={i}>{num}
              <div style={{ ...abs, left: PADX, top: r.y, fontFamily: MONT, fontSize: r.k === "h1" ? 48 : 34, lineHeight: 1.4,
                color: OSSO, opacity: op, whiteSpace: "nowrap" }}>{r.t}</div>
            </div>
          );
          const a = Math.max(hs, r.s), b = Math.min(hl, r.s + r.t.length);
          const corte = e38 && acc && b > a;
          return (
            <div key={i}>{num}
              {e38 && acc ? <div style={{ ...abs, left: 66, top: r.y + 4, width: 5, height: LH - 8, background: ACENTO }} /> : null}
              <div style={{ ...abs, left: PADX, top: r.y, fontFamily: MONO, fontSize: FS, lineHeight: `${LH}px`, whiteSpace: "pre",
                color: osso(e38 ? 1 : 0.86), opacity: op }}>
                {corte ? (
                  <>
                    {r.t.slice(0, a - r.s)}
                    <span style={{ color: ACENTO, fontFamily: MONOB }}>{r.t.slice(a - r.s, b - r.s)}</span>
                    {r.t.slice(b - r.s)}
                  </>
                ) : r.t}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ ...abs, left: 0, top: 0, width: 1920, height: 290, background: `linear-gradient(to bottom, ${FUNDO} 0%, ${FUNDO} 38%, rgba(11,10,12,0) 100%)` }} />
      <div style={{ ...abs, left: 0, top: 690, width: 1920, height: 390, background: `linear-gradient(to bottom, rgba(11,10,12,0) 0%, ${FUNDO} 60%, ${FUNDO} 100%)` }} />
      <div style={{ ...abs, left: 140, top: 124, fontFamily: MONO, fontSize: 22, letterSpacing: 1, color: osso(0.7) }}>
        Umbriver\docs\features\world-generation\grill.md
      </div>
      <Grao />
    </AbsoluteFill>
  );
}

// =====================================================================================================
// G-4 · 600 quadros · git log --oneline real rolando, contador 413 COMMITS
// =====================================================================================================
function G4() {
  const f = useCurrentFrame();
  const T = q(7.64); // "reconstruir": o log chega ao fim
  const u = C01(f / T);
  const n = 413 * (0.12 * u + 0.88 * Math.pow(u, 2.4));
  const ROWS = 22, LH = 28, RY = 252;
  const off = Math.max(0, n - ROWS);
  const fim = f >= T;
  const punch = lerp(f, T, T + 12, 1.06, 1);
  const vis: number[] = [];
  for (let i = Math.max(0, Math.floor(off) - 1); i < Math.floor(n); i++) vis.push(i);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden", perspective: "1800px" }}>
      <style>{css}</style>
      <div style={{ ...abs, left: 130, top: 150, width: 1080, height: 760, background: PAINEL, border: `1px solid ${osso(0.12)}`,
        transformOrigin: "0% 50%", transform: `rotateY(${lerp(f, 0, 600, 10, 5, LIN)}deg) scale(${lerp(f, 0, 600, 1, 1.03, LIN)})` }}>
        <div style={{ ...abs, left: 36, top: 34, fontFamily: MONO, fontSize: 20, color: osso(0.9), whiteSpace: "pre" }}>
          <span style={{ color: osso(0.45) }}>Umbriver&gt; </span>git log --oneline --reverse
        </div>
        <div style={{ ...abs, left: 36, top: RY - 150, width: 1008, height: ROWS * LH, overflow: "hidden" }}>
          {vis.map((i) => {
            const [h, msg] = L.log[i];
            const m = msg.length > 76 ? msg.slice(0, 75) + "…" : msg;
            const c = m.indexOf(":");
            return (
              <div key={i} style={{ ...abs, left: 0, top: (i - off) * LH, fontFamily: MONO, fontSize: 19, lineHeight: `${LH}px`, whiteSpace: "pre" }}>
                <span style={{ color: osso(0.3) }}>{h} </span>
                <span style={{ color: osso(0.95) }}>{c > 0 ? m.slice(0, c + 1) : ""}</span>
                <span style={{ color: osso(0.68) }}>{c > 0 ? m.slice(c + 1) : m}</span>
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ ...abs, left: 1290, width: 500, top: 330, textAlign: "right" }}>
        <div style={{ fontFamily: MONO, fontSize: 30, letterSpacing: 8, color: OSSO }}>COMMITS</div>
        <div style={{ fontFamily: BIG, fontSize: 250, lineHeight: 1, color: fim ? ACENTO : OSSO, transform: `scale(${punch})`, transformOrigin: "100% 50%" }}>
          {fim ? 413 : Math.floor(n)}
        </div>
        <div style={{ fontFamily: MONO, fontSize: 24, letterSpacing: 4, color: osso(0.7), opacity: fim ? 1 : 0 }}>11/11 → 22/11 · 12 DIAS</div>
      </div>
      <Grao />
    </AbsoluteFill>
  );
}

// =====================================================================================================
// Documentos reais em cartão (IL-6)
// =====================================================================================================
const DW = 700, DH = 880;

function Cartao({ titulo, children }: { titulo: string; children: any }) {
  return (
    <div style={{ ...abs, left: 0, top: 0, width: DW, height: DH, background: "#1A171B", border: `1px solid ${osso(0.22)}`, overflow: "hidden" }}>
      <div style={{ ...abs, left: 0, top: 0, width: DW, height: 46, background: "#1B181C", borderBottom: `1px solid ${osso(0.12)}` }} />
      <div style={{ ...abs, left: 22, top: 12, fontFamily: MONO, fontSize: 16, color: osso(0.75), whiteSpace: "pre" }}>{titulo}</div>
      <div style={{ ...abs, left: 30, top: 70, width: DW - 60, height: DH - 90, overflow: "hidden" }}>{children}</div>
    </div>
  );
}

// markdown simples: títulos em Montserrat, o resto em mono quebrado à mão
function Md({ linhas, fs = 15 }: { linhas: string[]; fs?: number }) {
  const ch = Math.floor((DW - 60) / (fs * 0.6));
  const lh = Math.round(fs * 1.5);
  const out: any[] = [];
  let y = 0;
  linhas.forEach((ln, i) => {
    if (y > DH) return;
    if (!ln.trim()) { y += lh * 0.5; return; }
    const h = ln.match(/^(#+) (.*)/);
    if (h) {
      const s = h[1].length === 1 ? 30 : 22;
      out.push(<div key={i} style={{ ...abs, left: 0, top: y, fontFamily: MONT, fontSize: s, color: OSSO, whiteSpace: "nowrap" }}>{h[2]}</div>);
      y += s * 1.7;
      return;
    }
    wrap(ln, ch).forEach((r, j) => {
      out.push(<div key={`${i}-${j}`} style={{ ...abs, left: 0, top: y, fontFamily: MONO, fontSize: fs, lineHeight: `${lh}px`, whiteSpace: "pre", color: osso(0.72) }}>{r.t}</div>);
      y += lh;
    });
  });
  return <>{out}</>;
}

function DocRules() {
  const linhas = L.claude.filter((l) => /^\| [\w-]+\.md \|/.test(l)).map((l) => l.split("|").map((x) => x.trim()));
  let y = 0;
  return (
    <>
      <div style={{ fontFamily: MONT, fontSize: 30, color: OSSO }}>Regras</div>
      {linhas.map(([, nome, quando], i) => {
        const w = wrap(quando, 60);
        const el = (
          <div key={i} style={{ ...abs, left: 0, top: 70 + y }}>
            <div style={{ fontFamily: MONOB, fontSize: 19, color: OSSO }}>{nome}</div>
            {w.map((r, j) => <div key={j} style={{ fontFamily: MONO, fontSize: 15, lineHeight: "22px", color: osso(0.62), whiteSpace: "pre" }}>{r.t}</div>)}
          </div>
        );
        y += 34 + w.length * 22 + 18;
        return el;
      })}
    </>
  );
}

function DocArvore() {
  const fs = L.features;
  return (
    <>
      <div style={{ fontFamily: MONT, fontSize: 30, color: OSSO }}>features\</div>
      <div style={{ fontFamily: MONO, fontSize: 16, color: osso(0.55), marginTop: 6 }}>{fs.length} pastas · grill.md · prd.md · plan.md</div>
      {fs.map((n, i) => (
        <div key={n} style={{ ...abs, left: i < 16 ? 0 : 330, top: 96 + (i % 16) * 44, fontFamily: MONO, fontSize: 17, color: osso(0.8), whiteSpace: "pre" }}>
          <span style={{ color: osso(0.3) }}>├─ </span>{n}\
        </div>
      ))}
    </>
  );
}

const DOCS = [
  { titulo: "Umbriver\\CLAUDE.md", el: () => <Md linhas={L.claude} />, x: -560, y: -40, z: -900, ry: 22, rx: 4 },
  { titulo: "Umbriver\\.claude\\rules\\", el: () => <DocRules />, x: 640, y: 70, z: -1350, ry: -24, rx: -3 },
  { titulo: "Umbriver\\docs\\features\\", el: () => <DocArvore />, x: -230, y: 110, z: -2150, ry: 12, rx: 6 },
  { titulo: "Umbriver\\docs\\features\\player-movement\\grill.md", el: () => <Md linhas={L.grillPM} />, x: 420, y: -130, z: -2800, ry: -16, rx: 3 },
  { titulo: "Umbriver\\docs\\features\\player-movement\\prd.md", el: () => <Md linhas={L.prdPM} />, x: -720, y: 60, z: -3400, ry: 26, rx: -4 },
  { titulo: "Umbriver\\docs\\features\\player-movement\\plan.md", el: () => <Md linhas={L.planPM} />, x: 480, y: 40, z: -4000, ry: -20, rx: 5 },
];

// =====================================================================================================
// IL-6 · 660 quadros · documentos em profundidade, câmera atravessando; no "não foi bagunçado não" viram grade
// =====================================================================================================
function IL6() {
  const f = useCurrentFrame();
  const tG = q(9.8); // "não"
  const cam = lerp(f, 0, tG + 30, 0, 1950, LIN);
  const S = 0.4;
  const poses = DOCS.map((d, i) => {
    const k = lerp(f, tG + i * 2, tG + i * 2 + 34, 0, 1);
    const gx = ((i % 3) - 1) * 320, gy = (Math.floor(i / 3) - 0.5) * 380;
    const z = Math.min(1050, d.z + cam);
    return { i, k, x: d.x + (gx - d.x) * k, y: d.y + (gy - d.y) * k, z: z * (1 - k), ry: d.ry * (1 - k), rx: d.rx * (1 - k), s: 1 + (S - 1) * k };
  }).sort((a, b) => a.z - b.z);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden", perspective: "1500px" }}>
      <style>{css}</style>
      {poses.map((p) => {
        const d = DOCS[p.i];
        const blur = C01((-p.z - 900) / 1200) * 3.5 + C01((p.z - 450) / 400) * 3;
        const op = 1 - C01((-p.z - 2000) / 2400) * 0.6;
        return (
          <div key={p.i} style={{ ...abs, left: 960 - DW / 2, top: 540 - DH / 2, width: DW, height: DH, opacity: op,
            filter: `blur(${blur.toFixed(2)}px)`,
            transform: `translate3d(${p.x}px, ${p.y}px, ${p.z}px) rotateY(${p.ry}deg) rotateX(${p.rx}deg) scale(${p.s})` }}>
            <Cartao titulo={d.titulo}>{d.el()}</Cartao>
          </div>
        );
      })}
      <Grao />
    </AbsoluteFill>
  );
}

// =====================================================================================================
// IL-21 · 1380 quadros · caixa de prompt genérica, o "jogo" gerado (R1, 1-1.mp4 0:22) racha em xerox
// =====================================================================================================
const PROMPT: [string, number][] = [["crie ", 7.66], ["esse ", 7.96], ["jogo ", 8.14], ["pra ", 8.38], ["mim ", 8.54], ["em ", 8.8],
  ["2 ", 9.26], ["dias. ", 9.94], ["não ", 10.54], ["cometa ", 10.84], ["erros.", 11.52]];
const R1W = 1206, R1H = 576;
const CACOS = [0.033, 1.415, 1.886, 3.928, 4.874, 5.489, 5.637]; // ângulos das rachaduras (xerox.py, semente 7)

function IL21() {
  const f = useCurrentFrame();
  const tP = q(3.52), tSai = q(13.84), tX = q(17.54), tC = q(20.06), tEnv = q(13.62);
  // muita gente: várias caixas iguais
  const fantasmas = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
    const c = i % 3, r = Math.floor(i / 3);
    const t0 = q(1.06) + [4, 0, 7, 2, 10, 5, 12, 8, 14][i] * 3;
    return { i, x: 150 + c * 560, y: 250 + r * 190, op: lerp(f, t0, t0 + 10, 0, 1) * lerp(f, tP, tP + 14, 1, 0) * (i === 4 ? 1 : 0.7) };
  });
  const caixa = lerp(f, tP, tP + 14, 0, 1);
  const sobe = lerp(f, tSai, tSai + 22, 0, 1);
  const someCaixa = lerp(f, tC - 10, tC, 1, 0);
  const txt = digita(f, PROMPT);
  const enviado = f >= tEnv;
  const desc = [12.86, 13.1, 13.34].map((t) => lerp(f, q(t), q(t) + 8, 0, 1));
  const jogo = lerp(f, tSai, tSai + 10, 0, 1);
  const push = lerp(f, tSai, 1380, 1, 1.035, LIN);
  // racha
  const rachou = f >= tX;
  const v = Math.floor(f / 24) % 3; // xerox fervendo 2,5 vezes por segundo
  const sep = rachou ? (f < tX + 2 ? 7 : lerp(f, tX + 2, 1380, 7, 30, Easing.out(Easing.quad))) : 0;
  const tremor = f >= tX && f < tX + 4 ? (f % 2 ? 8 : -8) : 0;
  const risco = lerp(f, tX, tX + 7, 0, 1);
  const GW = 1147, GH = Math.round((GW * R1H) / R1W);
  const gs = GW / R1W;
  const ix = R1W * 0.42, iy = R1H * 0.46;
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        {fantasmas.map((g) => (
          <div key={g.i} style={{ ...abs, left: g.x, top: g.y, width: 500, height: 120, borderRadius: 26, background: PAINEL,
            border: `2px solid ${osso(0.32)}`, opacity: g.op }}>
            <div style={{ ...abs, left: 30, top: 34, width: [260, 200, 300, 230, 280, 190, 250, 310, 220][g.i], height: 12, borderRadius: 6, background: osso(0.16) }} />
            <div style={{ ...abs, left: 30, top: 62, width: 140, height: 12, borderRadius: 6, background: osso(0.1) }} />
            <div style={{ ...abs, right: 22, top: 32, width: 54, height: 54, borderRadius: 27, border: `2px solid ${osso(0.25)}` }} />
          </div>
        ))}
        {/* a caixa de prompt (genérica, sem marca) */}
        <div style={{ ...abs, left: 360, top: interpolate(sobe, [0, 1], [390, 122]), width: 1200, height: 300, borderRadius: 34,
          background: PAINEL, border: `2px solid ${osso(0.3)}`, opacity: caixa * someCaixa,
          transform: `scale(${interpolate(sobe, [0, 1], [1, 0.6])})`, transformOrigin: "50% 0%" }}>
          <div style={{ ...abs, left: 44, top: 30, fontFamily: MONO, fontSize: 22, letterSpacing: 4, color: osso(0.7), whiteSpace: "pre" }}>
            <span style={{ opacity: ve(f, 5.62) }}>CLAUDE</span>
            <span style={{ opacity: ve(f, 6.46) }}>{"  /  CODEX"}</span>
          </div>
          <div style={{ ...abs, left: 44, top: 82, width: 1000, fontFamily: MONT, fontSize: 46, lineHeight: 1.25, color: enviado && f >= tSai ? osso(0.85) : OSSO }}>
            {txt}{f >= q(4.3) && !enviado ? <Cursor f={f} /> : null}
          </div>
          {[600, 520, 380].map((w, i) => (
            <div key={i} style={{ ...abs, left: 44, top: 214 + i * 20, width: w, height: 10, borderRadius: 5, background: osso(0.2), opacity: desc[i] }} />
          ))}
          <div style={{ ...abs, right: 34, bottom: 30, width: 64, height: 64, borderRadius: 32,
            background: f >= tEnv && f < tEnv + 10 ? ACENTO : osso(0.12), border: `2px solid ${osso(0.4)}` }}>
            <div style={{ ...abs, left: 0, top: 8, width: 64, textAlign: "center", fontFamily: MONOB, fontSize: 34, color: OSSO }}>↑</div>
          </div>
        </div>
        {/* "CONTINUIDADE?" ocupa o lugar da caixa */}
        <div style={{ ...abs, left: 0, width: 1920, top: 128, textAlign: "center", fontFamily: BIG, fontSize: 150, lineHeight: 1, color: OSSO, opacity: ve(f, 20.06) }}>
          CONTINUIDADE?
        </div>
        {/* o "jogo" gerado */}
        <div style={{ ...abs, left: (1920 - GW) / 2, top: 336, width: GW, height: GH, opacity: jogo, transform: `translateX(${tremor}px)` }}>
          {!rachou ? (
            <Img src={staticFile("b/r1.png")} style={{ ...abs, left: 0, top: 0, width: GW, height: GH }} />
          ) : (
            <>
              {CACOS.map((a0, k) => {
                const a1 = k === CACOS.length - 1 ? CACOS[0] + Math.PI * 2 : CACOS[k + 1];
                const m = (a0 + a1) / 2;
                const d = sep * (0.7 + 0.3 * ((k * 37) % 5) / 4);
                return (
                  <Img key={k} src={staticFile(`b/r1c${k}_${v}.png`)} style={{ ...abs, left: 0, top: 0, width: GW, height: GH,
                    transformOrigin: `${ix * gs}px ${iy * gs}px`,
                    transform: `translate(${Math.cos(m) * d}px, ${Math.sin(m) * d}px) rotate(${(k % 2 ? 1 : -1) * sep * 0.05}deg)` }} />
                );
              })}
              <div style={{ ...abs, left: 0, top: 0, width: GW, height: GH, overflow: "hidden" }}>{CACOS.map((a, k) => (
                <div key={`r${k}`} style={{ ...abs, left: ix * gs, top: iy * gs - 1.5, width: 1500 * risco, height: 3, background: ACENTO,
                  transformOrigin: "0% 50%", transform: `rotate(${a}rad)`, opacity: lerp(f, tX + 10, tX + 50, 1, 0.45) }} />
              ))}</div>
            </>
          )}
          <div style={{ ...abs, left: -2, top: -2, width: GW, height: GH, border: `2px solid ${osso(rachou ? 0 : 0.35)}` }} />
        </div>
      </AbsoluteFill>
      <Grao />
    </AbsoluteFill>
  );
}

// =====================================================================================================
// IL-7 · o diagrama da direção, em 3 trechos (cada um começa como o anterior terminou)
// =====================================================================================================
const SLOT = { x0: 115, w: 240, h: 176, gap: 50, y: 500 };
const NOMES7 = ["VOCÊ", "GRILL-ME", "PRD", "PLANO", "FATIAS", ""];
const SUBS7 = ["decide", "grill.md", "prd.md", "plan.md", "1 commit cada", ""];

function IL7({ parte }: { parte: 1 | 2 | 3 }) {
  const f = useCurrentFrame();
  const E = (p: number, s: number) => (p === parte ? q(s) : p < parte ? -1e6 : 1e6); // quadro do evento neste trecho
  const on = (p: number, s: number) => (f >= E(p, s) ? 1 : 0);
  const fade = (p: number, s: number, d = 6) => lerp(f, E(p, s), E(p, s) + d, 0, 1, LIN);
  const tVai = E(1, 6.5);
  const vai = lerp(f, tVai, tVai + 24, 0, 1);
  const enche = [E(1, 7.28), E(1, 11.88), E(2, 4.8), E(2, 7.12), E(2, 8.72), E(3, 0.35)];
  const cheio = enche.map((t) => f >= t);
  const ativo = cheio.lastIndexOf(true); // o passo atual leva o acento
  const passosAcento = f >= E(1, 5.76) && ativo < 0;
  const passo = Math.floor((f - E(3, 0.35)) / 7);
  const nW = passo < 0 ? 0 : Math.min(156, Math.pow(2, passo));
  const sx = (i: number) => SLOT.x0 + i * (SLOT.w + SLOT.gap);
  const CRIAR: [string, number][] = [["CRIAR", 1.3], ["UM", 1.5], ["JOGO", 1.62], ["COM", 1.86], ["IA", 2.18]];
  const NEC: [string, number][] = [["É", 4.68], ["NECESSÁRIO", 5.12], ["PASSOS.", 5.76]];
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      {/* título: centro → canto superior esquerdo */}
      <div style={{ ...abs, left: 140, top: interpolate(vai, [0, 1], [310, 128]),
        transform: `scale(${interpolate(vai, [0, 1], [1, 0.36])})`, transformOrigin: "0% 0%" }}>
        <div style={{ fontFamily: MONT, fontSize: 104, lineHeight: 1.1, color: OSSO, whiteSpace: "nowrap" }}>
          {CRIAR.map(([w, t]) => <span key={w} style={{ opacity: on(1, t) }}>{w} </span>)}
        </div>
        <div style={{ fontFamily: BIG, fontSize: 170, lineHeight: 1, color: OSSO, whiteSpace: "nowrap" }}>
          {NEC.map(([w, t]) => <span key={w} style={{ opacity: on(1, t), color: w === "PASSOS." && passosAcento ? ACENTO : OSSO }}>{w} </span>)}
        </div>
      </div>
      <div style={{ ...abs, left: 140, top: 280, fontFamily: MONO, fontSize: 24, letterSpacing: 4, color: osso(0.7), whiteSpace: "pre" }}>
        <span style={{ opacity: on(1, 8.26) }}>UMBRIVER</span>
        <span style={{ opacity: on(1, 10.12) }}>{"  ·  ROBLOX"}</span>
        <span style={{ opacity: on(1, 11.38) }}>{" + UNREAL"}</span>
      </div>
      {/* os seis passos */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const ap = lerp(f, tVai + 4 + i * 3, tVai + 10 + i * 3, 0, 1, LIN);
        const cor = i === ativo ? ACENTO : cheio[i] ? OSSO : osso(0.2);
        const lab = cheio[i] ? lerp(f, enche[i], enche[i] + 6, 0, 1, LIN) : 0;
        return (
          <div key={i} style={{ opacity: ap }}>
            <div style={{ ...abs, left: sx(i), top: SLOT.y - 34, fontFamily: MONO, fontSize: 20, color: osso(0.45) }}>{`0${i + 1}`}</div>
            <div style={{ ...abs, left: sx(i), top: SLOT.y, width: SLOT.w, height: SLOT.h, border: `${cheio[i] ? 3 : 2}px solid ${cor}`, boxSizing: "border-box" }}>
              <div style={{ ...abs, left: 0, top: 34, width: SLOT.w, textAlign: "center", fontFamily: BIG, fontSize: 64, lineHeight: 1, whiteSpace: "nowrap",
                color: i === ativo ? ACENTO : OSSO, opacity: lab }}>{NOMES7[i]}</div>
              <div style={{ ...abs, left: 0, top: 124, width: SLOT.w, textAlign: "center", fontFamily: MONO, fontSize: 20, color: osso(0.65), opacity: lab }}>{SUBS7[i]}</div>
            </div>
            {i < 5 ? (
              <div style={{ ...abs, left: sx(i) + SLOT.w, top: SLOT.y + SLOT.h / 2 - 22, width: SLOT.gap, textAlign: "center",
                fontFamily: MONO, fontSize: 34, color: cheio[i + 1] ? OSSO : osso(0.2) }}>→</div>
            ) : null}
          </div>
        );
      })}
      {/* trecho 2: a nova atualização entra por você */}
      <div style={{ ...abs, left: sx(0), top: SLOT.y - 84, fontFamily: MONO, fontSize: 22, letterSpacing: 2, color: OSSO, opacity: fade(2, 0.66) }}>+ NOVA ATUALIZAÇÃO</div>
      {/* trecho 2: grill + prd + plano = as 31 features documentadas */}
      <div style={{ opacity: fade(2, 7.88) }}>
        <div style={{ ...abs, left: sx(1), top: SLOT.y + SLOT.h + 26, width: sx(3) + SLOT.w - sx(1), height: 14,
          borderLeft: `2px solid ${osso(0.6)}`, borderRight: `2px solid ${osso(0.6)}`, borderBottom: `2px solid ${osso(0.6)}`, boxSizing: "border-box" }} />
        <div style={{ ...abs, left: sx(1), top: SLOT.y + SLOT.h + 56, width: sx(3) + SLOT.w - sx(1), textAlign: "center",
          fontFamily: MONO, fontSize: 24, letterSpacing: 4, color: OSSO }}>31 FEATURES DOCUMENTADAS</div>
      </div>
      {/* trecho 3: as fatias viram 156 workers */}
      {Array.from({ length: nW }, (_, k) => (
        <div key={k} style={{ ...abs, left: sx(5) + 7 + (k % 20) * 11.4, top: SLOT.y + 30 + Math.floor(k / 20) * 14.5, width: 8, height: 11, background: ACENTO }} />
      ))}
      <div style={{ ...abs, left: sx(5) - 30, width: SLOT.w + 60, top: SLOT.y + SLOT.h + 18, textAlign: "center", opacity: on(3, 1.19) }}>
        <div style={{ fontFamily: BIG, fontSize: 96, lineHeight: 1, color: ACENTO }}>156</div>
        <div style={{ fontFamily: MONO, fontSize: 24, letterSpacing: 6, color: OSSO }}>WORKERS</div>
      </div>
      <Grao />
    </AbsoluteFill>
  );
}
const IL7a = () => <IL7 parte={1} />, IL7b = () => <IL7 parte={2} />, IL7c = () => <IL7 parte={3} />;

// =====================================================================================================
// G-6 · 2460 quadros · grill-me recriado num chat genérico, com o conteúdo de docs\features\player-movement\grill.md
// =====================================================================================================
type Msg = { t: number; k: "eu" | "ia" | "status" | "fonte" | "rotulo" | "item"; txt: string; fim?: number; acento?: boolean };
const CHAT: Msg[] = [
  { t: 7.76, k: "eu", txt: "/grill-me sistema de movimentação do jogador" },
  { t: 10.0, k: "status", txt: "pesquisando sistemas de movimentação na UE 5.8", fim: 14.3 },
  { t: 10.3, k: "fonte", txt: "dev.epicgames.com · doc do Mover" },
  { t: 10.8, k: "fonte", txt: "forums.unrealengine.com · roadmap do Mover" },
  { t: 11.3, k: "fonte", txt: "forums.unrealengine.com · Chaos Mover" },
  { t: 11.8, k: "fonte", txt: "forums.unrealengine.com · Mover e GAS" },
  { t: 12.4, k: "fonte", txt: "forums.unrealengine.com · rollback preso no NPP" },
  { t: 12.9, k: "fonte", txt: "itemlevel.net · R.E.P.O.: visão, ruído e detecção" },
  { t: 13.4, k: "fonte", txt: "dungeonpath.com · Lethal Company: stealth" },
  { t: 15.58, k: "rotulo", txt: "PERGUNTA 1 · BASE TÉCNICA", acento: true },
  { t: 15.7, k: "ia", txt: "CMC (maduro, predição no cliente, integra com GAS) ou Mover (ainda Experimental na 5.8)?" },
  { t: 17.16, k: "eu", txt: "Mover." },
  { t: 18.32, k: "rotulo", txt: "RODADA 2 · CONFRONTO" },
  { t: 18.45, k: "ia", txt: "O Mover é Experimental na 5.8, não integra com GAS e tem relatos de dessincronia. O CMC fecha a feature em semanas." },
  { t: 20.74, k: "eu", txt: "Então CMC." },
  { t: 27.1, k: "status", txt: "pesquisando referências: Lethal Company, R.E.P.O., Content Warning, Phasmophobia", fim: 30.4 },
  { t: 28.26, k: "rotulo", txt: "PADRÕES NAS REFERÊNCIAS" },
  { t: 28.4, k: "item", txt: "· o sprint é curto e a estamina pune quem abusa" },
  { t: 28.9, k: "item", txt: "· agachar reduz a velocidade e o ruído" },
  { t: 29.38, k: "item", txt: "· passos e sprint são o principal estímulo que atrai inimigos" },
  { t: 30.02, k: "item", txt: "· correr raramente salva; esconder salva" },
  { t: 30.52, k: "item", txt: "· velocidades baixas dão peso ao terror" },
  { t: 31.94, k: "rotulo", txt: "QUESTIONÁRIO", acento: true },
  { t: 32.1, k: "item", txt: "2. Escopo da v1: o que entra?" },
  { t: 32.5, k: "item", txt: "3. Estamina: quem é a fonte da verdade?" },
  { t: 32.9, k: "item", txt: "4. Corpo da v1: só a capsule ou um mesh?" },
  { t: 33.42, k: "item", txt: "5. Sprint e agachar: segurar ou alternar?" },
  { t: 35.82, k: "eu", txt: "2. andar, olhar, sprint, agachar e pular" },
  { t: 36.6, k: "eu", txt: "3. o atributo do GAS; o movimento só lê" },
  { t: 37.64, k: "eu", txt: "4. só a capsule" },
  { t: 38.68, k: "eu", txt: "5. sprint segurando, agachar alternando" },
];
const CW = { x: 250, y: 118, w: 1420, h: 770, fs: 24, lh: 34 };
const AREA = { top: 74, h: 596 }; // dentro da janela
const CHAT_H = CHAT.map((m) => {
  const n = m.k === "eu" ? wrap(m.txt, 46).length : m.k === "ia" ? wrap(m.txt, 86).length : 1;
  return m.k === "eu" ? n * CW.lh + 30 + 18 : m.k === "ia" ? n * CW.lh + 22 : m.k === "rotulo" ? 58 : m.k === "status" ? 52 : 38;
});

function G6() {
  const f = useCurrentFrame();
  const e = CHAT.map((m) => lerp(f, q(m.t), q(m.t) + 14, 0, 1));
  const ys: number[] = [];
  let acc = 0;
  CHAT.forEach((_, i) => { ys.push(acc); acc += CHAT_H[i] * e[i]; });
  const scroll = Math.max(0, acc - AREA.h + 16);
  const input = f < q(CHAT[0].t) ? digita(f, [["/grill-me", 3.58], [" sistema de movimentação do jogador", 6.16]], 1) : "";
  const inputSkill = input.slice(0, 9), inputResto = input.slice(9);
  const ultimoRotulo = CHAT.map((m, i) => (m.k === "rotulo" && f >= q(m.t) ? i : -1)).reduce((a, b) => Math.max(a, b), -1);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden", perspective: "2000px" }}>
      <style>{css}</style>
      <div style={{ ...abs, left: CW.x, top: CW.y, width: CW.w, height: CW.h, background: PAINEL, border: `1px solid ${osso(0.14)}`, borderRadius: 18,
        transformOrigin: "50% 50%", transform: `rotateY(${lerp(f, 0, 2460, -7, -2, LIN)}deg) rotateX(${lerp(f, 0, 2460, 3, 1, LIN)}deg) scale(${lerp(f, 0, 2460, 1, 1.04, LIN)})` }}>
        <div style={{ ...abs, left: 32, top: 22, fontFamily: MONO, fontSize: 20, letterSpacing: 2, color: osso(0.55), whiteSpace: "pre" }}>
          Umbriver  ·  nova conversa
        </div>
        <div style={{ ...abs, left: 0, top: 62, width: CW.w, height: 1, background: osso(0.1) }} />
        <div style={{ ...abs, left: 0, top: AREA.top, width: CW.w, height: AREA.h, overflow: "hidden" }}>
          {CHAT.map((m, i) => {
            if (e[i] <= 0) return null;
            const y = ys[i] - scroll + 10;
            if (y < -200 || y > AREA.h + 50) return null;
            const op = e[i];
            if (m.k === "eu") {
              const w = wrap(m.txt, 46);
              const larg = Math.max(...w.map((r) => r.t.length)) * CW.fs * 0.6 + 44;
              const skill = m.txt.startsWith("/grill-me");
              return (
                <div key={i} style={{ ...abs, left: CW.w - 50 - larg, top: y, width: larg, padding: "15px 22px", boxSizing: "border-box",
                  background: osso(0.09), borderRadius: 16, opacity: op }}>
                  {w.map((r, j) => (
                    <div key={j} style={{ fontFamily: MONO, fontSize: CW.fs, lineHeight: `${CW.lh}px`, color: OSSO, whiteSpace: "pre" }}>
                      {skill && j === 0 ? <><span style={{ color: ACENTO }}>/grill-me</span>{r.t.slice(9)}</> : r.t}
                    </div>
                  ))}
                </div>
              );
            }
            if (m.k === "status") {
              const feito = f >= q(m.fim!);
              const pontos = ".".repeat(Math.floor(f / 14) % 4);
              return (
                <div key={i} style={{ ...abs, left: 50, top: y + 6, fontFamily: MONO, fontSize: 20, color: osso(feito ? 0.45 : 0.8), whiteSpace: "pre", opacity: op }}>
                  <span style={{ display: "inline-block", width: 14, height: 14, borderRadius: 7, marginRight: 14,
                    border: `2px solid ${osso(feito ? 0.4 : 0.8)}`, background: feito ? osso(0.4) : "transparent", opacity: feito ? 1 : 0.5 + 0.5 * Math.sin(f / 6) }} />
                  {feito ? m.txt.replace("pesquisando", "pesquisou") : m.txt + pontos}
                </div>
              );
            }
            if (m.k === "fonte") return (
              <div key={i} style={{ ...abs, left: 78, top: y, fontFamily: MONO, fontSize: 20, color: osso(0.55), whiteSpace: "pre", opacity: op }}>{"↳ " + m.txt}</div>
            );
            if (m.k === "rotulo") return (
              <div key={i} style={{ ...abs, left: 50, top: y + 20, fontFamily: MONOB, fontSize: 19, letterSpacing: 4,
                color: m.acento && i === ultimoRotulo ? ACENTO : osso(0.55), opacity: op }}>{m.txt}</div>
            );
            if (m.k === "item") return (
              <div key={i} style={{ ...abs, left: 50, top: y, fontFamily: MONO, fontSize: CW.fs, color: osso(0.85), whiteSpace: "pre", opacity: op }}>{m.txt}</div>
            );
            return (
              <div key={i} style={{ ...abs, left: 50, top: y, opacity: op }}>
                {wrap(m.txt, 86).map((r, j) => (
                  <div key={j} style={{ fontFamily: MONO, fontSize: CW.fs, lineHeight: `${CW.lh}px`, color: osso(0.92), whiteSpace: "pre" }}>{r.t}</div>
                ))}
              </div>
            );
          })}
        </div>
        {/* campo de mensagem */}
        <div style={{ ...abs, left: 40, top: CW.h - 88, width: CW.w - 80, height: 64, borderRadius: 32, border: `2px solid ${osso(0.22)}`, background: "#1A171B" }}>
          <div style={{ ...abs, left: 30, top: 14, fontFamily: MONO, fontSize: CW.fs, color: OSSO, whiteSpace: "pre" }}>
            {input ? <><span style={{ color: ACENTO }}>{inputSkill}</span>{inputResto}<Cursor f={f} /></> : <span style={{ color: osso(0.3) }}>mensagem</span>}
          </div>
          <div style={{ ...abs, right: 10, top: 8, width: 44, height: 44, borderRadius: 22, background: osso(input ? 0.85 : 0.15) }}>
            <div style={{ ...abs, left: 0, top: 3, width: 44, textAlign: "center", fontFamily: MONOB, fontSize: 26, color: FUNDO }}>↑</div>
          </div>
        </div>
      </div>
      <Grao />
    </AbsoluteFill>
  );
}

// =====================================================================================================
// G-5 · 432 quadros · as 31 pastas de docs\features empilhadas de baixo para cima, na ordem em que nasceram
// =====================================================================================================
const G5D = (() => {
  const FS = 22, PAD = 40, GAP = 12, MAX = 1560, BH = 60, PASSO = 72, BASE = 822;
  const rows: { n: string; w: number }[][] = [[]];
  let larg = 0;
  L.features.forEach((n) => {
    const w = (n.length + 1) * FS * 0.6 + PAD;
    if (larg + w > MAX && rows[rows.length - 1].length) { rows.push([]); larg = 0; }
    rows[rows.length - 1].push({ n, w });
    larg += w + GAP;
  });
  const tijolos: { n: string; x: number; y: number; w: number; r: number; i: number }[] = [];
  let i = 0;
  rows.forEach((row, r) => {
    const tot = row.reduce((a, b) => a + b.w, 0) + GAP * (row.length - 1);
    let x = (1920 - tot) / 2;
    row.forEach((b) => { tijolos.push({ n: b.n, x, y: BASE - r * PASSO, w: b.w, r, i: i++ }); x += b.w + GAP; });
  });
  return { tijolos, FS, BH, PASSO, BASE, nRows: rows.length };
})();

function G5() {
  const f = useCurrentFrame();
  const { tijolos, FS, BH, PASSO, BASE, nRows } = G5D;
  const base = f >= q(2.56);
  const topo = BASE - (nRows - 1) * PASSO;
  const fantasmas = [[-520, 300], [-150, 260], [200, 340], [-340, 220], [60, 280], [400, 240]];
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <AbsoluteFill style={{ transform: `scale(${lerp(f, 0, 432, 1, 1.025, LIN)})`, transformOrigin: "50% 85%" }}>
        <div style={{ ...abs, left: 150, top: 150, fontFamily: MONO, fontSize: 24, letterSpacing: 1, color: osso(0.75), whiteSpace: "pre" }}>
          Umbriver\docs\features\<span style={{ color: osso(0.45) }}>{"   31 pastas"}</span>
        </div>
        {tijolos.map((b) => {
          const t0 = q(0.76) + Math.round(b.i * 4.2);
          const ap = lerp(f, t0, t0 + 7, 0, 1, LIN);
          const acento = base && b.r === 0;
          return (
            <div key={b.n} style={{ ...abs, left: b.x, top: b.y, width: b.w, height: BH, boxSizing: "border-box", opacity: ap,
              border: `2px solid ${acento ? ACENTO : osso(0.55)}`, background: PAINEL }}>
              <div style={{ ...abs, left: 0, top: 15, width: b.w, textAlign: "center", fontFamily: MONO, fontSize: FS, color: acento ? ACENTO : OSSO, whiteSpace: "pre" }}>{b.n}\</div>
            </div>
          );
        })}
        {/* expandindo para outras entregas */}
        {fantasmas.map(([dx, w], k) => {
          const t0 = q(4.0) + k * 5;
          return (
            <div key={k} style={{ ...abs, left: 960 + dx, top: topo - PASSO * (1 + (k >= 3 ? 1 : 0)), width: w, height: BH, boxSizing: "border-box",
              border: `2px dashed ${osso(0.35)}`, opacity: lerp(f, t0, t0 + 8, 0, 1, LIN) }} />
          );
        })}
        <div style={{ ...abs, left: 0, width: 1920, top: topo - PASSO * 3 + 6, textAlign: "center", fontFamily: MONO, fontSize: 26, letterSpacing: 8,
          color: OSSO, opacity: ve(f, 5.2) }}>PRÓXIMAS ENTREGAS</div>
      </AbsoluteFill>
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => (
  <>
    <Composition id="g3" component={G3} width={1920} height={1080} fps={FPS} durationInFrames={840} />
    <Composition id="g4" component={G4} width={1920} height={1080} fps={FPS} durationInFrames={600} />
    <Composition id="il6" component={IL6} width={1920} height={1080} fps={FPS} durationInFrames={660} />
    <Composition id="il21" component={IL21} width={1920} height={1080} fps={FPS} durationInFrames={1380} />
    <Composition id="il7-1" component={IL7a} width={1920} height={1080} fps={FPS} durationInFrames={780} />
    <Composition id="il7-2" component={IL7b} width={1920} height={1080} fps={FPS} durationInFrames={648} />
    <Composition id="il7-3" component={IL7c} width={1920} height={1080} fps={FPS} durationInFrames={160} />
    <Composition id="g6" component={G6} width={1920} height={1080} fps={FPS} durationInFrames={2460} />
    <Composition id="g5" component={G5} width={1920} height={1080} fps={FPS} durationInFrames={432} />
  </>
));
