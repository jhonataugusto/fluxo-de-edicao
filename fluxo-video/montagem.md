# Montagem do fluxo de edição

Fase atual: 3 (perfil v2 em conferência) · Atualizado em 2026-11-16

## Ambiente
- Sistema: Windows 11 Pro · Python: 3.13 · FFmpeg: 9.0.2 · Node.js: 24.20 · Git: 2.55 · GPU: RTX 3060 Ti 8 GB
- Blender 5.2.3 LTS (Steam): motion 3D sem interface testado e aprovado no FilmCraft.
- Instalado nesta montagem (2026-11-04): yt-dlp, opencv-python, numpy, scenedetect (pip --user).
- HyperFrames: ainda não liberado; substituído pelo raea (2026-11-22).
- raea 0.1.8 (app + CLI, instalado pelo jonato em 2026-11-22). As skills, os hooks e o MCP do Blender do raea **não** foram instalados no Claude Code (`raea skills install` mexe na configuração global: pedir antes).

## Decisões
- Revisão: programa de edição — **FilmCraft 0.6**. Teste de 2026-11-04 (`Documents\teste-filmcraft`): importa FCP7 XML com mídia vinculada; ProRes 4444 com transparência ok; tem `filmcraft-cli` (importar, inspecionar, renderizar frame, exportar) e servidor MCP.
- Tipo e formato: <pendente>
- Pastas: ferramentas `Documents\canal-jonato\fluxo-video`; projeto <pendente> (ex.: `Documents\canal-jonato\videos\<nome>`)
- Transcrição: <pendente> (sugestão: local na GPU)
- Notas faladas: <pendente>
- Animação: **raea 0.1.8** (2026-11-22) para motion 2D e 2,5D (ilustrações, texto, cenas com placas e câmera virtual), no lugar do EffectCraft e do HyperFrames. CLI em `%LOCALAPPDATA%\Programs\raea\raea\bin\raea.exe` (não está no PATH). Composições de referência: `videos\jogodeterrorparte1\_CLAUDE\raea\gancho.tsx` e `bloco_a..d.tsx`. No Windows a transparência sai em QuickTime Animation, que o FilmCraft não lê: converter para ProRes 4444 com o FFmpeg. Blender continua para animação de personagem e 3D pesado. O raea muda quase todo dia: fixar a versão por vídeo.
- Câmera: <pendente>
- Som: <pendente>
- Revisões: <pendente>
- Nomes: prefixo <pendente>; skill mestra /<pendente>

## Perfil
- jonato (`perfis/jonato/`), **v2 "pôster em luto"** (2026-11-16). A v1 "dossiê animado" (Odda + Cellbit) está em `perfis/jonato/_v1-dossie/`.
  - Pedido: estilo Kranio adaptado para melancólico e cinemático; OC 3D PSX em cenários temáticos por vídeo (como o Zedin); cada vídeo pode ter uma vibe diferente.
  - Decisões (2026-11-16): paleta muda por vídeo; respiro padrão + rajadas só no gancho e em 1–2 picos; letterbox 2.39:1 só em momentos-chave; OC 3D PSX, cenário temático por vídeo (o quarto com TV de tubo não é fixo).
  - [x] referências novas: 09a/b/c Kranio (logo), 10 e 11 Zedin, amostras Zedin (Fear & Hunger, MyHouse.wad); medidas também de 03 Fern, 04 Lemmino, 05 Hoog, 08 Johnny Harris
  - [x] `analises/sintese-v2.md` (três modos: pôster, documentário, cena PSX)
  - [x] `identidade.md`, `estilo-motion.md`, `estilo-camera.md`, `estilo-oc.md` (novo)
  - [x] fontes em `fontes/` (mantidas: Big Shoulders Black, Montserrat ExtraBold, IBM Plex Mono)
  - [x] perfil v2 confirmado pelo jonato (2026-11-16); tom: melancólico com ironia leve em doses
  - [ ] serifada para as frases de reflexão: testar na primeira motion
  - [ ] `estilo-cortes.md` (precisa de uma gravação sua)
  - [ ] `estilo-som.md` (só volume: Kranio −13,4; Zedin −15,2/−15,6; Lemmino −16,6; Fern −18,8; Hoog −19,9 LUFS)
  - [ ] curvas de animação (medir na primeira motion real)

## Fluxo aprovado
<pendente — fase 4>

## Skills escritas
- [ ] regras comuns

## Introdução de teste (2026-11-04)
- Vídeo: `Documents\canal-jonato\videos\eu_recriei_a_godot_em_rust\` (só `audio_teste.m4a`, 36,6 s). Trabalho em `_CLAUDE\`.
- Paleta do vídeo: laranja Rusdot `#DB310B` (acento) + azul Godot `#478CBF` ("antes").
- Transcrição: faster-whisper large-v3-turbo (rodou na CPU: falta `cublas64_12.dll`; para GPU, instalar o pacote nvidia-cublas-cu12).
- Motions no Blender (`scripts/cenas.py`, 7 cenas), fundo/clarões/SFX sintetizados (`scripts/fundo_som.py`), XML FCP7 (`scripts/gerar_xml.py`).
- Instalado: faster-whisper, fonttools.

## Próximo passo
Jonato confere o perfil v2 (fase 3, passo 5); depois, fase 2 (entrevista: tipo e formato, transcrição, animação etc.) e fase 4 (plano do fluxo). Primeiro vídeo real: `Documents\canal-jonato\videos\terror_vhs\` (roteiro pronto).
