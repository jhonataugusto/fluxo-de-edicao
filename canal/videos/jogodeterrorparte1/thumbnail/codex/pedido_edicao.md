Refaça as duas thumbnails do YouTube (1280x720, 16:9, SEM TEXTO) só EDITANDO os prints reais do jogo. As versões anteriores (`thumb_codex_A.png` e `thumb_codex_B.png`) foram rejeitadas porque redesenharam os modelos e não ficaram fiéis ao jogo.

## Regra principal
**Não use geração de imagem.** Faça tudo por código (Python com Pillow e numpy; ffmpeg se precisar). Os pixels do Capelobo, do pesquisador, da pistola e da mata têm que vir dos prints; nada redesenhado nem inventado.

Permitido:
- recortar e reenquadrar;
- ampliar com reamostragem NEAREST, para o pixel do PSX continuar nítido;
- curvas, contraste, níveis e saturação;
- escurecer e desfocar levemente o fundo, mantendo o assunto nítido (máscara feita à mão por coordenadas ou elipse);
- vinheta;
- realce leve de brilho nos olhos do Capelobo (só intensidade, sem desenhar olhos novos);
- luz quente no laranja apagado #C8642E perto da lanterna ou do lampião;
- grão leve.

Proibido: texto, logo, interface, elementos que não estão no print, mudar a forma de qualquer modelo.

## Arquivos
- `ref_neblina_capelobo.png` (1080x608): o Capelobo na trilha com neblina, pistola em primeira pessoa à direita. Base da **B**. O Capelobo está pequeno no centro, perto de x≈470–560 e y≈240–420. Reenquadre para ele ficar grande (ocupando boa parte da altura), sem deixar a pistola sumir de todo, se der.
- `ref_noite_capelobo_pesquisador.png` (1318x741): de noite, o Capelobo no escuro à esquerda (x≈300–400, y≈280–380) e o pesquisador iluminado à direita. Base da **A**. Realce o Capelobo saindo do escuro e o pesquisador.
- Em cima e à esquerda pode haver um resto de texto de depuração do editor: recorte fora.

## Saída
- `thumb_edit_A.png` e `thumb_edit_B.png` em 1280x720.
- O script usado, em `editar_thumbs.py`.
- Confira as duas em 320 px de largura: o Capelobo tem que ser reconhecível. Se não for, reenquadre mais fechado.
- Não altere nem apague os arquivos `ref_*` nem as thumbs anteriores.
- No fim, responda em português: o que fez em cada uma e as coordenadas de recorte.
