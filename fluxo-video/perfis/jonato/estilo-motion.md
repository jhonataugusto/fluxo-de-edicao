# Estilo de motion: jonato v2 ("pôster em luto")

Origem: `analises/sintese-v2.md` (refs 03, 04, 05, 09, 10, 11), 2026-11-16. Tendência, não regra.
Numeração igual à do `guias/oficio-motion.md` da skill fluxo-de-edicao; onde contraria o ofício, vale este perfil.

## §0 Os três modos

| Modo | Quando | Base |
|---|---|---|
| **Pôster** | gancho, listas, dados, ideias abstratas, picos de energia | Kranio (09) |
| **Documentário** | contexto, citações, fontes, reflexão, revelação lenta | Lemmino, Hoog, Fern (04, 05, 03) |
| **Cena PSX** | a OC reagindo, respiro entre blocos, momentos emocionais | Zedin (10, 11), adaptado ao 3D |

A receita de cada vídeo diz quanto de cada modo usar.

## §1 Velocidade

- **Padrão = respiro** (decisão do jonato): planos de 4–9 s. (03: 4,2 s; 05: 4,8 s; 09b: 9,1 s)
- **Rajada** só no gancho e em 1–2 picos por vídeo, de 3–5 s cada: cortes de ~1 s, até ~7 por 10 s. (09a: 7,3 cortes/10 s, plano mediano 1,0 s)
- **Plano único longo** permitido no modo documentário: até ~30 s com a câmera andando. (04: 30 s sem corte)
- Média do vídeo inteiro: ~1,5–2,5 cortes a cada 10 s. (03, 05, 10, 11: 2,0–2,5)

## §2 Curvas

- **A medir** na primeira motion real (entradas de palavra do Kranio, deriva do Lemmino). Até lá: entradas de texto rápidas e sem quique; derivas lineares ou `sine.inOut`. Nada de overshoot elástico (não combina com melancolia).

## §3 Câmera virtual

- **Pôster:** quase parada enquanto a frase se monta (09b: 11 % dos quadros com movimento); em rajada, punch-ins em sequência (09a: 10 em 30 s); no fechamento de ideia, um zoom contínuo forte é permitido uma vez (09c: ~29 %/s).
- **Documentário:** deriva contínua e lenta, atravessando documentos no espaço (04: 54 % em movimento, ~9 %/s; 05: 80 %, ~6 %/s).
- **Cena PSX:** quase parada (10: 10 %, 1 %/s; 11: 18 %, 3 %/s). A vida vem da OC, não da câmera.

## §4 Troca de cena

- **Corte seco** é o padrão. (09)
- **Troca de tela inteira** fundo → acento → papel como corte no modo pôster. (09)
- **Match cut pela forma**: a forma do fim de um plano vira a do começo do próximo (gota preta → gota vermelha). (09)
- **Corte para preto com silêncio** antes de revelação: 1–2 s. (adaptação melancólica; mantido da v1)
- **Faixas de cinema entrando/saindo** marcam a passagem para o modo documentário ou para uma cena PSX séria.
- Nada de dissolve longo nem light leak (a assinatura ciano da v1 saiu).

## §5 Entradas e saídas

- Texto entra **no lugar**, palavra por palavra, sem deslizar de longe. (09b)
- Documentos e prints entram em perspectiva e ficam flutuando no espaço 3D escuro. (04)
- Cards de interface falsa entram inteiros, como tela. (09)

## §6 Texto vivo

- **Frase montada**: palavras surgindo uma a uma no ritmo da narração, às vezes fora de ordem e se reorganizando. (09b: 1:52–2:00)
- **Palavra de impacto** em tela cheia, Big Shoulders Black. (09)
- **Rótulo mono** pequeno sob imagens e símbolos (fonte, código, data). (09: "U+0550")
- Melancólico: nas frases de reflexão, menos palavras na tela, mais espaço vazio, entrada um pouco mais lenta (fade curto em vez de corte).

## §7 Camadas e profundidade

- Pôster: fundo chapado → imagem xerox/duotone → tipografia → rótulos mono → grão. (09)
- Documentário: fundo escuro → documentos em profundidade (foco nos da frente) → acento com glow → grão. (04, 05)
- Cena PSX: ver `estilo-oc.md`.

## §8 Movimento secundário

- Grão de filme sempre, leve.
- Xerox "fervendo" (limiar que muda 2–3 vezes por segundo) só em imagem do modo pôster. (09)
- Poeira e partículas: só nos cenários PSX, se o cenário pedir.

## §9 Sobre o apresentador

- Não há rosto do jonato. A presença é a **OC** (ver `estilo-oc.md`) ou uma **silhueta** chapada no modo pôster. (09: silhueta em vez de rosto)

## §10 Render ou pós

- Duotone, xerox, retícula e grão: preferir na animação/render (controle por plano). Letterbox: na edição, para poder ajustar.

## §11 Evitar

- Rajada fora do gancho e dos picos combinados na receita.
- Mais de um acento por tela.
- Filtro VHS no vídeo inteiro.
- Copiar peças das referências.

## Ilustração 3D (aprovada 2026-12-02)

Explicação técnica em ilustração vetorial num espaço 3D com câmera andando, feita no raea: ver `ilustracao-3d/ESTILO.md` (base `comum.tsx` e exemplos).
