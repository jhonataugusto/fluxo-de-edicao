# Devlog Umbriver #4: roteiro

**Título:** Transformei Lendas da Amazônia em Monstros de Videogame
**Thumb:** Matinta Pereira (plasma roxo / transe) + Boitatá (cobra de fogo). O gancho mostra os dois nos primeiros 5 s.
**Período:** 09/12 a 15/12. 299 commits, jogo reescrito do zero em Rust, sem game engine.
**Takes:** `C:\Users\jhonata\Videos\`, citados por `MM-DD HH-MM` (o nome do arquivo).
**Duração alvo:** ~12 min · ~1.550 palavras de narração a 170/min ≈ 9 min de fala + respiros de gameplay.

Legenda: `[pausa]` ~1 s · `[pausa longa]` 2 s · **negrito** = ênfase · `[SUA LEMBRANÇA: ...]` = só você sabe · `[AJUSTE: ...]` = conferir antes de gravar.

---

## Fio da história

**Promessa:** cada lenda vira um monstro com regras que vêm da própria lenda. Não é skin: o Saci rouba, o Mapinguari fede, o Boitatá vai atrás do fogo.

**Estrutura de cada monstro (repete e o público aprende o jogo):** o que a lenda diz → o que virou no jogo → o que deu errado → como ficou.

**Perguntas em aberto:**
1. Gancho: "e isso aqui **também** é o Boitatá" (o bake bugado). Responde no bloco H.
2. Gancho: "e nada disso usa game engine". Responde no bloco B, em menos de 1 min.
3. Matinta: "a skill dela ficou magrinha". Responde no fim do bloco F.

**Regras que vêm dos dados do #2 e do #3:**
- Assunto do título cedo: o primeiro monstro entra antes de 1:30.
- Técnico curto e depois de um monstro. A troca de engine cabe em 1 min.
- Imagem não repete a narração. Rir de si mesmo nos bugs. Respiro de 1–2 s depois de cada revelação. Final abrupto.

## Blocos

| Bloco | Tempo | Assunto | Takes |
|---|---|---|---|
| A | 0:00–0:30 | Gancho: Matinta, Boitatá, o Boitatá bugado | `12-14 19-16`, `12-14 21-48`, `12-14 20-06` |
| B | 0:30–1:25 | Sem engine, em 1 min | `12-09 16-21`, `16-40`, `22-55` |
| C | 1:25–2:30 | Capelobo, o primeiro (de ré de novo) | `12-09 16-24`, `22-50`, `22-53` |
| D | 2:30–4:15 | Mapinguari: fácil demais → dash e agarrão | `12-09 16-57`, `19-22`, `12-10 12-59`, `12-13 11-44`, `12-13 12-14` |
| E | 4:15–5:15 | Respiro: a mata e a ferramenta das mãos | `12-11 16-24`, `16-30`, `18-32`, `15-44`, `15-52`, `12-14 11-31` |
| F | 5:15–7:45 | Matinta Pereira | `12-14 15-16`, `15-56`, `16-23`, `19-15`, `16-47`, `19-16` |
| G | 7:45–8:50 | Saci | `12-14 19-02` |
| H | 8:50–11:00 | Clímax: Boitatá | `12-14 13-03`, `13-09`, `20-06`, `20-15`, `21-48` |
| I | 11:00–11:45 | Bastidor com humor | `12-10 15-07`, `12-12 11-52`, `12-15 12-31` |
| J | 11:45–fim | Próximo: co-op, canoa e lobby. Corte seco | `12-09 21-38`, `19-42`, `20-33` |

Takes que sobram (Shorts): `12-10 14-42` (depuração da IA), `12-09 16-57` inteiro (prova do chefe), `12-14 15-56` inteiro.

---

## A · Gancho (0:00–0:30)

| Narração | Tela |
|---|---|
| | preto 1 s, só o som da mata |
| (lento) Essa é a **Matinta Pereira**. | `12-14 19-16`: os clones de plasma roxo cercando a câmera |
| E esse é o **Boitatá**. Trinta metros de cobra de fogo. | `12-14 21-48`: o Boitatá saindo da mata, olhar-farol |
| [pausa] | |
| E isso aqui **também** é o Boitatá. | corte seco, a música some → `12-14 20-06`: a cobra toda bugada do bake. Segura 2 s |
| [pausa] Nessa semana eu peguei as lendas da Amazônia e transformei em monstros de videogame. E nenhum deles usa game engine. | rajada de 1 s cada: Saci (`12-14 19-02`), Mapinguari (`12-13 12-14`), Capelobo (`12-09 16-24`) |
| | Título "UMBRIVER" em xerox sobre a Matinta |

## B · Sem engine (0:30–1:25)

*Fecha a pergunta 2. Uma ideia, um minuto, e volta pro monstro.*

| Narração | Tela |
|---|---|
| No último vídeo o jogo tava na Unreal. Eu joguei a Unreal fora. | `12-09 16-21`: o mapa renderizando sem engine |
| [SUA LEMBRANÇA: por que largou a Unreal, em uma ou duas frases] | (continua) |
| Comecei do zero, em Rust, sem nenhuma biblioteca. A janela, o som, a rede do co-op, tudo escrito do zero, e quem escreveu o código foi a IA. | `12-09 16-40`: a névoa funcionando. Rótulo mono "0 bibliotecas · 299 commits · 7 dias" |
| No primeiro dia era um rasterizador na CPU, desenhando pixel por pixel. Dois dias depois foi pra placa de vídeo, e o jogo saiu de **[AJUSTE: fps antes]** pra **trezentos quadros por segundo**. | split rápido CPU x GPU, se tiver take; senão `12-09 22-55` |
| E a iluminação, sinceramente, ficou melhor que a da Unreal. Tá, eu provavelmente não configurei a saturação direito lá. Mas foi um prompt. | `12-09 22-55`: a iluminação. Respiro 2 s |
| Só que jogo de terror sem monstro é simulador de caminhada. | corte |

## C · Capelobo, o primeiro (1:25–2:30)

| Narração | Tela |
|---|---|
| O primeiro a voltar foi o Capelobo. A lenda fala de um bicho com corpo de gente e focinho de tamanduá, que pega quem anda sozinho de noite na mata. [AJUSTE: conferir a descrição] | `12-09 16-24`: o Capelobo entrando no jogo |
| No jogo ele é exatamente isso: só aparece de noite, te procura pelo barulho e foge do fogo. | o Capelobo rondando, os olhos brilhando no escuro |
| Aí eu coloquei o modelo 3D dele. E lembra que no devlog 2 o Capelobo andava de ré? | `12-09 22-50`: andando pra trás |
| [pausa] Pois é. Engine nova, mesmo Capelobo, mesma marcha à ré. | segura 2 s no Capelobo de ré |
| Arrumei a direção, mas tava tão escuro que eu não via nada. Então voltou a lamparina. | `12-09 22-53` → lamparina acendendo |

## D · Mapinguari (2:30–4:15)

*Pergunta: como um chefe deixa de ser fácil?*

| Narração | Tela |
|---|---|
| O chefe do jogo é o Mapinguari. Na lenda ele é um gigante peludo, com a boca na barriga, um fedor que dá pra sentir de longe e os pés virados pra trás. [AJUSTE: conferir] | `12-09 16-57`: a primeira prova de conceito do chefe |
| E eu quis que **tudo isso** fosse jogo. O fedor avisa que ele tá perto. O urro te diz pra onde correr. E a pegada dele aponta pro lado errado: se você seguir o rastro, você foge pra cima dele. | `12-13 12-14`: o Mapinguari na arena. Rótulos curtos: "fedor", "urro", "pegada ao contrário" |
| Antes dele, os inimigos comuns: patrulha, acampamento, briga entre bandos. | `12-09 19-22` → `12-10 12-59`, 6 s no total |
| Só que a primeira luta contra ele foi uma decepção. Era só dar um passinho pra trás que você desviava de tudo. | `12-13 11-44`: o golpe errando, o jogador recuando de boa |
| [pausa] Um gigante de três metros e eu desviando dele de ré. | segura 1 s |
| Então eu dei um dash pro jogador e um golpe novo pra ele: o Mapinguari sai correndo pra te agarrar. Se você não desviar na hora, ele te pega. | `12-13 12-14`: a investida, o agarrão, o dash |
| Agora sim dá medo. | respiro 2 s, só som |

## E · Respiro: a mata e as mãos (4:15–5:15)

| Narração | Tela |
|---|---|
| Lenda da Amazônia precisa de Amazônia. E a minha floresta tava assim. | `12-11 16-24`: a mata sem névoa, vazia |
| Vazia. Eu perguntei pra IA por que tava vazio, e depois dessa pergunta ficou isso aqui. | `12-11 16-30`: a mata cheia. Respiro 2 s |
| [SUA LEMBRANÇA: o que explicar da floresta, em 2 ou 3 frases: densidade, otimização, o que a IA mudou] | `12-11 18-32` |
| E uma coisa que a IA não dava conta: a posição das mãos. Toda arma ficava torta. | `12-14 11-31` 2 s: o fuzil flutuando no ombro do corrompido |
| Então eu fiz uma ferramenta pra ajustar na mão. Pra mim essa é a maior vantagem de não ter engine: se falta uma ferramenta, eu faço a ferramenta. | `12-11 15-44` → `15-52`: antes e depois |

## F · Matinta Pereira (5:15–7:45)

*Abre a pergunta 3 e fecha no fim do bloco.*

| Narração | Tela |
|---|---|
| Agora a minha favorita. | preto meio segundo, assobio |
| A Matinta Pereira. A lenda conta que é uma velha que vira pássaro, e de noite você escuta o assobio dela. [AJUSTE: conferir; e se você usa a parte do fumo/café] | `12-14 15-16`: a Matinta aparecendo |
| Então ela é um chefe que **voa**. Ela dá rasante, te agarra, te leva lá pra cima e te solta. | `12-14 15-16`: o rasante e o agarrão do alto |
| E eu dei poderes psíquicos pra ela. | `12-14 15-56`: o poder psíquico |
| [pausa] Só que olha isso. A skill ficou magrinha. Um fiozinho. Pra um chefe, não dava. | segura no fiozinho 2 s |
| Primeiro eu melhorei o arremesso de pedra, e trouxe o transe da Mula sem Cabeça pra ela. Quem viu o último vídeo lembra. | `12-14 16-23` |
| Depois fiz as partículas dela. Pedi as imagens no Nano Banana, numa grade, e o jogo recorta. | `12-14 19-15`: o atlas das spritesheets |
| E troquei os clones e o transe pra plasma roxo. | `12-14 16-47` |
| [pausa longa] | `12-14 19-16`: os clones cercando, os meteoros girando. Sem fala, só som |
| Isso sim é um chefe. | corte |

## G · Saci (7:45–8:50)

| Narração | Tela |
|---|---|
| O Saci não te mata. Ele te **atrapalha**, que é bem mais a cara dele. | `12-14 19-02`: o Saci chegando no redemoinho |
| Ele chega no redemoinho, dá uma baforada do cachimbo, te pega e te larga longe. | a baforada, o agarrão e o arremesso |
| E rouba os seus itens. Você abre a mochila e cadê. | o roubo, a mochila com o espaço vazio |
| Na lenda, dá pra prender o Saci com uma peneira, e o poder dele tá no gorro. No jogo tem os dois. E uma tarrafa que segura ele por quatro segundos. [AJUSTE: conferir o que a peneira e o gorro fazem na partida] | a peneira e o gorro no take |

## H · Clímax: Boitatá (8:50–11:00)

*Fecha a pergunta 1.*

| Narração | Tela |
|---|---|
| E o último. O que mais deu trabalho. | preto, estalo de fogo |
| O Boitatá. Uma cobra de fogo enorme. Na lenda ela protege a mata de quem bota fogo nela, e os olhos brilham feito farol. [AJUSTE: conferir] | concept |
| Primeiro eu gerei a imagem dele no Nano Banana, do Gemini. | `12-14 13-03` |
| Depois virei a imagem num modelo 3D no Meshy. E ficou bonitão. | `12-14 13-09`: o modelo girando. Respiro 1 s |
| Aí eu fui fazer a retopologia e o bake da textura, que é o que deixa o modelo leve pra rodar no jogo. E saiu isso. | `12-14 20-06` |
| [pausa longa] | segura 3 s no Boitatá bugado. Pode ter um som de erro |
| Lembra do começo do vídeo? Pois é. O protetor da floresta. | segura 1 s |
| A solução foi pedir uma versão reta dele, esticada. Cobra enrolada dá nó no bake. | `12-14 20-15`: a versão reta |
| E dentro do jogo ficou assim. A boca ficou um pouco enterrada no chão. Eu deixei assim mesmo. | `12-14 21-48`: o Boitatá entrando |
| [pausa] | respiro |
| Agora a parte que eu mais gosto. Na lenda ele protege a mata do fogo. No jogo, **o fogo atrai o Boitatá**. Acendeu a lamparina perto dele, ele vem ver. | o Boitatá virando pra uma luz [AJUSTE: precisa de take com o fogo atraindo; não achei gravação] |
| E no tempo seco o fogo dele espalha pelo mato. Então quem queima a floresta no meu jogo... é o próprio guardião dela, correndo atrás de você. | queimada se espalhando [AJUSTE: precisa de take da queimada] |
| E a ironia é que a culpa é sua, porque foi você que acendeu a lamparina. | `12-14 21-48`, o olhar-farol na câmera. Silêncio 1 s |

## I · Bastidor (11:00–11:45)

| Narração | Tela |
|---|---|
| Nem tudo foi produtivo, tá? Teve isso aqui. | `12-10 15-07`: você no YouTube. Acelerado 8x |
| E teve o menu. Que ficou um cocô. Depois eu arrumei, prometo. | `12-12 11-52`, 3 s |
| Lá pro fim da semana tinha tanto bug que eu anotei tudo e mandei resolver num prompt só. | `12-15 12-31`: a lista de bugs |
| E no meio disso eu descobri que o soldado corrompido finge de morto. [SUA LEMBRANÇA: foi de propósito ou foi bug?] | `12-15 12-31`: o soldado levantando |

## J · Próximo (11:45–fim)

| Narração | Tela |
|---|---|
| Ainda falta muita coisa. O co-op já roda, com servidor próprio, sem Unreal. A canoa voltou. E o lobby, que a IA portou da versão antiga. | `12-09 21-38` → `19-42` → `20-33`, 3 s cada |
| No próximo vídeo eu quero jogar isso com alguém. [SUA LEMBRANÇA: com quem, se já tem alguém] Me diz aí nos comentários qual lenda você quer ver virar monstro. | `12-14 19-16`: a Matinta, câmera parada |
| | **corte seco** no Boitatá rugindo |

---

## Checklist antes de gravar

- [ ] Preencher as `[SUA LEMBRANÇA]` (motivo da troca de engine, floresta, finge de morto, co-op).
- [ ] Conferir as descrições das lendas (Capelobo, Mapinguari, Matinta, Saci, Boitatá) numa fonte que você aceite. Eu escrevi a versão mais comum de cada uma, sem fonte verificada.
- [ ] **Faltam takes:** o fogo atraindo o Boitatá e a queimada (commits de 15/12, sem gravação). Sem eles, o fim do bloco H vira só narração em cima do `12-14 21-48`, e o clímax enfraquece. Recomendo gravar com os cenários `chefe-boitata` e `chefe-boitata-chuva` que já estão em `data/scenarios/`.
- [ ] Fps da versão CPU, para o contraste do bloco B (ou cortar a frase).
- [ ] A Mula sem Cabeça não é lenda da Amazônia. Ela aparece só de passagem (o transe da Matinta), então o título continua honesto.

## Fatos usados (dos commits)

- 09/12: projeto do zero em Rust, janela Win32, rasterizador na CPU, Capelobo, Mapinguari, corrompidos com patrulha, canoa, som próprio, co-op por UDP com host autoritativo.
- 11/12: render passa pra GPU (Vulkan), "jogo a 300 fps com a simulação em 60 Hz"; ferramenta de ajuste da primeira pessoa (`--fp`); mundo da Unreal portado.
- 13/12: "golpe que persegue, investida com agarrão do Mapinguari e dash do jogador".
- 14/12: grip pelo Blender; Matinta (voa, rasante, agarrão que solta do alto, transe, psíquico, meteoros, cópias de plasma roxo); Saci (redemoinho, baforada, roubo, leva pra longe, gorro e peneira); Mapinguari ganha "fedor, urro, cuspe e pegada ao contrário"; Boitatá "cobra de fogo de 30 m com sopro, olhar-farol, fogo-fátuo e corpo em brasa".
- 15/12: "fogo atrai o Boitatá" (60 m), queimada espalha fogo no seco, tarrafa prende o Saci 4 s.
- Total de 09/12 a 16/12: 299 commits.
