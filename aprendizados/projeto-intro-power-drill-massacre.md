---
name: projeto-intro-power-drill-massacre
description: "Intro de 28 s \"Power Drill Massacre\" (terror/VHS) montada em 2026-11-07 no EffectCraft + FilmCraft, pasta Documents\\videos\\power_drill_massacre\\_CLAUDE"
metadata:
  node_type: memory
  type: project
  originSessionId: 0be6edaf-6d42-47c4-8ccd-053152608e69
  modified: 2026-11-07T22:03:51.509Z
---

Intro narrada (áudios do Diogo via WhatsApp, 2026-11-05) feita em 2026-11-07: 5 cenas (relógio -1 HORA, PS1 empoeirado, usuário anônimo + coroa, 2015 + pedidos, capa Nosifer), fundo vermelho com partículas, VHS nativo no EffectCraft (Displacement Map + Fractal Noise em linhas, Venetian Blinds, Channel Blur, Noise, CC Vignette), fonte Arcade Classic (freeware, dafont).
Pipeline: `scripts/assets2d.py` (PNGs) → `effectcraft/etapa_01..06.jsx` com `lib.jsx` (etapa 06 global sempre por último, pois novas camadas entram acima do ajuste VHS) → `effectcraft-cli render` ProRes → `scripts/som.py` (narração aparada −3,4 s, música com ducking, SFX do pack) → `scripts/montar_filmcraft.py` (headless, exporta H.264 −14 LUFS).

**Why:** o Diogo/jonato pediu o vídeo com essa estética e quer revisar no FilmCraft; a estrutura segue o exemplo intro-rusdot do fluxo-de-edicao.
**How to apply:** para ajustes, editar a etapa da cena, rodar `effectcraft-cli --project pdm.ecproj --gpu --save script etapa_NN.jsx` e depois a `etapa_06.jsx`; checar quadros com `render-frame` + `guias_quadro.py`. Ver [[effectcraft-armadilhas]].
