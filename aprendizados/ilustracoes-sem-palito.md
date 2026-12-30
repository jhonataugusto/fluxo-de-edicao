---
name: ilustracoes-sem-palito
description: "Estilo de ilustração aprovado (devlog #4): modelo otimizado do jogo na GPU do raea com Outline em osso, grade/fichas do #3 por cima em SVG; nada de palito, 3D realista ou malha em SVG na CPU"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 6b19f659-0577-4220-b5b0-9ba6b4ce7287
  modified: 2026-12-16T18:55:56.017Z
---

Estilo aprovado em 2026-12-16 (devlog #4, Matinta: "ficou muito bom, aprovado"):
- Monstro = .glb otimizado do jogo (SK_*.fbx + clipes A_*.fbx via `_CLAUDE/ilustra/blender/anim2glb.py`, facetas chapadas) desenhado na GPU pelo raea: `Model animation time`, `Refinish` em osso (#a39d93, map null), `Outline color=OSSO width≈2.5 normal≈0.2`, AmbientLight ~70 + chave quente + recorte no acento.
- Um acento por tela; cópias e efeitos escuros no acento.
- Por cima, SVG na mesma câmera (comum.tsx): Grade, Poeira, Luz, fichas com Cantos, Plex Mono, Vinheta, Grão (visual do #3).
- Reprovados: boneco de palito (simples demais), cena 3D realista com névoa/bloom, malha triângulo a triângulo em SVG (lenta demais na CPU).

**Why:** jonato no mesmo dia: "muito bonequinho de palito", "não gostei dessa ilustração 3d", "tá demorando muito", "faz tudo na GPU mesmo", e a aprovação.
**How to apply:** molde = `videos/jogodeterrorparte4/_CLAUDE/ilustra/matinta.tsx`. Renderizar cada uma sozinha. Ver [[ilustracao-uma-por-vez]] e [[modelos-umbriver]].
