# Drugas Life World

[Jogue Drugas Life World no navegador](https://guilheeeeeeerme.github.io/drugas-life-world/). Toque no ícone de **Jogar** para abrir o mapa. Você pode jogar em retrato ou paisagem no celular ou usar o mouse no computador, sem instalar nada nem criar conta.

O **City pack** tem seis lugares. **Home** (`apartment` no save) tem seis cômodos em dois andares — sala, cozinha e jardim embaixo; quarto principal, quarto infantil e banheiro em cima — ligados por um elevador. Visite também o **Mercadinho**, **Salão**, **Correio**, **Escola** e **Cuidados**. Coast e Countryside não fazem parte desta versão.

Invente histórias arrastando personagens, roupas, alimentos e objetos. Cozinhe, decore, misture espuma na escola, cuide de pessoas e de um mascote, encontre as quatro descobertas do mural e abra presentes no correio. Não há pontuação, energia ou tela de derrota. O jogo salva automaticamente neste navegador.

Os controles usam ícones, com nomes acessíveis para tecnologias assistivas. Instruções e status falados ficam fora da superfície visual de jogo. A **área dos pais** pede um desafio com palavras numéricas e reúne avanço de dia, diagnóstico local e apagamento de fábrica com dupla confirmação. **Restaurar** é diferente: mantém decoração, personagens criados, objetos movidos/equipados, presentes, descobertas e preferência de som, enquanto devolve os objetos nativos aos seus lugares. O apagamento de fábrica limpa a criação, mas mantém a preferência de som.

## Primeiro passeio

1. No **Mercadinho**, abra a gaveta de personagens e escolha **Lia**. Arraste o pão e o queijo para as mãos dela.
2. Volte ao mapa e entre em **Home**. Traga Lia pela gaveta para a cozinha com os ingredientes.
3. Arraste o pão e o queijo para a sanduicheira e toque no botão dela para fazer um sanduíche quente.
4. Recarregue a página para retomar a cena. Arraste o sanduíche até Lia para servir.

Os testes emulados usam toque e tamanhos de tela de celular em Chromium e WebKit. A síntese Web Audio foi exercitada em Chromium. A validação em Safari de iPhone e Chrome de Android físicos está pendente.

## Desenvolvimento

Use a versão do Node.js em [`.node-version`](.node-version).

```sh
npm ci
npm run dev
```

Abra o caminho `/drugas-life-world/` no endereço exibido pelo Vite. Para validar e conferir a versão estática:

```sh
npm run typecheck
npm run test:unit
npm run test:e2e
npm run build
npm run dump-fixtures
npx playwright install chromium webkit
npm run preview
```

O GitHub Actions publica `dist/` no GitHub Pages após a checagem de tipos, os testes unitários e o build na `main`. Consulte [ASSETS.md](ASSETS.md) para saber como a arte do jogo é renderizada.

Para rodar os testes de lançamento sobre `dist/` na porta 4181, execute `PLAYWRIGHT_PREVIEW_PORT=4181 npm run test:e2e -- tests/e2e/release.spec.ts`. No PowerShell, defina `$env:PLAYWRIGHT_PREVIEW_PORT = '4181'` antes de rodar o comando npm.

## Vibe lab vs Unity ship

- **Vibe lab:** this Vite + Phaser app — fast HMR, Playwright (`npm run test:e2e`).
- **Ship:** `unity/DrugasLifeWorld` — native iOS/Android/PC.
- Shared contracts live in `shared/` (packs, tokens, fixtures, geometry). Promote lab → Unity only after tests on the lab side pass.
- Current content wave is **City only**. Unity consumes the same golden fixtures and domain contracts before presentation is promoted.

Agent workflow: [AGENTS.md](AGENTS.md). Design of record: [`docs/designs/dollhouse-pack-fusion.md`](docs/designs/dollhouse-pack-fusion.md).
