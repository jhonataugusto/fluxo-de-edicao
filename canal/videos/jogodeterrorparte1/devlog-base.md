# Devlog Umbriver #1: base do roteiro

Formato: devlog de cerca de 10 minutos, com voz por cima de clipes, ilustrações e animações.

Fontes: as sessões do Claude Code (`~/.claude/projects/`), o git do jogo (`Documents/Umbriver`, 413 commits) e os documentos das features (`docs/features/`). Os horários do git estão no horário local. Os dos logs foram convertidos de UTC para o horário local (UTC−3).

---

## 1. Números confirmados (para pôr na tela)

| Dado | Valor | De onde vem |
|---|---|---|
| Mapa de 1 km no **Roblox** (Luau) | **35 a 38 s** (o plano levava 12,6 s e a voxelização 9 s). A meta era 30 s. | `docs/features/world-generation/grill.md`, linha 38 |
| Plano do mapa de 1 km na **Unreal** (C++) | **~180 ms** | `docs/features/world-generation/notes.md`, linha 17 |
| Geração completa até o jogador nascer (PC) | **0,7 a 1,5 s** | mesmo arquivo, linha 19 |
| Tempo de projeto na Unreal | 12 dias (11/11 a 22/11) | git |
| Commits | 413 | git |
| Features documentadas (grill + PRD + plano) | 31 | `docs/features/` |
| Tempo ativo com o Claude | ~100 h | sessões, sem contar pausas acima de 15 min |
| Seus pedidos ao Claude | ~870 | sessões |
| Subagentes (workers) lançados | 156 | sessões |
| Tokens escritos pela IA | **13,2 milhões** (Opus 8,4 M · Sonnet 4,0 M · Fable 0,6 M · Haiku 0,2 M) | sessões, sem duplicatas |
| Contexto relido do cache | 3,4 bilhões de tokens | sessões |

Sobre esses números:
- **"Menos de 3 segundos":** os documentos falam em 0,7 a 1,5 s no PC. Dá para dizer "em menos de 2 segundos", ou mostrar "35 s → 1 s".
- **Tokens:** não incluem os workers do Codex (GPT), que você usou até 20/11. O total real é maior.
- **Filtro de pixel do Roblox:** não achei registro nos logs. Esse motivo vai entrar só como relato seu.

---

## 2. O que os logs dizem sobre os testes (leia antes de gravar a narração)

Você se lembra assim: "largar o TDD 100% acelerou tudo". Os logs mostram uma história parecida, mas mais precisa.

**20/11, 19:44.** Depois de uma correção de IA de cerca de 2h30, você perguntou: *"2 horas de feature? ta demorando muito, isso é por causa do TDD?"*

O Claude mediu pelos logs e respondeu que **não era principalmente o TDD**. O tempo ia para:
1. **O ciclo de compilar e testar dentro do editor:** de 5 a 10 rodadas por fatia, cada uma de 3 a 5 minutos (recompilar e reabrir o editor para os testes).
2. **As fatias em fila,** porque mexiam no mesmo arquivo.
3. **Erros de especificação dele:** 27 minutos perdidos em uma fatia.
4. **O TDD em si:** de 5% a 10% do tempo.

Os workers ainda rodavam no **Codex**, numa caixa de areia, com uma "ponte de build" no meio.

**O que você decidiu, em sequência:**
- 19:46: *"vamos rodar os workers de volta ao claude."*
- 19:51: *"eu quero que voce construa apenas testes unitarios de comportamento de codigo. coisa que da pra testar rapido em segundos questão de 1000 testes. Sem tempo, sem teste de delay, sem PIE, sem nada. os testes vao ser comigo."*
- 19:59: *"Apagar todos"*. Saíram 114 arquivos de teste de editor e de rede (commit `1032fd6`).

**Antes e depois, medido:**
- **Antes:** fatia A da correção levou 31 min; fatia B, 45 min, com 10 ciclos de compilar e testar.
- **Depois:** a primeira fatia de regras puras da animação nativa ficou pronta em **cerca de 7 minutos**, com **437 testes verdes**.
- **No dia seguinte (21/11):** **75 commits**, o maior número do projeto. No dia 20 tinham sido 22. Cuidado: nessa madrugada você deixou a IA adiantando o trabalho enquanto dormia, então os 75 não vêm só da mudança nos testes. O roteiro já conta isso.

**Como eu narraria:** você não largou o teste, largou o teste **lento**. Ficaram os testes de regra pura, que rodam aos milhares em segundos. O que é sentido de jogo (está divertido, está pesado, a câmera está boa) passou a ser testado por você, jogando. Isso é verdade, é defensável e ensina mais do que "larguei o TDD".

A feature das "5 horas" não apareceu com esse número nos logs. O caso mais próximo e bem documentado é o de 20/11, de 2h30. Se você se lembra de qual foi a das 5 horas, eu meço.

---

## 3. Linha do tempo

| Quando | O que aconteceu | Material |
|---|---|---|
| **06 a 09/11** | Fase Roblox. O mapa procedural de 1 km chegou a 35–38 s de geração. | 27 clipes seus (1-1 a 2-5 e os de 07 a 09/11), ~25 min |
| **10/11, à noite** | Instalação da Unreal. Primeira sessão: *"eu ja estava criando-o no roblox, mas agora quero comecar a criar primeiro as regras do projeto do claude. /grill-me"* | log |
| **11/11** | **78 commits no primeiro dia:** regras do projeto, movimentação, geração do mundo e começo dos shaders PSX. Às 16:22: *"por que demorou quase 40min?"* | git e log |
| **12/11** | Shaders PSX feitos como plugin reaproveitável. Você fez questão: *"nao quero copiar o produto, quero saber o que foi usado"*. Coop e noite no mapa de teste. | log |
| **13/11, 01:36** | *"Pera, cê tá misturando Roblox??? Como assim?"*. Depois veio a ordem de apagar a versão Roblox do GitHub: *"novo repo, novas pastas, tudo novo."* | log |
| **13 a 15/11** | **Os 2 dias de grill-me:** cerca de 17 documentos de feature (economia da partida, IA, combate, entidades noturnas, fim de partida, facções, limites da violência e outros), mais os PRDs, os planos e a lista de assets. | `docs/features/*/grill.md` |
| **16/11** | Pipeline de assets: o Codex gera o conceito e a IA gera o 3D. O personagem pesquisador, com *"nao gostei dessa folhinha. coloca uma bandeira do Brasil no lugar."* Animações no Blender e mata amazônica refeita. | log e git |
| **17/11** | Soldado, Capelobo, rato, pistola e AK. Começo da IA e do combate. | log |
| **18 a 20/11** | ai-core, a maior sessão: 21 h ativas e 172 pedidos. *"testei, ta muito facil. Preciso que seja um pouco mais punitivo."* | log |
| **20/11, à tarde** | Playtest com IA bugada: soldados parados se encarando, rádio ligado sem parar, Capelobo que nunca te alcança se você andar de ré. **Mudança dos testes (seção 2).** | log |
| **21/11** | *"adianta alguns do grill aí pra gente ter uma versão jogável"* antes de dormir. 75 commits. Bugs do playtest: uma luz gigante piscando e jogador perdido sem trilhas. | log e git |
| **22/11** | Mata densa, lugares da floresta, abrigos, UI e comandos de console. Você grava os clipes da Unreal. | 8 clipes, ~25 min |

---

## 4. Esqueleto de 10 minutos

| Tempo | Bloco | Na tela | Ideia da narração |
|---|---|---|---|
| 0:00–0:30 | Abertura fria | Roblox gerando o mapa e o contador em 35 s, lado a lado com a Unreal em ~1 s | "O mesmo mapa. 35 segundos contra 1." |
| 0:30–1:15 | O que é o Umbriver | Clipes do dia 22/11: floresta, noite, soldados, Capelobo | Terror co-op na Amazônia, estilo PSX |
| 1:15–2:30 | Como começou, no Roblox | Clipes de 06 a 09/11 | O protótipo, o que funcionou e onde travou |
| 2:30–3:15 | A virada | Texto na tela com os números da geração e o filtro de pixel | Os dois motivos, mais "talvez eu tava fazendo errado" |
| 3:15–5:00 | **Não é só um prompt** | Pastas, CLAUDE.md e regras; trechos do grill-me; a lista de 31 features | Os 2 dias de grill-me até chegar num esboço jogável. Você dirige, a IA executa. |
| 5:00–6:30 | Do conceito ao jogo | Conceito, modelo 3D e personagem no jogo; a bandeira do Brasil | Pipeline de assets e animação |
| 6:30–8:00 | **A lição dos testes** | O print de "2 horas de feature?", o gráfico de 22 → 75 commits/dia e os 437 testes em 7 min | Seção 2 |
| 8:00–9:00 | Bugs que viraram conteúdo | Soldados se encarando, rádio sem parar, Capelobo de ré | A parte engraçada, e você como o testador |
| 9:00–10:00 | O que falta e o próximo devlog | O que ainda está no Roblox; os números de token e de commits | Fechamento e gancho para a parte 2 |

---

## 5. Lacunas

- **Sessões da fase Roblox:** não estão no Claude Code. A conversa mais antiga sobre o jogo é de 10/11, já na Unreal. Se você usou outro lugar (o assistente do Roblox Studio, o chat do Claude.ai), dá para buscar lá. Senão, os clipes e os números do `grill.md` cobrem essa fase.
- **O que ainda está só no Roblox:** preciso que você liste para fechar o bloco final.
- **Conteúdo dos clipes:** só sei a data e a duração de cada um. Marque o que cada clipe mostra, ou peça que eu extraia um quadro de cada.
- **Prints das conversas:** as citações acima são literais e dá para recriá-las na tela.

## 6. O que gravar agora (tudo é real, nada é encenado)

- O VS Code ou o Explorer mostrando `CLAUDE.md`, `.claude/rules/` e `docs/features/` com as 31 pastas.
- Um `grill.md` aberto e rolando (o da geração do mundo tem os números do Roblox).
- Os testes de domínio rodando: centenas de testes verdes em segundos.
- `git log` rolando na tela (413 commits).
- Uma rodada curta de grill-me ao vivo sobre algo que falta portar.
