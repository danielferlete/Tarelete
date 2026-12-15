// Catálogo do pomodoro: itens (grátis e desbloqueáveis), livros e regras da economia.
// Só dados: nada aqui depende do three.js.

export const PRECO = 100;            // todo item desbloqueável custa isso
export const MS_POR_MOEDA = 60000;   // 1 moeda por minuto de foco (3h20 = 200 moedas)
export const MS_LIVRO = 40 * 60000;  // tempo de pausa para terminar um livro

// slot: cada personagem usa 1 item de cada slot por vez.
// gratis: já vem liberado. cat: prateleira da geladeira. efeito: dura o pomodoro seguinte.
export const ITENS = [
  // Acessórios e chapéus
  { id: 'nenhum', slot: 'acessorio', nome: 'Nenhum', gratis: true, desc: 'Cabeça livre.' },
  { id: 'oculos', slot: 'acessorio', nome: 'Óculos', gratis: true, desc: 'Para enxergar o prazo chegando.' },
  { id: 'fones', slot: 'acessorio', nome: 'Fones', gratis: true, desc: 'O sinal universal de "agora não".' },
  { id: 'bone', slot: 'acessorio', nome: 'Boné', gratis: true, desc: 'Aba para a frente, foco para a frente.' },
  { id: 'gorro', slot: 'acessorio', nome: 'Gorro', gratis: true, desc: 'Ideias quentinhas.' },
  { id: 'chapeu', slot: 'acessorio', nome: 'Chapéu de palha', gratis: true, desc: 'Sombra portátil.' },
  { id: 'escuros', slot: 'acessorio', nome: 'Óculos escuros', desc: 'Ninguém vê para onde você está olhando. Nem você.' },
  { id: 'flores', slot: 'acessorio', nome: 'Coroa de flores', desc: 'Primavera o ano inteiro na sua cabeça.' },
  { id: 'gatinho', slot: 'acessorio', nome: 'Orelhas de gato', desc: 'Tiara com orelhinhas. Miar é opcional.' },
  { id: 'coroa', slot: 'acessorio', nome: 'Coroa', desc: 'Para quem reina sobre a própria agenda.' },
  { id: 'mago', slot: 'acessorio', nome: 'Chapéu de mago', desc: 'Faz prazos desaparecerem. Às vezes.' },
  { id: 'astronauta', slot: 'acessorio', nome: 'Capacete espacial', desc: 'Isolamento acústico de outro mundo.' },

  // Pets
  { id: 'gato', slot: 'pet', nome: 'Gato', desc: 'Dorme enquanto você trabalha. Julga quando você não trabalha.' },
  { id: 'cachorro', slot: 'pet', nome: 'Cachorro caramelo', desc: 'Patrimônio nacional. Abana o rabo a cada pomodoro.' },
  { id: 'rato', slot: 'pet', nome: 'Ratinho', desc: 'Pequeno, curioso e apaixonado por migalhas.' },
  { id: 'periquito', slot: 'pet', nome: 'Periquito', desc: 'Fica no seu ombro e opina sobre tudo.' },
  { id: 'coelho', slot: 'pet', nome: 'Coelho', desc: 'Pula de alegria no intervalo.' },
  { id: 'bolinha', slot: 'brinquedo', nome: 'Bolinha', desc: 'O clássico. Seu pet corre atrás sem cansar.' },
  { id: 'novelo', slot: 'brinquedo', nome: 'Novelo de lã', desc: 'Horas de diversão e nós impossíveis.' },
  { id: 'osso', slot: 'brinquedo', nome: 'Osso de borracha', desc: 'Faz barulho. Muito barulho.' },
  { id: 'racao', slot: 'petisco', nome: 'Tigela de ração', desc: 'Crocante e servida na hora.' },
  { id: 'peixinho', slot: 'petisco', nome: 'Peixinho', desc: 'Um agrado fresco para o seu pet.' },
  { id: 'biscoito', slot: 'petisco', nome: 'Biscoito de pet', desc: 'Recompensa por bom comportamento.' },

  // Diversão (para usar no intervalo)
  { id: 'celular', slot: 'diversao', nome: 'Celular', gratis: true, desc: 'Só uma olhadinha.' },
  { id: 'videogame', slot: 'diversao', nome: 'Videogame portátil', desc: 'Só mais uma fase antes de voltar.' },
  { id: 'cubo', slot: 'diversao', nome: 'Cubo mágico', desc: 'Girar, girar e quase resolver.' },
  { id: 'ukulele', slot: 'diversao', nome: 'Ukulele', desc: 'Quatro cordas e uma pausa bem melhor.' },
  { id: 'ioio', slot: 'diversao', nome: 'Ioiô', desc: 'Sobe, desce e hipnotiza.' },
  { id: 'trico', slot: 'diversao', nome: 'Tricô', desc: 'Um cachecol a cada dez intervalos.' },

  // Mesa
  { id: 'suculenta', slot: 'planta', nome: 'Suculenta', gratis: true, desc: 'Sobrevive a tudo, até a você.' },
  { id: 'cacto', slot: 'planta', nome: 'Cacto', desc: 'Espinhoso por fora, companheiro por dentro.' },
  { id: 'bonsai', slot: 'planta', nome: 'Bonsai', desc: 'Paciência em forma de árvore.' },
  { id: 'girassol', slot: 'planta', nome: 'Girassol', desc: 'Sempre virado para o lado bom.' },
  { id: 'carnivora', slot: 'planta', nome: 'Planta carnívora', desc: 'Cuida das moscas e das distrações.' },
  { id: 'notebook', slot: 'computador', nome: 'Notebook', gratis: true, desc: 'O de sempre.' },
  { id: 'retro', slot: 'computador', nome: 'Computador retrô', desc: 'Tela de tubo e teclado que faz clique.' },
  { id: 'gamer', slot: 'computador', nome: 'Notebook gamer', desc: 'Luzes coloridas deixam tudo mais rápido.' },
  { id: 'maquina', slot: 'computador', nome: 'Máquina de escrever', desc: 'Sem abas, sem notificações.' },

  // Geladeira
  { id: 'ovo', slot: 'snack', cat: 'proteico', nome: 'Ovo cozido', gratis: true, desc: 'Simples e honesto.' },
  { id: 'iogurte', slot: 'snack', cat: 'proteico', nome: 'Iogurte', desc: 'Cremoso, com colherzinha.' },
  { id: 'barrinha', slot: 'snack', cat: 'proteico', nome: 'Barrinha de proteína', desc: 'Gosto de dever cumprido.' },
  { id: 'sanduiche', slot: 'snack', cat: 'proteico', nome: 'Sanduíche natural', desc: 'Frango, cenoura e boas intenções.' },
  { id: 'pipoca', slot: 'snack', cat: 'gorduroso', nome: 'Pipoca', gratis: true, desc: 'Amanteigada na medida.' },
  { id: 'coxinha', slot: 'snack', cat: 'gorduroso', nome: 'Coxinha', desc: 'A base da pirâmide alimentar.' },
  { id: 'pizza', slot: 'snack', cat: 'gorduroso', nome: 'Fatia de pizza', desc: 'Fria também vale.' },
  { id: 'donut', slot: 'snack', cat: 'gorduroso', nome: 'Rosquinha', desc: 'Com cobertura e granulado.' },
  { id: 'batata', slot: 'snack', cat: 'gorduroso', nome: 'Batata frita', desc: 'Impossível comer uma só.' },
  { id: 'agua', slot: 'snack', cat: 'bebida', nome: 'Água', gratis: true, desc: 'Hidrate-se.' },
  { id: 'suco', slot: 'snack', cat: 'bebida', nome: 'Suco de laranja', desc: 'Vitamina C e nenhum efeito colateral.' },
  { id: 'cafe', slot: 'snack', cat: 'bebida', efeito: 'acelerado', nome: 'Café', desc: 'Deixa você acelerado durante o próximo pomodoro.' },
  { id: 'energetico', slot: 'snack', cat: 'bebida', efeito: 'acelerado', nome: 'Energético', desc: 'Asas não incluídas. Acelera o próximo pomodoro.' },
  { id: 'cha', slot: 'snack', cat: 'bebida', efeito: 'zen', nome: 'Chá tranquilizante', desc: 'Calma até demais: olhos vermelhos no próximo pomodoro.' }
];

export const CATEGORIAS_SNACK = [['proteico', 'Proteicos'], ['gorduroso', 'Gordurosos'], ['bebida', 'Bebidas']];
export const EFEITOS = { acelerado: 'Acelerado pela cafeína', zen: 'Tranquilo demais' };

// Leitor: só os títulos existem. Cada um leva MS_LIVRO de pausa para terminar.
export const LIVROS = [
  { id: 'inimigos', gratis: true, cor: '#c8553d', titulo: 'Como Fazer Inimigos e Desinfluenciar Pessoas', autor: 'Dr. Agripino Ranzinza' },
  { id: 'atrasadas', gratis: true, cor: '#2a7f8f', titulo: 'Os 7 Hábitos das Pessoas Altamente Atrasadas', autor: 'Profa. Tardia Lemos' },
  { id: 'depois', gratis: true, cor: '#d99a2b', titulo: 'O Poder do Depois', autor: 'Mestre Adiado' },
  { id: 'aviao', gratis: true, cor: '#3b4a6b', titulo: 'A Sutil Arte de Ligar o Modo Avião', autor: 'Offline da Silva' },
  { id: 'quatro', gratis: true, cor: '#58a05c', titulo: 'Trabalhe 4 Horas por Semana (e Finja as Outras 36)', autor: 'Tim Fingido' },
  { id: 'anemicos', gratis: true, cor: '#8a5fbf', titulo: 'Hábitos Anêmicos: Pequenas Mudanças, Nenhum Resultado', autor: 'J. Fraquinho' },
  { id: 'sofa', gratis: true, cor: '#d9668a', titulo: 'Mindset de Sofá', autor: 'Dra. Almofada Reis' },
  { id: 'menos', gratis: true, cor: '#4d8fd1', titulo: 'Essencialismo Extremo: A Arte de Fazer Menos Ainda', autor: 'G. Mínimo' },
  { id: 'manha', gratis: true, cor: '#e07a3f', titulo: 'O Milagre da Manhã Seguinte', autor: 'Hal Soneca' },
  { id: 'prazo', gratis: true, cor: '#5b6b3a', titulo: 'Quem Mexeu no Meu Prazo?', autor: 'Equipe do Financeiro' },
  { id: 'reuniao', cor: '#1f2a44', titulo: 'Essa Reunião Podia Ser um E-mail: Edição de Luxo', autor: 'Todos em Cópia', desc: 'Capa dura, 400 páginas e nenhuma pauta.' },
  { id: 'foco', cor: '#7a1f2b', titulo: 'Foco Total: O Livro que Você Não Vai Terminar', autor: 'Ana Distraída', desc: 'O marcador de página vem preso na página 12.' },
  { id: 'despertador', cor: '#2b2b2b', titulo: 'A Arte da Guerra Contra o Despertador', autor: 'Sun Tzzz', desc: 'Táticas milenares para mais cinco minutinhos.' }
];

export const ITEM = Object.fromEntries(ITENS.map(i => [i.id, i]));
export const LIVRO = Object.fromEntries(LIVROS.map(l => [l.id, l]));
export const doSlot = slot => ITENS.filter(i => i.slot === slot);
export const TOTAL_RECOMPENSAS = ITENS.filter(i => !i.gratis).length + LIVROS.filter(l => !l.gratis).length;

// Slots equipados além do personagem em si ('' = nada).
export const EQ_PADRAO = { pet: '', brinquedo: '', petisco: '', diversao: 'celular', planta: 'suculenta', computador: 'notebook', snack: '' };
const OPCIONAL = { pet: true, brinquedo: true, petisco: true, planta: true, snack: true };

// Os equipamentos chegam de outras pessoas pela sala: sempre validar.
export function normalizarEq(e) {
  e = e && typeof e === 'object' ? e : {};
  const r = {};
  for (const slot of Object.keys(EQ_PADRAO)) {
    const v = e[slot];
    if (v === '' && OPCIONAL[slot]) r[slot] = '';
    else r[slot] = typeof v === 'string' && ITEM[v] && ITEM[v].slot === slot ? v : EQ_PADRAO[slot];
  }
  return r;
}

// Tem o item? (grátis ou comprado)
export function possui(inv, id) {
  const it = ITEM[id] || LIVRO[id];
  return !!it && (it.gratis === true || !!(inv && inv[id] === true));
}
