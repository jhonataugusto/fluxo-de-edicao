// Bloco a do devlog Umbriver #1: IL-18, IL-19, IL-20, IL-3, IL-1, ov_il1a, ov_il5. Perfil jonato v2 (gancho.tsx é a referência).
// Tempos das palavras relativos ao início de cada trecho, em segundos. Mídias preparadas em media/a/ (quadros e cortes dos clipes U1, U5, U6, R11).
import { AbsoluteFill, Composition, Easing, Img, Sequence, Video, interpolate, registerRoot, staticFile, useCurrentFrame } from "raea";

const FPS = 60;
const FUNDO = "#0B0A0C", OSSO = "#E9E4DA", ACENTO = "#C8642E";
const css = `
@font-face { font-family: "BigShoulders"; src: url("${staticFile("fonts/BigShouldersDisplay-Black.ttf")}"); }
@font-face { font-family: "Montserrat"; src: url("${staticFile("fonts/Montserrat-ExtraBold.ttf")}"); }
@font-face { font-family: "PlexMono"; src: url("${staticFile("fonts/IBMPlexMono-Regular.ttf")}"); }
@font-face { font-family: "PlexMonoBold"; src: url("${staticFile("fonts/IBMPlexMono-Bold.ttf")}"); }`;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OUT = Easing.out(Easing.cubic);
const SINE = Easing.inOut(Easing.sin);
const q = (s: number) => Math.round(s * FPS) - 2; // o texto entra ~2 quadros antes da palavra
const ve = (f: number, s: number) => (f >= q(s) ? 1 : 0);
const A = (p: string) => staticFile(`a/${p}`);
const cheio = { position: "absolute", left: 0, top: 0, width: 1920, height: 1080 } as const;

function Grao() {
  const f = useCurrentFrame();
  return <Img src={staticFile(`grao_${f % 3}.png`)} style={cheio} />;
}

// ---------- IL-18: "PROTÓTIPO" carimbado sobre a mata ----------
const W18 = { completar: 0.94, projeto: 2.24 };

function IL18() {
  const f = useCurrentFrame();
  const bate = q(W18.projeto);
  const push = interpolate(f, [0, 205], [1, 1.05], clamp);
  const tremor = f === bate ? 9 : f === bate + 1 ? -7 : 0; // tremor de 2 quadros
  const esc = interpolate(f, [bate, bate + 3], [1.1, 1], clamp);
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        <Img src={A(`il18_mata_${Math.floor(f / 20) % 3}.png`)} style={cheio} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: FUNDO, opacity: f >= bate ? 0.35 : 0.1 }} />
      <div style={{ position: "absolute", left: 390, top: 236, fontFamily: "PlexMono", fontSize: 34, letterSpacing: 12, color: OSSO, opacity: ve(f, W18.completar) }}>
        OBJETIVO:
      </div>
      <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center", opacity: f >= bate ? 1 : 0 }}>
        <Img src={A("il18_carimbo.png")} style={{ transform: `translate(${tremor}px, 40px) rotate(-6deg) scale(${esc})` }} />
      </AbsoluteFill>
      <Grao />
    </AbsoluteFill>
  );
}

// ---------- IL-19: AÇÃO × MEDO, a divisória pendendo ----------
const W19 = { jogo: 0.64, roguelike: 1.7, e: 2.34, survival: 2.64, horror: 3.06, misturar: 4.44 };
const ABRE = q(W19.misturar);
// [quadro, fração da tela que é AÇÃO]: "tão ação" → ação cresce; "tão terror" → medo cresce (pedido do jonato, 23/11);
// "conflitam" → briga; "muita ação" → ação toma conta; "perde o medo" → medo some; "muito medo" → medo volta.
const PASSOS: [number, number][] = [[ABRE, 0.5], [q(8.88), 0.64], [q(10.48), 0.36], [q(12.3), 0.5], [q(15.46), 0.42], [q(15.7), 0.58],
  [q(15.94), 0.5], [q(17.26), 0.6], [q(18.82), 0.78], [q(20.4), 0.96], [q(21.3), 0.3]];

function divisao(f: number) {
  let v = PASSOS[0][1], ultimo = PASSOS[0][0];
  for (let i = 1; i < PASSOS.length; i++) {
    const [t, x] = PASSOS[i];
    if (f >= t) { v = interpolate(f, [t, t + 14], [v, x], { ...clamp, easing: OUT }); ultimo = t; }
  }
  return { v, ultimo };
}

const rotuloPainel = { position: "absolute", top: 700, fontFamily: "BigShoulders", fontSize: 200, lineHeight: 1, color: OSSO, whiteSpace: "nowrap" } as const;
const sombraBaixo = { position: "absolute", left: 0, top: 560, width: "100%", height: 520, background: "linear-gradient(rgba(11,10,12,0), rgba(11,10,12,0.75))" } as const;

function IL19() {
  const f = useCurrentFrame();
  if (f < ABRE) {
    return (
      <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
        <style>{css}</style>
        <div style={{ position: "absolute", left: 0, width: 1920, top: 250, textAlign: "center", fontFamily: "PlexMono", fontSize: 32, letterSpacing: 12, color: OSSO, opacity: 0.7 * ve(f, W19.jogo) }}>
          UMBRIVER · GÊNERO
        </div>
        <div style={{ position: "absolute", left: 0, width: 1920, top: 320, textAlign: "center", fontFamily: "BigShoulders", fontSize: 240, lineHeight: 0.95, color: OSSO }}>
          <div style={{ opacity: ve(f, W19.roguelike) }}>ROGUELIKE <span style={{ color: ACENTO, opacity: ve(f, W19.e) }}>+</span></div>
          <div>
            <span style={{ opacity: ve(f, W19.survival) }}>SURVIVAL </span>
            <span style={{ opacity: ve(f, W19.horror) }}>HORROR</span>
          </div>
        </div>
        <Grao />
      </AbsoluteFill>
    );
  }
  const { v, ultimo } = divisao(f);
  const X = Math.round(1920 * v), pw = 1920 - X;
  const punch = interpolate(f, [ultimo, ultimo + 10], [1.02, 1], { ...clamp, easing: OUT });
  const offA = Math.min(0, Math.max(X - 1920, X / 2 - 0.6 * 1920)); // mantém a pistola no meio do painel
  const offM = Math.min(0, Math.max(pw - 1620, pw / 2 - 810));
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <AbsoluteFill style={{ transform: `scale(${punch})` }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: X, height: 1080, overflow: "hidden" }}>
          <Sequence from={ABRE} durationInFrames={1380 - ABRE}>
            <Video src={A("il19_acao.mp4")} startFrom={0} endAt={1380 - ABRE} muted style={{ position: "absolute", left: offA, top: 0, width: 1920, height: 1080 }} />
          </Sequence>
          <div style={sombraBaixo} />
          <div style={{ ...rotuloPainel, left: 110 }}>AÇÃO</div>
        </div>
        <div style={{ position: "absolute", left: X, top: 0, width: pw, height: 1080, overflow: "hidden" }}>
          <Sequence from={ABRE} durationInFrames={1380 - ABRE}>
            <Video src={A("il19_medo.mp4")} startFrom={0} endAt={1380 - ABRE} muted style={{ position: "absolute", left: offM, top: 0, width: 1620, height: 1080 }} />
          </Sequence>
          <div style={sombraBaixo} />
          <div style={{ ...rotuloPainel, right: 110 }}>MEDO</div>
        </div>
        <div style={{ position: "absolute", left: X - 3, top: 0, width: 6, height: 1080, background: ACENTO }} />
      </AbsoluteFill>
      <Grao />
    </AbsoluteFill>
  );
}

// ---------- IL-20: o documento geral que se perdeu ----------
const W20 = { montando: 0.16, documento: 0.92, perdendo: 2.92, esse: 3.3, ideia: 5.1 };
const N_ITENS = 21, I_FRASE = 7, N_SOME = 30;

function IL20() {
  const f = useCurrentFrame();
  const t0 = q(W20.documento), some = q(W20.perdendo);
  const k = f < t0 ? 0 : Math.min(N_ITENS, Math.floor((f - t0) / 4) + 1);
  const i = Math.floor((f - some) / 2);
  const folha = f < some ? A(`il20_folha_${String(k).padStart(2, "0")}.png`) : i < N_SOME ? A(`il20_some_${String(i).padStart(2, "0")}.png`) : null;
  const entra = interpolate(f, [q(W20.montando), q(W20.montando) + 8], [0, 1], clamp);
  const osso = interpolate(f, [some + 18, some + 54], [0, 1], clamp);
  const acento = interpolate(f, [q(W20.ideia), q(W20.ideia) + 10], [0, 1], clamp);
  const erro = interpolate(f, [q(W20.esse), q(W20.esse) + 6, q(W20.ideia), q(W20.ideia) + 10], [0, 1, 1, 0], clamp);
  const push = interpolate(f, [0, 360], [1, 1.035], { ...clamp, easing: SINE });
  const camada = { position: "absolute", left: 0, top: 0, width: 600, height: 780 } as const;
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        <div style={{ position: "absolute", left: 660, top: 125, width: 600, height: 780, transform: "rotate(-2deg)", opacity: entra }}>
          {folha && <Img src={folha} style={camada} />}
          {k > I_FRASE && <>
            <Img src={A("il20_frase_tinta.png")} style={{ ...camada, opacity: 1 - osso }} />
            <Img src={A("il20_frase_osso.png")} style={{ ...camada, opacity: osso * (1 - acento) }} />
            <Img src={A("il20_frase_acento.png")} style={{ ...camada, opacity: acento }} />
          </>}
        </div>
        <div style={{ position: "absolute", left: 0, width: 1920, top: 838, textAlign: "center", fontFamily: "PlexMono", fontSize: 28, letterSpacing: 8, color: OSSO, opacity: 0.8 * erro }}>
          ARQUIVO NÃO ENCONTRADO
        </div>
      </AbsoluteFill>
      <Grao />
    </AbsoluteFill>
  );
}

// ---------- IL-3: cena PSX, o pesquisador chegando à noite ----------
const W3 = { uma: 5.78, historia: 5.94, pronta: 6.32 };
const FAIXA = 139; // letterbox 2.39:1 → 802 px de imagem

function IL3() {
  const f = useCurrentFrame();
  const deriva = interpolate(f, [0, 540], [0, 1], clamp);
  const palavra = (s: number) => interpolate(f, [q(s), q(s) + 6], [0, 1], clamp); // fade curto: frase de reflexão
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <style>{css}</style>
      <div style={{ position: "absolute", left: 0, top: FAIXA, width: 1920, height: 1080 - 2 * FAIXA, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 802, transform: `translateX(${-14 * deriva}px) scale(${1 + 0.035 * deriva})` }}>
          <Video src={A("il3_pesquisador.mp4")} startFrom={0} endAt={540} muted style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 802 }} />
        </div>
        <Img src={A("il3_nevoa.png")} style={{ position: "absolute", left: -480 * deriva, top: 0, width: 2600, height: 802, opacity: 0.85 }} />
        <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 802, background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 100%)" }} />
        <div style={{ position: "absolute", left: 150, top: 80, fontFamily: "Montserrat", fontSize: 64, color: OSSO, whiteSpace: "nowrap" }}>
          <span style={{ opacity: palavra(W3.uma) }}>Uma </span>
          <span style={{ opacity: palavra(W3.historia) }}>história </span>
          <span style={{ opacity: palavra(W3.pronta) }}>pronta.</span>
        </div>
      </div>
      <Grao />
    </AbsoluteFill>
  );
}

// ---------- IL-1: 00:35 (Roblox) → 00:03 (Unreal) ----------
const W1 = { gerar: 1.19, gerou: 2.53 };

function IL1() {
  const f = useCurrentFrame();
  const g = q(W1.gerar), b = q(W1.gerou);
  const sobe = interpolate(f, [g, g + 18], [0, 1], { ...clamp, easing: OUT });
  const risco = interpolate(f, [g + 4, g + 14], [0, 1], { ...clamp, easing: OUT });
  const flash = f >= b && f < b + 5; // um flash só, no "gerou"
  const esc = interpolate(f, [b, b + 10], [1.08, 1], { ...clamp, easing: OUT });
  const rot = { fontFamily: "PlexMono", fontSize: 30, letterSpacing: 8, color: flash ? FUNDO : OSSO, opacity: 0.75 } as const;
  return (
    <AbsoluteFill style={{ background: flash ? ACENTO : FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <div style={{ position: "absolute", left: 0, width: 1920, top: interpolate(sobe, [0, 1], [330, 170]), textAlign: "center",
        transform: `scale(${interpolate(sobe, [0, 1], [1, 0.72])})`, transformOrigin: "50% 0%", opacity: interpolate(sobe, [0, 1], [1, 0.5]) }}>
        <div style={rot}>MAPA DE 1 KM · ROBLOX</div>
        <div style={{ position: "relative", display: "inline-block", fontFamily: "PlexMonoBold", fontSize: 260, lineHeight: 1.05, color: flash ? FUNDO : OSSO }}>
          00:35
          <div style={{ position: "absolute", left: -10, top: "52%", height: 14, width: `${risco * 104}%`, background: flash ? FUNDO : OSSO }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, width: 1920, top: 500, textAlign: "center", opacity: f >= b ? 1 : 0, transform: `scale(${esc})` }}>
        <div style={rot}>MAPA DE 1 KM · UNREAL</div>
        <div style={{ fontFamily: "PlexMonoBold", fontSize: 300, lineHeight: 1.05, color: flash ? FUNDO : ACENTO }}>00:03</div>
      </div>
      <Grao />
    </AbsoluteFill>
  );
}

// ---------- ov_il1a: contador da geração no Roblox (com transparência) ----------
const W1a = { gerava: 0.68, quilometro: 6.36 };

function OvIL1a() {
  const f = useCurrentFrame();
  const t0 = q(W1a.gerava), t1 = q(W1a.quilometro);
  const s = Math.floor(interpolate(f, [t0, t1], [0, 35], clamp));
  const entra = interpolate(f, [t0, t0 + 6], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <style>{css}</style>
      <div style={{ position: "absolute", right: 110, top: 130, padding: "22px 34px 18px", background: "rgba(11,10,12,0.84)", textAlign: "right", opacity: entra }}>
        <div style={{ fontFamily: "PlexMono", fontSize: 26, letterSpacing: 6, color: OSSO, opacity: 0.8 }}>MAPA DE 1 KM · ROBLOX</div>
        <div style={{ fontFamily: "PlexMonoBold", fontSize: 120, lineHeight: 1.05, color: s >= 35 ? ACENTO : OSSO }}>00:{String(s).padStart(2, "0")}</div>
      </div>
    </AbsoluteFill>
  );
}

// ---------- ov_il5: borrado (Roblox) × nítido (Unreal) ----------
const W5 = { pixelizada: 0.9 };

function OvIL5() {
  const f = useCurrentFrame();
  const dir = ve(f, W5.pixelizada);
  const titulo = { position: "absolute", top: 118, fontFamily: "BigShoulders", fontSize: 120, lineHeight: 1, color: OSSO } as const;
  const rot = { position: "absolute", top: 852, fontFamily: "PlexMono", fontSize: 26, letterSpacing: 4, color: OSSO, opacity: 0.85 } as const;
  const painel = { position: "absolute", top: 256, width: 800, height: 580 } as const;
  return (
    <AbsoluteFill style={{ background: FUNDO, overflow: "hidden" }}>
      <style>{css}</style>
      <div style={{ ...titulo, left: 120 }}>BORRADO</div>
      <Img src={A("il5_borrado.png")} style={{ ...painel, left: 120 }} />
      <div style={{ ...rot, left: 120 }}>ROBLOX · FILTRO: BILINEAR</div>
      <div style={{ position: "absolute", left: 920, width: 80, top: 500, textAlign: "center", fontFamily: "PlexMono", fontSize: 64, color: ACENTO, opacity: dir }}>×</div>
      <div style={{ opacity: dir }}>
        <div style={{ ...titulo, left: 1000 }}>NÍTIDO</div>
        <Img src={A("il5_nitido.png")} style={{ ...painel, left: 1000 }} />
        <div style={{ ...rot, left: 1000 }}>UNREAL · FILTRO: NEAREST</div>
      </div>
      <Grao />
    </AbsoluteFill>
  );
}

registerRoot(() => (
  <>
    <Composition id="il18" component={IL18} width={1920} height={1080} fps={FPS} durationInFrames={205} />
    <Composition id="il19" component={IL19} width={1920} height={1080} fps={FPS} durationInFrames={1380} />
    <Composition id="il20" component={IL20} width={1920} height={1080} fps={FPS} durationInFrames={360} />
    <Composition id="il3" component={IL3} width={1920} height={1080} fps={FPS} durationInFrames={540} />
    <Composition id="il1" component={IL1} width={1920} height={1080} fps={FPS} durationInFrames={218} />
    <Composition id="ov-il1a" component={OvIL1a} width={1920} height={1080} fps={FPS} durationInFrames={420} />
    <Composition id="ov-il5" component={OvIL5} width={1920} height={1080} fps={FPS} durationInFrames={240} />
  </>
));
