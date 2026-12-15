# Drugas Life World

[Jogue Drugas Life World no navegador](https://guilheeeeeeerme.github.io/drugas-life-world/). Toque em **Jogar** para abrir o mapa. Você pode jogar em retrato ou paisagem no celular ou usar o mouse no computador, sem instalar nada nem criar conta.

O bairro tem quatro lugares. Busque ingredientes no **Mercadinho**, cozinhe e decore no **Apartamento**, experimente penteados e roupas no **Salão** e abra presentes no **Correio**. Use o **Criador** no mapa para fazer seu próprio personagem.

Explore o apartamento e o mercadinho (visual pensado para meninas e meninos 12+). Abra a gaveta de personagens para escolher um dos seis moradores e montar uma cena. O jogo salva automaticamente neste navegador. O botão **Som** controla todos os efeitos e guarda sua preferência. Em um prédio, toque no ícone de câmera para esconder os controles e use **Sair do modo foto** para voltar. **Restaurar** pede confirmação e mantém seus personagens criados, presentes resgatados e a preferência de som.

## Primeiro passeio

1. No **Mercadinho**, abra a **Gaveta de personagens** e escolha **Lia**. Arraste o pão e o queijo para as mãos dela.
2. Volte ao mapa e entre no **Apartamento**. Traga Lia pela gaveta para a cozinha com os ingredientes.
3. Arraste o pão e o queijo para a panela e toque no botão dela para fazer um sanduíche quente.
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
npm run build
npx playwright install chromium webkit
npm run test:e2e
npm run preview
```

O GitHub Actions publica `dist/` no GitHub Pages após a checagem de tipos, os testes unitários e o build na `main`. Consulte [ASSETS.md](ASSETS.md) para saber como a arte do jogo é renderizada.

Para rodar os testes de lançamento sobre `dist/` na porta 4181, execute `PLAYWRIGHT_PREVIEW_PORT=4181 npm run test:e2e -- tests/e2e/release.spec.ts`. No PowerShell, defina `$env:PLAYWRIGHT_PREVIEW_PORT = '4181'` antes de rodar o comando npm.

## Vibe lab vs Unity ship

- **Vibe lab:** this Vite + Phaser app — fast HMR, Playwright (`npm run test:e2e`).
- **Ship:** `unity/DrugasLifeWorld` — native iOS/Android/PC.
- Shared contracts live in `shared/` (tokens, fixtures, geometry). Promote lab → Unity only after tests on the lab side pass.

Agent workflow: [AGENTS.md](AGENTS.md).
