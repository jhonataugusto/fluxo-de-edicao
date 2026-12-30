# Guia de pesquisa

Meta: sair com um dossiê de fatos **verificados e específicos**, ranqueados por surpresa, mais a lista de imagens que mostram cada um. Pesquisa boa não é ler tudo; é achar as 5 a 10 coisas que o espectador não sabia e provar que são verdade.

Orçamento por vídeo: ~3 h de trabalho do jonato (D1 do ciclo), 15 a 30 buscas na web. Pare quando as revelações da tese estiverem sustentadas: pesquisa que não vira roteiro é procrastinação.

## Camada A: o que já foi dito (sempre primeiro)

**Para quê:** não repetir o que todo mundo já disse, e achar a **lacuna**, ou seja, a pergunta que ninguém respondeu direito.

1. Busque em PT e em EN, com 2 ou 3 formulações cada:
   ```bash
   python buscar.py "<tema> explicado" -n 20 --longos
   python buscar.py "<tema> video essay" -n 20 --longos
   python buscar.py "why <tema> is scary" -n 20 --longos
   ```
2. Escolha os **3 a 5 mais relevantes** (mais vistos e mais próximos do ângulo) e baixe as legendas para `legendas/`:
   ```bash
   python legenda.py URL --out ~/Documents/canal-jonato/videos/<slug>/roteiro/legendas
   ```
3. Leia e anote no dossiê, seção "O que já foi dito":
   - os argumentos que **todos** repetem (o espectador já sabe; use só como ponto de partida);
   - o que cada um **não** explica, ou explica sem prova;
   - fontes que eles citam (vale seguir até a fonte original, camada B);
   - como abrem os primeiros 30 s (estudo de gancho, não cópia).
4. Conclua com uma frase: **"A lacuna é: ..."**.

Sinal de alerta: se um vídeo grande em PT já tem exatamente a sua tese, mude o ângulo na fase 1 em vez de competir de frente.

## Camada B: fontes primárias (o que os criadores disseram)

**Para quê:** autoridade. "O Yoko Taro disse numa entrevista de 2017 que..." vale mais que dez opiniões.

Onde procurar (busca na web com o nome do criador ou do jogo + o termo):
- **Palestras:** GDC Vault (muitas gratuitas), palestras de eventos (Digital Dragons, IndieCade), postmortems no Game Developer (antigo Gamasutra).
- **Entrevistas:** sites de games da época do lançamento; entrevistas japonesas (Famitsu, 4Gamer, Denfaminicogamer) costumam ter tradução de fã no Reddit ou em blogs: use e marque como "tradução de fã".
- **Documentários:** Noclip, bastidores oficiais, making-ofs de edição de colecionador.
- **Livros e artbooks:** guias oficiais, artbooks com comentários (Design Works, Grimoire etc.), livros sobre o estúdio.
- **Páginas que sumiram:** Wayback Machine (web.archive.org) para entrevistas e sites oficiais antigos.
- **Redes do criador:** posts e threads (confira se a conta é verificada e a data).

Regra: uma citação entra no roteiro só se você chegou à **fonte original** (ou a uma tradução identificada dela). Citação que "todo mundo repete" sem fonte é `[VERIFICAR]`.

## Camada C: teoria (por que funciona)

**Para quê:** é o "porquê" do posicionamento do canal. Transforma "esse jogo dá medo" em "esse jogo usa o mesmo truque que o cérebro usa para...".

- **Psicologia e percepção:** Google Scholar com termos em inglês (ex.: "uncanny valley", "ambiguity fear", "pareidolia", "loss aversion games"). Prefira resumos de revisão ou artigos citados; leia o resumo e a conclusão, não precisa do artigo inteiro.
- **Game design:** livros e palestras clássicos (ex.: as lentes de Jesse Schell, Raph Koster sobre diversão), o periódico Game Studies (gamestudies.org), análises técnicas de canais grandes em inglês (como ponto de partida, nunca como fonte final de fato).
- **Cinema, literatura e mídia:** quando o jogo herda técnica de outra mídia (found footage, horror analógico, teatro japonês etc.).

Traduza a teoria para uma frase simples e um exemplo **dentro do jogo**. Teoria sem cena não entra no roteiro.

## Camada D: o jogo em si (o olhar de dev)

**Para quê:** é aqui que nascem as melhores pepitas, e é o que nenhum canal de lore faz.

- **Cenas exatas:** em que momento do jogo a coisa acontece (capítulo, área, minuto do walkthrough). Isso já alimenta a coluna "tela" e o `fontes-imagem.md`.
- **Números:** porcentagem de conquistas na Steam (quantos viram tal final), SteamDB (picos de jogadores), HowLongToBeat, MobyGames (créditos, datas, plataformas).
- **Conteúdo cortado e bastidores técnicos:** The Cutting Room Floor (tcrf.net), comunidades de mod, datamine, speedrun (glitches revelam como o jogo foi feito).
- **Experimento próprio** (o diferencial do canal): o jonato é dev. Proponha 1 experimento por vídeo que ele consiga fazer em até 1 h. Exemplos de formato: tirar o filtro VHS de uma cena e comparar; recriar o efeito numa engine; medir a resolução ou os frames; contar quantos segundos o jogo deixa a tela sem nada. Um experimento vira uma revelação **original**, que ninguém mais tem.

## Camada E: a comunidade (o que as pessoas sentem)

**Para quê:** achar a **emoção** e as **perguntas reais** do público. As perguntas recorrentes viram as perguntas abertas do roteiro.

- Reddit: o subreddit do jogo, r/truegaming, r/patientgamers. Busque "<jogo> why", "<jogo> made me cry", "<jogo> scariest moment".
- Comentários dos vídeos da camada A: o que as pessoas perguntam ou discordam.
- Avaliações da Steam (as mais úteis, positivas e negativas).
- `/last30days <tema>` para o que está sendo falado agora (útil na linha Hype).

Anote frases reais (sem nome de usuário) que resumem o sentimento. Elas ajudam a escrever o "você" do roteiro ("você já sentiu que...").

## Verificação

| Tipo de afirmação | Exigência |
|---|---|
| Fato comum (data de lançamento, estúdio) | 1 fonte confiável |
| Número (vendas, %, tempo) | fonte + data da medição; arredonde ao narrar |
| Fato surpreendente (vai virar revelação) | 2 fontes independentes, ou 1 primária |
| Citação | fonte original ou tradução identificada |
| "Dizem que..." / lenda da comunidade | só entra como lenda ("a comunidade acredita que..."), nunca como fato |

Níveis no dossiê: **Confirmado** / **Provável** (1 fonte boa) / **[VERIFICAR]**. Só Confirmado e Provável entram no roteiro; Provável vira "segundo X" na narração.

## Pepitas: como ranquear

Para cada achado, dê nota de 1 a 3 em:
- **Surpresa:** o espectador comum sabia disso? (3 = ninguém sabe)
- **Prova da tese:** ajuda a responder a pergunta central? (3 = é a resposta)
- **Imagem:** dá para mostrar na tela? (3 = tem cena clara, ou o experimento)

Ordene pela soma. As de topo viram revelações (fase 3); a mais visual e intrigante costuma virar a abertura fria.

## Imagens (`fontes-imagem.md`)

Durante a pesquisa, já anote de onde virá cada cena: canal ou fonte, link, minuto, licença ou permissão, crédito. Lembre a regra do canal: só fontes liberadas ou gravação própria; misturar fontes, transformar (TV da OC, zoom, comparação) e evitar trechos longos de uma fonte só. Se uma revelação não tem imagem possível, ela perde força: considere trocar por outra ou resolver com motion (card, documento).
