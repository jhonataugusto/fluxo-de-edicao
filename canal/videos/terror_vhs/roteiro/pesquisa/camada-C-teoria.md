# Camada C — Teoria e ciência

**Vídeo:** "Como o terror VHS te assusta com quase nada"
**Pergunta central:** Por que uma imagem pior dá mais medo que uma imagem perfeita?
**Tese provisória:** ruído, escuro e névoa não escondem o monstro. Eles fazem o espectador ou o jogador desenhar o monstro.
**Pesquisa feita em:** 2026-11-16, com cerca de 17 buscas e leituras.

Legenda de confiança:
- **Alta:** fonte primária, ou duas fontes independentes.
- **Média:** uma fonte secundária confiável.
- **Provável:** uma fonte só, ou um dado que vem de terceiros.
- **[VERIFICAR]:** não confirmado.

---

## 1. Conceitos

| Conceito | Em 1 frase (para leigo) | Fonte | Como mostrar numa cena |
|---|---|---|---|
| **Incerteza dá mais estresse que a dor certa** | Saber que algo ruim *talvez* aconteça estressa mais do que saber que *vai* acontecer. | de Berker et al., 2016, *Nature Communications* — [PMC4820542](https://pmc.ncbi.nlm.nih.gov/articles/PMC4820542) / [ScienceDaily, 29/03/2016](https://www.sciencedaily.com/releases/2016/03/160329101037.htm) | Duas portas lado a lado. Atrás da primeira o monstro aparece sempre; atrás da segunda, "às vezes". Um medidor de batimento sobe mais na segunda. |
| **Ansiedade é antecipação diante da incerteza** | A ansiedade é o corpo se preparando para uma ameaça que pode vir e que ele não consegue prever. | Grupe & Nitschke, 2013, *Nature Reviews Neuroscience* 14:488–501 — [PMC4276319](https://pmc.ncbi.nlm.nih.gov/articles/PMC4276319/) (DOI 10.1038/nrn3524) | Corredor vazio com uma barra de "ameaça possível" que sobe enquanto nada acontece. |
| **O escuro, sozinho, já assusta o corpo** | No escuro total o susto é maior, mesmo sem nenhum perigo a mais, e não é porque a pessoa presta mais atenção ao som. | Grillon, Pellowski, Merikangas & Davis, 1997, *Biological Psychiatry* 42(6):453–460 — [resumo](https://eurekamag.com/research/074/708/074708546.php) | O mesmo "BANG" em duas versões, uma com a luz acesa e outra apagada. Na tela, mostrar a reação de susto maior na versão escura. |
| **Pareidolia (ver rosto no ruído)** | O cérebro vê rostos onde só existe chuvisco quando espera encontrar um. | Liu et al., 2014, *Cortex* 53:60–77 — [PubMed 24583223](https://pubmed.ncbi.nlm.nih.gov/24583223/) / [APS Observer](https://www.psychologicalscience.org/publications/observer/obsonline/a-closer-look-at-the-face-in-your-toast.html) | Tela de estática pura com a legenda "procure o rosto". Depois do corte: "não havia rosto nenhum". |
| **Cérebro como máquina de previsão (predictive processing)** | O cérebro está o tempo todo adivinhando o que vem a seguir, e quando a imagem é pobre ele completa a lacuna com o palpite. No terror, o palpite costuma ser o pior possível. | Miller, White & Scrivner, 2023/2024, *Phil. Trans. R. Soc. B* 379:20220425 — [PMC10725765](https://pmc.ncbi.nlm.nih.gov/articles/PMC10725765/) | Silhueta borrada que vai "se completando" em camadas na cabeça do jogador. É o dev mostrando um "upscaler" interno. |
| **Zona Cachinhos Dourados (sweet spot) do medo** | O medo agrada quando a incerteza fica na dose certa: nem previsível a ponto de entediar, nem caótica a ponto de não dar para entender. | Miller et al. 2023 (acima); Andersen et al., 2020, *Psychological Science* — DOI [10.1177/0956797620972116](https://doi.org/10.1177/0956797620972116); divulgação: [The Psychologist (BPS)](https://bps.org.uk/psychologist/sweet-spot-fear) | Um slider "quanto mostrar o monstro", de 0 a 100%. O medo é baixo nas duas pontas e alto no meio, desenhando um U invertido. |
| **Detector de agentes hiperativo (HADD)** | O cérebro prefere confundir um barulho com "alguém" a deixar passar um predador de verdade, então ele erra para o lado do "tem alguém ali". | Barrett, 2000, *Trends in Cognitive Sciences* 4(1):29–34 — DOI [10.1016/S1364-6613(99)01419-9](https://doi.org/10.1016/S1364-6613(99)01419-9); resumo: [Mind & Culture](https://mindandculture.org/why-we-believe-in-the-supernatural/) | Ruído à noite e um galho mexendo. O jogo marca "?" no HUD antes de o jogador saber o que é. |
| **Intolerância à incerteza num terror de verdade** | Quem tolera mal a incerteza prevê que vai sofrer mais numa casa assombrada, e de fato sente mais emoções ansiosas lá dentro. | FitzGibbon, Morriss, Clasen et al., 2025, *J. Anxiety Disorders* 114:103046 — DOI [10.1016/j.janxdis.2025.103046](https://doi.org/10.1016/j.janxdis.2025.103046); [blog do Recreational Fear Lab](https://cc.au.dk/recreational-fear-lab/blog/view/artikel/emotional-forecasting-in-an-immersive-horror-experience) | Fila de entrada de uma atração de terror, com o "previsto" e o "sentido" de cada pessoa aparecendo em cards. |
| **Medo do invisível (Val Lewton)** | Com pouco dinheiro, Lewton construiu filmes em torno do que não se vê, como sombra, som e sugestão. | [BFI, Alex Barrett, 28/03/2017](https://bfi.org.uk/features/where-begin-val-lewton) | Recriar a cena do ônibus de *Cat People*: tensão, silêncio, um chiado... e era só um ônibus. Em jogo, um falso susto que "reseta" a tensão. |
| **Limitação técnica vira linguagem (Tubarão)** | O tubarão mecânico falhava, Spielberg reescreveu o filme sem mostrá-lo, e o filme ficou mais assustador. | Spielberg a Quint, [Ain't It Cool News, 06/06/2011](https://legacy.aintitcool.com/node/49921) | A barbatana, os barris amarelos e a câmera subjetiva. Para devs: "o asset quebrou e virou mecânica". |
| **Imagem amadora como prova (found footage)** | Câmera tremida e imagem ruim parecem "documento", não "filme", e por isso o cérebro trata aquilo como evidência. | Campanha de *A Bruxa de Blair*: [Mental Floss](https://www.mentalfloss.com/posts/see-original-the-blair-witch-project-website), [GamesRadar](https://www.gamesradar.com/how-the-blair-witch-project-changed-movie-marketing-forever), [No Film School](https://nofilmschool.com/blair-witch-project) | Cartaz de "desaparecidos" com os atores, e o IMDb listando-os como mortos. |
| **Analog horror: o formato apaga o evento** | Os efeitos analógicos escondem ou abstraem o que acontece, então o espectador fica se perguntando o que está vendo, e é daí que vem o medo. | [Wikipedia, "Analog horror"](https://en.wikipedia.org/wiki/Analog_horror), citando Videomaker (J. Maison, 14/10/2022) | Um frame de *Local 58*, ou um pastiche, em que a figura cai justamente no pior trecho do *tracking*. |
| **Hauntologia (Mark Fisher)** — opcional | A sensação de ser assombrado por futuros que não aconteceram, em que a textura do passado (fita, chiado) soa como fantasma. | Fisher, *Ghosts of My Life*, Zero Books, 2014 — [Goldsmiths Research Online](https://research.gold.ac.uk/id/eprint/15798) | Usar no máximo como uma frase. A relação específica com o chiado da fita é [VERIFICAR] no livro. |

---

## 2. Tabela de fatos

| # | Fato | Fonte (link + data) | Confiança |
|---|---|---|---|
| 1 | Num experimento com 45 voluntários e choques elétricos, a condição com **50% de chance de choque foi a mais estressante**. As condições com 0% e 100% foram as menos estressantes. Pupila e condutância da pele acompanharam a incerteza. | de Berker et al., *Nat. Commun.* 7:10996, 2016 — [PMC4820542](https://pmc.ncbi.nlm.nih.gov/articles/PMC4820542); [ScienceDaily 29/03/2016](https://www.sciencedaily.com/releases/2016/03/160329101037.htm) | Alta (artigo + release) |
| 2 | Pessoas que viam **ruído puro**, mas tinham ouvido que metade das imagens tinha um rosto, relataram ver um rosto em **~34%** das imagens (e letras em ~38%). A área de faces do cérebro (FFA direita) respondeu nessas ocasiões. | Liu et al., *Cortex* 53:60–77, 2014 — [PubMed](https://pubmed.ncbi.nlm.nih.gov/24583223/); [APS](https://www.psychologicalscience.org/publications/observer/obsonline/a-closer-look-at-the-face-in-your-toast.html) | Alta (o número de participantes diverge entre as fontes; não citar) |
| 3 | O **escuro total aumentou o reflexo de susto** a um som nos dois estudos, e os autores atribuem o efeito a uma mudança de afeto (ansiedade), não de atenção. | Grillon et al., *Biol. Psychiatry* 42(6):453–460, 1997 — [resumo](https://eurekamag.com/research/074/708/074708546.php); [índice ACNP](https://acnpsearch.tweb-dev.unibo.it/singlejournalindex/9309115) | Alta (resumo; o texto integral não foi lido) |
| 4 | A ansiedade é definida como resposta antecipatória à **incerteza sobre uma ameaça futura**. Os autores propõem o modelo UAMA. | Grupe & Nitschke, *Nat. Rev. Neurosci.* 14:488–501, 2013 — [PMC4276319](https://pmc.ncbi.nlm.nih.gov/articles/PMC4276319/) | Alta |
| 5 | Medo e diversão numa casa assombrada formam um **U invertido**: o prazer é máximo com medo moderado e cai quando o medo é pouco ou demais. | Andersen et al., *Psychological Science*, 2020 — [DOI](https://doi.org/10.1177/0956797620972116); [The Psychologist](https://bps.org.uk/psychologist/sweet-spot-fear) | Alta (o tamanho da amostra é [VERIFICAR]; as fontes dizem 100 ou 110) |
| 6 | Pela teoria do *predictive processing*, o horror põe o público numa **zona "Cachinhos Dourados" de incerteza manejável**, e o entretenimento de horror é feito para isso. | Miller, White & Scrivner, *Phil. Trans. R. Soc. B* 379:20220425 (online em 18/12/2023) — [PMC10725765](https://pmc.ncbi.nlm.nih.gov/articles/PMC10725765/) | Alta como proposta teórica. Não é experimento. |
| 7 | Visitantes de uma casa assombrada na Dinamarca (Dystopia, Vejle) **previram sentir mais emoções negativas e menos positivas** do que relataram depois. Quem tem alta intolerância à incerteza previu e sentiu mais emoções ansiosas. | FitzGibbon et al., *J. Anxiety Disord.* 114:103046, 2025 — [DOI](https://doi.org/10.1016/j.janxdis.2025.103046); [blog RFL](https://cc.au.dk/recreational-fear-lab/blog/view/artikel/emotional-forecasting-in-an-immersive-horror-experience) | Média (só li o post do laboratório) |
| 8 | O HADD é uma hipótese: o cérebro **detecta agentes mesmo quando os dados não justificam**, porque deixar passar um agente real custa mais caro. Exemplo: um barulho noturno em casa. | Barrett, *Trends Cogn. Sci.* 4(1):29–34, 2000 — [DOI](https://doi.org/10.1016/S1364-6613(99)01419-9); [Mind & Culture](https://mindandculture.org/why-we-believe-in-the-supernatural/) | Média (só fontes secundárias; o paper não foi lido; é hipótese, não fato provado) |
| 9 | Spielberg: o tubarão quebrado o obrigou a **reescrever o roteiro sem o tubarão** e foi "um presente dos céus" (*godsend*), porque o deixou mais próximo de Hitchcock do que de Harryhausen. | Entrevista a Quint, [AICN, 06/06/2011](https://legacy.aintitcool.com/node/49921); repercussão em [Mental Floss](https://www.mentalfloss.com/article/31105/how-steven-spielbergs-malfunctioning-sharks-transformed-movie-business) | Alta (fonte primária) |
| 10 | *Cat People* (1942) teve orçamento de cerca de **US$ 135–150 mil**. Lewton "construiu seus filmes em torno do medo do invisível". | [BFI 28/03/2017](https://bfi.org.uk/features/where-begin-val-lewton) (US$ 150 mil); Wikipedia (~US$ 135 mil, via busca) | Alta para "baixo orçamento". Usar a faixa de valores, não um número exato. |
| 11 | Na cena-chave de *Cat People*, a tensão sobe até um chiado repentino, e era **um ônibus, não a pantera**. É a origem do "Lewton bus" (falso susto). | [BFI 28/03/2017](https://bfi.org.uk/features/where-begin-val-lewton) | Alta para a cena. O termo "Lewton bus" é amplamente usado, mas não foi conferido nesta busca. |
| 12 | Na campanha de *A Bruxa de Blair* (1999), houve **cartazes de "desaparecidos"** com os atores, e o IMDb os listou como "missing, presumed dead". | [Mental Floss](https://www.mentalfloss.com/posts/see-original-the-blair-witch-project-website); [GamesRadar](https://www.gamesradar.com/how-the-blair-witch-project-changed-movie-marketing-forever); [No Film School](https://nofilmschool.com/blair-witch-project) | Alta (várias fontes) |
| 13 | Segundo pesquisa da Artisan citada pela Fortune, **50% dos espectadores acharam que *Blair Witch* era real**. | [Fortune, 13/06/2024](https://www.fortune.com/2024/06/13/the-blair-witch-project-stars-say-they-couldnt-pay-for-groceries-after-executives-ran-away-with-their-profits-giant-corporations-dont-care-th/) | Provável (uma fonte só, de segunda mão) |
| 14 | O primeiro vídeo de *Local 58*, "Weather Service", foi publicado por Kris Straub em **26/10/2015**. O slogan "ANALOG HORROR AT 476 MHz" deu nome ao gênero. | [Wikipedia "Local 58"](https://en.wikipedia.org/wiki/Local_58); [Dread Central](https://www.dreadcentral.com/editorials/534205/local58-and-the-birth-of-analog-horror) | Alta |
| 15 | *Gemini Home Entertainment* (Remy Abode) começou em **2019**, e *The Mandela Catalogue* (Alex Kister) em **2021**. | [Wikipedia "Analog horror"](https://en.wikipedia.org/wiki/Analog_horror) | Média |
| 16 | Para a literatura sobre analog horror, os efeitos analógicos "frequentemente obscurecem ou abstraem os eventos", e o espectador fica se perguntando, e por isso tem medo, do que está vendo. | [Wikipedia "Analog horror"](https://en.wikipedia.org/wiki/Analog_horror), citando Videomaker, 14/10/2022 | Média (fonte especializada, não acadêmica) |

---

## 3. Citações literais

1. **Steven Spielberg**, entrevista a Quint (Eric Vespe), *Ain't It Cool News*, 06/06/2011 — [link](https://legacy.aintitcool.com/node/49921)
   - "The shark not working was a godsend."
     → "O tubarão não funcionar foi um presente dos céus."
   - "When I didn't have control of my shark it made me kind of rewrite the whole script without the shark."
     → "Quando eu não tinha controle do meu tubarão, isso meio que me fez reescrever o roteiro inteiro sem o tubarão."
   - "It made me become more like Alfred Hitchcock than like Ray Harryhausen in the sense that [...]"
     → "Isso me fez ficar mais parecido com Alfred Hitchcock do que com Ray Harryhausen, no sentido de que [...]"

2. **Archy de Berker** (UCL), release do estudo, 29/03/2016 — [ScienceDaily](https://www.sciencedaily.com/releases/2016/03/160329101037.htm)
   - "It turns out that it's much worse not knowing you are going to get a shock than knowing you definitely will or won't."
     → "Acontece que é muito pior não saber se você vai levar um choque do que saber que com certeza vai, ou que com certeza não vai."

3. **Sven Bestmann** (UCL), mesmo release — [ScienceDaily](https://www.sciencedaily.com/releases/2016/03/160329101037.htm)
   - "Appropriate stress responses might be useful for learning about uncertain, dangerous things in the environment."
     → "Respostas de estresse adequadas podem ser úteis para aprender sobre coisas incertas e perigosas no ambiente."

4. **Miller, White & Scrivner**, *Phil. Trans. R. Soc. B*, 2023 — [PMC10725765](https://pmc.ncbi.nlm.nih.gov/articles/PMC10725765/)
   - "[...] explains why a 'sweet spot' of fear and fun exists in horror entertainment."
     → "[...] explica por que existe um 'ponto ideal' entre medo e diversão no entretenimento de horror."
   - "at the 'Goldilocks' zone between too easy/boring and too difficult/unresolvable"
     → "na zona 'Cachinhos Dourados', entre fácil/chato demais e difícil/insolúvel demais"
   - "who will die first, who is the killer, where is the monster hiding, etc."
     → "quem vai morrer primeiro, quem é o assassino, onde o monstro está escondido etc."

5. **Alex Barrett** (BFI), "Where to begin with Val Lewton", 28/03/2017 — [link](https://bfi.org.uk/features/where-begin-val-lewton)
   - "He built his films around fear of the unseen"
     → "Ele construiu seus filmes em torno do medo do invisível"
   - "[...] he thought Universal spent a lot of money on their productions, but not very much on imagination."
     → "[...] ele achava que a Universal gastava muito dinheiro nas produções, mas não muito em imaginação."
   - "The tension mounts, and suddenly a startling hissing shatters the silence – but it's a bus, not a panther."
     → "A tensão cresce e, de repente, um chiado assustador quebra o silêncio. Mas é um ônibus, não uma pantera."

6. **Recreational Fear Lab** (Lily FitzGibbon), blog sobre o estudo de 2025 — [link](https://cc.au.dk/recreational-fear-lab/blog/view/artikel/emotional-forecasting-in-an-immersive-horror-experience)
   - "They create genuine uncertainty – you don't know what is going to happen"
     → "Elas [as atrações de terror] criam incerteza genuína: você não sabe o que vai acontecer"

7. **Wikipedia, "Analog horror"** (texto do verbete, citando Videomaker, 14/10/2022). Não é citação de pessoa; usar como paráfrase. [link](https://en.wikipedia.org/wiki/Analog_horror)
   - "Analog effects and graphics frequently obscure or abstract events such that the viewers are left to wonder at, and consequently fear, what they are witnessing."
     → "Efeitos e grafismos analógicos frequentemente obscurecem ou abstraem os eventos, de modo que o espectador fica se perguntando, e por isso temendo, o que está testemunhando."

**Não usar sem verificar:**
- "The less you see, the more you believe", atribuída a Jacques Tourneur. Só aparece em blog, sem fonte primária. [VERIFICAR] na entrevista de 1979 que está nos extras da Criterion.
- Falas de Kris Straub, Remy Abode e Alex Kister sobre *por que* usam o formato analógico. Não encontrei entrevista primária. [VERIFICAR] no documentário "The History of Analog Horror" (2022, com participação de Straub — [página](https://videohighlight.com/v/-I_4ph-L19U)), no Reddit ou no site local58.tv.

---

## 4. As 5 melhores pepitas (em ordem)

1. **Talvez é pior que certeza (de Berker et al., 2016).** Com choques elétricos reais, 50% de chance de choque estressou mais do que 100% de chance. A pupila e o suor da pele acompanharam o "talvez". Ponte para a tese: a imagem ruim de VHS transforma "o monstro está ali" em "o monstro *talvez* esteja ali", e o talvez é o que mais pesa.
2. **O cérebro desenha rostos no chuvisco (Liu et al., 2014).** Pessoas olhando estática pura disseram ver um rosto em cerca de 1 de cada 3 imagens, e a área de faces do cérebro acendeu. É a prova mais direta da tese: o ruído não esconde o monstro, ele dá ao cérebro a tela onde desenhar o monstro.
3. **"O tubarão não funcionar foi um presente dos céus" (Spielberg, AICN 2011).** A falha técnica obrigou a reescrever o filme sem mostrar o tubarão, o que aproximou o filme de Hitchcock. Para um canal de dev, é a pepita perfeita: a limitação técnica virou design de medo.
4. **O escuro sozinho já aumenta o susto (Grillon et al., 1997).** O mesmo som assusta mais no escuro total, e os autores dizem que o efeito vem da ansiedade, não de prestar mais atenção. Ou seja, a falta de imagem já prepara o corpo para o pior antes de qualquer monstro aparecer.
5. **O medo tem um ponto ideal, e ele está no meio (Andersen et al., 2020; Miller et al., 2023).** Numa casa assombrada real, a diversão chega ao máximo com medo moderado, numa curva em U invertido. A teoria do predictive processing explica que o horror é projetado para ficar na zona "Cachinhos Dourados" da incerteza. VHS, névoa e escuro são o "slider" que segura o público ali: mostrar 0% entedia, mostrar 100% resolve o mistério.

---

## Lacunas

- Faltam falas primárias dos criadores de analog horror (Straub, Abode, Kister) sobre por que usam o formato. Fonte candidata: o documentário "The History of Analog Horror" (2022).
- A frase de Tourneur e o percentual de 50% que acreditaram em *Blair Witch* não estão confirmados.
- Não achei estudo que teste diretamente "imagem degradada → mais ameaça percebida", ou seja, ruído visual manipulado e medo medido. O argumento é montado por partes (incerteza, escuro, pareidolia). Se o roteiro afirmar isso, dizer que é uma inferência.
- Hauntologia (Fisher) só tem a referência do livro. A ligação com o chiado analógico precisa ser checada no texto.
