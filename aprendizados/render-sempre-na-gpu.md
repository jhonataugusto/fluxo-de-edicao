---
name: render-sempre-na-gpu
description: "Sempre GPU (RTX 3060 Ti) em FilmCraft, EffectCraft e Blender — app, projeto e CLI; nunca deixar cair na CPU"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 631133cc-6727-4f80-96ad-ad578d24c8cf
  modified: 2026-11-05T01:15:36.687Z
---

Sempre usar a GPU (RTX 3060 Ti) em tudo que renderiza ou reproduz:
- **EffectCraft:** CLI sempre com `effectcraft-cli --gpu ...` (headless renderiza na CPU sem essa flag, confirmado em 2026-11-04); no app, `exec render.backend {"backend":"gpu"}`; no projeto, `file.projectSettings {"renderer":"gpu"}`.
- **FilmCraft:** projeto com `file.projectSettings.general {"renderer":"gpu"}` ("GPU Acceleration (wgpu)"); exportação com `--gpu-rendering auto` (nunca `off`).
- **Blender/Cycles:** device GPU configurado nas preferências (CUDA/OptiX), EEVEE já usa a GPU.

**Why:** em 2026-11-04 o render da intro no EffectCraft saiu sem `--gpu` e ficou ~5× mais lento (CPU ~2,9 s/quadro vs GPU ~0,6 s/quadro). O jonato pediu: "era pra ter usado gpu pra ir mais rapido" e depois "sempre use GPU tambem no filmcraft e effectCraft".

**How to apply:** ao criar projeto novo em qualquer um dos dois, já ligar a GPU; antes de todo render/export, conferir a flag. Se algo não tiver GPU, avisar antes com a estimativa de tempo.
