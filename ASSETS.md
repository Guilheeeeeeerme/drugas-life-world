# Arte e áudio

## Primeiro teste jogável

A arte original do jogo é desenhada por código (público 12+, leitura “mocinha” / jovens). Paleta e traços compartilhados ficam em [`shared/style-tokens.json`](shared/style-tokens.json) e [`src/style/tokens.ts`](src/style/tokens.ts) (`artStyleVersion` no JSON — cite ao reportar bugs visuais). Papéis de contorno: `figure` (personagens), `prop` (objetos/móveis), `arch` (paredes/janelas/mapa). Âncoras de hit em [`shared/geometry.json`](shared/geometry.json).

O Phaser renderiza cenários e objetos a partir de [`src/game/scenes/`](src/game/scenes/), [`src/game/itemArt.ts`](src/game/itemArt.ts) e [`src/characters/characterArt.ts`](src/characters/characterArt.ts). A interface e a paisagem da tela inicial usam HTML e CSS em [`src/ui/shell.ts`](src/ui/shell.ts) e [`src/ui/styles.css`](src/ui/styles.css); variáveis `--ink`, `--facade`, etc. são injetadas no boot em [`src/main.ts`](src/main.ts). Referências de mood: `docs/designs/mockups/audience-12plus-after-bedroom.jpg` e teto animável `closest-animatable-girl-boy.jpg`. Customização de roupa fica para depois. Os emojis são renderizados pela fonte do aparelho.

A versão de teste ainda não inclui efeitos sonoros nem música. O botão **Som** salva a preferência. A arte e a interface vêm no próprio build e não precisam de downloads externos para abrir as cenas.

Para reproduzir os recursos visuais, gere o build com `npm ci` e `npm run build`. O resultado fica em `dist/`.
