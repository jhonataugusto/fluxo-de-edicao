# Estilo de edição "pôster em luto" (canal jonato)

Guia do estilo usado nos dois últimos vídeos do canal (Devlog Umbriver #1 e #2). Junta a identidade visual, o ritmo, a câmera, o motion, as ilustrações e o som. Os números vieram da medição de vídeos de referência (cortes, movimento de câmera, volume); são tendência, não regra.

**Em uma frase:** a linguagem gráfica do Kranio (pôster, tipografia gigante, xerox), mas melancólica e cinemática: respiro como padrão, rajada só em picos, silêncio antes das revelações.

---

## 1. Os três modos

Todo plano do vídeo cai num destes três. Cada vídeo decide no começo a sua **receita**: quanto de cada modo, a paleta e onde entram as faixas de cinema.

| Modo | Quando usar | Referência |
|---|---|---|
| **Pôster** | gancho, listas, dados, ideias abstratas, picos de energia | Kranio |
| **Documentário** | contexto, citações, fontes, reflexão, revelação lenta | Lemmino, Hoog, Fern |
| **Cena PSX** | personagem reagindo, respiro entre blocos, momentos emocionais | Zedin (adaptado ao 3D low-poly) |

No devlog, a maior parte é **documentário** (gameplay com deriva lenta). O **pôster** entra no gancho e para números e conceitos. A **cena PSX** entra no começo, no fim e nos momentos sérios.

---

## 2. Tom

- **Melancólico e cinemático.** Respiro e silêncio fazem parte da linguagem.
- **Ironia leve, em doses.** Um alívio aqui e ali para não soar pretensioso (ex.: uma caixa de prompt falsa "cria esse jogo pra mim em 2 dias. não cometa erros.").

---

## 3. Cor: três papéis

A paleta muda por vídeo (tirada do jogo ou do tema), mas o sistema é fixo:

| Papel | Uso | Padrão |
|---|---|---|
| **Fundo** | quase tudo, escuro | `#0B0A0C` |
| **Papel** | telas invertidas, cards, texto principal | osso `#E9E4DA` |
| **Acento** | um só por vídeo: a palavra-chave, a forma que importa, a tela cheia de impacto | muda por vídeo |

- Acento **dessaturado** (sangue seco, não sinal de trânsito). Exemplos: `#9E2A2B` (reserva), laranja apagado `#C8642E` (devlog #1, a cor do uniforme do personagem), verde-musgo `#6E7F4A` (devlog #2).
- Proporção ~75 % fundo, ~20 % papel, ≤ 5–10 % acento (exceto nas telas cheias de impacto).
- **Nunca dois acentos na mesma tela**, a não ser num antes × depois (aí o "errado" pode ser vermelho `#A8432F`).
- **Troca de tela inteira** (fundo → acento → papel) funciona como corte no modo pôster.

---

## 4. Tipografia (todas gratuitas, licença OFL)

| Uso | Fonte |
|---|---|
| Palavra de impacto em tela cheia ("FEITO POR IA", "114 TESTES APAGADOS") | **Big Shoulders Display Black**, caixa alta, enorme, apertada |
| Frases montadas, títulos de bloco | **Montserrat ExtraBold** |
| Rótulos, códigos, datas, fontes, legendas pequenas | **IBM Plex Mono** |

---

## 5. Tratamento de imagem

- **Pôster:** foto e gameplay em **limiar (xerox)**, **retícula** ou **duotone** fundo/acento; recortes com borda irregular. Xerox "fervendo" (o limiar muda 2–3 vezes por segundo) só aqui.
- **Documentário:** imagem escura, um acento iluminando o assunto (glow só no acento). Documentos e prints flutuando em perspectiva no escuro.
- **Cena PSX:** look PSX (low-poly, textura pixelada), luz escura com um ponto principal.
- **Sempre:** grão de filme leve.
- **VHS só diegético** (dentro de uma TV, numa fita, numa tela do cenário). Nunca filtro VHS por cima do vídeo inteiro.
- **Faixas de cinema (letterbox 2.39:1) só em momentos-chave:** cenas do personagem, reflexões e revelações. Saem nos trechos gráficos. É o sinal de "agora é sério". Aplicar na edição, não no render.

**Repertório gráfico:** símbolos chapados, código de barras, códigos em mono, interfaces falsas redesenhadas no estilo do vídeo (busca, Steam, fórum, chat, sem logo de marca real), documentos em perspectiva, caderno com recortes e fotos.

---

## 6. Ritmo e cortes

- **Padrão = respiro:** planos de 4 a 9 s.
- **Rajada** só no gancho e em 1–2 picos por vídeo, de 3–5 s cada: cortes de ~1 s, até ~7 por 10 s.
- **Plano único longo** permitido no documentário: até ~30 s com a câmera andando.
- **Média do vídeo inteiro:** ~1,5 a 2,5 cortes a cada 10 s.
- O corte segue a **frase e a imagem**, não a batida da música.

**Transições:**
- **Corte seco** é o padrão.
- **Match cut pela forma:** a forma do fim de um plano vira a do começo do próximo (gota preta → gota vermelha).
- **Corte para preto com 1–2 s de silêncio** antes de uma revelação.
- Faixas de cinema entrando/saindo marcam a passagem para um momento sério.
- **Nada de dissolve longo nem light leak.**

---

## 7. Câmera

| Modo | Movimento |
|---|---|
| Pôster | parada enquanto o texto monta; punch-ins em sequência só na rajada; **um** zoom forte por vídeo para fechar uma ideia |
| Documentário | deriva lenta e contínua, quase sempre andando (~5–9 %/s de zoom) |
| Cena PSX | quase parada; muda o ângulo por corte, não por movimento |

- **Gameplay:** deriva lenta de 2–5 %/s, alternando o sentido (aproxima, afasta) entre planos vizinhos.
- Punch-in rápido só em susto ou ênfase forte.
- **Ângulos de cinema na cena PSX:** de dentro de um objeto (TV, armário, geladeira), plano aberto parado com o personagem pequeno (solidão), close parado no rosto (reação).

---

## 8. Motion (texto e elementos)

- **Curvas:** entradas rápidas e **sem quique**; derivas lineares ou ease in-out suave. **Nada de overshoot elástico** (não combina com melancolia).
- **Texto entra no lugar**, palavra por palavra, sem deslizar de longe.
- **Frase montada:** palavras surgindo uma a uma no ritmo da narração, às vezes fora de ordem e se reorganizando (plano de ~9 s sem corte).
- **Palavra de impacto** em tela cheia, Big Shoulders Black.
- **Rótulo mono** pequeno sob imagens (fonte, código, data).
- Nas frases de reflexão: menos palavras, mais espaço vazio, fade curto em vez de corte.
- Documentos entram em perspectiva e ficam flutuando; cards de interface entram inteiros, como tela.

**Camadas:**
- Pôster: fundo chapado → imagem xerox/duotone → tipografia → rótulos mono → grão.
- Documentário: fundo escuro → documentos em profundidade (foco nos da frente) → acento com glow → grão.

---

## 9. Ilustração 3D (para explicar o que a imagem não mostra)

Usada no devlog #2 para bugs, conceitos técnicos e antes × depois. Ilustração vetorial limpa num espaço 3D com câmera andando (parecido com o Fusion do DaVinci Resolve).

- **Chão:** grade em perspectiva.
- **Atmosfera:** poeira em profundidade, halo de luz atrás do assunto, vinheta, grão leve.
- **Desenho:** formas e linhas vetoriais nítidas; o diagrama se constrói enquanto a câmera guia o olhar.
- **Texto:** pouco, só rótulos curtos em caixa alta ("FÍSICA", "RASTRO", "PLACEHOLDER DE TEXTURA"). A ilustração explica; o texto só nomeia.
- **Cores:** fundo, osso e um acento por tela.
- **Câmera nunca para:** órbita lenta, travessia pelo chão, descida até o assunto. Antes × depois = câmera atravessando de um lado ao outro.
- **Duração:** 5 a 8 s, 1920x1080, 60 fps, sem áudio. Entra como clipe próprio por cima do take.

**Testado e reprovado:** efeito de papel/tremido 2D, cartões de print em perspectiva com desenho pobre, texto demais na tela.

---

## 10. Presença (sem facecam)

- Não aparece o rosto do criador. A presença é um **personagem 3D low-poly estilo PSX**, silencioso (ele reage; quem fala é a narração), ou uma **silhueta** chapada no modo pôster.
- Silhueta legível de longe, olhos grandes, poucos detalhes. Biblioteca de poses reaproveitável: pensando, olhar de canto, susto, de costas, sentado.
- Pode entrar **recortado por cima** de gameplay e documentos, pelo terço direito ou pelo canto.
- **Um cenário PSX temático por vídeo**, com **um objeto-chave** ligado ao tema. Abertura e fechamento costumam passar por ele.
- Nos devlogs, o próprio personagem do jogo fez esse papel, recortado.

---

## 11. Som

- **Voz** em torno de −14 LUFS; mixagem final entre −13,5 e −14,5 LUFS, pico real abaixo de −1 dBTP. Compressão suave na voz antes de normalizar.
- **Música bem abaixo da voz:** 18 a 20 dB abaixo quando há fala (ducking pela voz).
- Trilha ambiente/cinematográfica, climas Dark, Sad e Calm (a do canal vem da Biblioteca de áudio do YouTube Studio).
- **O silêncio faz parte:** a música **some** nos cortes secos; entre blocos, corte seco ou 1–2 s de silêncio, nunca crossfade longo.
- Fades curtos: ~1 s na entrada, ~1,5 s na saída. Cada faixa entra uns 0,3 s antes da frase que a puxa.
- Fechar o vídeo com a mesma faixa da abertura e cortar para preto.

---

## 12. Exemplo prático: o gancho do Devlog #1 (primeiros 51 s)

| Tempo | Na tela | Modo |
|---|---|---|
| 0:00–0:02 | preto 0,4 s com som da mata → a criatura surgindo, com faixas de cinema | Cena |
| 0:02–0:07 | ficha da criatura em xerox ("MONSTRO 01 · CAPELOBO · BASEADO NA AMAZÔNIA") | Pôster |
| 0:07–0:10 | "FEITO POR IA" em Big Shoulders, troca fundo → acento | Pôster |
| 0:10–0:14 | nomes das IAs empilhando em mono | Pôster |
| 0:14–0:22 | gameplay com deriva lenta | Documentário |
| 0:22 | **corte seco, música some** → gameplay antigo | Documentário |
| 0:34–0:48 | gameplay novo, depois a criatura na neblina | Documentário → Cena |
| 0:48–0:51 | cartela com o nome do jogo | Pôster |

E a estrutura do Devlog #2: a criatura abre o vídeo, some, e o vídeo vira uma "escada de problemas" até ela funcionar. Um **gancho aberto** é plantado aos 30 s (o lápis) e pago aos 13 min.

---

## 13. Nunca

- Copiar desenhos, logos ou peças das referências (elas servem para o jeito de mover e compor).
- Filtro VHS no vídeo inteiro.
- Mais de um acento na mesma tela.
- Rajada fora do gancho e dos picos combinados.
- Overshoot elástico, dissolve longo, light leak.
- Texto demais na tela.
- Mostrar dado pessoal em print de tela (nome de usuário, barra lateral, conversas): desfocar ou cortar.

---

**Referências para estudar:** Kranio ("213 dias criando essa logo"), Zedin, Lemmino ("Cicada 3301"), Hoog, Fern.
