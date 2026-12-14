# Drugas Life World — desenho do MVP

## O que a pessoa joga

Uma casa de bonecas 2D em um bairro com apartamento, mercadinho e cafeteria, salão e loja de fantasias, e correio. No celular, o jogador abre um link, toca em Jogar e entra no mapa. A criança inventa as próprias histórias arrastando personagens e objetos, vestindo o elenco, preparando comida, decorando e descobrindo surpresas. Os mesmos controles funcionam com mouse no computador. A interface de jogo usa ícones, com nomes acessíveis para tecnologias assistivas.

O primeiro teste jogável liga o apartamento ao mercadinho e sai pelo mesmo link que receberá o MVP. O celular em pé é a referência para o layout, com suporte também ao celular deitado. O MVP inclui os quatro lugares, o criador, o catálogo de decoração, as receitas, os segredos e o correio. A primeira versão é individual e usa salvamento automático local por navegador. Instalação, multiplayer, contas, servidor de dados, sincronização entre aparelhos, compras reais, clima, veículos dirigíveis e prédios com elevador ficam para depois.

## Abordagens

1. **Recomendada — Canvas 2D com Phaser e telas em HTML.** O Canvas cuida das cenas, animações e arraste. O HTML cuida de título, menus, confirmação e catálogo. Uma compilação estática permite entregar o primeiro teste e o MVP pelo mesmo endereço.
2. **HTML e CSS para todas as cenas.** Teria um começo simples, mas sobreposição, câmera, superfícies e arraste de muitos objetos exigiriam mais código próprio para as cenas completas.

A recomendação é uma escolha técnica deste desenho. Artes e sons serão originais ou usados sob licença compatível. Os nomes dos lugares e as interações vêm das duas especificações fornecidas.

## Entrada, cenas e controles

- Título com exterior animado, 2–3 personagens acenando, nuvens, botão Jogar, som e restaurar. O mapa apresenta os quatro prédios, o criador, indicação de pacote e acesso à mesma confirmação de restauração. Prédios reagem ao toque ou ao mouse. A transição visual dura menos de 1 s após carregar os recursos da cena.
- Em cena, mapa, modo foto, som e gaveta de personagens. Modo foto esconde a interface e tem saída clara. A câmera do apartamento percorre três cômodos na horizontal. O arraste começado em um objeto movimenta o objeto, e um gesto começado numa área vazia pode mover a câmera. Alvos principais têm ao menos 44 × 44 CSS px.
- Objetos soltos aumentam a 1,1× com sombra e assentam com um pequeno quique na superfície abaixo. Armários, forno, geladeira e gavetas alternam abertura com toque. O conteúdo mantém a posição quando fechado. Mochilas, caixas e carrinhos carregam outros itens. Impedir que um contêiner entre em si mesmo ou em seus descendentes.
- Personagens têm duas mãos, cabeça, rosto e tronco para encaixes, mais boca para comer e beber. Soltar diretamente numa mão cheia derruba o item daquela mão. Ao soltar um portátil no personagem sem mirar uma mão, usar a primeira mão livre e, se ambas estiverem ocupadas, substituir a direita. Roupa removida volta como objeto no cabide disponível ou no chão. Comer pode deixar copo ou casca. Câmera portátil dispara flash, violão toca um acorde e secador mexe no cabelo.
- Personagem anda de um prédio a outro pela gaveta mantendo roupas, objetos nas mãos e o conteúdo dos recipientes que carrega. Cada personagem existe em uma única localização. Soltar em assento, cama ou banho muda a pose. Arrastar suspende o personagem pelo tronco. As oito expressões são sorriso, gargalhada, paixão, surpresa, susto, raiva, choro e sono. A expressão selecionada persiste ao mover o personagem. A pose de descanso pode fechar os olhos enquanto estiver ativa.

## Conteúdo do bairro

| Local | Conteúdo do MVP |
| --- | --- |
| Apartamento | Sala/cozinha, quarto e banheiro. Começa parcialmente mobiliado, com geladeira de 8 lugares, fogão de duas bocas, forno, micro-ondas de 3 s, pia, mesa, sofá, TV com 3 animações, cama, guarda-roupa, computador, luminária, janela dia/noite, vaso com descarga, chuveiro, cortina e secador. Acrescentar banheira, tapete de yoga e máquina de lavar para as interações previstas. |
| Mercadinho e cafeteria | Frutas, laticínios, padaria, bebidas, ingredientes de receitas e itens de limpeza. Prateleiras reabastecíveis, geladeira, dois carrinhos, esteira de caixa, leitor e dinheiro de brincar. Café com copos, máquina de bebidas, chapa e liquidificador. |
| Salão e fantasias | Duas cadeiras, espelho, lavatório, seis tintas que saem ao lavar, tesoura, pente, spray de brilho, máscara facial, provador com estrelas e quinze peças de loja. A cor do criador é a base após lavar a tinta aplicada na cena. |
| Correio | Alavanca, luz de disponibilidade, esteira, caixa aberta em três toques e prateleira. Sete presentes em sequência, um por dia local. O relógio fica substituível nos testes. Uma caixa reclamada e ainda fechada sobrevive a recarregamentos. Fila inicial proposta: console portátil, pelúcia, coroa, câmera com flash, patinete de brinquedo, fantasia de dinossauro e mascote. |

## Criação e decoração

- Quatro personagens criados e seis moradores prontos, com retratos dos criados primeiro. O criador tem prévia em corpo inteiro, rotação e teste de expressões. Catálogo inicial com criança, jovem/adulto e bebê, 12 peles, 10 franjas, 12 bases de cabelo e 16 cores, 10 formatos de olho e 8 íris, 8 sobrancelhas, 10 bocas, 4 narizes, 12 conjuntos iniciais e 8 calçados. Incluir sardas, blush, curativo, aparelho auditivo, seis óculos e acessórios de cabeça. Confirmar salva e libera na gaveta.
- O modo decoração do apartamento recolhe personagens visualmente durante a edição e mostra catálogo inferior. Incluir 8 paredes, 6 pisos, 6 camas/sofás, 6 mesas/cadeiras, 5 armários/prateleiras, 6 eletrônicos/luzes e 10 decorações. Incorporar os extras descritos na primeira especificação, como almofadas, pufes e brinquedos. Adicionar, mover, espelhar e remover. Ao remover um móvel ocupado, posicionar seu conteúdo no chão do mesmo cômodo.

## Receitas e segredos

As receitas completas convivem com as simples. Ingredientes posicionados fora do utensílio continuam disponíveis. No mesmo utensílio, agrupar ingredientes e acionar o preparo com toque, para permitir acrescentar o terceiro ingrediente antes de cozinhar. O liquidificador, a cafeteira e a lavadora também são acionados após inserir os itens.

| Entrada | Resultado |
| --- | --- |
| Pão + queijo | Sanduíche quente |
| Pão + queijo + carne ou ovo | Hambúrguer ou sanduíche completo |
| Massa + tomate | Macarrão |
| Massa + queijo + tomate no forno | Pizza fatiável |
| Farinha + morango | Bolo decorado |
| Farinha + ovo + morango no forno | Bolo especial de morango |
| Leite + banana ou morango no liquidificador | Vitamina |
| Ovo na frigideira | Ovo frito |
| Salsicha + pão | Cachorro-quente |
| Copo vazio na máquina de café | Café com espuma ou chocolate quente |
| Roupa + sabão na lavadora | Roupa limpa com brilho |

- **Apartamento.** O quadro revela o cofre. A chave dourada no vaso do quarto abre a primeira descoberta, com coroa, diamante, fantasia de super-herói e pet.
- **Mercado.** A planta esconde o botão de balões. Separadamente, azul → amarelo → vermelho abre o compartimento com bolo dourado e chapéu de chef.
- **Salão.** Spray e tiara de estrelas em personagem na cadeira principal liberam o vestido de gala.
- **Entre cenas.** Controle de videogame e fatia de pizza em mãos diferentes liberam um mascote com confete.
- Mascotes são achados únicos e arrastáveis que reagem a toque. Podem viajar nas mãos de um personagem. Essa é uma proposta para conciliar as duas especificações, com cuidados e rotinas de pet reservados para depois.

## Salvamento e publicação

Salvar resultados de ações concluídas, incluindo mudanças de aparência, portas, objetos, receitas, decoração, presentes e navegação. Um rascunho de arraste nunca altera o último estado válido. Restaurar exige confirmação, devolve cenários e objetos comuns ao estado inicial e conserva personagens criados e seus visuais, configuração de áudio e presentes já resgatados. Achados secretos comuns podem ser descobertos novamente após restaurar.

Publicar no GitHub Pages do repositório pessoal `drugas-life-world`. O link esperado usa o caminho `/drugas-life-world/`. O plano de execução deve verificar a visibilidade com base no plano da conta, antes de tornar o código público. A implantação precisa abrir pelo link final no celular, sem conta do GitHub e sem instalação. Validar toque real no Safari iOS e Chrome Android, e mouse em navegador de desktop.
