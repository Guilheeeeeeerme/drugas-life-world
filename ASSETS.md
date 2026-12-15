# Arte e áudio

## Primeiro teste jogável

A arte original do jogo é desenhada por código. O Phaser renderiza os cenários e objetos a partir de [`src/game/scenes/`](src/game/scenes/), [`src/game/itemArt.ts`](src/game/itemArt.ts) e [`src/characters/characterArt.ts`](src/characters/characterArt.ts). A interface e a paisagem da tela inicial usam HTML e CSS em [`src/ui/shell.ts`](src/ui/shell.ts) e [`src/ui/styles.css`](src/ui/styles.css). Os emojis são renderizados pela fonte do aparelho.

A versão de teste ainda não inclui efeitos sonoros nem música. O botão **Som** salva a preferência. A arte e a interface vêm no próprio build e não precisam de downloads externos para abrir as cenas.

Para reproduzir os recursos visuais, gere o build com `npm ci` e `npm run build`. O resultado fica em `dist/`.
