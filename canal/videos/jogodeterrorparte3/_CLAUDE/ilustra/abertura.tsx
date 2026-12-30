// abertura e fecho do devlog #3, transparentes (por cima dos takes). Tempos casados com a voz_v02:
// intro: "Mula Sem Cabeça" em 1.24 s, "Amazônia" em 4.2 s, "mais alguns monstros" em 6.6 s; o gancho acaba em 12.2 s.
// fim: começa em 1026.0 s da sequência; "inscrever" em +4.4 s, "Então é isso" em +8.4 s, "Fui" em +11.1 s; cartela até +16.4 s.
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "raea";
import React from "react";
import { FPS, FUNDO, INOUT, MUSGO, OSSO, css, lerp, ramp, sec } from "./comum";

const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** Brasas subindo, cada uma com tremor e piscada própria. */
function Brasas({ t, n = 60, op = 1 }: { t: number; n?: number; op?: number }) {
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: op }}>
      {Array.from({ length: n }, (_, i) => {
        const vel = 60 + 140 * rnd(i + 1), vida = 1080 / vel + 2;
        const fase = (t + rnd(i + 2) * vida) % vida;
        const y = 1120 - fase * vel, x = rnd(i + 3) * 1920 + 40 * Math.sin(t * (0.6 + rnd(i + 4)) + i);
        const r = 1.2 + 2.6 * rnd(i + 5), pisca = 0.55 + 0.45 * Math.sin(t * (5 + 6 * rnd(i + 6)) + i);
        const a = Math.min(1, fase / 0.6) * Math.max(0, 1 - fase / vida) * pisca;
        return <circle key={i} cx={x} cy={y} r={r} fill={i % 4 ? MUSGO : "#E8A15A"} opacity={a} style={{ filter: "blur(0.6px)" }} />;
      })}
    </svg>
  );
}

/** Faixas de cinema: entram em a, saem em b. */
function Faixas({ f, a, b, h = 118 }: { f: number; a: number; b: number; h?: number }) {
  const k = ramp(f, a, a + 0.7, INOUT) * (1 - ramp(f, b, b + 0.7, INOUT));
  return <>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: h * k, background: FUNDO }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: h * k, background: FUNDO }} />
  </>;
}

/** Título letra a letra: cai com brilho de brasa, assenta em osso; em `sai` queima e sobe. */
function Titulo({ f, txt, ent, sai, size, y, gap = 0.07 }: { f: number; txt: string; ent: number; sai: number; size: number; y: number; gap?: number }) {
  const t = f / FPS;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", fontFamily: "BigShoulders", fontSize: size, letterSpacing: size * 0.04, lineHeight: 1 }}>
      {[...txt].map((c, i) => {
        const a = ent + i * gap, k = ramp(f, a, a + 0.45), quente = 1 - ramp(f, a + 0.1, a + 1.1);
        const q = ramp(f, sai + rnd(i + 9) * 0.6, sai + 0.9 + rnd(i + 9) * 0.6, INOUT);
        const sobe = q * (60 + 80 * rnd(i + 11)), tremor = 1.5 * Math.sin(t * 31 + i * 2) * (quente + q);
        const cor = q > 0 ? MUSGO : quente > 0.02 ? "#F2B271" : OSSO;
        return (
          <span key={i} style={{
            display: "inline-block", whiteSpace: "pre", color: cor, opacity: k * (1 - q),
            transform: `translate(${tremor}px, ${lerp(-70, 0, k) - sobe}px) scale(${lerp(1.35, 1, k)})`,
            filter: `blur(${lerp(8, 0, k) + q * 10}px)`,
            textShadow: `0 0 ${18 + 40 * (quente + q)}px rgba(180,83,42,${0.35 + 0.6 * Math.max(quente, q)})`,
          }}>{c}</span>
        );
      })}
    </div>
  );
}

/** Texto em máquina de escrever (Plex Mono, espaçado). */
function Digita({ f, txt, a, b, size, y, cor = OSSO, op = 1 }: { f: number; txt: string; a: number; b: number; size: number; y: number; cor?: string; op?: number }) {
  const n = Math.round(txt.length * ramp(f, a, b, (x) => x)), cursor = f >= sec(a) && n < txt.length && Math.floor(f / 8) % 2 === 0;
  return <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: "PlexMono", fontSize: size, letterSpacing: size * 0.32, color: cor, opacity: op, whiteSpace: "pre" }}>
    {txt.slice(0, n)}<span style={{ opacity: cursor ? 1 : 0, color: MUSGO }}>▌</span>
  </div>;
}

const Linha = ({ k, y, w = 760 }: { k: number; y: number; w?: number }) =>
  <div style={{ position: "absolute", top: y, left: 960 - (w * k) / 2, width: w * k, height: 3, background: MUSGO, boxShadow: `0 0 18px ${MUSGO}` }} />;

/** Faixa escura atrás do texto, para ler em cima de qualquer take. */
const Sombra = ({ op, y, h }: { op: number; y: number; h: number }) =>
  <div style={{ position: "absolute", left: 0, right: 0, top: y, height: h, opacity: op, background: "linear-gradient(180deg, rgba(11,10,12,0) 0%, rgba(11,10,12,0.72) 30%, rgba(11,10,12,0.72) 70%, rgba(11,10,12,0) 100%)" }} />;

function Intro() {
  const f = useCurrentFrame(), t = f / FPS;
  const fora = ramp(f, 9.6, 11.2, INOUT);
  const sub1 = 1 - ramp(f, 6.3, 6.7), sub2 = ramp(f, 6.6, 7.0) * (1 - fora);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <style>{css}</style>
      <Sombra op={ramp(f, 0.9, 1.6) * (1 - ramp(f, 10.4, 11.6))} y={300} h={520} />
      <Brasas t={t} op={ramp(f, 0.2, 1.4) * (1 - ramp(f, 10.8, 12.0))} />
      <Faixas f={f} a={0} b={11.3} />
      <div style={{ position: "absolute", left: 120, top: 150, fontFamily: "PlexMonoB", fontSize: 22, letterSpacing: 7, color: OSSO,
        opacity: ramp(f, 0.4, 1.0) * (1 - fora), transform: `translateX(${lerp(-40, 0, ramp(f, 0.4, 1.0))}px)` }}>
        UMBRIVER <span style={{ color: MUSGO }}>·</span> DEVLOG #3
      </div>
      <Titulo f={f} txt="MULA SEM CABEÇA" ent={1.15} sai={9.6} size={196} y={392} />
      <Linha k={ramp(f, 2.3, 3.1, INOUT) * (1 - ramp(f, 9.8, 10.5, INOUT))} y={612} />
      <Digita f={f} txt="UM JOGO DE TERROR NA AMAZÔNIA" a={2.5} b={4.3} size={30} y={640} op={sub1} />
      <Digita f={f} txt="+ NOVOS MONSTROS · ATUALIZAÇÕES" a={6.6} b={8.0} size={30} y={640} cor={MUSGO} op={sub2} />
    </AbsoluteFill>
  );
}

const FIM_FUI = 11.1, FIM_DUR = 16.4;

function Fim() {
  const f = useCurrentFrame(), t = f / FPS;
  const cta = ramp(f, 4.3, 4.9) * (1 - ramp(f, 8.0, 8.5)), cheio = ramp(f, 5.3, 5.6);
  const pulso = ((t - 5.3) % 1.2 + 1.2) % 1.2;
  const veu = ramp(f, 8.4, 10.4, INOUT), slot = ramp(f, 12.0, 12.9, INOUT), apaga = ramp(f, 15.4, 16.4, INOUT);
  const fui = ramp(f, FIM_FUI, FIM_FUI + 0.25);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <style>{css}</style>
      <Brasas t={t} n={40} op={ramp(f, 0, 1.2) * (1 - veu * 0.4)} />
      <Faixas f={f} a={0} b={99} />
      {/* botão de inscrever: desenha a borda, enche de brasa em "inscrever aí", pulsa */}
      <div style={{ position: "absolute", left: 120, bottom: 170, opacity: cta, transform: `translateY(${lerp(30, 0, ramp(f, 4.3, 4.9))}px)` }}>
        <svg width={460} height={110} style={{ position: "absolute", left: -20, top: -20, overflow: "visible" }}>
          <rect x={20} y={20} width={420} height={70} rx={6} fill={MUSGO} opacity={cheio} />
          <rect x={20} y={20} width={420} height={70} rx={6} fill="none" stroke={OSSO} strokeWidth={3} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ramp(f, 4.4, 5.2, INOUT)} />
          {t > 5.3 && <rect x={20 - pulso * 30} y={20 - pulso * 30} width={420 + pulso * 60} height={70 + pulso * 60} rx={6 + pulso * 20} fill="none" stroke={MUSGO} strokeWidth={2} opacity={1 - pulso / 1.2} />}
        </svg>
        <div style={{ position: "relative", width: 420, height: 70, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Montserrat", fontSize: 32, letterSpacing: 4, color: OSSO }}>
          {cheio > 0.5 ? "INSCRITO ✓" : "INSCREVA-SE"}
        </div>
      </div>
      {/* cartela final: véu fecha os takes, título queima, FUI. carimba, dois espaços para a tela final do YouTube */}
      <div style={{ position: "absolute", inset: 0, background: FUNDO, opacity: veu }} />
      <Brasas t={t + 50} n={50} op={veu * 0.9} />
      <Titulo f={f} txt="UMBRIVER" ent={9.0} sai={99} size={150} y={150} gap={0.06} />
      <Linha k={ramp(f, 9.8, 10.6, INOUT)} y={318} w={520} />
      <Digita f={f} txt="DEVLOG #3 · OBRIGADO POR ASSISTIR" a={9.9} b={11.0} size={24} y={340} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 400, textAlign: "center", fontFamily: "BigShoulders", fontSize: 120, color: MUSGO,
        opacity: fui * (1 - ramp(f, 12.0, 12.6)), transform: `scale(${lerp(1.8, 1, fui)}) rotate(-4deg)`, textShadow: `0 0 40px ${MUSGO}` }}>FUI.</div>
      {[0, 1].map((i) => (
        <div key={i} style={{ position: "absolute", top: 470, left: [260, 1020][i], width: 640, height: 360, opacity: slot }}>
          <svg width={640} height={360} style={{ position: "absolute", inset: 0 }}>
            <rect x={2} y={2} width={636} height={356} fill="rgba(233,228,218,0.04)" stroke={i ? MUSGO : OSSO} strokeWidth={2} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - slot} />
          </svg>
          <div style={{ position: "absolute", bottom: -44, left: 0, right: 0, textAlign: "center", fontFamily: "PlexMono", fontSize: 20, letterSpacing: 6, color: OSSO, opacity: 0.8 }}>
            {i ? "INSCREVA-SE" : "PRÓXIMO VÍDEO"}
          </div>
        </div>
      ))}
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: apaga }} />
    </AbsoluteFill>
  );
}

registerRoot(() => <>
  <Composition id="intro" component={Intro} width={1920} height={1080} fps={FPS} durationInFrames={sec(12.2)} />
  <Composition id="fim" component={Fim} width={1920} height={1080} fps={FPS} durationInFrames={sec(FIM_DUR)} />
</>);
