# Drugas Life World

[Abra o primeiro teste no navegador](https://guilheeeeeeerme.github.io/drugas-life-world/). Toque em **Jogar**. Você pode jogar em retrato no celular ou usar o mouse no computador, sem instalar nada nem criar conta.

## Primeiro teste

Explore o apartamento e o mercadinho (visual pensado para meninas e meninos 12+). Abra a gaveta de personagens para escolher um dos seis moradores e montar uma cena. O jogo salva automaticamente neste navegador.

1. No **Mercadinho**, abra a **Gaveta de personagens** e escolha **Lia**. Arraste o pão e o queijo para as mãos dela.
2. Volte ao mapa e entre no **Apartamento**. Traga Lia pela gaveta para a cozinha com os ingredientes.
3. Arraste o pão e o queijo para a panela e toque no botão dela para fazer um sanduíche quente.
4. Recarregue a página para retomar a cena. Arraste o sanduíche até Lia para servir.

O percurso foi verificado em Chromium com toque e tela de celular emulados. A validação em aparelhos físicos está pendente.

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
npm run build
npx playwright install chromium
npm run test:e2e
npm run preview
```

O GitHub Actions publica `dist/` no GitHub Pages após a checagem de tipos, os testes unitários e o build na `main`. Consulte [ASSETS.md](ASSETS.md) para saber como a arte do jogo é renderizada.

## Vibe lab vs Unity ship

- **Vibe lab:** this Vite + Phaser app — fast HMR, Playwright (`npm run test:e2e`).
- **Ship:** `unity/DrugasLifeWorld` — native iOS/Android/PC.
- Shared contracts live in `shared/` (tokens, fixtures, geometry). Promote lab → Unity only after tests on the lab side pass.

Agent workflow: [AGENTS.md](AGENTS.md).
