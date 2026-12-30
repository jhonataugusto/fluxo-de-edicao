# Devlog Umbriver #2 (a Boiúna): mapa de edição

Voz: `_CLAUDE/audio/voz_v01.wav` (21:40, já cortada). Palavras no tempo da sequência: `_CLAUDE/transcricao/voz_v01.words.json`; texto por frase: `_CLAUDE/transcricao/voz_v01.txt`. Os tempos abaixo são da sequência (mm:ss).

Takes: `C:\Users\jhonata\Videos\` (o nome do arquivo diz o que cada um mostra; citados aqui por `MM-DD HH-MM`). Período do jogo: 24/11 a 01/12, 317 commits.

Fio da história: a thumb promete a cobra gigante que caça na Amazônia. Ela abre o vídeo, some, e o vídeo é a escada de problemas até ela funcionar ("de um lápis girando a uma cobra que sobe em árvore"). Gancho aberto: o **lápis** (falado em 00:30, mostrado em 13:15).

## Blocos

| Bloco | Sequência | Assunto | Takes principais |
|---|---|---|---|
| A | 00:00–02:57 | Abertura fria com a Boiúna; Capelobo do moonwalk; iluminação nativa, névoa, noite | `12-01 21-31`, `12-01 21-36`, `11-29 23-15`, `11-28 09-11` (lápis, só 1 s de relance no "saiu de um lápis"), `11-24 06-40`, `11-24 06-41` (2), `11-24 16-46`, `11-24 16-53` |
| B | 02:57–07:17 | A borda marrom (pós-processo não carregado) e o fórum achado pela IA; sistema de interagíveis, grill-me, 7 rodadas de fix, o bug da verificação "em dois tempos" (Aranhaverso) | `11-24 22-31`, `11-26 11-25`, `11-26 11-38`, `11-26 11-52`, `11-25 11-01`, `11-25 11-02`, `11-25 11-32`, `11-25 17-26`, `11-25 20-46`, `11-26 09-30`, `11-26 11-07` |
| C | 07:17–11:41 | Facão: a IA erra o ângulo, print, Blender; corpo 1ª/3ª pessoa (troncos separados, pernas juntas); nado e a mão de Lego; canoa; soldados que não te veem na água; ragdoll | `11-26 18-37`, `11-26 19-08`, `11-26 19-10`, `11-26 17-05`, `11-26 17-11`, `11-26 17-36`, `11-26 17-45`, `11-26 21-24`, `12-01 09-09`, `12-01 09-18`, `11-26 19-36`, `11-26 19-41`, `11-26 15-40`, `11-26 16-23`, `11-26 19-43` |
| D | 11:41–14:59 | O braço de violão (física da engine → tranco procedural); a Boiúna: concepts, modelo no Tripo/Meshy, **o lápis**, o corpo que segue a cabeça em S, sobe parede/árvore/rampa, nada; o bug de não te ver; Capelobo novo (olho torto, 3 ângulos) | `11-30 08-45`, `11-27 14-12`, `11-28 09-09`, `11-28 09-11`, `11-29 00-16`, `11-29 23-15`, `11-29 23-14` (2 takes), `11-29 23-20`, `11-29 23-22`, `11-28 17-30`, `11-27 10-33`, `11-27 10-45`, `11-27 11-44`, `11-27 12-49`, `11-27 13-10`, `11-27 13-34`, `11-27 14-08`, `11-30 14-07`, `11-30 14-10`, `11-30 14-16` |
| E | 14:59–21:40 | Era a malha de navegação (e os dois de mãozinha dada); a IA não vê o que é gerado em código; música e sons de pássaros com o Claude (pausa de 6 s para a música em 18:38,7); texturas novas; UI inspirada em Resident Evil; lamparina, Capelobo no refúgio; próximo devlog; fecho com a Boiúna | `11-30 15-56`, `11-28 19-33`, `11-29 23-14`, `11-27 18-19`, `11-28 15-27`, `12-01 13-10`, `11-30 18-37`, `12-01 21-17`, `12-01 21-18`, `12-01 01-46`, `12-01 21-26`, `11-28 09-03`, `11-28 10-04`, `12-01 21-36` |

## Momentos de motion (os picos)

- **00:00–00:30 gancho:** cortes rápidos da Boiúna (rio e terra, à noite); título "BOIÚNA" em pôster. No "saiu de um lápis girando" (~00:30), 1 s do lápis com congelamento e a palavra "LÁPIS".
- **03:00 borda marrom:** zoom no quadro com a borda, rótulo mono "placeholder de textura"; o fórum como documento flutuando (modo documentário).
- **05:40 grill-me:** perguntas da IA aparecendo como documento (use o texto real de `Documents/Umbriver/docs/features/interaction-base/grill.md`).
- **06:40 "dois tempos":** esquema simples: a checagem acontecendo a cada 2 quadros vs. todo quadro (mesmo ritmo das animações "travadinhas" do Aranhaverso; não use imagem do filme).
- **07:17–08:30 facão:** lado a lado errado × certo; o print com os ângulos desenhados.
- **08:44 troncos separados:** esquema do corpo: tronco de 1ª pessoa, tronco de 3ª pessoa, mesmas pernas.
- **11:41 braço de violão:** o braço tremendo como corda (curva) → o tranco procedural (curva sobe rápido e volta sem balançar).
- **13:15 o lápis (paga o gancho):** visão de cima, o lápis; depois o esquema do corpo seguindo o rastro da cabeça em S.
- **15:00 navmesh:** planta do mapa com a área navegável pequena vs. grande.
- **17:15 música:** forma de onda; os 6 s de música entram limpos (sem voz).
- **21:00 fecho:** volta à Boiúna de noite; "obrigado" sem texto na faixa de baixo.

## Números (só estes)

317 commits em 7 dias (24/11 a 01/12); 7 rodadas de fix nos interagíveis (fix-001 a fix-007); ondulação da cobra crescendo até 90 cm no rabo; esqueleto da Boiúna com 32 ossos e 17 animações importadas.
