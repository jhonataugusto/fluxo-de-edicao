# Dossiê: devlog Umbriver #5

Fontes dos dados do `04-roteiro-topicos.md` (versão 2, com os takes). Repositório: `C:\Users\jhonata\Documents\umbriver-rust`. As citações são literais, das suas mensagens nas sessões do Claude Code (horário de Brasília) ou dos nomes dos takes ("sua nota"), só com a grafia arrumada.

## 1. Estrutura: o que a pesquisa no YouTube mostrou

Medido em 23/12/2026 pelo mapa de "mais reproduzidos" e pela legenda de cada vídeo. O mapa mostra o que as pessoas reveem, e não quanto tempo elas ficam. São poucos vídeos, então serve como pista.

| Vídeo | Views | Quem joga no final | Trecho mais revisto depois do começo |
|---|---|---|---|
| [Toddyn, terror disfarçado de infantil](https://youtu.be/PPb-bvqvXDQ) | 1,47 mi | a namorada, de 8:10 a 10:55 | 6:44, a personagem e o comercial do boneco |
| [oBrian, jogo do Mario](https://youtu.be/oUhKBOSCkUo) | 3,10 mi | ele mesmo, a partir de 8:00 | 6:11, a sala com o Toad morto |
| [GEMAPLYS, amigo medroso](https://youtu.be/fymq49OMp6A) | 2,35 mi | o amigo que leva o susto | 12:12, a hora do susto |
| [ProbIems, cada vez mais assustador](https://youtu.be/aLnLopSbwVo) | 5,89 mi | os amigos, por boa parte do vídeo | 26:57, amigo jogando |
| [jonato #1](https://youtu.be/wPdN24KK1No) | 198 mil | ninguém | 8:58, os modelos 3D com IA local |

O que virou regra no roteiro:
- Os quatro vídeos de terror acima de 1 milhão terminam com alguém jogando. Três deles prometem isso no começo. Por isso o bloco 11 e a promessa no gancho.
- No seu #1, o trecho mais revisto foi o passo a passo dos modelos 3D. Por isso o bloco 2 mostra etapa por etapa.
- Seu #2 caiu de 92,4% para 44,8% no primeiro minuto, com correção antiga logo depois do gancho (`jogodeterrorparte3/jornada.md`). Por isso bug e organização só entram depois da sereia.
- A ordem segue o "Formato devlog" de `aprendizados.md`: título cumprido na primeira metade, e o resto só por ponte de problema.

Os outros três seus (#2, #3 e #4) não têm mapa público de trechos revistos.

## 2. A Iara

| Fato | Fonte |
|---|---|
| Comentário do Rodrigo | resumo dos comentários que você colou em 20/12, 14h01 |
| 694 comentários lidos pela IA | sessão de 22/12, 7h28 |
| Corpo antigo: Capelobo com cor 5A9CA8 (azul); Curupira D8704A (laranja); Corpo-Seco B8AC94 (bege) | `data/iara.txt`, `curupira.txt` e `corpo_seco.txt` no commit 58e92193 |
| A primeira Iara, peluda e com a boca no peito, às 9h46 | `D:\3dengine-work\criaturas\concepts\iara_v1.png` |
| "tem como o design da iara ser mais feminino?" | 22/12, 9h53 |
| "Eles estão parecendo muito 2D" e a técnica da silhueta | 22/12, 10h20 |
| Cabelo indígena; cruz fora do Corpo-Seco | 22/12, 12h00; design em `docs/plans/2026-12-22-monstros-e-agua-design.md` |
| Nano Banana, Pixal3D na 3060 Ti, Claude no Blender; de ~19 mil para ~2.900 triângulos; segunda cauda da Ipupiara | resposta de 22/12, 15h22 |
| 2.879 triângulos, 44 ossos, 18 clipes, 2,10 m | relatório da frente `r2-corpos-agua`, 15h12 (eba97dfe, 80f74027) |
| Peças refeitas: cabelo, flor, guelras, rosto, tronco e braços | `docs/decisions.md:475` |
| Caixa laranja no peito, corpo que desmontava, guelras sem luz | relatório da mesma frente; `docs/decisions.md:477` e `:479` |
| "Refaz o som de hurt , death e attack da Iara , deixa mais monstrengo"; Ipupiara "parecendo de cachorro" | 22/12, 21h57 |
| 67 gerações de som da Iara, 1.076 créditos | `D:\sound-work\creditos.log` |
| 12 horas: design às 9h48 (57cf0eb1), voz às 22h05 (2dbfe69e) | git |
| Canto, reflexo, bote, água sem onda, guelras, 6 toques | `data/cards.txt` (carta 7), `game/src/world/water/lure.rs` |
| Em co-op, o reflexo usa o corpo de um companheiro só se ele estiver longe de você e da imagem | `lure.rs`, `could_be_a_friend` |
| O espelho d'água desfaz a pessoa falsa | `lure.rs`, `mirror_lures` |
| Parado era seguro; ficava de pé na tona; nascia em terra seca | `docs/decisions.md:489`, `:497` e `:495` |
| Quase só no cerco (5 min) e no eclipse; "Iara solta no entardecer" | relatório da frente `r2-rio`; 22/12, 20h11 |
| O grito de socorro existe, mas é baixo: média de -32 dB, contra -17 dB do berro de ataque, e toca uma vez só. Não achei ele no áudio do seu primeiro take | medido nos arquivos `Lure_Iara_01` e `_02` e no `23/12 02-14-52` |
| No take novo o grito se ouve sete vezes, de 0:07 a 0:17. É a cena 58, em que ele toca mais alto e repetido que no jogo normal | comparação do áudio do `23/12 14-36-06` com o som da cena |

**A referência pixelada.** Você contou em 23/12 que a referência errada foi a da Ipupiara. A imagem dela (`imagens/ipupiara-1`) tem mesmo o corpo em quadradinhos, e o pedido ao Nano Banana mandava fazer "low-resolution pixelated textures". O arquivo de estilo que foi anexado nesse pedido, `D:\3dengine-work\criaturas\v3d\ref_estilo.png`, é um print do Capelobo já dentro do jogo. No roteiro ficou só a Ipupiara, como você pediu.

## 3. Organização

| Fato | Fonte |
|---|---|
| "por que isso ta demorando o dia todo?"; ~30 min de conferência por commit | 18/12, 22h13 e 22h14 |
| "o jogo ja tem lore definida?"; bíblia até 2h18 | 19/12, 15h28; 20/12, 2h18; `docs/lore.md` |
| Receitas de objeto, textura e som | skills `hero-prop`, `texture` e `sound`, de 20/12 |
| Chão "muito artificial"; quatro versões | 20/12, 17h46; tarefas de 17h35 a 18h27 |
| 586 efeitos e ambiências; plano de 5 dólares; "parecem humanos falando" | 20/12, 19h40, 19h44 e 20h02 |
| Conta do ElevenLabs em 3.933 créditos antes da música do lobby e em 20.583 depois, de 40.000 no mês | sessão de som, 20/12, 20h50. A diferença, uns 16 mil, "provavelmente" foi a música feita no site: confirme no histórico |
| Efeitos de 20/12: uns 13 mil créditos | `D:\sound-work\creditos.log`, sem a linha da música |
| 193 IAs de 17 a 22/12: 112 Claude, 42 GPT e 39 Gemini; 19 de peça de PC fora da conta | contagem nas sessões, chamadas de subagente |
| Painel com 103 IAs ao meio-dia de 21/12 (111 às 13h43) | takes `21/12 12-00-41` e `21/12 13-38-19` |
| Lista de 12 itens | 21/12, 10h32 e 10h34 |
| 412 commits de 17 a 23/12; 234 em 21/12, sem contar merges | git |
| IA achar bug sem ver a tela | 22/12, 15h30 |
| Filmar o próprio jogo | `docs/testes/filme.md` |
| Robô que joga, com atraso e mira com erro | relatórios das frentes `r2-rio` e `r2-final` |

## 4. Rio, lobby, máscara, mata e final

| Fato | Fonte |
|---|---|
| "nenhum bicho a toca" antes de 22/12; equilíbrio, garra, virada | design de 22/12, seções 1 e 5 |
| Canoa na árvore a 11 m; canoa encalhada com o vão alagado | `docs/decisions.md:513` e `:515`; commit ceee9162 |
| Boiar ou afundar pelo peso | `data/items.txt`, linhas `body_` |
| Barco dos corrompidos, com dois tripulantes (existe desde 11/12) | `docs/decisions.md:158` |
| Ideia das mãos | 20/12, 1h07 e 11h35; nota do take `21/12 18-34-56` |
| Falas depois de morrer | `data/story/writings.txt` (`Cu_morte3`) |
| Mãos que oferecem a missão; pedras | `docs/decisions.md:411` e `:415` em diante |
| "um quadradão vermelho luminoso"; rádio quadrado; "tirar o máximo de quadrados possíveis" | 21/12, 10h32, 10h34 e 19h45 |
| Zoom na cara: pedido e retirado | 21/12, 10h32 (item 3) e 13h43 (item 0) |
| Conversa que não fechava ao sair de perto | 21/12, 13h51 |
| Mão "mais Monstrenga", "muito estranha de frente", cinza | 21/12, 16h33, 17h11 e 18h35 |
| "os sons estão muito feios" e as sílabas gravadas | 21/12, 13h43 e 15h28; `docs/decisions.md:404` e `:409` |
| Passo na areia com som de água; passo "corda de violão afinando" | 21/12, 10h32; 23/12, 1h35 |
| Máscara escura demais | 21/12, 12h00 |
| Carregar o pedaço: ar em 70%, barulho em 150%, lamparina que falha | `data/situations.txt`, `carrier=` |
| Noite por pedaço; com 6, cerco de 3 min 45 s e Matinta solta | `data/shards.txt`; `docs/testes/cenarios.md`, `noite-cacos` |
| Curupira, Corpo-Seco e as pistas | `data/cards.txt` (cartas 5 e 6) |
| Ideia do Curupira, @rarielsonlima2488; Cupendiepe | leitura dos comentários em 22/12, 7h28 |
| Corpo-Seco que não atacava; casaco tapando a tela | `docs/decisions.md:510` e `:509` |
| Mapinguari só sangra no umbigo | `data/cards.txt:49` |
| Dez armas, com o efeito de cada uma | `data/items.txt`, linhas `desc_67` a `desc_78`; `data/player.txt`, linhas `melee.` |
| Modelos das armas montados pelo Claude por script | `tools/weapon_models.py`, commit 2facb0e1, 22/12 |
| Escopeta do #4: "não achei que ficou tão bom" | transcrição do #4, bloco 10 |
| Imigração japonesa em 1929 (Tomé-Açu) e juta em Parintins | [Embrapa](https://www.embrapa.br/en/busca-de-noticias/-/noticia/18022735/imigracao-japonesa-na-amazonia-e-tema-de-livro), [Portal Amazônia](https://portalamazonia.com/cultura/torii-imigracao-japonesa-tome-acu-para/) |
| Selar, fenda, 6 s, quatro peças, 5 m | `docs/decisions.md:465` a `:471` e `:485` |
| Afogado que recuava sem fim; bichos matando o portador; máscara do avesso | `docs/decisions.md:499`, `:469` e `:516` |
| Ipupiara de 1564 | Gândavo, *História da Província Santa Cruz*, 1576, cap. IX ([archive.org](https://archive.org/download/historiadaprouin00ganduoft/historiadaprouin00ganduoft.pdf)). São Vicente fica no litoral paulista, não na Amazônia |

## 5. Onde a sua nota e o jogo não batem

| Sua nota | No jogo |
|---|---|
| foice com sangramento de 4 segundos | são 6 segundos; o 4 é o dano por segundo (`bleed:6,4`) |
| garrafa que atordoa chefe | ela abre a guarda por 6 segundos, e todo golpe fere. Quem atordoa o Mapinguari é a tesoura com chave, por 4 |
| granada indígena | cabaça de fogo. O projeto decidiu não atribuir arma a povo indígena (`rodada-2.md`, frente D) |
| afogados andando de barco | são os corrompidos. "O Afogado" é o chefe final |

## 6. Como os takes foram encaixados

- Os 73 takes somam 1h31. Vi quadros de todos, porque só pelo nome eu erraria: um dos "clipes de final do jogo" tem os créditos (`02-40-18`), e outro é o lobby com a máscara completa (`02-43-03`).
- Pasta `takes-tratados`:
  - o rojão clareado, com o original intacto;
  - o gancho da Iara (agora reserva do seu take) e as três lendas antigas, filmados pelo próprio jogo em 1080p. No gancho, o grito é o som dela, mais alto e repetido, e a voz de caça ficou muda. Isso foi feito numa cópia dos dados: o som do jogo não mudou.
- Pasta `imagens`: cópias dos conceitos de `D:\3dengine-work\criaturas`.

## 7. Para você confirmar

- Quem joga no teste.
- Se os sons ainda saem do plano de 5 dólares, e se os 16 mil créditos foram só a música.
- Os prints dos comentários do Rodrigo e do @rarielsonlima2488.
- O ok dos amigos para usar a voz deles.
