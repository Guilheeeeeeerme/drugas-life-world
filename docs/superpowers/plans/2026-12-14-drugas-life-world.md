# Drugas Life World Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Entregar um link para jogar Drugas Life World no navegador do celular, começando com um percurso curto que já permite criar uma cena, transportar ingredientes e cozinhar.

**Architecture:** Phaser renderiza o bairro e animações. A interface em HTML oferece menus e botões. Um estado de mundo independente do motor determina posições, encaixes, inventário e progresso, com salvamento local e uma compilação estática para GitHub Pages.

**Tech Stack:** TypeScript, Phaser, Vite, Vitest, Playwright e npm. Usar versão LTS ativa do Node ao iniciar, registrar a versão no repositório e fixar as dependências no lockfile.

**Spec:** [Desenho do MVP](../specs/2026-12-14-drugas-life-world-design.md). Copiar ambos os documentos para os mesmos caminhos relativos no repositório quando ele for inicializado.

## Global Constraints

- Primeiro lançamento solo, sem instalar e sem criar conta. Multiplayer fica para depois.
- Controles por toque em celular e mouse no computador, com botões de pelo menos 44 × 44 CSS px, ícones e nomes acessíveis. Retrato é o layout de referência, com suporte a paisagem.
- Primeiro teste com apartamento e mercadinho. MVP com quatro locais, criador e salvamento local automático.
- Uma única compilação estática, com recursos carregados corretamente na subpasta `/drugas-life-world/`.
- Recursos visuais e sonoros originais ou licenciados. Desativar efeitos sonoros e música pelo mesmo controle.
- O estado muda ao concluir uma ação. Um arraste interrompido mantém a última posição válida.
- Registrar uma confirmação independente por tarefa. Executar os testes listados antes do commit e usar a mensagem sugerida abaixo.

## Pontos de revisão

| Condição | Resultado esperado | Tarefa |
| --- | --- | --- |
| Dedo sai da cena, toque vira rolagem do sistema ou a tela gira durante o arraste | Objeto segue no último lugar válido e pode ser arrastado de novo | 3 |
| A mesma pessoa é puxada da gaveta em outro prédio | Instância única, com roupas, objetos das mãos e conteúdo da mochila | 4 |
| Dois ingredientes já formam uma receita e o terceiro ainda vai entrar | Preparo acontece no toque deliberado e usa a receita de três ingredientes | 5 |
| O jogador fecha a aba com a caixa já entregue e ainda fechada | A mesma caixa volta com o mesmo número de toques restantes | 8 |
| Salvar falha por limite de armazenamento ou o dado gravado está inválido | O jogo continua utilizável e preserva o último salvamento válido, quando existe | 2 |

## Estrutura de arquivos

| Arquivo | Responsabilidade |
| --- | --- |
| `package.json`, `package-lock.json`, `.node-version`, `tsconfig.json`, `vite.config.ts`, `playwright.config.ts`, `index.html` | Instalação repetível, comandos, build e configuração de testes |
| `src/main.ts`, `src/ui/shell.ts`, `src/ui/styles.css` | Inicialização, título, navegação, menu de som, diálogo de restauração, modo foto |
| `src/world/types.ts`, `src/world/initial.ts`, `src/world/store.ts` | Tipos, estado inicial e publicação de mudanças |
| `src/world/persistence.ts`, `src/world/restore.ts` | Versão de salvamento, recuperação, restauração |
| `src/game/createGame.ts`, `src/game/gesture.ts`, `src/game/drop.ts`, `src/game/camera.ts` | Instância Phaser, gestos, escolha de encaixe e câmera |
| `src/game/scenes/apartment.ts`, `market.ts`, `salon.ts`, `post.ts` no mesmo diretório | Geometria, pontos de apoio e montagem de cada prédio |
| `src/characters/characters.ts`, `src/characters/drawer.ts`, `src/characters/creator.ts`, `src/content/avatarCatalog.ts` | Elenco, gaveta, criador e opções de visual |
| `src/world/interactions.ts`, `src/world/recipes.ts`, `src/content/recipes.ts` | Ações nos objetos e dados de receitas |
| `src/decor/editor.ts`, `src/content/decorCatalog.ts` | Edição do apartamento e catálogo |
| `src/world/secrets.ts`, `src/world/gifts.ts`, `src/content/gifts.ts` | Segredos, calendário local e fila do correio |
| `src/game/audio.ts`, `public/art/`, `public/audio/`, `ASSETS.md` | Arte, áudio, autoria/licenças e reprodução |
| `tests/unit/`, `tests/e2e/`, `.github/workflows/pages.yml`, `README.md` | Casos automatizados, publicação e instruções para testar |

## Contratos compartilhados

As IDs são estáveis e vêm dos dados do jogo. `BuildingId = 'apartment' | 'market' | 'salon' | 'post'`. `Screen = 'title' | 'map' | 'creator' | BuildingId`. Cada item tem uma localização exclusiva, representada por `Placement`: superfície com coordenadas locais, interior de contêiner, uma mão, uma peça vestida, ou consumido/removido. Personagens têm localização única em prédio e cômodo ou na gaveta. As coordenadas do conteúdo de recipientes são relativas a eles, de modo que mover o recipiente mantém o conteúdo. O modo de câmera, menus e arraste fica fora do save.

O tipo `WorldState` concentra personagens, itens, objetos interativos, decoração, estado de segredos, fila do correio e som. `WorldStore` expõe `read(): WorldState`, `update(change: (world: WorldState) => WorldState): void` e `subscribe(listener: (world: WorldState) => void): () => void`. Funções de regras recebem um estado e devolvem o próximo. Renderização e sons reagem a mudanças confirmadas. Se uma regra recusa uma ação, o estado original é preservado. Datas de presente usam `LocalDay`, uma string `AAAA-MM-DD` calculada no horário local do aparelho. O teste pode fornecer a data diretamente.

## Entrega 1 — primeiro link jogável

### Task 1: Título, mapa e navegação no celular

**Arquivos.** Configuração de build, `src/main.ts`, `src/ui/shell.ts`, `src/ui/styles.css`, `tests/e2e/navigation.spec.ts`.
**Interfaces.** Produz `mountShell(root: HTMLElement, navigate: (screen: Screen) => void): Shell`. `Shell.render(screen: Screen): void` mostra a tela ativa. Os botões do mapa abrem telas pelo mesmo ponto de entrada.

- [ ] Criar os scripts `npm run dev`, `npm run build`, `npm run preview`, `npm run typecheck`, `npm run test:unit` e `npm run test:e2e`, com base do Vite compatível com a subpasta de projeto.
- [ ] Criar `opens_map_from_title_on_mobile` em 390 × 844 CSS px. Asserções: tocar em Jogar revela Apartamento e Mercadinho, voltar de uma cena retorna ao mapa, `scrollWidth <= innerWidth` e o alvo de Jogar mede ao menos 44 × 44.
- [ ] Rodar `npm run test:e2e -- tests/e2e/navigation.spec.ts` e confirmar falha porque a interface ainda não existe.
- [ ] Implementar título, mapa e retorno, respeitando áreas seguras e redimensionamento. No primeiro teste, habilitar no mapa os prédios já jogáveis. Ligar as ações a nomes acessíveis para teste e leitores de tela.
- [ ] Repetir o teste e confirmar sucesso. Commit `add mobile title and map`.

### Task 2: Estado, recuperação e salvamento

**Arquivos.** `src/world/types.ts`, `initial.ts`, `store.ts`, `persistence.ts`, `restore.ts`, `tests/unit/persistence.test.ts`.
**Interfaces.** Produz `createInitialWorld(): WorldState`, `createWorldStore(initial: WorldState): WorldStore`, `loadWorld(storage: Storage): WorldState`, `saveWorld(storage: Storage, world: WorldState): boolean` e `restoreWorld(world: WorldState): WorldState`.

- [ ] Criar `loads_last_valid_world_when_latest_is_corrupt`, `retains_previous_save_on_quota_error` e `restore_keeps_custom_avatars_and_claimed_gifts`. Usar testes com armazenamento em memória e erro injetado; conferir igualdade das IDs, do visual e dos IDs de presentes, e que o estado de uma porta volta ao inicial.
- [ ] Rodar `npm run test:unit -- tests/unit/persistence.test.ts` e observar falha por módulos ausentes.
- [ ] Implementar envelope serializado com `schemaVersion: 1` e validação antes de substituir o mundo carregado. Guardar a última cópia válida separadamente. Se a gravação falhar, preservar a cópia válida e seguir jogando em memória. Salvar após cada atualização confirmada e antes de ocultar a página quando houver alterações. Usar a mesma confirmação para as opções de restaurar do título e do mapa.
- [ ] Repetir o teste e confirmar sucesso. Commit `add versioned world saves`.

### Task 3: Brincar com objetos por toque e mouse

**Arquivos.** `src/game/createGame.ts`, `gesture.ts`, `drop.ts`, `camera.ts`, `scenes/apartment.ts`, `scenes/market.ts`, `tests/unit/drop.test.ts`, `tests/e2e/drag.spec.ts`.
**Interfaces.** Produz `createGame(parent: HTMLElement, store: WorldStore): GameController`, com `show(building: BuildingId): void` e `destroy(): void`. `resolveDrop(world: WorldState, itemId: string, target: DropTarget): WorldState` recebe alvos com ID de slot/contêiner ou posição local numa superfície.

- [ ] Criar `drop_uses_topmost_valid_surface_below_pointer`, `rejects_container_cycles`, `cancelled_touch_leaves_item_in_place` e `empty_space_pans_instead_of_moving_an_item`. Em cancelamento, verificar posição original e que um segundo arraste funciona.
- [ ] Rodar `npm run test:unit -- tests/unit/drop.test.ts` e `npm run test:e2e -- tests/e2e/drag.spec.ts`. Confirmar as falhas iniciais.
- [ ] Montar os três cômodos do apartamento e o mercadinho básico, com chão, superfícies e prateleiras. Usar Pointer Events e captura de ponteiro na cena, separar toque de arraste e limpar estado temporário em `pointercancel` e mudança de cena. Aplicar sombra, escala 1,1× e quique somente no render. Fechar porta conserva o conteúdo e desabilita seu acesso até reabrir.
- [ ] Repetir os dois testes e confirmar sucesso. Commit `add touch scenes and drag interactions`.

### Task 4: Gaveta, transporte e personagens em cena

**Arquivos.** `src/characters/characters.ts`, `drawer.ts`, `src/world/interactions.ts`, `tests/unit/characters.test.ts`.
**Interfaces.** Produz `placeCharacter(world: WorldState, id: string, destination: CharacterPlacement): WorldState`, `equipItem(world: WorldState, characterId: string, itemId: string, slot: EquipmentSlot): WorldState` e `setExpression(world: WorldState, id: string, expression: Expression): WorldState`.

- [ ] Criar `moving_character_transfers_backpack_and_contents_once`, `fills_free_hand_then_replaces_right`, `old_clothes_remain_as_world_item` e `seated_pose_does_not_erase_expression`. Conferir as IDs de todos os itens e ausência do personagem no prédio anterior.
- [ ] Rodar `npm run test:unit -- tests/unit/characters.test.ts` e confirmar falha por regras ausentes.
- [ ] Implementar os seis moradores e uma gaveta de retratos, encaixes das mãos, vestíveis, poses e roda de expressões conforme o desenho. A posição da gaveta é inferior, respeitando a área de gestos do telefone. Toque e arraste em retrato permitem a mesma ação de invocação.
- [ ] Repetir o teste e confirmar sucesso. Commit `add character drawer and cross-scene carry`.

### Task 5: Cozinhar, consumir e fechar o primeiro percurso

**Arquivos.** `src/world/recipes.ts`, `src/content/recipes.ts`, `src/world/interactions.ts`, `tests/unit/recipes.test.ts`, `tests/e2e/first-playable.spec.ts`.
**Interfaces.** Produz `prepareRecipe(world: WorldState, applianceId: string): WorldState` e `consumeItem(world: WorldState, characterId: string, itemId: string): WorldState`. Utensílio guarda ingredientes pelas IDs e consome apenas as entradas da receita efetivamente executada.

- [ ] Criar `three_ingredients_win_over_two_before_cooking`, `invalid_combo_preserves_inputs` e `drinking_leaves_empty_cup`. Conferir que `bread + cheese` não é consumido até acionar, e que adicionar `egg` antes do toque produz o sanduíche completo. Testar as onze linhas da tabela do desenho no módulo de dados.
- [ ] Criar `shops_cooks_and_resumes_after_reload_on_mobile`. Pelo mapa, selecionar personagem, transportar pão e queijo em suas mãos do mercado ao apartamento, preparar no utensílio, recarregar e conferir a posição do lanche e a presença única do personagem.
- [ ] Rodar `npm run test:unit -- tests/unit/recipes.test.ts` e `npm run test:e2e -- tests/e2e/first-playable.spec.ts` e confirmar as falhas.
- [ ] Implementar receitas por conjunto de ingredientes e tipo de aparelho, com prioridade para a regra compatível mais específica. Na cena inicial, instalar a chapa ou frigideira e abastecer o mercado. Dar retorno visual de preparação, falha e consumo. Fazer sobrar copo ou casca quando aplicável.
- [ ] Repetir os dois testes. Fazer um teste de cinco minutos com toque real assim que a prévia estiver acessível. Commit `complete first playable cooking loop`.

### Task 6: Publicar a primeira versão de teste

**Arquivos.** `.github/workflows/pages.yml`, `README.md`, `ASSETS.md`.
**Interfaces.** Consome `npm run build`, cujo resultado é `dist/`. O site não depende de arquivos externos para iniciar as cenas.

- [ ] Conferir que a conta autenticada para criação é `Guilheeeeeeerme`. Conferir o slug, as opções de Pages disponíveis para a visibilidade pretendida e a autorização antes de publicar código num repositório público. Criar ou usar o repositório pessoal `drugas-life-world` com a visibilidade definida. Verificar a documentação oficial do GitHub ao configurar Pages.
- [ ] Configurar GitHub Actions para rodar instalação com lockfile, checagem de tipos, testes unitários e build antes de publicar `dist/` no Pages. Usar permissões de implantação apenas no job de publicação.
- [ ] Rodar `npm ci`, `npm run typecheck`, `npm run test:unit`, `npm run build` e `npm run test:e2e`. Conferir o carregamento do build sob `/drugas-life-world/`, incluindo imagens e sons.
- [ ] Publicar o primeiro teste assim que a implantação passar. Abrir a URL real fora da sessão do GitHub, repetir o percurso da tarefa 5 em celular ou registrar separadamente quais aparelhos ainda precisam de validação. Verificar que o título não pede instalação. Guardar como fixture de teste um save gerado por esse build após completar o percurso de cozinha.
- [ ] Registrar link e escopo do teste no README e compartilhar o link com o usuário. Commit `publish mobile playtest to GitHub Pages`.

## Entrega 2 — MVP com o bairro completo

### Task 7: Criador e salão

**Arquivos.** `src/characters/creator.ts`, `src/content/avatarCatalog.ts`, `src/game/scenes/salon.ts`, `src/world/interactions.ts`, `tests/unit/avatar.test.ts`, `tests/e2e/creator.spec.ts`.
**Interfaces.** Produz `saveAvatar(world: WorldState, input: AvatarDraft): WorldState` e `setHairDye(world: WorldState, id: string, dyeId: string | null): WorldState`. `AvatarDraft` contém o ID opcionável do personagem editado e IDs do catálogo para cada escolha visual.

- [ ] Criar `allows_four_created_avatars_and_edit_at_capacity`, `washing_dye_restores_base_hair_color` e `saved_avatar_appears_first_in_drawer`. Conferir 4 criados, 6 moradores e que editar conserva a ID e os itens carregados.
- [ ] Rodar `npm run test:unit -- tests/unit/avatar.test.ts` e `npm run test:e2e -- tests/e2e/creator.spec.ts` e confirmar as falhas.
- [ ] Implementar prévia, abas e catálogo com as quantidades do desenho. Salvar no botão Concluir. Montar e ligar as duas cadeiras, lavatório, tintas, ferramentas, 15 peças e provador. Testar manualmente corte, tintura, lavagem, máscara, brilho e troca de roupa.
- [ ] Repetir os testes. Commit `add avatar creator and style salon`.

### Task 8: Correio, coleção e ciclo diário

**Arquivos.** `src/world/gifts.ts`, `src/content/gifts.ts`, `src/game/scenes/post.ts`, `tests/unit/gifts.test.ts`, `tests/e2e/post.spec.ts`.
**Interfaces.** Produz `giftAvailable(world: WorldState, today: LocalDay): boolean`, `claimGift(world: WorldState, today: LocalDay): WorldState` e `tapGift(world: WorldState, packageId: string): WorldState`.

- [ ] Criar `only_one_package_per_local_day`, `third_tap_reveals_exactly_one_gift`, `queue_exhausts_after_seven_claims` e `reopens_same_pending_package_after_reload`. Usar datas consecutivas fixas e verificar que restaurar preserva o registro dos presentes reclamados e a caixa pendente.
- [ ] Rodar `npm run test:unit -- tests/unit/gifts.test.ts` e `npm run test:e2e -- tests/e2e/post.spec.ts` e confirmar as falhas.
- [ ] Implementar indicador do mapa, luz do correio, alavanca, esteira e caixa persistente. Uma caixa pendente bloqueia nova entrega até abrir. Toques após a abertura são ignorados. Presentes já abertos continuam disponíveis após restauração.
- [ ] Repetir os testes. Commit `add daily gift queue and post office`.

### Task 9: Decoração do apartamento e atividades restantes

**Arquivos.** `src/decor/editor.ts`, `src/content/decorCatalog.ts`, `src/game/scenes/apartment.ts`, `src/game/scenes/market.ts`, `src/world/interactions.ts`, `tests/unit/decor.test.ts`, `tests/e2e/apartment.spec.ts`.
**Interfaces.** Produz `editRoom(world: WorldState, roomId: string, edit: RoomEdit): WorldState` e `activateProp(world: WorldState, propId: string): WorldState`. `RoomEdit` descreve adição, movimento, espelhamento, remoção ou troca de parede/piso.

- [ ] Criar `removed_storage_spills_contents_into_same_room`, `mirrored_item_persists_after_reload` e `decoration_exit_restores_actor_visibility`. Cobrir geladeira com capacidade 8 e micro-ondas com término após 3.000 ms usando relógio controlado.
- [ ] Rodar `npm run test:unit -- tests/unit/decor.test.ts` e `npm run test:e2e -- tests/e2e/apartment.spec.ts` e confirmar as falhas.
- [ ] Implementar catálogo por abas, aplicação por cômodo, edição dos móveis e retorno do elenco ao encerrar. Completar os objetos interativos do apartamento e mercado da tabela do desenho. Conferir a matriz de toques em luz, eletrônicos, água, caixa, scanner e ferramentas portáteis. Reabastecer apenas os itens marcados como insumos de prateleira.
- [ ] Repetir os testes. Commit `complete apartment decoration and shop activities`.

### Task 10: Segredos e mascotes

**Arquivos.** `src/world/secrets.ts`, cenas `apartment.ts`, `market.ts`, `salon.ts`, `tests/unit/secrets.test.ts`, `tests/e2e/discovery.spec.ts`.
**Interfaces.** Produz `applyDiscovery(world: WorldState, event: DiscoveryEvent): WorldState`. Eventos vêm de ações concluídas e trazem IDs de objeto, personagem ou encaixe conforme o caso.

- [ ] Criar `safe_requires_picture_and_key`, `market_sequence_uses_blue_yellow_red`, `salon_requires_spray_and_tiara_in_main_chair` e `gamepad_and_pizza_on_same_character_spawn_one_pet`. Rodar cada ativação duas vezes e verificar que prêmios e mascotes exclusivos só aparecem uma vez por mundo não restaurado. Conferir que o botão oculto aciona balões sem abrir o compartimento da sequência.
- [ ] Rodar `npm run test:unit -- tests/unit/secrets.test.ts` e `npm run test:e2e -- tests/e2e/discovery.spec.ts` e confirmar as falhas.
- [ ] Implementar os gatilhos e recompensas do desenho. Usar os mesmos encaixes e transporte para mascotes. Ativar efeitos e sons apenas após confirmar a descoberta.
- [ ] Repetir os testes. Commit `add original discoveries and secret pets`.

### Task 11: Arte, áudio, teste em aparelhos e lançamento do MVP

**Arquivos.** `src/game/audio.ts`, `src/ui/shell.ts`, `src/ui/styles.css`, `public/art/`, `public/audio/`, `ASSETS.md`, `tests/e2e/release.spec.ts`, `README.md`.
**Interfaces.** Produz `createAudio(): GameAudio`, com `unlock(): Promise<void>`, `setMuted(muted: boolean): void` e `play(cue: SoundCue): void`. Disparar `unlock` após gesto do jogador. Modo foto alterna a visibilidade do HUD.

- [ ] Criar `mute_persists_after_reload`, `photo_mode_can_always_exit`, `all_four_buildings_open_without_missing_assets` e `loads_first_playtest_save_in_full_mvp` em `tests/e2e/release.spec.ts`. Usar a fixture da tarefa 6 e conferir que as IDs e posições do personagem e do lanche sobrevivem, e que os novos prédios podem abrir. Na prévia com o caminho de produção, conferir zero falhas de recursos essenciais e ausência de rolagem horizontal da página em retrato e paisagem.
- [ ] Rodar `npm run test:e2e -- tests/e2e/release.spec.ts` e confirmar falhas das funcionalidades pendentes.
- [ ] Finalizar arte própria, feedback de roupa, áudio e transições. Limitar animações simultâneas em cenas cheias, reduzir flashes e respeitar preferência de movimento reduzido. Listar fontes e direitos dos recursos no registro de arte.
- [ ] Rodar `npm ci`, `npm run typecheck`, `npm run test:unit`, `npm run build` e `npm run test:e2e`. Revisar o diff e publicar pelo workflow já validado.
- [ ] Testar o link final no Safari de iPhone, Chrome de Android e pelo menos um navegador de desktop. Em retrato e paisagem, abrir os quatro lugares, criar um avatar, transportar uma mochila com conteúdo, cozinhar, decorar, abrir um pacote, recarregar a página e restaurar com confirmação. Registrar aparelho, navegador e resultado de cada teste. Se faltar acesso a um aparelho, declarar o cenário ainda sem teste real e distinguir a validação por emulação.
- [ ] Entregar o link final e o que foi validado no celular. Commit `finish and verify mobile MVP release`.

## Critério de conclusão

O primeiro link está entregue quando abrir pelo navegador sem instalação, com o percurso da tarefa 5 funcionando e salvando. O MVP está entregue quando o mesmo link oferecer os quatro prédios, os sistemas do desenho e a verificação de publicação da tarefa 11. Bugs que impedem entrar, arrastar, navegar ou retomar a partida bloqueiam a respectiva entrega. O link compartilhado nesta fase abre um mundo individual em cada navegador.
