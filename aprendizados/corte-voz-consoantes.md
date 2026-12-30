---
name: corte-voz-consoantes
description: "Corte de silêncio da voz do jonato não pode comer o fim das palavras (S, T, D): folga de pelo menos 150 ms"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 25438a06-bad2-4166-9068-4c7d5fedb2e4
  modified: 2026-11-23T13:26:52.198Z
---

No devlog Umbriver #1 (23/11/2026) o corte agressivo (folga de 80 ms depois da palavra, mais o corte por energia) comeu o fim de S, T e D. O jonato ouviu e pediu para corrigir; aprovou a solução de estender o fim de cada trecho em até 150 ms por cima do seguinte (J-cut em duas faixas de voz, `_CLAUDE/scripts/estender_caudas.py`), sem mexer na timeline.

**Why:** consoante surda tem pouca energia e o corte por energia a trata como silêncio.
**How to apply:** `fluxo-video/ferramentas/cortar_silencios.py` agora usa `--depois 0.15` por padrão; não baixe disso. Se o corte já estiver montado e com ilustrações sincronizadas, corrija com o `estender_caudas.py` em vez de recortar. Relacionado: [[gosto-trilha-jonato]].
