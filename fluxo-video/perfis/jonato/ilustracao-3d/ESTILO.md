# Ilustração 3D (estilo aprovado, devlog Umbriver #2, 2026-12-02)

Aprovado pelo jonato ("ficou muito bom, salva esse estilo"). Use para explicar no vídeo o que a imagem não mostra: um bug, um conceito técnico, um antes × depois. Vale junto com `../identidade.md`, `../estilo-motion.md` e `../estilo-camera.md`. Onde este arquivo é mais específico, vale ele.

## O que é

Ilustração vetorial limpa num espaço 3D com câmera se movendo, como o Fusion do DaVinci Resolve. A diferença é que é feito no **raea**, com uma câmera 3D projetada à mão: cada traço é um ponto 3D projetado num SVG (`comum.tsx`, função `projector`). Não usa `Camera3d` nem `ImagePlane`.

- **Chão:** grade em perspectiva, que dá o espaço.
- **Atmosfera:** poeira em profundidade, halo de luz atrás do assunto, vinheta e grão leve.
- **Desenho:** formas e linhas vetoriais nítidas (o braço, a cobra, a planta do mapa, os gráficos). Diagrama com intenção: ele se constrói enquanto a câmera guia o olhar.
- **Texto:** pouco, só rótulos curtos em caixa alta (Big Shoulders ou IBM Plex Mono), como "FÍSICA", "TRANCO procedural", "LÁPIS", "RASTRO", "PLACEHOLDER DE TEXTURA". A ilustração explica; o texto só nomeia.
- **Cores:** fundo `#0B0A0C`, osso `#E9E4DA`, um acento por tela: verde-musgo apagado `#6E7F4A` (o certo, o assunto). O vermelho `#A8432F` só aparece para o "errado" de um antes × depois.
- **Movimento:** a câmera nunca para (órbita lenta, travessia pelo chão, descida até o assunto). Entradas sem quique, com `OUT` ou `INOUT` cúbico. Um antes × depois é feito com a câmera atravessando de um lado ao outro.
- **Duração:** 5 a 8 s por ilustração, em 1920x1080 e 60 fps, sem áudio, renderizado com `--quality master`. Se o `raea check` acusar manchas nos pretos ("blotching"), renderize em PNG e codifique com x264 crf 10.

## O que não fazer (testado e reprovado)

- **Efeito de papel / boil / tremido 2D:** ficou feio.
- **EffectCraft com cartões de print em perspectiva:** desenho pobre.
- **Blocos inteiros do raea com take + motion juntos:** pouca animação e qualidade ruim. Ilustração é clipe próprio, que entra por cima do take na montagem.
- **Texto demais na tela.**

## Arquivos

- **`comum.tsx`:** a base (câmera, projeção, grade, poeira, luz, grão, fontes, paleta). Copie para a pasta de ilustrações do vídeo novo.
- **`violao.tsx`:** antes × depois com gráfico (física que vibra × tranco procedural).
- **`lapis.tsx`:** vista de cima, corpo seguindo um rastro.
- **`borda.tsx`:** tela do jogo + cartão de fonte (fórum) + causa e efeito.
- **`exemplos/*.mp4`:** prévias leves dos três.

Originais e as outras 7 ilustrações: `videos/jogodeterrorparte2/_CLAUDE/ilustra/`.

## Como pedir a um agente

Brief curto que funcionou: ilustrações novas do zero no raea, sem take de fundo e sem papel; Fusion-like, com mais desenho e menos texto; fazer primeiro as 2 mais importantes, olhar folhas de 6 quadros e corrigir, depois seguir; `raea check` em cada uma. Dados só reais, sem caminho com nome de usuário na tela.
