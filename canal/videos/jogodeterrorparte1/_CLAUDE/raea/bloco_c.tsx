// Bloco c do devlog Umbriver #1: IL-22, G-8, G-9, IL-9 (2 trechos), IL-13, IL-11, G-10 (2 trechos), IL-23, IL-12, split1.
// Perfil jonato v2 ("pôster em luto"). Tempos das palavras (trechos_ilustracoes.txt) relativos ao início de cada trecho, em s.
// Dados reais: git log do Umbriver (commits por dia, commit 1032fd6 com 114 arquivos de teste apagados), devlog-base.md
// (437 testes, ~7 min), nomes de testes de Tests/Domain/*.cpp, ferramentas da skill asset-pipeline (Modly com
// hunyuan3d-mini para a malha, StableGen para a textura por projeção, ring_cameras; o vídeo real do jonato, de 23/11, mostra 4 câmeras).
import { AbsoluteFill, Composition, Easing, Img, Sequence, Video, interpolate, registerRoot, staticFile, useCurrentFrame } from "raea";

const FPS = 60;
const FUNDO = "#0B0A0C", OSSO = "#E9E4DA", ACENTO = "#C8642E";
const css = `
@font-face { font-family: "BigShoulders"; src: url("${staticFile("fonts/BigShouldersDisplay-Black.ttf")}"); }
@font-face { font-family: "Montserrat"; src: url("${staticFile("fonts/Montserrat-ExtraBold.ttf")}"); }
@font-face { font-family: "PlexMono"; src: url("${staticFile("fonts/IBMPlexMono-Regular.ttf")}"); }
@font-face { font-family: "PlexMonoB"; src: url("${staticFile("fonts/IBMPlexMono-Bold.ttf")}"); }`;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OUT = Easing.out(Easing.cubic);
const SINE = Easing.inOut(Easing.sin);
const q = (s: number) => Math.round(s * FPS) - 2; // o texto entra ~2 quadros antes da palavra
const ve = (f: number, s: number) => (f >= q(s) ? 1 : 0);
const lin = (f: number, a: number, b: number, from: number, to: number, easing?: (t: number) => number) =>
  interpolate(f, [a, b], [from, to], easing ? { ...clamp, easing } : clamp);
const hash = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function Grao() {
  const f = useCurrentFrame();
  return <Img src={staticFile(`grao_${f % 3}.png`)} style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080 }} />;
}

function Base({ bg = FUNDO, children }: { bg?: string; children: any }) {
  return (
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      <style>{css}</style>
      {children}
      <Grao />
    </AbsoluteFill>
  );
}

const mono = (size: number, extra: any = {}) => ({ fontFamily: "PlexMono", fontSize: size, letterSpacing: Math.round(size * 0.22), color: OSSO, whiteSpace: "nowrap" as const, ...extra });

// cartão de gravação (modo documentário): vídeo recortado com borda fina
function Cartao({ src, x, y, w, h, start = 0, end, loop, rate = 1, op = 1, scale = 1, children }:
  { src: string; x: number; y: number; w: number; h: number; start?: number; end?: number; loop?: boolean; rate?: number; op?: number; scale?: number; children?: any }) {
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden", opacity: op, outline: `2px solid rgba(233,228,218,0.18)`,
      boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }}>
      <Video src={staticFile(src)} muted startFrom={start} endAt={end} loop={loop} playbackRate={rate}
        style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", objectFit: "cover", transform: `scale(${scale})` }} />
      {children}
    </div>
  );
}

// ======================= IL-22 · "TRIPO · MESHY · CRÉDITOS", riscado =======================
const W22 = { dois: 0.98, desafios: 1.14, oModelo: 1.72, pagar: 4.88, creditos: 5.96, tripo: 7.40, meshy: 8.16, que: 8.62, sinal: 10.34 };

function IL22() {
  const f = useCurrentFrame();
  const vai = lin(f, q(W22.pagar), q(W22.pagar) + 21, 0, 1, OUT); // título sobe para o canto
  const push = lin(f, 0, 660, 1, 1.035);
  const risco = lin(f, q(W22.que) + 10, q(W22.sinal) + 20, 0, 1); // risco lento, linear
  const palavras: [string, number][] = [["TRIPO", W22.tripo], ["·", W22.meshy], ["MESHY", W22.meshy], ["·", W22.creditos], ["CRÉDITOS", W22.creditos]];
  return (
    <Base>
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        <div style={{ position: "absolute", left: lin(vai, 0, 1, 0, 140), top: lin(vai, 0, 1, 300, 124), width: lin(vai, 0, 1, 1920, 1200),
          textAlign: vai > 0.5 ? "left" : "center", transform: `scale(${lin(vai, 0, 1, 1, 0.3)})`, transformOrigin: vai > 0.5 ? "0% 0%" : "50% 50%", opacity: 1 }}>
          <div style={{ fontFamily: "BigShoulders", fontSize: 260, lineHeight: 0.92, color: OSSO, whiteSpace: "nowrap" }}>
            <span style={{ opacity: ve(f, W22.dois) }}>DOIS </span><span style={{ opacity: ve(f, W22.desafios) }}>DESAFIOS</span>
          </div>
          <div style={{ ...mono(44 + vai * 60), marginTop: 24, opacity: ve(f, W22.oModelo) }}>01 · O MODELO</div>
        </div>
        {/* a linha das plataformas: cada nome entra na sua palavra, no seu lugar */}
        <div style={{ position: "absolute", left: 0, width: 1920, top: 470, textAlign: "center", opacity: vai }}>
          <div style={{ display: "inline-block", position: "relative" }}>
            <div style={{ ...mono(104, { letterSpacing: 10, fontFamily: "PlexMonoB" }) }}>
              {palavras.map(([p, t], i) => (
                <span key={i} style={{ opacity: ve(f, t) * (1 - risco * 0.35), margin: p === "·" ? "0 28px" : "0" }}>{p}</span>
              ))}
            </div>
            <div style={{ position: "absolute", left: -20, top: 66, height: 10, width: `calc(${risco * 100}% + ${risco * 40}px)`, background: ACENTO }} />
          </div>
        </div>
      </AbsoluteFill>
    </Base>
  );
}

// ======================= G-8 · IA local de 3D (substituto provisório da gravação) =======================
const W8 = { ia: 1.42, placa: 7.06, n3060: 8.32, ate: 11.94, criando: 23.86, gratis: 28.36, valeria: 31.20, decidi: 32.62, chinesa: 33.86 };

function G8() {
  const f = useCurrentFrame();
  const B = q(W8.ate);
  const tb = lin(f, B, B + 45, 0, 1, OUT); // conceito encolhe para a esquerda, o modelo entra
  const deriva = lin(f, 0, B, 1, 1.05, SINE);
  const C0 = q(W8.criando), C1 = q(W8.decidi);
  const risco = lin(f, q(W8.valeria), q(W8.valeria) + 36, 0, 1, OUT);
  const contaOp = lin(f, C0, C0 + 10, 0, 1) * lin(f, C1, C1 + 12, 1, 0);
  const parou = f >= q(W8.valeria); // caça-níquel rápido demais para ler; para em traços, nunca num número
  const D = q(W8.chinesa);
  // conceito: grande no centro (A) → pequeno à esquerda (B)
  const cx = lin(tb, 0, 1, 260, 140), cy = lin(tb, 0, 1, 190, 250), cw = lin(tb, 0, 1, 1400, 520);
  const ch = cw * 860 / 1840;
  const derivaB = lin(f, B, 2220, 1, 1.04);
  return (
    <Base>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${f < B ? deriva : 1})`, transformOrigin: "50% 45%" }}>
        <Cartao src="c/u8.mp4" x={cx} y={cy} w={cw} h={ch} end={11.9 * FPS} loop />
        <div style={{ ...mono(26), position: "absolute", left: cx, top: cy + ch + 18, opacity: tb }}>CONCEITO</div>
      </div>
      {f >= B && (
        <Sequence from={B} durationInFrames={2220 - B} layout="none">
          <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, opacity: tb, transform: `translateX(${lin(tb, 0, 1, 60, 0)}px)` }}>
            <div style={{ ...mono(64, { fontFamily: "PlexMonoB" }), position: "absolute", left: 680, top: 450, opacity: 0.6 }}>→</div>
            {/* o Capelobo real no Blender (gravado pelo jonato em 23/11): malha cinza → com textura, 56 s em ~25 s */}
            <Cartao src="c/capelobo_modelo.mp4" x={800} y={220} w={880} h={880 * 820 / 1440} start={0} rate={2.25} scale={derivaB} />
            <div style={{ ...mono(26), position: "absolute", left: 800, top: 220 + 880 * 820 / 1440 + 18 }}>MODELO NO EDITOR</div>
          </div>
        </Sequence>
      )}
      {/* rótulos fixos do topo */}
      <div style={{ ...mono(32), position: "absolute", left: 140, top: 120, opacity: ve(f, W8.ia) }}>IA LOCAL DE 3D · MODLY</div>
      <div style={{ ...mono(32), position: "absolute", right: 140, top: 120, textAlign: "right", opacity: ve(f, W8.n3060),
        color: f < C0 ? ACENTO : OSSO }}>RTX 3060 TI · 8 GB</div>
      {/* "criando conta pra pegar modelos grátis": contador riscado (sem número) */}
      <div style={{ position: "absolute", left: 140, top: 620, opacity: contaOp }}>
        <div style={{ ...mono(28) }}>CONTAS GRÁTIS CRIADAS</div>
        <div style={{ position: "relative", height: 150, width: 300, overflow: "hidden", marginTop: 10 }}>
          {parou && <div style={{ position: "absolute", left: 0, top: 0, fontFamily: "BigShoulders", fontSize: 150, lineHeight: "150px", color: OSSO, opacity: 0.5 }}>– – –</div>}
          {!parou && [0, 1, 2].map((col) => {
            const v = (f - C0) * [0.17, 0.23, 0.31][col];
            return (
              <div key={col} style={{ position: "absolute", left: col * 82, top: -((v % 10) * 150), opacity: 1, transform: "translateY(0px)" }}>
                {Array.from({ length: 11 }, (_, k) => (
                  <div key={k} style={{ fontFamily: "BigShoulders", fontSize: 150, lineHeight: "150px", height: 150, color: OSSO }}>{k % 10}</div>
                ))}
              </div>
            );
          })}
        </div>
        <div style={{ position: "absolute", left: -16, top: 128, height: 10, width: risco * 340, background: ACENTO }} />
      </div>
      {/* a IA chinesa: o nome na tela */}
      <div style={{ position: "absolute", left: 140, top: 600, opacity: ve(f, W8.chinesa) }}>
        <div style={{ fontFamily: "Montserrat", fontSize: 76, color: OSSO, letterSpacing: 1, whiteSpace: "nowrap" }}>HUNYUAN3D</div>
        <div style={{ height: 8, width: lin(f, D, D + 14, 0, 300, OUT), background: ACENTO, marginTop: 6 }} />
        <div style={{ ...mono(26), marginTop: 18 }}>MINI · RODANDO NO MODLY</div>
      </div>
    </Base>
  );
}

// ======================= G-9 · textura por projeção (StableGen) =======================
const W9 = { estrategia: 1.72, stable: 2.86, nome: 5.78, blender: 7.86, plugin: 8.96, partir: 11.48, modelo: 11.84, computador: 14.16,
  colocar: 16.26, cameras: 17.16, tirando: 18.24, d3: 24.88, juntar: 27.92 };
const MC = { x: 960, y: 540, h: 520 }; // modelo no centro
const MS = MC.h / 840, MW = 740 * MS; // escala do PNG 740×840
const CAMS = [-25, 25, 155, 205].map((a) => ({ a, x: 960 + 560 * Math.cos(a * Math.PI / 180), y: 540 + 330 * Math.sin(a * Math.PI / 180) }));
const TH = { w: 148, h: 168 };
const thumbPos = (i: number) => ({ x: i < 2 ? 1600 : 172, y: CAMS[i].y - TH.h / 2 });

function Camera({ a, x, y, op, flash }: { a: number; x: number; y: number; op: number; flash: number }) {
  // corpo + lente apontando para o centro
  return (
    <div style={{ position: "absolute", left: x - 34, top: y - 22, width: 68, height: 44, opacity: op, transform: `rotate(${a}deg)` }}>
      <div style={{ position: "absolute", left: 14, top: 0, width: 54, height: 44, border: `3px solid ${OSSO}`, borderRadius: 6,
        background: `rgba(200,100,46,${flash})`, boxSizing: "border-box" }} />
      <div style={{ position: "absolute", left: 0, top: 12, width: 16, height: 20, background: OSSO }} />
    </div>
  );
}

function Linha({ x1, y1, x2, y2, cor, op, esp = 2 }: { x1: number; y1: number; x2: number; y2: number; cor: string; op: number; esp?: number }) {
  const len = Math.hypot(x2 - x1, y2 - y1), ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
  return <div style={{ position: "absolute", left: x1, top: y1 - esp / 2, width: len, height: esp, background: cor, opacity: op, transformOrigin: "0% 50%", transform: `rotate(${ang}deg)` }} />;
}

function G9() {
  const f = useCurrentFrame();
  const B = q(W9.partir);
  const vai = lin(f, B, B + 10, 0, 1);
  const deriva = lin(f, 0, B, 1, 1.05, SINE);
  const modeloOp = lin(f, q(W9.modelo), q(W9.modelo) + 12, 0, 1);
  const F0 = q(W9.tirando), DF = (q(W9.d3) - F0) / CAMS.length;
  const J0 = q(W9.juntar);
  const chegou = (i: number) => J0 + i * 14 + 24;
  const textura = lin(f, chegou(CAMS.length - 1), chegou(CAMS.length - 1) + 30, 0, 1);
  const mx = MC.x - MW / 2, my = MC.y - MC.h / 2;
  return (
    <Base>
      {/* A: o plugin no Blender (quadro real de U7) e o nome da estratégia */}
      {f < B && (
        <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, opacity: 1 }}>
          <Cartao src="c/u7.mp4" x={900} y={260} w={880} h={880 * 842 / 1478} scale={deriva} op={lin(f, 0, 20, 0, 0.55) + 0.35 * ve(f, W9.blender)} />
          <div style={{ position: "absolute", left: 140, top: 330 }}>
            <div style={{ ...mono(30), opacity: ve(f, W9.estrategia) }}>OUTRA ESTRATÉGIA</div>
            <div style={{ fontFamily: "Montserrat", fontSize: 104, color: OSSO, marginTop: 10, opacity: ve(f, W9.stable), whiteSpace: "nowrap" }}>STABLEGEN</div>
            <div style={{ height: 8, width: lin(f, q(W9.stable), q(W9.stable) + 14, 0, 260, OUT), background: ACENTO, marginTop: 8 }} />
            <div style={{ ...mono(30), marginTop: 28, opacity: ve(f, W9.nome) }}>TEXTURA POR PROJEÇÃO</div>
            <div style={{ ...mono(30), marginTop: 14, opacity: ve(f, W9.plugin) }}>PLUGIN DO BLENDER</div>
          </div>
        </div>
      )}
      {/* B: o diagrama */}
      {f >= B && (
        <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, opacity: vai }}>
          <div style={{ ...mono(30), position: "absolute", left: 140, top: 120 }}>STABLEGEN · TEXTURA POR PROJEÇÃO</div>
          <div style={{ ...mono(30), position: "absolute", right: 140, top: 120, textAlign: "right", opacity: ve(f, W9.computador) * (f < q(W9.cameras) ? 1 : 0) }}>MALHA GERADA NO MEU PC</div>
          <div style={{ ...mono(30), position: "absolute", right: 140, top: 120, textAlign: "right", opacity: ve(f, W9.cameras) }}>4 CÂMERAS EM VOLTA</div>
          {/* modelo sem textura */}
          <Img src={staticFile("c/capelobo_silh.png")} style={{ position: "absolute", left: mx, top: my, width: MW, height: MC.h, opacity: modeloOp }} />
          <Img src={staticFile("c/capelobo_contorno.png")} style={{ position: "absolute", left: mx, top: my, width: MW, height: MC.h, opacity: modeloOp * 0.7 * (1 - textura) }} />
          {/* câmeras, linhas de visão e fotos */}
          {CAMS.map((c, i) => {
            const ap = q(W9.colocar) + i * 9;
            const tf = Math.round(F0 + i * DF);
            const linhaOp = f >= tf ? lin(f, tf, tf + 8, 0, 0.85) * lin(f, tf + 30, tf + 60, 1, 0.15) : 0;
            const flash = f >= tf ? lin(f, tf, tf + 4, 0, 0.75) * lin(f, tf + 4, tf + 20, 1, 0) : 0;
            const tp = thumbPos(i);
            const voo = lin(f, J0 + i * 14, chegou(i), 0, 1, OUT);
            const s = lin(voo, 0, 1, TH.w / 740, MS);
            const px = lin(voo, 0, 1, tp.x, mx), py = lin(voo, 0, 1, tp.y, my);
            const fotoOp = f >= tf ? lin(f, tf + 4, tf + 12, 0, 1) : 0;
            const topo = { x: MC.x, y: my + 20 }, base = { x: MC.x, y: my + MC.h - 20 };
            return (
              <div key={i}>
                <Linha x1={c.x} y1={c.y} x2={topo.x} y2={topo.y} cor={ACENTO} op={linhaOp} esp={3} />
                <Linha x1={c.x} y1={c.y} x2={base.x} y2={base.y} cor={ACENTO} op={linhaOp} esp={3} />
                <Camera a={c.a} x={c.x} y={c.y} op={lin(f, ap, ap + 10, 0, 1) * (1 - textura * 0.6)} flash={flash} />
                {/* a moldura da foto fica; o pedaço voa até o modelo */}
                <div style={{ position: "absolute", left: tp.x - 6, top: tp.y - 6, width: TH.w + 12, height: TH.h + 12, border: `2px solid rgba(233,228,218,0.5)`,
                  boxSizing: "border-box", opacity: fotoOp * (1 - voo) }} />
                <Img src={staticFile(`c/capelobo_peca_${i}.png`)} style={{ position: "absolute", left: px, top: py, width: 740 * s, height: 840 * s,
                  opacity: fotoOp * (1 - textura) }} />
              </div>
            );
          })}
          {/* textura completa: o xerox inteiro, fervendo */}
          <Img src={staticFile(`capelobo_xerox_${Math.floor(f / 20) % 3}.png`)} style={{ position: "absolute", left: mx, top: my, width: MW, height: MC.h, opacity: textura }} />
        </div>
      )}
    </Base>
  );
}

// ======================= IL-9 · o Capelobo em pôster xerox =======================
function Capelobo({ dur, x, y, h }: { dur: number; x: number; y: number; h: number }) {
  const f = useCurrentFrame();
  const rot = lin(f, 0, dur, -1.6, 1.6, SINE), dx = lin(f, 0, dur, -18, 18, SINE), s = lin(f, 0, dur, 1, 1.04);
  return <Img src={staticFile(`capelobo_xerox_${Math.floor(f / 20) % 3}.png`)}
    style={{ position: "absolute", left: x, top: y, height: h, width: h * 740 / 840, transform: `translateX(${dx}px) rotate(${rot}deg) scale(${s})`, transformOrigin: "50% 60%" }} />;
}

function IL9a() {
  return <Base><Capelobo dur={113} x={960 - 980 * 740 / 840 / 2} y={110} h={980} /></Base>;
}

const W9b = { pra: 1.08, vale: 2.70, da: 2.94, estranheza: 3.08 };
function IL9b() {
  const f = useCurrentFrame();
  const bate = q(W9b.vale);
  const cheio = f >= bate;
  return (
    <Base>
      <Capelobo dur={198} x={1030} y={150} h={930} />
      {/* entra apagado na frase e acende na palavra (tempo de leitura) */}
      <div style={{ position: "absolute", left: 140, top: 330, opacity: lin(f, q(W9b.pra), q(W9b.pra) + 12, 0, 1) }}>
        <div style={{ fontFamily: "BigShoulders", fontSize: 200, lineHeight: 0.9, color: OSSO, whiteSpace: "nowrap", opacity: cheio ? 1 : 0.3,
          transform: `scale(${lin(f, bate, bate + 12, 1.05, 1, OUT)})`, transformOrigin: "0% 50%" }}>
          VALE DA<br />ESTRANHEZA
        </div>
        <div style={{ height: 10, width: lin(f, bate + 2, bate + 14, 0, 560, OUT), background: ACENTO, marginTop: 18 }} />
      </div>
    </Base>
  );
}

// ======================= IL-13 · commits por dia (git log do Umbriver, horário local) =======================
const COMMITS: [string, number][] = [["11/11", 78], ["12/11", 29], ["13/11", 34], ["14/11", 8], ["15/11", 6], ["16/11", 34], ["17/11", 31],
  ["18/11", 19], ["19/11", 48], ["20/11", 22], ["21/11", 75], ["22/11", 29]];
function IL13() {
  const f = useCurrentFrame();
  const BX = 230, BW = 92, GAP = (1460 - 12 * BW) / 11, BASE = 800, HMAX = 500;
  const push = lin(f, 0, 480, 1, 1.03);
  return (
    <Base>
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        <div style={{ ...mono(32), position: "absolute", left: 140, top: 120 }}>COMMITS POR DIA · UMBRIVER</div>
        <div style={{ ...mono(32), position: "absolute", right: 140, top: 120, textAlign: "right", opacity: ve(f, 5.80) }}>413 COMMITS</div>
        <div style={{ position: "absolute", left: BX - 20, top: BASE, width: 1460 + 40, height: 2, background: OSSO, opacity: 0.35 }} />
        {COMMITS.map(([d, n], i) => {
          const t0 = q(0.12) + i * 22 + (i === 10 ? 10 : 0);
          const g = lin(f, t0, t0 + 30, 0, 1, OUT);
          const h = (n / 78) * HMAX * g;
          const x = BX + i * (BW + GAP);
          const acento = i === 10;
          return (
            <div key={d}>
              <div style={{ position: "absolute", left: x, top: BASE - h, width: BW, height: h, background: acento ? ACENTO : OSSO, opacity: acento ? 1 : 0.85 }} />
              <div style={{ ...mono(acento ? 40 : 30, { letterSpacing: 2, fontFamily: acento ? "PlexMonoB" : "PlexMono" }), position: "absolute", left: x - 20, width: BW + 40, textAlign: "center",
                top: BASE - h - (acento ? 56 : 46), opacity: g > 0.95 ? 1 : 0, color: acento ? ACENTO : OSSO }}>{n}</div>
              <div style={{ ...mono(22, { letterSpacing: 1 }), position: "absolute", left: x - 20, width: BW + 40, textAlign: "center", top: BASE + 16, opacity: g > 0.05 ? 0.7 : 0 }}>{d}</div>
            </div>
          );
        })}
      </AbsoluteFill>
    </Base>
  );
}

// ======================= IL-11 · a lição dos testes =======================
const W11 = { sistema: 0.36, alteracao: 1.58, estilo: 2.52, quebre: 6.30, ia: 11.54, escrevendo: 12.12, cadaLinha: 14.68, umTeste: 16.34,
  comportamentos: 20.92, porque: 24.48, ajuste: 28.06, demorava: 30.20, h5: 30.64, h6: 31.82, h7: 32.44, porQue: 33.94, tentando: 35.46,
  falha: 36.76, reinicia: 38.36 };

function Ciclo({ nomes, aparece, f, inicio, periodo, acentoIdx, cx = 960, cy = 560, r = 270, fonte = 56 }:
  { nomes: string[]; aparece: number[]; f: number; inicio: number; periodo: number; acentoIdx: number; cx?: number; cy?: number; r?: number; fonte?: number }) {
  const angs = [-90, 30, 150];
  const t = Math.max(0, f - inicio);
  const ang = -90 + (360 * (t % periodo)) / periodo; // o ponto que percorre o ciclo
  const rodando = f >= inicio;
  const acendeu = rodando && ((t % periodo) / periodo) > (acentoIdx / 3) && ((t % periodo) / periodo) < (acentoIdx / 3) + 0.14;
  return (
    <>
      <div style={{ position: "absolute", left: cx - r, top: cy - r, width: 2 * r, height: 2 * r, borderRadius: "50%", border: `2px solid rgba(233,228,218,0.28)`, boxSizing: "border-box",
        opacity: f >= aparece[0] ? 1 : 0 }} />
      {rodando && <div style={{ position: "absolute", left: cx + r * Math.cos(ang * Math.PI / 180) - 11, top: cy + r * Math.sin(ang * Math.PI / 180) - 11, width: 22, height: 22, borderRadius: "50%", background: OSSO }} />}
      {nomes.map((n, i) => {
        const a = angs[i] * Math.PI / 180;
        const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
        const ac = i === acentoIdx && acendeu;
        return (
          <div key={n} style={{ position: "absolute", left: x - 300, width: 600, top: y - fonte * 0.7 - (i === 0 ? 40 : -30), textAlign: "center", opacity: f >= aparece[i] ? 1 : 0 }}>
            <span style={{ fontFamily: "Montserrat", fontSize: fonte, color: ac ? ACENTO : OSSO, background: FUNDO, padding: "0 18px" }}>{n}</span>
          </div>
        );
      })}
    </>
  );
}

// fase 2: cada linha de código ganha um teste; a pilha não para
const SPAWN: number[] = (() => { const out: number[] = []; let t = q(W11.escrevendo); let k = 0; while (t < 1500) { out.push(t); t += Math.max(5, 30 - k * 1.1); k++; } return out; })();

function Relogio({ cx, cy, r, ang, op = 1 }: { cx: number; cy: number; r: number; ang: number; op?: number }) {
  return (
    <div style={{ position: "absolute", left: cx - r, top: cy - r, width: 2 * r, height: 2 * r, opacity: op }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 2 * r, height: 2 * r, borderRadius: "50%", border: `6px solid ${OSSO}`, boxSizing: "border-box" }} />
      {Array.from({ length: 12 }, (_, k) => (
        <div key={k} style={{ position: "absolute", left: r - 3, top: 14, width: 6, height: k % 3 ? 14 : 26, background: OSSO, opacity: 0.8, transformOrigin: `3px ${r - 14}px`, transform: `rotate(${k * 30}deg)` }} />
      ))}
      <div style={{ position: "absolute", left: r - 4, top: r * 0.22, width: 8, height: r * 0.78, background: OSSO, transformOrigin: "4px 100%", transform: `rotate(${ang}deg)` }} />
      <div style={{ position: "absolute", left: r - 12, top: r - 12, width: 24, height: 24, borderRadius: "50%", background: OSSO }} />
    </div>
  );
}

function IL11() {
  const f = useCurrentFrame();
  const P2 = q(10.38), P3 = q(W11.porque);
  if (f < P2) {
    return (
      <Base>
        <div style={{ ...mono(32), position: "absolute", left: 140, top: 120, opacity: ve(f, W11.estilo) }}>TDD</div>
        <div style={{ ...mono(32), position: "absolute", right: 140, top: 120, textAlign: "right", opacity: ve(f, W11.quebre) }}>NÃO QUEBRA O RESTO DO JOGO</div>
        <Ciclo nomes={["ESCREVER", "TESTAR", "PASSAR ✓"]} aparece={[q(W11.sistema), q(W11.alteracao), q(W11.estilo)]} f={f} inicio={q(W11.estilo) + 20} periodo={150} acentoIdx={2} />
      </Base>
    );
  }
  if (f < P3) {
    const n = SPAWN.filter((t) => t <= f).length;
    const LH = 30, VIS_L = 19, TH2 = 48, VIS_T = 12;
    const offL = Math.max(0, n - VIS_L) * LH, offT = Math.max(0, n - VIS_T) * TH2;
    const first = Math.max(0, n - VIS_L - 2), firstT = Math.max(0, n - VIS_T - 2);
    return (
      <Base>
        <div style={{ ...mono(30), position: "absolute", left: 300, top: 176, opacity: ve(f, W11.ia) }}>CÓDIGO</div>
        <div style={{ ...mono(30), position: "absolute", left: 1060, top: 176, opacity: ve(f, W11.ia) }}>TESTES</div>
        <div style={{ ...mono(30), position: "absolute", left: 0, width: 1920, top: 120, textAlign: "center", opacity: ve(f, W11.cadaLinha) * (f < q(W11.comportamentos) ? 1 : 0) }}>CADA LINHA = UM TESTE</div>
        <div style={{ ...mono(30), position: "absolute", left: 0, width: 1920, top: 120, textAlign: "center", opacity: ve(f, W11.comportamentos) }}>
          O QUE EU QUERIA: <span style={{ color: ACENTO }}>COMPORTAMENTOS</span>
        </div>
        <div style={{ position: "absolute", left: 300, top: 226, width: 560, height: 584, overflow: "hidden" }}>
          {Array.from({ length: n - first }, (_, k) => { const i = first + k; return (
            <div key={i} style={{ position: "absolute", left: 20 + Math.floor(hash(i) * 4) * 36, top: i * LH - offL + 8, height: 12, width: 120 + hash(i + 50) * 300, background: OSSO, opacity: 0.45 }} />
          ); })}
        </div>
        <div style={{ position: "absolute", left: 1060, top: 226, width: 560, height: 584, overflow: "hidden" }}>
          {Array.from({ length: n - firstT }, (_, k) => { const i = firstT + k; return (
            <div key={i} style={{ position: "absolute", left: 0, top: i * TH2 - offT, width: 520, height: 40, border: `2px solid rgba(233,228,218,0.6)`, boxSizing: "border-box",
              ...mono(20, { letterSpacing: 3 }), lineHeight: "36px", paddingLeft: 16 }}>TESTE</div>
          ); })}
        </div>
        <div style={{ position: "absolute", left: 300, top: 810, width: 1320, height: 2, background: OSSO, opacity: 0.2 }} />
      </Base>
    );
  }
  // fase 3: o relógio girando dentro do loop tenta → falha → reinicia (sem número de horas)
  const g = f - P3;
  const a = q(W11.demorava), b = q(W11.h7) + 30, v0 = 1.2, v1 = 9; // graus por quadro: acelera no "5, 6, 7 horas"
  const ang = f < a ? v0 * g : f < b ? v0 * (f - P3) + ((v1 - v0) * (f - a) * (f - a)) / (2 * (b - a))
    : v0 * (a - P3) + ((v0 + v1) / 2) * (b - a) + v1 * (f - b);
  const punch = f < q(W11.porQue) ? 1 + 0.06 * (ve(f, W11.h5) + ve(f, W11.h6) + ve(f, W11.h7)) : f >= q(W11.tentando) ? 1 + 0.04 * (Math.floor((f - q(W11.tentando)) / 90) % 2) : 1;
  const cicloOn = f >= q(W11.tentando);
  return (
    <Base>
      <div style={{ ...mono(32), position: "absolute", left: 140, top: 120, opacity: ve(f, W11.ajuste) }}>UM AJUSTEZINHO</div>
      <AbsoluteFill style={{ transform: `scale(${punch})`, transformOrigin: "50% 52%" }}>
        <Relogio cx={960} cy={560} r={cicloOn ? 150 : 210} ang={ang} />
        {cicloOn && <Ciclo nomes={["TENTA", "FALHA", "REINICIA"]} aparece={[q(W11.tentando), q(W11.falha), q(W11.reinicia)]} f={f} inicio={q(W11.reinicia)} periodo={90} acentoIdx={1} r={300} fonte={52} />}
      </AbsoluteFill>
    </Base>
  );
}

// ======================= G-10 · testes rodando (substituto provisório da gravação) =======================
// nomes reais de DOMAIN_TEST em Tests/Domain/*.cpp (amostra embaralhada, sem os _SLOW)
const NOMES_TESTE: string[] = ["Scatter_RangesVariantsAndYaw", "GaitBlend_IdleBelowThreshold", "WorldPlan_ChainedStagesEqualTheStandaloneStages", "StaminaRule_RequestWithoutCarryOutDoesNotSpend", "Zones_ForestIsBeyondEveryTransitionBand", "Trail_EveryCrossingCarriesTheLogOfItsRun", "ItemLootPlan_Seed157Of1kmPlans", "Hills_AreDeterministicAndHashed", "WorldPlan_ChangingAParameterChangesTheParamsHash", "Span_EndsSitOnAnchorInstances", "PhaseSequence_EvaluatesExactBoundaries", "AIGroups_RejoinPreservesActiveContact", "Spatial_FourPlayersUnionAndOverlap", "River_DifferentSeedsGiveDifferentHashes", "Cover_ClampsAtFull", "Terrain_GetHeightAtMatchesVerticesAndStaysBetweenTheCorners", "AISuspicion_CloseDarknessConfirmsWithinSixTenths", "ButtonMode_Reset_ClearsState", "Zones_WhiteWaterHasNoIgapoOfEitherDepth", "CampSite_SeedsOneToThirtyTwoReachEveryCandidate", "StaminaRule_ZeroDrainMakesSprintFree", "RiverIndex_StraightRiverDistancesAreExact", "StaminaRule_NegativeDelayBehavesAsNoDelay", "AirPhase_JumpStartThenFall", "TrailPaint_TrackIsNarrowerAndPeaksAtHalf", "StaminaRule_SetMaxStaminaSanitizesNegativeValues", "Trail_EveryStepIsANeighbourWithinTheMaxSlope", "ItemUse_InvalidMaximumOrFractionIsRejected", "ItemDistribution_QuantitiesStayWithinBounds", "ButtonMode_Hold_ActiveBetweenPressAndRelease", "River_StreamCountScalesWithArea", "Scatter_TotalCapCutsCuttableLayersFirstAndInteriorFirst", "PlaceFootprint_ClampsAtTheMapEdge", "Clearings_SitOnTheBankOfANavigableRiver", "Trail_LandingEndsFaceEachOtherAcrossTheMainRiver", "AIContinuity_RepeatedRestoreIsIdempotent", "Scatter_ReservedAreaLeavesTheRestAlone", "GestureForActivity_FirstSnapshotIsSilent", "HeadBob_StartsAtRest", "StageSeed_NeighbouringSeedsAreUncorrelated", "Ledger_ResetInvalidatesHandlesAndReservations", "Lake_BackbonePlusStreamsWithoutALakeEqualsTheFullNetwork", "StreamLog_TwoWaterVerticesAreSixMetresCentredOnTheWater", "RiverGeometry_ChannelAndEdgeDistanceAreExact", "Inventory_OverflowIsExplicitAndDoesNotMutate", "Cover_ShortSegmentSeesLess", "FixedNoise_FbmWithOneOctaveEqualsPlainNoise", "WorkQueue_ReplacementRemovesObsoleteWorkAndKeepsStepQuota", "Lake_NewZonesDoNotRenumberTheOldOnes", "ItemUse_RestoreAtMaximumIsRefused", "Places_OutpostRootIsOnALongTrailOfTheSpawnBank", "WorldPlan_ExposesTheRiverIndexAndThePlayableArea", "MarkedWindows_LockIsAdvanceStartMinusLead", "Zones_PortZoneIsInsideTheChannelNextToAPort", "StaminaRule_SameResultForLargeOrSmallSteps", "Trail_BothBanksGetOneLandingTrailPerBankOrCountTheMiss", "Clearings_StayInThePlayableAreaAndOffEveryChannel", "AIOrders_ConfirmedThreatAllowsDefense", "AgentSimulation_StepSizeDoesNotChangeTheResult", "StaminaRule_ExternalIncreaseKeepsRegenRunning", "Ledger_LoadChargeMovesUpToMaxFromStack", "Lake_EquivalentDiameterIsInTheScaledClassRange", "CampSite_RouteFollowsTheChosenTrail", "Ledger_ConfirmDebitsOnceAndReleasesLastSlot", "AIWorkSchedule_CoalescesRepeatedRequest", "Inventory_ExplicitMergeConservesQuantity", "Presence_NoEncounterNoRespite", "StaminaRule_MultiplierSameForSmallAndLargeSteps", "AISearch_ReleasesReservationOnInterrupt", "ShelterThreat_OneWorkingFireOfTwoIsEnough", "Inventory_MergeHonorsStackLimit", "CombatBrainTransitions", "FuelTank_SmallAndBigStepsAgree", "ItemLootPlan_ChestsFallBackToTrailsWithoutClearings", "EquipSelection_ClearEmptiesHand", "InventoryScreenRules_MergeQuantityFillsPartner", "ItemPlacement_EmptyGroundAndInvalidConfigurationAreExplicit", "ShelterThreat_ReturnToMarkedShelterUsesParticipantModFour", "RiverGeometry_ISqrtIsTheFloorOfTheRoot", "CameraOffsetLimit_DecayedSpringBelowTheNormalRangeIsNotNaN", "AISearch_EndsThenKeepsCaution", "ShelterThreat_BrokenPointIsPreferred", "DepartureCountdown_LastBoarderEndsWait", "EquipSelection_LargeAndSmallStepsMatch", "AIKnowledge_AnonymousNoiseHasNoTarget", "EquipSelection_SameItemIsNoOp", "StaminaRule_NegativeDrainNeverRaisesStamina", "ItemLootPlan_TrackVerticesNeverBecomeTrailAnchors", "WorldPlan_SameSeedSameLayoutHashAndSeedsDiffer", "LakeTerrain_ChannelIsAtLeastThreeMetresDeepAlongItsAxis", "PlacesPlan_TheTrackAxisPaintsTheTrackPeak", "CampSite_IsANonSpawnClearingOnTheSpawnBank", "River_TributariesAndStreamsStayInPlayableArea", "Lake_WholeLakeIsInsideThePlayableAreaAndFarFromTheBorder", "StaminaRule_ExternalDropToZeroBlocksSprintUntilReleased", "AIKnowledge_BoundedEvictionPreservesActiveContact", "HeightField_BilinearInterpolationIsExactOnKnownValues", "Border_WallIsAClosedRectangleAtTheEndOfTheBarrier", "Ledger_ReservedStackCannotBeTransferred", "WaterLayout_IsDeterministicAndIsWhatThePlanUses", "Scatter_ZIsTheTerrainHeightAndProximityMatches", "ButtonMode_SetMode_ResetsState", "Trail_NeverEntersTheChannelOrCutsItsCorners", "HeightField_HashSeesEveryVertexAndTheWaterLevel", "AIKnowledge_RejectsStaleExecution", "MeleeRecovery_NegativeRecoveryCountsAsZero", "ButtonMode_Toggle_ReleaseDoesNothing", "Zones_ValuesAreExplicitAndStable", "CampSite_PrefersAClearingLinkedToTheSpawnByLongTrails", "River_HashCoversLayoutButNotCounters", "InventoryScreenRules_FirstEmptyPicksLowestFree", "TrailMask_TrackPaintsHalfAndALongCrossingPaintsFull", "Scatter_EmptyReservedListChangesNothing", "CameraViewRecovery_InvalidPrimaryBaseFallsBackToTheSecondary", "Ledger_OldReservationCannotMatchNewReservationAfterReset", "Border_BarrierPlantsStayInTheBarrierBandAndRespectTheChannel", "Lake_SameSeedSameLakeAndHashChangesWithTheLake", "Locomotion_LeanSameCurveForLargeOrSmallSteps", "AISearch_DividesCandidatesWithoutDuplicates", "Ledger_CancelReleasesReservation", "PlayerCombat_SoldierFallsOnSecondTorsoOrFirstHead", "Scatter_ChangingOneLayerLeavesTheOthers", "Scatter_MinSpacingPerLayer", "Presence_SpawnNoneWhenNothingUsable", "StaminaRule_ExternalDecreaseRestartsRegenDelay", "AgentSimulation_PromoteOnceAndPromotedAgentsDoNotMove", "LayoutHasher_FixedSequenceMatchesGolden", "TrailMask_FlagsOnlyAThinBandOfTheMap", "TrailPaint_CellFollowsATrailStepAlongTheOtherDiagonal", "Hills_ReserveIsRareAndNeverFails", "Spatial_HysteresisPreventsBorderOscillation", "Cardinal_ForwardResidualIsDirection", "StaminaRule_RegenWaitsForDelay", "AISearch_RefreshesOnlyWithNewClue", "Scatter_TrunkRadiusKeptApartInsideAGroup", "SpeedCorrection_PlayerBackwardIsCoveredByRateAndStride", "AISuspicion_DarknessDoublesConfirmationTime", "WorldSpec_RejectsInvalidValues", "LookSettings_VolumeClamped", "VulnerablePoint_MissingMaterialOrToolChangesNothing", "WorkQueue_ResetCancelsOldGeneration", "SteppedClock_NonPositiveRateStepsOnEveryValidAdvance", "HeadBob_SettlesToRestWhenStopped", "ButtonMode_Hold_ReleaseWithoutPressStaysInactive", "WorldSpec_Defaults", "AimSway_RestoredStateContinuesIdentically", "WarpTarget_InsideRangeIsTarget", "Terrain_ClearingsAreFlatAndAtLeastAMetreAboveTheWater", "ParticipantLifecycle_DepartBeforeFinalDawnRejected", "WaterLayout_NoClearingTouchesTheLake", "AISearch_LargeAndSmallStepsAgree", "AgentSimulation_AddSiteCreatesEightDistinctLivingAgents", "Trail_EveryClearingHasAPortTrailEndingAtTheWater", "FixedNoise_NegativeCoordinatesAreSeamless", "AimSway_SegmentBoundaryIsContinuous", "Scatter_FloodedLayerOnlyInTheFloodedZone", "HeadBob_NegativeBlendDoesNotMoveTheWeightOrCrash", "River_MainIsNotAStraightLine", "AimSway_ConditionsCombineUnderCap", "Inventory_PartialTransferCreatesNewIdentity", "SpeedCorrection_MatchingSpeedIsIdentity", "FuelTank_DrainEmptiesAndPutsOut", "MeleeRecovery_ClipLongerThanRecoveryEndsWithClip", "HeadBob_NoStepsWhileStopped", "AISuspicion_PartialSightBuilds", "HeightField_HasOneVertexMoreThanCellsPerSide", "RiverGeometry_ProbeProjectsInsideAndClampsToEnds", "Ledger_InitialBudgetIsSeparateFromCapacity", "Lake_StreamsAreAddedAfterTheLakeAndKeepTheirInvariants", "DepartureCountdown_IntenseInLastFiveSeconds", "WorldPlan_GoldenLayoutHashes", "InventoryScreenRules_FirstEmptyWhenFullIsNone", "Inventory_NonStackableToolMovesButCannotSplit", "FootstepLatch_NothingPlantedSoundsNothing", "Grid_Bounds", "StaminaRule_NeutralRecoveryMultiplierMatchesExistingBehavior", "StaminaRule_NotSprintingDoesNotDrain", "GaitBlend_CapeloboThreeGaits", "River_TributariesEndOnTheMainRiver", "AimSway_ResetReconstructsSameEpoch", "CampSite_NeverSpawnClearingAndSmallMapIsEmpty", "InventoryScreenRules_MergePartnerLowestSlotWins", "AIGroups_TransitiveChainIsExplicit", "SteppedClock_CadenceIndependentOfFrameRate", "ItemLootPlan_LayoutHashOfTheWorldIsUntouched", "Clearings_SpawnBankHoldsAtLeastTwoClearingsWhenTheMapHasTwo", "StaminaRule_NeverDropsBelowZero", "Cover_IsSymmetric", "Trail_DefaultParamsAreTheProductRanges", "ShelterThreat_FireCoverRadius", "LakePlan_EveryPlanHasALakeThatTheIndexAndTheHashKnow", "ItemPlacement_BlockedSlopeAndDisconnectedPointsAreRejected", "ParticipantLifecycle_DeadAboardDoesNotCount", "VulnerablePoint_StrikesUntilBroken", "FixedNoise_IsDeterministic", "Spatial_ExtremeCoordinatesAndNegativeCellsAreSafe", "ItemLootPlan_ChestsGoToClearingsAndBackpacksToTrailVertices", "Span_DensityAndMaxCount", "River_ParamsAreRespected", "ParticipantLifecycle_DepartureFatesPerPerson", "StaminaRule_RegenStopsAtMax", "ZoneMap_HashSeesEveryVertex", "Clearings_ReserveIsRareAndNeverFails", "Terrain_InvalidSpecGivesAnEmptyLayout", "PlayerCombat_HealedPlayerTakesThreeShotsAgain", "CampSite_PostsAreOnTheRingInTheClearing", "FuelTank_UnitEntersWhole", "LookSettings_SensitivityClamped", "DepartureCountdown_StartRejected", "AimSway_EventTimelineLargeAndSmallStepsMatch", "AIGroups_UsesMostThreatenedMember", "RiverIndex_RiverPointsAreInsideTheirOwnChannel", "StaminaRule_TwoParameterTickIsRequestAndCarryOut", "LayoutHasher_OrderMatters", "AimSway_DuplicateEventDoesNotApplyTwice", "Clearings_DeterministicReserveAloneStillProducesValidLayouts", "AISuspicion_DecaysWithoutObservation", "Scatter_NoInstanceInsideAReservedArea", "ShelterThreat_BreachNeverPicksFuelSource", "River_NavigableChannelsDoNotCross", "HitReactionLifecycle_FinishWithoutReactionTouchesNothing", "WorldPlan_GeneratorVersionIsPartOfTheLayoutHash", "Terrain_HeightRange_IsTheMinAndMaxOfTheGrid", "SeededRandom_DifferentStreamsDiverge", "Lake_RiversStayClearOfTheLakeExceptThroughItsChannel", "EscapePort_NoClearingIsNone", "LakePlan_ClearingsHillsTrailsAndSpawnStayOutOfTheLake", "PhaseSequence_VisitsEveryBoundaryInOrder", "RiverGeometry_ProbeDoesNotOverflowAtOneKilometre", "River_EffectiveBorderScalesWithMap", "StaminaRule_EmptyBlocksSprintUntilRequestReleased", "Terrain_ChunkPastTheMapEdgeRepeatsTheLastVertex", "HeightField_GetHeightAtReturnsTheVertexHeightOnVertices", "AIGroups_StableAcrossBoundaryJitter", "River_StreamsEndOnNavigableRiversAndAvoidTheirChannels", "Scatter_BaseSinkNeverLiftsAndIsPartOfTheParamsHash", "Lake_ZeroWeightsDisableTheLake", "Span_SameSeedSameSpansAndSeedsDiffer", "CombatMagazineAndCadence", "Cover_PointInsideAPlant"];

function Terminal({ f, linhasAte, total, rodape, extra }: { f: number; linhasAte: (f: number) => number; total?: string; rodape: any; extra?: any }) {
  const n = Math.floor(linhasAte(f));
  const LH = 40, VIS = 13;
  const off = Math.max(0, n - VIS) * LH;
  const first = Math.max(0, n - VIS - 1);
  void total;
  return (
    <>
      <div style={{ position: "absolute", left: 160, top: 180, width: 1600, height: 716, background: "#131115", border: `2px solid rgba(233,228,218,0.22)`, boxSizing: "border-box" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1596, height: 56, borderBottom: `2px solid rgba(233,228,218,0.14)`, boxSizing: "border-box" }}>
          <div style={{ ...mono(22, { letterSpacing: 4 }), position: "absolute", left: 28, top: 13, opacity: 0.6 }}>TESTS/DOMAIN · TESTES DE COMPORTAMENTO</div>
        </div>
        <div style={{ position: "absolute", left: 28, top: 76, width: 1540, height: 13 * LH, overflow: "hidden" }}>
          {Array.from({ length: n - first }, (_, k) => { const i = first + k; return (
            <div key={i} style={{ position: "absolute", left: 0, top: i * LH - off, ...mono(26, { letterSpacing: 0 }), opacity: 0.9 }}>
              <span style={{ fontFamily: "PlexMonoB" }}>✓ </span>{NOMES_TESTE[i % NOMES_TESTE.length]}
            </div>
          ); })}
        </div>
        <div style={{ position: "absolute", left: 0, top: 616, width: 1596, height: 96, borderTop: `2px solid rgba(233,228,218,0.14)`, boxSizing: "border-box" }}>{rodape}</div>
      </div>
      {extra}
    </>
  );
}

const W10a = { testes: 2.78, comportamento: 4.58, rapidos: 14.74 };
function G10a() {
  const f = useCurrentFrame();
  // ritmo: 6 linhas/s no começo, 18 linhas/s em "mais rápidos"
  const linhas = (x: number) => { const t0 = 30, t1 = q(W10a.rapidos); if (x < t0) return 0; const a = 6 / 60, b = 18 / 60; const u = Math.min(x, t1) - t0;
    return a * u + ((b - a) * u * u) / (2 * (t1 - t0)) + Math.max(0, x - t1) * b; };
  const n = Math.floor(linhas(f));
  return (
    <Base>
      <div style={{ ...mono(30), position: "absolute", left: 160, top: 120, opacity: ve(f, W10a.comportamento) }}>SÓ COMPORTAMENTO · SEM TEMPO · SEM DELAY</div>
      <Terminal f={f} linhasAte={linhas} rodape={
        <div style={{ position: "absolute", left: 28, top: 18, ...mono(40, { letterSpacing: 4 }) }}>
          <span style={{ color: ACENTO, fontFamily: "PlexMonoB" }}>{n}</span><span style={{ opacity: 0.7 }}>  PASSANDO</span>
        </div>} />
    </Base>
  );
}

const W10b = { roda: 3.40, mil: 3.84, em: 5.06, segundos: 5.66 };
function G10b() {
  const f = useCurrentFrame();
  const fim = q(W10b.em);
  const cont = Math.round(lin(f, 10, fim, 0, 437, Easing.inOut(Easing.quad)));
  const linhas = (x: number) => lin(x, 10, fim, 0, 437, Easing.inOut(Easing.quad));
  return (
    <Base>
      <div style={{ ...mono(30), position: "absolute", left: 160, top: 120 }}>SÓ TESTES UNITÁRIOS</div>
      <Terminal f={f} linhasAte={linhas} rodape={
        <div style={{ position: "absolute", left: 28, top: 6, whiteSpace: "nowrap" }}>
          <span style={{ fontFamily: "BigShoulders", fontSize: 80, lineHeight: "84px", color: ACENTO }}>{cont} TESTES</span>
          <span style={{ fontFamily: "BigShoulders", fontSize: 80, lineHeight: "84px", color: ACENTO, opacity: f >= fim ? 1 : 0 }}> · 7 MIN</span>
        </div>} />
    </Base>
  );
}

// ======================= IL-23 · cronômetro "5 s" multiplicado =======================
function Cronometro({ x, y, r, t, cor, op, rotulo }: { x: number; y: number; r: number; t: number; cor: string; op: number; rotulo: number }) {
  const ang = (360 * (t % 300)) / 300; // 5 s por volta
  return (
    <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, opacity: op }}>
      <div style={{ position: "absolute", left: r - r * 0.12, top: -r * 0.2, width: r * 0.24, height: r * 0.14, background: cor }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 2 * r, height: 2 * r, borderRadius: "50%", border: `${Math.max(3, r * 0.06)}px solid ${cor}`, boxSizing: "border-box" }} />
      <div style={{ position: "absolute", left: r - Math.max(2, r * 0.025), top: r * 0.2, width: Math.max(4, r * 0.05), height: r * 0.8, background: cor, transformOrigin: "50% 100%", transform: `rotate(${ang}deg)` }} />
      <div style={{ position: "absolute", left: 0, width: 2 * r, top: 2 * r + r * 0.12, textAlign: "center", fontFamily: "PlexMonoB", fontSize: r * 0.3, lineHeight: 1, color: cor, opacity: rotulo }}>5 s</div>
    </div>
  );
}

const W23 = { colocando: 0.70, teste: 3.78, cinco: 4.62, porCausa: 5.54 };
function IL23() {
  const f = useCurrentFrame();
  const COLS = 8, ROWS = 4, CW = 200, CH = 190, X0 = 160, Y0 = 130;
  const ci = 3, ri = 1; // célula do primeiro cronômetro
  const G0 = q(W23.porCausa);
  const enc = lin(f, G0, G0 + 30, 0, 1, OUT);
  const bx = lin(enc, 0, 1, 960, X0 + ci * CW + CW / 2), by = lin(enc, 0, 1, 520, Y0 + ri * CH + CH / 2 - 8), br = lin(enc, 0, 1, 230, 62);
  const cells: any[] = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    if (r === ri && c === ci) continue;
    const d = Math.hypot(c - ci, (r - ri) * 1.1);
    const t0 = G0 + 16 + Math.round(d * 13 + hash(r * 8 + c) * 10);
    cells.push(<Cronometro key={`${r}-${c}`} x={X0 + c * CW + CW / 2} y={Y0 + r * CH + CH / 2 - 8} r={62} t={f - t0 + Math.round(hash(r * 8 + c + 9) * 300)} cor={OSSO}
      op={f >= t0 ? lin(f, t0, t0 + 6, 0, 0.8) : 0} rotulo={1} />);
  }
  return (
    <Base>
      <div style={{ ...mono(32), position: "absolute", left: 140, top: 120, opacity: ve(f, W23.teste) * (1 - enc) }}>1 TESTE</div>
      {cells}
      <Cronometro x={bx} y={by} r={br} t={f - q(W23.colocando)} cor={ACENTO} op={ve(f, W23.colocando)} rotulo={ve(f, W23.cinco)} />
    </Base>
  );
}

// ======================= IL-12 · "114 TESTES APAGADOS" (adaptado de raea_teste/il12.tsx) =======================
const W12 = { tirasse: 3.42 };
function IL12() {
  const f = useCurrentFrame();
  const bate = q(W12.tirasse);
  const troca = f >= bate;
  const escala = lin(f, bate, bate + 12, 1.18, 1, OUT);
  const tremor = troca && f < bate + 4 ? (f % 2 ? 6 : -6) : 0;
  const entra = lin(f, 0, 12, 0, 1);
  const mono2 = lin(f, bate + 30, bate + 42, 0, 1);
  return (
    <Base bg={troca ? ACENTO : FUNDO}>
      {!troca && Array.from({ length: 32 }, (_, k) => {
        const c = k % 8, r = Math.floor(k / 8);
        return <Cronometro key={k} x={260 + c * 200} y={210 + r * 190} r={56} t={f + Math.round(hash(k + 9) * 300)} cor={OSSO} op={0.14} rotulo={1} />;
      })}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: "BigShoulders", fontSize: 300, lineHeight: 0.9, color: troca ? FUNDO : OSSO, textAlign: "center", marginTop: -60,
          transform: `translateX(${tremor}px) scale(${escala})`, opacity: troca ? 1 : entra * 0.35 }}>
          114 TESTES<br />APAGADOS
        </div>
      </AbsoluteFill>
      <div style={{ ...mono(34, { letterSpacing: 4, fontFamily: "PlexMonoB" }), position: "absolute", left: 0, width: 1920, top: 820, textAlign: "center", color: FUNDO, opacity: troca ? mono2 : 0 }}>commit 1032fd6 · 20/11</div>
    </Base>
  );
}

// ======================= split1 · a floresta no Roblox × na Unreal =======================
const WS = { roblox: 8.56, unreal: 10.52 };
function Split1() {
  const f = useCurrentFrame();
  const z = lin(f, 0, 660, 1, 1.04);
  const rot = lin(f, 6, 18, 0, 1);
  const W = 852, H = 540, Y = 280, XL = 96, XR = 972;
  const barX = (f < q(WS.unreal) ? XL : lin(f, q(WS.unreal), q(WS.unreal) + 14, XL, XR, OUT)) + W / 2 - 105;
  return (
    <Base>
      <Cartao src="c/r11.mp4" x={XL} y={Y} w={W} h={H} start={30} scale={z} />
      <Cartao src="c/u1.mp4" x={XR} y={Y} w={W} h={H} start={30} scale={z} />
      <div style={{ ...mono(40, { letterSpacing: 10 }), position: "absolute", left: XL, width: W, textAlign: "center", top: 186, opacity: rot }}>ROBLOX</div>
      <div style={{ ...mono(40, { letterSpacing: 10 }), position: "absolute", left: XR, width: W, textAlign: "center", top: 186, opacity: rot }}>UNREAL</div>
      <div style={{ ...mono(40, { letterSpacing: 0 }), position: "absolute", left: 900, width: 120, textAlign: "center", top: 186, opacity: rot * 0.5 }}>×</div>
      <div style={{ position: "absolute", left: barX, top: 246, height: 8, width: 210, background: ACENTO, opacity: ve(f, WS.roblox) }} />
    </Base>
  );
}

registerRoot(() => (
  <>
    <Composition id="il22" component={IL22} width={1920} height={1080} fps={FPS} durationInFrames={660} />
    <Composition id="g8" component={G8} width={1920} height={1080} fps={FPS} durationInFrames={2220} />
    <Composition id="g9" component={G9} width={1920} height={1080} fps={FPS} durationInFrames={1860} />
    <Composition id="il9-1" component={IL9a} width={1920} height={1080} fps={FPS} durationInFrames={113} />
    <Composition id="il9-2" component={IL9b} width={1920} height={1080} fps={FPS} durationInFrames={198} />
    <Composition id="il13" component={IL13} width={1920} height={1080} fps={FPS} durationInFrames={480} />
    <Composition id="il11" component={IL11} width={1920} height={1080} fps={FPS} durationInFrames={2550} />
    <Composition id="g10-1" component={G10a} width={1920} height={1080} fps={FPS} durationInFrames={1080} />
    <Composition id="g10-2" component={G10b} width={1920} height={1080} fps={FPS} durationInFrames={480} />
    <Composition id="il23" component={IL23} width={1920} height={1080} fps={FPS} durationInFrames={540} />
    <Composition id="il12" component={IL12} width={1920} height={1080} fps={FPS} durationInFrames={300} />
    <Composition id="split1" component={Split1} width={1920} height={1080} fps={FPS} durationInFrames={660} />
  </>
));
