# Montagem do devlog #5: plano e estado

Pedido (23/12, 15h40): montar o vídeo inteiro com a voz gravada, rápido e com qualidade, usando o computador todo, uma coisa de cada vez; ilustrações no estilo do canal (ilustração 3D do #2 + dither suave do teste de 17/12) num renderizador 2.5D novo, por código e mais rápido que o raea. Nada de Blender.

Pastas do usuário: voz em `C:\Users\jhonata\Documents\Gravações de som` (8 arquivos), takes em `C:\Users\jhonata\Videos`.

## Regras
- Chefe final é segredo (ele diz isso na voz 5 e na 8): não usar `23/12 02-37-45`, `02-39-10`, `02-40-18`, nem `02-29-18` depois de 1:50.
- Não vai ao ar: `21/12 19-32-43` de 1:16 a 2:45 (WhatsApp); `21/12 21-08-20` de 5:30 a 6:12; telas de conversa e pasta (ver "Cuidado na edição" no `04-roteiro-topicos.md`).
- Fala não vira texto na tela. Texto só quando for indispensável. Mais desenho, menos letra.
- Voz: não comer consoante (cauda de 150 ms). Cadeia do #4: passa-alta 70, compressor 3:1 em -30 dB, -14 LUFS, limitador -2,6 dB.
- Som do jogo: -42 dB RMS sob a voz, -30 em momento forte, -17 sem voz. Trilha 18 a 20 dB abaixo da voz.
- Gameplay: planos de 4 a 9 s, deriva de 2 %/s alternando o sentido, corte seco. Rajada só no gancho e num pico.
- Paleta: fundo #0B0A0C, osso #E9E4DA, acento deste vídeo azul-esverdeado apagado (a luz da Iara), vermelho #A8432F só para "errado".
- Recorte dos takes do dia 23: [56, 31, 1864, 1049]; o `23/12 14-36-06` é tela cheia.

## Ferramentas
- ffmpeg com placa: `D:\3dengine\storage\pixal3d\venv\Lib\site-packages\imageio_ffmpeg\binaries\ffmpeg-win-x86_64-v7.1.exe` (h264_nvenc funciona). O 9.0.2 do PATH não codifica na placa com o driver 580.88.
- Transcrição pronta em `transcricao/<n>/transcricao.json` (palavras com tempo). `scripts/ler.py N` mostra o texto.

## Ordem da narração
1. voz 1, 0,0 a 16,0 (a situação) + o puxão sem fala + 17,1 a 21,4 ("ela é a Iara") + 45,9 a 57,6 ("não fiz só ela não", rajada de monstros)
2. voz 2, 0,1 a 2,9 ("mas primeiro vamos falar da Iara") + voz 1, 21,7 a 44,9 (o jogo, IA, diretor) + o resto da voz 2
3. vozes 3 a 8 na ordem

## Etapas
- [x] A. Voz: `scripts/voz.py` gera `audio/voz_v01.wav` (17 min 37 s, -14,3 LUFS) e `transcricao/mapa.json` (pausas nomeadas). Tempos finais das palavras em `transcricao/final/transcricao.json` (transcrita na placa: pôr no PATH os `nvidia/*/bin` do site-packages do usuário).
- [x] B. Motor 2.5D: `Documents/canal-jonato/fluxo-video/motor25d/motor.py` (moderngl; teste: 6 s de 1080p60 em 4,7 s). Falta medir o raea para comparar.
- [x] C. Ilustrações: 23 cenas em `ilustra/cenas.py`, `lote2.py`, `lote3.py`, `lote4.py`; `python -P todas.py nome 12` gera a folha de contato, `nome v` o vídeo.
- [x] D1. Mapa de planos: `scripts/plano.py` (âncoras nas palavras; rodar com PYTHONIOENCODING=utf-8). 200 planos.
- [x] D2. Projeto no FilmCraft: `devlog5_v01.fcproj` (V1 takes, V2 ilustrações, A1 voz, A2 som do jogo nivelado, A4 trilha). Refaz com `scripts/filmcraft.py projeto`; o programa abre com `filmcraft.exe --control 7878 <projeto>`. O usuário pediu (23/12, 17h) para ver ali ANTES de renderizar: não exportar sem o ok dele.
- [x] E1. Trilha: `scripts/trilha.py` (faixas aprovadas por ele; AETHER e Dangerous Toys não estão mais em Downloads).
- [x] E1b. Pedido dele (23/12, 17h10): trilha 1 trocada e ducking na voz. `scripts/som_fc.py vivo|<projeto>`: voz_v02 (EQ, -13,5 LUFS), músicas em clipes separados em A4, ducking por pontos em A2 (-16 dB) e A4 (-15 dB), EQ de -4/-5 dB em 2,2 kHz e limitador em -1,5 dB. Projeto atual: `devlog5_v02.fcproj` (o v01 ficou como estava).
- [x] E1c. Pedido dele (23/12, 17h30): sem preto, voz crua só com volume e ducking, silêncio como no #4. `ritmo.py` (voz_v03 e mapa de tempo), `plano.py` já devolve o tempo novo, ilustrações regravadas no compasso. Projeto atual: `devlog5_v03.fcproj` (15:48). Nada de EQ, compressor ou limitador em trilha.
- [ ] E2. Efeitos discretos nas ilustrações (`audio/efeitos_v01.wav`, trilha A3).
- [ ] F. Notas dele no FilmCraft, revisão plano a plano, exportação (pelo FilmCraft ou por `scripts/montar.py`, que desenha tudo em `out/`).

## Cenas de ilustração (nome, segundos, o que mostra)
cartela 2,0 (IARA, a sereia: ele nunca fala "sereia") · diretor 9,1 (os conceitos passam e são reprovados ou aprovados) · linha 30,5 (imagem do Nano Banana -> diagonal sim, frente/lado/costas não -> vira volume) · triangulos 19,7 (malha pesada, textura encolhe, retopologia, FPS) · comentario 17,1 (chuva de comentários, o do Rodrigo, Iara e Curupira sim, Caipora não) · ossos 19,2 (esqueleto da Iara, cabelo, grito) · template 8,6 (Capelobo servindo de corpo para todos) · biblia 15,0 (o que o jogador vê e o que não vê) · cheiro 4,2 (a fala robótica) · maos_em_volta 5,2 · mao_braco 7,0 (modelo da mão, braço de partícula) · maos 14,3 (a mão puxa para o fundo do rio e sai no lobby) · maos_fecham 5,6 (não são suas amigas) · noites 7,0 (sete pedaços, cada vez mais olhos) · pegadas 4,4 (pé ao contrário) · cego 15,6 (Corpo-Seco ouve passos, passa direto por quem está parado) · arvore 7,2 (camuflado entre árvores) · mapa 22,5 (lugares juntos -> espalhados) · pc 5,7 (subagentes demais) · ciclo 9,0 (começo, meio, fim) · fenda 15,8 (o lago baixa e aparece a fenda) · aneis 6,1 (o chefe que não aparece) · comentario_fim 4,9

Modelos do jogo para usar: `umbriver-rust/assets/<nome>.mesh/.skel/.skin/.anim/.tex` (iara, curupira, corpo_seco, capelobo, ipupiara, hand-river).
