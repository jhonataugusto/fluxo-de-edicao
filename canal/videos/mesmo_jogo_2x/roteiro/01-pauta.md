# Pauta: o mesmo jogo na Unreal e sem engine

- **Formato:** devlog Umbriver, duração-alvo de 12 a 15 min
- **Data:** 2026-12-28 · Fase 1, **aguardando a sua escolha** entre as três opções

## Pergunta central (recomendada)

**Se a IA já faz uma engine em 15 dias, pra que serve a Unreal?**

## Promessa

No fim, você vai saber o que dá para largar, o que faz falta e o que o jonato colocaria no lugar: um núcleo em Rust com a lógica em peças que trocam com o jogo aberto.

**Objetivo da ideia (jonato, 2026-12-28):** deixar a criação do jogo mais rápida para os **agentes**. Não é para o jogador final editar nada.

A ideia é a **resposta** do vídeo. No título ela não funciona, porque é técnica demais para quem está passando pela página inicial.

## As três opções

| # | Pergunta | Título provisório | Prova no YouTube | O que exige |
|---|---|---|---|---|
| **1 (recomendada)** | Se a IA já faz uma engine em 15 dias, pra que serve a Unreal? | Fiz o MESMO JOGO 2 VEZES com IA: na UNREAL e SEM ENGINE | "Mesmo jogo em duas engines" fez 126 mil e 164 mil em canais que costumam ter menos de 500 views | Gravar as duas versões lado a lado e medir o que falta no placar |
| 2 | Dá pra IA mexer no jogo inteiro sem conseguir quebrar nada? | A IA REESCREVE meu jogo ENQUANTO eu jogo | "IA controla o meu jogo" rendeu 3x a mediana em dois canais brasileiros | Colocar o TypeScript dentro do Umbriver antes de gravar |
| 3 | Por que tanto jogo está largando Unity e Unreal? | A definir | O tema puxa (11,3x), mas a Uniday Studio já fez este ângulo | Pesquisa; é o que menos usa o que só você tem |

A opção 2 pode ser o clímax da 1, ou o vídeo seguinte.

## O que já existe (busca de 2026-12-28)

"Múltiplo" é quantas vezes o vídeo passou da mediana do próprio canal.

| Vídeo | Canal | Views | Múltiplo | Idioma |
|---|---|---|---|---|
| [I Made The Same Game in Unity and Godot](https://youtu.be/WB7v-ezqcJM) | Thomas Grové | 164 mil | 713x | EN |
| [I Made the Same Game TWICE To See Which Engine is Better](https://youtu.be/CR9vtmYozDE) | SimonStache | 126 mil | 301x | EN |
| [Porque eu não uso GAME ENGINE para CRIAR JOGOS com IA](https://youtu.be/fnVdtHFXDsY) | Uniday Studio | 38 mil | 11,3x | PT |
| [Can AI Make a Game Engine?](https://youtu.be/R_uf5OfMGio) | The Cherno | 529 mil | 7,1x | EN |
| [CRIANDO um JOGO usando APENAS JAVA (sem game engine)](https://youtu.be/saYSQZPjDWI) | Ferplay | 49 mil | 5,8x | PT |
| [Claude Makes GTA 6 In Unreal Engine vs From Scratch](https://youtu.be/kHcXpGXzN6c) | Minimunch | 567 mil | 4,1x | EN |

**Lacuna:** nas buscas em português não apareceu ninguém que fez o próprio jogo duas vezes, com e sem engine. A Uniday defende a tese falando para a câmera, por 25 minutos, sem comparação lado a lado.

**Cuidado com repetição:** no #4 você já contou a troca nos 3 primeiros minutos, citando a Uniday, e disse que queria **medir** teste, compilação e desempenho. Este vídeo entrega a medição. A história da troca cabe em uma frase.

## Placar: o que já está levantado

| | Unreal 5.8 | Sem engine (Rust) | Ressalva |
|---|---|---|---|
| Período | 11/11 a 08/12, 28 dias | 09/12 a 23/12, 15 dias | A segunda vez reaproveitou regras, modelos e design da primeira. Diga isso no vídeo |
| Commits | 1.103 | 711 | |
| Código | ~111 mil linhas de C++ e C#, mais 2.833 assets | ~180 mil linhas de Rust, 0 bibliotecas | |
| Testes automáticos | `[AJUSTE]` | 2.834 | |
| Mudar uma linha | `[MEDIR]` | 101 a 131 s hoje; ~11 s com compilação incremental | Medido numa cópia, nesta máquina |
| Quadros por segundo | `[MEDIR]` na mesma cena | 100 a 250, pico perto de 300 | Número que você falou no #4 |
| Tamanho | pasta de 30 GB, com cache | 19 MB de executável + 313 MB de arquivos | Empacote a versão da Unreal para comparar justo |

Dica de graça: `incremental = true` em `[profile.release]` derruba a sua espera de ~100 s para ~11 s por mudança.

## O que corrigir na tese antes de gravar

1. **"Os jogos não estão mais usando engine padrão" é exagero.** Unreal e Unity ainda lideram. O que dá para dizer: engine própria subiu de 19% para 23% e a Unreal caiu de 42% para 35%. A margem de erro é de 3 pontos e a pesquisa **não** diz que o motivo é a IA. Essa ligação é leitura sua, marque como sua.
2. **A ideia híbrida não é nova, e isso ajuda você.** Minecraft e Roblox já separam jogo e script, e a Unreal 6 vai por esse caminho. O novo é uma pessoa sozinha, com IA, conseguir fazer a dela.
3. **"Controle total com segurança" precisa de um limite claro:** o script manda em tudo **do jogo** e em nada **do computador**.
4. **Não diga que o Verse controla o editor da Unreal.** Ele cuida do jogo; o editor fica com Python e MCP. Uma linguagem só para os dois é a parte da ideia que vai além da Unreal 6. A Godot já faz isso, então a fala segura é "a Unreal separa, eu quero juntar".

## Fatos para usar

| Fato | Fonte | Confiança |
|---|---|---|
| Unreal 35% (era 42%), Unity 28% (era 30%), engines próprias 23% (era 19%); 2.600 pessoas, 69 países | [Events for Gamers, sobre a GDC de nov/2026](https://www.eventsforgamers.com/gdcs-state-of-the-game-industry-november-2026/) | Média: fonte secundária, conferir no relatório |
| RimWorld saiu da Unity para a engine própria Waylith; 2 a 4x mais rápido nos testes deles; modpack de 1.500 mods foi de 14 para 6 min | [Ludeon, 12/10/2026](https://ludeon.com/blog/2026/10/announcing-the-waylith-engine-and-update-1-7/) | Alta. O post não fala em IA |
| Unreal 6 sai sem Blueprints e sem o sistema de Actors desde o Early Access; a lógica do **jogo** vai para a linguagem Verse e o C++ fica em render e física | [Game Developer, 23/11/2026](https://www.gamedeveloper.com/programming/unreal-engine-6-to-remove-blueprints-and-actor-gameplay-framework-from-the-beginning), [Inven Global, 03/11/2026](https://www.invenglobal.com/articles/28098/epic-games-will-remove-blueprints-and-actors-from-unreal-engine-6) | Alta. O post original da Epic não abriu para leitura |
| O **editor** da Unreal não é do Verse: hoje quem automatiza é o Python, que não roda no jogo, e a IA entra por MCP. Na 6, a cobertura da keynote aponta o mesmo caminho | [documentação da Epic](https://dev.epicgames.com/documentation/en-us/unreal-engine/scripting-the-unreal-editor-using-python), [Game Makers, 03/11/2026](https://gamemakers.jp/article/2026_11_03_149187/) | Alta para hoje; média para a 6 |
| A Epic usou IA para converter mais de 20 mil Blueprints do Fortnite em cerca de 3 milhões de linhas de Verse; o protótipo já rodava umas duas semanas depois do início, e o prazo esperado era de anos | [80.lv, citando Marcus Wassmer, da Epic](https://80.lv/articles/unreal-engine-6-will-not-include-blueprints-gameplay-framework) | Alta para a citação; ainda é protótipo |
| Na Godot, o editor aceita extensão em GDScript, a mesma linguagem do jogo. A própria documentação avisa que não há proteção contra mau uso nem desfazer | [plugins](https://docs.godotengine.org/en/stable/tutorials/plugins/editor/making_plugins.html), [código no editor](https://docs.godotengine.org/en/stable/tutorials/plugins/running_code_in_the_editor.html) | Alta |
| Tim Sweeney disse que os modelos de IA atuais viram pouco Verse no treino, e que isso muda até janeiro | mesma | Alta. É o argumento a favor do TypeScript, que a IA já conhece bem |
| Minecraft Bedrock roda scripts em JavaScript (TypeScript compilado) e tem um "Watchdog" contra script travado | [Microsoft](https://learn.microsoft.com/minecraft/creator/documents/scripting/introduction), [Bedrock Wiki](https://wiki.bedrock.dev/scripting/script-watchdog) | Alta para o script; o núcleo em C++ está `[VERIFICAR]` |
| A linguagem do Roblox tirou o acesso a arquivos e processos para ser segura | [Luau](https://luau.org/sandbox) | Alta |
| Fractureiser, junho de 2023: mods de Minecraft Java infectados roubavam a conta, o Discord e os cookies do navegador | [investigação da comunidade](https://github.com/fractureiser-investigation/fractureiser) | Alta. É o melhor exemplo do porquê da jaula |
| El Gato pediu para tirar as 10 coisas mais pesadas do mapa e o Claude removeu a cidade; o jogo não sumiu | [Antihype, 22/12/2026](https://antihype.com.br/c/ia/el-gato-banido-claude-8-mil-prints-apagou-cidade) | Alta |

## TypeScript ou Rust puro? Medição de 2026-12-28

Com o objetivo de acelerar agentes, o Rust sozinho resolve. A lógica vira um módulo pequeno, compilado como DLL, e o jogo troca a DLL sem fechar. Protótipo em `../prototipo_dll/`, sem nenhuma biblioteca.

| | TypeScript | Rust em DLL |
|---|---|---|
| Mudar uma linha e ver no jogo | menos de 5 ms | 0,45 s no protótipo; 0,5 s para compilar um módulo ligado ao Umbriver |
| 1.000 bichos por passo | 0,6 ms | 0,009 ms |
| Quem acha o erro | boa parte só aparece rodando | o compilador, antes de rodar |
| Bibliotecas novas | QuickJS e a ponte com o Rust | nenhuma |
| No jogo final | vai junto um interpretador | o módulo entra compilado, sem DLL |

Limites da DLL: se mudar o **formato** dos dados (um campo novo no bicho), precisa recompilar os dois lados e reabrir. Ainda não testei passar o mundo inteiro do Umbriver pela DLL, só compilar o módulo com os tipos do jogo.

**Onde o tempo dos agentes vai de verdade (Umbriver, nesta máquina):**

| Etapa | Tempo |
|---|---|
| Rodar a suíte completa de testes | 353 s, quase 6 min |
| Compilar os testes do zero (cada pasta de trabalho nova) | 232 s e 3 GB de disco |
| Recompilar os testes depois de mudar uma linha no `game` | 27 s |
| Rodar só os testes de combate (66) | 13 s |
| clippy depois de uma linha | 10 s |
| `cargo check` depois de uma linha | 5 s |

Trocar de linguagem não mexe na maior fatia. O que mexe: rodar só os testes da área durante o trabalho, deixar a suíte completa para o fim e dividir o `game` (164 mil linhas num módulo só), começando pela pasta `world`, a que mais muda.

**Virada possível para o vídeo:** "eu achei que precisava de TypeScript, fui medir, e o Rust já resolvia".

## Teste do TypeScript, 2026-12-28

Protótipo em `../prototipo_typescript/`: Rust com o motor de JavaScript QuickJS e scripts em TypeScript. Três rodadas nesta máquina. Vale se um dia o jogo aceitar mod de jogador.

| Teste | Resultado |
|---|---|
| Trocar o comportamento com o jogo rodando | 0,05 a 0,06 ms, sem reiniciar o mundo |
| 1.000 bichos pensando por passo | 0,6 a 0,7 ms em média, pior 2,6 ms (o quadro tem 16,7 ms) |
| Loop infinito | parado em 5 ms, o jogo continua |
| Recursão sem fim | parada em menos de 1 ms |
| Estourar a memória | parado em 54 ms, uns 3 quadros de engasgo |
| Criar 1 milhão de bichos | parado em 5 ms; 200 criados (o teto) e 46 mil pedidos recusados |
| Abrir arquivo, rede, processo, importar módulo | nada disso existe para o script |

O comportamento testado é simples. Um monstro de verdade custa mais.

**Script também no editor (ainda não testado).** O editor do Umbriver já trabalha por comandos (`game/src/editor/commands.rs`), com 100 passos de desfazer, e salva o mapa em texto. Um script que chame esses mesmos comandos ganha o desfazer de graça. Regra de segurança: uma linguagem, dois cardápios. O script do jogo nunca enxerga os comandos do editor.

**Decisão sua:** Rust em DLL (recomendado para o objetivo atual) ou TypeScript. Se for TypeScript, o QuickJS quebra a regra de zero bibliotecas, e o script não pode usar `Math.random` nem a hora do sistema, para não estragar replay e co-op.

## Objeção que vai aparecer: "por que não usa Godot?"

Responda no vídeo, em uns 30 s, logo depois da ideia (bloco E). A resposta honesta é: **para quem está começando, Godot.** O motivo para não usar aqui: o jogo já roda em Rust e a espera dos agentes dá para resolver sem trocar de engine. Refazer tudo em GDScript seria a terceira reescrita. Existe um caminho menor: a Godot entrar só no lugar da `platform` (janela e vídeo, ~16 mil linhas), com o núcleo `game` (~164 mil) ligado por godot-rust. Vale se o celular virar prioridade. A linha de segurança da tabela só pesa se um dia houver mod de jogador.

| Critério | Godot | Rust + TypeScript | Fonte |
|---|---|---|---|
| Pronto para usar | Editor, física, animação, som e rede | Tudo por sua conta. Numa conta por pasta, ~37 mil das ~180 mil linhas do Umbriver são infraestrutura (janela, vídeo, som, rede, animação, interface, editor) | [recursos](https://docs.godotengine.org/en/stable/about/list_of_features.html); contagem de 28/12 |
| Plataformas | Windows, macOS, Linux, Android, iOS e web | Só Windows. O `gdd.md` diz que portar para celular "seria outro projeto" | mesma; `umbriver-rust/docs/gdd.md` |
| Segurança do script | GDScript pode abrir programas no computador, e a página de mods lista mod malicioso como falha de segurança | O script não alcança arquivo, rede nem programa | [OS.execute](https://docs.godotengine.org/en/stable/classes/class_os.html), [mods](https://docs.godotengine.org/en/stable/tutorials/export/exporting_pcks.html); protótipo |
| IA escrevendo | GDScript só existe na Godot | TypeScript é a linguagem número 1 do GitHub em 2026 | [TechRepublic](https://www.techrepublic.com/article/news-github-octoverse-2026-typescript-rust/). Que a IA rende mais por isso é inferência |

**O meio-termo que vão citar:** Godot com Rust ([godot-rust](https://godot-rust.github.io/)) ou com TypeScript ([GodotJS](https://github.com/godotjs/GodotJS)). Os dois são da comunidade, e o GodotJS se descreve como "ainda em teste". É o híbrido com editor pronto, e continua sem a jaula por padrão.

## A IA enxerga sem print? Teste de 2026-12-28

Sim para o que acontece, não para a beleza. Vale para a Godot e para o Umbriver, então não é motivo para trocar.

- **Godot:** a cena é [texto](https://docs.godotengine.org/en/stable/engine_details/file_formats/tscn.html), e servidores MCP da comunidade leem o jogo rodando em JSON ([exemplo](https://github.com/satelliteoflove/godot-mcp)).
- **Umbriver:** o modo sem janela já joga e grava tudo em texto (20 s de partida em 13 s). Faltava dizer o que aparece na tela. O núcleo já tinha isso como dado (`Scene`), e um patch de ~70 linhas escreve em texto: `../prototipo_olho/olho-em-texto.patch`. Aplica limpo, mas **não foi aplicado** no projeto.

```
chefe-mapinguari: event=view boss=1 state=alert dist=6.0 x=50 top=31 bottom=55 covered=0
```

Lê-se: o chefe está em alerta, a 6 m, no centro da tela, sem nada na frente. Duas rodadas do mesmo cenário deram resultado idêntico, em uns 6 s cada. Luz, textura e animação continuam precisando de imagem.

Rende uma cena boa: "a IA joga o meu jogo sem abrir a janela", com o texto de um lado e o jogo do outro.

## Arco provisório

| Bloco | Tempo | Assunto | Pergunta que abre |
|---|---|---|---|
| A | 0:00–0:25 | Tela dividida: o Capelobo na Unreal e sem engine, no mesmo susto. "Um deles continua, e não é do jeito que você tá vendo" | Qual ganhou? |
| B | 0:25–2:30 | Primeiro round do placar: visual e quadros por segundo | Então por que alguém usa Unreal? |
| C | 2:30–5:00 | O que a IA escreveu em 15 dias, e o que deu errado (o Capelobo de ré) | A engine da IA ganhou? |
| D | 5:00–6:30 | Mas agora o jonato passa o dia esperando: compilar, testar, abrir de novo | Dá para mudar o jogo sem fechar? |
| E | 6:30–8:30 | A ideia: motor e peças. Unreal 6 e Roblox fazem assim. "Precisa de TypeScript?" A medição diz que não. "Por que não Godot?" em 30 s | Funciona no jogo de verdade? |
| F | 8:30–10:30 | O jonato joga e pede mudanças para a IA; o monstro muda com o jogo aberto | E o que ela apronta com isso? |
| G | 10:30–13:30 | Clímax: alguém joga a versão que saiu dessa sessão | |
| H | fim | Qual continua. "O que você mandaria a IA mudar?" | |

Vem do seu caderno: assunto do título na primeira metade, técnica só depois de algo na tela, e alguém jogando no final.

## Falta para gravar

- [ ] A mesma cena nas duas versões, com o mesmo monstro e o mesmo enquadramento.
- [ ] Na Unreal: quadros por segundo nessa cena, tempo para mudar uma linha e tamanho do jogo empacotado.
- [ ] `[SUA LEMBRANÇA: do que você sentiu falta da Unreal nesses 15 dias]`. Sem isso o placar parece propaganda.
- [ ] Quem joga no final, e o ok para usar a voz.
