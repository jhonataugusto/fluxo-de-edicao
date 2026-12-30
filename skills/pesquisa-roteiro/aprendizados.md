# Caderno de aprendizados: pesquisa e roteiro

O que está aqui vale mais que os guias. Registre logo na hora, com data. Padrão vindo de um vídeo só leva "(1 vídeo)"; promova para regra firme quando se repetir.

## Voz

Expressões que o jonato usa, palavras que ele nunca diria, tom que funcionou.

- **Perfil de comunicação:** `~/Documents/canal-jonato/videos/_voz-jonato/perfil-comunicacao.md` (2026-11-16, tirado de 2 vídeos antigos dele). Ler antes de escrever qualquer roteiro. Resumo: opinião na frente; pensa junto e admite quando não sabe; conta pela própria experiência; ri de si mesmo; aponta pra tela ("olha isso") e deixa a imagem entregar o clímax; callbacks falados ("lembra?", "adivinha"); humor por exagero e referência BR; emoção em uma frase e segue; leitura do tema no fim, marcada como dele ("no meu ver").
- 2026-11-16, terror VHS v4: o jonato não fala "E tem [X] que [Y]" / "Tem dev que..." / "teve gente que...". Regra: abrir a frase com o sujeito concreto (nome do jogo, do dev, "o pessoal") ou com "sabia que...?". Adicionado ao "Cheiro de IA" de `guias/escrita-falada.md`.
- 2026-11-22, devlog Umbriver v1: o jonato não gostou de "Eu não programei esse jogo. Eu dirigi." (contraste-slogan na abertura, também usado como título). Trocado por uma frase concreta: "Quem escreveu foi a IA. O que eu fiz foi passar dias explicando pra ela que jogo era esse." Regra (1 vídeo): nem a abertura nem o título no formato "não X, Y"; afirmar o fato concreto.
- 2026-11-22: ele quer também o roteiro em **texto puro** (só a narração, sem tabela, tela ou marcações de pausa) para ler. Gerar sempre `04-roteiro-texto.txt` junto com o `04-roteiro.md`.
- Ritmo de narração: medido ~179 palavras/min (narração preparada) e ~191 (comentário solto). Estimativa para ensaio com pausas: **170** até a leitura em voz alta do roteiro.
- 2026-11-16, terror VHS v1: o jonato achou o texto "com cara de Claude". Vícios encontrados: frases-slogan em série ("O corpo aguenta o pior. O que ele não aguenta é o talvez."), "não é X, é Y" repetido, fragmentos de ênfase soltos ("De propósito." "De verdade."), roteiro aparecendo ("a gente vai passar por três coisas", "E é aqui que...", "Agora pensa."), listas de três, nenhuma lembrança ou opinião concreta dele. Regra: no máximo 2 frases de efeito por vídeo; o resto em fala de conversa, com "eu" e lembranças reais dele (marcar `[SUA LEMBRANÇA: ...]` para ele preencher, nunca inventar). Ver "Cheiro de IA" em `guias/escrita-falada.md`.

## Argumento

- 2026-11-16, terror VHS: o jonato barrou o salto "estudo de rosto no chiado puro → filtro VHS te faz ver coisas". Regra: estudo de laboratório só sustenta o **mecanismo**; a afirmação sobre jogos precisa de um **caso real de jogo** (ex.: comunidade vendo algo que não existia). Não concluir por opinião o que o estudo não testou.

## Estrutura

O que funcionou ou não em esqueletos e aberturas; o que as referências dissecadas ensinaram.

- 2026-11-22, devlog Umbriver (1 vídeo): a abertura "35 s no Roblox → 1 s na Unreal → quem escreveu foi a IA → fazer jogo com IA dá mais trabalho do que parece" **não prendeu**. Motivos dele: começa técnico demais (segundos de geração não fazem ninguém sentir nada) e a promessa genérica soa como aula/anúncio. O que ele quer nos 5 primeiros segundos: **medo/estranheza**, mesmo num devlog sobre IA. A IA entra como o "disso pra aquilo" (boneco do Roblox → jogo na Unreal), não como tema anunciado. Aprovada: abrir no monstro no escuro ("Esse é o Capelobo..."), corte seco pro protótipo feio ("o jogo inteiro era isso aqui"), a IA numa frase concreta e fechar com um fato que abre pergunta ("joguei tudo fora e comecei de novo em outra engine") no lugar da promessa. Regra: em jogo de terror, a abertura começa no terror; número técnico fica pro bloco que o explica; trocar a promessa "eu vou te mostrar" por um fato que deixa a pergunta aberta quando a promessa soar genérica.

- 2026-12-23, devlog #5 (mapa de "mais reproduzidos" do YouTube, 4 devlogs de terror BR acima de 1 mi: Toddyn, oBrian, GEMAPLYS, ProbIems): os quatro terminam com **alguém jogando** (três com uma pessoa que não sabe o que vem), e três prometem isso no começo. No #1 do jonato, o trecho mais revisto foi o passo a passo dos modelos 3D com IA local (8:58). Regra a testar: prometer o teste no gancho, pagar no fim, e mostrar a criação do monstro etapa por etapa.

## Formato devlog (Umbriver)

2026-12-07, vindo dos dados do YouTube Studio do jonato. Vale para todo devlog do jogo de terror (Unreal + IA, folclore amazônico); para os ensaios, siga o resto da skill.

- **Público:** ~88% das views vêm da página inicial, gente que não viu os episódios anteriores. Cada vídeo se explica sozinho nos primeiros segundos; nada de "como vimos no ep. 1".
- **O que prende:** a evolução visual da criatura (modelo bugado → monstro final), o uso criativo de IA (áudio, modelagem, código), bugs bizarros de física e sustos reais. A comunidade gosta de sugerir lendas (Boitatá, Mapinguari, Harpia) e mecânicas.
- **Onde perdeu:** ~50% de queda no 1º minuto quando abriu listando novidades ou corrigindo coisas de episódios passados (bugs antigos, iluminação). Depois que a pessoa entende o desafio e vê o monstro nascer, a retenção estabiliza até o fim.
- **Estrutura (vídeo de 14 a 18 min):**
  1. **0:00–0:20 gancho:** gameplay/tensão do monstro do título + o conflito em 1 ou 2 frases (ex.: "fiz o [monstro] com IA pra caçar o jogador, mas ele ficou tão rápido que quebrou o jogo"). Proibido bug antigo ou interface no 1º minuto.
  2. **0:20–6:30 prato principal:** cumpre o título na primeira metade. Geração/modelagem com IA, primeiros testes, bugs engraçados, ajustes até ficar assustador.
  3. **6:30–11:30 melhorias e correções:** mapa, luz, áudio, criaturas antigas. Entram só por **ponte de problema** causada pelo monstro novo ("ficou pronto, mas no escuro ninguém via ele, então refiz a iluminação"); nunca "outra coisa que eu mudei".
  4. **11:30–fim clímax:** partida real de sobrevivência à noite com o monstro novo e os anteriores; fecha pedindo sugestão da próxima lenda/mecânica.
- **Títulos:** conflito, perigo ou resultado imprevisível envolvendo a criatura e a IA, entendível em 2 s por quem nunca viu o canal. Nada só descritivo (e lembrar da regra "não X, Y" acima).
- Ainda no formato de tópicos (ver "Decisões do jonato"); o esqueleto de retenção da fase 4 segue os 4 blocos acima.

## Pesquisa

Fontes que renderam muito, fontes que não valeram o tempo, armadilhas de verificação.

- 2026-11-16, terror VHS: o Reddit bloqueia agentes de pesquisa; frases da comunidade precisam ser coletadas à mão pelo jonato ou por outra via. Game Developer (entrevistas com devs) e PubMed/PMC renderam as melhores fontes.

## Decisões do jonato que mudam regras

- 2026-11-22, devlog Umbriver: o jonato prefere roteiro **"free-style", tudo em tópicos**, inclusive a abertura e o fechamento (ele escolheu isso em vez do híbrido com abertura por extenso). Formato: `04-roteiro-topicos.md`, um bloco por seção, com a ponte de entrada, os tópicos na ordem do que precisa sair, os números que não podem errar em negrito, `[SUA LEMBRANÇA]`/`[AJUSTE]` e a tela como sub-item. Ele fala com as próprias palavras na gravação. Substitui a entrega em duas colunas + `04-roteiro-texto.txt` como formato principal; o texto completo pode existir só como consulta. A pesquisa, o esqueleto de retenção e as pontes "mas/por isso" continuam valendo: é o que segura o vídeo quando a fala é solta.

- 2026-12-23, devlog #5: em cada bloco do roteiro em tópicos ele quer "fale sobre X", a **dificuldade** que teve, uma **colinha** do que entrou no jogo e o que mostrar. Três coisas não podem faltar em devlog: como ele organizou o trabalho no período, quais features entraram e quais desafios e bugs enfrentou. Os takes ele cataloga renomeando os arquivos em `Videos\`: não abrir nem encaixar take antes de ele terminar; o campo fica vazio até lá. Modelo: `videos/jogodeterrorparte5/roteiro/04-roteiro-topicos.md`.

- 2026-12-23, devlog #5, depois de ele comentar os takes: (1) o nome do arquivo é **nota dele**, então o texto entra no bloco como "sua nota", com as palavras dele, e nenhum take pode ficar de fora (conferir por script). (2) Com os nomes prontos, olhar quadros de todos os takes: só pelo nome dois do final iriam para o lugar errado, e apareceram WhatsApp aberto, spoiler dito em voz alta e takes sem som. (3) Nota dele pode divergir do jogo (nome de arma, segundos): corrigir na colinha e dizer. (4) Entregar também o `04-roteiro-voz.md`, só com o que ele fala, porque ele grava o áudio antes da edição. (5) Marcar uma **ilustração** por bloco, para a animação que vem depois do áudio. (6) Citação só vale se achada literal nas mensagens: uma da versão 1 estava errada.

- 2026-11-16: imagens de jogos de terceiros podem ser usadas livremente com crédito na descrição (substitui a regra "só fontes liberadas" do `03-decisoes.md`). Risco de remoção/strike foi avisado; manter `fontes-imagem.md` sempre completo para responder a reclamações.
- 2026-11-16: o jonato gosta de testar a tese com /grilling e prefere as perguntas pelo seletor nativo (AskUserQuestion), não em texto.

## Retenção

Lições do gráfico de retenção dos vídeos publicados (ver `guias/revisao.md`, modo aprender).
