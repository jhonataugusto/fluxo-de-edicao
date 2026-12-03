# Devlog Umbriver #2 (exemplo)

Edição do devlog #2 do Umbriver (a Boiúna), 18:54, aprovada para o YouTube.

- **Voz:** `scripts/montar_voz_v03.py` corta todo silêncio acima de 0,06 s pelo nível (-48 dB), com folga de 0,03/0,05 s; sem redução de ruído; highpass 55 Hz, EQ leve, compressor 2,5:1, loudnorm -16 LUFS.
- **Montagem:** `scripts/montar_completo.py` gera o XML do FilmCraft: takes originais em 1080p60 no V1 com recorte de tela e zoom lento, voz no A1, som do jogo no A2, trilha no A3.
- **Trilha:** `scripts/montar_trilha_v04.py`, uma música por bloco, -22 LUFS menos 3 dB, fades de 4 s e duck por sidechain sob a voz.
- **Ilustrações:** `ilustra/*.tsx` no raea, no estilo de `fluxo-video/perfis/jonato/ilustracao-3d/ESTILO.md`. `scripts/encaixar_parados.py` põe uma ilustração no V2 em cada trecho parado (regra dos 7 s).

Os caminhos com `<voce>` são da máquina de quem edita; troque pelos seus.
