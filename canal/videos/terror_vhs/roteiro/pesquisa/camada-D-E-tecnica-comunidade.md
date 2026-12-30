# Camada D + E — Técnica do VHS e Comunidade

Vídeo: "Como o terror VHS te assusta com quase nada"
Pergunta central: por que uma imagem pior dá mais medo que uma imagem perfeita?
Data da pesquisa: 2026-11-16 · ~15 buscas

Como ler a confiança:
- **Alta**: fonte técnica, enciclopédica ou científica, conferida na página.
- **Média**: fórum técnico especializado, ou número derivado por cálculo simples a partir de fonte Alta.
- **Provável / [VERIFICAR]**: veio só do resumo do buscador ou de fonte fraca, ou há divergência entre fontes. Confira antes de pôr na narração.

---

## 1. Tabela técnica: a imagem VHS é "pior" em números

| # | Fato | Fonte (link) | Confiança |
|---|------|--------------|-----------|
| T1 | A resolução horizontal do VHS é de **240 linhas de TV (TVL)**, o que dá cerca de **320 "linhas" ao longo de uma linha de varredura**. | [Wikipedia: VHS](https://en.wikipedia.org/wiki/VHS) ("VHS horizontal resolution is 240 Television Lines or TVL, about 320 lines across a scan line") | Alta |
| T2 | **Comparação (cálculo nosso):** 320 elementos na horizontal contra 1920 pixels no 1080p, ou seja, cerca de **6x menos detalhe horizontal**. | Derivado de T1 | Média (cálculo) |
| T3 | O VHS grava **até 3 MHz de banda de vídeo (luminância)** e **300 kHz de banda de croma (cor)**. | [Wikipedia: VHS](https://en.wikipedia.org/wiki/VHS) ("record up to 3 MHz of baseband video bandwidth and 300 kHz of baseband chroma bandwidth") | Alta |
| T4 | **Por que a cor "sangra" (cálculo nosso):** a cor tem cerca de **1/10 da banda do brilho**. A forma do objeto chega relativamente nítida, mas a cor só consegue mudar devagar ao longo da linha. Por isso ela "vaza" para fora das bordas, e um vermelho vira uma mancha mais larga que o objeto. | Derivado de T3. Mecanismo descrito como "chroma lowpass" no [plugin ntsc-rs do MLT](https://mltframework.org/plugins/FilterOpenfx-wtf-vala^ntscrs/) | Média (cálculo + doc de software) |
| T5 | A cor é gravada pelo método **"color under"**: o sinal de croma é rebaixado para uma subportadora de **629 kHz** (VHS NTSC), abaixo da luminância em FM. | [Sencore Tech Tip TT189 — Comparison of VCR Formats (PDF)](https://xdevs.com/doc/Sencore/Sencore_Tech_Tips/TT189p%20-%20Comparison%20Of%20VCR%20Formats.pdf) · [Wikipedia: VHS](https://en.wikipedia.org/wiki/VHS) ("down-converted 'color under' chroma") | Alta (629 kHz vem do Sencore, documento técnico de fabricante de equipamento de teste) |
| T6 | A banda de croma diverge entre fontes: há quem cite ~400 kHz ou ~600 kHz. **Use "cerca de 300–500 kHz" ou fique com o número da Wikipedia (300 kHz).** | [videouniversity / Iisakkila](https://www.videouniversity.com/articles/video-recording-formats/) · [betasptodvd](https://betasptodvd.com/?p=173) | [VERIFICAR] (divergência) |
| T7 | O **S-VHS** subiu a portadora de luminância de 3,4 para 5,4 MHz e chegou a cerca de **420 linhas**, mas **não mexeu na crominância**. Até o VHS "bom" continuou com a cor borrada. | [Wikipedia: S-VHS](https://en.wikipedia.org/wiki/S-VHS) | Alta |
| T8 | Contando as bandas laterais, o sinal na fita usa até **10 MHz de banda de RF**. | [Wikipedia: VHS](https://en.wikipedia.org/wiki/VHS) | Alta |
| T9 | **Ruído de croma:** "traces and specks of color in an otherwise clear picture" (pontos e rastros de cor numa imagem que seria limpa). Aparece mais em **áreas escuras e saturadas**. Causas: sensor CCD em pouca luz, croma realçada demais, processadores ruins e **cópias de várias gerações**. | [AV Artifact Atlas (BAVC) — Chrominance Noise](https://avartifactatlas.com/artifacts/chrominance_noise.html) | Alta |
| T10 | **Dropout:** "white and/or black lines of missing information". É uma perda breve de sinal de RF causada por **risco na fita** ou por **óxido solto/sujeira presa na cabeça**. | [AVAA — Video Dropout](https://avartifactatlas.com/artifacts/video_dropout.html) · [Wikipedia: VHS](https://en.wikipedia.org/wiki/VHS) (poeira "could cause signal dropouts") | Alta |
| T11 | **Tracking error:** distorção na reprodução causada pela "inability of video heads to correctly follow the video tracks", ou seja, a cabeça não segue a trilha gravada em diagonal. Os VCRs tinham ajuste de tracking manual ou automático para compensar diferenças entre máquinas. | [AVAA — Tracking Error](https://avartifactatlas.com/artifacts/tracking_error.html) · [Wikipedia: VHS](https://en.wikipedia.org/wiki/VHS) | Alta |
| T12 | **Head switching noise:** faixa de ruído **na parte de baixo da imagem**. Acontece no intervalo em que o cilindro troca de uma cabeça para a outra, **antes do sincronismo vertical**. Se o servo ficou instável na gravação, ela sobe e entra na área visível. | [AVAA — Head Switching Noise](https://avartifactatlas.com/artifacts/head_switching_noise.html) | Alta |
| T13 | **Pepita:** na TV de tubo, essa faixa ficava **escondida pelo overscan**, já que a TV cortava as bordas. Quem a revela são os monitores modernos e as capturas. O "visual VHS" que os jogos imitam inclui um defeito que quase ninguém via em 1990. | [VideoHelp Forum (thread sobre head switching)](https://forum.videohelp.com/threads/395625-How-to-capture-with-no-head-switching-noise-(certain-VCRs)) · [VideoHelp](https://forum.videohelp.com/showthread.php?p=2627594) | Média (fórum técnico especializado; o mecanismo do overscan é bem conhecido, mas não achei fonte primária) |
| T14 | **Generation loss:** cada cópia de fita perde qualidade, e cópias compostas de várias gerações acumulam ruído de croma. **Não achei número por geração** (ex.: "X dB por cópia"). | [Wikipedia: VHS](https://en.wikipedia.org/wiki/VHS) ("generation loss in quality when a tape was copied") · [AVAA — Chrominance Noise](https://avartifactatlas.com/artifacts/chrominance_noise.html) | Alta (qualitativo) / lacuna (quantitativo) |
| T15 | A Wikipedia cita uma SNR "aceitável" de **42 dB (NTSC) / 41 dB (PAL)** e 70 dB no Hi-Fi. **O contexto parece ser o áudio**, não o vídeo. Não use como "ruído da imagem". | [Wikipedia: VHS](https://en.wikipedia.org/wiki/VHS) | [VERIFICAR] contexto |
| T16 | O número 240 linhas é uma **convenção de medida**: depende do critério de atenuação adotado, e não há um dB "oficial". Se for citar, diga "cerca de 240". | [videokarma.org (thread técnica)](https://www.videokarma.org/showthread.php?p=3245035) | Média |

### Como os jogos e as ferramentas simulam isso

Não é um único "filtro VHS": é uma **pilha de artefatos**, e cada um tem nome e parâmetro.

| Técnica | O que imita | Onde aparece como parâmetro |
|---|---|---|
| Chroma lowpass / chroma bleed | T3–T4: a cor com 1/10 da banda vaza para fora das bordas | ntsc-rs ("chroma lowpass", filtros Box/Notch/comb) — [MLT ntsc-rs](https://mltframework.org/plugins/FilterOpenfx-wtf-vala^ntscrs/) |
| Luma smear | O brilho borrado na horizontal (T1) | ntsc-rs ("luma smear", padrão 0,5 numa escala de 0 a 1) — [MLT ntsc-rs](https://mltframework.org/plugins/FilterOpenfx-wtf-vala^ntscrs/) |
| Head switching | A faixa embaixo (T12) | ntsc-rs: altura, offset, deslocamento horizontal e jitter — [MLT ntsc-rs](https://mltframework.org/plugins/FilterOpenfx-wtf-vala^ntscrs/) · OBS Retro Effects — [README](https://sources.debian.org/src/obs-retro-effects/1.0.2-1/README.md) |
| Tape wrinkle, frame jitter, pop lines | Tracking ruim (T11), dropouts (T10), instabilidade de base de tempo | OBS Retro Effects ("tape wrinkle, frame jitter, pop lines, and head switching noise") — [README](https://sources.debian.org/src/obs-retro-effects/1.0.2-1/README.md) |
| Scanlines / curvatura / subpixel | A TV CRT, não a fita | obs-shaderfilter (tv-crt-subpixel, VHS.shader, VCR.shader) — [exeldro/obs-shaderfilter](https://github.com/exeldro/obs-shaderfilter) |

Ferramentas úteis para o experimento:
- **ntsc-rs**: efeito open source que "emulates NTSC and VHS video artifacts". Simula o caminho do sinal em vez de aplicar uma textura por cima. Tem app standalone e plugins para After Effects, Premiere e OpenFX. É um port em Rust do ntscQT, que veio do composite-video-simulator. Licenças MIT, Apache-2.0 e ISC. [GitHub](https://github.com/valadaptive/ntsc-rs)
- **OBS Retro Effects**: plugin do OBS com filtros VHS e CRT prontos. [README](https://sources.debian.org/src/obs-retro-effects/1.0.2-1/README.md)
- **obs-shaderfilter (fork exeldro)**: shaders customizados, incluindo VHS.shader. [GitHub](https://github.com/exeldro/obs-shaderfilter) · [OBS forum](https://obsproject.com/forum/resources/obs-shaderfilter.1736/)

Sugestão de narração: o filtro de jogo bom é ntsc-rs, que simula o **sinal**. O filtro preguiçoso é um PNG de estática por cima. Essa diferença rende um bom momento "dev explica" no vídeo.

---

## 2. Jogos com filtro VHS/CRT que dá para ligar e desligar

| Jogo | O que dá para fazer | Fonte | Confiança |
|---|---|---|---|
| **Silent Hill 2 (Remake, 2024)** | Menu Display & Graphics → **Graphics Mode**. O visual padrão fica disponível desde o começo e os filtros extras (VHS, CRT etc.) são **liberados depois de zerar uma vez** (New Game+). As listas divergem: a Prima cita "VHS (faded colors and scan lines)" e "CRT"; a Game8 cita "Black & White vs Red VHS", "Old CRT", "Pixelate 256" etc. Com o modo daltônico ligado, os filtros ficam desativados. | [Prima Games](https://primagames.com/tips/silent-hill-2-remake-all-filters-and-how-to-unlock-them) · [Game8](https://game8.co/games/Silent-Hill-2-Remake/archives/476855) · [Siliconera](https://www.siliconera.com/?p=1051065) | Alta para "existe toggle", [VERIFICAR] para os nomes exatos no jogo |
| **Dark Reality** (indie, itch.io/Steam) | O dev **adicionou opção para desligar o filtro VHS** depois de jogadores relatarem dor de cabeça (menu → opções → jogo → VHS). | [Devlog "The VHS Filter is making people's heads explode"](https://studio-ortica.itch.io/dark-reality/devlog/881592/the-vhs-filter-is-making-peoples-heads-explode) · [SteamDB patch notes](https://steamdb.info/patchnotes/9443074) | Alta (devlog lido); patch do SteamDB não aberto |
| Outros candidatos comuns (Puppet Combo, Signalis, Crow Country, Mouthwashing, Iron Lung) | **Não confirmei** a existência de toggle. | — | [VERIFICAR] no menu do jogo |

Recomendação: para o experimento "dentro do jogo", **Silent Hill 2 Remake é a melhor escolha**. A mesma cena com o filtro padrão e com o VHS sai de um jogo AAA conhecido, então ninguém pode dizer que o resultado veio de um shader mal feito. O custo é precisar de um save pós-zeramento. Se não tiver, faça a versão própria (Experimento 1B).

---

## 3. Experimentos (até 1 h cada)

### Experimento 1 — "Mesma cena, com e sem fita" (A/B)
- **Ferramenta:** (A) Silent Hill 2 Remake com Graphics Mode padrão e depois VHS; ou (B) uma cena própria no Unreal/Blender passada pelo **ntsc-rs standalone** ou pelo **OBS + Retro Effects**.
- **Passos:**
  1. Escolha um corredor escuro com uma figura parada no fundo, a uns 70% da profundidade.
  2. Grave 10 s limpos e depois 10 s com o filtro, com a câmera idêntica (caminho com keyframe no Blender/Unreal ou o personagem parado no jogo).
  3. Monte em split-screen e também em sequência com corte seco.
  4. Bônus: ligue um artefato por vez (só chroma bleed, só ruído, só head switching) para ver qual deles "faz o trabalho".
- **Tempo:** 40–60 min (B) · 20 min (A, se já tiver o save).
- **O que deve mostrar:** na versão limpa, a figura é só um modelo 3D e dá para ver que é polígono. Com o filtro, a borda some (T4), o escuro ganha ruído de cor (T9) e o cérebro precisa completar a figura. A versão "pior" esconde exatamente o que denunciaria o truque.

### Experimento 2 — "Escada de resolução" (quando a figura vira ameaça?)
- **Ferramenta:** Blender ou Unreal para 1 render, depois **ffmpeg**.
- **Passos:**
  1. Renderize um frame 1920x1080 com uma figura no fundo do corredor.
  2. Gere degraus de largura 1920 → 960 → 640 → **320 (≈ VHS, T1–T2)** → 160, sempre reescalando de volta para 1080p:
     `ffmpeg -i frame.png -vf "scale=320:-2,scale=1920:1080:flags=bilinear" f320.png`
  3. Simule a cor com 1/10 da banda (T4) borrando só a croma:
     `ffmpeg -i f320.png -vf "format=yuv444p,boxblur=luma_radius=0:chroma_radius=10:chroma_power=2" f320_bleed.png`
  4. Adicione ruído temporal num vídeo curto: `-vf "noise=alls=25:allf=t"`.
  5. Mostre os degraus em sequência e marque em qual deles a figura deixa de ser "um boneco" e vira "alguém".
- **Tempo:** 30–45 min.
- **O que deve mostrar:** existe um ponto doce. Muito nítido é um asset de jogo; muito degradado vira borrão sem significado. O medo mora no meio, e é bom se o meio cair perto da resolução do VHS. [Hipótese, não fato: deixe isso claro no vídeo.] Antes de gravar, teste os parâmetros de `boxblur`/`noise` no seu build do ffmpeg.

### Experimento 3 — "Tem alguém aí?" (ruído + pareidolia, com a audiência)
- **Base científica:** no estudo de Liu et al. (2014, *Cortex*), participantes que viram **imagens de puro ruído** relataram ver **rostos em ~34%** delas e letras em ~38%. Com ilusão de rosto, a ativação da área fusiforme facial direita subia. ([PubMed](https://pubmed.ncbi.nlm.nih.gov/24583223/) · [APS Observer](https://www.psychologicalscience.org/publications/observer/obsonline/a-closer-look-at-the-face-in-your-toast.html) · [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC3980010)) — Confiança Alta.
- **Ferramenta:** ffmpeg ou o compositor do Blender. Para a coleta, um post na aba Comunidade do YouTube ou 5 amigos.
- **Passos:**
  1. Prepare 6 frames do mesmo corredor vazio. Em 3 deles, ponha uma silhueta com contraste muito baixo (5–10%).
  2. Aplique ruído forte (`noise=alls=60`) e chroma bleed em todos.
  3. Mostre na ordem aleatória: "em quais tem alguém?".
  4. Revele no vídeo quantas pessoas "viram" alguém nos frames vazios.
- **Tempo:** 30 min de preparo, mais a coleta.
- **O que deve mostrar:** o ruído não esconde o monstro, ele **fabrica** o monstro. É o jeito empírico de responder à pergunta central, porque quem completa a imagem é o espectador. A amostra será anedótica: chame de "teste caseiro", não de estudo.

---

## 4. Comunidade: o que jogadores e espectadores dizem

> **Lacuna importante:** o Reddit (r/truegaming, r/horrorgaming, r/analoghorror, r/patientgamers, r/gamedev) **bloqueia meu acesso**, tanto na busca quanto na leitura. Não há nenhuma frase do Reddit verificada nesta camada. As frases abaixo vêm do itch.io, de devlogs e de imprensa e ensaios. Para a voz do Reddit, abra manualmente buscas como `site:reddit.com analog horror scarier than movies` e `site:reddit.com VHS filter overused`.

### Perguntas recorrentes
- "Os gráficos antigos do primeiro [Silent Hill] ajudam a dar medo?" (título truncado de thread no r/silenthill: *"do the old graphics in the first game kinda add…"*). [Espelho do link](https://lr.eu.psf.lt/r/silenthill/comments/1lc4h8u/do_the_old_graphics_in_the_first_game_kinda_add). O conteúdo não foi lido por erro de SSL: [VERIFICAR].
- "Por que analog horror me assusta mais que filmes?" aparece como **tema recorrente de matérias** ([The Pacer](https://www.thepacer.net/why-analog-horror-is-terrifying-audiences-better-than-modern-movies/), [iHorror](https://ihorror.com/analog-horror-why-old-school-technology-is-so-terrifying/), [AV Club](https://www.avclub.com/horror-movies-don-t-scare-me-anymore-so-i-read-ghost-s-1839116876)). A thread equivalente no Reddit não foi verificada.

### Frases de sentimento: por que o degradado assusta
| Frase (original) | Contexto | Link | Confiança |
|---|---|---|---|
| "a bit of chroma blur gave the overall image this aged grimy feeling" | David Szymanski, dev de **Iron Lung**, em entrevista | [Uppercut — Public Memory: Crafting Analog Horror in Video Games](https://uppercutcrit.com/?p=4862) | Alta (lido) |
| "It just immediately communicated to my brain that what I was looking at was old" | Idem. Ele liga o efeito a memórias de infância (PBS, vídeos caseiros) | [Uppercut](https://uppercutcrit.com/?p=4862) | Alta (lido) |
| "whatever you create in your mind in those moments is scarier than anything a developer could create to scare you" | Dev indie citado pela GamesRadar sobre low-poly e horror | [GamesRadar](https://www.gamesradar.com/games/survival-horror/indie-devs-discuss-why-low-poly-works-so-well-for-horror-i-actually-think-those-limitations-encourage-weird-unique-compromises) | [VERIFICAR] (veio do resumo da busca; a página bloqueou a leitura) |
| "People are generally uncomfortable with things that seem worn-out, warped, corroded." | Kitty Horrorshow (dev de horror lo-fi) | [Game Informer — Inside the world of lo-fi horror](https://www.gameinformer.com/index.php/2018/07/24/inside-the-world-of-lo-fi-horror) / [AV Club](https://www.avclub.com/silent-hill-25-year-retrospective-lo-fi-horror) | [VERIFICAR] (resumo da busca; confirmar o veículo) |
| "Like watching a beat up rental tape and wondering about the people who made it" | Sobre a textura lo-fi de Silent Hill | [AV Club](https://www.avclub.com/silent-hill-25-year-retrospective-lo-fi-horror) | [VERIFICAR] (resumo da busca) |
| Analog horror funciona pela "power of suggestion": dá ao espectador só o suficiente para montar o pior monstro na cabeça | Ensaio | [iHorror](https://ihorror.com/analog-horror-why-old-school-technology-is-so-terrifying/) | [VERIFICAR] (resumo da busca) |
| "Believability": qualquer um de nós poderia ser o protagonista | Coluna universitária | [The Pacer](https://www.thepacer.net/why-analog-horror-is-terrifying-audiences-better-than-modern-movies/) | [VERIFICAR] (resumo; a coluna cita uma "enquete do Reddit com 70%" que **não deve ser usada**, porque não é verificável) |

### Críticas: a virada do vídeo
| Frase / fato | Contexto | Link | Confiança |
|---|---|---|---|
| "The filter looks atrocious, please add a way to tone it down or disable it." / "It doesn't even look like actual VHS at this point." | Comentário de jogador no itch.io, jogo **BLOOD MALL** | [itch.io post](https://itch.io/post/13004426) | Alta (lido) |
| "the vhs filter was a bit to strong for my eyes personally" | Comentário no itch.io, **The Lancaster Leak** | [itch.io post](https://itch.io/post/11728636) | Alta (lido) |
| "some players mentioned that the heavy effects were causing headaches" → "I've just added an option to turn off the VHS filter!" | Devlog de **Dark Reality**; o dev diz que adotou o filtro pela estética anos 80/phonk | [Devlog](https://studio-ortica.itch.io/dark-reality/devlog/881592/the-vhs-filter-is-making-peoples-heads-explode) | Alta (lido) |
| "as long as you had a spooky little face hidden somewhere in the video, you didn't need a story." | Ensaio sobre o "declínio do analog horror": saturação, o meme "How to Make an Analog Horror" que zomba dos clichês, visual usado para "distract the audience from the lack of story" | [Slasher — The Shocking Decline of Analog Horror](https://www.slasher.pub/p/the-shocking-decline-of-analog-horror) | Alta (lido; o ano da publicação não aparece) |
| "this revival is set back by being forced to play within its visual style." | Ensaio que compara o revival analógico ao vaporwave | [Uppercut](https://uppercutcrit.com/?p=4862) | Alta (lido) |
| Resident Evil 7 "plays with a lot of these found-footage tropes but fails to find the footing beyond cheap thrills" | Mesmo ensaio | [Uppercut](https://uppercutcrit.com/?p=4862) | Alta (lido) |
| A estética VHS como "ritualised pastiche" | Crítica de V/H/S/Halloween (2025) | [Surgeons of Horror](https://surgeonsofhorror.com/2025/10/08/v-h-s-halloween-2025) | [VERIFICAR] (resumo da busca) |
| O VHS horror "has began to sprout its ugly flower in indie games" | Kill Screen sobre a tendência | [Kill Screen](https://www.killscreen.com/vhs-horror/) | [VERIFICAR] (resumo da busca) |

Padrão que aparece nas críticas, e que dá a virada do roteiro: o filtro assusta quando **esconde informação**, como borda, rosto ou cor, e cansa quando vira **camada de pós-processo por cima de tudo**, que só atrapalha a leitura e dá dor de cabeça. Isso fecha com o experimento: o artefato certo no lugar certo funciona melhor que todos os artefatos o tempo todo.

---

## 5. As 5 melhores pepitas (em ordem)

1. **A cor do VHS tem 1/10 do detalhe do brilho.** São 3 MHz de luminância contra 300 kHz de croma ([Wikipedia](https://en.wikipedia.org/wiki/VHS)), e por isso a cor literalmente não cabe na forma e vaza. O S-VHS melhorou o brilho (~420 linhas) e **não mexeu na cor** ([Wikipedia S-VHS](https://en.wikipedia.org/wiki/S-VHS)). A fita sempre soube onde as coisas estão, mas nunca soube direito de que cor elas são.
2. **O cérebro vê rostos em puro ruído em ~34% das vezes** (Liu et al., 2014, *Cortex* — [PubMed](https://pubmed.ncbi.nlm.nih.gov/24583223/)). O ruído não esconde o monstro, ele o fabrica. É a base do Experimento 3 e a resposta mais forte à pergunta central.
3. **A faixa de "head switching" embaixo da tela quase nunca era vista em 1990**, porque o overscan da TV de tubo a escondia ([AVAA](https://avartifactatlas.com/artifacts/head_switching_noise.html) + [VideoHelp](https://forum.videohelp.com/threads/395625-How-to-capture-with-no-head-switching-noise-(certain-VCRs)), confiança média). O "visual VHS" dos jogos é a memória de um defeito que a gente nem enxergava. É uma nostalgia remixada.
4. **O dev de Iron Lung:** "a bit of chroma blur… immediately communicated to my brain that what I was looking at was old" ([Uppercut](https://uppercutcrit.com/?p=4862)). O filtro não é só ruído: é um carimbo de "isto é real e antigo", um atalho de credibilidade.
5. **A virada:** jogadores pedindo para desligar ("It doesn't even look like actual VHS at this point" — [itch.io](https://itch.io/post/13004426)), um dev que adicionou toggle por causa de dores de cabeça ([Dark Reality](https://studio-ortica.itch.io/dark-reality/devlog/881592/the-vhs-filter-is-making-peoples-heads-explode)) e a crítica de que "as long as you had a spooky little face hidden somewhere… you didn't need a story" ([Slasher](https://www.slasher.pub/p/the-shocking-decline-of-analog-horror)). Quando o filtro vira muleta, ele para de esconder e passa só a atrapalhar.

## Lacunas
- **Reddit inacessível** para mim (busca e leitura bloqueadas): não há nenhuma frase do Reddit verificada. É preciso coletar à mão.
- Não achei número quantitativo de generation loss por cópia.
- O toggle de filtro só foi confirmado em Silent Hill 2 Remake e Dark Reality. Nos outros jogos, é preciso abrir o menu.
- Várias frases de imprensa vieram só do resumo da busca: estão marcadas [VERIFICAR].
- A banda de croma diverge entre fontes (300 a 600 kHz): use "cerca de" ou o número da Wikipedia.
