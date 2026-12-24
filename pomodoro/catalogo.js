// Catálogo do pomodoro: itens (grátis e desbloqueáveis), livros e regras da economia.
// Só dados: nada aqui depende do three.js.

export const MS_POR_MOEDA = 60000;   // 1 moeda por minuto de foco
export const MS_LIVRO = 40 * 60000;  // tempo de pausa para terminar um livro

// slot: cada personagem usa 1 item de cada slot por vez.
// gratis: já vem liberado. preco: de 150 a 500 moedas, conforme a raridade (comidas e livros custam a metade: de 60 a 150).
// cat: prateleira da geladeira. beber: é de beber, mesmo fora da prateleira de bebidas. efeito: vale no pomodoro seguinte a beber.
// brinde: não se compra; só chega como presente (e não conta no total de recompensas).
export const ITENS = [
  // Acessórios e chapéus
  { id: 'nenhum', slot: 'acessorio', nome: 'Nenhum', gratis: true, desc: 'Cabeça livre.' },
  { id: 'oculos', slot: 'acessorio', nome: 'Óculos', gratis: true, desc: 'Para enxergar o prazo chegando.' },
  { id: 'fones', slot: 'acessorio', nome: 'Fones', gratis: true, desc: 'O sinal universal de "agora não".' },
  { id: 'bone', slot: 'acessorio', nome: 'Boné', gratis: true, desc: 'Aba para a frente, foco para a frente.' },
  { id: 'gorro', slot: 'acessorio', nome: 'Gorro', gratis: true, desc: 'Ideias quentinhas.' },
  { id: 'chapeu', slot: 'acessorio', nome: 'Chapéu de palha', gratis: true, desc: 'Sombra portátil.' },
  { id: 'noel', slot: 'acessorio', nome: 'Gorro do Papai Noel', brinde: true, desc: 'Presente de Natal da Pomotopia: vermelho, com barra branca e pompom. Ho, ho, foco!' },
  { id: 'sombrero', slot: 'acessorio', nome: 'Sombrero de festa', brinde: true, desc: 'Boas-vindas do México: aba larga, bordado dourado e sombra para a mesa inteira.' },
  { id: 'tango', slot: 'acessorio', nome: 'Chapéu de tango', brinde: true, desc: 'Boas-vindas de Buenos Aires: feltro escuro, aba caída e uma rosa na fita. Dança sozinho.' },
  { id: 'escafandro', slot: 'acessorio', nome: 'Capacete de escafandro', brinde: true, desc: 'Boas-vindas do Fundo do mar: latão polido e janelinha redonda. Lá dentro, só silêncio.' },
  { id: 'escuros', slot: 'acessorio', nome: 'Óculos escuros', preco: 200, desc: 'Ninguém vê para onde você está olhando. Nem você.' },
  { id: 'flores', slot: 'acessorio', nome: 'Coroa de flores', preco: 220, desc: 'Primavera o ano inteiro na sua cabeça.' },
  { id: 'gatinho', slot: 'acessorio', nome: 'Orelhas de gato', preco: 260, desc: 'Tiara com orelhinhas. Miar é opcional.' },
  { id: 'mago', slot: 'acessorio', nome: 'Chapéu de mago', preco: 380, desc: 'Faz prazos desaparecerem. Às vezes.' },
  { id: 'coroa', slot: 'acessorio', nome: 'Coroa', preco: 450, desc: 'Para quem reina sobre a própria agenda.' },
  { id: 'astronauta', slot: 'acessorio', nome: 'Capacete espacial', preco: 500, desc: 'Isolamento acústico de outro mundo.' },

  // Relógios e pulseiras
  { id: 'pul_relogio', slot: 'pulso', nome: 'Relógio simples', gratis: true, desc: 'Marca as horas. E os minutos de foco.' },
  { id: 'pul_digital', slot: 'pulso', nome: 'Relógio digital', gratis: true, desc: 'Com cronômetro, luz e alarme que ninguém sabe desligar.' },
  { id: 'pul_micanga', slot: 'pulso', nome: 'Pulseira de miçangas', gratis: true, desc: 'Feita à mão, conta por conta.' },
  { id: 'pul_couro', slot: 'pulso', nome: 'Pulseira de couro', gratis: true, desc: 'Discreta e resistente.' },
  { id: 'pul_amizade', slot: 'pulso', nome: 'Pulseiras da amizade', gratis: true, desc: 'Três fios trançados por quem senta com você.' },
  { id: 'pul_smart', slot: 'pulso', nome: 'Relógio inteligente', preco: 150, desc: 'Avisa que você está há muito tempo sentado.' },
  { id: 'pul_ouro', slot: 'pulso', nome: 'Pulseira dourada', preco: 150, desc: 'Brilha quando você digita.' },
  { id: 'pul_esportivo', slot: 'pulso', nome: 'Relógio esportivo', preco: 160, desc: 'À prova d\'água, de queda e de reunião longa.' },
  { id: 'pul_perolas', slot: 'pulso', nome: 'Pulseira de pérolas', preco: 170, desc: 'Um clássico que nunca atrasa.' },
  { id: 'pul_chique', slot: 'pulso', nome: 'Relógio chique', preco: 480, desc: 'Ouro, mostrador azul e pontualidade suíça.' },

  // Tatuagens (no antebraço; mangas compridas escondem)
  { id: 'tat_estrela', slot: 'tatuagem', nome: 'Estrela', preco: 150, desc: 'Uma estrela no braço para lembrar que você brilha.' },
  { id: 'tat_raio', slot: 'tatuagem', nome: 'Raio', preco: 160, desc: 'Energia pura, mesmo antes do café.' },
  { id: 'tat_coracao', slot: 'tatuagem', nome: 'Coração', preco: 180, desc: 'Clássica. Só falta a faixa escrito "mãe".' },
  { id: 'tat_tomate', slot: 'tatuagem', nome: 'Tomatinho', preco: 200, desc: 'Para quem leva o pomodoro para a vida.' },
  { id: 'tat_ancora', slot: 'tatuagem', nome: 'Âncora', preco: 220, desc: 'Firmeza nos mares revoltos do prazo.' },
  { id: 'tat_lua', slot: 'tatuagem', nome: 'Lua e estrelas', preco: 240, desc: 'Para quem rende mais de madrugada.' },
  { id: 'tat_tribal', slot: 'tatuagem', nome: 'Bracelete tribal', preco: 280, desc: 'Dá a volta no braço. Nos dois.' },
  { id: 'tat_rosa', slot: 'tatuagem', nome: 'Rosa', preco: 300, desc: 'Delicada, com um espinho só.' },

  // Camisetas
  { id: 'top_lisa', slot: 'top', nome: 'Camiseta lisa', gratis: true, desc: 'Combina com tudo.' },
  { id: 'top_listrada', slot: 'top', nome: 'Camiseta listrada', gratis: true, desc: 'Listras de marinheiro de escritório.' },
  { id: 'top_bolinhas', slot: 'top', nome: 'Camiseta de bolinhas', gratis: true, desc: 'Poá, para os íntimos.' },
  { id: 'top_coracao', slot: 'top', nome: 'Camiseta de coração', gratis: true, desc: 'Amor pelo que se faz, estampado.' },
  { id: 'top_regata', slot: 'top', nome: 'Regata', gratis: true, desc: 'Para os dias quentes e os braços livres.' },
  { id: 'top_polo', slot: 'top', nome: 'Polo', gratis: true, desc: 'Casual de sexta-feira, todos os dias.' },
  { id: 'top_longa', slot: 'top', nome: 'Manga longa', gratis: true, desc: 'Contra o ar-condicionado da firma.' },
  { id: 'top_raglan', slot: 'top', nome: 'Raglan', gratis: true, desc: 'Mangas de outra cor, estilo beisebol.' },
  { id: 'top_xadrez', slot: 'top', nome: 'Camisa xadrez', gratis: true, desc: 'Festa junina ou startup: você decide.' },
  { id: 'top_moletom', slot: 'top', nome: 'Moletom com capuz', gratis: true, desc: 'O uniforme oficial do foco.' },
  { id: 'top_estrela', slot: 'top', nome: 'Camiseta da estrela', preco: 150, desc: 'Para quem é destaque do mês.' },
  { id: 'top_arcoiris', slot: 'top', nome: 'Camiseta arco-íris', preco: 180, desc: 'Depois do prazo, vem o arco-íris.' },
  { id: 'top_tomate', slot: 'top', nome: 'Camiseta do tomate', preco: 200, desc: 'A mascote oficial da mesa.' },
  { id: 'top_sueter', slot: 'top', nome: 'Suéter de tricô', preco: 200, desc: 'Feito por uma avó muito dedicada.' },
  { id: 'top_tiedye', slot: 'top', nome: 'Tie-dye', preco: 220, desc: 'Paz, amor e produtividade.' },
  { id: 'top_havaiana', slot: 'top', nome: 'Camisa florida', preco: 240, desc: 'Férias em forma de camisa.' },
  { id: 'top_time', slot: 'top', nome: 'Camisa de time', preco: 250, desc: 'Camisa 10 do Foco Futebol Clube.' },
  { id: 'top_galo', slot: 'top', nome: 'Galo Doido', preco: 250, desc: 'Preta e branca, com o galo de olho arregalado no peito.' },
  { id: 'top_caveira', slot: 'top', nome: 'Camiseta de caveira', preco: 260, desc: 'Da turnê "Prazo Final".' },
  { id: 'top_paleto', slot: 'top', nome: 'Paletó com gravata', preco: 320, desc: 'Reunião importante da cintura para cima.' },
  { id: 'top_couro', slot: 'top', nome: 'Jaqueta de couro', preco: 350, desc: 'Rebelde, mas entrega no prazo.' },

  // Calças, bermudas e saias
  { id: 'bx_calca', slot: 'baixo', nome: 'Calça reta', gratis: true, desc: 'A de sempre.' },
  { id: 'bx_jeans', slot: 'baixo', nome: 'Jeans com barra', gratis: true, desc: 'Barra dobrada, como manda a moda.' },
  { id: 'bx_moletom', slot: 'baixo', nome: 'Calça de moletom', gratis: true, desc: 'Conforto com listra lateral.' },
  { id: 'bx_listras', slot: 'baixo', nome: 'Calça listrada', gratis: true, desc: 'Alonga a silhueta e o expediente.' },
  { id: 'bx_bermuda', slot: 'baixo', nome: 'Bermuda', gratis: true, desc: 'Até o joelho, sem cerimônia.' },
  { id: 'bx_cargo', slot: 'baixo', nome: 'Bermuda cargo', gratis: true, desc: 'Bolsos para todos os lanches.' },
  { id: 'bx_short', slot: 'baixo', nome: 'Short', gratis: true, desc: 'Curto e direto ao ponto.' },
  { id: 'bx_saia', slot: 'baixo', nome: 'Saia rodada', gratis: true, desc: 'Gira bonito na cadeira de rodinhas.' },
  { id: 'bx_plissada', slot: 'baixo', nome: 'Saia plissada', gratis: true, desc: 'Preguinhas impecáveis.' },
  { id: 'bx_saialonga', slot: 'baixo', nome: 'Saia longa', gratis: true, desc: 'Vai até o tornozelo.' },
  { id: 'bx_florido', slot: 'baixo', nome: 'Short florido', preco: 150, desc: 'Pronto para a praia a qualquer momento.' },
  { id: 'bx_xadrez', slot: 'baixo', nome: 'Saia xadrez', preco: 180, desc: 'Um clássico de colégio.' },
  { id: 'bx_rasgado', slot: 'baixo', nome: 'Jeans rasgado', preco: 220, desc: 'Ventilação estratégica nos joelhos.' },
  { id: 'bx_boca', slot: 'baixo', nome: 'Boca de sino', preco: 240, desc: 'Direto dos anos 70.' },
  { id: 'bx_tutu', slot: 'baixo', nome: 'Saia de tule', preco: 300, desc: 'Para produzir na ponta dos pés.' },

  // Trajes completos (substituem a camiseta e a parte de baixo)
  { id: 'tr_vestido', slot: 'traje', nome: 'Vestido', gratis: true, desc: 'Simples, de manga curta.' },
  { id: 'tr_bolinhas', slot: 'traje', nome: 'Vestido de bolinhas', gratis: true, desc: 'Retrô e animado.' },
  { id: 'tr_longo', slot: 'traje', nome: 'Vestido longo', gratis: true, desc: 'De alcinha, até o pé.' },
  { id: 'tr_jardineira', slot: 'traje', nome: 'Macacão jardineira', gratis: true, desc: 'Camiseta por baixo, jeans por cima.' },
  { id: 'tr_salopete', slot: 'traje', nome: 'Jardineira de saia', gratis: true, desc: 'A versão de saia da jardineira.' },
  { id: 'tr_oficina', slot: 'traje', nome: 'Macacão de oficina', gratis: true, desc: 'Para pôr a mão na massa.' },
  { id: 'tr_agasalho', slot: 'traje', nome: 'Agasalho esportivo', gratis: true, desc: 'Vai correr? Não. Mas parece.' },
  { id: 'tr_pijama', slot: 'traje', nome: 'Pijama listrado', gratis: true, desc: 'Home office raiz.' },
  { id: 'tr_quimono', slot: 'traje', nome: 'Quimono', gratis: true, desc: 'Disciplina e faixa na cintura.' },
  { id: 'tr_marinheiro', slot: 'traje', nome: 'Roupa de marinheiro', gratis: true, desc: 'Gola larga e rumo certo.' },
  { id: 'tr_dino', slot: 'traje', nome: 'Pijama de dinossauro', preco: 350, desc: 'Com rabo, espinhos e muito conforto.' },
  { id: 'tr_terno', slot: 'traje', nome: 'Terno completo', preco: 380, desc: 'Para fechar negócio no intervalo.' },
  { id: 'tr_obras', slot: 'traje', nome: 'Macacão de obras', preco: 400, desc: 'Faixas refletivas para quem está sempre em construção.' },
  { id: 'tr_cientista', slot: 'traje', nome: 'Jaleco de cientista', preco: 420, desc: 'Canetas no bolso e hipóteses na cabeça.' },
  { id: 'tr_gala', slot: 'traje', nome: 'Vestido de gala', preco: 420, desc: 'Brilha mais que a tela do notebook.' },
  { id: 'tr_smoking', slot: 'traje', nome: 'Smoking', preco: 450, desc: 'Gravata-borboleta para a entrega mais elegante do ano.' },
  { id: 'tr_heroi', slot: 'traje', nome: 'Super-herói', preco: 450, desc: 'Capa ao vento contra a procrastinação.' },
  { id: 'tr_astronauta', slot: 'traje', nome: 'Traje lunar', preco: 500, desc: 'Feito para a Lua. Combina com o capacete espacial.' },

  // Pets
  { id: 'galinha', slot: 'pet', nome: 'Galinha', preco: 150, desc: 'Cisca migalhas debaixo da mesa e acorda cedo para o primeiro pomodoro.' },
  { id: 'rato', slot: 'pet', nome: 'Ratinho', preco: 200, desc: 'Pequeno, curioso e apaixonado por migalhas.' },
  { id: 'periquito', slot: 'pet', nome: 'Periquito', preco: 250, desc: 'Fica no seu ombro e opina sobre tudo.' },
  { id: 'gato', slot: 'pet', nome: 'Gato laranjinha', preco: 300, desc: 'Um neurônio só, usado com sabedoria.' },
  { id: 'cachorro', slot: 'pet', nome: 'Cachorro caramelo', preco: 300, desc: 'Patrimônio nacional. Abana o rabo a cada pomodoro.' },
  { id: 'coelho', slot: 'pet', nome: 'Coelho', preco: 300, desc: 'Pula de alegria no intervalo.' },
  { id: 'frajola', slot: 'pet', nome: 'Gato frajola', preco: 350, desc: 'Preto e branco, sempre de smoking.' },
  { id: 'pug', slot: 'pet', nome: 'Pug', preco: 350, desc: 'Ronca nas reuniões por você.' },
  { id: 'salsicha', slot: 'pet', nome: 'Salsicha', preco: 350, desc: 'Comprido de corpo, curto de perna, grande de coração.' },
  { id: 'dalmata', slot: 'pet', nome: 'Dálmata', preco: 400, desc: 'Cada pinta é um pomodoro concluído.' },
  { id: 'husky', slot: 'pet', nome: 'Husky', preco: 450, desc: 'Olhos azuis e drama em tempo integral.' },
  { id: 'jorge', slot: 'pet', nome: 'Jorge', preco: 500, desc: 'Tigrado de olhos verdes e focinho branco. Atende por Jorge, quando quer.' },
  { id: 'bolinha', slot: 'brinquedo', nome: 'Bolinha', gratis: true, desc: 'O clássico. Seu pet corre atrás sem cansar.' },
  { id: 'novelo', slot: 'brinquedo', nome: 'Novelo de lã', preco: 150, desc: 'Horas de diversão e nós impossíveis.' },
  { id: 'osso', slot: 'brinquedo', nome: 'Osso de borracha', preco: 150, desc: 'Faz barulho. Muito barulho.' },
  { id: 'racao', slot: 'petisco', nome: 'Tigela de ração', gratis: true, desc: 'Crocante e servida na hora.' },
  { id: 'biscoito', slot: 'petisco', nome: 'Biscoito de pet', preco: 150, desc: 'Recompensa por bom comportamento.' },
  { id: 'peixinho', slot: 'petisco', nome: 'Peixinho', preco: 180, desc: 'Um agrado fresco para o seu pet.' },

  // Diversão (antes de começar e no intervalo, no cantinho de descanso; emPe: usa em pé)
  { id: 'celular', slot: 'diversao', nome: 'Celular', gratis: true, desc: 'Só uma olhadinha no feed.' },
  { id: 'ioio', slot: 'diversao', nome: 'Ioiô', preco: 150, desc: 'Sobe, desce e hipnotiza.' },
  { id: 'bolhas', slot: 'diversao', nome: 'Bolhas de sabão', preco: 180, desc: 'Sopre e veja as preocupações flutuarem.' },
  { id: 'cubo', slot: 'diversao', nome: 'Cubo mágico', preco: 200, desc: 'Girar, girar e quase resolver.' },
  { id: 'trico', slot: 'diversao', nome: 'Tricô', preco: 200, desc: 'Um cachecol a cada dez intervalos.' },
  { id: 'bilboque', slot: 'diversao', nome: 'Bilboquê', preco: 200, desc: 'Acertar a bolinha no copinho: mais difícil que parece.' },
  { id: 'futebol', slot: 'diversao', nome: 'Bola de futebol', preco: 220, emPe: true, desc: 'Embaixadinhas em pé, sem deixar cair.' },
  { id: 'tarot', slot: 'diversao', nome: 'Tarot', preco: 240, naMesa: true, desc: 'Embaralhe e abra três cartas na mesa de trabalho. Quem estiver na pausa pode pedir uma consulta.' },
  { id: 'analogica', slot: 'diversao', nome: 'Câmera analógica', preco: 250, emPe: true, passeia: true, desc: 'Compacta de meio quadro, das antigas. Você sai fotografando tudo no cenário, e quem estiver na pausa pode pedir um retrato.' },
  { id: 'malabares', slot: 'diversao', nome: 'Malabares', preco: 250, desc: 'Três bolinhas no ar, como as suas tarefas.' },
  { id: 'halteres', slot: 'diversao', nome: 'Halteres', preco: 260, emPe: true, desc: 'Puxar ferro no intervalo: rosca alternada, em pé.' },
  { id: 'ukulele', slot: 'diversao', nome: 'Ukulele', preco: 350, musica: true, desc: 'Quatro cordas e uma pausa bem melhor. Chegue perto com o zoom para ouvir.' },
  { id: 'videogame', slot: 'diversao', nome: 'Videogame portátil', preco: 400, desc: 'Só mais uma fase antes de voltar.' },
  { id: 'camera', slot: 'diversao', nome: 'Câmera fotográfica', preco: 400, desc: 'Registre a mesa. Com flash.' },
  // Instrumentos: tocados em pé, com notas no ar. Chegando perto com o zoom dá para ouvir a música.
  { id: 'flauta', slot: 'diversao', nome: 'Flauta transversal', preco: 450, emPe: true, musica: true, desc: 'A melodia mais leve da banda. Toque em pé e chegue perto com o zoom para ouvir.' },
  { id: 'trompete', slot: 'diversao', nome: 'Trompete', preco: 480, emPe: true, musica: true, desc: 'Metais brilhando no intervalo. Toque em pé e chegue perto com o zoom para ouvir.' },
  { id: 'sax', slot: 'diversao', nome: 'Saxofone', preco: 500, emPe: true, musica: true, desc: 'O solo que faltava na pausa. Toque em pé e chegue perto com o zoom para ouvir.' },
  { id: 'bateria', slot: 'diversao', nome: 'Bateria', preco: 500, emPe: true, musica: true, desc: 'Bumbo, caixa e pratos. Quem tocar junto entra no mesmo compasso.' },

  // Mesa
  { id: 'suculenta', slot: 'planta', nome: 'Suculenta', gratis: true, desc: 'Sobrevive a tudo, até a você.' },
  { id: 'cacto', slot: 'planta', nome: 'Cacto', preco: 150, desc: 'Espinhoso por fora, companheiro por dentro.' },
  { id: 'samambaia', slot: 'planta', nome: 'Samambaia', preco: 180, desc: 'Direto da varanda da vovó.' },
  { id: 'girassol', slot: 'planta', nome: 'Girassol', preco: 200, desc: 'Sempre virado para o lado bom.' },
  { id: 'bambu', slot: 'planta', nome: 'Bambu da sorte', preco: 220, desc: 'Sorte nunca é demais em dia de entrega.' },
  { id: 'costela', slot: 'planta', nome: 'Costela-de-adão', preco: 250, desc: 'Folhas furadinhas, muito fotografadas.' },
  { id: 'orquidea', slot: 'planta', nome: 'Orquídea', preco: 300, desc: 'Exigente, elegante e florida.' },
  { id: 'bonsai', slot: 'planta', nome: 'Bonsai', preco: 350, desc: 'Paciência em forma de árvore.' },
  { id: 'carnivora', slot: 'planta', nome: 'Planta carnívora', preco: 400, desc: 'Cuida das moscas e das distrações.' },
  { id: 'notebook', slot: 'computador', nome: 'Notebook', gratis: true, desc: 'O de sempre.' },
  { id: 'papel', slot: 'computador', nome: 'Papel e caneta', gratis: true, desc: 'Uma pilha de folhas, um marca-texto e nenhuma notificação. Seu personagem lê e grifa em vez de digitar.' },
  { id: 'retro', slot: 'computador', nome: 'Computador retrô', preco: 400, desc: 'Tela de tubo e teclado que faz clique.' },
  { id: 'maquina', slot: 'computador', nome: 'Máquina de escrever', preco: 420, desc: 'Sem abas, sem notificações.' },
  { id: 'gamer', slot: 'computador', nome: 'Notebook gamer', preco: 450, desc: 'Luzes coloridas deixam tudo mais rápido.' },
  { id: 'desktop', slot: 'computador', nome: 'Computador de mesa', preco: 470, desc: 'Monitor grande, teclado e mouse de verdade.' },
  { id: 'holo', slot: 'computador', nome: 'Computador holográfico', preco: 500, desc: 'Telas flutuantes direto do futuro.' },

  // Geladeira
  { id: 'ovo', slot: 'snack', cat: 'proteico', nome: 'Ovo cozido', gratis: true, desc: 'Simples e honesto.' },
  { id: 'iogurte', slot: 'snack', cat: 'proteico', nome: 'Iogurte', preco: 75, desc: 'Cremoso, com colherzinha.' },
  { id: 'barrinha', slot: 'snack', cat: 'proteico', nome: 'Barrinha de proteína', preco: 90, desc: 'Gosto de dever cumprido.' },
  { id: 'sanduiche', slot: 'snack', cat: 'proteico', nome: 'Sanduíche natural', preco: 110, desc: 'Frango, cenoura e boas intenções.' },
  { id: 'pipoca', slot: 'snack', cat: 'gorduroso', nome: 'Pipoca', gratis: true, desc: 'Amanteigada na medida.' },
  { id: 'batata', slot: 'snack', cat: 'gorduroso', nome: 'Batata frita', preco: 75, desc: 'Impossível comer uma só.' },
  { id: 'coxinha', slot: 'snack', cat: 'gorduroso', nome: 'Coxinha', preco: 90, desc: 'A base da pirâmide alimentar.' },
  { id: 'donut', slot: 'snack', cat: 'gorduroso', nome: 'Rosquinha', preco: 100, desc: 'Com cobertura e granulado.' },
  { id: 'sorvete', slot: 'snack', cat: 'gorduroso', nome: 'Sorvete', preco: 100, desc: 'Casquinha de duas bolas, com calda e cereja. Coma antes que derreta.' },
  { id: 'pizza', slot: 'snack', cat: 'gorduroso', nome: 'Fatia de pizza', preco: 125, desc: 'Fria também vale.' },
  { id: 'lamen', slot: 'snack', cat: 'japonesa', nome: 'Lámen Kin-Tanuki', brinde: true, desc: 'Presente da Kin-Tanuki Lámen: o único lámen instantâneo que fica pronto em 25 minutos. Exatamente um pomodoro.' },
  { id: 'tacao', slot: 'snack', cat: 'mexicana', nome: 'Taco Gigante Don Pimentón', brinde: true, desc: 'Presente da Tacos Don Pimentón: tão grande que rende um pomodoro inteiro. A pimenta é por conta da casa.' },
  { id: 'alfajor', slot: 'snack', cat: 'doces', nome: 'Alfajor Doña Pausa', brinde: true, desc: 'Presente da Alfajores Doña Pausa: três camadas, uma de foco, uma de doce de leite e outra de descanso.' },
  { id: 'polvole', slot: 'snack', cat: 'gorduroso', nome: 'Picolé Polvo Norte', brinde: true, desc: 'Presente da Sorvetes Polvo Norte: oito tentáculos, oito sabores. Não derrete nem debaixo d’água.' },
  { id: 'agua', slot: 'snack', cat: 'bebida', nome: 'Água', gratis: true, desc: 'Hidrate-se.' },
  { id: 'suco', slot: 'snack', cat: 'bebida', nome: 'Suco de laranja', preco: 75, desc: 'Vitamina C e nenhum efeito colateral.' },
  { id: 'cafe', slot: 'snack', cat: 'bebida', efeito: 'acelerado', nome: 'Café', preco: 100, desc: 'Beba antes de começar: você fica acelerado no próximo pomodoro.' },
  { id: 'cha', slot: 'snack', cat: 'bebida', efeito: 'zen', nome: 'Chá tranquilizante', preco: 125, desc: 'Calma até demais: olhos vermelhos no próximo pomodoro.' },
  { id: 'energetico', slot: 'snack', cat: 'bebida', efeito: 'acelerado', nome: 'Energético', preco: 150, desc: 'Asas não incluídas. Acelera o próximo pomodoro.' },
  // Prateleiras novas
  { id: 'banana', slot: 'snack', cat: 'frutas', nome: 'Banana', gratis: true, desc: 'Já vem com embalagem.' },
  { id: 'melancia', slot: 'snack', cat: 'frutas', nome: 'Fatia de melancia', preco: 70, desc: 'Metade água, metade caroço para cuspir longe.' },
  { id: 'uvas', slot: 'snack', cat: 'frutas', nome: 'Cacho de uvas', preco: 80, desc: 'Uma a uma, como as tarefas.' },
  { id: 'brigadeiro', slot: 'snack', cat: 'doces', nome: 'Brigadeiro', preco: 60, desc: 'De festa de aniversário, sem precisar cantar parabéns.' },
  { id: 'pudim', slot: 'snack', cat: 'doces', nome: 'Pudim de leite', preco: 90, desc: 'Sem furinhos. Ou com. A discussão continua.' },
  { id: 'bolo', slot: 'snack', cat: 'doces', nome: 'Bolo de cenoura', preco: 100, desc: 'Com cobertura de chocolate dura por cima, como manda a lei.' },
  { id: 'paoqueijo', slot: 'snack', cat: 'padaria', nome: 'Pão de queijo', preco: 70, desc: 'Três saídos do forno. Nunca são só três.' },
  { id: 'croissant', slot: 'snack', cat: 'padaria', nome: 'Croissant', preco: 90, desc: 'Folhado, amanteigado e cheio de migalhas no teclado.' },
  { id: 'acai', slot: 'snack', cat: 'brasil', nome: 'Açaí na tigela', preco: 110, desc: 'Com banana e granola. Sorria de boca fechada depois.' },
  { id: 'pastel', slot: 'snack', cat: 'brasil', nome: 'Pastel de feira', preco: 80, desc: 'Metade recheio, metade vento.' },
  { id: 'sushi', slot: 'snack', cat: 'japonesa', nome: 'Sushi', preco: 120, desc: 'Dois niguiris e um hossomaki, com hashi.' },
  { id: 'onigiri', slot: 'snack', cat: 'japonesa', nome: 'Onigiri', preco: 80, desc: 'Bolinho de arroz com alga: o sanduíche do Japão.' },
  { id: 'taco', slot: 'snack', cat: 'mexicana', nome: 'Taco', preco: 100, desc: 'Crocante até a primeira mordida. Depois, cada um por si.' },
  { id: 'nachos', slot: 'snack', cat: 'mexicana', nome: 'Nachos', preco: 90, desc: 'Com queijo derretido e guacamole para dividir. Ou não.' },
  { id: 'espaguete', slot: 'snack', cat: 'massas', nome: 'Espaguete', preco: 110, desc: 'Ao sugo, com almôndega e manjericão.' },
  { id: 'lasanha', slot: 'snack', cat: 'massas', nome: 'Lasanha', preco: 120, desc: 'Camadas de massa, molho e sono depois do almoço.' },
  { id: 'sopa', slot: 'snack', cat: 'sopas', nome: 'Sopa de legumes', preco: 80, desc: 'Abraço em forma de comida.' },
  { id: 'caldo', slot: 'snack', cat: 'sopas', nome: 'Caldo verde', preco: 90, desc: 'Couve, batata e uma rodela de linguiça no meio.' },
  { id: 'cappuccino', slot: 'snack', cat: 'cafeteria', beber: true, efeito: 'acelerado', nome: 'Cappuccino', preco: 100, desc: 'Espuma, canela e coraçãozinho. Acelera o próximo pomodoro.' },
  { id: 'chocolate', slot: 'snack', cat: 'cafeteria', beber: true, nome: 'Chocolate quente', preco: 90, desc: 'Com marshmallows boiando.' },
  { id: 'coco', slot: 'snack', cat: 'vitaminas', beber: true, nome: 'Água de coco', preco: 70, desc: 'Direto do coco, com canudinho.' },
  { id: 'vitamina', slot: 'snack', cat: 'vitaminas', beber: true, nome: 'Vitamina de morango', preco: 90, desc: 'Batida na hora, com um morango na borda.' }
];

// Prateleiras da máquina: uma etiqueta e os tipos de comida que enchem a fileira.
export const PRATELEIRAS_SNACK = [['Proteicos', ['proteico']], ['Gordurosos', ['gorduroso']], ['Frutas e doces', ['frutas', 'doces']],
  ['Padaria e do Brasil', ['padaria', 'brasil']], ['Massas e sopas', ['massas', 'sopas']], ['Japonesa e mexicana', ['japonesa', 'mexicana']],
  ['Bebidas', ['bebida']], ['Cafeteria e vitaminas', ['cafeteria', 'vitaminas']]];
// É de beber (copo, xícara, canudo) ou de comer?
export const ehBebida = it => !!it && (it.cat === 'bebida' || it.beber === true);
export const EFEITOS = { acelerado: 'Acelerado pela cafeína', zen: 'Tranquilo demais' };

// Leitor: só os títulos existem. Cada um leva MS_LIVRO de pausa para terminar. cat: prateleira da estante (sem cat: autoajuda).
export const LIVROS = [
  { id: 'inimigos', gratis: true, cor: '#c8553d', titulo: 'Como Fazer Inimigos e Desinfluenciar Pessoas', autor: 'Dr. Agripino Ranzinza', desc: 'Doze técnicas para esvaziar qualquer roda de conversa.' },
  { id: 'atrasadas', gratis: true, cor: '#2a7f8f', titulo: 'Os 7 Hábitos das Pessoas Altamente Atrasadas', autor: 'Profa. Tardia Lemos', desc: 'O oitavo hábito chega semana que vem.' },
  { id: 'depois', gratis: true, cor: '#d99a2b', titulo: 'O Poder do Depois', autor: 'Mestre Adiado', desc: 'Leia hoje. Ou amanhã. Amanhã está ótimo.' },
  { id: 'aviao', preco: 75, cor: '#3b4a6b', titulo: 'A Sutil Arte de Ligar o Modo Avião', autor: 'Offline da Silva', desc: 'Capítulo 1: desligue. Capítulo 2: continue desligado.' },
  { id: 'sofa', preco: 75, cor: '#d9668a', titulo: 'Mindset de Sofá', autor: 'Dra. Almofada Reis', desc: 'Pense grande, levante pouco.' },
  { id: 'manha', preco: 80, cor: '#e07a3f', titulo: 'O Milagre da Manhã Seguinte', autor: 'Hal Soneca', desc: 'Acorde às 5h. De amanhã.' },
  { id: 'prazo', preco: 85, cor: '#5b6b3a', titulo: 'Quem Mexeu no Meu Prazo?', autor: 'Equipe do Financeiro', desc: 'Uma fábula corporativa com queijo e cronograma.' },
  { id: 'anemicos', preco: 90, cor: '#8a5fbf', titulo: 'Hábitos Anêmicos: Pequenas Mudanças, Nenhum Resultado', autor: 'J. Fraquinho', desc: '1% pior a cada dia.' },
  { id: 'menos', preco: 95, cor: '#4d8fd1', titulo: 'Essencialismo Extremo: A Arte de Fazer Menos Ainda', autor: 'G. Mínimo', desc: 'O livro tem só uma página. De propósito.' },
  { id: 'quatro', preco: 100, cor: '#58a05c', titulo: 'Trabalhe 4 Horas por Semana (e Finja as Outras 36)', autor: 'Tim Fingido', desc: 'Inclui atalhos de teclado para parecer ocupado.' },
  { id: 'foco', preco: 110, cor: '#7a1f2b', titulo: 'Foco Total: O Livro que Você Não Vai Terminar', autor: 'Ana Distraída', desc: 'O marcador de página vem preso na página 12.' },
  { id: 'reuniao', preco: 120, cor: '#1f2a44', titulo: 'Essa Reunião Podia Ser um E-mail: Edição de Luxo', autor: 'Todos em Cópia', desc: 'Capa dura, 400 páginas e nenhuma pauta.' },
  { id: 'despertador', preco: 125, cor: '#2b2b2b', titulo: 'A Arte da Guerra Contra o Despertador', autor: 'Sun Tzzz', desc: 'Táticas milenares para mais cinco minutinhos.' },
  // Prateleiras novas
  { id: 'pairico', cat: 'financas', preco: 100, cor: '#1f6f54', titulo: 'Pai Rico, Pai Parcelado', autor: 'Roberto Carnê', desc: 'Em 12 vezes sem juros. O livro, não a riqueza.' },
  { id: 'filadopao', cat: 'financas', preco: 80, cor: '#b8860b', titulo: 'O Homem Mais Rico da Fila do Pão', autor: 'Jorge Trocado', desc: 'Segredos milenares de quem sempre tem moedinha.' },
  { id: 'monge', cat: 'zen', preco: 100, cor: '#c9772b', titulo: 'O Monge e o Executivo que Só Queria Férias', autor: 'Frei Folga', desc: 'Uma jornada espiritual até o banco de horas.' },
  { id: 'astral', cat: 'zen', preco: 500, cor: '#3fb8b0', titulo: 'Projeção Astral para Quem Não Pode Sair da Mesa', autor: 'Mestre Desdobrado', desc: 'O corpo fica no pomodoro, o espírito vai dar uma volta. Libera o humor mais raro da casa: uma cópia sua flutuando sobre a cabeça enquanto você trabalha.' },
  { id: 'agora', cat: 'zen', preco: 75, cor: '#6aa6a0', titulo: 'O Poder do Agora Não', autor: 'Eckhart Depois', desc: 'Respire fundo e remarque.' },
  { id: 'segunda', cat: 'terror', preco: 110, cor: '#3d4a2f', titulo: 'A Noite da Segunda-feira Viva', autor: 'Jorge A. Ressaca', desc: 'Eles acordam cedo. Eles querem café.' },
  { id: 'iluminado', cat: 'terror', preco: 85, cor: '#5a1e1e', titulo: 'O Iluminado pela Tela às 3 da Manhã', autor: 'Estêvão Reis', desc: 'Só mais um episódio. Só mais um.' },
  { id: 'sextou', cat: 'negocios', preco: 110, cor: '#d14a8b', titulo: 'Sextou: A Semana de 1 Dia', autor: 'Tim Feriado', desc: 'Como emendar tudo, inclusive a quarta.' },
  { id: 'startup', cat: 'negocios', preco: 90, cor: '#2f7fbf', titulo: 'A Startup Enxutíssima: Sem Produto, Sem Cliente, Sem Problema', autor: 'E. Rascunho', desc: 'O pitch cabe num guardanapo. A empresa também.' },
  { id: 'devagar', cat: 'ciencia', preco: 100, cor: '#445a8c', titulo: 'Rápido e Devagar, Mas Principalmente Devagar', autor: 'Daniel Carregando', desc: 'Duas formas de pensar. Uma ainda está abrindo.' },
  { id: 'sapiens', cat: 'ciencia', preco: 90, cor: '#8c6a3f', titulo: 'Sapiens: Uma Breve História da Reunião', autor: 'Yuval Pauta', desc: 'Do fogo à chamada de vídeo com o microfone fechado.' },
  { id: 'orgulho', cat: 'romance', preco: 80, cor: '#b56576', titulo: 'Orgulho e Procrastinação', autor: 'Joana Austera', desc: 'É uma verdade universalmente reconhecida que um prazo distante pede uma soneca.' },
  { id: 'wifi', cat: 'romance', preco: 75, cor: '#e08e79', titulo: 'Como Eu Era Antes do Wi-Fi', autor: 'Jô Sinal', desc: 'Uma história de amor com três barrinhas.' },
  { id: 'galaxias', cat: 'ficcao', preco: 95, cor: '#2c2f6b', titulo: 'O Guia do Procrastinador das Galáxias', autor: 'Douglas Adiamos', desc: 'Não entre em pânico: a resposta é 42 abas abertas.' },
  { id: 'excel', cat: 'ficcao', preco: 85, cor: '#1e6b3a', titulo: '2001: Uma Odisseia na Planilha', autor: 'Artur C. Célula', desc: 'Desculpe, Dave. Não posso desfazer essa fórmula.' },
  { id: 'lanche', cat: 'suspense', preco: 90, cor: '#3a3a4a', titulo: 'Quem Comeu Meu Lanche da Geladeira?', autor: 'Ágata Cristal', desc: 'Doze suspeitos, um pote com nome e nenhum álibi.' },
  { id: 'miojo', cat: 'culinaria', preco: 70, cor: '#e0a526', titulo: 'Miojo Gourmet: 101 Receitas de 3 Minutos', autor: 'Chef Instantâneo', desc: 'A receita 57 é igual à 12, com orégano.' },
  { id: 'abas', cat: 'viagem', preco: 85, cor: '#3f9bb5', titulo: 'A Volta ao Mundo em 80 Abas', autor: 'Júlio Navegador', desc: 'Sem sair da cadeira, nem fechar nenhuma.' },
  { id: 'principe', cat: 'infantil', preco: 60, cor: '#f2c14e', titulo: 'O Pequeno Príncipe do Home Office', autor: 'Antônio de São Pijama', desc: 'O essencial é invisível na câmera desligada.' }
];

// Prateleiras da estante, na ordem em que aparecem.
export const CATEGORIAS_LIVRO = [['autoajuda', 'Autoajuda ao contrário'], ['financas', 'Finanças'], ['negocios', 'Negócios'], ['zen', 'Espiritualidade'], ['ciencia', 'Ciência'],
  ['terror', 'Terror'], ['suspense', 'Suspense'], ['romance', 'Romance'], ['ficcao', 'Ficção científica'], ['culinaria', 'Culinária'], ['viagem', 'Viagem'], ['infantil', 'Infantil']];
export const catLivro = l => l.cat || 'autoajuda';

export const ITEM = Object.fromEntries(ITENS.map(i => [i.id, i]));
export const LIVRO = Object.fromEntries(LIVROS.map(l => [l.id, l]));
export const doSlot = slot => ITENS.filter(i => i.slot === slot);
export const TOTAL_RECOMPENSAS = ITENS.filter(i => !i.gratis && !i.brinde).length + LIVROS.filter(l => !l.gratis).length;

// Preço de um item ou livro (0 se for grátis ou não existir).
export function precoDe(id) {
  const it = ITEM[id] || LIVRO[id];
  return it && !it.gratis ? it.preco || 150 : 0;
}
// Quanto mais caro, mais raro.
export function raridade(preco) {
  return preco >= 500 ? 'Lendário' : preco >= 400 ? 'Épico' : preco >= 300 ? 'Raro' : preco >= 200 ? 'Incomum' : 'Comum';
}

// Slots equipados além do personagem em si ('' = nada).
// pet é o principal (o das brincadeiras); pet2 e pet3 são os companheiros que andam junto.
export const EQ_PADRAO = { pet: '', pet2: '', pet3: '', brinquedo: '', petisco: '', diversao: 'celular', planta: 'suculenta', computador: 'notebook', snack: '' };
const OPCIONAL = { pet: true, pet2: true, pet3: true, brinquedo: true, petisco: true, planta: true, snack: true };

// Os equipamentos chegam de outras pessoas pela sala: sempre validar.
export function normalizarEq(e) {
  e = e && typeof e === 'object' ? e : {};
  const r = {};
  for (const slot of Object.keys(EQ_PADRAO)) {
    const v = e[slot];
    if (v === '' && OPCIONAL[slot]) r[slot] = '';
    else r[slot] = typeof v === 'string' && ITEM[v] && ITEM[v].slot === slot.replace(/\d$/, '') ? v : EQ_PADRAO[slot];
  }
  // Pets sem repetição e sem buraco: o primeiro da lista é sempre o principal.
  const pets = [...new Set([r.pet, r.pet2, r.pet3].filter(Boolean))];
  r.pet = pets[0] || ''; r.pet2 = pets[1] || ''; r.pet3 = pets[2] || '';
  return r;
}

export const petsDe = eq => [eq.pet, eq.pet2, eq.pet3].filter(Boolean);

// Tem o item? (grátis ou comprado)
export function possui(inv, id) {
  const it = ITEM[id] || LIVRO[id];
  return !!it && (it.gratis === true || !!(inv && inv[id] === true));
}
