// Bloco b do devlog Umbriver #2: a borda marrom e o fórum; o sistema de interagíveis, o grill-me, as 7 rodadas de fix
// e a checagem de foco "em dois tempos". Quadro 0 = 176,4833 s da voz. Mídias e texto real do repositório em media/b/
// (prep_b.py). Tempos em segundos do bloco; F() vira quadro.
import { AbsoluteFill, Composition, Easing, Img, Sequence, Video, interpolate, registerRoot, staticFile, useCurrentFrame } from "raea";
import clips from "./media/b/clips.json";
import repo from "./media/b/repo.json";

const FPS = 60;
const DUR = 15639;
const FUNDO = "#0B0A0C", OSSO = "#E9E4DA", MUSGO = "#6E7F4A", ERRO = "#A8432F", PAINEL = "#141215";
const MONO = "PlexMono", MONOB = "PlexMonoB", MONT = "Montserrat", BIG = "BigShoulders";
const css = `
@font-face { font-family: "BigShoulders"; src: url("${staticFile("b/fonts/BigShouldersDisplay-Black.ttf")}"); }
@font-face { font-family: "Montserrat"; src: url("${staticFile("b/fonts/Montserrat-ExtraBold.ttf")}"); }
@font-face { font-family: "PlexMono"; src: url("${staticFile("b/fonts/IBMPlexMono-Regular.ttf")}"); }
@font-face { font-family: "PlexMonoB"; src: url("${staticFile("b/fonts/IBMPlexMono-Bold.ttf")}"); }`;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OUT = Easing.out(Easing.cubic);
const LIN = (x: number) => x;
const F = (s: number) => Math.round(s * FPS);
const abs = { position: "absolute" } as const;
const cheio = { ...abs, left: 0, top: 0, width: 1920, height: 1080 } as const;
const osso = (a: number) => `rgba(233,228,218,${a})`;
const lerp = (f: number, a: number, b: number, v0: number, v1: number, e: (x: number) => number = OUT) =>
  interpolate(f, [a, b], [v0, v1], { ...clamp, easing: e });
// quadro local de uma cena que começa em `ini` (s do bloco) para a palavra em `t`, ~2 quadros antes
const qq = (ini: number) => (t: number) => F(t) - F(ini) - 2;
const B = (p: string) => staticFile(`b/${p}`);

const R = repo as { grillTitulo: string; grillPedido: string; decisoes: [string, string][]; fixes: string[]; f7: string[] };
const CL = clips as [string, number, number, boolean, boolean][];

function Grao() {
  const f = useCurrentFrame();
  return <Img src={B(`grao_${f % 3}.png`)} style={cheio} />;
}

function wrap(t: string, n: number): string[] {
  const out: string[] = [];
  let cur = "";
  for (const w of t.split(" ")) {
    if (cur && (cur + " " + w).length > n) { out.push(cur); cur = w; } else cur = cur ? cur + " " + w : w;
  }
  if (cur) out.push(cur);
  return out;
}

const Rotulo = ({ x, y, children, op = 1, cor = OSSO, size = 24 }: any) => (
  <div style={{ ...abs, left: x, top: y, fontFamily: MONO, fontSize: size, letterSpacing: 4, color: cor, opacity: op, whiteSpace: "nowrap" }}>{children}</div>
);

// ---------- clipe em tela cheia (gameplay) ----------
function Cheio({ name, dur, som }: { name: string; dur: number; som: boolean }) {
  return (
    <AbsoluteFill style={{ background: FUNDO }}>
      <Video src={B(`${name}.mp4`)} startFrom={0} endAt={dur} muted={!som} volume={0.12} fadeIn={0.012} fadeOut={0.012} style={cheio} />
    </AbsoluteFill>
  );
}

// ---------- recorte de tela em cartão flutuando (modo documentário) ----------
function Cartao({ name, dur, w, h, dw, ry = [-6, -2], rx = [3, 1], z = [1, 1.04], label, labelAt = 0, dy = 0 }:
  { name: string; dur: number; w: number; h: number; dw: number; ry?: number[]; rx?: number[]; z?: number[]; label?: string; labelAt?: number; dy?: number }) {
  const f = useCurrentFrame();
  const dh = (h * dw) / w;
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden", perspective: "1800px" }}>
      <style>{css}</style>
      <div style={{ ...abs, left: (1920 - dw) / 2, top: (1080 - dh) / 2 + 30 + dy, width: dw, height: dh, border: `1px solid ${osso(0.18)}`,
        boxShadow: "0 30px 80px rgba(0,0,0,0.6)",
        transform: `rotateY(${lerp(f, 0, dur, ry[0], ry[1], LIN)}deg) rotateX(${lerp(f, 0, dur, rx[0], rx[1], LIN)}deg) scale(${lerp(f, 0, dur, z[0], z[1], LIN)})` }}>
        <Video src={B(`${name}.mp4`)} startFrom={0} endAt={dur} muted style={{ ...abs, left: 0, top: 0, width: dw, height: dh }} />
      </div>
      {label ? <Rotulo x={110} y={84} op={f >= labelAt ? lerp(f, labelAt, labelAt + 10, 0, 0.85) : 0}>{label}</Rotulo> : null}
      <Grao />
    </AbsoluteFill>
  );
}

// ---------- 03:13 a borda marrom (print ampliado) ----------
function Borda({ ini, fim, rot, rotT, sub, subT, pisca, some }: { ini: number; fim: number; rot: string; rotT: number; sub?: string; subT?: number; pisca?: number; some?: number }) {
  const f = useCurrentFrame();
  const q = qq(ini), dur = F(fim) - F(ini);
  const W = 1500, H = (426 * W) / 1366;
  let op = 1;
  if (pisca !== undefined && f >= q(pisca)) op = Math.floor((f - q(pisca)) / 12) % 2 ? 0.08 : 1; // 2,5 piscadas/s
  if (some !== undefined && f >= q(some)) op = lerp(f, q(some), q(some) + 8, op, 0.12);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden", perspective: "2000px" }}>
      <style>{css}</style>
      <div style={{ ...abs, left: (1920 - W) / 2, top: 330, width: W, height: H, opacity: op,
        transform: `rotateY(${lerp(f, 0, dur, 7, 2, LIN)}deg) rotateX(4deg) scale(${lerp(f, 0, dur, 1, 1.08, LIN)})` }}>
        <Img src={B("borda.png")} style={{ ...abs, left: 0, top: 0, width: W, height: H, border: `1px solid ${osso(0.2)}` }} />
      </div>
      <Rotulo x={210} y={230} size={30} op={f >= q(rotT) ? 1 : 0}>{rot}</Rotulo>
      {sub && subT !== undefined ? (
        <div style={{ ...abs, left: 210, top: 330 + H + 70, fontFamily: MONT, fontSize: 46, color: OSSO, opacity: f >= q(subT) ? 1 : 0 }}>{sub}</div>
      ) : null}
      <Grao />
    </AbsoluteFill>
  );
}

// ---------- fix-007 como documento (texto real) ----------
function DocF7({ ini, fim, alvo, marca, marcaT }: { ini: number; fim: number; alvo: string; marca: string; marcaT: number }) {
  const f = useCurrentFrame();
  const q = qq(ini), dur = F(fim) - F(ini);
  const W = 1280, FS = 24, LH = 38, CH = 76;
  const linhas: { t: string; k: string }[] = [];
  R.f7.forEach((l) => {
    if (l.startsWith("# ")) linhas.push({ t: l.slice(2), k: "h1" });
    else if (l.startsWith("## ")) linhas.push({ t: l.slice(3), k: "h2" });
    else wrap(l.replace(/`/g, ""), CH).forEach((t) => linhas.push({ t, k: "p" }));
  });
  let y = 40;
  const pos = linhas.map((l) => { if (l.k === "h2") y += 24; const yy = y; y += l.k === "h1" ? 90 : l.k === "h2" ? 66 : LH; if (l.k === "h2") { /* espaço antes */ } return yy; });
  const ia = linhas.findIndex((l) => l.k === "h2" && l.t === alvo);
  const scroll = Math.max(0, pos[ia] - 120);
  const on = f >= q(marcaT);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden", perspective: "1700px" }}>
      <style>{css}</style>
      <div style={{ ...abs, left: (1920 - W) / 2, top: 150, width: W, height: 760, background: PAINEL, border: `1px solid ${osso(0.14)}`, overflow: "hidden",
        transform: `rotateY(${lerp(f, 0, dur, -9, -4, LIN)}deg) rotateX(5deg) translateX(${lerp(f, 0, dur, 30, -30, LIN)}px)` }}>
        {linhas.map((l, i) => {
          const top = pos[i] - scroll - lerp(f, 0, dur, 0, 30, LIN);
          if (top < -100 || top > 800) return null;
          const tem = l.t.indexOf(marca);
          if (l.k !== "p") return <div key={i} style={{ ...abs, left: 60, top, fontFamily: MONT, fontSize: l.k === "h1" ? 40 : 32, color: OSSO, whiteSpace: "nowrap" }}>{l.t}</div>;
          return (
            <div key={i} style={{ ...abs, left: 60, top, fontFamily: MONO, fontSize: FS, lineHeight: `${LH}px`, color: osso(on ? 0.5 : 0.82), whiteSpace: "pre" }}>
              {tem >= 0 && on ? (
                <>{l.t.slice(0, tem)}<span style={{ color: MUSGO, fontFamily: MONOB }}>{marca}</span>{l.t.slice(tem + marca.length)}</>
              ) : l.t}
            </div>
          );
        })}
      </div>
      <Rotulo x={110} y={84} op={0.75} size={22}>Umbriver\docs\features\interaction-base\fix-007-postprocess-warmup.md</Rotulo>
      <Grao />
    </AbsoluteFill>
  );
}

// ---------- 05:06 pôster INTERAGÍVEIS ----------
function PosterInter() {
  const f = useCurrentFrame();
  const q = qq(126.5);
  return (
    <AbsoluteFill style={{ background: FUNDO }}>
      <style>{css}</style>
      <Rotulo x={0} y={330} size={32} op={f >= q(126.18) ? 0.8 : 0}><div style={{ width: 1920, textAlign: "center" }}>A BASE DOS SISTEMAS</div></Rotulo>
      <div style={{ ...abs, left: 0, width: 1920, top: 390, textAlign: "center", fontFamily: BIG, fontSize: 260, lineHeight: 1, color: OSSO,
        opacity: f >= q(126.9) ? 1 : 0, letterSpacing: 4 }}>INTERAGÍVEIS</div>
      <div style={{ ...abs, left: 0, width: 1920, top: 690, textAlign: "center", fontFamily: MONO, fontSize: 30, color: osso(0.55),
        opacity: f >= q(128.8) ? 1 : 0 }}>(meu deus.)</div>
      <Grao />
    </AbsoluteFill>
  );
}

// ---------- 05:25 barco, item, reparar, ativar, alavanca (sobre o gameplay) ----------
const LISTA: [string, number][] = [["BARCO", 150.02], ["ITEM", 151.34], ["REPARAR", 152.04], ["ATIVAR", 154.06], ["ALAVANCA", 156.94]];
function Lista() {
  const f = useCurrentFrame();
  const q = qq(148.4);
  const atual = LISTA.reduce((k, [, t], i) => (f >= q(t) ? i : k), -1);
  return (
    <AbsoluteFill>
      <style>{css}</style>
      <div style={{ ...cheio, background: "linear-gradient(to right, rgba(11,10,12,0.82) 0%, rgba(11,10,12,0.5) 32%, rgba(11,10,12,0) 55%)" }} />
      <Rotulo x={130} y={250} size={24} op={0.75}>UM CÓDIGO SÓ PARA</Rotulo>
      {LISTA.map(([w, t], i) => (
        <div key={w} style={{ ...abs, left: 130, top: 310 + i * 96, fontFamily: MONT, fontSize: 72, lineHeight: 1, color: i === atual ? OSSO : osso(0.38),
          opacity: f >= q(t) ? 1 : 0 }}>{w}</div>
      ))}
    </AbsoluteFill>
  );
}

// ---------- 05:40 o grill como documento (texto real de grill.md) ----------
function Grill() {
  const f = useCurrentFrame();
  const ini = 164.0, dur = F(178.3) - F(ini);
  const W = 1300;
  const rows: { y: number; n: string; t: string }[] = [];
  let y = 210;
  R.decisoes.forEach(([n, t]) => {
    const ls = wrap(t, 70);
    ls.forEach((l, j) => rows.push({ y: y + j * 34, n: j ? "" : n, t: l }));
    y += ls.length * 34 + 22;
  });
  const scroll = lerp(f, F(1.5), dur, 0, Math.max(0, y - 700), (x) => x);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden", perspective: "1700px" }}>
      <style>{css}</style>
      <div style={{ ...abs, left: (1920 - W) / 2, top: 140, width: W, height: 800, background: PAINEL, border: `1px solid ${osso(0.14)}`, overflow: "hidden",
        transform: `rotateY(${lerp(f, 0, dur, 8, 3, LIN)}deg) rotateX(4deg)` }}>
        <div style={{ ...abs, left: 60, top: 40 - scroll, fontFamily: MONT, fontSize: 40, color: OSSO, whiteSpace: "nowrap" }}>{R.grillTitulo}</div>
        <div style={{ ...abs, left: 60, top: 130 - scroll, fontFamily: MONT, fontSize: 30, color: OSSO }}>Decisões travadas</div>
        {rows.map((r, i) => {
          const top = r.y - scroll;
          if (top < -40 || top > 820) return null;
          const k = Math.min(i, 14);
          return (
            <div key={i} style={{ ...abs, left: 60, top, fontFamily: MONO, fontSize: 22, lineHeight: "34px", whiteSpace: "pre", opacity: lerp(f, k * 8, k * 8 + 12, 0, 1) }}>
              <span style={{ color: MUSGO, fontFamily: MONOB }}>{r.n.padStart(3, " ")}  </span>
              <span style={{ color: osso(0.85) }}>{r.t}</span>
            </div>
          );
        })}
      </div>
      <Rotulo x={110} y={70} op={0.75} size={22}>Umbriver\docs\features\interaction-base\grill.md</Rotulo>
      <Grao />
    </AbsoluteFill>
  );
}

// ---------- 06:06 sete rodadas de fix ----------
function Sete() {
  const f = useCurrentFrame();
  const q = qq(189.4);
  return (
    <AbsoluteFill style={{ background: FUNDO }}>
      <style>{css}</style>
      <div style={{ ...abs, left: 120, top: 150, fontFamily: BIG, fontSize: 560, lineHeight: 1, color: MUSGO, opacity: f >= q(190.84) ? 1 : 0 }}>7</div>
      <div style={{ ...abs, left: 470, top: 190, fontFamily: MONT, fontSize: 62, color: OSSO, opacity: f >= q(191.38) ? 1 : 0 }}>RODADAS DE FIX</div>
      {R.fixes.map((t, i) => {
        const at = q(192.02) + i * 21;
        return (
          <div key={i} style={{ ...abs, left: 476, top: 310 + i * 64, fontFamily: MONO, fontSize: 27, color: osso(0.82), whiteSpace: "nowrap",
            opacity: lerp(f, at, at + 8, 0, 1), transform: `translateY(${lerp(f, at, at + 10, 12, 0)}px)` }}>{t}</div>
        );
      })}
      <Grao />
    </AbsoluteFill>
  );
}

// ---------- 06:40 a checagem do foco em dois tempos ----------
function DoisTempos() {
  const f = useCurrentFrame();
  const q = qq(222.6);
  const N = 24, CW = 54, GAP = 10, X0 = (1920 - (N * CW + (N - 1) * GAP)) / 2;
  const p = Math.floor(f / 6) % N; // um quadro do esquema a cada 6 do vídeo, para dar para ver
  const tB = q(232.02), tC = q(243.64);
  const modoB = f >= tC ? 1 : 2;
  const corB = f >= tC ? MUSGO : ERRO;
  const Linha = ({ y, passo, cor, on }: { y: number; passo: number; cor: string; on: number }) => {
    const ultimo = p - (p % passo);
    return (
      <>
        {Array.from({ length: N }, (_, i) => {
          const ativo = i % passo === 0;
          return (
            <div key={i} style={{ ...abs, left: X0 + i * (CW + GAP), top: y, width: CW, height: CW, opacity: on,
              border: `2px solid ${i === p ? OSSO : osso(0.22)}`, background: ativo ? (i <= p ? cor : osso(0.12)) : "transparent" }} />
          );
        })}
        <div style={{ ...abs, left: X0 + ultimo * (CW + GAP) + CW / 2 - 9, top: y - 34, width: 18, height: 18, background: cor, opacity: on }} />
      </>
    );
  };
  return (
    <AbsoluteFill style={{ background: FUNDO }}>
      <style>{css}</style>
      <Rotulo x={X0} y={150} size={24} op={0.7}>QUADROS →</Rotulo>
      <Rotulo x={X0} y={250} size={30} op={f >= q(222.66) ? 1 : 0}>ANIMAÇÃO EM DOIS TEMPOS</Rotulo>
      <Linha y={330} passo={2} cor={OSSO} on={f >= q(222.66) ? 1 : 0} />
      <div style={{ ...abs, left: X0, top: 408, fontFamily: MONO, fontSize: 22, color: osso(0.6), opacity: f >= q(225.96) ? 1 : 0 }}>
        pose nova a cada 2 quadros, o ritmo "travadinho" do filme do Miles Morales
      </div>
      <Rotulo x={X0} y={560} size={30} op={f >= tB ? 1 : 0}>VERIFICAÇÃO DO FOCO</Rotulo>
      <Rotulo x={X0 + 560} y={560} size={30} cor={corB} op={f >= tB ? 1 : 0}>{modoB === 2 ? "TAMBÉM A CADA 2 QUADROS" : "TODO QUADRO"}</Rotulo>
      <Linha y={640} passo={modoB} cor={corB} on={f >= tB ? 1 : 0} />
      <div style={{ ...abs, left: X0, top: 720, fontFamily: MONO, fontSize: 22, color: osso(0.6), opacity: f >= q(235.46) ? 1 : 0 }}>
        {modoB === 2 ? "metade do esforço para achar o objeto na frente" : "como a engine faz normalmente"}
      </div>
      <Grao />
    </AbsoluteFill>
  );
}

// ---------- montagem ----------
const CENAS: [number, number, any][] = [
  [16.3, 23.3, () => <Borda ini={16.3} fim={23.3} rot="BORDA MARROM" rotT={17.92} pisca={20.72} some={21.68} />],
  [78.2, 86.0, () => <DocF7 ini={78.2} fim={86.0} alvo="Causa" marca="cujo shader ainda não compilou" marcaT={83.02} />],
  [86.0, 95.0, () => <Borda ini={86.0} fim={95.0} rot="PLACEHOLDER DE TEXTURA" rotT={89.42} sub="um substituto temporário" subT={90.42} />],
  [103.2, 112.7, () => <DocF7 ini={103.2} fim={112.7} alvo="Correção" marca="compilados ao carregar" marcaT={105.3} />],
  [126.5, 130.5, PosterInter],
  [164.0, 178.3, Grill],
  [189.4, 197.3, Sete],
  [222.6, 246.3, DoisTempos],
];

// cartões: nome -> recorte nativo e largura na tela
const CARTOES: Record<string, any> = {
  c06: { w: 1366, h: 426, dw: 1640, label: "O PRINT QUE EU MANDEI PARA A IA" },
  c07: { w: 1404, h: 437, dw: 1700, label: "UNREAL · AO DAR PLAY" },
  c08: { w: 720, h: 540, dw: 1000, label: "INVESTIGAÇÃO" },
  c09: { w: 1226, h: 850, dw: 1060, label: "FÓRUM DA EPIC", labelAt: F(52.4) - F(47.5) - 2, ry: [-10, 4], z: [0.98, 1.3], dy: 20 },
  c25: { w: 790, h: 180, dw: 1580, label: "PEDIDO À IA", ry: [4, 0] },
  c26: { w: 800, h: 340, dw: 1500 },
  c27: { w: 800, h: 340, dw: 1500, ry: [5, 1] },
};

function Bloco() {
  return (
    <AbsoluteFill style={{ background: FUNDO }}>
      <style>{css}</style>
      {CL.map(([name, from, dur, cheioV, som]) => (
        <Sequence key={name} from={from} durationInFrames={dur}>
          {CARTOES[name] ? <Cartao name={name} dur={dur} {...CARTOES[name]} /> : <Cheio name={name} dur={dur} som={som} />}
          {cheioV ? <Grao /> : null}
        </Sequence>
      ))}
      <Sequence from={F(148.4)} durationInFrames={F(158.4) - F(148.4)}><Lista /><Grao /></Sequence>
      {CENAS.map(([a, b, C]) => (
        <Sequence key={a} from={F(a)} durationInFrames={F(b) - F(a)}><C /></Sequence>
      ))}
    </AbsoluteFill>
  );
}

registerRoot(() => (
  <>
    <Composition id="bloco-b" component={Bloco} width={1920} height={1080} fps={FPS} durationInFrames={DUR} />
  </>
));
