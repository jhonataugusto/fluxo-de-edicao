# Síntese das referências: perfil jonato v2 ("pôster em luto")

Analisado em 2026-11-16 com `ferramentas/analisar_ref.py` e `ritmo_ref.py` (fluxo óptico + RANSAC, PySceneDetect, ebur128) e folhas de quadros a cada 4 s.
Substitui a v1 "dossiê animado" (Odda + Cellbit), arquivada em `../_v1-dossie/`.

Pedido do jonato: "estilo mais Kranio, adaptado para uma pegada mais melancólica e cinemática"; OC 3D PSX em cenários temáticos como os do Zedin; "todo vídeo pode ter uma vibe diferente".

## Medidas

| Ref | Trecho | Cortes/10 s | Plano mediano | Câmera em movimento | Zoom médio | LUFS |
|---|---|---|---|---|---|---|
| 09a Kranio "213 dias criando essa logo" | 0:00–0:30 (abertura) | **7,3** | 1,0 s | 41 % | 6,7 %/s (10 punch-ins) | −13,4 |
| 09b Kranio | 1:36–2:06 (frase montada) | 0,7 | **9,1 s** | 11 % | 4,1 %/s | −13,4 |
| 09c Kranio | 6:40–7:10 (final) | 1,3 | 5,4 s | 46 % | **28,7 %/s** | −13,4 |
| 10 Zedin "irmã quer almoçar" | 0:00–0:40 | 2,5 | 1,5 s | 10 % | 1,1 %/s | −15,6 |
| 11 Zedin "Welcome Home" | 0:00–0:40 | 2,5 | 3,8 s | 18 % | 2,7 %/s | −15,2 |
| 04 Lemmino "Cicada" | 0:00–0:30 | **0** (plano único) | 30 s | 54 % | 8,9 %/s | −16,6 |
| 03 Fern | 0:00–0:30 | 2,0 | 4,2 s | 68 % | 4,9 %/s | −18,8 |
| 05 Hoog "Amsterdã" | 0:00–0:30 | 2,0 | 4,8 s | **80 %** | 5,7 %/s | −19,9 |
| 08 Johnny Harris | 0:00–0:30 | 6,3 | 1,4 s | 39 % | 9,7 %/s (20 punch-ins) | −18,0 |

Ritmo (BPM e cortes na batida): Kranio 09a corta pouco na batida (18 %) apesar de 144 BPM; o corte segue a frase e a imagem, não a música.

## O que se vê (folhas)

**Kranio (ref 09):** tudo vira pôster. 2 cores chapadas (vermelho/preto, às vezes branco) trocando a tela inteira como corte; tipografia condensada e pesada ocupando a tela ("NO", "HIERARCHY"); frases montadas palavra por palavra no mesmo plano, às vezes fora de ordem e se reorganizando; fotos em limiar (xerox), retícula e duotone; símbolos, código de barras, códigos Unicode em fonte mono ("U+0550"); interfaces falsas (busca do Google, chat, página do YouTube); match cut pela forma (a gota preta vira gota vermelha); silhueta em vez de rosto.

**Zedin (refs 10, 11 + amostras de Fear & Hunger e MyHouse.wad):** OC sempre presente como narrador, entrando pelo terço direito ou pelo canto, inclusive por cima de gameplay e de páginas; **cenário 3D temático de cada vídeo** (cozinha com panela no vídeo de canibalismo; quarto com TV de tubo e piso de madeira no Welcome Home); ângulo de dentro de objeto (POV de dentro da geladeira); poses legíveis (mão no queixo, olhar de canto, susto); caderno com fotos e recortes; câmera quase parada.

**Documentário (refs 03, 04, 05):** fundo escuro; documentos e prints flutuando em perspectiva no espaço, câmera atravessando entre eles sem cortar (04); cena 3D escura com um único acento iluminando o assunto (05); câmera quase sempre andando, devagar (03, 05).

## Síntese: três modos, uma receita por vídeo

1. **Modo pôster (Kranio):** gráfico, 2 cores + papel, tipografia gigante, xerox, interfaces falsas. Tem duas marchas: **rajada** (cortes de ~1 s) e **frase montada** (plano de ~9 s sem corte).
2. **Modo documentário cinemático (Lemmino, Hoog, Fern):** escuro, um acento, câmera em deriva contínua, planos de 4–5 s ou plano único, som mais baixo e com mais dinâmica.
3. **Modo cena PSX (Zedin, adaptado ao 3D):** a OC 3D PSX num cenário temático do vídeo, câmera quase parada, ângulos de cinema, poses legíveis.

**Adaptação melancólica/cinemática** (decisão do jonato, não medida): inverter a proporção do Kranio. O respiro (frase montada, deriva, cena PSX) é o padrão; a rajada fica no gancho e em 1–2 picos por vídeo, de 3–5 s cada. Faixas de cinema 2.39:1 só em momentos-chave. Silêncio de 1–2 s antes das revelações. Acento por vídeo, menos saturado que o vermelho do Kranio.

Cada vídeo escolhe a **receita** (quanto de cada modo, paleta, cenário PSX, onde entra o letterbox) na etapa iniciar.

## O que ainda não foi medido

- Curvas de animação (entradas de texto do Kranio, deriva do Lemmino): medir quadro a quadro na primeira motion real.
- Som: só volume integrado; densidade de SFX e tipo de trilha a analisar.
- Ritmo de corte da gravação do jonato (narração): `estilo-cortes.md` depende da primeira narração.
