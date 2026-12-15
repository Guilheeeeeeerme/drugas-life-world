# Arte e áudio

## Primeiro teste jogável

A arte original do jogo é desenhada por código. O Phaser renderiza os cenários e objetos a partir de [`src/game/scenes/`](src/game/scenes/), [`src/game/itemArt.ts`](src/game/itemArt.ts) e [`src/characters/characterArt.ts`](src/characters/characterArt.ts). A interface e a paisagem da tela inicial usam HTML e CSS em [`src/ui/shell.ts`](src/ui/shell.ts) e [`src/ui/styles.css`](src/ui/styles.css). Os emojis são renderizados pela fonte do aparelho.

O jogo sintetiza as notas originais do violão, do micro-ondas e do leitor do caixa com Web Audio. O botão **Som** salva a preferência e silencia esses efeitos. A arte, a interface e os efeitos vêm no próprio build.

Para reproduzir os recursos visuais, gere o build com `npm ci` e `npm run build`. O resultado fica em `dist/`.
