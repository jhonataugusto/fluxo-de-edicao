# Brief comum: ilustrações do Devlog Umbriver #1 no raea

Você faz uma parte das ilustrações (IL-n) e das recriações de gravação (G-n) de um vídeo do YouTube de 15:44 (canal do jonato, devlog do jogo de terror Umbriver). Duas já estão prontas e aprovadas e são a **referência de estilo e de técnica**: `gancho.tsx` (IL-17 e IL-2) nesta pasta. Leia antes de começar.

## Onde está tudo
- Esta pasta: `C:\Users\jhonata\Documents\canal-jonato\videos\jogodeterrorparte1\_CLAUDE\raea\`. `media\` é a raiz do `staticFile()` (fontes em `media/fonts/`, grão `media/grao_0..2.png`, Capelobo em xerox `media/capelobo_xerox_0..2.png`). Use **só a sua subpasta** `media\<sua letra>\` para arquivos novos e **só o seu** `bloco_<letra>.tsx`. Não edite arquivos dos outros nem o `gancho.tsx`.
- CLI do raea: `C:\Users\jhonata\AppData\Local\Programs\raea\raea\bin\raea.exe` (não está no PATH). Render: `raea.exe render bloco_x.tsx --composition <id> --quality high -o out/<arquivo>.mp4`. **Ids de composição só com letras, números e hífen.** Referência do SDK: `raea.exe skill --reference sdk`; guias em `C:\Users\jhonata\AppData\Local\Programs\raea\raea\share\raea\skills\raea\` (motion.md, motion/*.md, 3d.md). `<Video>`, `<Img>`, `ImagePlane`/`Camera3d` (cena 2,5D) existem; leia a assinatura antes de usar.
- **Transparência no Windows:** `--alpha --alpha-codec rle -o X.rle.mov`, depois `ffmpeg -i X.rle.mov -c:v prores_ks -profile:v 4444 -pix_fmt yuva444p10le X.mov` (o FilmCraft não lê o rle).
- Perfil visual (vale sobre gosto genérico): `C:\Users\jhonata\Documents\canal-jonato\fluxo-video\perfis\jonato\identidade.md` e `estilo-motion.md`. Skill de direção de cena: `C:\Users\jhonata\.claude\skills\direcao-de-cena\SKILL.md` e `references\`. Mapa do vídeo (o que cada momento pede, seções 3 e 4): `..\..\mapa-de-edicao.md`. Números confirmados: `..\..\devlog-base.md`.
- Tempos das palavras: `trechos_ilustracoes.txt` (por trecho, palavra[segundos desde o início do trecho]). Transcrição completa por palavra, no tempo da sequência: `..\transcricao\corte_v01\transcricao.json`.
- Clipes de gameplay (1920x1080, 60 fps, com a interface do editor em volta; a seção 2 do mapa diz o que tem em cada um): `..\..\videos\`. Para usar um trecho, corte com ffmpeg para `media\<letra>\` (só o pedaço, `-ss X -t Y`, recortando a área do jogo) e use com `<Video>` ou como quadro parado.
- Repositório do jogo (material real para recriar telas): `C:\Users\jhonata\Documents\Umbriver\` (`CLAUDE.md`, `.claude\rules\`, `docs\features\` com 31 pastas, cada uma com `grill.md`, `prd.md`, `plan.md`; `git log`). **Não abra `settings.local.json` nem nada com segredo.**

## Estilo (resumo do perfil v2 "pôster em luto")
- Paleta deste vídeo: fundo `#0B0A0C`, papel osso `#E9E4DA`, **um só acento** `#C8642E` (laranja apagado) por tela.
- Fontes: Big Shoulders Display Black (palavra de impacto, caixa alta, enorme), Montserrat ExtraBold (frases, nomes), IBM Plex Mono (rótulos, códigos, dados).
- Modos: **pôster** (fundo chapado, xerox, tipografia grande, troca de tela inteira fundo→acento como corte), **documentário** (escuro, documentos/prints flutuando em perspectiva, deriva lenta da câmera 5–9 %/s, foco nos da frente), **cena PSX** (quase parada, letterbox 2.39:1 em momento sério).
- Texto entra **no lugar**, palavra por palavra, ~2 quadros antes da palavra falada (veja `q()` no gancho.tsx); sem quique nem elástico; derivas lineares ou sine. Grão leve sempre (`Grao` do gancho.tsx).
- Ironia leve, em doses (o tom é melancólico, não festa).
- Inegociáveis: área segura de 5 %, nada de texto na faixa de baixo (barra do YouTube), tempo de leitura ≥ máx(1 s; palavras × 0,6 s), no máximo 3 flashes por segundo.

## Regras de entrega
1. Cada trecho tem duração exata em quadros (60 fps) na lista do seu bloco: a composição tem **exatamente** esse `durationInFrames`. Tempos das palavras são relativos ao início do trecho.
2. Nome do arquivo: `out/<id em minúsculas sem hífen>.mp4` (IL-19 → `il19.mp4`). Quando o mesmo id aparece em trechos separados, um arquivo por trecho: `il7_1.mp4`, `il7_2.mp4`... na ordem do vídeo. Sobreposições com transparência: `out/ov_<nome>.mov` (ProRes 4444).
3. **Dados só reais:** do repositório, do `devlog-base.md` ou do mapa. Não invente números, nomes de ferramenta nem citações. Onde faltar dado, use texto genérico verdadeiro. Nada de caminho com nome de usuário, e-mail, chave ou token na tela.
4. **Checagem visual obrigatória** antes de dar por pronto: renderize os quadros-chave (`ffmpeg -ss T -i out/x.mp4 -frames:v 1 q.png`), rode `python -P C:\Users\jhonata\.claude\skills\direcao-de-cena\scripts\guias_quadro.py q.png`, **olhe** as imagens e corrija o que vazar da área segura, texto na faixa de baixo, sobreposição feia, texto ilegível.
5. Não mexa no FilmCraft nem nos XML: quem monta a timeline é o agente principal.
6. No fim, responda com: cada arquivo gerado (nome, duração em quadros, uma linha do que mostra), o que ficou como substituto provisório de uma gravação real, e qualquer dúvida ou limitação. Curto.
