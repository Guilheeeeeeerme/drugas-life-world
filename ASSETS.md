# Arte e áudio

## Arte e fontes

A arte original do jogo é desenhada por código (público 12+, leitura “mocinha” / jovens). Paleta e traços compartilhados ficam em [`shared/style-tokens.json`](shared/style-tokens.json) e [`src/style/tokens.ts`](src/style/tokens.ts) (`artStyleVersion` no JSON — cite ao reportar bugs visuais). Papéis de contorno: `figure` (personagens), `prop` (objetos/móveis), `arch` (paredes/janelas/mapa). Âncoras de hit em [`shared/geometry.json`](shared/geometry.json).

O Phaser renderiza cenários e objetos a partir de [`src/game/scenes/`](src/game/scenes/), [`src/game/itemArt.ts`](src/game/itemArt.ts) e [`src/characters/characterArt.ts`](src/characters/characterArt.ts). A interface e a paisagem da tela inicial usam HTML e CSS em [`src/ui/shell.ts`](src/ui/shell.ts) e [`src/ui/styles.css`](src/ui/styles.css); variáveis `--ink`, `--facade`, etc. são injetadas no boot em [`src/main.ts`](src/main.ts). O alvo visual 12+ / “mocinha” está em [`docs/designs/procedural-style-refactor.md`](docs/designs/procedural-style-refactor.md) e na Unity em [`unity/DrugasLifeWorld/ART_BIBLE.md`](unity/DrugasLifeWorld/ART_BIBLE.md). Os emojis são renderizados pela fonte do aparelho. O áudio sintetizado fica em [`src/game/audio.ts`](src/game/audio.ts).

O City pack usa somente arte procedural e emojis, sem novos pacotes binários de arte. Home reutiliza as receitas visuais de cozinha, quarto e banheiro com deslocamentos de coordenadas, acrescenta sala, jardim, quarto infantil e elevador. Escola e Cuidados seguem os mesmos primitivos. Ícones, silhuetas do mural e controles parentais usam CSS/HTML; instruções de jogo ficam em texto apenas para tecnologia assistiva.

[`shared/packs/city.json`](shared/packs/city.json) congela prédios e cômodos do City. [`shared/geometry.json`](shared/geometry.json) define as duas faixas de andar e os alvos do elevador. Os estados dourados em [`shared/fixtures/`](shared/fixtures/) cobrem mundo inicial, sanduíche e Restore com decoração preservada; o Unity lê cópias byte a byte desses arquivos após os gates do laboratório.

## Áudio

Os efeitos originais são sintetizados com Web Audio. O jogo habilita o áudio após uma interação do jogador. O botão **Som** controla todos os efeitos e salva a preferência no navegador. [Código de síntese](src/game/audio.ts).

Para reproduzir a arte e o áudio, gere o build com `npm ci` e `npm run build`. O resultado fica em `dist/`.
