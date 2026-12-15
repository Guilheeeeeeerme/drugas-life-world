# Arte e áudio

## Arte e fontes

A arte original foi criada para Drugas Life World e é desenhada por código. O Phaser renderiza os cenários e objetos. A interface e a paisagem da tela inicial usam HTML e CSS. As fontes e os emojis vêm do aparelho. [Cenários](src/game/scenes/), [objetos](src/game/itemArt.ts), [personagens](src/characters/characterArt.ts), [interface](src/ui/shell.ts) e [estilos](src/ui/styles.css).

## Áudio

Os efeitos originais são sintetizados com Web Audio. O jogo habilita o áudio após uma interação do jogador. O botão **Som** controla todos os efeitos e salva a preferência no navegador. [Código de síntese](src/game/audio.ts).

Para reproduzir a arte e o áudio, gere o build com `npm ci` e `npm run build`. O resultado fica em `dist/`.
