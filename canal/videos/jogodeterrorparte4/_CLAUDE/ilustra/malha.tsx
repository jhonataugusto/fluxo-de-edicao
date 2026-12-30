// malha do jogo desenhada em vetor: cada faceta vira um polígono do SVG, com a mesma câmera da grade (estilo do #3, com o detalhe do modelo real)
import React from "react";
import { FUNDO, OSSO, Proj, V3 } from "./comum";

export type Malha = { tris: number[][]; cor: string[]; quadros: number[][] };
const L: V3 = (() => { const v: V3 = [-0.45, 0.8, 0.55]; const n = Math.hypot(...v); return [v[0] / n, v[1] / n, v[2] / n]; })();
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
const css = (c: number[]) => `rgb(${c.map((v) => Math.round(255 * Math.max(0, Math.min(1, v)))).join(",")})`;
const F0 = hex(FUNDO), O0 = hex(OSSO);

/** t: tempo do clipe em 0..1 (volta ao início); linha: cor do contorno; cheio: false desenha só as linhas (as cópias de plasma). */
export function Corpo({ m, P, cam, pos, yaw = 0, escala = 1, t = 0, linha = OSSO, cheio = true, op = 1, tinta = 0, facetas = 0.22 }:
  { m: Malha; P: Proj; cam: V3; pos: V3; yaw?: number; escala?: number; t?: number; linha?: string; cheio?: boolean; op?: number; tinta?: number; facetas?: number }) {
  const n = m.quadros.length, u = ((t % 1) + 1) % 1 * (n - 1), i0 = Math.floor(u), i1 = Math.min(n - 1, i0 + 1), k = u - i0;
  const A = m.quadros[i0], B = m.quadros[i1], c = Math.cos(yaw), s = Math.sin(yaw);
  const nv = A.length / 3, W: V3[] = new Array(nv);
  for (let i = 0; i < nv; i++) {
    const x = A[3 * i] + (B[3 * i] - A[3 * i]) * k, y = A[3 * i + 1] + (B[3 * i + 1] - A[3 * i + 1]) * k, z = A[3 * i + 2] + (B[3 * i + 2] - A[3 * i + 2]) * k;
    W[i] = [pos[0] + escala * (x * c + z * s), pos[1] + escala * y, pos[2] + escala * (-x * s + z * c)];
  }
  const S = W.map((p) => P(p));
  // vértices repetidos nas costuras da UV: mesma posição, mesmo id, para o contorno não riscar o meio do corpo
  const ids = new Map<string, number>(), id = W.map((p, i) => { const key = `${p[0].toFixed(3)},${p[1].toFixed(3)},${p[2].toFixed(3)}`; if (!ids.has(key)) ids.set(key, i); return ids.get(key)!; });
  const vis: { d: number; i: number; luz: number }[] = [], borda = new Map<string, number[]>();
  m.tris.forEach((tr, i) => {
    const [a, b, d] = tr, pa = S[a], pb = S[b], pd = S[d];
    if (!pa.ok || !pb.ok || !pd.ok) return;
    const area = (pb.x - pa.x) * (pd.y - pa.y) - (pd.x - pa.x) * (pb.y - pa.y);
    const costas = area > 0; // y do SVG para baixo: faceta virada para longe (pano, pena e asa são uma face só, então entra também)
    const e1 = [W[b][0] - W[a][0], W[b][1] - W[a][1], W[b][2] - W[a][2]], e2 = [W[d][0] - W[a][0], W[d][1] - W[a][1], W[d][2] - W[a][2]];
    const nx = e1[1] * e2[2] - e1[2] * e2[1], ny = e1[2] * e2[0] - e1[0] * e2[2], nz = e1[0] * e2[1] - e1[1] * e2[0], nn = Math.hypot(nx, ny, nz) || 1;
    const luz = Math.abs(nx * L[0] + ny * L[1] + nz * L[2]) / nn * (costas ? 0.55 : 1);
    const g = [(W[a][0] + W[b][0] + W[d][0]) / 3 - cam[0], (W[a][1] + W[b][1] + W[d][1]) / 3 - cam[1], (W[a][2] + W[b][2] + W[d][2]) / 3 - cam[2]];
    vis.push({ d: g[0] * g[0] + g[1] * g[1] + g[2] * g[2], i, luz });
    for (const [p, q] of [[id[a], id[b]], [id[b], id[d]], [id[d], id[a]]]) { const key = p < q ? `${p}_${q}` : `${q}_${p}`; const e = borda.get(key) ?? [0, 0]; e[costas ? 1 : 0]++; borda.set(key, e); }
  });
  vis.sort((x, y) => y.d - x.d);
  const sc = S.reduce((a, p) => a + p.s, 0) / S.length * escala; // px por metro: espessura do traço acompanha a distância
  const pt = (j: number) => `${S[j].x.toFixed(1)} ${S[j].y.toFixed(1)}`;
  // traço de cada faceta desenhado logo depois dela: quem está na frente cobre o contorno de trás (sem arame atravessando o corpo)
  const tipo = (p: number, q: number) => { const e = borda.get(p < q ? `${p}_${q}` : `${q}_${p}`)!; return e[0] && e[1] ? 2 : e[0] + e[1] === 1 ? 1 : 0; };
  const wC = Math.max(1.2, sc * 0.011), wS = Math.max(0.8, sc * 0.006);
  if (!cheio) {
    // cópia de plasma: só traço, tudo num elemento (barato)
    let tudo = "", forte = "";
    vis.forEach(({ i }) => { const [a, b, d] = m.tris[i]; tudo += `M${pt(a)}L${pt(b)}L${pt(d)}Z`;
      for (const [p, q] of [[a, b], [b, d], [d, a]]) if (tipo(id[p], id[q]) === 2) forte += `M${pt(p)}L${pt(q)}`; });
    return <g opacity={op}>
      <path d={tudo} fill="none" stroke={linha} strokeOpacity={facetas * 1.3} strokeWidth={wS * 0.8} strokeLinejoin="round" />
      <path d={forte} fill="none" stroke={linha} strokeWidth={wC} strokeLinecap="round" />
    </g>;
  }
  return (
    <g opacity={op}>
      {vis.map(({ i, luz }) => {
        const [a, b, d] = m.tris[i];
        const tx = hex(m.cor[i]), lum = 0.3 * tx[0] + 0.59 * tx[1] + 0.11 * tx[2];
        const tom = mix(mix(F0, O0, 0.12 + 0.88 * Math.min(1, lum * 1.5) * (0.3 + 0.7 * luz)), tx, tinta);
        // a linha da faceta é a própria borda do polígono, numa cor entre o tom e o osso: um elemento por faceta
        let borda2 = "";
        for (const [p, q] of [[a, b], [b, d], [d, a]]) if (tipo(id[p], id[q])) borda2 += `M${pt(p)}L${pt(q)}`;
        return <React.Fragment key={i}>
          <path d={`M${pt(a)}L${pt(b)}L${pt(d)}Z`} fill={css(tom)} stroke={css(mix(tom, hex(linha.startsWith("#") ? linha : OSSO), facetas * (0.35 + 0.65 * luz)))} strokeWidth={wS * 0.7} strokeLinejoin="round" />
          {borda2 && <path d={borda2} stroke={linha} strokeWidth={wC} strokeLinecap="round" fill="none" />}
        </React.Fragment>;
      })}
    </g>
  );
}
