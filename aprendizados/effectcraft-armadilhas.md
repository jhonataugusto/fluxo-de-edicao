---
name: effectcraft-armadilhas
description: "Armadilhas do EffectCraft via effectcraft-cli descobertas em 2026-11-07 (parent de camadas 3D, índices do Displacement Map, nomes de propriedades, faster-whisper/PyAV)"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 0be6edaf-6d42-47c4-8ccd-053152608e69
  modified: 2026-11-07T22:03:57.496Z
---

- `L.parent = outra` em camadas 3D fez os filhos sumirem do quadro (posição em espaço do pai não bateu). Use posição/rotação copiadas em vez de parent.
- `Displacement Map Layer` guarda o índice da camada: defina por último (índices mudam quando se adicionam camadas acima). Mapa pode ficar visível no fim da pilha, abaixo do fundo opaco.
- Nomes: Noise = "Amount of Noise"/"Use Color Noise" (não tem "Noise Type"); Venetian Blinds Direction 90 = linhas horizontais; Channel Blur "Blur Dimensions" 2 = horizontal.
- `python -I` ignora os pacotes --user (PIL, faster_whisper somem): para scripts próprios use `python -P`.
- faster-whisper 1.2.1 + PyAV 19 quebra em `decode_audio` (metadata_errors): decodifique com ffmpeg para float32 16 kHz e passe o array.

**Why:** cada uma custou uma rodada de render/depuração na intro Power Drill Massacre.
**How to apply:** ao escrever etapa_NN.jsx ou scripts de transcrição, aplicar direto. Relacionado: [[projeto-intro-power-drill-massacre]].
