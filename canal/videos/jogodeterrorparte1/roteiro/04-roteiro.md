# Roteiro: A IA programou meu jogo de terror. E deu mais trabalho do que parece

Palavras: 1.265 na narração (sem os seus `[SUA LEMBRANÇA]`) · ~7:25 a 170 palavras/min · com as suas lembranças, as pausas e os respiros de gameplay, deve dar de 8:30 a 9:00 · Versão 1.1 (abertura nova: Capelobo → boneco) · 2026-11-22

Legenda: `[pausa]` ~1 s · `[pausa longa]` 2 s · **negrito** = ênfase · (lento)/(rápido) = ritmo
Tela: clipes R1–R27 (Roblox) e U1–U8 (Unreal), e ilustrações IL-1 a IL-16, todos descritos em [../mapa-de-edicao.md](../mapa-de-edicao.md). Os fatos vêm de [../devlog-base.md](../devlog-base.md).
Para você preencher: `[SUA LEMBRANÇA: ...]` é uma memória sua que eu não tenho; `[AJUSTE: ...]` é um ponto para conferir.

---

## 0 · Abertura fria (0:00–0:24)

*Abre: como o jogo foi do boneco ao Capelobo, e por que jogou tudo fora? (fecha no bloco 4)*

| Narração | Tela |
|---|---|
| | preto 1 s, só o som da mata à noite |
| (lento) Esse é o **Capelobo**. Ele vive na mata, de noite, num jogo de terror que eu tô fazendo. | U6 3:58–4:20, o Capelobo surgindo no escuro. Faixas de cinema |
| [pausa longa] | U6 6:00–6:08, ele na trilha com neblina |
| Duas semanas antes, o jogo inteiro era **isso aqui**. | corte seco, a música some → R1 0:16–0:30, o boneco preto no chão cinza. Faixas saem |
| [pausa] Do boneco até ele, quase todo o código foi uma IA que escreveu. E no meio do caminho eu joguei tudo fora e comecei de novo em outra engine. | R1 → U6 5:05–5:22, o Capelobo atrás do pesquisador |
| | IL-2: "UMBRIVER" sobre o Capelobo em xerox, punch-in lento |

## 1 · O que é o Umbriver (0:22–1:10)

*Pergunta aberta: como alguém dirige uma IA pra fazer um jogo? · Ligação: só que, antes, o jogo*

| Narração | Tela |
|---|---|
| Esse é o Umbriver. Um terror co-op em primeira pessoa, de um a quatro jogadores, no meio da Amazônia, com cara de PlayStation 1. | U6 0:00–0:20, a mata de dia |
| Você e seus amigos são pesquisadores de uma brigada da floresta. [AJUSTE: o objetivo da partida em uma frase, ex.: "entram na mata pra..."] | U5 2:04–2:14, a torre de vigia → U2 0:27–0:40, o pesquisador em co-op |
| De dia, o problema são os soldados que patrulham a mata. | U3 1:00–1:06, o soldado acenando |
| De noite, o problema é outro. | escurece → U6 3:00–3:15, a noite com lanterna. Faixas de cinema entram |
| [pausa longa] | silêncio, só som do jogo |
| Olha ele aí de novo. O Capelobo é do nosso folclore, e pelo jeito ele não gosta muito de visita. | U6 4:20–4:50, o resto da aparição (o começo já foi na abertura) |
| [SUA LEMBRANÇA: de onde veio a ideia do jogo, ou por que o Capelobo, em uma ou duas frases] | U6 6:00–6:08 (continua) |

## 2 · Respiro (1:10–1:20)

| Narração | Tela |
|---|---|
| Só que esse jogo não nasceu aqui. | IL-3: o pesquisador recortado na margem do rio à noite, com lampião. Câmera quase parada |

## 3 · Começou no Roblox (1:20–2:30)

*Pergunta aberta: por que sair de lá? · Ligação: mas*

| Narração | Tela |
|---|---|
| Ele começou no Roblox. [SUA LEMBRANÇA: por que começou pelo Roblox, ex.: "era onde eu já sabia mexer"] | faixas saem. R1 0:16–0:30, o boneco preto no chão cinza |
| Aquele boneco do começo era o primeiro teste: um chão cinza, um boneco preto e um facão. | R1 0:30–0:42, o boneco fica vermelho quando apanha |
| Aí vieram a floresta gerada sozinha, o rio, e a IA desenhando os conceitos das plantas e das árvores. | R5 0:21–0:40 → R10 0:02–0:12, a folha de conceitos |
| Depois as árvores no Blender, e elas dentro do jogo. | R12 0:42–0:54 |
| E a canoa. Guarda essa canoa, que ela volta. | R15 0:10–0:30, a canoa descendo o rio → R16 0:02–0:15, a canoa em co-op |
| Teve pistola, inimigo com barra de vida e a noite com lampião, que já tinha um clima bem do jeito que eu queria. | R23 0:09–0:30 → R27 1:00–1:20, a noite com lampião |
| E um teste com dezenas de bonecos fazendo todas as animações ao mesmo tempo, que parece uma academia de manequim. | R19 0:00–0:08 |
| Tava indo bem. Mas duas coisas me fizeram largar tudo e mudar de engine. | R6 0:08–0:28, a vista de cima da geração |

## 4 · A virada (2:30–3:20)

*Fecha: por que sair do Roblox · Ligação: por isso*

| Narração | Tela |
|---|---|
| A primeira foi o tempo de gerar o mapa. No Roblox, o quilômetro de floresta levava de **35 a 38 segundos**. A meta era trinta. | IL-4: a página do `grill.md` flutuando, com a linha "35–38 s em Luau" no acento |
| Pode ser que eu estivesse fazendo errado. Se você manja de Roblox, me conta aí nos comentários. | IL-4, deriva lenta |
| Mas na Unreal eu sabia resolver. O plano do mapa sai em uns **cento e oitenta milissegundos**, e o jogador nasce em menos de dois segundos. | U2 0:03–0:27, o início do jogo + rótulo mono "~180 ms · 0,7–1,5 s" |
| A segunda foi o visual. O Roblox ficava passando um filtro nas texturas, e eu não achei como desligar. Pra um jogo com cara de PS1, isso mata o estilo. Na Unreal, eu já sabia onde mexia. | IL-5: o mesmo quadro borrado e nítido, lado a lado |
| Então eu apaguei tudo. Repositório novo, pastas novas. No terceiro dia, quando peguei a IA trazendo coisa do Roblox pro projeto novo, eu mandei isso aqui. | IL-10 (versão curta): o chat com *"Pera, cê tá misturando Roblox??? Como assim?"* [AJUSTE: confirme o que ela misturou] |

## 5 · Não é só um prompt (3:20–5:00)

*Pergunta aberta: o que é "dirigir", na prática? · Ligação: só que*

| Narração | Tela |
|---|---|
| Quando alguém fala "fiz um jogo com IA", a imagem que vem na cabeça é essa: você digita "faz um jogo de terror", aperta enter e pronto. | IL-6 começa: tela preta com um campo de texto, o cursor piscando |
| Comigo não foi assim. Antes de qualquer código, eu montei as **regras do projeto**: como as pastas se organizam, o que pode depender do quê, como testar, como salvar no Git. | IL-6: CLAUDE.md e `.claude/rules/` flutuando em perspectiva |
| A IA lê isso toda vez que abre o projeto, tipo um manual da casa. | IL-6, câmera atravessando os documentos |
| Depois veio a parte que mais tomou tempo: o **grill-me**. A IA me entrevista, pergunta por pergunta, até cada decisão do jogo estar escrita. | IL-8: o pesquisador recortado numa mesa com papéis e lampião |
| Foram dois dias inteiros conversando, do dia 13 ao 15. Saíram uns dezessete documentos: a IA dos soldados, o combate, as criaturas da noite, como a partida termina, até os limites da violência. | IL-6: as pastas de feature empilhando, rótulos mono com os nomes |
| E ela não fica só anotando, ela discorda de mim. Na geração do mundo, eu tinha escolhido que, se o mapa de um jogador saísse diferente do mapa do host, o jogo só avisava e seguia. | IL-4: o `grill.md` da geração do mundo, rodada 3 |
| Na rodada seguinte, ela me mostrou o que ia acontecer: o servidor corrigindo a sua posição contra uma árvore que você nem vê. Eu mudei pra desconectar. | IL-4: rodada 4 no acento |
| Cada documento vira um plano dividido em fatias, e cada fatia vai pra um "worker", outra IA que só implementa aquele pedaço. Foram **cento e cinquenta e seis** workers. | IL-7: o diagrama você → grill-me → plano → fatias → 156 workers → seu playtest |
| Eu também pedi pra separar o que é regra do jogo do que é motor. Os shaders de PS1, por exemplo, viraram um plugin à parte. | R25 0:00–0:10, a tabela do plano no terminal → U4 3:27–3:45, o Claude Code (desfocado) |
| Pra mim essa é a parte que mais compensa: se eu fizer outro jogo, ou uma DLC, a IA já sabe onde cada coisa entra e o tamanho do trabalho. | IL-7, o diagrama inteiro |
| Então se um dia você for fazer jogo com IA, faz essa entrevista antes de pedir qualquer código. Sério. | IL-8 de novo, o pesquisador na mesa |
| Resultado: doze dias de Unreal, **quatrocentos e treze** commits. Só no primeiro dia foram setenta e oito. | rótulo mono "11/11 → 22/11 · 413 commits" |
| E já no primeiro dia eu perguntei uma coisa que ia voltar pra me assombrar: "por que demorou quase quarenta minutos?". Guarda essa também. | IL-10 (versão curta): *"por que demorou quase 40min?"*, com a data 11/11 em mono |

## 6 · Do conceito ao jogo (5:00–6:30)

*Ligação: e o visual?*

| Narração | Tela |
|---|---|
| O visual seguiu o mesmo esquema: eu decido, e a IA faz. | R10 0:26–0:32, as artes conceituais da mata |
| O conceito vem de uma IA de imagem. Eu sento com ela e acerto o estilo até ficar do jeito que eu quero. | U8 0:02–0:20, os conceitos do pesquisador e do Capelobo |
| Esse pesquisador tinha uma folhinha no peito. Eu não gostei. | U8 0:14–0:18, close do peito |
| [pausa] Pedi uma bandeira do Brasil no lugar. | U2 1:02–1:05, o patch do Brasil no jogo |
| Do conceito sai o modelo 3D, que vai pro Blender ganhar esqueleto e animação. | R9 0:02–0:12 → U7 0:39–0:55, o soldado mirando no Blender |
| Pra animar, eu pedi pra ela pesquisar os princípios de animação, juntar tudo numa skill e só depois começar. | U7 0:39–0:55 (continua) |
| E aí ele entra no jogo. Às vezes, entra assim, olha. | U2 0:30–0:41, a T-pose |
| [pausa] Mas na maioria das vezes, entra assim. | U4 0:00–0:20, os modelos no editor → IL-9: o Capelobo em xerox, "fervendo" |

## 7 · A lição dos testes (6:30–8:00)

*Pergunta aberta: por que uma feature simples levava horas? · Ligação: só que*

| Narração | Tela |
|---|---|
| Lembra dos quarenta minutos do primeiro dia? Nove dias depois, a coisa tinha piorado. | IL-10: o chat redesenhado, vazio |
| No dia 20, uma correção simples de IA estava levando mais de duas horas, e eu mandei isso. | IL-10: *"2 horas de feature? ta demorando muito, isso é por causa do TDD?"* |
| TDD é escrever o teste antes do código, o jeito "certo", de livro. E eu tinha certeza absoluta de que o culpado era ele. Quão ingênuo eu sou. | IL-10 (continua) |
| A IA mediu pelos registros, e a resposta foi outra. O TDD era uns **cinco a dez por cento** do tempo. | IL-11: pizza ou barra com 5–10% no acento |
| O resto era o ciclo: compilar, abrir o editor, rodar os testes de dentro do jogo e de rede, fechar, ajustar. De três a cinco minutos por volta, e até dez voltas por fatia. | IL-11: o ciclo girando, com rótulo "3–5 min × 10" (rajada curta) |
| Então eu mudei a regra. Teste só de regra pura, do tipo que roda mil em segundos, sem abrir editor nenhum. O que é sentido de jogo, se tá divertido, se tá pesado, quem testa sou eu, jogando. | U3 0:45–1:20, você testando no playground |
| E apaguei os testes lentos. | IL-12: "114 TESTES APAGADOS" em tela cheia, troca fundo → acento |
| A primeira fatia depois disso saiu em uns sete minutos, com **437** testes passando. | IL-13: "437 testes · 7 min" |
| E adivinha qual foi o dia mais produtivo do projeto inteiro? O dia seguinte, com **setenta e cinco** commits. Tá, confesso: nessa noite eu fui dormir e deixei ela adiantando a lista. Mas foi com os testes novos que ela conseguiu render sozinha. | IL-13: as barras de commits por dia, o dia 21 crescendo no acento |
| Ou seja, eu continuei testando. Só tirei do caminho os testes que me faziam esperar. | IL-13 parada, silêncio de 1 s |

## 8 · Bugs (8:00–9:00)

*Ligação: e como "quem testa sou eu", olha o que eu achei*

| Narração | Tela |
|---|---|
| E como agora quem testa sou eu, olha o que eu fui achando. | U1 0:00–0:10, a mata |
| Os soldados, quando iam investigar um barulho, paravam em grupo e ficavam se encarando, cara. Parecia reunião de condomínio. | IL-14: dois soldados recortados frente a frente, um "?" em cima |
| Se eu saía do campo de visão deles por um segundo, eles pegavam o rádio. E pegavam de novo. E de novo. | IL-14: o rádio piscando em loop |
| E o Capelobo, o monstro do jogo, nunca me alcançava se eu andasse de ré. O terror da Amazônia, vencido pela marcha à ré. | IL-14: o pesquisador recuando, o Capelobo atrás, na mesma distância |
| Lembra da canoa? | R14 0:08–0:20, a canoa voando |
| [pausa] Pois é. | R14 (continua) |
| E teve câmera entrando dentro de árvore, e um quadrado preto que resolveu cobrir os inimigos, e buraco no chão da floresta, e o remo atravessando o meu próprio corpo. | R13 0:39–0:50 → R22 0:04–0:10 → U1 1:30–1:40 → R17 0:02–0:10 |
| Tudo isso já foi corrigido. [AJUSTE: confirme] Os bugs novos, eu acho no próximo playtest. | U3 4:10–4:16, o corpo no chão |

## 9 · O que falta (9:00–9:40)

*Ligação: mas o jogo não tá pronto*

| Narração | Tela |
|---|---|
| E o jogo não tá pronto. Parte dele ainda tá no Roblox esperando a mudança. [AJUSTE: o que falta portar, ex.: "a canoa e o lampião da noite"] | R15 1:25–1:40 → R26 0:00–0:15, a canoa de noite com lampião |
| Até aqui foram uns doze dias, umas cem horas conversando com a IA, quase novecentos pedidos meus e mais de **treze milhões** de tokens escritos por ela. | IL-15: painel com 12 dias · 413 commits · ~100 h · 156 workers · 13,2 mi tokens |
| [SUA LEMBRANÇA: uma frase sua sobre como foi, ex.: o que mais te cansou ou te surpreendeu] | IL-15 (continua) |
| No meu ver, a IA faz o jogo que você consegue explicar pra ela. Quando eu sabia o que queria, ela voava. Quando eu não sabia, a gente ficava rodando junto. | U6 3:00–3:30, a noite escura |

## Fechamento (9:40–10:00)

| Narração | Tela |
|---|---|
| (lento) No próximo devlog, a canoa chega na Unreal, e o Capelobo ganha companhia na noite. [AJUSTE: confirme o que vem na parte 2] | U6 3:58–4:50, o Capelobo surgindo no escuro. Faixas de cinema entram |
| Se você quer ver o Umbriver crescer, se inscreve, que eu volto com a parte dois. | IL-16: o pesquisador de costas, olhos no escuro, "PARTE 2" em mono |
| [pausa longa] | IL-16, segura e corta para preto |

---

## Fatos usados e de onde vêm

| Fato no roteiro | Fonte |
|---|---|
| 35–38 s no Roblox, meta 30 s | `Umbriver/docs/features/world-generation/grill.md`, linha 38 |
| ~180 ms do plano; 0,7–1,5 s até nascer | `world-generation/notes.md`, linhas 17 e 19 |
| "Só avisa e segue" na rodada 3 → desconectar na rodada 4 | `world-generation/grill.md`, linha 57 |
| 12 dias, 413 commits, 78 no primeiro dia, 75 no dia 21 | `git log` do projeto |
| Dia 21: você pediu pra IA adiantar enquanto dormia | sua mensagem de 21/11, madrugada ("adianta alguns do grill aí... quando eu acordar") |
| "por que demorou quase 40min?" | sua mensagem de 11/11 |
| 2 dias de grill-me (13 a 15/11), ~17 documentos | datas dos arquivos em `docs/features/` |
| 156 workers, ~100 h, ~870 pedidos, 13,2 mi tokens (só do Claude) | sessões do Claude Code, contadas por script |
| TDD de 5% a 10%; ciclo de 3–5 min × 5–10 voltas | resposta do Claude em 20/11, medida pelos logs |
| 114 arquivos de teste apagados; 437 testes em ~7 min | commit `1032fd6` e log de 20/11 |
| Bugs dos soldados, do rádio e do Capelobo de ré | sua mensagem de 20/11 |
| Bandeira no lugar da folhinha; "Pera, cê tá misturando Roblox???" | suas mensagens de 16/11 e 13/11 |
| Filtro de pixel do Roblox | seu relato (sem registro nos logs) |
