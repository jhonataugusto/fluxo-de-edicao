---
name: modelos-umbriver
description: Para ilustrar monstros do Umbriver, usar os modelos otimizados do jogo (SK_*.fbx low-poly e clipes A_*.fbx), nunca o raw.glb pesado; Capelobo só o V2
metadata:
  type: feedback
---
Modelos dos monstros para vídeo: os otimizados que o jogo usa (lista em `umbriver-rust/data/assets.txt`, fontes em `Documents/Umbriver/ArtSource/<Monstro>/SK_<Monstro>.fbx` + `T_<Monstro>.png`, animações em `Anim/A_<Monstro>_<Clipe>.fbx`). Não usar `_work/raw.glb` (alto poly). Capelobo: só `CapeloboV2/_work/SK_CapeloboV2.fbx`, o antigo está aposentado. A pasta `umbriver-rust` (docs/combate-monstros.md, decisions.md, docs/gifs, assets) tem o histórico do desenvolvimento e deve ser usada bastante como fonte.

**Why:** jonato, 2026-12-16 (devlog #4): "esse modelo tem muitos polígonos, precisa ser a versão otimizada"; "pegou o modelo do capelobo antigo... use o novo".
**How to apply:** ao precisar de um monstro, partir de data/assets.txt. Ver [[ilustracoes-sem-palito]].
