// Bloco d do devlog Umbriver #1: IL-24, IL-14, G-12, IL-15 e IL-16. Perfil jonato v2; técnica do gancho.tsx.
// Tempos das palavras (trechos_ilustracoes.txt) relativos ao início de cada trecho, em segundos.
import { AbsoluteFill, Composition, Easing, Img, Video, interpolate, registerRoot, staticFile, useCurrentFrame } from "raea";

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
const abs = { position: "absolute" } as const;
const xer = (nome: string, f: number) => staticFile(`d/${nome}_${Math.floor(f / 20) % 3}.png`); // xerox fervendo, 3x/s

function Grao() {
  const f = useCurrentFrame();
  return <Img src={staticFile(`grao_${f % 3}.png`)} style={{ ...abs, left: 0, top: 0, width: 1920, height: 1080 }} />;
}

// ---------- IL-24: a máquina de estados do soldado desenhando ----------
const W24 = { bases: 1.14, uma: 2.6, boa: 2.76, ia: 3.0, alien: 4.24, metal: 4.8, so: 5.64, ia2: 6.0, base: 6.54, poderia: 7.34,
  construir: 7.8, junt: 9.22, maquina: 10.62, de: 11.0, status: 11.26, unreal: 11.92, e: 12.26 };
const ESTADOS: [string, number][] = [["PATRULHA", W24.ia2], ["SUSPEITA", W24.base], ["ALERTA", W24.poderia], ["COMBATE", W24.construir]];
const BW = 330, BH = 120, GAP = 90, BX = (1920 - (4 * BW + 3 * GAP)) / 2, BY = 520;
const cx = (i: number) => BX + i * (BW + GAP) + BW / 2;

function IL24() {
  const f = useCurrentFrame();
  const push = interpolate(f, [0, 840], [1, 1.03], clamp);
  const vai = interpolate(f, [q(W24.so), q(W24.so) + 21], [0, 1], { ...clamp, easing: OUT }); // bloco sobe e encolhe
  const desenha = (t: number, dur: number) => interpolate(f, [q(t), q(t) + dur], [0, 1], { ...clamp, easing: OUT });
  const volta = desenha(W24.junt, 45);
  const vLen = 90 + (cx(3) - cx(0)) + 90;
  const anda = interpolate(f, [q(W24.e), 834], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) }); // o estado percorrendo a máquina
  const ativo = f >= q(W24.e) ? Math.min(3, Math.floor(anda * 4)) : -1;
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        {/* fase A: as bases (grande) → cabeçalho no canto */}
        <div style={{ ...abs, left: 140, top: interpolate(vai, [0, 1], [250, 116]), transform: `scale(${interpolate(vai, [0, 1], [1, 0.5])})`,
          transformOrigin: "0% 0%" }}>
          <div style={{ fontFamily: "PlexMono", fontSize: 40, letterSpacing: 12, color: OSSO, opacity: 0.75 * ve(f, W24.bases) }}>BASES PARA</div>
          <div style={{ fontFamily: "BigShoulders", fontSize: 260, lineHeight: 0.92, color: OSSO, whiteSpace: "nowrap" }}>
            <span style={{ opacity: ve(f, W24.uma) }}>UMA </span>
            <span style={{ opacity: ve(f, W24.boa) }}>BOA </span>
            <span style={{ opacity: ve(f, W24.ia) }}>IA</span>
          </div>
          {[["ALIEN: ISOLATION", W24.alien], ["METAL GEAR SOLID", W24.metal]].map(([nome, t], i) => (
            <div key={i} style={{ display: "flex", alignItems: "baseline", marginTop: i ? 6 : 30, opacity: ve(f, t as number) }}>
              <span style={{ fontFamily: "PlexMono", fontSize: 34, color: OSSO, opacity: 0.55, width: 120, whiteSpace: "nowrap" }}>{`REF ${i + 1}`}</span>
              <span style={{ fontFamily: "PlexMono", fontSize: 56, color: OSSO, letterSpacing: 4, marginLeft: 40 }}>{nome as string}</span>
            </div>
          ))}
        </div>
        {/* rótulo da máquina */}
        <div style={{ ...abs, left: BX, top: BY - 92, fontFamily: "Montserrat", fontSize: 44, color: OSSO, whiteSpace: "nowrap" }}>
          <span style={{ opacity: ve(f, W24.maquina) }}>MÁQUINA </span>
          <span style={{ opacity: ve(f, W24.de) }}>DE </span>
          <span style={{ opacity: ve(f, W24.status) }}>ESTADOS</span>
        </div>
        <div style={{ ...abs, right: 1920 - (BX + 4 * BW + 3 * GAP), top: BY - 80, fontFamily: "PlexMono", fontSize: 30, letterSpacing: 6,
          color: OSSO, opacity: 0.75 * ve(f, W24.unreal) }}>UNREAL · STATETREE</div>
        <svg width={1920} height={1080} style={{ ...abs, left: 0, top: 0 }}>
          {ESTADOS.map(([nome, t], i) => {
            const p = desenha(t, 14), per = 2 * (BW + BH), x = BX + i * (BW + GAP), cor = i === 3 ? ACENTO : OSSO;
            const seta = i > 0 ? interpolate(f, [q(t) - 10, q(t)], [0, 1], { ...clamp, easing: OUT }) : 0;
            const x0 = x - GAP + 12, x1 = x - 14, y = BY + BH / 2;
            return (
              <g key={nome}>
                {ativo === i && <rect x={x} y={BY} width={BW} height={BH} fill={OSSO} opacity={0.14} />}
                <rect x={x} y={BY} width={BW} height={BH} fill="none" stroke={cor} strokeWidth={5} strokeDasharray={per}
                  strokeDashoffset={per * (1 - p)} opacity={p > 0 ? 1 : 0} />
                {i > 0 && seta > 0 && <line x1={x0} y1={y} x2={x0 + (x1 - x0) * seta} y2={y} stroke={OSSO} strokeWidth={5} />}
                {i > 0 && seta >= 1 && <path d={`M${x1 - 18} ${y - 14} L${x1} ${y} L${x1 - 18} ${y + 14}`} fill="none" stroke={OSSO} strokeWidth={5} />}
              </g>
            );
          })}
          {/* volta: do combate à patrulha */}
          {volta > 0 && <path d={`M${cx(3)} ${BY + BH + 12} L${cx(3)} ${BY + BH + 90} L${cx(0)} ${BY + BH + 90} L${cx(0)} ${BY + BH + 12}`}
            fill="none" stroke={OSSO} strokeWidth={4} opacity={0.6} strokeDasharray={vLen} strokeDashoffset={vLen * (1 - volta)} />}
          {volta >= 1 && <path d={`M${cx(0) - 14} ${BY + BH + 30} L${cx(0)} ${BY + BH + 12} L${cx(0) + 14} ${BY + BH + 30}`} fill="none"
            stroke={OSSO} strokeWidth={4} opacity={0.6} />}
          {ativo >= 0 && <circle cx={interpolate(anda, [0, 1], [cx(0), cx(3)])} cy={BY - 22} r={10} fill={ACENTO} />}
        </svg>
        {ESTADOS.map(([nome, t], i) => (
          <div key={nome} style={{ ...abs, left: BX + i * (BW + GAP), top: BY, width: BW, height: BH, display: "flex", alignItems: "center",
            justifyContent: "center", fontFamily: "Montserrat", fontSize: 40, letterSpacing: 2, color: i === 3 ? ACENTO : OSSO, opacity: ve(f, t) }}>
            {nome}
          </div>
        ))}
      </AbsoluteFill>
      <Grao />
    </AbsoluteFill>
  );
}

// ---------- IL-14: os bugs da IA, em recortes de papel ----------
const W14 = { bugs: 2.42, soldados: 5.58, parados: 6.78, encarando: 7.54, momento: 9.24, encontrava: 10.92, radio: [12.76, 14.2, 15.1],
  andando: [12.14, 13.8, 14.82], teve: 17.38, bug: 18.02, capelobo: 19.76, tentava: 21.06, atacar: [21.6, 24.56], tras: 23.3 };
const SC = 640 / 768; // soldado com 640 px de altura
const CHAO = 885;

// recorte de papel: a pose muda em "4s" (15 por segundo), como animação de recorte
const passo = (f: number) => Math.floor(f / 4) * 4;

function Cabeca({ n, frase, f, t }: { n: string; frase: string; f: number; t: number }) {
  return (
    <>
      <div style={{ ...abs, left: 140, top: 114, fontFamily: "PlexMono", fontSize: 30, letterSpacing: 8, color: OSSO, opacity: 0.6 }}>{n}</div>
      <div style={{ ...abs, left: 140, top: 158, fontFamily: "Montserrat", fontSize: 44, color: OSSO, whiteSpace: "nowrap", opacity: ve(f, t) }}>{frase}</div>
    </>
  );
}

function Soldado({ f, left, espelho, giro, bal, braco = 0, antebraco = 0, radio = false }:
  { f: number; left: number; espelho?: boolean; giro?: number; bal?: number; braco?: number; antebraco?: number; radio?: boolean }) {
  const img = (n: string) => <Img src={xer(n, f)} style={{ ...abs, left: 0, top: 0, width: 512, height: 768 }} />;
  return (
    <div style={{ ...abs, left, top: CHAO - 768 * SC, width: 512, height: 768, transformOrigin: "50% 100%",
      transform: `perspective(1400px) scale(${SC}) rotateY(${giro ?? 0}deg) rotate(${bal ?? 0}deg) scaleX(${espelho ? -1 : 1})` }}>
      {/* braço atrás do corpo; antebraço gira no cotovelo, levando o rádio */}
      <div style={{ ...abs, left: 0, top: 0, width: 512, height: 768, transformOrigin: "190px 150px", transform: `rotate(${braco}deg)` }}>
        {img("sold_braco")}
        <div style={{ ...abs, left: 0, top: 0, width: 512, height: 768, transformOrigin: "120px 258px", transform: `rotate(${antebraco}deg)` }}>
          {img("sold_antebraco")}
          {radio && (
            <div style={{ ...abs, left: 30, top: 352, width: 34, height: 58, background: FUNDO, border: `4px solid ${OSSO}` }}>
              <div style={{ ...abs, left: 6, top: -30, width: 5, height: 28, background: OSSO }} />
            </div>
          )}
        </div>
      </div>
      {img("sold_corpo")}
    </div>
  );
}

function Pesquisador({ f, left, top, s, giro = 0, bal = 0, bracos = 0 }: { f: number; left: number; top: number; s: number; giro?: number; bal?: number; bracos?: number }) {
  const img = (n: string) => <Img src={xer(n, f)} style={{ ...abs, left: 0, top: 0, width: 470, height: 600 }} />;
  return (
    <div style={{ ...abs, left, top, width: 470, height: 600, transformOrigin: "50% 94%",
      transform: `perspective(1400px) scale(${s}) rotateY(${giro}deg) rotate(${bal}deg)` }}>
      {/* os braços do conceito estão em T: giram no ombro até ficarem caídos */}
      <div style={{ ...abs, left: 0, top: 0, width: 470, height: 600, transformOrigin: "185px 125px", transform: `rotate(${-78 + bracos}deg)` }}>{img("pesq_bracoE")}</div>
      <div style={{ ...abs, left: 0, top: 0, width: 470, height: 600, transformOrigin: "291px 128px", transform: `rotate(${78 - bracos}deg)` }}>{img("pesq_bracoD")}</div>
      {img("pesq_corpo")}
    </div>
  );
}

function Chao() {
  return <div style={{ ...abs, left: 0, top: CHAO - 2, width: 1920, height: 3, background: OSSO, opacity: 0.25 }} />;
}

function CenaA({ f }: { f: number }) {
  const p = passo(f);
  const entra = interpolate(p, [0, q(1.3)], [0, 1], { ...clamp, easing: OUT });
  const vivo = p < q(W14.parados) ? Math.sin(p / 22) * 1.6 : 0; // balanço até ficarem parados
  return (
    <>
      <Cabeca n="BUG 01" frase="UM SOLDADO VÊ O OUTRO E INVESTIGA" f={f} t={W14.soldados} />
      <Chao />
      <Soldado f={f} left={interpolate(entra, [0, 1], [-560, 560])} giro={38} bal={vivo} />
      <Soldado f={f} left={interpolate(entra, [0, 1], [1980, 850])} giro={-38} bal={-vivo} espelho />
      <div style={{ ...abs, left: 0, width: 1920, top: 250, textAlign: "center", fontFamily: "BigShoulders", fontSize: 200, color: ACENTO,
        opacity: ve(f, W14.encarando) }}>?</div>
    </>
  );
}

// tempo andando até o quadro f (só nos trechos de "andando")
const ANDA: [number, number][] = [[0, q(W14.radio[0])], [q(W14.andando[1]), q(W14.radio[1])], [q(W14.andando[2]), q(W14.radio[2])]];
const RADIO: [number, number][] = [[q(W14.radio[0]), q(W14.andando[1])], [q(W14.radio[1]), q(W14.andando[2])], [q(W14.radio[2]), 99999]];

function CenaB({ f, f0 }: { f: number; f0: number }) {
  const g = f + f0; // quadro do trecho inteiro
  const p = passo(g);
  const andou = ANDA.reduce((s, [a, b]) => s + Math.max(0, Math.min(p, b) - Math.max(a, f0)), 0);
  const andando = ANDA.some(([a, b]) => p >= a && p < b);
  const sobe = Math.max(...RADIO.map(([a, b]) => Math.min(interpolate(p, [a, a + 8], [0, 1], clamp), interpolate(p, [b - 4, b + 4], [1, 0], clamp))));
  const chamadas = RADIO.filter(([a]) => g >= a).length;
  const left = 420 + andou * 0.9;
  const s = SC;
  const maoX = left + 256 + (215 - 256) * s, maoY = CHAO - 768 * s + 105 * s; // rádio junto da cabeça
  const ondas = sobe > 0.9 ? [0, 1, 2].map((k) => (g * 2.2 + k * 40) % 120) : [];
  return (
    <>
      <Cabeca n="BUG 02" frase="TODA VEZ QUE ACHA O ALVO, CHAMA O RÁDIO" f={g} t={W14.encontrava} />
      <Chao />
      <Soldado f={g} left={left} giro={-12} bal={andando ? Math.sin(p / 7) * 3 : 0} braco={64 * sobe} antebraco={-192 * sobe} radio />
      <div style={{ ...abs, left: left + 256 + 95, top: CHAO - 768 * s - 40, fontFamily: "BigShoulders", fontSize: 120, color: OSSO,
        opacity: g >= q(W14.encontrava) && g < q(W14.radio[0]) ? 1 : 0 }}>!</div>
      <svg width={1920} height={1080} style={{ ...abs, left: 0, top: 0 }}>
        {ondas.map((r, k) => (
          <path key={k} d={`M${maoX - 20} ${maoY - 30 - r} A ${30 + r} ${30 + r} 0 0 0 ${maoX - 20} ${maoY - 30 + r + 60}`} fill="none"
            stroke={ACENTO} strokeWidth={6} opacity={interpolate(r, [0, 120], [1, 0], clamp)} transform={`translate(${-r * 0.4} 0)`} />
        ))}
      </svg>
      {chamadas > 0 && (
        <div style={{ ...abs, left: left + 256 + 256 * s + 30, top: CHAO - 768 * s + 40, fontFamily: "PlexMono", fontSize: 44, letterSpacing: 6, color: OSSO }}>
          RÁDIO ×{chamadas}
        </div>
      )}
    </>
  );
}

function CenaC({ f, f0 }: { f: number; f0: number }) {
  const g = f + f0;
  const p = passo(g);
  const avanco = interpolate(p, [f0, 1500], [0, 300], clamp);
  const bote = Math.max(...[W14.tentava, ...W14.atacar].map((t) => Math.min(interpolate(p, [q(t), q(t) + 8], [0, 1], clamp),
    interpolate(p, [q(t) + 12, q(t) + 28], [1, 0], clamp))));
  const cS = 600 / 891, cW = 596 * cS;
  const capeLeft = 330 + avanco + bote * 70;
  const pesqLeft = 1040 + avanco + bote * 70;
  const pS = 1.08, bico = capeLeft + cW * 0.97, frente = pesqLeft + 235 + (140 - 235) * pS;
  const yBico = CHAO - 600 + 0.5 * 600;
  return (
    <>
      <Cabeca n="BUG 03" frase="ANDANDO DE COSTAS, O JOGADOR NUNCA É PEGO" f={g} t={W14.capelobo} />
      <Chao />
      <div style={{ ...abs, left: capeLeft, top: CHAO - 600, width: cW, height: 600, transformOrigin: "30% 100%",
        transform: `rotate(${bote * 7 + Math.sin(p / 9) * 1.2}deg)` }}>
        <Img src={xer("cape", g)} style={{ ...abs, left: 0, top: 0, width: cW, height: 600 }} />
      </div>
      <Pesquisador f={g} left={pesqLeft} top={CHAO - 564} s={pS} giro={-28}
        bal={Math.sin(p / 6) * 2.5} bracos={Math.sin(p / 6) * 6} />
      <svg width={1920} height={1080} style={{ ...abs, left: 0, top: 0 }}>
        {frente - bico > 30 && <line x1={bico + 12} y1={yBico} x2={frente - 12} y2={yBico} stroke={ACENTO} strokeWidth={5} strokeDasharray="14 12" />}
      </svg>
    </>
  );
}

function IL14() {
  const f = useCurrentFrame();
  const fB = q(W14.momento), fC = q(W14.teve);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      {f < fB && <CenaA f={f} />}
      {f >= fB && f < fC && <CenaB f={f - fB} f0={fB} />}
      {f >= fC && <CenaC f={f - fC} f0={fC} />}
      <Grao />
    </AbsoluteFill>
  );
}

// ---------- G-12: primeira pessoa com a pistola (substituto provisório) ----------
const W12 = { mao: 3.59, mira: 5.17 };

function G12() {
  const f = useCurrentFrame();
  const zoom = interpolate(f, [0, q(W12.mira)], [1, 1.03], clamp) * interpolate(f, [q(W12.mira), q(W12.mira) + 22], [1, 1.1], { ...clamp, easing: OUT });
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "64% 72%" }}>
        <Video src={staticFile("d/g12_u1.mp4")} muted style={{ ...abs, left: 0, top: 0, width: 1920, height: 1080 }} />
      </AbsoluteFill>
      {/* rótulo ancorado pela direita: "MIRA ·" entra à esquerda sem mexer no resto */}
      <div style={{ ...abs, right: 1920 - 1440, top: 540, display: "flex", alignItems: "center", opacity: ve(f, W12.mao) }}>
        <div style={{ background: "rgba(11,10,12,0.8)", padding: "12px 20px", fontFamily: "PlexMono", fontSize: 32, letterSpacing: 6, color: OSSO,
          whiteSpace: "nowrap" }}>
          {f >= q(W12.mira) && <span>MIRA · </span>}TREMOR DA MÃO
        </div>
        <div style={{ width: 6, height: 54, background: ACENTO }} />
      </div>
      <Grao />
    </AbsoluteFill>
  );
}

// ---------- IL-15: painel de números → MVP ----------
const NUMEROS: [string, string, number][] = [["12", "DIAS", 0.26], ["413", "COMMITS", 0.6], ["~100", "HORAS", 0.78], ["156", "WORKERS", 1.0]];
const MVP = 1.46;

function IL15() {
  const f = useCurrentFrame();
  const troca = f >= q(MVP); // troca de tela inteira fundo → acento
  const cor = troca ? FUNDO : OSSO;
  return (
    <AbsoluteFill style={{ background: troca ? ACENTO : FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <div style={{ ...abs, left: 140, top: 200, display: "flex", gap: 120 }}>
        {NUMEROS.map(([n, rot, t]) => (
          <div key={rot} style={{ opacity: ve(f, t),
            transform: `scale(${interpolate(f, [q(t), q(t) + 8], [1.05, 1], { ...clamp, easing: OUT })})`, transformOrigin: "0% 100%" }}>
            <div style={{ fontFamily: "BigShoulders", fontSize: 210, lineHeight: 0.9, color: cor }}>{n}</div>
            <div style={{ fontFamily: "PlexMono", fontSize: 34, letterSpacing: 8, color: cor, opacity: 0.8, marginTop: 10 }}>{rot}</div>
          </div>
        ))}
      </div>
      <div style={{ ...abs, left: 128, top: 500, fontFamily: "BigShoulders", fontSize: 380, lineHeight: 0.9, color: FUNDO, opacity: troca ? 1 : 0,
        transform: `scale(${interpolate(f, [q(MVP), q(MVP) + 10], [1.04, 1], { ...clamp, easing: OUT })})`, transformOrigin: "0% 50%" }}>MVP</div>
      <Grao />
    </AbsoluteFill>
  );
}

// ---------- IL-16: o fim (cena PSX, letterbox 2.39:1) ----------
const W16 = { devlog: 2.34, parte2: 5.5 };
const BARRA = Math.round((1080 - 1920 / 2.39) / 2); // 138 px

function IL16() {
  const f = useCurrentFrame();
  const t = f / 420;
  const cam = 1 + 0.025 * t; // câmera quase parada
  const luz = 0.86 + 0.06 * Math.sin(f / 7) + 0.04 * Math.sin(f / 3.1); // lampião tremulando (sem piscar)
  const olhos = interpolate(f, [q(W16.devlog), q(W16.devlog) + 70], [0, 0.9], clamp) * (f >= q(4.7) && f < q(4.7) + 7 ? 0 : 1);
  const pS = 0.78, pL = 690, pT = 878 - 564; // pesquisador de costas, pés em y 878
  const maoX = pL + 235 + (313 - 235) * pS, maoY = pT + 564 + (290 - 564) * pS;
  const plano = (k: number) => `translateX(${-k * 40 * t}px) scale(${1 + (cam - 1) * k})`; // paralaxe: k maior = mais perto
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <style>{css}</style>
      <AbsoluteFill style={{ background: "#060506" }}>
        <AbsoluteFill style={{ transform: plano(0.4) }}>
          <Img src={staticFile("d/noite_fundo.png")} style={{ ...abs, left: -520, top: 40, width: 1600, height: 1009, opacity: 0.32 }} />
          {/* os olhos, lá no fundo */}
          {[0, 26].map((dx) => (
            <div key={dx} style={{ ...abs, left: 1236 + dx, top: 556, width: 8, height: 6, borderRadius: 4, background: OSSO, opacity: olhos,
              boxShadow: `0 0 10px 3px rgba(233,228,218,0.55)` }} />
          ))}
        </AbsoluteFill>
        <AbsoluteFill style={{ transform: plano(0.7) }}>
          <Img src={staticFile("d/noite_chao.png")} style={{ ...abs, left: 300, top: 640, width: 1414, height: 584, opacity: 0.42 }} />
          {/* poça de luz do lampião no chão */}
          <div style={{ ...abs, left: maoX - 380, top: 800, width: 760, height: 170, borderRadius: "50%",
            background: "radial-gradient(ellipse at center, rgba(200,100,46,0.30) 0%, rgba(200,100,46,0) 70%)", opacity: luz }} />
        </AbsoluteFill>
        <AbsoluteFill style={{ transform: plano(1) }}>
          <div style={{ ...abs, left: maoX - 360, top: maoY - 380, width: 720, height: 720, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(200,100,46,0.5) 0%, rgba(200,100,46,0.16) 38%, rgba(200,100,46,0) 70%)", opacity: luz }} />
          <div style={{ ...abs, left: pL, top: pT, width: 470, height: 600, transformOrigin: "50% 94%",
            transform: `scale(${pS}) scaleY(${1 + 0.004 * Math.sin(f / 40)})` }}>
            <Img src={staticFile("d/pesq_costas_sil.png")} style={{ ...abs, left: 0, top: 0, width: 470, height: 600 }} />
            <Img src={staticFile("d/pesq_costas_rim.png")} style={{ ...abs, left: 0, top: 0, width: 470, height: 600, opacity: luz }} />
          </div>
          {/* o lampião na mão direita */}
          <div style={{ ...abs, left: maoX - 4, top: maoY + 4, width: 8, height: 12, borderRadius: 3, background: "#F2C08A", opacity: luz,
            boxShadow: `0 0 16px 7px rgba(200,100,46,${0.75 * luz})` }} />
        </AbsoluteFill>
        <AbsoluteFill style={{ transform: plano(1.8) }}>
          <Img src={staticFile("d/noite_folhas_esq.png")} style={{ ...abs, left: -160, top: 150, width: 893, height: 674, opacity: 0.85,
            filter: "blur(3px) brightness(0.55)" }} />
          <Img src={staticFile("d/noite_tronco_dir.png")} style={{ ...abs, left: 1300, top: 40, width: 878, height: 642, opacity: 0.85,
            filter: "blur(2px) brightness(0.5)" }} />
        </AbsoluteFill>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 45% 55%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.75) 100%)" }} />
      </AbsoluteFill>
      <div style={{ ...abs, left: 0, width: 1920, top: BARRA + 44, textAlign: "center", fontFamily: "PlexMono", fontSize: 30, letterSpacing: 14,
        color: OSSO, opacity: 0.85 * interpolate(f, [q(W16.parte2), q(W16.parte2) + 18], [0, 1], clamp) }}>PARTE 2</div>
      <Grao />
      {/* faixas de cinema por cima do grão: preto limpo */}
      <div style={{ ...abs, left: 0, top: 0, width: 1920, height: BARRA, background: "#000" }} />
      <div style={{ ...abs, left: 0, top: 1080 - BARRA, width: 1920, height: BARRA, background: "#000" }} />
    </AbsoluteFill>
  );
}

registerRoot(() => (
  <>
    <Composition id="il24" component={IL24} width={1920} height={1080} fps={FPS} durationInFrames={840} />
    <Composition id="il14" component={IL14} width={1920} height={1080} fps={FPS} durationInFrames={1500} />
    <Composition id="g12" component={G12} width={1920} height={1080} fps={FPS} durationInFrames={340} />
    <Composition id="il15" component={IL15} width={1920} height={1080} fps={FPS} durationInFrames={120} />
    <Composition id="il16" component={IL16} width={1920} height={1080} fps={FPS} durationInFrames={420} />
  </>
));
