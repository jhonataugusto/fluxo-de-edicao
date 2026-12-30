# Devlog Umbriver #1: mapa de edição

Base: [devlog-base.md](devlog-base.md), com os números e a linha do tempo. Duração-alvo: ~10 min, com voz por cima.
Estilo: perfil jonato v2, "pôster em luto" (`fluxo-video/perfis/jonato/`).

---

## 1. Tema, título e thumbnail

**Tema (a ideia que segura o vídeo):** dá para fazer um jogo de terror só dirigindo IA? A resposta do vídeo é: dá, mas dirigir dá trabalho. São 2 dias de grill-me, regras de pasta, decisões e playtest. A IA executa; quem decide é você.

**Títulos (o recomendado primeiro):**
1. **A IA programou meu jogo de terror. E deu mais trabalho do que parece** (o jonato descartou "Eu não programei esse jogo. Eu dirigi.")
2. Fiz um jogo de terror com IA (e não foi só um prompt)
3. Saí do Roblox e fiz meu jogo de terror na Unreal com IA em 12 dias

**Thumbnails de teste** (em `thumbnail/`, feitas com quadros reais e as fontes do canal):
- **B, Capelobo na neblina + "FEITO POR IA?"** (recomendada). A criatura na trilha dá a imagem de terror, e a pergunta puxa a polêmica da IA, que hoje divide opinião. Ela combina com o título 1: a thumbnail pergunta e o título responde com uma virada.
- **A, antes e depois + "12 DIAS".** O boneco do Roblox ao lado da noite na Unreal, com o Capelobo e o pesquisador. É mais clara como devlog, mas chama menos a atenção.
- Dá para testar as duas com o recurso "Testar e comparar" do YouTube Studio.
- As duas são esboços. A versão final pede um quadro limpo (sem a interface do editor) ou uma composição no EffectCraft com os personagens recortados.

**Paleta do vídeo:** fundo `#0B0A0C`, papel osso `#E9E4DA` e, como acento, **o laranja da brigada, apagado (`#C8642E`)**. É a cor do uniforme do pesquisador e do lampião, e a única que se destaca na tela.

---

## 2. Os clipes (o que tem em cada um)

Tempo dentro do clipe em `m:ss`. Quase todos começam e terminam com a tela do OBS: corte 2 s em cada ponta.

### Roblox (06 a 09/11)
| ID | Arquivo | Dur. | O que acontece | Melhor trecho |
|---|---|---|---|---|
| R1 | 1-1 | 46 s | Primeiro combate: chão cinza, boneco preto com barra de vida, facão; o boneco fica vermelho quando apanha | 0:16–0:42 |
| R2 | 1-2 | 89 s | Co-op com 2 clientes lado a lado + combate | 0:36–1:09 |
| R3 | 1-3 | 108 s | Editor de animação: o personagem andando e atacando com faca | 0:44–1:32 |
| R4 | 1-4 | 80 s | Co-op e combate contra o boneco | 0:18–1:15 |
| R5 | 2-1 | 80 s | Primeira floresta gerada: rio, troncos, facão | 0:21–1:12 |
| R6 | 2-2 | 55 s | **Geração do mapa:** botão, vista de cima das árvores aparecendo, **tela cinza esperando** e a floresta pronta | espera 0:28–0:37; vista de cima 0:08–0:28; resultado 0:38–0:52 |
| R7 | 2-3 | 27 s | Andar, nadar debaixo d'água, inimigo na trilha | 0:00–0:24 |
| R8 | 2-5 | 11 s | Noite + um pedaço de ilha visto no editor | 0:00–0:08 |
| R9 | 11-07 10-47 | 22 s | Sumaúma low-poly no Blender | 0:02–0:20 |
| R10 | 11-07 10-50 | 40 s | **Conceitos da IA:** folha de assets da Amazônia e artes conceituais da mata | folhas 0:02–0:22; artes 0:26–0:32 |
| R11 | 11-07 11-40 | 37 s | Voo no editor sobre a floresta com plantas e neblina | 0:00–0:34 |
| R12 | 11-07 11-56 | 57 s | Árvores e palmeiras no Blender, depois dentro do Roblox | Blender 0:02–0:40; jogo 0:42–0:54 |
| R13 | 11-07 20-20 | 75 s | Mata com facão; **bug:** a câmera entra nos troncos | normal 0:03–0:27; bug 0:30–1:03 |
| R14 | 11-07 21-07 | 34 s | **Bug:** a canoa voa e gira presa ao jogador | 0:02–0:30 |
| R15 | 11-07 21-44 | 130 s | Canoa funcionando, descendo o rio; várias canoas na margem | rio 0:10–0:45; margem 1:25–2:00 |
| R16 | 11-07 21-53 | 40 s | Canoa em co-op, com o outro jogador sentado na frente | 0:02–0:36 |
| R17 | 11-07 22-49 | 24 s | **Bug:** o remo atravessa o jogador e a canoa | 0:00–0:20 |
| R18 | 11-07 22-53 | 14 s | **Bug:** o remo atravessa a canoa em primeira pessoa | 0:02–0:12 |
| R19 | 11-07 23-04 | 25 s | Teste de animações: dezenas de bonecos com rótulos | 0:00–0:20 |
| R20 | 11-08 00-12 | 31 s | O mesmo teste, agrupado | 0:00–0:28 |
| R21 | 11-08 00-15 | 19 s | O mesmo teste + a tabela de resposta do Claude | tabela 0:16–0:19 |
| R22 | 11-08 11-51 | 30 s | **Bug:** um quadrado preto cobre os inimigos | 0:04–0:26 |
| R23 | 11-08 12-21 | 88 s | Combate com pistola, inimigos com barra de vida | 0:09–1:15 |
| R24 | 11-08 12-53 | 17 s | Animações de soldado | 0:00–0:14 |
| R25 | 11-08 13-57 | 17 s | Tabela do plano no terminal | 0:00–0:14 |
| R26 | 11-09 11-07 | 93 s | Canoa de noite com lampião; depois de dia | noite 0:00–0:20; dia 0:24–1:28 |
| R27 | 11-09 11-26 | 108 s | **"Gerando a mata..."**, combate de dia, depois a noite com lampião | tela 0:03–0:06; noite 1:00–1:44 |

### Unreal (22/11)
| ID | Arquivo | Dur. | O que acontece | Melhor trecho |
|---|---|---|---|---|
| U1 | 12-41-48 | 159 s | Mata densa PSX com pistola, trilhas, neblina; inventário (Mochila/Depósito); **bug:** buracos pretos no chão | mata 0:00–0:30 e 0:54–1:24; inventário 0:36; bug 1:30–2:00 |
| U2 | 12-45-14 | 68 s | Editor → início do jogo (relevo, contornos, mata); **pesquisador em co-op**, com T-pose acidental e o close do patch do Brasil | início 0:03–0:27; pesquisador 0:27–1:03; T-pose 0:38–0:41; close 1:02–1:05 |
| U3 | 12-46-30 | 267 s | Playground da IA (cenários de teste): soldado acenando, patrulha, o Capelobo se aproximando, corpo no chão | soldado 1:00–1:06; Capelobo 2:48–3:02; corpo 4:10–4:16 |
| U4 | 12-54-19 | 253 s | Soldado, facão e pesquisador no editor; playground; o Capelobo ataca; tela do Claude Code | modelos 0:00–1:12; ataque 2:24–2:51; Claude 3:27–4:03 |
| U5 | 12-58-36 | 202 s | Lugares da floresta: palafitas, abrigos, torre de vigia, inventário | palafita 0:42–1:17; torre 2:04–2:14 |
| U6 | 13-22-32 | 445 s | **Dia → noite com o Capelobo.** Floresta de dia, noite com lanterna, o Capelobo surgindo; o Capelobo atrás do pesquisador; o Capelobo na trilha com neblina | dia 0:00–1:00; noite 3:00–3:30; aparição 3:58–4:50; **atrás do pesquisador 5:05–5:22**; **neblina 6:00–6:08** |
| U7 | 13-38-00 | 69 s | Animações do soldado no Blender (andar e mirar com fuzil) | 0:36–1:03 |
| U8 | 14-21-28 | 31 s | **Conceitos** do pesquisador (patch do Brasil) e do Capelobo | 0:02–0:28 |

### Cuidados antes de usar
- **U4, 3:18–3:26:** aparece um app de mensagens com conversa e imagens. **Não use.**
- **Telas do Claude Code (U4 3:27–4:03, U6 2:15–2:30 e 3:45):** confira a barra lateral (nomes de sessões e de pastas). Desfoque se tiver algo pessoal ou de trabalho.
- **Roblox Studio:** a barra de título mostra o nome da sua conta local. Corte o topo ou desfoque.
- **Textos de depuração na Unreal** (canto superior esquerdo, como "Night.Spawn...") ficam bem no bloco de bastidores, mas atrapalham nos planos bonitos. Recorte esses planos.

---

## 3. Minutagem

Modos: **P** = pôster, **D** = documentário, **C** = cena PSX. "**IL-n**" = ilustração feita por mim (lista na seção 4).

| Tempo | Bloco | Na tela | Modo |
|---|---|---|---|
| **0:00–0:09** | Gancho: o Capelobo | preto 1 s com som da mata → U6 3:58–4:20 (o Capelobo surgindo) → U6 6:00–6:08 (neblina), com faixas de cinema | C |
| 0:09–0:13 | Gancho: o corte | corte seco, a música some → R1 0:16–0:30 (o boneco preto no chão cinza), faixas saem | D |
| 0:13–0:20 | Gancho: a IA | R1 → U6 5:05–5:22 (o Capelobo atrás do pesquisador) | C |
| 0:20–0:24 | Título | **IL-2**: "UMBRIVER" em Big Shoulders sobre o Capelobo em xerox (U8 0:08) | P |
| 0:24–1:10 | O que é o Umbriver | U6 0:00–0:20 (dia) → U5 2:04–2:14 (torre) → U2 0:27–0:40 (pesquisador em co-op) → U6 3:00–3:15 (a noite, com faixas de cinema) → U6 4:20–4:50 (o resto da aparição do Capelobo) | D, depois C |
| 1:10–1:20 | Respiro | **IL-3**: cena PSX, o pesquisador parado na margem do rio à noite, com lampião | C |
| 1:20–2:30 | Começou no Roblox | R1 0:16–0:30 → R5 0:21–0:40 → R10 0:02–0:12 (conceitos de IA já aqui) → R12 0:42–0:54 → R15 0:10–0:30 → R16 0:02–0:15 → R23 0:09–0:30 → R27 1:00–1:20 (noite) → R19 0:00–0:08 | D (deriva lenta, 2–5 %/s) |
| 2:30–3:20 | A virada | R6 0:08–0:28 (vista de cima) + **IL-4**: página do `grill.md` flutuando, linha "35–38 s em Luau" no acento. Depois **IL-5**: o filtro de pixel, o mesmo modelo com textura borrada e com pixel nítido | D, depois P |
| 3:20–5:00 | **Não é só um prompt** | **IL-6**: documentos flutuando (CLAUDE.md, regras, as 31 pastas de feature, um grill.md) → R25 0:00–0:10 (tabela do plano) → **IL-7**: diagrama da direção → U4 3:27–3:45 (Claude, desfocado) → **IL-8**: cena PSX, o pesquisador numa mesa de acampamento com papéis e lampião ("2 dias conversando") | D, P e C |
| 5:00–6:30 | Do conceito ao jogo | R10 0:26–0:32 → U8 0:02–0:20 → R9 0:02–0:12 → U7 0:39–0:55 → U4 0:00–0:20 → U2 0:30–0:41 (com a T-pose, ironia leve) → U2 1:02–1:05 (patch do Brasil) → **IL-9**: o Capelobo girando em pôster xerox | D, depois P |
| 6:30–8:00 | **A lição dos testes** | **IL-10**: chat redesenhado com *"2 horas de feature? ta demorando muito, isso é por causa do TDD?"* → **IL-11**: o ciclo de compilar (3–5 min × 10 rodadas) → **IL-12**: "114 TESTES APAGADOS" em tela cheia → U3 0:45–1:20 (você testando no playground) → **IL-13**: barras de commits por dia, com o dia 21 no acento, e "437 testes · 7 min" | P (1 pico de rajada) |
| 8:00–9:00 | Bugs | R14 0:08–0:20 (canoa voando) → R13 0:39–0:50 → R17 0:02–0:10 → R22 0:04–0:10 → U2 0:38–0:41 (T-pose) → U1 1:30–1:40 (buracos pretos) → **IL-14**: os bugs da IA sem clipe (soldados se encarando, rádio sem parar, o Capelobo que nunca te pega de ré) | D, ironia leve |
| 9:00–9:40 | O que falta | **IL-15**: painel de números (12 dias · 413 commits · ~100 h · 156 workers · 13,2 mi tokens) → R15 1:25–1:40 e R26 0:00–0:15 (o que ainda está no Roblox: a canoa e o lampião, **a confirmar**) | P, depois D |
| 9:40–10:00 | Fechamento | U6 3:58–4:50 (o Capelobo surgindo no escuro) → **IL-16**: cena PSX final, o pesquisador de costas com o lampião, olhos no escuro, faixas de cinema, "PARTE 2" em mono | C |

Ritmo: rajada só no gancho e na lição dos testes; o resto em respiro, com planos de 4 a 9 s, como manda o perfil.

---

## 4. Ilustrações que eu faço

**Ferramenta: EffectCraft, sem Blender.** É o mesmo método da intro do Rusdot (`fluxo-de-edicao/exemplos/intro-rusdot/`): PNGs recortados com fundo transparente viram camadas 3D, e uma câmera virtual passa entre elas (`lib.jsx` com `camada`, `camera` e `chaves`, montado por `etapa_NN.jsx`).

**Recortes (PNG com transparência):**
- **Conceitos** de `ArtSource/*/concept.png` (pesquisador, Capelobo, soldado, rato e armas), com fundo cinza liso, e os do clipe U8 (14-21), com fundo branco. Saem limpos por chave de cor.
- **Quadros do jogo:** o Capelobo e o pesquisador nos clipes U6 e U2. Como estão sobre a mata, precisam de recorte por máscara, com IA de remoção de fundo. O `onnxruntime` já está instalado; falta o modelo, que é uma instalação a combinar.
- **Cenário:** placas de profundidade feitas com os próprios quadros da mata (frente, meio e fundo separados), mais neblina e grão.

| # | O quê | Como (EffectCraft) | Modo |
|---|---|---|---|
| IL-1 | Contador da geração ("00:35" contra "00:01") por cima do clipe | texto mono animado | P |
| IL-2 | Cartela "UMBRIVER" sobre o Capelobo | recorte do conceito em xerox + Big Shoulders, com punch-in | P |
| IL-3 | O pesquisador na margem do rio à noite, com lampião | recorte do pesquisador + placas da mata noturna (U6 3:00) em profundidade, com brilho no acento | C |
| IL-4 | Página do `grill.md` flutuando no escuro, com a linha do Roblox no acento | print real do arquivo como camada 3D, com câmera em deriva | D |
| IL-5 | O filtro de pixel: textura borrada contra pixel nítido | o mesmo recorte de um quadro do jogo, uma cópia suavizada e outra nítida, lado a lado | P |
| IL-6 | Documentos flutuando: CLAUDE.md, `.claude/rules/`, as 31 pastas, um grill.md | prints reais em camadas 3D, com a câmera atravessando | D |
| IL-7 | O diagrama da direção: você → grill-me → PRD → plano → fatias → 156 workers → o seu playtest | formas e texto, montados no ritmo da fala | P |
| IL-8 | O pesquisador numa mesa de acampamento, com papéis | recorte do pesquisador + prints dos grills como "papéis" + placa escura | C |
| IL-9 | O Capelobo em pôster xerox | recorte do conceito com limiar "fervendo" (2 a 3 vezes por segundo) | P |
| IL-10 | O chat redesenhado com a sua frase das 2 horas | interface falsa no estilo do canal | P |
| IL-11 | O ciclo de compilar e testar, de 3 a 5 min × 10 rodadas | formas e texto | P |
| IL-12 | "114 TESTES APAGADOS" | palavra de impacto em tela cheia, troca fundo → acento | P |
| IL-13 | Commits por dia (78 · 29 · 34 · 8 · 6 · 34 · 31 · 19 · 48 · 22 · **75** · 29) e "437 testes · 7 min" | barras animadas com os dados do git | P |
| IL-14 | Os bugs da IA sem clipe: 2 soldados se encarando com "?", o rádio sem parar, o Capelobo atrás do pesquisador de ré | recortes do soldado (espelhado), do pesquisador e do Capelobo, mexendo como recortes de papel (deslize e balanço) | C, ironia leve |
| IL-15 | Painel de números | pôster, mono e Big Shoulders | P |
| IL-16 | Cena final: o pesquisador de costas, olhos no escuro, "PARTE 2" | recorte + placas noturnas + dois pontos de brilho, com faixas de cinema | C |

**Sobre a OC:** o perfil pede uma OC 3D PSX, mas ela ainda não foi criada. Neste vídeo, o **pesquisador do jogo** faz esse papel, recortado.

**Quando produzir:** depois da narração gravada. Os tempos de cada ilustração saem da fala.

---

## 5. Pendências suas

- **O que ainda está só no Roblox:** pelos clipes, a canoa e o lampião noturno não aparecem na Unreal. Confirme.
- **A narração:** este mapa assume a ordem dos blocos. Quando o texto estiver gravado, eu reajusto os tempos à fala.
- **Gravar agora** (lista em `devlog-base.md`, seção 6): sem isso, IL-4 e IL-6 saem só como render, e não como gravação de tela real.
