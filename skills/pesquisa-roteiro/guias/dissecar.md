# Guia: dissecar um vídeo de referência

**Por quê:** ver o esqueleto de um vídeo que prende é a forma mais rápida de aprender estrutura. Você assiste como espectador; dissecar é olhar como roteirista. Copie a **estrutura e as técnicas**, nunca o texto, as ideias específicas ou a sequência inteira de um vídeo.

## Passo a passo

1. **Baixe a legenda** (blocos de 15 s para mais detalhe):
   ```bash
   python ~/.claude/skills/pesquisa-roteiro/ferramentas/legenda.py URL --bloco 15 --out ~/Documents/canal-jonato/fluxo-video/perfis/jonato/roteiros-dissecados/legendas
   ```
   Se o jonato não tiver o link, ache com `buscar.py "<canal> <assunto>"`.

2. **Leia a legenda inteira** e monte o mapa abaixo.

3. **Grave** em `~/Documents/canal-jonato/fluxo-video/perfis/jonato/roteiros-dissecados/<canal>_<assunto>.md`.

4. Mostre ao jonato as **3 técnicas** mais úteis para o canal dele, com o tempo exato em que aparecem, para ele assistir aquele trecho.

## O mapa

```markdown
# <Título> — <Canal>
Link · duração · views · palavras/min (do cabeçalho da legenda)

## Abertura (0–30 s)
- Primeira frase (resumo, não cópia):
- Tipo de gancho: cena / fato estranho / pergunta / afirmação polêmica / in media res
- Em que segundo aparece a pergunta central:
- O que é prometido:

## Pergunta central e tese
- Pergunta:
- Tese (a resposta, como aparece no fim):

## Linha do tempo
| Tempo | Bloco | Função (gancho, contexto, revelação, virada, payoff) | Pergunta que abre/fecha | Ligação (mas / por isso / e aí) |

## Mapa de perguntas abertas
P0 ... abre mm:ss fecha mm:ss

## Revelações em ordem
1. mm:ss —

## Virada do meio
- Onde (mm:ss e % do vídeo) e o que muda:

## Final
- Como responde a pergunta, quanto dura o fechamento, chamada para ação, ponte para outro vídeo:

## Técnicas para roubar (como artista)
- (técnica genérica + como aplicar num ensaio do jonato)

## O que NÃO funcionaria no canal
-
```

Sobre o "e aí": conte as ligações entre blocos. Vídeos que prendem quase sempre têm poucas.

## Síntese

Depois de 3 ou mais vídeos dissecados, escreva (ou atualize) `roteiros-dissecados/sintese.md`: os padrões que se repetem entre eles, comparados com `guias/estrutura.md`. Se a prática das referências contradisser o guia, registre em `aprendizados.md` (seção "Estrutura") e avise o jonato.

## Por onde começar

As referências que o jonato já escolheu estão em `~/Documents/canal-jonato/fluxo-video/perfis/jonato/referencias/` (Odda, Cellbit Cicada, Fern, Lemmino Cicada, Hoog, Imperial, Cleo Abram, Johnny Harris). A análise que existe delas é **visual** (motion, cortes); a de **roteiro** ainda não foi feita. Boa primeira dupla: **Cellbit vs. Lemmino sobre Cicada 3301**. É o mesmo assunto contado de dois jeitos, e isso mostra que a estrutura é uma escolha.
