// Os cenários que se abrem com a doação de todos, um depois do outro: Japão → México → Buenos Aires → Fundo do mar.
// O próximo só aparece na lista quando o anterior foi desbloqueado. Aqui ficam os textos, a patrocinadora do fim de
// semana e os presentes de cada um. O cenário e a abertura só são baixados quando alguém entra nele (`abrir`, `abertura`).
//
// `vez` muda o endereço quando a primeira tentativa de baixar falhou (o navegador não tenta de novo o mesmo).
const V = '?v=75', de = vez => V + (vez ? '&t=' + vez : '');

// Entram em CENARIOS (o Japão já está lá). O que o arquivo do cenário traz (criar) é juntado aqui depois de baixado.
export const VIAGENS = {
  mexico: {
    nome: 'México', meta: true, tema: { tampo: '#c98a4b', pe: '#7a4e31', cadeira: '#1fa8a0', cadeiraLisa: true },
    icone: 'radial-gradient(circle at 50% 50%,#f6b92b 0 24%,transparent 25%),linear-gradient(90deg,#1f8f5a 0 33%,#fbf1dc 33% 66%,#d63a34 66%)',
    abrir: vez => import('./mexico.js' + de(vez))
  },
  buenosaires: {
    nome: 'Buenos Aires', meta: true, tema: { tampo: '#b5794a', pe: '#2f3440', cadeira: '#3f6fa8', cadeiraLisa: true },
    icone: 'radial-gradient(circle at 50% 50%,#f6b92b 0 20%,transparent 21%),linear-gradient(#74b8e8 0 33%,#ffffff 33% 66%,#74b8e8 66%)',
    abrir: vez => import('./buenosaires.js' + de(vez))
  },
  fundodomar: {
    nome: 'Fundo do mar', meta: true, tema: { tampo: '#e8b89a', pe: '#ff8f7a', cadeira: '#5fc8c0', cadeiraLisa: true },
    icone: 'radial-gradient(circle at 68% 34%,rgba(255,255,255,.9) 0 9%,transparent 10%),radial-gradient(circle at 40% 62%,rgba(255,255,255,.75) 0 6%,transparent 7%),linear-gradient(#8fecf2,#1c86b0 60%,#0d5476)',
    abrir: vez => import('./fundodomar.js' + de(vez))
  }
};

const svg = (caixa, dentro) => `<svg viewBox="0 0 ${caixa}" aria-hidden="true">${dentro}</svg>`;
// Na ordem em que se abrem. patro: a empresa inventada que dobra as doações no sábado e no domingo; `brinde` é o item
// que ela dá, nesses dias, a quem entra no jogo enquanto a meta está aberta. boas: o presente de quem pisa no cenário
// pela primeira vez. selo: o carimbo do canto do painel. figura: quem recebe as doações (a foto é feita em itens3d).
export const METAS = {
  japao: {
    nome: 'Japão', para: 'para o Japão', do: 'do Japão', custo: 3000, palavra: '日本', lingua: 'ja', figura: 'Gueixa de quimono vermelho segurando um leque',
    selo: '封',
    emblema: svg('64 56', '<path d="M2 9c10 4 50 4 60 0l-2 8c-9 3-47 3-56 0z" fill="#c8372d"/><rect x="8" y="22" width="48" height="5" rx="1" fill="#c8372d"/><rect x="13" y="15" width="6" height="41" fill="#c8372d"/><rect x="45" y="15" width="6" height="41" fill="#c8372d"/><rect x="29" y="16" width="6" height="8" fill="#a82a22"/><rect x="10" y="52" width="12" height="4" fill="#2b2622"/><rect x="42" y="52" width="12" height="4" fill="#2b2622"/>'),
    patro: { nome: 'Kin-Tanuki Lámen', a: 'a Kin-Tanuki', da: 'da Kin-Tanuki Lámen', cor: '#e0a526', selo: '金狸', slogan: 'o único lámen instantâneo que fica pronto em 25 minutos' }
  },
  mexico: {
    nome: 'México', para: 'para o México', do: 'do México', custo: 3000, palavra: '¡Órale!', lingua: 'es', figura: 'Mariachi de sombrero vermelho com duas maracas',
    selo: svg('40 40', '<path d="M12 9c-1-4 3-6 5-4" fill="none" stroke="#bfe08a" stroke-width="3" stroke-linecap="round"/><path d="M8 11c5-3 10-1 12 4 3 8 8 12 15 15-10 5-20 2-25-6-3-5-4-9-2-13z" fill="#fff4dc"/><path d="M13 15c2 7 7 12 13 15" fill="none" stroke="#e23a5a" stroke-width="2" stroke-linecap="round" opacity=".55"/>'),
    emblema: svg('64 56', '<circle cx="46" cy="15" r="9" fill="#f6b92b"/><path d="M4 54h56l-6-9H10zM12 44h40l-5-8H17zM19 35h26l-4-8H23zM25 26h14v-9H25z" fill="#d2622f"/><path d="M27 54V26h10v28z" fill="#f3c98a"/><path d="M27 50h10M27 45h10M27 40h10M27 35h10M27 30h10" stroke="#a8481f" stroke-width="1.6"/><rect x="29" y="19" width="6" height="7" fill="#5a2616"/>'),
    patro: {
      nome: 'Tacos Don Pimentón', a: 'a Don Pimentón', da: 'da Tacos Don Pimentón', cor: '#e0752a', slogan: 'o único taco que só desmonta depois do pomodoro',
      selo: svg('40 40', '<path d="M4 27a16 15 0 0 1 32 0z" fill="#f7c64c" stroke="#8a3d12" stroke-width="2"/><path d="M8 17c2-4 5-3 6-6 3 2 5-1 7-1 3 0 4 3 7 3 1 3 4 3 4 6" fill="none" stroke="#7cc05a" stroke-width="4" stroke-linecap="round"/><path d="M12 32q8 5 16 0" fill="none" stroke="#fff4dc" stroke-width="2.4" stroke-linecap="round"/>'),
      brinde: { item: 'tacao', receber: 'Receber o taco', oque: 'um taco gigante', nome: 'Taco Gigante' }
    },
    boas: { item: 'sombrero', titulo: '¡Bienvenido! O México é nosso', texto: 'Todo mundo que chega ao México ganha um presente de boas-vindas:', onde: 'Ele já está em Acessórios, no guarda-roupa.', vestiu: '¡Órale! Que sombrero elegante.' }
  },
  buenosaires: {
    nome: 'Buenos Aires', para: 'para Buenos Aires', do: 'de Buenos Aires', custo: 3000, palavra: '¡Che!', lingua: 'es', figura: 'Dançarina de tango de vestido vermelho com uma rosa na mão',
    selo: svg('40 40', '<path d="M27 4 21 19" stroke="#e9d3a0" stroke-width="3" stroke-linecap="round"/><path d="M9 17c0-4 22-4 22 0 3 9 1 19-11 19S6 26 9 17z" fill="#fff4dc"/><ellipse cx="20" cy="17" rx="11" ry="3.6" fill="#6f9a4a"/><path d="M12 25q8 4 16 0" fill="none" stroke="#2a5aa8" stroke-width="2"/>'),
    emblema: svg('64 56', '<path d="M2 54h60v-3H2z" fill="#2a5aa8"/><path d="M28 51 29.5 12 32 5l2.5 7L36 51z" fill="#fff" stroke="#2f3440" stroke-width="1.6"/><rect x="22" y="47" width="20" height="5" fill="#dfe6ee" stroke="#2f3440" stroke-width="1.4"/><path d="M6 51V31l6-5 6 5v20z" fill="#e5533d"/><path d="M46 51V34h12v17z" fill="#f6b92b"/><path d="M9 34h6v5H9zM49 38h6v5h-6zM9 43h6v8H9z" fill="#2f6fb5"/>'),
    patro: {
      nome: 'Alfajores Doña Pausa', a: 'a Doña Pausa', da: 'da Alfajores Doña Pausa', cor: '#8a5a3b', slogan: 'três camadas: uma de foco, uma de doce de leite e outra de descanso',
      selo: svg('40 40', '<rect x="5" y="8" width="30" height="7" rx="3.5" fill="#4a2a1a"/><rect x="6" y="15" width="28" height="4" fill="#d9883a"/><rect x="5" y="18" width="30" height="5" rx="2" fill="#f0cd8e"/><rect x="6" y="23" width="28" height="4" fill="#d9883a"/><rect x="5" y="26" width="30" height="7" rx="3.5" fill="#f0cd8e"/><path d="M17.5 9.5v4M22.5 9.5v4" stroke="#fff4dc" stroke-width="2.2" stroke-linecap="round"/>'),
      brinde: { item: 'alfajor', receber: 'Receber o alfajor', oque: 'um alfajor de três camadas', nome: 'Alfajor' }
    },
    boas: { item: 'tango', titulo: '¡Bienvenido, che! Buenos Aires é nossa', texto: 'Todo mundo que chega a Buenos Aires ganha um presente de boas-vindas:', onde: 'Ele já está em Acessórios, no guarda-roupa.', vestiu: 'Chapéu na cabeça. Agora é só achar um par.' }
  },
  fundodomar: {
    nome: 'Fundo do mar', para: 'para o Fundo do mar', do: 'do Fundo do mar', custo: 3000, palavra: 'Glub!', lingua: 'pt-BR', figura: 'Sereia de cauda verde segurando uma pérola',
    selo: svg('40 40', '<circle cx="20" cy="8" r="4" fill="none" stroke="#fff" stroke-width="3"/><path d="M20 12v22M13 17h14M7 24c1 7 7 10 13 10s12-3 13-10" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>'),
    emblema: svg('64 56', '<path d="M32 52C16 50 6 36 7 24c5 1 6 3 7 6 0-8 3-14 7-18 3 4 4 7 4 11 1-6 3-12 7-17 4 5 6 11 7 17 0-4 1-7 4-11 4 4 7 10 7 18 1-3 2-5 7-6 1 12-9 26-25 28z" fill="#ff9f8a"/><path d="M32 50V14M32 50 21 20M32 50 43 20M32 50 13 31M32 50 51 31" stroke="#fff0e6" stroke-width="2" stroke-linecap="round"/><circle cx="32" cy="48" r="6" fill="#fff8fd" stroke="#e8b8c8" stroke-width="1.4"/>'),
    patro: {
      nome: 'Sorvetes Polvo Norte', a: 'a Polvo Norte', da: 'da Sorvetes Polvo Norte', cor: '#8f6fe0', slogan: 'oito tentáculos, oito sabores e nenhum derrete debaixo d’água',
      selo: svg('40 40', '<path d="M10 17a10 11 0 0 1 20 0c0 5 2 7 5 8M10 17c0 5-2 7-5 8M14 23c0 6-1 9-4 11M20 24v11M26 23c0 6 1 9 4 11" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M10 17a10 11 0 0 1 20 0c0 4-1 8-10 8s-10-4-10-8z" fill="#fff"/><circle cx="16.5" cy="17" r="1.8" fill="#4a2f8a"/><circle cx="23.5" cy="17" r="1.8" fill="#4a2f8a"/><path d="M11 10q9-9 18 0z" fill="#ff7f6b"/>'),
      brinde: { item: 'polvole', receber: 'Receber o picolé', oque: 'um picolé de oito sabores', nome: 'Picolé' }
    },
    boas: { item: 'escafandro', titulo: 'Bem-vindo ao Fundo do mar!', texto: 'Todo mundo que mergulha até aqui ganha um presente de boas-vindas:', onde: 'Ele já está em Acessórios, no guarda-roupa.', vestiu: 'Capacete no lugar. Pode respirar: glub.' }
  }
};
export const ORDEM = Object.keys(METAS);

// A cena de abertura do Jorge em cada cenário (a do Japão está em ../abertura.js).
export const ABERTURAS = {
  mexico: () => import('./abertura-mexico.js' + V),
  buenosaires: () => import('./abertura-buenosaires.js' + V),
  fundodomar: () => import('./abertura-fundodomar.js' + V)
};
