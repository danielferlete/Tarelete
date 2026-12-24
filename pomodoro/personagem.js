// Personagem "chibi" (cabeça grande, corpo curto), montado só com primitivas do three.js.
// Origem do grupo = ponto do chão onde ele está; o personagem olha para +Z.
import * as THREE from 'three';
import { ITENS } from './catalogo.js?v=75';
import { resolverRoupa, texturaRoupa, texturaTatuagem, VOLTA_INTEIRA, misturar } from './roupas.js?v=75';

export const PELES = ['#ffe3cc', '#f7cba4', '#e3ab7e', '#c98a5a', '#9c623c', '#6d4329'];
export const CORES_CABELO = ['#1f1b1b', '#4b2e1f', '#8b5a2b', '#d6a544', '#b8402a', '#e9e5dd', '#7b61ff', '#ff7eb6', '#27a69a'];
export const CORES_ROUPA = ['#e5533d', '#f2a03d', '#f4d35e', '#58b368', '#2a9d8f', '#4a90d9', '#5b5bd6', '#b565d9', '#ff8fab', '#f5f1e8', '#3a3f4b'];
export const CORES_CALCA = ['#2f3b52', '#4a5568', '#6b4f3a', '#1f1f24', '#c9b28a', '#5a7d5a', '#8a3b3b', '#f5f1e8', '#4a90d9'];
export const CORES_ACESSORIO = ['#e5533d', '#f2a03d', '#f4d35e', '#58b368', '#2a9d8f', '#3d7fd9', '#2f3b52', '#6a4bc4', '#ff8fab', '#f5f1e8', '#8b5a2b', '#22252e'];
// Acessórios que aceitam cor: a cor que vem de fábrica e o nome do pedaço que muda.
export const ACESSORIO_COR = { bone: ['#e5533d', 'Cor do boné'], gorro: ['#3d7fd9', 'Cor do gorro'], chapeu: ['#e5533d', 'Cor da fita do chapéu'], sombrero: ['#c2352f', 'Cor do sombrero'], tango: ['#2c2f3a', 'Cor do chapéu de tango'], mago: ['#6a4bc4', 'Cor do chapéu de mago'] };
export const CORES_OLHOS = ['#1c1c22', '#5a3a22', '#a8672c', '#2f6fb5', '#49b0d8', '#2f8f5b', '#8fae3c', '#7a55c7', '#7d8794', '#d0497a'];
export const CABELOS = [
  ['curto', 'Curto'], ['lateral', 'Repartido'], ['tigela', 'Tigela'], ['raspado', 'Raspado'], ['topete', 'Topete'], ['espetado', 'Espetado'],
  ['moicano', 'Moicano'], ['chanel', 'Chanel'], ['longo', 'Longo'], ['ondulado', 'Ondulado'], ['coque', 'Coque'], ['coques', 'Dois coques'],
  ['rabo', 'Rabo'], ['chiquinhas', 'Chiquinhas'], ['trancas', 'Tranças'], ['cacheado', 'Cacheado'], ['afro', 'Black power'], ['careca', 'Careca']
];
export const OLHOS = [
  ['redondo', 'Redondos'], ['oval', 'Ovais'], ['brilho', 'Brilhantes'], ['grande', 'Grandes'], ['amendoado', 'Amendoados'], ['pontinho', 'Pontinhos'],
  ['feliz', 'Sorridentes'], ['sono', 'Sonolentos'], ['cilios', 'Com cílios']
];
export const BARBAS = [
  ['nenhuma', 'Sem barba'], ['rala', 'Por fazer'], ['cheia', 'Barba cheia'], ['completa', 'Barba e bigode'], ['longa', 'Barba longa'],
  ['contorno', 'Contorno'], ['cavanhaque', 'Cavanhaque'], ['vandyke', 'Cavanhaque e bigode'], ['bigode', 'Bigode'], ['guidao', 'Bigode de guidão'],
  ['costeletas', 'Costeletas'], ['suicas', 'Suíças'], ['mosca', 'Mosca']
];
export const MAQUIAGENS = [
  ['nenhuma', 'Sem maquiagem'], ['batom', 'Batom vermelho'], ['rosa', 'Batom rosa'], ['sombra', 'Sombra'], ['delineado', 'Delineado'],
  ['blush', 'Blush'], ['completa', 'Completa'], ['gotica', 'Gótica']
];
export const MARCAS = [
  ['nenhuma', 'Nenhuma'], ['sardas', 'Sardas'], ['sardasmuitas', 'Muitas sardas'], ['pinta', 'Pinta na bochecha'],
  ['pintaboca', 'Pinta perto da boca'], ['pintaolho', 'Pinta perto do olho']
];
const doCatalogo = slot => ITENS.filter(i => i.slot === slot).map(i => [i.id, i.nome]);
export const ACESSORIOS = doCatalogo('acessorio');
export const TATUAGENS = [['', 'Sem tatuagem']].concat(doCatalogo('tatuagem'));
export const PULSOS = [['', 'Nada no pulso']].concat(doCatalogo('pulso'));
export const TOPS = doCatalogo('top');
export const BAIXOS = doCatalogo('baixo');
export const TRAJES = [['', 'Sem traje']].concat(doCatalogo('traje'));

export const PRESETS = [
  { pele: '#f7cba4', cabelo: 'curto', corCabelo: '#4b2e1f', olhos: 'redondo', corOlhos: '#1c1c22', camisa: '#4a90d9', calca: '#2f3b52', acessorio: 'nenhum' },
  { pele: '#e3ab7e', cabelo: 'longo', corCabelo: '#1f1b1b', olhos: 'cilios', corOlhos: '#5a3a22', camisa: '#e5533d', calca: '#4a5568', acessorio: 'oculos', top: 'top_listrada', baixo: 'bx_saia' },
  { pele: '#9c623c', cabelo: 'afro', corCabelo: '#1f1b1b', olhos: 'brilho', corOlhos: '#1c1c22', camisa: '#f4d35e', calca: '#1f1f24', acessorio: 'fones', top: 'top_moletom', baixo: 'bx_jeans' },
  { pele: '#ffe3cc', cabelo: 'coque', corCabelo: '#b8402a', olhos: 'oval', corOlhos: '#2f8f5b', camisa: '#58b368', calca: '#c9b28a', acessorio: 'nenhum', traje: 'tr_jardineira', marca: 'sardas' },
  { pele: '#c98a5a', cabelo: 'topete', corCabelo: '#1f1b1b', olhos: 'redondo', corOlhos: '#1c1c22', camisa: '#f5f1e8', calca: '#6b4f3a', acessorio: 'bone', barba: 'cheia', top: 'top_polo', baixo: 'bx_bermuda' },
  { pele: '#6d4329', cabelo: 'careca', corCabelo: '#1f1b1b', olhos: 'sono', corOlhos: '#1c1c22', camisa: '#2a9d8f', calca: '#2f3b52', acessorio: 'oculos', barba: 'completa', top: 'top_xadrez', pulso: 'pul_relogio' },
  { pele: '#f7cba4', cabelo: 'chiquinhas', corCabelo: '#d6a544', olhos: 'feliz', corOlhos: '#2f6fb5', camisa: '#ff8fab', calca: '#4a5568', acessorio: 'nenhum', traje: 'tr_bolinhas', maquiagem: 'blush' },
  { pele: '#e3ab7e', cabelo: 'espetado', corCabelo: '#7b61ff', olhos: 'oval', corOlhos: '#7a55c7', camisa: '#3a3f4b', calca: '#1f1f24', acessorio: 'gorro', top: 'top_raglan', baixo: 'bx_cargo' }
];

const HEX = /^#[0-9a-f]{6}$/i;
const cor = (v, padrao) => (typeof v === 'string' && HEX.test(v) ? v.toLowerCase() : padrao);
const umDe = (v, lista, padrao) => (lista.some(([id]) => id === v) ? v : padrao);
// Réguas de corpo e altura: de -1 a 1, em passos de 0,05.
const medida = v => { v = Number(v); return Number.isFinite(v) ? (Math.max(-1, Math.min(1, Math.round(v * 20) / 20)) || 0) : 0; };

// Os dados do personagem chegam de outras pessoas pela sala: sempre validar.
export function normalizarChar(c) {
  c = c && typeof c === 'object' ? c : {};
  const p = PRESETS[0];
  return {
    pele: cor(c.pele, p.pele),
    corpo: medida(c.corpo),      // -1 musculoso · 0 regular · 1 gordo
    altura: medida(c.altura),    // -1 mais baixo · 1 mais alto
    cabelo: umDe(c.cabelo, CABELOS, p.cabelo),
    corCabelo: cor(c.corCabelo, p.corCabelo),
    olhos: umDe(c.olhos, OLHOS, 'redondo'),
    corOlhos: cor(c.corOlhos, p.corOlhos),
    barba: c.barba === true ? 'cheia' : umDe(c.barba, BARBAS, 'nenhuma'),
    maquiagem: umDe(c.maquiagem, MAQUIAGENS, 'nenhuma'),
    marca: umDe(c.marca, MARCAS, 'nenhuma'),
    camisa: cor(c.camisa, p.camisa),
    calca: cor(c.calca, p.calca),
    top: umDe(c.top, TOPS, 'top_lisa'),
    baixo: umDe(c.baixo, BAIXOS, 'bx_calca'),
    traje: umDe(c.traje, TRAJES, ''),
    acessorio: umDe(c.acessorio, ACESSORIOS, 'nenhum'),
    corAcessorio: cor(c.corAcessorio, ''),     // vazio: a cor de fábrica do acessório
    pulso: umDe(c.pulso, PULSOS, ''),
    tatuagem: umDe(c.tatuagem, TATUAGENS, '')
  };
}

// Sorteia só entre o que a pessoa pode usar (o que é grátis e o que ela já tem).
export function charAleatorio(pode) {
  const tem = Array.isArray(pode) ? id => pode.includes(id) : (pode || (() => false));
  const s = l => l[Math.floor(Math.random() * l.length)];
  const doSlot = slot => ITENS.filter(i => i.slot === slot && (i.gratis || tem(i.id))).map(i => i.id);
  const sorte = Math.random();
  return {
    pele: s(PELES), corpo: medida((Math.random() - 0.5) * 1.2), altura: medida((Math.random() - 0.5) * 1.4),
    cabelo: s(CABELOS)[0], corCabelo: s(CORES_CABELO), olhos: s(OLHOS)[0], corOlhos: s(CORES_OLHOS),
    barba: Math.random() < 0.2 ? s(BARBAS.slice(1))[0] : 'nenhuma',
    maquiagem: Math.random() < 0.15 ? s(MAQUIAGENS.slice(1))[0] : 'nenhuma',
    marca: Math.random() < 0.2 ? s(MARCAS.slice(1))[0] : 'nenhuma',
    camisa: s(CORES_ROUPA), calca: s(CORES_CALCA),
    top: s(doSlot('top')), baixo: s(doSlot('baixo')), traje: sorte < 0.25 ? s(doSlot('traje')) : '',
    acessorio: s(doSlot('acessorio')), corAcessorio: Math.random() < 0.5 ? s(CORES_ACESSORIO) : '', pulso: sorte > 0.7 ? s(doSlot('pulso')) : '', tatuagem: ''
  };
}

// Geometrias são compartilhadas entre todos os personagens e nunca descartadas.
const G = {};
const geo = (chave, criar) => {
  if (!G[chave]) { G[chave] = criar(); G[chave].userData.compartilhada = true; }   // descartarObjeto não pode apagá-la: o corpo dos outros sumiria
  return G[chave];
};
const R = 0.25;              // raio da cabeça
export const QUADRIL = 0.36; // altura do quadril em pé (corpo de altura média)
export const ALTURA = 1.22;  // altura total em pé (idem)
const CHAPEUS = ['bone', 'gorro', 'chapeu', 'mago', 'noel', 'sombrero', 'tango', 'escafandro'];
const TAU = Math.PI * 2;
const EIXO_Z = new THREE.Vector3(0, 0, 1);
const TAM_OLHO = {
  redondo: [1, 1], oval: [0.85, 1.32], brilho: [1.18, 1.3], sono: [1, 1], cilios: [1, 1.1], feliz: [1, 1],
  pontinho: [0.6, 0.6], amendoado: [1.3, 0.8], grande: [1.32, 1.52]
};

// Faz a textura acompanhar a altura da peça (nas cápsulas ela viria espremida nas pontas).
function alturaLinear(g) {
  g.computeBoundingBox();
  const y0 = g.boundingBox.min.y, h = g.boundingBox.max.y - y0, pos = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setY(i, (pos.getY(i) - y0) / h);
  return g;
}

// Direções para os cachos: metade de cima da cabeça, sem cobrir o rosto.
const CACHOS = (() => {
  const pts = [];
  const n = 62;
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 1.28;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const a = i * 2.39996;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (z > 0.4 && y < 0.52) continue;
    pts.push([x, y, z]);
  }
  return pts;
})();

const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mistura = (a, b, t) => a + (b - a) * t;
const saltar = x => { const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
// Sobe e desce uma vez dentro de cada ciclo de `periodo` segundos (0..1).
// Gestos que quebram a rotina de quem está trabalhando (bocejar, espreguiçar, coçar a cabeça...):
// um a cada `periodo` segundos do relógio do personagem. Só os testes mexem neste número.
export const GESTOS = { periodo: 300, duracao: 5.5, total: 7, teste: null };
// Ponta dos dedos no braço direito, a partir do ombro: gira o ombro (oX, zr), dobra o cotovelo (c) e vira o antebraço (g).
// f é a ponta medida no antebraço. O braço esquerdo usa a mesma conta com o x espelhado.
const BRACO_L1 = 0.15, PONTA_DEDOS = [0, -0.214, 0.006];
function pontaDaMao(oX, zr, c, g, f, o) {
  const cg = Math.cos(g), sg = -Math.sin(g), x = f[0] * cg - f[1] * sg, y = f[0] * sg + f[1] * cg;
  const cc = Math.cos(c), sc = Math.sin(c), y2 = y * cc - f[2] * sc - BRACO_L1, z2 = y * sc + f[2] * cc;
  const cz = Math.cos(zr), sz = Math.sin(zr), x3 = x * cz - y2 * sz, y3 = x * sz + y2 * cz;
  const co = Math.cos(oX), so = Math.sin(oX);
  o[0] = x3; o[1] = y3 * co - z2 * so; o[2] = y3 * so + z2 * co;
  return o;
}
const IK_A = [0, 0, 0], IK_B = [0, 0, 0], IK_J = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], IK_LIM = [[-2.6, 0.5], [-0.35, 1.3], [-2.5, -0.04]];
// Ajusta ang = [oX, zr, c] para a ponta chegar em alvo (relativo ao ombro). Poucas voltas por quadro: parte da solução anterior.
function resolverBraco(ang, alvo, g, f) {
  const alcance = BRACO_L1 + Math.hypot(f[0], f[1], f[2]) - 0.006, d = Math.hypot(alvo[0], alvo[1], alvo[2]);
  const k = d > alcance ? alcance / d : 1, tx = alvo[0] * k, ty = alvo[1] * k, tz = alvo[2] * k;
  for (let volta = 0; volta < 4; volta++) {
    pontaDaMao(ang[0], ang[1], ang[2], g, f, IK_A);
    const rx = tx - IK_A[0], ry = ty - IK_A[1], rz = tz - IK_A[2];
    if (rx * rx + ry * ry + rz * rz < 1e-8) break;
    for (let i = 0; i < 3; i++) {
      const e = 1e-3, v = ang[i];
      ang[i] = v + e;
      pontaDaMao(ang[0], ang[1], ang[2], g, f, IK_B);
      ang[i] = v;
      IK_J[0][i] = (IK_B[0] - IK_A[0]) / e; IK_J[1][i] = (IK_B[1] - IK_A[1]) / e; IK_J[2][i] = (IK_B[2] - IK_A[2]) / e;
    }
    const [a, b, c] = IK_J[0], [d2, e2, f2] = IK_J[1], [g2, h2, i2] = IK_J[2];
    const det = a * (e2 * i2 - f2 * h2) - b * (d2 * i2 - f2 * g2) + c * (d2 * h2 - e2 * g2);
    let p0, p1, p2;
    if (Math.abs(det) > 1e-7) {
      p0 = (rx * (e2 * i2 - f2 * h2) - b * (ry * i2 - f2 * rz) + c * (ry * h2 - e2 * rz)) / det;
      p1 = (a * (ry * i2 - f2 * rz) - rx * (d2 * i2 - f2 * g2) + c * (d2 * rz - ry * g2)) / det;
      p2 = (a * (e2 * rz - ry * h2) - b * (d2 * rz - ry * g2) + rx * (d2 * h2 - e2 * g2)) / det;
    } else {       // braço esticado ou dobrado demais: anda um pouco na direção que diminui o erro
      p0 = (a * rx + d2 * ry + g2 * rz) * 4; p1 = (b * rx + e2 * ry + h2 * rz) * 4; p2 = (c * rx + f2 * ry + i2 * rz) * 4;
    }
    const passo = [p0, p1, p2];
    for (let i = 0; i < 3; i++) ang[i] = Math.min(IK_LIM[i][1], Math.max(IK_LIM[i][0], ang[i] + Math.min(0.4, Math.max(-0.4, passo[i]))));
  }
}
const V_IK = new THREE.Vector3();
const pulso = (s, periodo, a, b, c, d) => { const u = (s % periodo) / periodo; return suave(a, b, u) * (1 - suave(c, d, u)); };

// ---------- Cabelo: texturas, casca contínua e mechas ----------
// Sorteio com semente: o relevo (cinza) e a cor saem com os mesmos fios.
function sorteio(semente) {
  let s = semente >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const TEX_CABELO = new Map();
// tipo: fios | cachos | raspado. cor = null dá o mapa de relevo (cinza), igual para todas as cores.
function texturaCabelo(tipo, cor) {
  const chave = tipo + (cor || 'relevo');
  if (TEX_CABELO.has(chave)) return TEX_CABELO.get(chave);
  const W = 256, H = 256;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const c = cor
    ? { base: cor, escuro: misturar(cor, '#000000', 0.42), claro: misturar(cor, '#ffffff', 0.2), brilho: misturar(cor, '#ffffff', 0.38) }
    : { base: '#808080', escuro: '#383838', claro: '#b4b4b4', brilho: '#9a9a9a' };
  const rnd = sorteio(tipo === 'fios' ? 7 : tipo === 'cachos' ? 11 : 13);
  g.fillStyle = c.base;
  g.fillRect(0, 0, W, H);
  // Repete o traço deslocado para a textura emendar sem costura nas bordas.
  const emenda = (desenhar, ambos) => { for (const dx of [-W, 0, W]) for (const dy of ambos ? [-H, 0, H] : [0]) desenhar(dx, dy); };
  if (tipo === 'fios') {
    // Fios descendo do cocuruto (v = 0) para as pontas.
    for (let i = 0; i < 150; i++) {
      const x0 = rnd() * W, escuro = rnd() < 0.68, larg = 0.8 + rnd() * 1.8, onda = 1 + rnd() * 2.5, fase = rnd() * TAU;
      g.strokeStyle = escuro ? c.escuro : c.claro;
      g.globalAlpha = escuro ? 0.22 + rnd() * 0.3 : 0.18 + rnd() * 0.22;
      g.lineWidth = larg;
      emenda(dx => {
        g.beginPath();
        for (let y = 0; y <= H; y += 8) {
          const x = x0 + dx + Math.sin(y / H * TAU * onda + fase) * 2.2;
          if (y === 0) g.moveTo(x, y); else g.lineTo(x, y);
        }
        g.stroke();
      });
    }
    // Anel de brilho perto do alto da cabeça, feito de risquinhos no sentido dos fios.
    g.globalAlpha = 0.16;
    g.fillStyle = c.brilho;
    g.fillRect(0, H * 0.115, W, H * 0.07);
    for (let i = 0; i < 120; i++) {
      const x0 = rnd() * W, y0 = H * (0.1 + rnd() * 0.05), comp = H * (0.05 + rnd() * 0.07);
      g.strokeStyle = c.brilho;
      g.globalAlpha = 0.35 + rnd() * 0.4;
      g.lineWidth = 1 + rnd() * 2;
      g.lineCap = 'round';
      emenda(dx => { g.beginPath(); g.moveTo(x0 + dx, y0); g.lineTo(x0 + dx + (rnd() - 0.5) * 2, y0 + comp); g.stroke(); });
    }
  } else if (tipo === 'cachos') {
    // Cachinhos: arcos em C, sombra embaixo e luz em cima.
    g.lineCap = 'round';
    for (let i = 0; i < 330; i++) {
      const x0 = rnd() * W, y0 = rnd() * H, r = 3.5 + rnd() * 5.5, a = rnd() * TAU, volta = Math.PI * (1.1 + rnd() * 0.6);
      emenda((dx, dy) => {
        g.globalAlpha = 0.5;
        g.strokeStyle = c.escuro;
        g.lineWidth = 2.2;
        g.beginPath(); g.arc(x0 + dx, y0 + dy + 1, r, a, a + volta); g.stroke();
        g.globalAlpha = 0.42;
        g.strokeStyle = c.brilho;
        g.lineWidth = 1.3;
        g.beginPath(); g.arc(x0 + dx - 0.6, y0 + dy - 0.8, r * 0.8, a + 0.4, a + volta * 0.7); g.stroke();
      }, true);
    }
  } else {
    // Raspado: pontinhos de fio curto.
    for (let i = 0; i < 4200; i++) {
      const x = rnd() * W, y = rnd() * H;
      g.globalAlpha = 0.25 + rnd() * 0.35;
      g.fillStyle = rnd() < 0.8 ? c.escuro : c.claro;
      g.fillRect(x, y, 1.4, 1.4);
    }
  }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.userData.compartilhada = true;
  if (tipo === 'cachos') t.repeat.set(1.7, 1.7);
  t.anisotropy = 4;
  if (cor) t.colorSpace = THREE.SRGBColorSpace;
  TEX_CABELO.set(chave, t);
  return t;
}

const GRAU = Math.PI / 180;
// Curva suave por pontos [graus, valor] de 0 (testa) a 180 (nuca); simétrica entre os lados.
// Com `assim`, os pontos vão de -180 a 180 e cada lado tem o seu desenho.
const curva = (pts, assim) => th => {
  const a = (assim ? th : Math.abs(th)) / GRAU;
  if (a <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (a <= pts[i][0]) {
    const [a0, v0] = pts[i - 1], [a1, v1] = pts[i];
    const t = (a - a0) / (a1 - a0);
    return mistura(v0, v1, t * t * (3 - 2 * t));
  }
  return pts[pts.length - 1][1];
};
// Dente de serra arredondado (0..1) para recortar pontas de mecha; n pontas por volta.
const dentes = (th, n, fase = 0) => { const u = ((th / TAU) * n + fase) % 1; const v = 1 - Math.abs((u < 0 ? u + 1 : u) * 2 - 1); return v * v * (3 - 2 * v); };
const sino = (x, w) => Math.exp(-(x * x) / (w * w));

// Casca de cabelo colada ao crânio (raio 1 = pele, em raios de cabeça), sem buracos.
// Para cada direção θ (0 = testa, positivo para a direita do boneco) o perfil sai do cocuruto e desce
// até linha(θ); se queda(θ) > 0, continua caindo reto como cortina. esp(θ, φ, d) dá o afastamento.
// Onde não há queda, a borda dobra para dentro da cabeça: o fio "nasce" da pele, com beirada redonda.
function cascaGeo(o) {
  const NU = o.nu || 96, NA = o.na || 30, NQ = o.queda ? (o.nq || 18) : 0, NV = NA + NQ;
  const dobraDe = typeof o.dobra === 'function' ? o.dobra : () => o.dobra || 0.13, dentro = 0.955;
  const n = (NU + 1) * (NV + 1);
  const pos = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  const d = new THREE.Vector3(), P = new THREE.Vector3();
  for (let i = 0; i <= NU; i++) {
    const th = (i / NU) * TAU - Math.PI;            // costura na nuca
    const phi1 = o.linha(th), dobra = dobraDe(th);
    const q = o.queda ? Math.max(0, o.queda(th)) : 0;
    const prende = 1 - suave(0, 0.22, q);           // 1 = borda presa na pele
    let arco = 0, ant = null;
    const grava = (j, x, y, z) => {
      const k = (i * (NV + 1) + j);
      if (ant) arco += Math.hypot(x - ant[0], y - ant[1], z - ant[2]);
      ant = [x, y, z];
      pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z;
      uv[k * 2] = (i / NU) * 2;
      uv[k * 2 + 1] = arco / 4;
    };
    for (let j = 0; j <= NA; j++) {
      // Mais divisões perto da borda, onde ela faz a curva para dentro.
      const s = 1 - Math.pow(1 - j / NA, 1.5);
      const phi = s * phi1;
      d.set(Math.sin(phi) * Math.sin(th), Math.cos(phi), Math.sin(phi) * Math.cos(th));
      let k = o.esp(th, phi, d);
      const w = suave(phi1 - dobra, phi1, phi) * prende;
      if (w > 0) k = dentro + (k - dentro) * Math.sqrt(Math.max(0, 1 - w * w));
      grava(j, d.x * k, d.y * k, d.z * k);
    }
    if (NQ) {
      const ultimo = (i * (NV + 1) + NA) * 3;
      P.set(pos[ultimo], pos[ultimo + 1], pos[ultimo + 2]);
      const r0 = Math.hypot(P.x, P.z) || 1e-6, ux = P.x / r0, uz = P.z / r0;
      for (let j = 1; j <= NQ; j++) {
        const t = j / NQ;
        const queda = q * t;
        let r = r0 * (1 + (o.abre || 0) * t) + (o.onda ? o.onda(th, queda, t) * Math.min(1, q * 2) : 0);
        // Pontas viradas para dentro no fim da cortina.
        const fim = suave(1 - (o.curvaFim || 0.25), 1, t);
        r -= (o.dobraFim || 0.08) * fim * fim * Math.min(1, q * 3);
        grava(NA + j, ux * r, P.y - queda * (1 - 0.15 * fim * fim), uz * r);
      }
    }
  }
  const idx = [];
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
    const a = i * (NV + 1) + j, b = (i + 1) * (NV + 1) + j;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geom.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geom.setIndex(idx);
  geom.scale(R, R, R);
  geom.computeVertexNormals();
  // Junta as normais da costura e do cocuruto para não aparecer vinco.
  const nn = geom.attributes.normal, v = new THREE.Vector3(), w = new THREE.Vector3();
  for (let j = 0; j <= NV; j++) {
    const a = j, b = NU * (NV + 1) + j;
    v.fromBufferAttribute(nn, a).add(w.fromBufferAttribute(nn, b)).normalize();
    nn.setXYZ(a, v.x, v.y, v.z); nn.setXYZ(b, v.x, v.y, v.z);
  }
  v.set(0, 0, 0);
  for (let i = 0; i <= NU; i++) v.add(w.fromBufferAttribute(nn, i * (NV + 1)));
  v.normalize();
  for (let i = 0; i <= NU; i++) nn.setXYZ(i * (NV + 1), v.x, v.y, v.z);
  geom.computeBoundingSphere();
  return geom;
}

// Mecha (rabo, chiquinha, espeto): tubo que segue os pontos (em R) e afina conforme `raios` (em R).
function mechaGeo(pts, raios, seg = 28, lados = 14, achata = 1) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0] * R, p[1] * R, p[2] * R)));
  const fr = c.computeFrenetFrames(seg, false);
  const pos = [], uv = [], idx = [];
  const raio = t => {
    const x = t * (raios.length - 1), i = Math.min(raios.length - 2, Math.floor(x)), f = x - i;
    return mistura(raios[i], raios[i + 1], f * f * (3 - 2 * f)) * R;
  };
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, P = c.getPointAt(t), r = raio(t), N = fr.normals[i], B = fr.binormals[i];
    for (let j = 0; j <= lados; j++) {
      const a = (j / lados) * TAU, cs = Math.cos(a) * r * achata, sn = Math.sin(a) * r;
      pos.push(P.x + cs * N.x + sn * B.x, P.y + cs * N.y + sn * B.y, P.z + cs * N.z + sn * B.z);
      uv.push(j / lados, t * 0.6);
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < lados; j++) {
    const a = i * (lados + 1) + j, b = a + lados + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// Membro inteiriço: esfera r1 no topo (y = 0), esfera r2 em y = -L e o cone tangente entre elas.
// Com a junta no centro das esferas, dobrar o cotovelo ou o joelho não abre nem amassa nada.
function membroGeo(r1, r2, L, lados = 20, arco = 8) {
  const a = Math.asin(Math.max(-0.95, Math.min(0.95, (r1 - r2) / L)));
  const pts = [];
  for (let i = 0; i <= arco; i++) { const t = -Math.PI / 2 + (a + Math.PI / 2) * (i / arco); pts.push(new THREE.Vector2(Math.max(1e-5, r2 * Math.cos(t)), -L + r2 * Math.sin(t))); }
  for (let i = 0; i <= arco; i++) { const t = a + (Math.PI / 2 - a) * (i / arco); pts.push(new THREE.Vector2(Math.max(1e-5, r1 * Math.cos(t)), r1 * Math.sin(t))); }
  return alturaLinear(new THREE.LatheGeometry(pts, lados));
}

// opcoes.pronto: já nasce do tamanho final (retratos do guarda-roupa).
export function criarPersonagem(cfgInicial, opcoes) {
  const raiz = new THREE.Group();
  let cfg = normalizarChar(cfgInicial);
  let mats = [];
  let texs = [];
  let p = null; // partes animadas
  const fase = Math.random() * 20;
  let pose = null;
  let relogio = fase;      // tempo próprio: corre mais rápido com café, mais devagar com chá
  let nasceu = opcoes && opcoes.pronto ? -1e9 : performance.now();
  let efeitoAtual = '';
  const ikD = [-0.92, 0.25, -0.72], ikE = [-0.92, 0.25, -0.72], IK_GIRO = 0.35;   // última solução de cada braço
  let ku = 1;              // escala geral (altura)
  let hQ = QUADRIL;        // altura do quadril deste corpo
  let abre = 0;            // braços mais afastados em corpos largos
  let topo = ALTURA;

  const mat = (c, extra) => {
    const m = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.8, metalness: 0 }, extra));
    mats.push(m);
    return m;
  };
  const matTex = (tipo, c, pintar, pal, extra) => {
    const t = texturaRoupa(tipo, c, pintar, pal);
    texs.push(t);
    return mat('#ffffff', Object.assign({ map: t }, extra));
  };
  // Cabelo com textura de fios (ou cachos, ou raspado) e relevo; dos dois lados por causa das cortinas.
  const matCabelo = (cor, tipo) => mat('#ffffff', {
    map: texturaCabelo(tipo, cor), bumpMap: texturaCabelo(tipo, null), bumpScale: tipo === 'fios' ? 1.6 : 0.8,
    roughness: tipo === 'raspado' ? 0.95 : 0.58, side: THREE.DoubleSide
  });
  const malha = (g, m, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(g, m);
    o.position.set(x, y, z);
    o.castShadow = true;
    o.receiveShadow = true;
    return o;
  };
  const esferaGeo = () => geo('esf', () => new THREE.SphereGeometry(1, 28, 18));
  const cilindroGeo = () => geo('cil', () => new THREE.CylinderGeometry(1, 1, 1, 26));
  const caixaGeo = () => geo('cx', () => new THREE.BoxGeometry(1, 1, 1));

  // Cortes de cabelo: uma casca inteira no formato do crânio (sem falhas) + mechas, coques e tranças.
  function cabelo(grupo, m, comChapeu, sxC) {
    // Dentro do escafandro só cabe cabelo curto: o comprido ou volumoso sairia pelo latão.
    const estilo = cfg.acessorio === 'escafandro' && !['careca', 'raspado'].includes(cfg.cabelo) ? 'curto' : cfg.cabelo;
    if (estilo === 'careca') return;
    const ch = comChapeu ? 'c' : '';
    const G2 = GRAU;
    const casca = (nome, conf, mm = m) => {
      const c = malha(geo('casca-' + estilo + nome + ch, () => cascaGeo(conf)), mm);
      c.scale.set(sxC, 0.95, 0.99);
      grupo.add(c);
      return c;
    };
    const mecha = (nome, pts, raios, o = {}) => {
      const c = malha(geo('mecha-' + estilo + nome + ch, () => mechaGeo(pts, raios, o.seg, o.lados, o.achata)), m);
      grupo.add(c);
      return c;
    };
    const bola = (r, x, y, z, sx = 1, sy = 1, sz = 1) => {
      const e = malha(esferaGeo(), m, x * R, y * R, z * R);
      e.scale.set(r * sx * R, r * sy * R, r * sz * R);
      grupo.add(e);
      return e;
    };
    let mPrende = null;
    const elastico = (x, y, z, r, rx = 0, ry = 0) => {
      if (!mPrende) mPrende = mat('#e5533d', { roughness: 0.45 });
      const t = malha(geo('elastico', () => new THREE.TorusGeometry(1, 0.34, 8, 20)), mPrende, x * R, y * R, z * R);
      t.scale.setScalar(r * R);
      t.rotation.set(rx, ry, 0);
      grupo.add(t);
    };
    // Coque: bola de cabelo apontada na direção `dir`, com a volta torcida na base.
    const coque = (nome, dir, dist, r) => {
      const n = new THREE.Vector3(...dir).normalize();
      const b = bola(r, n.x * dist, n.y * dist, n.z * dist);
      b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
      const anel = malha(geo('anelCoque', () => new THREE.TorusGeometry(1, 0.36, 10, 22)), m, n.x * (dist - r * 0.72) * R, n.y * (dist - r * 0.72) * R, n.z * (dist - r * 0.72) * R);
      anel.scale.setScalar(r * 0.74 * R);
      anel.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
      grupo.add(anel);
    };
    // Franja em pontas: abaixa a linha do cabelo em mechas entre os ângulos a e b (graus).
    const franja = (n, amp, a = -48, b = 48, fase = 0.5) => th => {
      if (comChapeu || th < a * G2 || th > b * G2) return 0;
      const meio = (a + b) / 2 * G2, meia = (b - a) / 2 * G2;
      return dentes(th, n, fase) * amp * G2 * (1 - Math.pow(Math.abs(th - meio) / meia, 3));
    };
    const cima = d => suave(0.25, 1, d.y);
    // Risca: um sulco fino na linha x = xr (só onde `onde` > 0).
    const risca = (d, xr, onde) => comChapeu ? 0 : 0.032 * sino(d.x - xr, 0.06) * onde;
    const LADOS_CURTOS = [[56, 80], [66, 95], [80, 84], [100, 82], [135, 99], [180, 110]];
    switch (estilo) {
      case 'curto': {
        const L = curva([[0, 63], [38, 66], ...LADOS_CURTOS]), F = franja(26, 7);
        casca('', { linha: th => L(th) * G2 + F(th),
          esp: (th, phi, d) => comChapeu ? 1.035 : 1.06 + 0.05 * cima(d) + 0.03 * suave(0.3, 0.9, d.z) * suave(0.2, 0.6, d.y) });
        if (!comChapeu) mecha('topo', [[0.05, 0.86, -0.42], [0.08, 1.16, -0.5], [0.2, 1.28, -0.42]], [0.12, 0.08, 0], { seg: 10, lados: 8 });
        break;
      }
      case 'lateral': {
        const L = curva([[-180, 110], [-135, 99], [-100, 82], [-80, 84], [-66, 95], [-56, 80], [-40, 60], [-20, 61], [0, 67], [20, 75], [40, 83], [55, 88], [66, 95], [80, 84], [100, 82], [135, 99], [180, 110]], true);
        const F = franja(24, 8, -22, 58, 0.3);
        casca('', { linha: th => L(th) * G2 + F(th),
          esp: (th, phi, d) => comChapeu ? 1.035 : 1.06 + 0.045 * cima(d) + 0.075 * sino(d.x - 0.25, 0.38) * suave(0.1, 0.7, d.z) * suave(0, 0.5, d.y)
            - risca(d, -0.33, suave(-0.3, 0.2, d.z) * suave(0.25, 0.55, d.y)) });
        break;
      }
      case 'tigela': {
        const L = curva([[0, 72], [40, 76], [70, 90], [100, 94], [180, 100]]);
        casca('', { linha: th => L(th) * G2, dobra: 0.2,
          esp: (th, phi, d) => comChapeu ? 1.06 : 1.12 + 0.035 * cima(d) });
        break;
      }
      case 'raspado': {
        const L = curva([[0, 60], [40, 63], ...LADOS_CURTOS]);
        casca('', { linha: th => L(th) * G2, dobra: 0.05, esp: () => 1.016 });
        break;
      }
      case 'topete': {
        const L = curva([[0, 56], [40, 62], ...LADOS_CURTOS]);
        casca('', { linha: th => L(th) * G2, dobra: 0.12,
          esp: (th, phi, d) => comChapeu ? 1.035 : 1.045 + 0.02 * cima(d) + 0.36 * sino(d.x, 0.42) * suave(-0.35, 0.55, d.z) * suave(0.2, 0.62, d.y) });
        break;
      }
      case 'espetado': {
        const L = curva([[0, 62], [40, 66], ...LADOS_CURTOS]), F = franja(20, 13, -55, 55);
        casca('', { linha: th => L(th) * G2 + F(th), esp: (th, phi, d) => comChapeu ? 1.035 : 1.07 + 0.03 * cima(d) });
        if (!comChapeu) {
          const pontas = [[0, 1, 0.15], [0.42, 0.86, 0.3], [-0.42, 0.86, 0.3], [0.5, 0.8, -0.3], [-0.5, 0.8, -0.3], [0, 0.82, -0.55], [0.18, 0.74, 0.62],
            [-0.26, 0.7, 0.62], [0.78, 0.52, 0.08], [-0.78, 0.52, 0.08], [0.32, 0.5, -0.8], [-0.32, 0.5, -0.8], [0, 0.95, -0.22]];
          pontas.forEach((p, i) => {
            const v = new THREE.Vector3(...p).normalize();
            const ponto = (k, sobe) => [v.x * k, v.y * k + sobe, v.z * k - sobe];
            mecha('p' + i, [ponto(0.8, 0), ponto(1.25, 0.05), ponto(1.66, 0.11)], [0.28, 0.18, 0], { seg: 10, lados: 10 });
          });
        }
        break;
      }
      case 'moicano': {
        const L = curva([[0, 60], [40, 63], ...LADOS_CURTOS]);
        casca('lados', { linha: th => L(th) * G2, dobra: 0.05, esp: () => 1.016 }, matCabelo(misturar(cfg.corCabelo, cfg.pele, 0.3), 'raspado'));
        if (!comChapeu) casca('', { linha: th => L(th) * G2 - 3 * G2, dobra: 0.05, nu: 144, na: 40,
          esp: (th, phi, d) => {
            const ao = Math.atan2(d.z, d.y);   // ao longo da crista: + testa, - nuca
            const alt = 0.56 * suave(1.12, 0.7, ao) * suave(-2.05, -1.45, ao) * (0.55 + 0.45 * dentes(ao, 13, 0.25));
            return 0.99 + alt * sino(d.x, 0.12 + 0.03 * suave(0.5, 1, d.y));
          } });
        break;
      }
      case 'chanel': {
        const L = curva([[0, 72], [42, 74], [56, 90], [70, 94], [180, 94]]);
        const Q = curva([[0, 0], [50, 0], [68, 0.66], [180, 0.66]]);
        casca('', { linha: th => L(th) * G2, queda: Q, abre: 0.04, dobraFim: 0.1, curvaFim: 0.35,
          esp: (th, phi, d) => comChapeu ? 1.05 : 1.09 + 0.03 * cima(d) });
        break;
      }
      case 'longo': {
        const L = curva([[0, 55], [20, 58], [45, 78], [58, 92], [180, 92]]);
        const Q = curva([[0, 0], [48, 0], [70, 1.1], [105, 1.15], [150, 2.0], [180, 2.1]]);
        casca('', { linha: th => L(th) * G2, queda: th => Q(th) * (1 - 0.07 * dentes(th, 40)), abre: 0.1, dobraFim: 0.05, nq: 22,
          esp: (th, phi, d) => (comChapeu ? 1.045 : 1.075 + 0.03 * cima(d)) - risca(d, 0, suave(0, 0.3, d.z) * suave(0.35, 0.7, d.y)) });
        break;
      }
      case 'ondulado': {
        const L = curva([[-180, 92], [-58, 92], [-44, 78], [-25, 60], [0, 62], [20, 70], [40, 80], [56, 92], [180, 92]], true);
        const Q = curva([[-180, 1.45], [-150, 1.4], [-100, 0.95], [-70, 0.9], [-50, 0], [48, 0], [68, 0.9], [100, 0.95], [150, 1.4], [180, 1.45]], true);
        const F = franja(22, 6, -30, 50, 0.2);
        casca('', { linha: th => L(th) * G2 + F(th), queda: th => Q(th) * (1 - 0.12 * dentes(th, 16)), abre: 0.12, dobraFim: 0.07, nq: 24,
          onda: (th, q, t) => 0.07 * Math.sin(q * 6.5 + Math.sin(th * 7) * 0.6) * suave(0, 0.2, t),
          esp: (th, phi, d) => comChapeu ? 1.045 : 1.08 + 0.035 * cima(d) + 0.04 * sino(d.x - 0.2, 0.35) * suave(0.2, 0.8, d.z) * suave(0, 0.5, d.y) });
        break;
      }
      case 'coque': {
        const L = curva([[0, 54], [38, 58], ...LADOS_CURTOS]);
        casca('', { linha: th => L(th) * G2, esp: (th, phi, d) => comChapeu ? 1.035 : 1.055 + 0.02 * cima(d) });
        if (comChapeu) coque('c', [0, -0.1, -1], 1.22, 0.36);
        else coque('c', [0, 0.92, -0.42], 1.24, 0.44);
        break;
      }
      case 'coques': {
        const L = curva([[0, 64], [38, 67], ...LADOS_CURTOS]), F = franja(28, 6, -45, 45);
        casca('', { linha: th => L(th) * G2 + F(th),
          esp: (th, phi, d) => (comChapeu ? 1.035 : 1.055 + 0.02 * cima(d)) - risca(d, 0, suave(-0.5, -0.1, d.z)) });
        for (const lado of [1, -1]) {
          if (comChapeu) coque('c' + lado, [lado * 0.9, -0.1, -0.55], 1.18, 0.3);
          else coque('c' + lado, [lado * 0.62, 0.78, -0.12], 1.2, 0.36);
        }
        break;
      }
      case 'rabo': {
        const L = curva([[0, 58], [38, 62], ...LADOS_CURTOS]), F = franja(30, 6, -45, 25, 0.1);
        casca('', { linha: th => L(th) * G2 + F(th), esp: (th, phi, d) => comChapeu ? 1.035 : 1.055 + 0.025 * cima(d) });
        const y0 = comChapeu ? -0.05 : 0.38;
        elastico(0, y0, -1.06, 0.17);
        mecha('', [[0, y0, -0.9], [0, y0 - 0.02, -1.18], [0, y0 - 0.3, -1.42], [0, y0 - 0.85, -1.44], [0, y0 - 1.35, -1.25]], [0.2, 0.26, 0.27, 0.2, 0]);
        break;
      }
      case 'chiquinhas': {
        const L = curva([[0, 66], [38, 69], ...LADOS_CURTOS]), F = franja(30, 6, -45, 45);
        casca('', { linha: th => L(th) * G2 + F(th),
          esp: (th, phi, d) => (comChapeu ? 1.035 : 1.055 + 0.02 * cima(d)) - risca(d, 0, suave(-0.5, -0.1, d.z)) });
        const y0 = comChapeu ? 0 : 0.2;
        for (const lado of [1, -1]) {
          elastico(lado * 1.12, y0, -0.32, 0.15, 0, Math.PI / 2);
          mecha('l' + lado, [[lado * 0.92, y0, -0.3], [lado * 1.16, y0, -0.32], [lado * 1.4, y0 - 0.16, -0.3], [lado * 1.52, y0 - 0.62, -0.25], [lado * 1.44, y0 - 1.08, -0.18]],
            [0.17, 0.22, 0.25, 0.18, 0]);
        }
        break;
      }
      case 'trancas': {
        const L = curva([[0, 64], [38, 67], [56, 82], [66, 96], [80, 92], [100, 100], [135, 104], [180, 110]]), F = franja(30, 6, -45, 45);
        casca('', { linha: th => L(th) * G2 + F(th),
          esp: (th, phi, d) => (comChapeu ? 1.035 : 1.055 + 0.02 * cima(d)) - risca(d, 0, suave(-0.5, -0.1, d.z)) });
        for (const lado of [1, -1]) {
          const ini = new THREE.Vector3(lado * 1.0, -0.2, -0.36), fim = new THREE.Vector3(lado * 1.12, -1.5, -0.24);
          const n = 7;
          for (let i = 0; i < n; i++) {
            const t = (i + 0.4) / n, p = ini.clone().lerp(fim, t), r = 0.2 - 0.045 * t;
            bola(r, p.x, p.y, p.z, 1, 1.5, 0.92).rotation.z = (i % 2 ? 1 : -1) * 0.55;
          }
          elastico(fim.x, fim.y - 0.04, fim.z, 0.12, Math.PI / 2);
          mecha('t' + lado, [[fim.x, fim.y - 0.02, fim.z], [fim.x * 1.01, fim.y - 0.2, fim.z], [fim.x * 1.03, fim.y - 0.4, fim.z + 0.02]], [0.1, 0.14, 0], { seg: 10, lados: 10 });
        }
        break;
      }
      case 'cacheado': {
        const L = curva([[0, 58], [40, 62], [56, 80], [66, 94], [80, 86], [100, 86], [135, 102], [180, 112]]);
        casca('', { linha: th => L(th) * G2, dobra: 0.16, esp: (th, phi, d) => comChapeu ? 1.05 : 1.1 + 0.05 * cima(d) });
        for (const [x, y, z] of CACHOS) {
          if (comChapeu && y > 0.15) continue;
          bola(0.27, x * 1.04, y * 1.0, z * 1.0);
        }
        if (!comChapeu) for (let a = -48; a <= 48; a += 16) {
          const th = a * G2, ph = 60 * G2;
          bola(0.19, Math.sin(ph) * Math.sin(th) * 1.08, Math.cos(ph) * 1.02, Math.sin(ph) * Math.cos(th) * 1.06);
        }
        break;
      }
      case 'afro': {
        const L = curva([[0, 57], [30, 60], [50, 68], [64, 92], [100, 104], [135, 116], [180, 122]]);
        const B = curva([[0, 0.3], [50, 0.34], [90, 0.62], [180, 0.7]]);   // borda de baixo bem redonda
        const c = new THREE.Vector3(0, 0.22, -0.16), cc = c.lengthSq(), rho = 1.4;
        casca('', { linha: th => L(th) * G2, dobra: B, nu: 112, na: 44,
          esp: (th, phi, d) => {
            if (comChapeu) return mistura(1.04, 1.28, suave(50 * G2, 85 * G2, phi));
            const dc = d.dot(c), t = dc + Math.sqrt(dc * dc - cc + rho * rho);
            const testa = suave(0.2, 0.85, d.z) * suave(-0.2, 0.75, d.y);   // mais baixo perto do rosto
            const fofo = 0.03 * Math.sin(d.x * 9 + 1.3) * Math.sin(d.y * 8 + 0.4) * Math.sin(d.z * 9 + 2.1) + 0.015 * Math.sin(d.x * 17) * Math.sin(d.y * 15 + 1) * Math.sin(d.z * 16 + 0.5);
            return (1 + (t - 1) * (1 - 0.45 * testa)) * (1 + fofo);
          } });
        break;
      }
    }
  }

  function acessorio(grupo) {
    const escuro = mat('#22252e', { roughness: 0.45 });
    const corA = cfg.corAcessorio || (ACESSORIO_COR[cfg.acessorio] || [])[0];
    const clara = c => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) > 200; };
    switch (cfg.acessorio) {
      case 'oculos': {
        const aro = geo('aro', () => new THREE.TorusGeometry(R * 0.25, R * 0.036, 8, 22));
        for (const lado of [1, -1]) {
          const a = malha(aro, escuro, lado * 0.098, -0.02, 0.236);
          a.rotation.y = lado * 0.3;
          grupo.add(a);
        }
        const ponte = malha(geo('ponte', () => new THREE.CylinderGeometry(0.007, 0.007, 0.075, 6)), escuro, 0, -0.012, 0.25);
        ponte.rotation.z = Math.PI / 2;
        grupo.add(ponte);
        break;
      }
      case 'escuros': {
        const lente = mat('#15161c', { roughness: 0.15, metalness: 0.4 });
        for (const lado of [1, -1]) {
          const l = malha(esferaGeo(), lente, lado * 0.098, -0.015, 0.232);
          l.scale.set(0.078, 0.056, 0.02);
          l.rotation.y = lado * 0.3;
          grupo.add(l);
        }
        const ponte = malha(geo('ponteLarga', () => new THREE.BoxGeometry(0.07, 0.016, 0.014)), lente, 0, 0.005, 0.25);
        grupo.add(ponte);
        break;
      }
      case 'fones': {
        grupo.add(malha(geo('arco', () => new THREE.TorusGeometry(R * 1.1, 0.02, 8, 24, Math.PI)), escuro));
        const concha = geo('concha', () => new THREE.CylinderGeometry(0.076, 0.076, 0.058, 18));
        const detalhe = mat('#e5533d');
        for (const lado of [1, -1]) {
          const c = malha(concha, escuro, lado * R * 1.07, -0.018, 0);
          c.rotation.z = Math.PI / 2;
          const d = malha(geo('conchaDet', () => new THREE.CylinderGeometry(0.046, 0.046, 0.065, 14)), detalhe, lado * R * 1.07, -0.018, 0);
          d.rotation.z = Math.PI / 2;
          grupo.add(c, d);
        }
        break;
      }
      case 'gatinho': {
        grupo.add(malha(geo('tiara', () => new THREE.TorusGeometry(R * 1.04, 0.014, 6, 24, Math.PI)), escuro));
        const rosa = mat('#ff9ebb');
        for (const lado of [1, -1]) {
          const o = malha(geo('orelhaGato', () => new THREE.ConeGeometry(0.062, 0.1, 4)), escuro, lado * 0.125, R * 1.0, 0);
          o.rotation.set(0, Math.PI / 4, -lado * 0.3, 'ZYX');
          const dentro = malha(geo('orelhaGatoIn', () => new THREE.ConeGeometry(0.036, 0.062, 4)), rosa, lado * 0.123, R * 0.99, 0.02);
          dentro.rotation.copy(o.rotation);
          grupo.add(o, dentro);
        }
        break;
      }
      case 'flores': {
        const aro = malha(geo('aroFlores', () => new THREE.TorusGeometry(R * 0.9, 0.012, 6, 28)), mat('#4f9a55'), 0, R * 0.5, -0.01);
        aro.rotation.x = Math.PI / 2 - 0.2;
        grupo.add(aro);
        const cores = ['#ff8fab', '#ffffff', '#ffd166', '#c8b6ff'];
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * TAU;
          const y = R * 0.5 + Math.cos(a) * R * 0.9 * Math.sin(0.2);
          const f = malha(esferaGeo(), mat(cores[i % 4]), Math.sin(a) * R * 0.9, y, -0.01 + Math.cos(a) * R * 0.9 * Math.cos(0.2));
          f.scale.set(0.036, 0.028, 0.036);
          grupo.add(f);
        }
        break;
      }
      case 'coroa': {
        const ouro = mat('#f2c230', { roughness: 0.3, metalness: 0.7 });
        const g = new THREE.Group();
        g.add(malha(geo('coroaBase', () => new THREE.CylinderGeometry(0.135, 0.125, 0.07, 16, 1, true)), ouro, 0, 0.035, 0));
        g.children[0].material.side = THREE.DoubleSide;
        const gemas = ['#e5533d', '#4a90d9', '#58b368'];
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU;
          g.add(malha(geo('coroaPonta', () => new THREE.ConeGeometry(0.03, 0.075, 4)), ouro, Math.cos(a) * 0.13, 0.1, Math.sin(a) * 0.13));
          g.add(malha(geo('gema', () => new THREE.SphereGeometry(0.014, 8, 6)), mat(gemas[i % 3], { roughness: 0.2 }), Math.cos(a + 0.52) * 0.134, 0.04, Math.sin(a + 0.52) * 0.134));
        }
        g.position.set(0, R * 0.86, -0.01);
        g.rotation.x = -0.1;
        grupo.add(g);
        break;
      }
      case 'bone': {
        const m = mat(corA);
        const copa = malha(geo('copaBone', () => new THREE.SphereGeometry(R * 1.1, 24, 12, 0, TAU, 0, Math.PI * 0.43)), m, 0, 0.014, 0);
        copa.rotation.x = -0.14;
        const aba = malha(geo('aba', () => new THREE.CylinderGeometry(R * 0.63, R * 0.63, 0.018, 20)), m, 0, R * 0.4, R * 0.93);
        aba.scale.z = 1.2;
        aba.rotation.x = 0.14;
        grupo.add(copa, aba, malha(geo('botao', () => new THREE.SphereGeometry(0.023, 8, 6)), m, 0, R * 1.1, -0.035));
        break;
      }
      case 'gorro': {
        const m = mat(corA), creme = mat(clara(corA) ? '#3a3f4b' : '#f5f1e8', { roughness: 1 });
        const copa = malha(geo('copaGorro', () => new THREE.SphereGeometry(R * 1.11, 24, 12, 0, TAU, 0, Math.PI * 0.5)), m, 0, 0.035, 0);
        copa.rotation.x = -0.2;
        const barra = malha(geo('barraGorro', () => new THREE.TorusGeometry(R * 1.08, 0.04, 8, 26)), creme, 0, 0.052, 0);
        barra.rotation.x = Math.PI / 2 - 0.2;
        grupo.add(copa, barra, malha(geo('pompom', () => new THREE.SphereGeometry(0.07, 10, 8)), creme, 0, R * 1.28, -0.058));
        break;
      }
      case 'noel': {   // gorro do Papai Noel: copa vermelha que afina e cai para o lado, barra felpuda e pompom
        const m = mat('#d62f2f', { roughness: 0.85 }), branco = mat('#fbf8f2', { roughness: 1 });
        const copa = malha(geo('copaGorro', () => new THREE.SphereGeometry(R * 1.11, 24, 12, 0, TAU, 0, Math.PI * 0.5)), m, 0, 0.035, 0);
        copa.rotation.x = -0.2;
        const barra = malha(geo('barraNoel', () => new THREE.TorusGeometry(R * 1.09, 0.052, 10, 28)), branco, 0, 0.052, 0);
        barra.rotation.x = Math.PI / 2 - 0.2;
        // A ponta: um tubo que afina, sobe e tomba para o lado direito.
        const ponta = malha(geo('pontaNoel', () => {
          const curva = new THREE.CatmullRomCurve3([new THREE.Vector3(0, R * 0.62, -0.03), new THREE.Vector3(0.03, R * 1.12, -0.05), new THREE.Vector3(0.14, R * 1.36, -0.05), new THREE.Vector3(0.27, R * 1.2, -0.03), new THREE.Vector3(0.32, R * 0.86, -0.01)]);
          const g = new THREE.TubeGeometry(curva, 20, 1, 14, false), pos = g.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3();
          for (let i = 0; i <= 20; i++) {
            curva.getPoint(i / 20, c);
            const r = R * 0.8 * Math.pow(1 - i / 20, 1.15) + 0.028;
            for (let j = 0; j <= 14; j++) { const k = i * 15 + j; v.fromBufferAttribute(pos, k).sub(c).multiplyScalar(r).add(c); pos.setXYZ(k, v.x, v.y, v.z); }
          }
          g.computeVertexNormals();
          return g;
        }), m);
        grupo.add(copa, ponta, barra, malha(geo('pompomNoel', () => new THREE.SphereGeometry(0.062, 12, 10)), branco, 0.322, R * 0.8, -0.01));
        break;
      }
      case 'chapeu': {
        const palha = mat('#e8cf8a', { roughness: 1 });
        const g = new THREE.Group();
        g.add(malha(geo('abaChapeu', () => new THREE.CylinderGeometry(R * 1.72, R * 1.72, 0.02, 28)), palha, 0, R * 0.58, 0));
        g.add(malha(geo('copaChapeu', () => new THREE.CylinderGeometry(R * 0.79, R * 0.95, R * 0.65, 22)), palha, 0, R * 0.93, 0));
        g.add(malha(geo('fita', () => new THREE.CylinderGeometry(R * 0.965, R * 0.975, R * 0.19, 22)), mat(corA), 0, R * 0.72, 0));
        g.rotation.x = -0.12;
        grupo.add(g);
        break;
      }
      case 'sombrero': {   // aba larga que sobe na borda, copa alta, bordado e bolinhas douradas
        const m = mat(corA, { roughness: 0.85, side: THREE.DoubleSide }), ouro = mat('#f2c230', { roughness: 0.45 }), creme = mat('#fff1d0', { roughness: 0.9 });
        const g = new THREE.Group(), perfil = (nome, pts, n = 36) => geo(nome, () => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x * R, y * R)), n));
        g.add(malha(perfil('somAba', [[0.86, 0.64], [1.25, 0.55], [1.6, 0.56], [1.86, 0.7], [1.98, 0.94]]), m));
        g.add(malha(perfil('somCopa', [[0.98, 0.6], [0.88, 0.95], [0.66, 1.42], [0.46, 1.66], [0.2, 1.74], [0, 1.72]], 26), m));
        g.add(malha(geo('somFita', () => new THREE.CylinderGeometry(R * 0.9, R * 0.985, R * 0.2, 26)), creme, 0, R * 0.73, 0));
        const borda = malha(geo('somBorda', () => new THREE.TorusGeometry(R * 1.98, R * 0.045, 7, 40)), ouro, 0, R * 0.95, 0);
        borda.rotation.x = Math.PI / 2;
        g.add(borda);
        for (let i = 0; i < 12; i++) {
          const a = i / 12 * TAU, z = malha(geo('somZigue', () => new THREE.OctahedronGeometry(R * 0.1).scale(1, 0.35, 1)), i % 2 ? creme : ouro, Math.sin(a) * R * 1.45, R * 0.575, Math.cos(a) * R * 1.45);
          z.rotation.y = a;
          g.add(z, malha(geo('somBola', () => new THREE.SphereGeometry(R * 0.055, 8, 6)), i % 2 ? ouro : m, Math.sin(a) * R * 0.955, R * 0.73, Math.cos(a) * R * 0.955));
        }
        g.rotation.x = -0.15;
        grupo.add(g);
        break;
      }
      case 'tango': {   // feltro de aba caída na frente, copa com vinco, fita e uma rosa
        const m = mat(corA, { roughness: 0.9, side: THREE.DoubleSide }), fita = mat(clara(corA) ? '#2c2f3a' : '#c8323c', { roughness: 0.55 });
        const g = new THREE.Group();
        g.add(malha(geo('tangoAba', () => {
          const q = new THREE.LatheGeometry([[0.9, 0.56], [1.2, 0.53], [1.5, 0.6]].map(([x, y]) => new THREE.Vector2(x * R, y * R)), 36), p = q.attributes.position;
          for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.max(0, Math.hypot(x, z) / R - 0.9); p.setY(i, p.getY(i) - Math.max(0, z / R) * d * 0.32 * R + Math.max(0, -z / R) * d * 0.16 * R); }
          q.computeVertexNormals();
          return q;
        }), m));
        g.add(malha(geo('tangoCopa', () => {
          const q = new THREE.LatheGeometry([[0.99, 0.54], [0.95, 0.85], [0.86, 1.2], [0.7, 1.34], [0.4, 1.36], [0, 1.34]].map(([x, y]) => new THREE.Vector2(x * R, y * R)), 30), p = q.attributes.position;
          for (let i = 0; i < p.count; i++) {   // o vinco no meio e os dois beliscões na frente
            const x = p.getX(i) / R, y = p.getY(i) / R, z = p.getZ(i) / R, k = Math.max(0, Math.min(1, (y - 0.8) / 0.5));
            p.setXYZ(i, x * (1 - 0.3 * k * Math.max(0, z)) * R, (y - k * 0.24 * Math.exp(-x * x * 14)) * R, z * R);
          }
          q.computeVertexNormals();
          return q;
        }), m));
        g.add(malha(geo('tangoFita', () => new THREE.CylinderGeometry(R * 0.955, R * 1.005, R * 0.2, 28, 1, true)), fita, 0, R * 0.68, 0));
        const rosa = mat('#e23a48', { roughness: 0.6 }), verde = mat('#3f8a4a', { roughness: 0.8 }), flor = new THREE.Group();
        for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, p = malha(esferaGeo(), rosa, Math.cos(a) * 0.02, Math.sin(a) * 0.02, 0); p.scale.set(0.021, 0.021, 0.013); flor.add(p); }
        const miolo = malha(esferaGeo(), mat('#b01f2e', { roughness: 0.6 }), 0, 0, 0.009);
        miolo.scale.set(0.015, 0.015, 0.012);
        flor.add(miolo);
        for (const s of [-1, 1]) { const f = malha(esferaGeo(), verde, s * 0.036, -0.022, -0.006); f.scale.set(0.024, 0.011, 0.006); f.rotation.z = s * -0.5; flor.add(f); }
        flor.position.set(R * 0.74, R * 0.71, R * 0.72);
        flor.rotation.y = 0.8;
        g.add(flor);
        g.rotation.set(-0.06, 0, -0.1);
        grupo.add(g);
        break;
      }
      case 'escafandro': {   // esfera de latão com a janela redonda aberta para o rosto
        const latao = mat('#d9a441', { roughness: 0.32, metalness: 0.45, side: THREE.DoubleSide }), escurinho = mat('#a87524', { roughness: 0.4, metalness: 0.45 }), RE = R * 1.44, AB = 0.84;
        const casco = malha(geo('escaCasco', () => new THREE.SphereGeometry(RE, 32, 20, 0, TAU, AB, Math.PI - AB).rotateX(Math.PI / 2)), latao, 0, 0.02, 0);
        const zJ = Math.cos(AB) * RE, rJ = Math.sin(AB) * RE;
        grupo.add(casco, malha(geo('escaAro', () => new THREE.TorusGeometry(rJ, R * 0.09, 10, 34)), escurinho, 0, 0.02, zJ));
        for (let i = 0; i < 10; i++) { const a = (i + 0.5) / 10 * TAU; grupo.add(malha(geo('escaRebite', () => new THREE.SphereGeometry(R * 0.055, 8, 6)), latao, Math.cos(a) * rJ, 0.02 + Math.sin(a) * rJ, zJ + R * 0.08)); }
        const vidro = new THREE.Mesh(geo('escaVidro', () => new THREE.SphereGeometry(RE * 0.99, 26, 8, 0, TAU, 0, AB).rotateX(Math.PI / 2)), mat('#d6f4ff', { transparent: true, opacity: 0.17, roughness: 0.05, depthWrite: false }));
        vidro.position.y = 0.02;
        vidro.renderOrder = 3;
        grupo.add(vidro);
        const lente = mat('#5fb4cf', { roughness: 0.1 });
        for (const s of [-1, 1]) {   // janelinhas dos lados
          const aro = malha(geo('escaAro2', () => new THREE.TorusGeometry(R * 0.34, R * 0.07, 8, 22)), escurinho, s * RE * 0.98, 0.04, -R * 0.12), l = malha(geo('escaLente', () => new THREE.CylinderGeometry(R * 0.33, R * 0.33, R * 0.05, 20)), lente, s * RE * 0.98, 0.04, -R * 0.12);
          aro.rotation.y = Math.PI / 2;
          l.rotation.z = Math.PI / 2;
          grupo.add(aro, l);
        }
        const gola = malha(geo('escaGola', () => new THREE.CylinderGeometry(R * 0.98, R * 1.12, R * 0.2, 26)), escurinho, 0, -R * 1.14, 0);
        grupo.add(gola, malha(geo('escaTopo', () => new THREE.CylinderGeometry(R * 0.13, R * 0.18, R * 0.2, 12)), escurinho, 0, RE + 0.035, 0));
        break;
      }
      case 'mago': {
        const roxo = mat(corA);
        const g = new THREE.Group();
        g.add(malha(geo('abaMago', () => new THREE.CylinderGeometry(R * 1.45, R * 1.5, 0.022, 28)), roxo, 0, R * 0.6, 0));
        const cone = malha(geo('coneMago', () => new THREE.ConeGeometry(R * 0.92, R * 1.9, 20)), roxo, 0, R * 1.52, 0);
        g.add(cone);
        g.add(malha(geo('fitaMago', () => new THREE.CylinderGeometry(R * 0.9, R * 0.93, R * 0.16, 20)), mat('#f2c230', { roughness: 0.4 }), 0, R * 0.7, 0));
        const estrela = mat('#ffe27a', { roughness: 0.4, emissive: '#b98a10', emissiveIntensity: 0.4 });
        for (const [a, h] of [[0.6, 1.0], [2.4, 1.35], [4.3, 1.1], [5.3, 1.7]]) {
          const raio = R * 0.92 * (1 - (h - 0.57) / 1.9) + 0.004;
          g.add(malha(geo('estrela', () => new THREE.OctahedronGeometry(0.02)), estrela, Math.sin(a) * raio, R * h, Math.cos(a) * raio));
        }
        g.rotation.x = -0.16;
        grupo.add(g);
        break;
      }
      case 'astronauta': {
        const bolha = new THREE.Mesh(geo('bolha', () => new THREE.SphereGeometry(R * 1.5, 28, 18)),
          mat('#cfeaff', { transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.2, depthWrite: false }));
        bolha.position.y = 0.03;
        bolha.renderOrder = 3;
        grupo.add(bolha);
        const gola = malha(geo('gola', () => new THREE.TorusGeometry(R * 0.92, 0.045, 10, 26)), mat('#f1f3f6', { roughness: 0.5 }), 0, -R * 1.02, 0);
        gola.rotation.x = Math.PI / 2;
        grupo.add(gola);
        grupo.add(malha(geo('antena', () => new THREE.CylinderGeometry(0.006, 0.006, 0.12, 6)), mat('#aab2bd'), R * 1.15, R * 1.2, -0.05));
        grupo.add(malha(geo('antenaBola', () => new THREE.SphereGeometry(0.02, 8, 6)), mat('#e5533d'), R * 1.15, R * 1.2 + 0.07, -0.05));
        break;
      }
    }
  }

  function olho(lado, m) {
    const g = new THREE.Group();
    g.position.set(lado * 0.098, -0.02, 0.222);
    g.rotation.y = lado * 0.3;
    const tam = TAM_OLHO[cfg.olhos];
    const globo = new THREE.Group();
    g.add(globo);
    if (cfg.olhos === 'feliz') {
      const arco = new THREE.Mesh(geo('olhoFeliz', () => new THREE.TorusGeometry(0.032, 0.0095, 6, 14, Math.PI)), m.iris);
      arco.position.z = 0.008;
      globo.add(arco);
    } else {
      // O olho inteiro leva a cor escolhida; a pupila é um tom mais escuro dela.
      const contorno = new THREE.Mesh(esferaGeo(), m.contorno);
      contorno.scale.set(0.0425 * tam[0], 0.0425 * tam[1], 0.011);
      contorno.position.z = -0.002;
      const iris = new THREE.Mesh(esferaGeo(), m.iris);
      iris.scale.set(0.038 * tam[0], 0.038 * tam[1], 0.014);
      globo.add(contorno, iris);
      if (cfg.olhos !== 'pontinho') {
        const pupila = new THREE.Mesh(esferaGeo(), m.pupila);
        pupila.scale.set(0.018 * tam[0], 0.02 * tam[1], 0.012);
        pupila.position.z = 0.0065;
        globo.add(pupila);
      }
      const brilho = new THREE.Mesh(geo('brilho', () => new THREE.SphereGeometry(0.009, 8, 6)), m.brilho);
      brilho.position.set(0.012 * tam[0], 0.016 * tam[1], 0.016);
      if (cfg.olhos === 'pontinho') brilho.scale.setScalar(0.6);
      globo.add(brilho);
      if (cfg.olhos === 'brilho' || cfg.olhos === 'grande') {
        const b2 = new THREE.Mesh(geo('brilho2', () => new THREE.SphereGeometry(0.005, 6, 5)), m.brilho);
        b2.position.set(-0.012 * tam[0], -0.014 * tam[1], 0.016);
        globo.add(b2);
      }
      if (cfg.olhos === 'amendoado') globo.rotation.z = lado * 0.2;
      if (cfg.olhos === 'cilios') {
        for (const [dx, rz] of [[0.03, -0.75], [0.04, -1.15]]) {
          const c = new THREE.Mesh(geo('cilio', () => new THREE.CapsuleGeometry(0.0045, 0.022, 3, 6)), m.escuro);
          c.position.set(lado * dx, 0.04 - (dx - 0.03) * 1.6, 0.004);
          c.rotation.z = lado * rz;
          g.add(c);
        }
      }
    }
    // Maquiagem dos olhos
    if (m.sombra) {
      const s = new THREE.Mesh(esferaGeo(), m.sombra);
      s.scale.set(0.047 * tam[0], 0.05 * Math.max(0.9, tam[1]), 0.008);
      s.position.set(0, 0.014, -0.007);
      g.add(s);
    }
    if (m.delineado) {
      const c = new THREE.Mesh(geo('cilio', () => new THREE.CapsuleGeometry(0.0045, 0.022, 3, 6)), m.escuro);
      c.position.set(lado * (0.034 * tam[0] + 0.01), 0.012, 0.004);
      c.rotation.z = lado * -1.2;
      c.scale.set(1.5, 1.2, 1);
      g.add(c);
    }
    // Pálpebra: aparece nos olhos sonolentos e com o chá tranquilizante.
    const palpebra = new THREE.Mesh(geo('palpebra', () => new THREE.SphereGeometry(1, 14, 8, 0, TAU, 0, Math.PI / 2)), m.pele);
    palpebra.scale.set(0.045 * tam[0], 0.045 * tam[1], 0.02);
    palpebra.position.set(0, 0.004, 0.003);
    palpebra.visible = false;
    g.add(palpebra);
    return { g, globo, palpebra, tam };
  }

  // Barba, bigode, costeletas e cavanhaque, na cor do cabelo.
  function barba(g, m) {
    const E = (x, y, z, sx, sy, sz, rz = 0) => {
      const e = malha(esferaGeo(), m, x, y, z);
      e.scale.set(sx, sy, sz);
      e.rotation.z = rz;
      g.add(e);
      return e;
    };
    // Casca sobre a parte de baixo do rosto: raio (em R), de que altura começa e quanto desce.
    const queixo = (raio, de, tam, mm = m, larg = 0.8) => {
      const s = malha(geo('queixo' + raio + de + tam + larg, () => new THREE.SphereGeometry(R * raio, 22, 10, Math.PI * (0.5 - larg / 2), Math.PI * larg, Math.PI * de, Math.PI * tam)), mm);
      s.scale.set(1.05, 0.95, 0.99);
      g.add(s);
    };
    const bigode = (t = 1) => { for (const l of [1, -1]) E(l * 0.03 * t, -0.071, 0.238, 0.034 * t, 0.0125, 0.013, -l * 0.28); };
    const costeletas = (t = 1) => { for (const l of [1, -1]) E(l * 0.236, -0.05 - 0.03 * t, 0.075, 0.018, 0.06 * t, 0.038); };
    const cavanhaque = () => E(0, -0.19, 0.158, 0.07, 0.052, 0.045);
    const mosca = () => E(0, -0.137, 0.203, 0.017, 0.022, 0.012);
    switch (cfg.barba) {
      case 'rala':
        queixo(1.012, 0.6, 0.4, mat(cfg.corCabelo, { transparent: true, opacity: 0.4, roughness: 1, depthWrite: false }), 0.86);
        break;
      case 'cheia': queixo(1.035, 0.68, 0.32); break;
      case 'completa':
        queixo(1.035, 0.68, 0.32); bigode(1.15);
        for (const l of [1, -1]) E(l * 0.068, -0.103, 0.218, 0.015, 0.034, 0.012, l * 0.22);
        break;
      case 'longa': queixo(1.04, 0.66, 0.34); E(0, -0.27, 0.105, 0.105, 0.11, 0.075); bigode(1.2); break;
      case 'contorno': queixo(1.03, 0.76, 0.1, m, 0.9); costeletas(1.35); break;
      case 'cavanhaque': cavanhaque(); break;
      case 'vandyke': cavanhaque(); mosca(); bigode(1.1); break;
      case 'bigode': bigode(1.25); break;
      case 'guidao':
        bigode(1.3);
        for (const l of [1, -1]) E(l * 0.086, -0.06, 0.222, 0.012, 0.013, 0.01);
        break;
      case 'costeletas': costeletas(1.15); break;
      case 'suicas':
        costeletas(1.25); bigode(1.25);
        for (const l of [1, -1]) E(l * 0.17, -0.12, 0.135, 0.055, 0.05, 0.036);
        break;
      case 'mosca': mosca(); break;
    }
  }

  // Relógio ou pulseira no pulso esquerdo; o mostrador fica virado para fora e para a frente.
  function pulseira(pai, raio) {
    const b = new THREE.Group();
    b.position.y = -0.118;
    b.rotation.y = -Math.PI / 4;
    const R0 = raio + 0.004;
    const aro = (c, tubo, y, extra) => {
      const t = malha(geo('aroPulso', () => new THREE.TorusGeometry(1, 0.16, 6, 20)), mat(c, extra), 0, y, 0);
      t.rotation.x = Math.PI / 2;
      t.scale.set(R0, R0, tubo / 0.16);
      b.add(t);
    };
    const faixa = (c, alt, extra) => {
      const f = malha(geo('faixaPulso', () => new THREE.CylinderGeometry(1, 1, 1, 18, 1, true)), mat(c, Object.assign({ side: THREE.DoubleSide }, extra)));
      f.scale.set(R0 + 0.002, alt, R0 + 0.002);
      b.add(f);
    };
    const mostrador = (r, cCaixa, cFace, extra) => {
      const cx = malha(cilindroGeo(), mat(cCaixa, extra), 0, 0, R0 + 0.004);
      cx.rotation.x = Math.PI / 2;
      cx.scale.set(r, 0.012, r);
      const fc = malha(cilindroGeo(), mat(cFace, { roughness: 0.3 }), 0, 0, R0 + 0.0065);
      fc.rotation.x = Math.PI / 2;
      fc.scale.set(r * 0.78, 0.009, r * 0.78);
      b.add(cx, fc);
    };
    const tela = (l, a, cCaixa, cTela, acesa) => {
      const cx = malha(caixaGeo(), mat(cCaixa, { roughness: 0.4 }), 0, 0, R0 + 0.004);
      cx.scale.set(l, a, 0.012);
      const t = malha(caixaGeo(), mat(cTela, acesa ? { emissive: cTela, emissiveIntensity: 0.7, roughness: 0.3 } : { roughness: 0.3 }), 0, 0, R0 + 0.0052);
      t.scale.set(l * 0.78, a * 0.72, 0.012);
      b.add(cx, t);
    };
    const contas = (cores, n, r, extra) => {
      const ms = cores.map(c => mat(c, extra));
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        const e = malha(esferaGeo(), ms[i % ms.length], Math.sin(a) * (R0 + 0.002), 0, Math.cos(a) * (R0 + 0.002));
        e.scale.setScalar(r);
        b.add(e);
      }
    };
    switch (cfg.pulso) {
      case 'pul_relogio': faixa('#6b4a33', 0.016); mostrador(0.021, '#c9ccd3', '#f7f3ea', { metalness: 0.6, roughness: 0.35 }); break;
      case 'pul_digital': faixa('#22252e', 0.02); tela(0.036, 0.026, '#22252e', '#a9cfa6'); break;
      case 'pul_micanga': contas(['#e5533d', '#f4d35e', '#58b368', '#4a90d9', '#b565d9', '#ff8fab'], 12, 0.0085); break;
      case 'pul_couro': faixa('#7a4a2b', 0.028); mostrador(0.007, '#d9c58a', '#d9c58a', { metalness: 0.6, roughness: 0.3 }); break;
      case 'pul_amizade': aro('#e5533d', 0.006, 0.011); aro('#f4d35e', 0.006, 0); aro('#4a90d9', 0.006, -0.011); break;
      case 'pul_smart': faixa('#2b2e38', 0.02); tela(0.032, 0.037, '#15161c', '#35d0e0', true); break;
      case 'pul_ouro': aro('#f2c230', 0.009, 0, { metalness: 0.75, roughness: 0.25 }); break;
      case 'pul_esportivo': faixa('#f2762e', 0.024); mostrador(0.027, '#22252e', '#f2762e'); mostrador(0.02, '#22252e', '#3a3f4b'); break;
      case 'pul_perolas': contas(['#fbf7ee'], 13, 0.008, { roughness: 0.22 }); break;
      case 'pul_chique': {
        const ouro = { metalness: 0.8, roughness: 0.22 };
        faixa('#e0b23a', 0.02, ouro);
        mostrador(0.025, '#f2c230', '#1f4f9c', ouro);
        const coroa = malha(esferaGeo(), mat('#f2c230', ouro), 0.027, 0, R0 + 0.004);
        coroa.scale.setScalar(0.005);
        b.add(coroa);
        break;
      }
    }
    pai.add(b);
  }

  function montar() {
    raiz.traverse(o => { if (o.userData.propria && o.geometry) o.geometry.dispose(); });
    const guardados = p ? [p.d.mao, p.e.mao, p.frente, p.ombroPet, p.chao].map(a => a.children.slice()) : null;
    raiz.clear();
    mats.forEach(m => m.dispose());
    mats = [];
    texs.forEach(t => t.dispose());
    texs = [];

    const v = resolverRoupa(cfg);
    // Corpo: f = quanto é gordo, m = quanto é musculoso (0..1); h = altura (-1..1).
    const f = Math.max(0, cfg.corpo), m = Math.max(0, -cfg.corpo), h = cfg.altura;
    const Lp = 1 + 0.22 * h, Lt = 1 + 0.1 * h;       // pernas e tronco mais compridos ou mais curtos
    ku = 1 + 0.05 * h;
    hQ = 0.325 * Lp + 0.035;
    abre = 0.12 * f + 0.1 * m;
    const sx = 1.08 + 0.26 * f + 0.14 * m, sz = 0.92 + 0.42 * f + 0.06 * m;   // largura e fundura do tronco
    const eQ = 1 + 0.24 * f;                                                  // cintura
    const fundo = 0.15 * sz - 0.022 * f;                                      // onde ficam as costas
    const eS = 1 + 0.5 * m + 0.28 * f;
    const ombroX = 0.2 + 0.04 * m + 0.045 * f;
    const eC = 1 + 0.32 * f + 0.22 * m, eK = 1 + 0.16 * f + 0.15 * m;
    const sepQ = 0.082 + 0.02 * f + 0.008 * m;
    const cabY = 0.39 * Lt + 0.21, yG = 0.39 * Lt - 0.026;
    const sxC = 1.05 + 0.03 * f;
    topo = (hQ + cabY + 0.26) * ku;

    const tecido = { roughness: v.liso ? 0.42 : 0.8 };
    const mPele = mat(cfg.pele);
    const mCabelo = cfg.cabelo === 'raspado' ? matCabelo(misturar(cfg.corCabelo, cfg.pele, 0.3), 'raspado')
      : matCabelo(cfg.corCabelo, cfg.cabelo === 'afro' || cfg.cabelo === 'cacheado' ? 'cachos' : 'fios');
    const mBarba = cfg.cabelo === 'raspado' ? matCabelo(cfg.corCabelo, 'fios') : mCabelo;
    const mTorso = v.torso.pintar ? matTex('torso', v.torso.cor, v.torso.pintar, v.torso.paleta, tecido) : mat(v.torso.cor, tecido);
    const mManga = mat(v.corManga, tecido);
    const mPernaLisa = mat(v.corPerna);
    const mPerna = v.pintarPerna ? matTex('perna', v.corPerna, v.pintarPerna, v.paletaPerna) : mPernaLisa;
    const mAnel = v.anel ? mat(v.anel) : null;
    const mSapato = mat('#2f3340');
    const mSola = mat('#1c1e26', { roughness: 0.9 });
    const comChapeu = CHAPEUS.includes(cfg.acessorio);

    // Braços e pernas inteiriços: cada parte começa e termina numa esfera centrada na junta,
    // então dobrar ombro, cotovelo, quadril ou joelho não mostra emenda nem "bolinha" de articulação.
    const propria = o => { o.userData.propria = true; return o; };
    const eAb = 1 + 0.3 * m + 0.18 * f;
    const comManga = v.manga !== 'sem';
    const rOmbro = (comManga ? 0.054 : 0.05) * eS, rCotovelo = (comManga ? 0.046 : 0.043) * eAb, rPulso = 0.036 * eAb;
    const mSup = comManga ? mManga : mPele, mAnte = v.manga === 'longa' ? mManga : mPele;
    const rAnte = rCotovelo * (mAnte === mSup ? 0.995 : 0.96);   // um pouco menor: a peça de cima cobre a junta
    const raioAnte = y => mistura(rAnte, rPulso, Math.min(1, Math.max(0, -y / 0.1)));
    const braco = lado => {
      const ombro = new THREE.Group();
      ombro.position.set(lado * ombroX, 0.31 * Lt, 0);
      ombro.add(propria(malha(membroGeo(rOmbro, rCotovelo, 0.15), mSup)));
      const cotovelo = new THREE.Group();
      cotovelo.position.y = -0.15;
      const ante = v.larga ? membroGeo(rCotovelo * 1.03, 0.064 * eAb, 0.075)
        : membroGeo(rAnte, v.manga === 'longa' ? rPulso * 1.1 : rPulso, 0.1);
      cotovelo.add(propria(malha(ante, mAnte)));
      // Mão de luva: palma achatada, os quatro dedos juntos e o polegar para a frente.
      const palma = malha(geo('mao', () => new THREE.SphereGeometry(0.052, 16, 12)), mPele, 0, -0.15, 0);
      palma.scale.set(0.8, 1, 1.02);
      const dedos = malha(geo('dedos', () => new THREE.CapsuleGeometry(0.03, 0.026, 4, 10)), mPele, 0, -0.186, 0.002);
      dedos.scale.set(0.8, 1, 1.35);
      const polegar = malha(geo('polegar', () => new THREE.CapsuleGeometry(0.0165, 0.024, 4, 8)), mPele, -lado * 0.008, -0.162, 0.05);
      polegar.rotation.x = -0.75;
      cotovelo.add(palma, dedos, polegar);
      const mao = new THREE.Group();   // âncora para o que a mão segura
      mao.position.set(0, -0.165, 0.02);
      cotovelo.add(mao);
      ombro.add(cotovelo);
      return { ombro, cotovelo, mao };
    };

    const perna = lado => {
      const quadril = new THREE.Group();
      quadril.position.set(lado * sepQ, 0, 0);
      const coberta = v.pernas === 'calca' || v.pernas === 'bermuda';
      const mCoxa = coberta ? mPerna : mPele;
      const mCanela = v.pernas === 'calca' ? (v.soCoxa ? mPernaLisa : mPerna) : mPele;
      const rJoelho = 0.061 * eK;
      quadril.add(propria(malha(membroGeo(0.074 * eC, rJoelho, 0.16 * Lp), mCoxa)));
      if (v.pernas === 'short' || v.pernas === 'pele') {       // short curto (também por baixo das saias)
        const s = malha(geo('short', () => new THREE.CylinderGeometry(0.079, 0.085, 0.09, 14)), v.pernas === 'short' ? mPerna : mPernaLisa, 0, -0.035, 0);
        s.scale.set(eC, 1, eC);
        quadril.add(s);
      }
      if (v.pernas === 'bermuda') {
        const s = malha(geo('barraBermuda', () => new THREE.CylinderGeometry(0.076, 0.081, 0.05, 14)), mPernaLisa, 0, -0.13 * Lp, 0);
        s.scale.set(eC, 1, eC);
        quadril.add(s);
      }
      if (v.bolsos) quadril.add(malha(geo('bolso', () => new THREE.BoxGeometry(0.03, 0.06, 0.075)), mPernaLisa, lado * 0.066 * eC, -0.085 * Lp, 0));
      const joelho = new THREE.Group();
      joelho.position.y = -0.16 * Lp;
      const mesmaCor = (mCoxa === mPele) === (mCanela === mPele);
      joelho.add(propria(malha(membroGeo(rJoelho * (mesmaCor ? 0.995 : 0.96), 0.05 * eK, 0.115 * Lp), mCanela)));
      if (v.pernas === 'calca' && v.sino) joelho.add(malha(geo('sino', () => new THREE.CylinderGeometry(0.058, 0.092, 0.1, 14)), mPernaLisa, 0, -0.1 * Lp, 0));
      if (v.pernas === 'calca' && mAnel) {
        const s = malha(geo('anelPerna', () => new THREE.CylinderGeometry(0.057, 0.057, 0.028, 14)), mAnel, 0, -0.108 * Lp, 0);
        s.scale.set(eK, 1, eK);
        joelho.add(s);
      }
      // Sapato: corpo, biqueira arredondada na frente e sola mais escura.
      const pe = malha(esferaGeo(), mSapato, 0, -0.165 * Lp, 0.03);
      pe.scale.set(0.068, 0.05, 0.1);
      const bico = malha(esferaGeo(), mSapato, 0, -0.172 * Lp, 0.085);
      bico.scale.set(0.062, 0.04, 0.062);
      const sola = malha(geo('sola', () => new THREE.CylinderGeometry(1, 1, 1, 20)), mSola, 0, -0.165 * Lp - 0.041, 0.04);
      sola.scale.set(0.07, 0.02, 0.118);
      joelho.add(pe, bico, sola);
      quadril.add(joelho);
      return { quadril, joelho };
    };

    const chao = new THREE.Group();       // âncora para o que fica no chão, junto dos pés
    raiz.add(chao);
    const corpo = new THREE.Group();
    corpo.position.y = hQ;
    raiz.add(corpo);
    const pd = perna(1), pe = perna(-1);
    corpo.add(pd.quadril, pe.quadril);

    // Saia: presa ao quadril, acompanha as coxas quando senta.
    let saia = null;
    if (v.saia) {
      const sv = v.saia, rT = 0.166 * eQ, rB = sv.raio * (1 + 0.22 * f + 0.04 * m);
      const gS = new THREE.Group();
      gS.position.y = 0.035;
      const lados = { side: THREE.DoubleSide };
      if (sv.tutu) {
        const mT = mat(sv.cor, Object.assign({ transparent: true, opacity: 0.82, roughness: 1 }, lados));
        for (let i = 0; i < 3; i++) {
          const c = malha(new THREE.CylinderGeometry(rT, rB * (1 - i * 0.11), sv.comp * (1 - i * 0.14), 22, 1, true), mT, 0, -sv.comp * (1 - i * 0.14) / 2 - i * 0.004, 0);
          c.userData.propria = true;
          gS.add(c);
        }
      } else {
        const mS = sv.pintar ? matTex('saia', sv.cor, sv.pintar, sv.paleta, lados) : mat(sv.cor, lados);
        const c = malha(new THREE.CylinderGeometry(rT, rB, sv.comp, 24, 1, true), mS, 0, -sv.comp / 2, 0);
        c.userData.propria = true;
        gS.add(c);
      }
      corpo.add(gS);
      saia = { g: gS, comp: sv.comp };
    }

    // Tronco: gira no quadril para inclinar
    const tronco = new THREE.Group();
    corpo.add(tronco);
    const torso = malha(geo('torso', () => alturaLinear(new THREE.CapsuleGeometry(0.15, 0.11, 6, 16))), mTorso, 0, 0.185 * Lt, 0.022 * f);
    torso.scale.set(sx, Lt, sz);
    tronco.add(torso);
    const barra = malha(geo('barraCamisa', () => new THREE.CylinderGeometry(0.158, 0.172, 0.085, 18)), mat(v.barra, tecido), 0, 0.04, 0.012 * f);
    barra.scale.set(eQ, 1, 0.9 * (1 + 0.36 * f));
    tronco.add(barra);

    // Gola
    if (v.gola === 'polo') {
      const g = malha(geo('golaPolo', () => new THREE.TorusGeometry(0.098, 0.024, 6, 18, Math.PI * 1.68)), mat(v.corGola, tecido), 0, yG, 0);
      g.rotation.set(-Math.PI / 2, 0, Math.PI * 1.66);
      g.scale.z = 1.5;
      tronco.add(g);
    } else if (v.gola === 'alta') {
      const g = malha(cilindroGeo(), mat(v.corGola, tecido), 0, yG + 0.012, 0);
      g.scale.set(0.094, 0.056, 0.094);
      tronco.add(g);
    } else if (v.gola === 'capuz') {
      const mG = mat(v.corGola, tecido);
      const g = malha(geo('golaCapuz', () => new THREE.TorusGeometry(0.1, 0.03, 8, 18)), mG, 0, yG, 0);
      g.rotation.x = Math.PI / 2;
      const capuz = malha(esferaGeo(), mG, 0, yG - 0.018, -0.125);
      capuz.scale.set(0.12, 0.082, 0.07);
      tronco.add(g, capuz);
    }

    // Peças especiais dos trajes
    if (v.extra === 'capa') {
      const c = malha(new THREE.CylinderGeometry(0.125, 0.27, 0.46, 14, 1, true, Math.PI - 1.2, 2.4), mat(v.corExtra, { side: THREE.DoubleSide }), 0, yG - 0.225, -0.01);
      c.userData.propria = true;
      tronco.add(c);
    } else if (v.extra === 'dino') {
      const mD = mat(v.torso.cor), mE = mat(v.corExtra);
      const rabo = malha(geo('raboDino', () => new THREE.ConeGeometry(0.075, 0.3, 10)), mD, 0, 0, -fundo - 0.09);
      rabo.rotation.x = -Math.PI / 2 - 0.45;
      corpo.add(rabo);
      for (let i = 0; i < 3; i++) {
        const e = malha(geo('espinho', () => new THREE.ConeGeometry(0.032, 0.075, 4)), mE, 0, (0.09 + i * 0.085) * Lt, -fundo - 0.014 + i * 0.006);
        e.rotation.x = -1.25;
        tronco.add(e);
      }
      const capuz = malha(esferaGeo(), mD, 0, yG - 0.02, -0.13);
      capuz.scale.set(0.125, 0.085, 0.075);
      tronco.add(capuz);
    } else if (v.extra === 'mochila') {
      const cx = malha(caixaGeo(), mat('#dfe4ea', { roughness: 0.6 }), 0, 0.2 * Lt, -fundo - 0.045);
      cx.scale.set(0.22, 0.25, 0.11);
      const faixa = malha(caixaGeo(), mat(v.torso.paleta.b), 0, 0.29 * Lt, -fundo - 0.046);
      faixa.scale.set(0.224, 0.03, 0.114);
      tronco.add(cx, faixa);
      const mTubo = mat('#aab2bd', { metalness: 0.5, roughness: 0.4 });
      for (const l of [1, -1]) {
        const t = malha(cilindroGeo(), mTubo, l * 0.055, 0.2 * Lt, -fundo - 0.105);
        t.scale.set(0.03, 0.2, 0.03);
        tronco.add(t);
      }
    }

    const cabeca = new THREE.Group();
    cabeca.position.set(0, cabY, 0.012);
    tronco.add(cabeca);
    const cranio = malha(geo('cranio', () => new THREE.SphereGeometry(R, 30, 22)), mPele);
    cranio.scale.set(sxC, 0.95, 0.99);
    cabeca.add(cranio);
    const orelha = geo('orelha', () => new THREE.SphereGeometry(0.046, 10, 8));
    cabeca.add(malha(orelha, mPele, R * 1.02, -0.02, 0), malha(orelha, mPele, -R * 1.02, -0.02, 0));

    // Rosto
    const mk = cfg.maquiagem;
    const corSombra = { sombra: '#9a6fd0', completa: '#c97f9c', gotica: '#2b2233' }[mk];
    const mOlho = {
      iris: mat(cfg.corOlhos, { roughness: 0.35 }),
      pupila: mat(misturar(cfg.corOlhos, '#000000', 0.55), { roughness: 0.3 }),
      contorno: mat(misturar(cfg.corOlhos, '#101014', 0.72), { roughness: 0.5 }),
      brilho: mat('#ffffff', { roughness: 0.2 }),
      escuro: mat('#17171c', { roughness: 0.3 }),
      sombra: corSombra ? mat(corSombra, { roughness: 0.7 }) : null,
      delineado: mk === 'delineado' || mk === 'completa' || mk === 'gotica',
      pele: mPele
    };
    const olhos = [olho(1, mOlho), olho(-1, mOlho)];
    for (const o of olhos) cabeca.add(o.g);
    const blush = mk === 'blush' || mk === 'completa';
    const mBochecha = mat(blush ? '#ff5f86' : '#ff8f8f', { transparent: true, opacity: blush ? 0.78 : 0.5, roughness: 1, depthWrite: false });
    for (const lado of [1, -1]) {
      const bochecha = new THREE.Mesh(geo('bochecha', () => new THREE.CircleGeometry(0.036, 14)), mBochecha);
      bochecha.position.set(lado * 0.158, -0.078, 0.188);
      bochecha.rotation.y = lado * 0.68;
      if (blush) bochecha.scale.setScalar(1.22);
      cabeca.add(bochecha);
    }
    const labio = { batom: '#d2283a', completa: '#c2273f', rosa: '#f06a9b', gotica: '#3a1d33' }[mk];
    const boca = new THREE.Mesh(
      labio ? geo('bocaBatom', () => new THREE.TorusGeometry(0.03, 0.0105, 6, 14, Math.PI)) : geo('boca', () => new THREE.TorusGeometry(0.03, 0.0075, 6, 14, Math.PI)),
      mat(labio || '#8a3f33', { roughness: labio ? 0.4 : 0.8 }));
    boca.position.set(0, -0.088, 0.232);
    boca.rotation.z = Math.PI;
    cabeca.add(boca);
    // Boca aberta (bocejo): só aparece nessa hora.
    const bocejo = new THREE.Mesh(esferaGeo(), mat('#5a2622', { roughness: 0.85 }));
    bocejo.position.set(0, -0.094, 0.226);
    bocejo.scale.setScalar(0.02);   // do tamanho da boca mesmo escondida: os retratos medem a cabeça pelo que há nela
    bocejo.visible = false;
    cabeca.add(bocejo);

    // Sardas e pintas: selinhos achatados colados na curva do rosto.
    const selo = (mm, x, y, r) => {
      const k = 1 - Math.pow(x / (sxC * R), 2) - Math.pow(y / (0.95 * R), 2);
      const pos = new THREE.Vector3(x, y, 0.99 * R * Math.sqrt(Math.max(0.02, k)));
      const n = new THREE.Vector3(pos.x / (sxC * sxC), pos.y / (0.95 * 0.95), pos.z / (0.99 * 0.99)).normalize();
      const e = new THREE.Mesh(esferaGeo(), mm);
      e.position.copy(pos).addScaledVector(n, 0.0008);
      e.scale.set(r, r, 0.0035);
      e.quaternion.setFromUnitVectors(EIXO_Z, n);
      cabeca.add(e);
    };
    if (cfg.marca === 'sardas' || cfg.marca === 'sardasmuitas') {
      const mS = mat(misturar(cfg.pele, '#6b3a1e', 0.5), { roughness: 1 });
      const pts = [[0.075, -0.072], [0.105, -0.084], [0.135, -0.072], [0.162, -0.087], [0.12, -0.1]];
      if (cfg.marca === 'sardasmuitas') pts.push([0.09, -0.098], [0.148, -0.104], [0.06, -0.088], [0.178, -0.07], [0.105, -0.066], [0.14, -0.09]);
      for (const [x, y] of pts) { selo(mS, x, y, 0.006); selo(mS, -x, y - 0.002, 0.006); }
      for (const [x, y] of [[0.022, -0.064], [-0.018, -0.068], [0, -0.058]]) selo(mS, x, y, 0.0055);
    } else if (cfg.marca !== 'nenhuma') {
      const [x, y] = { pinta: [-0.15, -0.105], pintaboca: [0.052, -0.076], pintaolho: [0.14, -0.066] }[cfg.marca];
      selo(mat('#3a2418', { roughness: 0.6 }), x, y, 0.0085);
    }

    if (cfg.barba !== 'nenhuma') barba(cabeca, mBarba);
    cabelo(cabeca, mCabelo, comChapeu, sxC);
    acessorio(cabeca);

    const d = braco(1), e = braco(-1);
    tronco.add(d.ombro, e.ombro);
    // Linha dos ombros: cápsula deitada que termina dentro da esfera de cima de cada braço.
    const ombreira = propria(malha(new THREE.CapsuleGeometry(rOmbro * 0.985, ombroX * 2, 6, 20), mSup, 0, 0.31 * Lt, 0));
    ombreira.rotation.z = Math.PI / 2;
    tronco.add(ombreira);
    // Tatuagem no antebraço (mangas compridas escondem)
    if (cfg.tatuagem && v.manga !== 'longa') {
      const tex = texturaTatuagem(cfg.tatuagem);
      texs.push(tex);
      const mTat = mat('#ffffff', { map: tex, transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 });
      const volta = !!VOLTA_INTEIRA[cfg.tatuagem], h = volta ? 0.05 : 0.068, yc = volta ? -0.06 : -0.07;
      const rT = raioAnte(yc + h / 2) + 0.0018, rB = raioAnte(yc - h / 2) + 0.0018;
      for (const lado of volta ? [1, -1] : [1]) {
        const g = volta ? new THREE.CylinderGeometry(rT, rB, h, 24, 1, true)
          : new THREE.CylinderGeometry(rT, rB, h, 14, 1, true, lado * Math.PI / 4 - 0.85, 1.7);
        const t = propria(new THREE.Mesh(g, mTat));
        t.position.y = yc;
        (lado === 1 ? d : e).cotovelo.add(t);
      }
    }
    if (cfg.pulso) pulseira(e.cotovelo, (v.manga === 'longa' ? 0.044 : 0.04) * eAb);

    const frente = new THREE.Group();     // âncora para o que se segura com as duas mãos
    frente.position.set(0, 0.2 * Lt, 0.27 + 0.085 * f);
    tronco.add(frente);
    const ombroPet = new THREE.Group();   // poleiro do periquito
    ombroPet.position.set(-(ombroX + 0.035), 0.31 * Lt + 0.075, 0);
    tronco.add(ombroPet);

    p = { corpo, tronco, torso, cabeca, olhos, mOlho, boca, bocejo, d, e, pd, pe, frente, ombroPet, chao, saia, Lt };
    if (guardados) [d.mao, e.mao, frente, ombroPet, chao].forEach((a, i) => guardados[i].forEach(x => a.add(x)));
    efeitoAtual = '';
    if (pose) aplicarPose();
  }

  function aplicarPose() {
    p.corpo.position.set(0, pose.y + pose.salto, pose.z);
    p.tronco.rotation.set(pose.incl, pose.torY, pose.torZ);
    p.cabeca.rotation.set(pose.cabX, pose.cabY, pose.cabZ);
    p.d.ombro.rotation.set(pose.oDx, 0, pose.oDz + abre);
    p.e.ombro.rotation.set(pose.oEx, 0, -pose.oEz - abre);
    p.d.cotovelo.rotation.set(pose.cD, 0, -pose.gD);
    p.e.cotovelo.rotation.set(pose.cE, 0, pose.gE);
    p.pd.quadril.rotation.set(pose.pD, 0, pose.ab);
    p.pe.quadril.rotation.set(pose.pE, 0, -pose.ab);
    p.pd.joelho.rotation.x = pose.jD;
    p.pe.joelho.rotation.x = pose.jE;
    if (p.saia) {
      const coxas = (pose.pD + pose.pE) / 2;
      const sentado = Math.min(1, Math.abs(coxas) / 1.5), dobra = Math.min(1, (pose.jD + pose.jE) / 2.9);
      p.saia.g.rotation.x = coxas * 0.9;
      p.saia.g.scale.set(1, mistura(1, Math.min(1, 0.2 / p.saia.comp), sentado * dobra), mistura(0.84, 0.62, sentado));
    }
  }

  // Ângulos-alvo de cada junta para a postura (base) e o gesto pedidos.
  // Braços: oX gira para a frente (negativo), oZ abre para o lado, c dobra o cotovelo, g vira o antebraço para dentro.
  let gole = 0;    // 0..1 enquanto leva a comida à boca
  let sinal = 0;   // 0..1, o "momento" do gesto: sopro das bolhas, clique da câmera...
  let variando = 0;   // 0..1 enquanto um gesto de descanso (bocejo, espreguiçada...) toma o lugar do trabalho
  // Nesses gestos a mão vai até um ponto do rosto: [x, y, z] medido a partir do centro da cabeça (x para fora, no lado do braço).
  const alvoG = { d: null, e: null }, ikGD = [-1.4, 0.3, -1.8], ikGE = [-1.4, 0.3, -1.8], PALMA = [0, -0.175, 0.03];
  // De tempos em tempos, quem trabalha para um instante: boceja, espreguiça, coça a cabeça, alonga o pescoço,
  // pensa com a mão no queixo, estica os braços para a frente ou dá uma mordida no lanche da mesa. Cada vez é um, em rodízio.
  function variar(a, s, st) {
    const P = GESTOS.periodo, D = Math.min(GESTOS.duracao, P * 0.5), tt = s + fase * 7, u = tt % P;
    const teste = GESTOS.teste;          // só nos testes: segura um gesto parado no meio
    if (teste == null && u < P - D) return;
    const x = teste != null ? 0.5 : (u - (P - D)) / D, w = teste != null ? 1 : suave(0, 0.16, x) * (1 - suave(0.84, 1, x));
    let qual = teste != null ? teste : Math.floor(tt / P) % GESTOS.total;
    if (qual === 6 && !st.lanche) qual = Math.floor(tt / P) % 6;   // sem lanche na mesa, a vez vai para outro gesto
    const b = {}, meio = Math.sin(Math.min(1, Math.max(0, (x - 0.12) / 0.76)) * Math.PI);
    let soltaD = 1, soltaE = 1;
    switch (qual) {
      case 0:   // bocejo, com a mão na frente da boca
        Object.assign(b, { incl: -0.06, cabX: -0.2, cabY: 0, cabZ: 0.04, oDx: -1.38, cD: -1.85, gD: 0.95, oDz: 0.34, oEx: -0.5, cE: -0.9, gE: 0.25, boc: meio, fecha: 1 });
        alvoG.d = [0.03, -0.1, 0.31];
        break;
      case 1:   // espreguiça: braços para o alto, corpo para trás
        Object.assign(b, { incl: -0.22, cabX: -0.26, cabY: 0, torZ: Math.sin(x * TAU) * 0.07, oDx: -2.9 + Math.sin(x * TAU) * 0.08, oEx: -2.9 - Math.sin(x * TAU) * 0.08, cD: -0.22, cE: -0.22, gD: 0.15, gE: 0.15, oDz: 0.42, oEz: 0.42, boc: meio * 0.45, fecha: 1 });
        break;
      case 2:   // coça a cabeça, sem tirar a outra mão do trabalho
        Object.assign(b, { cabX: 0.1, cabZ: 0.1, cabY: 0.12, oEx: -2.45, cE: -2.15, gE: 0.55, oEz: 0.5 });
        alvoG.e = [0.2 + Math.sin(s * 14) * 0.012, 0.15 + Math.sin(s * 14) * 0.03, 0.1 + Math.cos(s * 14) * 0.02];
        soltaD = 0;
        break;
      case 3:   // alonga o pescoço de um lado para o outro, mãos no colo
        Object.assign(b, { incl: 0, cabX: 0.04, cabY: 0, cabZ: Math.sin(x * TAU * 1.5) * 0.5, torZ: Math.sin(x * TAU * 1.5) * 0.04, oDx: -0.4, oEx: -0.4, cD: -0.95, cE: -0.95, gD: 0.3, gE: 0.3, fecha: 0.7 });
        break;
      case 4:   // pensa: mão no queixo, olhar para cima
        Object.assign(b, { incl: 0.02, cabX: -0.14, cabY: -0.28, cabZ: 0.08, oDx: -1.15, cD: -2.05, gD: 0.8, oDz: 0.22 });
        alvoG.d = [0.07, -0.25, 0.2];
        soltaE = 0;
        break;
      case 6: {   // pega o lanche da mesa e dá uma mordida (ou um gole), sem tirar a outra mão do trabalho
        const g = suave(0.2, 0.44, x) * (1 - suave(0.62, 0.86, x));
        Object.assign(b, { incl: 0.02, cabX: 0.02 + g * 0.12, cabY: 0.12 * (1 - g), oDx: mistura(-0.75, -1.35, g), cD: mistura(-0.9, -1.8, g), gD: mistura(0.25, 0.9, g), oDz: mistura(0.1, 0.32, g), boc: suave(0.5, 0.9, g) * 0.35 });
        gole = g * w;
        soltaE = 0;
        break;
      }
      default:  // dedos entrelaçados, braços esticados para a frente
        Object.assign(b, { incl: 0.2, cabX: -0.12, cabY: 0, torZ: Math.sin(x * TAU) * 0.04, oDx: -1.45 - meio * 0.06, oEx: -1.45 - meio * 0.06, cD: -0.08, cE: -0.08, gD: 0.72, gE: 0.72, oDz: -0.04, oEz: -0.04, fecha: meio > 0.5 ? 1 : 0 });
    }
    for (const c in b) a[c] = mistura(a[c], b[c], w);
    a.mD *= 1 - w * soltaD;
    a.mE *= 1 - w * soltaE;
    variando = w;
  }
  function calcular(st, s) {
    const a = {
      y: hQ, z: 0, incl: 0, torY: 0, torZ: 0, cabX: 0, cabY: 0, cabZ: 0,
      oDx: 0.04, oDz: 0.17, cD: -0.18, gD: 0, oEx: 0.04, oEz: 0.17, cE: -0.18, gE: 0,
      pD: 0, jD: 0, pE: 0, jE: 0, ab: 0.03, salto: 0,
      mD: 0, mE: 0, boc: 0, fecha: 0   // mãos presas a um alvo (teclado, papel), boca de bocejo e olhos fechados
    };
    const bracos = (ox, c, g = 0, oz = 0.12) => { a.oDx = a.oEx = ox; a.cD = a.cE = c; a.gD = a.gE = g; a.oDz = a.oEz = oz; };
    const balancar = (v, amp) => { a.jD = 1.45 + Math.sin(s * v) * amp; a.jE = 1.45 - Math.sin(s * v) * amp; };
    gole = 0;
    sinal = 0;
    variando = 0;
    alvoG.d = alvoG.e = null;

    switch (st.base) {
      case 'sentado':
        a.y = (st.hip || 0.58) / ku; a.pD = a.pE = -1.5; a.jD = a.jE = 1.45; a.ab = 0.05;
        break;
      case 'chao':
        a.y = 0.078; a.pD = a.pE = -1.5; a.jD = a.jE = 0.12; a.ab = 0.1;
        break;
      case 'lotus': // pernas cruzadas no chão
        a.y = 0.085; a.pD = a.pE = -1.45; a.jD = a.jE = 2.25; a.ab = 0.85;
        break;
      case 'joelhos':
        a.y = 0.215 + (hQ - QUADRIL) * 0.45; a.pD = a.pE = -0.25; a.jD = a.jE = 1.95; a.incl = 0.3;
        break;
      case 'andar': {
        const c = st.passo || 0, lua = (st.grav || 1) < 1, k = st.correr ? 1 : 0;
        a.pD = Math.sin(c) * (0.8 + 0.25 * k); a.pE = -a.pD;
        a.jD = Math.max(0, -Math.cos(c)) * (0.9 + 0.5 * k); a.jE = Math.max(0, Math.cos(c)) * (0.9 + 0.5 * k);
        a.oDx = -Math.sin(c) * (0.7 + 0.3 * k); a.oEx = Math.sin(c) * (0.7 + 0.3 * k); a.cD = a.cE = -0.5 - 0.8 * k;
        a.salto = Math.abs(Math.sin(c)) * (lua ? 0.2 : 0.03 + 0.04 * k);
        a.torZ = Math.sin(c) * 0.05; a.incl = lua ? 0.02 : 0.1 + 0.14 * k; a.cabX = -0.04 - 0.1 * k;
        if (lua) { a.oDz = a.oEz = 0.45; }
        break;
      }
    }

    switch (st.gesto) {
      // ── Sentado à mesa
      case 'foco': {
        const w = Math.sin(s * 13), w2 = Math.sin(s * 13 + 2.1);
        a.incl = 0.22; a.cabX = 0.18 + Math.sin(s * 0.7) * 0.02; a.cabY = Math.sin(s * 0.31) * 0.07;
        a.oDx = -0.92 + w * 0.04; a.cD = -0.72 + w * 0.07; a.oEx = -0.92 + w2 * 0.04; a.cE = -0.72 + w2 * 0.07;
        a.gD = a.gE = 0.3; a.oDz = a.oEz = 0.1;
        a.mD = a.mE = 1;   // as mãos vão para as teclas (st.maos)
        variar(a, s, st);
        break;
      }
      case 'papel': {      // papel e caneta: debruçado sobre a folha, a mão que grifa segue a linha e a outra segura o papel
        a.incl = 0.2; a.cabX = 0.3 + Math.sin(s * 0.6) * 0.02; a.cabY = Math.sin(s * 0.4) * 0.05;
        a.oDx = a.oEx = -0.9; a.cD = a.cE = -0.8; a.gD = a.gE = 0.35; a.oDz = a.oEz = 0.1;
        a.mD = a.mE = 1;
        variar(a, s, st);
        break;
      }
      case 'papelLer': {   // levanta a folha com as duas mãos e lê, acompanhando as linhas com a cabeça
        a.incl = 0.04; a.cabX = 0.28 + Math.sin(s * 0.5) * 0.03; a.cabY = Math.sin(s * 1.1) * 0.13;
        bracos(-0.95, -1.25, 0.62, 0.05);
        break;
      }
      case 'pausa': { // relaxado, balançando as pernas; espreguiça de vez em quando
        const esp = pulso(s, 14, 0.7, 0.78, 0.9, 0.98);
        a.incl = -0.12 - esp * 0.1; a.cabX = -0.04 - esp * 0.2; a.cabY = Math.sin(s * 0.45) * 0.4 * (1 - esp);
        bracos(mistura(-0.45, -2.9, esp), mistura(-0.95, -0.25, esp), 0.2, mistura(0.12, 0.35, esp));
        balancar(2.2, 0.22);
        break;
      }
      case 'comer': { // leva o que estiver na mão direita até a boca, uma mordida (ou gole) por vez
        const g = gole = sinal = pulso(st.desde != null ? st.desde : s, 2.3, 0.12, 0.38, 0.6, 0.86);
        a.incl = -0.06; a.cabX = 0.02 + g * 0.12; a.cabY = Math.sin(s * 0.45) * 0.2 * (1 - g);
        a.oDx = mistura(-0.75, -1.35, g); a.cD = mistura(-0.9, -1.8, g); a.gD = mistura(0.25, 0.9, g); a.oDz = mistura(0.1, 0.32, g);
        a.oEx = -0.45; a.cE = -0.95; a.gE = 0.2;
        if (st.base === 'sentado') balancar(2.2, 0.18);
        break;
      }
      case 'festa': {
        const w = Math.sin(s * 9);
        a.incl = -0.05; a.cabX = -0.18; a.cabY = Math.sin(s * 2) * 0.2;
        a.oDx = -2.75 + w * 0.12; a.cD = -0.35 - w * 0.25; a.oEx = -2.75 - w * 0.12; a.cE = -0.35 + w * 0.25;
        a.oDz = a.oEz = 0.35;
        if (st.base !== 'sentado') a.salto = Math.abs(Math.sin(s * 6)) * 0.08;
        break;
      }
      case 'ocioso':
        a.incl = 0.02; a.cabX = 0.03; a.cabY = Math.sin(s * 0.4) * 0.24;
        bracos(-0.55, -0.95, 0.25);
        break;
      case 'ler':
      case 'folhear': {
        const vira = pulso(s, 9, 0.85, 0.9, 0.93, 0.98);
        a.incl = 0.04; a.cabX = 0.3 + Math.sin(s * 0.5) * 0.03; a.cabY = Math.sin(s * 0.35) * 0.1;
        bracos(-0.95, -1.25, 0.62, 0.05);
        a.cD -= vira * 0.3;
        break;
      }

      // ── Diversão (sentado no cantinho de descanso)
      case 'celular': { // segura com a direita e rola a tela com a esquerda
        const rola = sinal = pulso(s, 1.5, 0.08, 0.5, 0.56, 0.7);
        a.incl = 0.06; a.cabX = 0.34; a.cabY = -0.04;
        a.oDx = -1.05; a.cD = -1.5; a.gD = 0.55; a.oDz = 0.1;
        a.oEx = -0.98 - rola * 0.1; a.cE = -1.3 - rola * 0.24; a.gE = 0.78; a.oEz = 0.06;
        break;
      }
      case 'videogame': { // aperta os botões e inclina o corpo nas curvas
        const vira = Math.sin(s * 2.1);
        a.incl = 0.1; a.cabX = 0.3; a.torZ = vira * 0.08; a.cabZ = vira * 0.07;
        bracos(-0.8, -1.3, 0.6, 0.06);
        a.oDx += Math.sin(s * 13) * 0.04; a.oEx += Math.sin(s * 11) * 0.04;
        a.cD += Math.sin(s * 17) * 0.05; a.cE += Math.sin(s * 15) * 0.05;
        break;
      }
      case 'cubo':
        a.incl = 0.08; a.cabX = 0.3; a.cabZ = Math.sin(s * 1.5) * 0.08;
        bracos(-0.85, -1.3, 0.6, 0.06);
        a.cD += Math.sin(s * 6) * 0.16; a.cE -= Math.sin(s * 6) * 0.16;
        a.gD += Math.sin(s * 3) * 0.12; a.gE -= Math.sin(s * 3) * 0.12;
        break;
      case 'trico':
        a.incl = 0.06; a.cabX = 0.28;
        bracos(-0.75, -1.4, 0.62, 0.06);
        a.cD += Math.sin(s * 5) * 0.14; a.cE += Math.sin(s * 5 + 2) * 0.14;
        break;
      case 'ukulele':
        a.incl = -0.04; a.cabX = 0.05; a.cabZ = Math.sin(s * 3) * 0.12; a.torZ = Math.sin(s * 3) * 0.04;
        a.oEx = -0.85; a.cE = -1.15; a.oEz = 0.45; a.gE = 0.1;
        a.oDx = -0.5; a.cD = -1.35 + Math.sin(s * 10) * 0.22; a.gD = 0.7; a.oDz = 0.1;
        break;
      case 'ioio':
        a.cabX = 0.14; a.cabY = 0.22;
        a.oDx = -1.05; a.cD = -0.3 + Math.sin(s * 4) * 0.3; a.oDz = 0.55;
        a.oEx = -0.4; a.cE = -0.9;
        break;
      case 'bolhas': { // molha a varinha e sopra
        const sopra = sinal = pulso(s, 3.4, 0.3, 0.42, 0.72, 0.82);
        a.incl = 0.02 + sopra * 0.08; a.cabX = -0.04 + sopra * 0.05;
        a.oDx = -1.22; a.cD = -1.62 + sopra * 0.1; a.gD = 0.72; a.oDz = 0.12;
        a.oEx = -0.5; a.cE = -0.95; a.gE = 0.3;
        break;
      }
      case 'malabares': {
        const w = Math.sin(s * 6.4);
        a.incl = -0.03; a.cabX = -0.2; a.cabZ = Math.sin(s * 3.2) * 0.05;
        a.oDx = a.oEx = -0.55; a.oDz = a.oEz = 0.12; a.gD = a.gE = 0.15;
        a.cD = -1.2 - w * 0.3; a.cE = -1.2 + w * 0.3;
        break;
      }
      case 'bilboque': { // dá o tranco para a bolinha cair no copo
        const u = sinal = (s % 2.6) / 2.6;
        const puxa = suave(0.06, 0.16, u) * (1 - suave(0.2, 0.36, u));
        a.incl = 0.03; a.cabX = 0.12 - puxa * 0.3;
        a.oDx = -0.95; a.cD = -1.15 - puxa * 0.38; a.gD = 0.3; a.oDz = 0.1;
        a.oEx = -0.4; a.cE = -0.9; a.gE = 0.2;
        break;
      }
      case 'analogica':
      case 'camera': { // procura o enquadramento, clica e confere a foto
        const u = (s % 5.2) / 5.2;
        const mira = suave(0.05, 0.2, u) * (1 - suave(0.62, 0.74, u));
        sinal = suave(0.4, 0.41, u) * (1 - suave(0.44, 0.5, u));
        a.torY = Math.sin(s * 0.3) * 0.45; a.cabX = mistura(0.3, 0.02, mira); a.incl = mistura(0.06, 0, mira);
        bracos(mistura(-0.85, -1.38, mira), mistura(-1.25, -1.72, mira), mistura(0.55, 0.62, mira), 0.1);
        break;
      }

      // ── Em pé, pelo cenário
      case 'emPe':
        a.torZ = Math.sin(s * 1.1) * 0.02; a.cabY = Math.sin(s * 0.5) * 0.3;
        break;
      case 'aquecer':
        a.incl = 0.12; a.cabX = 0.08;
        bracos(-1.3 + Math.sin(s * 5) * 0.04, -0.3, 0.1, 0.1);
        break;
      case 'regar':
        a.incl = 0.15; a.torZ = -0.08; a.cabX = 0.2;
        a.oDx = -1.15; a.cD = -0.35; a.oDz = 0.05; a.gD = 0.15 + Math.sin(s * 1.4) * 0.05;
        break;
      case 'dancar': {
        const w = Math.sin(s * 6);
        a.oDx = -2.3 + w * 0.5; a.oEx = -2.3 - w * 0.5; a.cD = a.cE = -0.7; a.oDz = a.oEz = 0.55;
        a.torZ = w * 0.14; a.torY = Math.sin(s * 3) * 0.45; a.salto = Math.abs(w) * 0.06; a.cabZ = -w * 0.12;
        a.pD = Math.max(0, w) * -0.5; a.jD = Math.max(0, w) * 0.8; a.pE = Math.max(0, -w) * -0.5; a.jE = Math.max(0, -w) * 0.8;
        break;
      }
      case 'acenar':
        a.oDx = -2.85; a.oDz = 0.45; a.cD = -0.45 + Math.sin(s * 8) * 0.4; a.cabZ = -0.1; a.cabX = -0.1;
        break;
      case 'escrever':
        a.incl = 0.04; a.cabX = -0.12;
        a.oDx = -1.8 + Math.sin(s * 7) * 0.1; a.cD = -0.45 + Math.cos(s * 7) * 0.14; a.gD = 0.1;
        break;
      case 'pegar':
        a.incl = 0.2; a.cabX = 0.12; a.cabY = Math.sin(s * 1.3) * 0.25;
        a.oDx = -1.45 + Math.sin(s * 2) * 0.2; a.cD = -0.3;
        break;
      case 'vestir': // mãos na cintura, se admirando
        bracos(0.1, 0, 1.45, 0.6);
        a.torY = Math.sin(s * 1.3) * 0.4; a.cabX = 0.15; a.cabY = -Math.sin(s * 1.3) * 0.2;
        break;
      case 'pular': { // salto lento, de baixa gravidade
        const u = (s % 2.2) / 2.2, v = Math.min(1, u / 0.8);
        const ar = 4 * v * (1 - v), prep = suave(0.8, 0.9, u) * (1 - suave(0.93, 1, u));
        a.salto = ar * 0.95; a.y -= prep * 0.1;
        bracos(mistura(0.1, -2.6, ar), -0.3, 0, 0.4);
        a.pD = a.pE = -0.5 * ar - prep * 0.5; a.jD = a.jE = 0.9 * ar + prep;
        a.cabX = -0.15 * ar;
        break;
      }
      case 'relaxar': // sentado em sofá, tronco ou pufe
        a.incl = -0.14; a.cabY = Math.sin(s * 0.4) * 0.4;
        bracos(-0.4, -0.9, 0.2, 0.16);
        balancar(1.8, 0.15);
        break;
      case 'tango': { // abraço aberto: um braço esticado para o lado, o outro em volta do par. st.espelho: quem é conduzido
        const passo = Math.sin(s * 2.2), corta = pulso(s, 5.7, 0.62, 0.7, 0.78, 0.9), e = st.espelho ? -1 : 1;
        const fora = { ox: -1.05 + passo * 0.05, oz: 1.0, c: -0.35 }, volta = { ox: -1.15, oz: 0.12, c: -0.75 }, D = e > 0 ? volta : fora, E = e > 0 ? fora : volta;
        a.oDx = D.ox; a.oDz = D.oz; a.cD = D.c; a.gD = 0.2; a.oEx = E.ox; a.oEz = E.oz; a.cE = E.c; a.gE = 0.2;
        a.pD = passo * 0.32 * e - corta * (e < 0 ? 0.75 : 0); a.pE = -passo * 0.32 * e; a.jD = 0.12 + Math.max(0, passo * e) * 0.35 + corta * (e < 0 ? 0.9 : 0.1); a.jE = 0.12 + Math.max(0, -passo * e) * 0.35;
        a.torY = passo * 0.08 * e; a.cabY = e * (0.35 - corta * 0.5); a.cabX = -0.05; a.y -= 0.012;
        break;
      }
      case 'dirigir':
        a.incl = 0.05; a.cabY = Math.sin(s * 0.7) * 0.2;
        bracos(-1.2, -0.5, 0.25, 0.08);
        a.oDx += Math.sin(s * 1.5) * 0.12; a.oEx -= Math.sin(s * 1.5) * 0.12;
        break;
      case 'deitar': // reclinado, mãos atrás da cabeça
        a.incl = -0.72; a.cabX = 0.22; a.jD = a.jE = 0.1; a.pD = a.pE = -1.55;
        bracos(-2.75, -1.9, 0.5, 0.5);
        a.jD += Math.sin(s * 0.9) * 0.08;
        break;
      case 'dormir':
        a.incl = -1.42; a.cabX = 0.12; a.cabZ = 0.18;
        bracos(0.15, -0.25, 0, 0.3);
        a.incl += Math.sin(s * 1.2) * 0.012;
        break;
      case 'construir': {
        const w = Math.sin(s * 5);
        a.incl = 0.4; a.cabX = 0.25;
        a.oDx = -0.95 + w * 0.18; a.oEx = -0.95 - w * 0.18; a.cD = a.cE = -0.3;
        break;
      }
      case 'coletar': { // abaixa, pega e olha o que achou
        const g = pulso(s, 4.5, 0.1, 0.3, 0.5, 0.7);
        a.incl = mistura(0.55, 0.1, g); a.cabX = 0.3;
        a.oDx = mistura(-0.7, -1.3, g); a.cD = mistura(-0.2, -1.5, g); a.gD = g * 0.5;
        a.oEx = -0.3; a.cE = -0.6;
        break;
      }
      case 'carinho':
        a.incl = 0.4; a.cabX = 0.3;
        a.oDx = -0.85 + Math.sin(s * 3.2) * 0.22; a.cD = -0.35;
        a.mD = st.maos && st.maos.d ? 1 : 0;        // a mão acompanha o dorso do bicho
        a.oEx = -0.3; a.cE = -0.8;
        break;
      case 'pescar': {
        const puxa = pulso(s, 6, 0.8, 0.85, 0.9, 0.97);
        bracos(-0.9 - puxa * 0.4, -0.85, 0.45, 0.05);
        a.incl = -puxa * 0.12; a.cabX = 0.05;
        break;
      }
      case 'chutar':
      case 'futebol': { // embaixadinhas
        const w = Math.max(0, Math.sin(s * 5.2));
        a.pD = -1.0 * w; a.jD = 0.5 - w * 0.3; a.salto = w * 0.02;
        a.oDz = a.oEz = 0.75; a.oDx = a.oEx = -0.2; a.torZ = 0.06; a.cabX = 0.2;
        break;
      }
      case 'halteres': { // rosca alternada
        const sobeD = sinal = 0.5 - 0.5 * Math.cos(s * 2.4), sobeE = 1 - sobeD;
        a.pD = a.pE = -0.14; a.jD = a.jE = 0.26; a.y -= 0.012; a.ab = 0.09;
        a.incl = 0.03; a.torZ = Math.sin(s * 2.4) * 0.03; a.cabX = -0.03;
        a.oDx = -0.08 - sobeD * 0.25; a.cD = -0.12 - sobeD * 2.0; a.oDz = 0.1;
        a.oEx = -0.08 - sobeE * 0.25; a.cE = -0.12 - sobeE * 2.0; a.oEz = 0.1;
        break;
      }
      // ── Instrumentos (em pé) e a dança de fone. 10.9 rad/s = uma batida da música (104 bpm).
      case 'sax': { // curva para trás e para a frente no balanço; mão esquerda em cima, direita embaixo
        const w = Math.sin(s * 5.45), sopro = sinal = 0.5 + 0.5 * Math.sin(s * 2.72);
        a.pD = a.pE = -0.1 - sopro * 0.1; a.jD = a.jE = 0.2 + sopro * 0.2; a.y -= 0.008 + sopro * 0.014; a.ab = 0.1;
        a.incl = -0.1 + sopro * 0.2; a.torZ = w * 0.05; a.cabX = 0.1;
        a.oEx = -1.12; a.cE = -1.5 + Math.sin(s * 9) * 0.05; a.gE = 0.62; a.oEz = 0.1;
        a.oDx = -0.72; a.cD = -1.2 + Math.sin(s * 9 + 2) * 0.05; a.gD = 0.6; a.oDz = 0.1;
        break;
      }
      case 'trompete': { // campana para o alto a cada frase
        const sopro = sinal = pulso(s, 1.154, 0.05, 0.2, 0.6, 0.9);
        a.pD = a.pE = -0.06; a.jD = a.jE = 0.14; a.ab = 0.1; a.salto = sopro * 0.012;
        a.incl = -0.08 - sopro * 0.06; a.cabX = -0.1 - sopro * 0.08; a.torZ = Math.sin(s * 5.45) * 0.03;
        a.oDx = -1.42; a.cD = -1.6 + Math.sin(s * 11) * 0.04; a.gD = 0.6; a.oDz = 0.16;
        a.oEx = -1.3; a.cE = -1.72; a.gE = 0.66; a.oEz = 0.14;
        break;
      }
      case 'flauta': { // de lado: a direita abre para a ponta, a esquerda cruza na frente do queixo
        const w = Math.sin(s * 2.72);
        sinal = 0.5 + 0.5 * w;
        a.pD = a.pE = -0.05; a.jD = a.jE = 0.12; a.ab = 0.08;
        a.torZ = w * 0.06; a.cabZ = w * 0.05; a.incl = -0.02;
        a.oDx = -1.3; a.oDz = 0.5; a.cD = -1.35 + Math.sin(s * 10) * 0.04; a.gD = 0.15;
        a.oEx = -1.35; a.oEz = 0.05; a.cE = -1.8; a.gE = 0.95;
        break;
      }
      case 'bateria': { // uma baqueta de cada vez, no dobro da batida
        const b = s * 10.9, bD = Math.max(0, Math.sin(b)), bE = Math.max(0, -Math.sin(b));
        sinal = bD;
        a.pD = a.pE = -0.1; a.jD = a.jE = 0.2; a.y -= 0.01 + Math.abs(Math.sin(b * 0.5)) * 0.01; a.ab = 0.12;
        a.incl = 0.1; a.cabX = 0.06; a.cabZ = Math.sin(b * 0.25) * 0.1; a.torY = Math.sin(b * 0.25) * 0.1;
        a.oDx = -0.35; a.cD = -1.04 - bD * 0.55; a.oDz = 0.1; a.gD = 0.12;
        a.oEx = -0.35; a.cE = -1.04 - bE * 0.55; a.oEz = 0.1; a.gE = 0.12;
        break;
      }
      case 'dancar': { // de fone: balança, troca o pé de apoio e levanta um braço de cada vez
        const b = s * 10.9, w = Math.sin(b), lado = Math.sin(b * 0.5), sobeD = Math.max(0, lado), sobeE = Math.max(0, -lado);
        sinal = 0.5 + 0.5 * w;
        a.salto = Math.abs(Math.sin(b * 0.5)) * 0.04; a.y -= 0.014; a.ab = 0.12;
        a.pD = -0.08 - sobeD * 0.4; a.jD = 0.2 + sobeD * 0.7; a.pE = -0.08 - sobeE * 0.4; a.jE = 0.2 + sobeE * 0.7;
        a.torZ = lado * 0.12; a.torY = lado * 0.3; a.cabZ = -lado * 0.14; a.cabX = 0.05 + Math.abs(w) * 0.07;
        a.oDx = -0.85 - sobeD * 1.5; a.cD = -1.3 + w * 0.25; a.oDz = 0.3 + sobeD * 0.2;
        a.oEx = -0.85 - sobeE * 1.5; a.cE = -1.3 - w * 0.25; a.oEz = 0.3 + sobeE * 0.2;
        break;
      }
      case 'surfar':
        a.ab = 0.38; a.y = 0.33 * hQ / QUADRIL; a.pD = a.pE = -0.35; a.jD = a.jE = 0.7;
        a.torY = 0.9; a.cabY = -0.7; a.incl = 0.12; a.torZ = Math.sin(s * 1.7) * 0.14;
        a.oDz = a.oEz = 1.25; a.oDx = a.oEx = 0; a.cD = a.cE = -0.15;
        break;
      case 'espiar': // olho no telescópio
        a.incl = 0.32; a.cabX = -0.1;
        a.oDx = -1.5; a.cD = -1.3; a.gD = 0.4; a.oEx = -0.9; a.cE = -0.9; a.gE = 0.3;
        break;
      case 'saudar':
        a.oDx = 0; a.oDz = 2.0; a.cD = 0; a.gD = -1.67; a.cabX = -0.12;
        break;
      case 'assar':
        a.incl = 0.1; a.cabX = 0.15;
        a.oDx = -1.0; a.cD = -0.25; a.gD = 0.1 + Math.sin(s * 1.2) * 0.08;
        a.oEx = -0.3; a.cE = -0.7;
        break;
      case 'molhar': { // chutando a água
        const w = Math.sin(s * 3.2);
        a.pD = Math.max(0, w) * -0.7; a.pE = Math.max(0, -w) * -0.7; a.jD = Math.max(0, w) * 0.3; a.jE = Math.max(0, -w) * 0.3;
        a.oDz = a.oEz = 0.6; a.cabX = 0.2; a.salto = Math.abs(w) * 0.02;
        break;
      }

      // ── Com o pet
      case 'arremessar': { // st.lance vai de 0 a 1: arma o braço e solta
        const l = st.lance || 0, arma = suave(0, 0.4, l), solta = suave(0.46, 0.6, l);
        a.torY = mistura(0, 0.5, arma) - solta * 0.75; a.incl = solta * 0.22 - arma * 0.08 * (1 - solta);
        a.oDx = mistura(mistura(-0.4, -3.3, arma), -1.15, solta); a.cD = mistura(-0.3 - arma * 0.9, -0.15, solta); a.oDz = 0.2;
        a.oEx = -0.5 * arma * (1 - solta); a.cE = -0.5; a.cabX = -0.08;
        a.pD = -0.3 * solta; a.jD = 0.3 * solta;
        break;
      }
      case 'afagar': // carinho no periquito pousado no ombro
        a.cabY = -0.55; a.cabZ = 0.1; a.cabX = 0.05;
        a.oDx = -1.5; a.cD = -1.9 + Math.sin(s * 4) * 0.1; a.gD = 1.3; a.oDz = 0.05;
        break;
      case 'chamar': { // agachado, batendo palmas para o pet voltar
        const w = Math.sin(s * 9);
        a.incl = 0.32; a.cabX = 0.05; a.pD = a.pE = -0.5; a.jD = a.jE = 0.8; a.y -= 0.03;
        bracos(-0.75, -0.95 + w * 0.1, 0.45 + w * 0.18, 0.1);
        break;
      }
      case 'servir': // agachado, oferecendo a comida
        a.incl = 0.42; a.cabX = 0.28; a.pD = a.pE = -0.5; a.jD = a.jE = 0.8; a.y -= 0.03;
        a.oDx = -0.95; a.cD = -0.2; a.oDz = 0.05; a.oEx = -0.3; a.cE = -0.8;
        break;

      // ── Atrações do intervalo longo (os profissionais e quem acompanha)
      case 'magica': { // tira coisas da cartola e faz floreios com a varinha
        const u = (s % 6) / 6, tira = sinal = suave(0.5, 0.62, u) * (1 - suave(0.86, 0.96, u));
        a.cabY = Math.sin(s * 0.5) * 0.25; a.torY = Math.sin(s * 0.5) * 0.15;
        a.oDx = -1.3 + Math.sin(s * 5) * 0.25 * (1 - tira); a.cD = -0.7 + Math.cos(s * 5) * 0.3 * (1 - tira); a.oDz = 0.35;
        a.oEx = mistura(-0.95, -2.4, tira); a.cE = mistura(-1.2, -0.3, tira); a.gE = 0.4 * (1 - tira); a.oEz = 0.2;
        a.salto = tira * 0.02;
        break;
      }
      // ── Estação de treino. `sinal` (0..1) diz em que ponto do movimento a pessoa está: é ele que sobe o corpo na barra,
      // e o que a pessoa segura com as duas mãos (barra do supino, tora, elástico) acompanha as mãos sozinho.
      case 'supino': {      // deitado no banco, empurra a barra para cima
        const u = sinal = 0.5 - 0.5 * Math.cos(s * 2.3);
        a.incl = -1.46; a.cabX = 0.16; a.ab = 0.2;
        a.oDx = a.oEx = mistura(-0.75, -1.56, u); a.oDz = a.oEz = mistura(0.95, 0.2, u);
        a.cD = a.cE = mistura(-1.75, -0.12, u); a.gD = a.gE = mistura(0.2, 0, u);
        break;
      }
      case 'barra': {       // pendurado na barra fixa: sobe até o queixo passar e desce
        const u = sinal = 0.5 - 0.5 * Math.cos(s * 2.1);
        a.cabX = -0.22 + u * 0.1; a.incl = -0.04; a.pD = a.pE = 0.12; a.jD = a.jE = 0.55 + u * 0.25; a.ab = 0.02;
        a.oDx = a.oEx = -2.95; a.oDz = a.oEz = mistura(0.2, 0.75, u); a.cD = a.cE = mistura(-0.1, -2.0, u);
        a.mD = a.mE = st.maos ? 1 : 0;
        break;
      }
      case 'paralelas': {   // apoiado nas barras paralelas: desce dobrando os cotovelos e empurra de volta
        const u = sinal = 0.5 - 0.5 * Math.cos(s * 2.4);
        a.incl = 0.1 + (1 - u) * 0.16; a.cabX = -0.08; a.pD = a.pE = 0.05; a.jD = a.jE = 1.25; a.ab = 0.03;
        a.oDx = a.oEx = mistura(0.5, 0.05, u); a.oDz = a.oEz = 0.22; a.cD = a.cE = mistura(-1.5, -0.1, u);
        a.mD = a.mE = st.maos ? 1 : 0;
        break;
      }
      case 'abdominal': {   // no colchonete: joelhos dobrados, mãos atrás da cabeça, sobe e desce o tronco
        const u = sinal = 0.5 - 0.5 * Math.cos(s * 2.0);
        a.incl = mistura(-1.36, -0.32, u); a.cabX = 0.2; a.pD = a.pE = -0.98; a.jD = a.jE = 1.5; a.ab = 0.08;
        bracos(-2.75, -1.9, 0.5, 0.5);
        break;
      }
      case 'elastico': {    // estica o elástico na altura do peito, abrindo os braços
        const u = sinal = 0.5 - 0.5 * Math.cos(s * 2.6);
        a.ab = 0.13; a.y -= 0.012; a.jD = a.jE = 0.16; a.pD = a.pE = -0.08; a.incl = -0.03 * u; a.cabX = -0.03;
        a.oDx = a.oEx = -1.42; a.oDz = a.oEz = mistura(0.05, 1.15, u); a.cD = a.cE = mistura(-0.5, -0.1, u);
        break;
      }
      case 'machado': {     // racha lenha: ergue o machado devagar e desce de uma vez
        const u = (s % 2.6) / 2.6, alto = suave(0.05, 0.55, u) * (1 - suave(0.62, 0.72, u));
        sinal = suave(0.62, 0.72, u) * (1 - suave(0.8, 0.95, u));          // 1 no instante do golpe
        a.incl = mistura(0.5, -0.14, alto); a.cabX = mistura(0.2, -0.1, alto); a.ab = 0.16; a.y -= (1 - alto) * 0.035;
        a.pD = a.pE = -(1 - alto) * 0.3; a.jD = a.jE = (1 - alto) * 0.5;
        a.oDx = mistura(-0.75, -2.9, alto); a.oEx = a.oDx; a.cD = a.cE = mistura(-0.35, -1.0, alto); a.oDz = a.oEz = -0.3;
        break;
      }
      case 'tora': {        // levanta a tora do chão até o peito e depois acima da cabeça
        const u = (s % 4.4) / 4.4, chao = 1 - suave(0.08, 0.3, u) + suave(0.86, 1, u), alto = suave(0.42, 0.56, u) * (1 - suave(0.68, 0.8, u));
        sinal = alto;
        a.ab = 0.17; a.y -= chao * 0.15; a.pD = a.pE = -chao * 1.15; a.jD = a.jE = chao * 1.95; a.incl = chao * 0.5 - alto * 0.06; a.cabX = chao * -0.3;
        a.oDx = a.oEx = mistura(mistura(-1.05, -0.55, chao), -2.85, alto); a.cD = a.cE = mistura(mistura(-1.75, -0.12, chao), -0.25, alto);
        a.oDz = a.oEz = 0.3; a.gD = a.gE = 0.1;
        break;
      }
      case 'escalar': {     // no paredão: um braço e a perna oposta de cada vez
        const w = Math.sin(s * 3.1);
        sinal = 0.5 - 0.5 * Math.cos(s * 0.55);
        a.incl = 0.1; a.cabX = -0.28; a.ab = 0.22; a.torZ = w * 0.07;
        a.oDx = -2.45 - w * 0.4; a.oEx = -2.45 + w * 0.4; a.cD = -0.75 + w * 0.5; a.cE = -0.75 - w * 0.5; a.oDz = a.oEz = 0.4;
        a.pD = -0.75 + w * 0.5; a.jD = 1.2 - w * 0.6; a.pE = -0.75 - w * 0.5; a.jE = 1.2 + w * 0.6;
        break;
      }
      case 'kata': {        // dois socos e um chute para a frente, de base firme
        const u = (s % 3.3) / 3.3, soco = k => suave(k, k + 0.07, u) * (1 - suave(k + 0.16, k + 0.27, u));
        const d = soco(0.05), e = soco(0.33), chute = suave(0.62, 0.72, u) * (1 - suave(0.78, 0.92, u));
        sinal = Math.max(d, e, chute);
        a.ab = 0.24; a.y -= 0.045 * (1 - chute); a.jD = 0.5 * (1 - chute); a.jE = 0.5; a.pD = -0.25 * (1 - chute); a.pE = -0.25; a.incl = 0.06 - chute * 0.16; a.cabX = -0.03;
        a.torY = (e - d) * 0.5;
        a.oDx = mistura(-0.35, -1.5, d); a.cD = mistura(-2.0, -0.06, d); a.gD = 0.25 * (1 - d); a.oDz = 0.14;
        a.oEx = mistura(-0.35, -1.5, e); a.cE = mistura(-2.0, -0.06, e); a.gE = 0.25 * (1 - e); a.oEz = 0.14;
        a.pD -= chute * 1.45; a.jD += suave(0.62, 0.68, u) * (1 - suave(0.7, 0.76, u)) * 1.3;
        break;
      }
      case 'suburi': {      // espada de madeira: ergue acima da cabeça e corta até a altura do peito, com um passo
        const u = (s % 2.2) / 2.2, alto = suave(0.08, 0.5, u) * (1 - suave(0.58, 0.68, u));
        sinal = suave(0.58, 0.68, u) * (1 - suave(0.8, 0.96, u));
        a.ab = 0.12; a.incl = mistura(0.12, -0.08, alto); a.cabX = -0.02; a.y -= 0.03; a.z = (1 - alto) * 0.05;
        a.pD = mistura(-0.5, -0.1, alto); a.jD = mistura(0.45, 0.2, alto); a.pE = mistura(0.3, 0.05, alto); a.jE = 0.25;
        a.oDx = a.oEx = mistura(-1.22, -2.75, alto); a.cD = a.cE = mistura(-0.28, -1.25, alto); a.oDz = a.oEz = -0.3;
        break;
      }
      case 'shiko': {       // sumô: pernas bem abertas, ergue uma de cada vez e pisa forte
        const u = (s % 4) / 4, sobe = k => suave(k, k + 0.14, u) * (1 - suave(k + 0.2, k + 0.27, u));
        const d = sobe(0.08), e = sobe(0.58);
        sinal = suave(0.28, 0.35, u) * (1 - suave(0.37, 0.5, u)) + suave(0.78, 0.85, u) * (1 - suave(0.87, 1, u));   // a pisada
        a.ab = 0.62; a.y -= 0.12 * (1 - Math.max(d, e) * 0.6); a.incl = 0.2; a.cabX = -0.1; a.torZ = (d - e) * 0.3; a.z = 0;
        a.pD = -0.95 - d * 0.5; a.jD = 1.3 + d * 0.3; a.pE = -0.95 - e * 0.5; a.jE = 1.3 + e * 0.3;
        a.oDx = a.oEx = -0.62; a.oDz = a.oEz = 0.42; a.cD = a.cE = -0.5; a.gD = a.gE = -0.1;
        break;
      }
      case 'camara': {      // na poltrona da câmara hiperbárica: recostado, respirando fundo e devagar
        const r = Math.sin(s * 0.9);
        sinal = 0.5 + 0.5 * r;
        a.incl = -0.3 - r * 0.03; a.cabX = 0.12 + r * 0.03; a.cabY = Math.sin(s * 0.23) * 0.25; a.fecha = suave(0.3, 0.9, Math.sin(s * 0.17));
        a.oDx = a.oEx = -0.5; a.oDz = a.oEz = 0.3 + r * 0.03; a.cD = a.cE = -0.75; a.gD = a.gE = -0.1;
        a.jD = a.jE = 1.2;
        break;
      }
      case 'alongar': { // ginástica laboral: braços para cima, para os lados e tronco de um lado para o outro
        const u = (s % 12) / 12, lado = Math.sin(s * 0.9);
        if (u < 0.34) { bracos(-3.0, -0.1, 0, 0.25); a.torZ = lado * 0.28; a.cabZ = lado * 0.1; }
        else if (u < 0.67) { a.oDx = a.oEx = 0; a.oDz = a.oEz = 1.5; a.cD = a.cE = -0.05; a.torY = lado * 0.7; a.cabY = lado * 0.2; }
        else { bracos(-1.5, -0.1, 0, 0.1); a.incl = 0.55 + lado * 0.2; a.cabX = 0.3; a.pD = a.pE = -0.35 - lado * 0.1; }
        break;
      }
      case 'meditar': // mãos nos joelhos, respirando devagar
        a.incl = -0.03 + Math.sin(s * 0.8) * 0.02; a.cabX = 0.05;
        a.oDx = a.oEx = -0.55; a.oDz = a.oEz = 0.5; a.cD = a.cE = -0.55; a.gD = a.gE = -0.1;
        break;
      case 'yoga': { // alterna a árvore e o guerreiro
        const u = (s % 14) / 14, r = Math.sin(s * 0.8) * 0.02;
        if (u < 0.5) {       // árvore: um pé apoiado na outra perna, mãos unidas no alto
          a.pD = -0.75; a.jD = 2.2; a.ab = 0.5; a.torZ = r;
          bracos(-3.05, -0.25, 0.25, 0.1);
        } else {             // guerreiro: pernas afastadas, braços abertos
          a.ab = 0.55; a.y -= 0.07; a.pD = -0.5; a.jD = 0.7; a.pE = 0.25; a.torY = 0.5; a.cabY = -0.5;
          a.oDx = a.oEx = 0; a.oDz = a.oEz = 1.5 + r; a.cD = a.cE = -0.05;
        }
        break;
      }
      case 'pintar': { // pinceladas na tela, com recuos para conferir
        const olha = pulso(s, 7, 0.75, 0.82, 0.92, 0.98);
        a.incl = 0.06 - olha * 0.12; a.cabX = -0.05; a.cabZ = olha * 0.18;
        a.oDx = -1.45 + Math.sin(s * 3.1) * 0.25 * (1 - olha); a.cD = -0.5 + Math.cos(s * 4.3) * 0.2 * (1 - olha) - olha * 0.6; a.oDz = 0.15; a.gD = 0.1;
        a.oEx = -0.7; a.cE = -1.1; a.gE = 0.35;
        break;
      }
      case 'cozinhar': { // vira as salsichas na chapa
        const w = Math.sin(s * 3.4);
        a.incl = 0.12; a.cabX = 0.2; a.cabY = Math.sin(s * 0.5) * 0.2;
        a.oDx = -1.05 + w * 0.08; a.cD = -0.75 - Math.max(0, w) * 0.3; a.gD = 0.2 + w * 0.25; a.oDz = 0.1;
        a.oEx = -0.8; a.cE = -0.9; a.gE = 0.3;
        break;
      }
      case 'aplaudir': {
        const w = Math.sin(s * 11);
        a.cabX = -0.05; a.cabY = Math.sin(s * 0.6) * 0.1;
        bracos(-1.15, -1.2, 0.55 + w * 0.2, 0.1);
        break;
      }
    }

    if (st.carregando) { a.oDx = -0.95; a.cD = -1.05; a.gD = 0.25; a.oDz = 0.1; }
    if (st.efeito === 'acelerado') {
      a.cabZ += Math.sin(s * 23) * 0.035; a.torZ += Math.sin(s * 19) * 0.02; a.z += Math.sin(s * 31) * 0.004;
    } else if (st.efeito === 'zen') {
      a.torZ += Math.sin(s * 0.9) * 0.07; a.cabZ += Math.sin(s * 0.9 + 0.6) * 0.1; a.cabX += 0.06;
    }
    return a;
  }

  // st: { base, gesto, hip, passo, grav, correr, efeito, carregando, dormindo, desde, lance, sinc, maos, lanche }
  function atualizar(t, dt, st) {
    const efeito = st.efeito || '';
    // st.sinc: relógio emprestado de outra pessoa, para fazer o mesmo movimento junto com ela.
    if (st.sinc != null) relogio = st.sinc;
    else relogio += dt * (efeito === 'acelerado' ? 1.9 : efeito === 'zen' ? 0.6 : 1);
    const s = relogio;
    const a = calcular(st, s);
    if (!pose) pose = a;
    else {
      const k = 1 - Math.exp(-dt * (st.base === 'andar' ? 20 : 9));
      for (const c in a) pose[c] += (a[c] - pose[c]) * k;
    }
    aplicarPose();
    // Mãos presas a um alvo do mundo (teclas, linha do papel): o braço se ajusta para a ponta dos dedos chegar lá.
    if (st.maos && (pose.mD > 0.01 || pose.mE > 0.01)) {
      p.tronco.updateWorldMatrix(true, false);
      for (const [b, lado, alvo, peso, ang, ponta] of [[p.d, 1, st.maos.d, pose.mD, ikD, st.maos.pontaD], [p.e, -1, st.maos.e, pose.mE, ikE, st.maos.pontaE]]) {
        if (!alvo || peso <= 0.01) continue;
        p.tronco.worldToLocal(V_IK.copy(alvo)).sub(b.ombro.position);
        resolverBraco(ang, [V_IK.x * lado, V_IK.y, V_IK.z], IK_GIRO, ponta || PONTA_DEDOS);
        const o = b.ombro.rotation, c = b.cotovelo.rotation;
        o.x += (ang[0] - o.x) * peso; o.z += (lado * ang[1] - o.z) * peso;
        c.x += (ang[2] - c.x) * peso; c.z += (-lado * IK_GIRO - c.z) * peso;
      }
    }
    // Gestos em que a mão vai ao rosto (bocejo, coçar a cabeça, mão no queixo).
    if (variando > 0.01 && (alvoG.d || alvoG.e)) {
      for (const [b, lado, alvo, ang] of [[p.d, 1, alvoG.d, ikGD], [p.e, -1, alvoG.e, ikGE]]) {
        if (!alvo) continue;
        const c0 = p.cabeca.position, o0 = b.ombro.position;
        resolverBraco(ang, [alvo[0] - o0.x * lado, c0.y + alvo[1] - o0.y, c0.z + alvo[2] - o0.z], 0.7, PALMA);
        const o = b.ombro.rotation, c = b.cotovelo.rotation, w = variando;
        o.x += (ang[0] - o.x) * w; o.z += (lado * ang[1] - o.z) * w;
        c.x += (ang[2] - c.x) * w; c.z += (-lado * 0.7 - c.z) * w;
      }
    }
    p.torso.scale.y = p.Lt * (1 + Math.sin(s * 1.8) * 0.014);

    if (efeitoAtual !== efeito + cfg.olhos) {
      efeitoAtual = efeito + cfg.olhos;
      const c = efeito === 'zen' ? '#e2463c' : cfg.corOlhos;
      p.mOlho.iris.color.set(c);
      p.mOlho.pupila.color.set(misturar(c, '#000000', 0.55));
      p.mOlho.contorno.color.set(misturar(c, '#101014', 0.72));
      for (const o of p.olhos) o.palpebra.visible = efeito === 'zen' || cfg.olhos === 'sono';
    }
    const fechado = st.dormindo || (cfg.olhos !== 'feliz' && (pose.fecha > 0.5 || (efeito !== 'acelerado' && (s % 4.3) < 0.13)));
    const esc = efeito === 'acelerado' ? 1.22 : 1;
    for (const o of p.olhos) o.globo.scale.set(esc, cfg.olhos === 'feliz' ? esc : esc * (fechado ? 0.1 : 1), 1);
    p.boca.scale.setScalar(efeito === 'acelerado' ? 1.25 : 1);
    p.boca.visible = pose.boc < 0.25;
    p.bocejo.visible = !p.boca.visible;
    if (p.bocejo.visible) p.bocejo.scale.set(0.02 + 0.012 * pose.boc, 0.012 + 0.034 * pose.boc, 0.008);

    const idade = Math.min(1, (performance.now() - nasceu) / 480);
    raiz.scale.setScalar(Math.max(0.001, saltar(idade)) * ku);
  }

  montar();

  return {
    grupo: raiz,
    atualizar,
    definir(novo) {
      const n = normalizarChar(novo);
      if (JSON.stringify(n) === JSON.stringify(cfg)) return;
      cfg = n;
      montar();
    },
    reaparecer() { nasceu = performance.now(); },
    descartar() {
      raiz.traverse(o => { if (o.userData.propria && o.geometry) o.geometry.dispose(); });
      raiz.clear();
      mats.forEach(m => m.dispose());
      mats = [];
      texs.forEach(t => t.dispose());
      texs = [];
    },
    get gole() { return gole; },
    get sinal() { return sinal; },
    get variando() { return variando; },
    // Segundos até o próximo gesto de descanso (0 enquanto ele acontece).
    get ateGesto() { const P = GESTOS.periodo, D = Math.min(GESTOS.duracao, P * 0.5); return Math.max(0, P - D - (relogio + fase * 7) % P); },
    get tempo() { return relogio; },
    get escala() { return ku; },
    get altura() { return topo; },
    get maoD() { return p.d.mao; },
    get maoE() { return p.e.mao; },
    get frente() { return p.frente; },
    get ombroPet() { return p.ombroPet; },
    get chao() { return p.chao; },
    get cabeca() { return p.cabeca; },
    get coxas() { return [p.pd.quadril, p.pe.quadril]; }
  };
}
