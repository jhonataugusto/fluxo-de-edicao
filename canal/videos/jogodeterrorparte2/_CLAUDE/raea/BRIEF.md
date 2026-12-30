# Brief comum: montagem do Devlog Umbriver #2 (a Boiúna) no raea

Você monta **um bloco inteiro** do vídeo (imagem: gameplay + motion) de um devlog do YouTube de 21:40 do canal do jonato. A voz já está cortada e é a régua de tempo: seu bloco cobre um intervalo exato da sequência e precisa ter **exatamente** essa duração. Você não mixa a voz; o agente principal junta os blocos e põe a voz por cima.

## Onde está tudo
- Esta pasta: `C:\Users\jhonata\Documents\canal-jonato\videos\jogodeterrorparte2\_CLAUDE\raea\`. Use **só** `bloco_<letra>.tsx` e `media\<letra>\` (crie). Saída em `out\bloco_<letra>.mp4`.
- Mapa do vídeo (blocos, takes, momentos de motion, números permitidos): `..\..\mapa-de-edicao.md`. Leia a linha do seu bloco e os momentos que caem nele.
- Voz: `..\audio\voz_v01.wav`. Palavras com tempo da sequência: `..\transcricao\voz_v01.words.json` (`[{word,start,end}]`, segundos). Texto por frase: `..\transcricao\voz_v01.txt`. **Ouça/leia o seu trecho** e sincronize cortes e textos com as palavras.
- Takes: `C:\Users\jhonata\Videos\` (1920x1080, 60 fps, com a interface do editor da Unreal em volta em muitos). O nome do arquivo descreve o conteúdo. Corte só o pedaço que usar com ffmpeg para `media\<letra>\` (`-ss X -t Y`, recortando a área do jogo quando houver interface, saída 1920x1080 60 fps H.264, **sem áudio** ou com o áudio do jogo se ele importar). Para escolher o trecho, tire quadros (`raea.exe media sheet` ou ffmpeg) e **olhe**.
- CLI do raea (não está no PATH): `C:\Users\jhonata\AppData\Local\Programs\raea\raea\bin\raea.exe`. Render: `raea.exe render bloco_x.tsx --composition <id> --quality high -o out/bloco_x.mp4`. Ids só com letras, números e hífen. SDK: `raea.exe skill --reference sdk`; guias: `raea.exe guide motion`, `guide footage`, `guide timing`, `guide 3d`. Leia a assinatura de `<Video>`, `<Img>`, `ImagePlane`/`Camera3d` antes de usar.
- **Referência de estilo e técnica aprovada (vídeo 1):** `C:\Users\jhonata\Documents\canal-jonato\videos\jogodeterrorparte1\_CLAUDE\raea\gancho.tsx` e `bloco_a..d.tsx` (veja `q()` para sincronizar texto com a palavra e o componente `Grao`; a mídia de lá não existe mais, recrie o grão em `media\<letra>\`).
- Perfil visual (vale sobre gosto genérico): `C:\Users\jhonata\Documents\canal-jonato\fluxo-video\perfis\jonato\identidade.md`, `estilo-motion.md`, `estilo-camera.md`. Fontes: `C:\Users\jhonata\Documents\canal-jonato\fluxo-video\perfis\jonato\fontes\` (copie as que usar para `media\<letra>\`). Skill de direção de cena: `C:\Users\jhonata\.claude\skills\direcao-de-cena\SKILL.md`.
- Repositório do jogo, para material real na tela (grills, commits): `C:\Users\jhonata\Documents\Umbriver\` (`docs\features\`, `git log`). **Não abra `settings.local.json` nem nada com segredo.**

## Estilo (perfil v2 "pôster em luto")
- Paleta deste vídeo: fundo `#0B0A0C`, papel osso `#E9E4DA`, **um só acento por tela**: verde-musgo apagado `#6E7F4A` (a Boiúna, o rio). Vermelho só para "errado" no antes/depois: `#A8432F`.
- Fontes: Big Shoulders Display Black (impacto, caixa alta, enorme), Montserrat ExtraBold (frases, nomes), IBM Plex Mono (rótulos, dados, código).
- **A maior parte do tempo é gameplay em tela cheia**, com cortes no ritmo da fala (troque de take ou de trecho a cada 3–8 s; nada parado mais de 8 s). Motion entra nos momentos do mapa e onde a fala explica algo que a imagem não mostra. Não cubra o vídeo inteiro de texto.
- Modos: **pôster** (fundo chapado, tipografia enorme, corte seco), **documentário** (prints/documentos flutuando em perspectiva com deriva lenta da câmera), **cena PSX** (gameplay quase parada, letterbox 2.39:1 só em momento sério).
- Texto entra no lugar, palavra por palavra, ~2 quadros antes da palavra falada; sem quique nem elástico; derivas lineares ou sine. Grão leve sempre.
- Ironia leve, em doses. Tom melancólico.
- Inegociáveis: área segura de 5 %, nada de texto nos 12 % de baixo (barra do YouTube), tempo de leitura ≥ máx(1 s; palavras × 0,6 s), no máximo 3 flashes por segundo, nunca tela preta parada.

## Regras de entrega
1. Composição de 1920x1080, 60 fps, `durationInFrames` = round((fim − início) × 60) do seu bloco. Tempos das palavras: subtraia o início do bloco.
2. Áudio do bloco: só o som do jogo dos takes, baixo (cerca de −24 dB abaixo da voz; volume ~0.12), e nenhum áudio onde a voz explica algo delicado. Sem música. Sem a voz.
3. **Dados só reais** (mapa, repositório). Não invente números, citações nem nomes de ferramenta. Nada de caminho com nome de usuário, e-mail, chave ou token na tela.
4. **Checagem visual obrigatória**: renderize, tire quadros dos momentos de motion e de 6 pontos aleatórios, rode `python -P C:\Users\jhonata\.claude\skills\direcao-de-cena\scripts\guias_quadro.py q.png`, **olhe** e corrija vazamento da área segura, texto na faixa de baixo, texto ilegível, quadro preto. Rode também `raea.exe check out\bloco_x.mp4`.
5. Para conferir o sincronismo, gere uma prévia com a voz por cima (`ffmpeg -i out\bloco_x.mp4 -ss <início> -t <dur> -i ..\audio\voz_v01.wav -map 0:v -map 1:a -c:v copy -shortest out\previa_x.mp4`) e confira nos quadros que texto e corte batem com a palavra.
6. Disco: o C: tem ~20 GB livres. Corte só os pedaços que usar; apague intermediários grandes.
7. A GPU (8 GB) é dividida com outros 4 agentes renderizando ao mesmo tempo: renderize em `--quality draft` enquanto ajusta e só o final em `high`. Se o render falhar por memória, espere 1 minuto e tente de novo.
8. No fim, responda curto: o arquivo final (duração em quadros), a lista de momentos de motion feitos (tempo da sequência + o que mostra), takes usados, e qualquer limitação ou dúvida.
