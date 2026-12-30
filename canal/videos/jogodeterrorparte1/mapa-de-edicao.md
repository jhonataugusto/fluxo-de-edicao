# Devlog Umbriver #1: mapa de edição

Base: [devlog-base.md](devlog-base.md), com os números e a linha do tempo. Duração: 15:41 de voz gravada (sem roteiro, cortada em 22/11), com voz por cima.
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
- As duas são esboços. A versão final pede um quadro limpo (sem a interface do editor) ou uma composição no raea com os personagens recortados.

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
| R28 | 11-22 18-53 | 18 s | **O borrão:** busca no Google por "roblox studio blur pixel nearest", com posts do fórum do Roblox sobre textura pixel borrada. **Cortar as abas do navegador.** | 0:02–0:16 |

Reconferidos em 22/11 pelas folhas de contato: **R11** tem closes das folhas com a textura borrada (0:20–0:29); **U1 2:04–2:28** e **U6 0:12–0:24** mostram o pixel nítido na Unreal; **U2 0:30–1:02**, **U4 2:42–3:06** e **U6 1:36–2:12** têm o co-op com dois clientes; **U5 2:42–2:50** mostra a Mochila e o Depósito; **U3 1:46–1:52** mostra dois soldados juntos; **U8 0:08–0:10** é o close no olho do Capelobo.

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
| U9 | 11-23 01-31 | 11 s | **Soldado sai da parede e atira** no playground (gravado para o G-11) | 0:04–0:10 |
| U10 | 11-23 01-32 | 19 s | **Primeira pessoa mirando** na mata, com a pistola no centro (gravado para o G-12) | 0:01–0:18 |
| U11 | 11-23 01-33 | 56 s | **A floresta nova:** o pesquisador na trilha (0:00–0:04) e um voo livre pela mata com neblina, palafita em 0:16 | 0:05–0:55 |
| U12 | 11-23 01-37 | 27 s | **As IAs brigando entre si:** dois Capelobos se atacando no playground | 0:09–0:26 |

### Cuidados antes de usar
- **U4, 3:18–3:26:** aparece um app de mensagens com conversa e imagens. **Não use.**
- **Telas do Claude Code (U4 3:27–4:03, U6 2:15–2:30 e 3:45):** confira a barra lateral (nomes de sessões e de pastas). Desfoque se tiver algo pessoal ou de trabalho.
- **Roblox Studio:** a barra de título mostra o nome da sua conta local. Corte o topo ou desfoque.
- **Textos de depuração na Unreal** (canto superior esquerdo, como "Night.Spawn...") ficam bem no bloco de bastidores, mas atrapalham nos planos bonitos. Recorte esses planos.

---

## 3. Minutagem (na voz gravada)

Tempo da sequência **Voz cortes v01** do FilmCraft (15:41, 60 fps). A fala foi gravada sem roteiro, então os blocos seguem a ordem em que você falou. O texto entre aspas é o começo da fala que puxa o plano.
Modos: **P** = pôster, **D** = documentário, **C** = cena PSX. **IL-n** = ilustração minha (seção 4). **G-n** = gravação nova que eu preciso (seção 5).

### 0:00–0:51 · Gancho (arquivo 1)
| Tempo | Fala | Na tela | Modo |
|---|---|---|---|
| 0:00–0:02.6 | "Tá vendo esse cara aí? Ele é o Capelobo." | preto 0,4 s com som da mata → U6 3:58–4:01 (o Capelobo surgindo), faixas de cinema | C |
| 0:02.6–0:06.85 | "o meu primeiro monstro… baseado na Amazônia" | **IL-25**: ficha do Capelobo em xerox ("MONSTRO 01 · CAPELOBO · JOGO DE TERROR · BASEADO NA AMAZÔNIA"); o plano noturno do U6 saía preto | P |
| 0:06.85–0:09.6 | "Feito exclusivamente por inteligência artificial." | **IL-17**: "FEITO POR IA" em Big Shoulders, troca de fundo → acento | P |
| 0:09.6–0:13.6 | "não foi só uma, foram muitas… muitas rodadas" | **IL-17** continua: os nomes empilhando em mono (Opus, Sonnet, Codex, Fable, Haiku) | P |
| 0:13.6–0:21.6 | "esse monstro, esse modelo e essas animações… esse jogo acontecer" | U4 0:00–0:07 (modelos no editor) → U6 0:00–0:05 (dia) | D |
| 0:21.6–0:25.1 | "duas semanas atrás, tava no Roblox" | **corte seco**, música some → R1 0:16–0:20 | D |
| 0:25.1–0:31.5 | "um chão preto, um boneco… animações" | R1 0:20–0:26 → R3 0:44–0:47 | D |
| 0:31.5–0:34.4 | "até umas animações de tiro" | R23 0:09–0:12 | D |
| 0:34.4–0:39.5 | "decidi migrar pra Unreal… esses gráficos" | U11 0:20–0:25 (a floresta nova) | D |
| 0:39.5–0:48.5 | "vou tá documentando essa jornada…" | U6 6:00–6:08 (o Capelobo na neblina) | C |
| 0:48.5–0:51.2 | "fica aí no vídeo e vamos ver junto" | **IL-2**: cartela "UMBRIVER" | P |

### 0:51–2:38 · A ideia (arquivo 2)
| Tempo | Fala | Na tela | Modo |
|---|---|---|---|
| 0:51–1:10 | "elementos de roguelike… um protótipo… completar um projeto" | U5 0:42–1:00 (palafitas, deriva lenta) → **IL-18**: "PROTÓTIPO" carimbado sobre a mata | D, P |
| 1:10–1:20 | "todo esse desenvolvimento usando IA… os processos" | U4 3:27–3:37 (Claude Code, **desfocar a barra lateral**) | D |
| 1:20–1:28 | "um co-op com gráficos PSX… precisava de uma lore" | U2 0:27–0:35 (pesquisador em co-op) | D |
| 1:28–1:39 | "na Amazônia… umas criaturas muito boas… Bora fazer." | U6 0:20–0:30 → U8 0:15–0:18 (conceito do Capelobo), punch-in no "Bora fazer" | D, P |
| 1:39–1:48 | "pesquisadores de uma brigada… objetivos de dia… sobreviver à noite" | U2 1:02–1:05 (patch do Brasil) → U5 2:04–2:10 (torre) → U6 3:00–3:03 (noite, faixas de cinema) | D, C |
| 1:48–1:53 | "durante a noite podem acontecer eventos" | U6 3:58–4:03 | C |
| 1:53–2:16 | "roguelike e survival horror… sem ficar tão ação, sem ficar tão terror… perde o medo" | **IL-19**: tela dividida, AÇÃO (U1 0:10, pistola) × MEDO (U6 4:20, Capelobo); a divisória pende para um lado e para o outro conforme a fala | P (rajada 1) |
| 2:16–2:32 | "concept arts… no ChatGPT… personagens, os monstros" | R10 0:02–0:12 → R10 0:26–0:32 → U8 0:02–0:10 | D |
| 2:32–2:38 | "um documento geral do jogo. Só que eu acabei perdendo" | **IL-20**: uma folha "UMBRIVER — DOC GERAL" que some em xerox, ironia leve | P |

### 2:38–5:30 · Começou no Roblox (arquivo 3)
| Tempo | Fala | Na tela | Modo |
|---|---|---|---|
| 2:38–2:47 | "um motivo para criar o jogo… uma história só esperando" | **IL-3**: o pesquisador na margem do rio à noite (respiro) | C |
| 2:47–3:02 | "escolher a engine… no Roblox… não ficou tão legal, vou explicar depois" | R3 0:47–0:58 (editor do Roblox, **cortar o topo**) | D |
| 3:02–3:12 | "um boneco preto… animações de ataque… o combate" | R1 0:26–0:32 → R4 0:18–0:24 (co-op e combate) | D |
| 3:12–3:22 | "a floresta ser gerada proceduralmente… áreas" | R6 0:08–0:18 (vista de cima) → R11 0:00–0:05 | D |
| 3:22–3:35 | "trilhas… canoas… margens… rios… navegar com a canoa… andar por trilhas" | R7 0:00–0:02 → R15 0:10–0:14 → R15 1:25–1:28 → R16 0:02–0:06 → R13 0:03–0:06 (um plano por palavra) | D (rajada curta) |
| 3:35–3:41 | "fiz tudo isso no Roblox… ficou muito bom" | R26 0:24–0:30 (canoa de dia) | D |
| 3:41–3:48 | "animações completas… correr, pular, atirar, segurar" | R19 0:00–0:04 → R20 0:00–0:03 | D |
| 3:48–3:53 | "já estava ficando com uma carinha de jogo" | R27 1:00–1:05 (noite com lampião) | D |
| 3:53–4:00 | "Mas teve umas coisas que eu não gostei" | corte seco, a música some: R6 0:28 parado | D |
| 4:00–4:07 | "toda vez… esperar míseros 30 segundos… um mapa de um quilômetro" | R6 0:28–0:37 (tela cinza esperando) + **IL-1**: contador mono subindo até "00:35" | D + P |
| 4:07–4:22 | "a textura do meu modelo 3D… ela vem borrada" | R11 0:20–0:29 (closes das folhas borradas no Roblox), zoom lento | D |
| 4:22–4:35 | "até cheguei a gravar uma parte disso aí… no Roblox eu não consegui" | R28 0:02–0:16 (a sua busca "roblox studio blur pixel nearest"; **cortar as abas do navegador**) | D |
| 4:35–4:48 | "migrando tudo para Unreal… onde tirava esse filtro de borrão… textura pixelizada" | U6 0:12–0:24 (folhas com o pixel nítido na Unreal) → U1 2:08–2:14; IL-5 no fim, borrado × nítido lado a lado | D, P |
| 4:48–5:02 | "escrever tudo do zero… apagar o repositório… as especificações" | **G-3** (grill.md rolando), com "35–38 s em Luau" no acento (IL-4) | D |
| 5:02–5:12 | "a ideia mais madura… eu e a IA conseguimos reconstruir" | **G-4** (git log rolando) | D |
| 5:12–5:24.37 | "quando eu passei para Unreal. Gente… três segundos" | U11 0:36–0:48 (a floresta nova; o editor do U2 tinha um carregamento preto) | D |
| 5:24.37–5:28 | "Eu conseguia gerar tudo de uma vez… Puh. Gerou. Pronto." | **IL-1**: "00:35" riscado → "00:03" no acento, no "gerou" | P |
| 5:28–5:30 | "fiquei muito animado com isso" | U1 0:54–0:56 | D |

### 5:30–7:30 · Não é só um prompt (arquivo 4)
| Tempo | Fala | Na tela | Modo |
|---|---|---|---|
| 5:30–5:41 | "o processo… não foi bagunçado não" | **IL-6**: documentos flutuando (com **G-5**) | D |
| 5:41–5:53 | "muita gente… digita um prompt… em dois ou três dias, não cometa erros" | **IL-21**: caixa de prompt falsa digitando "cria esse jogo pra mim em 2 dias. não cometa erros." | P, ironia |
| 5:53–6:04 | "sai uma coisinha boa… péssima prática pra dar continuidade" | IL-21: o "jogo" gerado (um quadro do R1) racha em xerox | P |
| 6:04–6:17 | "é necessário passos… sempre comecei pela base" | **IL-7**: o diagrama da direção começa (você → grill-me) | P |
| 6:17–6:58 | "uma skill que se chama grill-me… começava a me questionar… sistema de movimentação… questionário" | **G-6** (grill-me ao vivo), com IL-7 voltando em 6:51 | D |
| 6:58–7:16 | "começa pela base… documentação… seguir uma arquitetura" | **G-5** (as pastas de docs) → IL-7 continua (PRD → plano → fatias) | D, P |
| 7:16–7:24 | "ela sempre vai spawnando outras IAs" | U4 3:30–3:40 (lista de tarefas do Claude Code, **desfocar a barra lateral**) → IL-7: "fatias → 156 workers" | D, P |
| 7:24–7:30 | "o mais organizado possível" | R25 0:00–0:06 (tabela do plano) | D |

### 7:30–10:20 · Do modelo ao jogo (arquivo 5)
| Tempo | Fala | Na tela | Modo |
|---|---|---|---|
| 7:30–7:46 | "o processo que mais me custou… modelagem… cobrindo a imagem" | R9 0:02–0:10 → R12 0:02–0:10 (Blender) | D |
| 7:46–8:07 | "polígonos… texturizar… mapear a malha… a rig… esqueleto" | U7 0:36–0:45 → U4 0:07–0:15 | D |
| 8:07–8:26 | "o Opus e o Codex… entender melhor as animações" | U7 0:45–1:03 (andar e mirar) → R24 0:00–0:05 | D |
| 8:26–8:37 | "mais dois desafios… pagar créditos… Tripo ou Meshy" | **IL-22**: "TRIPO · MESHY · créditos" em mono, riscado devagar | P |
| 8:37–8:49 | "baixar uma IA local… uma 3060 Ti… optando pelo local" | **G-8** (IA local gerando) + "RTX 3060 Ti" em mono no canto | D |
| 8:49–9:09 | "cada geração no Tripo… criando conta… não valeria a pena" | G-8 continua (malha surgindo) | D |
| 9:09–9:14 | "uma IA chinesa… posso mostrar aqui na tela" | **G-8** com o nome do app visível + rótulo mono | D |
| 9:14–9:45 | "outra estratégia… plugin do Blender… várias câmeras tirando foto… juntar vários pedacinhos" | **G-9** (o plugin de textura com as câmeras) + rótulo com o nome certo da estratégia | D |
| 9:45–9:53 | "todos os personagens, os modelos" | U8 0:20–0:28 → U2 0:35–0:40 → **IL-9** (o Capelobo girando em xerox) | D, P |
| 9:53–10:09 | "menos a floresta… script de Python… acessar meu Blender… protótipo de árvore… de planta" | U11 0:06–0:15 (a floresta nova, feita por script) → R9 0:10–0:16 (o protótipo de árvore no Blender) | D |
| 10:09–10:20 | "a floresta ficou pronta muito rápido… no Roblox e na Unreal" | tela dividida: R11 0:05–0:15 × U1 1:00–1:10 | D |

### 10:20–12:11 · A lição dos testes (arquivo 6)
| Tempo | Fala | Na tela | Modo |
|---|---|---|---|
| 10:20–10:28 | "o projeto foi ficando maior" | **IL-13**: barras de commits por dia crescendo | P |
| 10:28–10:56 | "dificuldade… em relação a testes… TDD… não quebrar entrega anterior… sistema de armas" | U1 0:10–0:20 (pistola) → **IL-11**: o ciclo escrever → testar → passar | D, P |
| 10:56–11:10 | "a IA estava escrevendo teste para tudo… cada linha, um teste" | **IL-11**: a pilha de testes crescendo sem parar | P |
| 11:10–11:28 | "um ajustezinho… demorava 5, 6, 7 horas… falha… reinicia todo o processo" | **IL-11**: relógio girando dentro do ciclo falha → reinicia (sem número na tela, ver seção 5) | P (rajada 2) |
| 11:28–11:46 | "testes básicos de comportamento… mais rápidos… não simulam tempo" | **G-10** (testes rodando) | D |
| 11:46–11:55 | "a IA estava colocando timers… um teste demorava 5 segundos" | **IL-23**: cronômetro "5 s" multiplicado em grade | P |
| 11:55–12:00 | "tirasse tudo, toda essa tralha" | **IL-12**: "114 TESTES APAGADOS" | P |
| 12:00–12:08 | "só os testes unitários… mil testes em segundos… bem mais rápido" | **G-10** de novo: o contador verde, + "437 testes · 7 min" | D |
| 12:08–12:11 | "agora quem acaba testando essas coisas sou eu" | U3 0:45–0:48 (você no playground) | D |

### 12:11–13:32 · Os inimigos e os bugs (arquivo 7)
| Tempo | Fala | Na tela | Modo |
|---|---|---|---|
| 12:11–12:20 | "vai ter o Capelobo e uns soldados… os inimigos do dia" | U3 1:00–1:06 (soldado) → U6 5:10–5:13 | D |
| 12:20–12:26 | "o modelinho deles… as animações… o comportamento" | U7 0:36–0:42 → U4 0:15–0:20 | D |
| 12:26–12:32 | "uma patrulha… nunca vão andar sozinhos" | U3 1:46–1:52 (dois soldados andando juntos ao longe) → U3 1:06–1:10 | D |
| 12:32–12:35 | "quando eles te verem, vão começar a atirar" | U9 0:04–0:07 (o soldado sai da parede e atira) | D |
| 12:35–12:49 | "Alien, Metal Gear… máquina de estados da Unreal… um plano" | **IL-24**: máquina de estados (patrulha → suspeita → alerta → combate) desenhando | P |
| 12:49–12:56 | "montar um playground, para eu poder jogar" | U3 0:00–0:07 | D |
| 12:56–13:13 | "soldados parados se encarando… ligando o rádio… barulho muito chato" | **IL-14** (os bugs sem clipe), com o rádio em loop no som | C, ironia |
| 13:13–13:21 | "o Capelobo… eu só andava para trás e ele não conseguia me atacar" | IL-14: o Capelobo atrás do pesquisador de ré | C |
| 13:21–13:27 | "criei um ataque para ele, que fazia ele avançar" | U12 0:18–0:24 (o ataque que avança, com os Capelobos brigando entre si) | D |
| 13:27–13:32 | "mais um trilhão de bugs" | montagem relâmpago, 0,6 s cada: R14 0:10 → R17 0:03 → R18 0:04 → R22 0:05 → U2 0:38 (T-pose) → U1 1:32 (buracos) → R13 0:40 | D (rajada 3) |

### 13:32–15:41 · O jogador e o que falta (arquivo 8)
| Tempo | Fala | Na tela | Modo |
|---|---|---|---|
| 13:32–13:44 | "o combate do jogador… segurar uma arma… a movimentação" | U1 0:00–0:10 | D |
| 13:44–14:01 | "andar balança menos… correr balança mais… mira do Resident Evil… a mão treme" | U1 0:04–0:12 (andando com a pistola) → U10 0:01–0:10 (mirando, a mão tremendo) | D |
| 14:01–14:13 | "adicionar o co-op… servidor pronto com replicação" | U2 0:30–0:40 (os dois clientes, um mirando no outro) → U6 1:42–1:48 (tela dividida na mata) | D |
| 14:13–14:18 | "sistema de inventário e alguns baús" | U5 2:42–2:48 (Mochila e Depósito) | D |
| 14:18–14:22 | "muito mais modelos… muito bonita de se ver de dia" | U11 0:30–0:34 (a floresta nova de dia) | D |
| 14:22–14:32 | "de noite não consigo ver muita coisa… iluminação… não está do jeito que eu quero" | U6 3:03–3:10, faixas de cinema | C |
| 14:32–14:34 | "já estou chegando no MVP" | **IL-15**: painel (12 dias · 413 commits · ~100 h · 156 workers) | P |
| 14:34–14:47 | "melhorar esse modelo do Capelobo… muito zoado… assinar um Tripo" | U6 5:13–5:18 (o Capelobo de hoje) | C |
| 14:47–15:01 | "um clipe mostrando como eu queria… cartunesco… vale da estranheza" | U8 0:15–0:28 (o conceito) → **IL-9** | D, P |
| 15:01–15:06 | "vê o olho do bicho… isso aqui não é um tatu" | U8 0:08–0:10 (close no olho do conceito), punch-in até o grão estourar | P, ironia |
| 15:06–15:13 | "a canoazinha… deixando por último… sistema de navegação" | R15 0:20–0:25 → R26 0:00–0:04 (a canoa do Roblox, noite com lampião) | D |
| 15:13–15:31 | "de noite… não vai ter a menor ideia… uns trilhos… uma maneira de me localizar" | U6 3:10–3:30 (noite, lanterna) | C |
| 15:31–15:33 | "talvez um GPS" | "GPS?" em mono, pequeno, no canto | P |
| 15:33–15:40 | "É isso. Esse é o devlog de hoje… acompanhando aí no canal" | **IL-16**: o pesquisador de costas, olhos no escuro, "PARTE 2" | C |
| 15:40–15:41 | "Valeu!" | corte para preto | — |

Ritmo: as rajadas ficam em 4 pontos (ação × medo, a lista do Roblox, o ciclo dos testes e o trilhão de bugs); fora delas, planos de 4 a 9 s, como manda o perfil.

---

## 4. Ilustrações que eu faço

**Ferramenta: raea 0.1.8** (troca de 22/11; antes era o EffectCraft). Cada ilustração é uma composição em TSX em `_CLAUDE/raea/`, renderizada na GPU pela CLI (`raea render`). O método continua o mesmo: PNGs recortados viram placas (`ImagePlane`) no espaço 3D, e uma câmera virtual (`Camera3d`) passa entre elas; texto e formas por cima, em 2D. Testado antes num teste já apagado (IL-12 e uma cena 2,5D); as composições reais estão em `_CLAUDE/raea/`: as fontes do perfil, a paleta, o push-in com paralaxe e as faixas de cinema saem certos, a 25–28 ms por quadro.
- **Entrega no FilmCraft:** no Windows, o raea grava a transparência em QuickTime Animation (`--alpha --alpha-codec rle`), que o FilmCraft **não lê**. Converter cada saída para ProRes 4444 (`ffmpeg -i X.rle.mov -c:v prores_ks -profile:v 4444 -pix_fmt yuva444p10le X.mov`), que o FilmCraft lê com transparência, e pôr no XML da sequência (V3 tela cheia, V4 sobreposição).
- **Antes de entregar:** `raea check X.mp4` (texto cortado, contraste, áreas seguras, flashes, volume).

**Recortes (PNG com transparência):**
- **Conceitos** de `ArtSource/*/concept.png` (pesquisador, Capelobo, soldado, rato e armas), com fundo cinza liso, e os do clipe U8 (14-21), com fundo branco. Saem limpos por chave de cor.
- **Quadros do jogo:** o Capelobo e o pesquisador nos clipes U6 e U2. Como estão sobre a mata, precisam de recorte por máscara, com IA de remoção de fundo. O `onnxruntime` já está instalado; falta o modelo, que é uma instalação a combinar.
- **Cenário:** placas de profundidade feitas com os próprios quadros da mata (frente, meio e fundo separados), mais neblina e grão.

| # | O quê | Como (raea) | Modo |
|---|---|---|---|
| IL-1 | Contador da geração ("00:35" no Roblox; depois "00:35 → 00:03", o número que você fala) por cima do clipe | texto mono animado | P ✅ feita (raea) |
| IL-2 | Cartela "UMBRIVER" sobre o Capelobo ✅ feita (`_CLAUDE/raea/gancho.tsx`) | recorte do conceito em xerox + Big Shoulders, com punch-in | P |
| IL-3 | O pesquisador na margem do rio à noite, com lampião | recorte do pesquisador + placas da mata noturna (U6 3:00) em profundidade, com brilho no acento | C ✅ feita (raea) |
| IL-4 | Página do `grill.md` flutuando no escuro, com a linha do Roblox no acento | print real do arquivo como camada 3D, com câmera em deriva | D |
| IL-5 | O filtro de pixel: textura borrada contra pixel nítido | o mesmo recorte de um quadro do jogo, uma cópia suavizada e outra nítida, lado a lado | P ✅ feita (raea) |
| IL-6 | Documentos flutuando: CLAUDE.md, `.claude/rules/`, as 31 pastas, um grill.md | prints reais em camadas 3D, com a câmera atravessando | D ✅ feita (raea) |
| IL-7 | O diagrama da direção: você → grill-me → PRD → plano → fatias → 156 workers → o seu playtest | formas e texto, montados no ritmo da fala | P ✅ feita (raea) |
| ~~IL-8~~ | ~~O pesquisador numa mesa de acampamento~~ — fora: a fala não cita os "2 dias conversando" | | |
| IL-9 | O Capelobo em pôster xerox | recorte do conceito com limiar "fervendo" (2 a 3 vezes por segundo) | P ✅ feita (raea) |
| ~~IL-10~~ | ~~O chat com a frase das 2 horas~~ — fora: na fala são "5, 6, 7 horas" (ver seção 5) | | |
| IL-11 | O ciclo dos testes: escrever → testar → passar; depois a pilha crescendo e o relógio no loop falha → reinicia | formas e texto, sem número de horas | P ✅ feita (raea) |
| IL-12 | "114 TESTES APAGADOS" | palavra de impacto em tela cheia, troca fundo → acento | P ✅ feita (raea) |
| IL-13 | Commits por dia (78 · 29 · 34 · 8 · 6 · 34 · 31 · 19 · 48 · 22 · **75** · 29) e "437 testes · 7 min" | barras animadas com os dados do git | P ✅ feita (raea) |
| IL-14 | Os bugs da IA sem clipe: 2 soldados se encarando com "?", o rádio sem parar, o Capelobo atrás do pesquisador de ré | recortes do soldado (espelhado), do pesquisador e do Capelobo, mexendo como recortes de papel (deslize e balanço) | C, ironia leve ✅ feita (raea) |
| IL-15 | Painel de números | pôster, mono e Big Shoulders | P ✅ feita (raea) |
| IL-16 | Cena final: o pesquisador de costas, olhos no escuro, "PARTE 2" | recorte + placas noturnas + dois pontos de brilho, com faixas de cinema | C ✅ feita (raea) |
| IL-17 | "FEITO POR IA" e os nomes das IAs empilhando (Opus, Sonnet, Codex, Fable, Haiku) ✅ feita (`_CLAUDE/raea/gancho.tsx`) | palavra de impacto + lista mono entrando no ritmo da fala | P |
| IL-18 | "PROTÓTIPO" carimbado sobre a mata | carimbo em Big Shoulders, com tremor de 2 quadros | P ✅ feita (raea) |
| IL-19 | AÇÃO × MEDO: tela dividida, a divisória pendendo | dois clipes (U1 e U6) com máscara animada no meio | P ✅ feita (raea) |
| IL-20 | O documento geral que se perdeu | folha em xerox que se desfaz em grão | P, ironia leve ✅ feita (raea) |
| IL-21 | A caixa de prompt falsa ("cria esse jogo pra mim em 2 dias. não cometa erros.") e o "jogo" rachando | interface genérica no estilo do canal (sem marca de nenhum app) + quadro do R1 quebrando | P, ironia ✅ feita (raea) |
| IL-22 | "TRIPO · MESHY · créditos", riscado | texto mono com risco animado (só os nomes, sem logos) | P ✅ feita (raea) |
| IL-23 | Cronômetro "5 s" multiplicado em grade | grade mono que se enche | P ✅ feita (raea) |
| IL-24 | Máquina de estados do soldado: patrulha → suspeita → alerta → combate | caixas e setas desenhando | P ✅ feita (raea) |
**Sobre a OC:** o perfil pede uma OC 3D PSX, mas ela ainda não foi criada. Neste vídeo, o **pesquisador do jogo** faz esse papel, recortado.

**Quando produzir:** depois da narração gravada. Os tempos de cada ilustração saem da fala.

**Estado em 23/11 (v16, a valer):** `_CLAUDE/voz_cortes_v16.fcproj`. G-3, G-4, G-5 e G-10 ficam como **ilustração definitiva** (decisão do jonato). G-11 e G-12 gravados (U9 e U10). Floresta nova (U11) onde o assunto é a Unreal; IL-25 no lugar do plano noturno preto do gancho; trilha v13 sem os silêncios de 0:21–0:50 e 5:12–5:26. Faltam gravações reais só de G-6, G-8 e G-9 (hoje recriações).

**Estado em 22/11 (v12):** voz refeita em `_CLAUDE/audio_v2/` (compressão suave antes da normalização: menos platôs, pico −2 dBFS); mixagem final −13,7 LUFS e pico real −1,5 dBTP; o plano de 14:18 trocado (o anterior dava flash). Antes disso, v11: todas as ilustrações estão feitas no raea (`_CLAUDE/raea/gancho.tsx` e `bloco_a..d.tsx`, saídas em `_CLAUDE/raea/out/`) e montadas na `_CLAUDE/voz_cortes_v12.fcproj`. As gravações G-3, G-4, G-5, G-6, G-8, G-9, G-10 e G-12 entraram como **recriações provisórias** com material real (repositório do jogo, clipes existentes); uma gravação real que chegar substitui o arquivo `out/g<n>.mp4` correspondente. A recriação do G-6 tem falas redigidas a partir do `player-movement/grill.md`, não é a conversa literal.

---

## 5. Pendências suas

### Gravações que eu preciso (G-n)
Grave em 1080p60, tela limpa (sem texto de depuração no canto, sem barra lateral com nome de sessão ou de pasta). Os segundos são o mínimo; grave uns 5 s a mais em cada ponta.

| # | O quê | Mínimo | Entra em |
|---|---|---|---|
| ~~G-1~~ | ✅ coberto: R11 0:20–0:29 + R28 0:02–0:16 | | |
| ~~G-2~~ | ✅ coberto pelo resultado (U6 0:12–0:24, U1 2:08). Opcional: a tela do **Filter → Nearest** na Unreal, 8 s | | 4:35 |
| G-3 | O `grill.md` da geração do mundo aberto e rolando devagar, passando pela linha dos 35–38 s | 12 s | 4:48 |
| G-4 | `git log --oneline` rolando rápido no terminal | 8 s | 5:02 |
| G-5 | Explorer ou VS Code: `CLAUDE.md`, `.claude/rules/` e `docs/features/` aberto, com as 31 pastas | 15 s | 5:30 e 6:58 |
| G-6 | **Grill-me ao vivo**: você pede algo (de preferência sobre movimentação, como na fala), a IA pesquisa e manda as perguntas, você responde 2 ou 3 | 40 s | 6:17–6:58 |
| ~~G-7~~ | ✅ coberto: U4 3:30–3:40 (desfocar a barra lateral) | | |
| G-8 | A **IA local de 3D** gerando um modelo, com o nome do app visível (a "IA chinesa") | 30 s | 8:37–9:14 |
| G-9 | O **plugin de textura no Blender**: as câmeras em volta do modelo e a textura sendo projetada | 30 s | 9:14–9:45 |
| G-10 | Os testes de domínio rodando: centenas de verdes em segundos, com o total no fim | 15 s | 11:28 e 12:00 |
| G-11 | (opcional) Um soldado te vendo e atirando. Hoje entra o U3 4:04–4:10, sem tiro | 6 s | 12:32 |
| G-12 | Primeira pessoa com a arma: **correr** (a arma balançando muito) e **mirar** (mão tremendo). A parte de andar já está no U1 | 12 s (6 + 6) | 13:50 |
| ~~G-13~~ | ✅ coberto: U2 0:30–0:40 e U6 1:42–1:48 | | |
| ~~G-14~~ | ✅ coberto: U5 2:42–2:48 (Mochila e Depósito) | | |

**Faltam 7** (G-3, G-4, G-5, G-6, G-8, G-9, G-10), mais G-12 para correr e mirar. São telas de ferramenta que nenhum clipe mostra.
Prioridade, se não der para gravar tudo: **G-6, G-8 e G-9** (são blocos de 30 a 40 s sem nenhum clipe); depois G-10, G-12 e G-5. G-3 e G-4 dá para trocar por ilustração (IL-4 e IL-13).
Nome dos arquivos: `G-06.mp4`, `G-08.mp4`… na pasta `videos/`, e eu encaixo.

### Para conferir
- **Nome da estratégia de textura** (9:14): você falou "Stable Diffusion" e se corrigiu; eu cortei a correção. Me diga o nome certo para o rótulo.
- **"5, 6, 7 horas"** (11:15): nos logs, o caso documentado é o de 20/11, com 2h30. A fala fica como relato seu; na tela eu não ponho número de horas.
- **"Três segundos"** (5:24): os documentos medem de 0,7 a 1,5 s. Na tela vai o seu número, "00:03", que fica do lado seguro.
- **"Tudo nesse vídeo foi feito por IA"** (10:00): a frase fica, mas a edição e as gravações são suas. Se quiser, troco por um corte.
- **O que ainda está só no Roblox:** pela fala, a canoa ficou por último. Confirme se o lampião noturno também.

---

## 6. Trilha (Biblioteca de áudio do YouTube Studio)

Pesquisa de 22/11 nos filtros Dark, Sad e Calm, gêneros Ambient e Cinematic. Todas as faixas abaixo estão sob a **YouTube Audio Library License** (nenhuma Creative Commons); confira o crédito exigido na janela da licença de cada uma antes de baixar. **Escolhi pelos dados da biblioteca (gênero, clima, duração, artista), sem ouvir**: ouça no Studio e troque à vontade.

Regras de mixagem (perfil: o silêncio faz parte): a música fica bem abaixo da voz (voz em −14 LUFS, música uns 18 a 20 dB abaixo quando há fala) e **some** nos cortes secos. Entre blocos, a troca é por corte seco ou por 1 a 2 s de silêncio, nunca por crossfade longo.

| Tempo | Bloco | Faixa (artista · gênero/clima · duração) | Como usar | Alternativa |
|---|---|---|---|---|
| 0:00–0:21.6 | Gancho: o Capelobo | **Haunted Forest** (TrackTribe · Ambient/Dark · 4:00) | entra no preto, com o som da mata | Dead Forest (Brian Bolger · Cinematic/Dark · 2:06) |
| 0:21.6–0:34 | "duas semanas atrás, tava no Roblox" | **silêncio**, só o som do jogo | o corte seco do perfil | — |
| 0:34–0:51 | Unreal → cartela UMBRIVER | **Fog Mist** (TrackTribe · Ambient/Dark · 2:41) | volta baixa, cresce até a cartela em 0:47 | The Darkest Path (Jeremy Korpas · Cinematic/Dark · 2:21) |
| 0:51–2:38 | A ideia | **Exploring The Crystal Caves** (Asher Fulero · Ambient/Calm · 2:02) ✅ aprovada | cama baixa de curiosidade; na rajada ação × medo (1:53–2:16), só os golpes de efeito por cima (Natural Light saiu: triste demais) | Interstellar Mood (Nico Staf · Ambient/Calm · 2:44) |
| 2:38–3:53 | Começou no Roblox | **Nineties Pad** (Brian Bolger · Cinematic/Calm · 1:34) | nostalgia leve; acaba antes do "não gostei" | Lights (Patrick Patrikios · Ambient/Calm · 2:26) |
| 3:53–4:48 | Os 30 s e o borrão | **Glimpsing Infinity** (Asher Fulero · Ambient/Dark · 2:28) ✅ aprovada | entra depois de 1 s de silêncio (saíram Slow Sneak Up, Time to Spare e Under The Rug) | — |
| 4:48–5:12 | Do zero de novo | **Trudging Along** (Godmode · Ambient/Calm · 2:07) | "trabalho braçal", baixo | Intelligentsia (Godmode · Ambient/Calm · 2:31) |
| 5:12–5:30 | "Gente… Puh. Gerou. Pronto." | **silêncio** até o "Puh", depois **Laniakea** (The Grey Room / Density & Time · Ambient/Calm · 4:00) | abre no "Gerou" | Event Horizon (mesmos artistas · Ambient/Calm · 4:00) |
| 5:30–6:04 | O prompt mágico | **Devious Little Smile** (Godmode · Ambient/Dark · 2:02) | ironia leve na caixa de prompt falsa | Alien or Cake (Jimena Contreras · Cinematic/Dark · 2:40) |
| 6:04–7:30 | Os passos e o grill-me | **Phillip Glass Elevator** (Ezra Lipp · Cinematic/Calm · 2:17) | minimalista, combina com o diagrama montando | Nebular Focus (Dan Henig · Ambient/Calm · 1:59) |
| 7:30–10:20 | Do modelo ao jogo | **Owls** (Lish Grooves · Ambient/Calm · 4:02) | cobre o bloco inteiro (2:50) | Pulsar (The Grey Room / Density & Time · Ambient/Calm · 4:08) |
| 10:20–11:55 | A lição dos testes | **Faultlines** (Asher Fulero · Ambient/Dark · 2:25) | sobe até a rajada do loop (11:10–11:28); **corta seco** no "tralha" (11:55) (Anxious saiu: não foi achada no Studio) | Singularity (The Grey Room / Density & Time · Ambient/Calm · 5:14) |
| 11:55–12:00 | "114 TESTES APAGADOS" | **silêncio** + o impacto | — | — |
| 12:00–12:11 | Mil testes em segundos | **Event Horizon** (The Grey Room / Density & Time · Ambient/Calm · 4:00) | alívio, curto; mesma família da Pulsar e da Laniakea (saíram Helium, Lens e Colony) | — |
| 12:11–12:56 | Os soldados (Alien, Metal Gear) | **A Hand In The Dark** (Underbelly & Ty Mayer · Cinematic/Dark · 2:46) | furtivo, baixo | Nocturnally (Amulets · Cinematic/Dark · 3:03) |
| 12:56–13:32 | Os bugs | **Sloppy Clav** (Godmode · Ambient/Dark · 1:55) ✅ aprovada | ironia leve; a montagem relâmpago fecha no fim dela (Bed Bugs saiu) | — |
| 13:32–14:34 | O jogador, co-op, MVP | **Pulsar** (The Grey Room / Density & Time · Ambient/Calm · 4:08) ✅ aprovada | o trecho mais "pra frente" do vídeo; mesma família da Laniakea (From Here on In saiu) | — |
| 14:34–15:33 | O Capelobo zoado, a canoa, a noite | **Melancholia** (Godmode · Ambient/Sad · 1:52) | melancolia com ironia leve no "não é um tatu" | Elegy (Asher Fulero · Ambient/Sad · 2:42) |
| 15:33–15:41 | "Esse é o devlog de hoje… Valeu!" → PARTE 2 | **Haunted Forest** de novo | fecha como abriu, e corta para preto | The Last Goodbye (Telecasted · Cinematic/Dark · 1:56) |

**Montado no FilmCraft (22/11):** `_CLAUDE/voz_cortes_v03.fcproj`, sequência "Voz + trilha v03". A1 voz; A2 e A3 a música, alternando blocos (vizinhos se sobrepõem 0,3 s). Cada bloco entra 0,3 s antes da frase que o puxa (achada na transcrição da voz cortada), com nível em −22 LUFS, ducking pela própria voz (razão 3) e fades de 1 s na entrada e 1,5 s na saída; cortes secos em 0:21, 3:53 e 11:55. Medido: mixagem em −14,2 LUFS, pico −0,9 dBFS; na fala a voz fica em média 23,6 dB acima da música. Ajuste em relação à tabela: a Laniakea vai de 5:27 a 5:41 e a Devious Little Smile entra em 5:41. Script: `_CLAUDE/scripts/montar_trilha.py`.

São 16 faixas (algumas só por segundos). Se quiser menos trocas, dá para usar uma por ato: Haunted Forest (gancho e fim), Exploring The Crystal Caves (ideia e Roblox), Owls (processo e modelagem), Faultlines (testes e bugs) e Pulsar (o que falta).
