# Roteiro em tópicos: devlog Umbriver #1

Versão em tópicos · 2026-11-22 · alvo de 9 a 10 min (o tempo de cada bloco é só referência)

Como usar: em cada bloco tem a ponte de entrada, o que precisa sair (na ordem) e a tela. Fala do seu jeito.
- **Negrito** = número que não pode sair errado (as fontes estão em `04-roteiro.md`, em "Fatos usados").
- `[SUA LEMBRANÇA]` e `[AJUSTE]` = coisas que só você sabe ou precisa confirmar.
- A versão com o texto completo (v1.1) continua em `04-roteiro.md`, se quiser puxar alguma frase pronta.

---

## 0 · Abertura fria (~20 s)

- Abre no Capelobo, no escuro, e apresenta: é o monstro de um jogo de terror que você tá fazendo. Fala lenta.
  - Tela: preto 1 s com som da mata → U6 3:58–4:20 (ele surgindo) → U6 6:00–6:08 (neblina), faixas de cinema
- Corte seco: duas semanas antes, o jogo inteiro era um boneco preto num chão cinza.
  - Tela: R1 0:16–0:30, a música some
- Do boneco até o Capelobo, quase todo o código foi uma IA que escreveu.
- Fecha com: no meio do caminho você jogou tudo fora e recomeçou em outra engine. Não explica o porquê (fica pro bloco 4).
  - Tela: U6 5:05–5:22 → IL-2 "UMBRIVER"
- Evitar aqui: número técnico e "nesse vídeo eu vou te mostrar".

## 1 · O que é o Umbriver (~45 s)

- Ponte: "esse é o Umbriver".
- Terror co-op em primeira pessoa, de 1 a 4 jogadores, na Amazônia, com cara de PS1.
  - Tela: U6 0:00–0:20
- Vocês são pesquisadores de uma brigada da floresta. [AJUSTE: o objetivo da partida]
  - Tela: U5 2:04–2:14 → U2 0:27–0:40
- De dia, o problema são os soldados.
  - Tela: U3 1:00–1:06
- De noite, o problema é outro. Silêncio, e o Capelobo de novo (retoma a abertura). Ele é do folclore; piada seca de que ele não gosta de visita.
  - Tela: U6 3:00–3:15 → U6 4:20–4:50
- [SUA LEMBRANÇA: de onde veio a ideia do jogo, ou por que o Capelobo]

## 2 · Respiro (~10 s)

- Uma frase só: esse jogo não nasceu aqui.
  - Tela: IL-3

## 3 · Começou no Roblox (~70 s)

- [SUA LEMBRANÇA: por que começou pelo Roblox]
- Aquele boneco do começo era o primeiro teste: chão cinza, boneco preto, facão.
  - Tela: R1 0:16–0:42
- A floresta gerada sozinha, o rio, e a IA desenhando os conceitos das plantas.
  - Tela: R5 0:21–0:40 → R10 0:02–0:12
- As árvores no Blender e dentro do jogo.
  - Tela: R12 0:42–0:54
- A canoa: "guarda essa canoa, que ela volta" (volta no bloco 8).
  - Tela: R15 0:10–0:30 → R16 0:02–0:15
- Pistola, inimigo com barra de vida e a noite com lampião, que já tinha o clima que você queria.
  - Tela: R23 0:09–0:30 → R27 1:00–1:20
- Piada: o teste das animações parece uma academia de manequim.
  - Tela: R19 0:00–0:08
- Saída: tava indo bem, mas duas coisas te fizeram largar tudo.
  - Tela: R6 0:08–0:28

## 4 · Por que larguei o Roblox (~50 s)

- Motivo 1, o tempo do mapa: o quilômetro de floresta levava **35 a 38 s** pra gerar, e a meta era **30 s**.
  - Tela: IL-4
- Admite que talvez fosse erro seu; quem manja de Roblox, comenta.
- Na Unreal: o plano do mapa sai em **~180 ms** e o jogador nasce em **menos de 2 s**.
  - Tela: U2 0:03–0:27
- Motivo 2, o filtro nas texturas que você não conseguia desligar, e que mata o visual de PS1.
  - Tela: IL-5
- Apagou tudo: repositório novo, pastas novas.
- No terceiro dia, pegou a IA trazendo coisa do Roblox, e veio a mensagem *"Pera, cê tá misturando Roblox??? Como assim?"* [AJUSTE: o que ela misturou]
  - Tela: IL-10

## 5 · Não é só um prompt (~100 s)

- Ponte: a imagem que todo mundo tem de "fiz um jogo com IA": digitar "faz um jogo de terror", apertar enter e pronto. Com você não foi assim.
  - Tela: IL-6
- Antes do código, as regras do projeto: como as pastas se organizam, o que depende do quê, como testar, como salvar no Git. A IA lê isso toda vez, tipo um manual da casa.
  - Tela: IL-6
- O grill-me: a IA te entrevista, pergunta por pergunta, até cada decisão estar escrita. Foram **2 dias** (13 a 15/11) e **~17 documentos** (soldados, combate, criaturas da noite, fim da partida, limites da violência).
  - Tela: IL-8 → IL-6
- Ela discorda de você. O caso do mapa diferente do mapa do host: você escolheu "avisa e segue"; na rodada seguinte, ela mostrou o servidor te corrigindo contra uma árvore que você nem vê; você mudou pra desconectar.
  - Tela: IL-4
- Cada documento vira um plano em fatias, e cada fatia vai pra um worker: **156 workers**.
  - Tela: IL-7
- Separar regra do jogo e motor (os shaders de PS1 viraram um plugin). É o que mais compensa: num outro jogo ou numa DLC, a IA já sabe onde cada coisa entra.
  - Tela: R25 0:00–0:10 → U4 3:27–3:45 (desfocar a barra lateral)
- Dica de amigo: faz essa entrevista antes de pedir qualquer código.
- Números: **12 dias** de Unreal, **413 commits**, **78** só no primeiro dia.
  - Tela: rótulo mono "11/11 → 22/11 · 413 commits"
- Saída: no primeiro dia você perguntou *"por que demorou quase 40min?"*. Guarda essa.
  - Tela: IL-10

## 6 · Do conceito ao jogo (~90 s)

- Ponte: o visual seguiu o mesmo esquema, você decide e a IA faz.
- O conceito vem de uma IA de imagem, e você acerta o estilo com ela.
  - Tela: R10 0:26–0:32 → U8 0:02–0:20
- A folhinha no peito do pesquisador, que você trocou por uma bandeira do Brasil.
  - Tela: U8 0:14–0:18 → U2 1:02–1:05
- Do conceito sai o modelo 3D, que vai pro Blender ganhar esqueleto e animação.
  - Tela: R9 0:02–0:12 → U7 0:39–0:55
- Antes de animar, você pediu pra IA pesquisar os princípios de animação e montar uma skill.
- Piada: às vezes ele entra no jogo assim (T-pose)... mas na maioria das vezes entra assim.
  - Tela: U2 0:30–0:41 → U4 0:00–0:20 → IL-9

## 7 · A lição dos testes (~90 s)

- Ponte: lembra dos 40 minutos? Nove dias depois, a coisa tinha piorado.
- Dia 20: uma correção simples levando mais de **2 horas**, e a mensagem *"isso é por causa do TDD?"*
  - Tela: IL-10
- O que é TDD, numa frase. Você tinha certeza de que o culpado era ele ("quão ingênuo eu sou").
- A IA mediu pelos registros: o TDD era só **5 a 10%** do tempo.
  - Tela: IL-11
- O resto era o ciclo de compilar, abrir o editor, testar e fechar: **3 a 5 min** por volta, até **10 voltas** por fatia.
- A regra nova: teste só de regra pura (roda mil em segundos); o que é sentido de jogo, quem testa é você, jogando.
  - Tela: U3 0:45–1:20
- Apagou os testes lentos: **114 arquivos**.
  - Tela: IL-12
- A primeira fatia depois disso: **~7 min**, com **437 testes** passando.
  - Tela: IL-13
- O dia seguinte foi o mais produtivo: **75 commits**. Confessa que deixou a IA adiantando enquanto dormia, mas foram os testes novos que deixaram ela render sozinha.
- Fecho: você continuou testando, só tirou do caminho os testes que te faziam esperar.

## 8 · Bugs (~60 s)

- Ponte: agora quem testa é você, e olha o que você achou.
  - Tela: U1 0:00–0:10
- Os soldados parados em grupo se encarando (reunião de condomínio).
- O rádio sem parar, toda vez que você saía da vista deles.
- O Capelobo que nunca te alcança se você anda de ré (o terror da Amazônia vencido pela marcha à ré).
  - Tela dos três: IL-14
- Retoma: lembra da canoa? Pois é.
  - Tela: R14 0:08–0:20
- Em rajada: a câmera dentro da árvore, o quadrado preto nos inimigos, o buraco no chão, o remo atravessando o seu corpo.
  - Tela: R13 0:39–0:50 → R22 0:04–0:10 → U1 1:30–1:40 → R17 0:02–0:10
- Já foi tudo corrigido [AJUSTE: confirme]; os bugs novos aparecem no próximo playtest.
  - Tela: U3 4:10–4:16

## 9 · O que falta (~40 s)

- Ponte: o jogo não tá pronto, parte dele ainda tá no Roblox. [AJUSTE: o que falta portar]
  - Tela: R15 1:25–1:40 → R26 0:00–0:15
- Números: **~12 dias**, **~100 h** conversando com a IA, **quase 900 pedidos** seus, **13,2 milhões de tokens** escritos por ela.
  - Tela: IL-15
- [SUA LEMBRANÇA: como foi, o que mais te cansou ou te surpreendeu]
- A sua leitura ("no meu ver"): a IA faz o jogo que você consegue explicar pra ela. Quando você sabia o que queria, ela voava; quando não sabia, vocês ficavam rodando juntos.
  - Tela: U6 3:00–3:30

## Fechamento (~20 s)

- Próximo devlog: a canoa chega na Unreal e o Capelobo ganha companhia. [AJUSTE: confirme]
  - Tela: U6 3:58–4:50, faixas de cinema
- Inscrição: quem quer ver o Umbriver crescer, se inscreve pra parte dois.
  - Tela: IL-16, segura e corta pro preto
