// Personagem "chibi" (cabeça grande, corpo curto), montado só com primitivas do three.js.
// Origem do grupo = ponto do chão onde ele está; o personagem olha para +Z.
import * as THREE from 'three';
import { ITENS } from './catalogo.js?v=60';
import { resolverRoupa, texturaRoupa, texturaTatuagem, VOLTA_INTEIRA, misturar } from './roupas.js?v=60';

export const PELES = ['#ffe3cc', '#f7cba4', '#e3ab7e', '#c98a5a', '#9c623c', '#6d4329'];
export const CORES_CABELO = ['#1f1b1b', '#4b2e1f', '#8b5a2b', '#d6a544', '#b8402a', '#e9e5dd', '#7b61ff', '#ff7eb6', '#27a69a'];
export const CORES_ROUPA = ['#e5533d', '#f2a03d', '#f4d35e', '#58b368', '#2a9d8f', '#4a90d9', '#5b5bd6', '#b565d9', '#ff8fab', '#f5f1e8', '#3a3f4b'];
export const CORES_CALCA = ['#2f3b52', '#4a5568', '#6b4f3a', '#1f1f24', '#c9b28a', '#5a7d5a', '#8a3b3b', '#f5f1e8', '#4a90d9'];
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
    acessorio: s(doSlot('acessorio')), pulso: sorte > 0.7 ? s(doSlot('pulso')) : '', tatuagem: ''
  };
}

// Geometrias são compartilhadas entre todos os personagens e nunca descartadas.
const G = {};
const geo = (chave, criar) => G[chave] || (G[chave] = criar());
const R = 0.25;              // raio da cabeça
export const QUADRIL = 0.36; // altura do quadril em pé (corpo de altura média)
export const ALTURA = 1.22;  // altura total em pé (idem)
const CHAPEUS = ['bone', 'gorro', 'chapeu', 'mago'];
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
  const n = 34;
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 1.25;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const a = i * 2.39996;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (z > 0.45 && y < 0.5) continue;
    pts.push([x, y, z]);
  }
  return pts;
})();

const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mistura = (a, b, t) => a + (b - a) * t;
const saltar = x => { const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
// Sobe e desce uma vez dentro de cada ciclo de `periodo` segundos (0..1).
const pulso = (s, periodo, a, b, c, d) => { const u = (s % periodo) / periodo; return suave(a, b, u) * (1 - suave(c, d, u)); };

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

  function cabelo(grupo, m, comChapeu) {
    // Medidas em "raios de cabeça".
    const E = (r, x, y, z, sx = 1, sy = 1, sz = 1) => {
      const e = malha(esferaGeo(), m, x * R, y * R, z * R);
      e.scale.set(r * sx * R, r * sy * R, r * sz * R);
      grupo.add(e);
      return e;
    };
    const calota = () => {
      const c = malha(geo('calota', () => new THREE.SphereGeometry(R * 1.05, 24, 14, 0, TAU, 0, Math.PI * 0.52)), m);
      c.rotation.x = -0.45;
      grupo.add(c);
    };
    // Capacete aberto na frente (o rosto fica de fora): raio em R, até onde desce, abertura.
    const capacete = (raio, desce, abertura, y = 0, z = 0) => {
      const g = new THREE.SphereGeometry(raio * R, 24, 14, Math.PI / 2 + abertura, TAU - abertura * 2, 0, Math.PI * desce);
      const c = malha(g, m, 0, y * R, z * R);
      c.material = m;
      c.userData.propria = true; // geometria só deste personagem
      grupo.add(c);
      return c;
    };
    const franja = () => { if (!comChapeu) E(0.5, 0, 0.66, 0.7, 1.75, 0.42, 0.6); };
    switch (cfg.cabelo) {
      case 'curto':
        calota();
        if (!comChapeu) E(0.465, 0.14, 0.72, 0.63, 1.55, 0.5, 0.85).rotation.z = -0.18;
        break;
      case 'longo':
        calota();
        E(1, 0, -0.51, -0.33, 1.04, 1.3, 0.66);
        E(0.326, 0.86, -0.56, 0.14, 0.8, 2.1, 1);
        E(0.326, -0.86, -0.56, 0.14, 0.8, 2.1, 1);
        break;
      case 'chanel':
        calota();
        capacete(1.1, 0.7, 0.8, 0, -0.03);
        franja();
        break;
      case 'coque':
        calota();
        if (comChapeu) E(0.37, 0, -0.14, -1.09);
        else E(0.42, 0, 1.05, -0.4);
        break;
      case 'rabo':
        calota();
        E(0.28, 0, 0.33, -1.05);
        E(0.28, 0, -0.33, -1.28, 0.85, 2.3, 0.85).rotation.x = 0.4;
        break;
      case 'chiquinhas':
        calota();
        franja();
        for (const lado of [1, -1]) {
          E(0.34, lado * 1.08, 0.22, -0.15);
          E(0.3, lado * 1.22, -0.38, -0.15, 0.9, 1.7, 0.9).rotation.z = lado * 0.25;
        }
        break;
      case 'cacheado':
        for (const [x, y, z] of CACHOS) {
          if (comChapeu && y > 0.15) continue;
          E(0.38, x * 0.92, y * 0.92, z * 0.92);
        }
        break;
      case 'afro':
        if (comChapeu) capacete(1.24, 0.66, 0.95, 0, -0.08);
        else {
          const topo = malha(geo('afroTopo', () => new THREE.SphereGeometry(R * 1.36, 24, 12, 0, TAU, 0, Math.PI * 0.4)), m, 0, 0.1 * R, -0.12 * R);
          topo.rotation.x = -0.12;
          grupo.add(topo);
          capacete(1.36, 0.66, 1.0, 0.1, -0.12).rotation.x = -0.12;
        }
        break;
      case 'espetado':
        calota();
        if (!comChapeu) {
          const pontas = [[0, 0.98, 0.1], [0.45, 0.85, 0.15], [-0.45, 0.85, 0.15], [0.3, 0.85, -0.4], [-0.3, 0.85, -0.4], [0, 0.75, 0.6], [0.6, 0.6, -0.2], [-0.6, 0.6, -0.2], [0, 0.7, -0.7]];
          const cima = new THREE.Vector3(0, 1, 0);
          for (const d of pontas) {
            const v = new THREE.Vector3(d[0], d[1], d[2]).normalize();
            const c = malha(geo('ponta', () => new THREE.ConeGeometry(R * 0.28, R * 0.79, 7)), m, v.x * R * 1.08, v.y * R * 1.08, v.z * R * 1.08);
            c.quaternion.setFromUnitVectors(cima, v);
            grupo.add(c);
          }
        }
        break;
      case 'topete':
        calota();
        if (!comChapeu) {
          E(0.5, 0, 0.98, 0.46, 1.3, 0.85, 1.1);
          E(0.42, 0, 1.03, 0.02, 1.2, 0.8, 1.1);
        }
        break;
      case 'moicano':
        if (!comChapeu) for (const a of [-1.0, -0.5, 0, 0.5, 0.95]) E(0.3, 0, Math.cos(a) * 1.02, Math.sin(a) * 1.02, 0.4, 1.25, 1.05).rotation.x = a;
        break;
      case 'tigela':
        capacete(1.1, 0.41, 0);
        capacete(1.045, 0.66, 1.2, 0, -0.02);
        break;
      case 'lateral':
        calota();
        if (!comChapeu) {
          E(0.5, 0.34, 0.74, 0.56, 1.7, 0.5, 0.8).rotation.z = -0.38;
          E(0.34, -0.56, 0.66, 0.5, 1.1, 0.5, 0.75).rotation.z = 0.55;
        }
        break;
      case 'ondulado':
        calota();
        E(0.95, 0, -0.38, -0.42, 1.06, 1.1, 0.6);
        for (const lado of [1, -1]) {
          E(0.36, lado * 0.93, 0.08, -0.02);
          E(0.33, lado * 1.02, -0.34, 0.03);
          E(0.3, lado * 0.93, -0.74, 0.02);
        }
        if (!comChapeu) E(0.44, -0.2, 0.74, 0.6, 1.5, 0.48, 0.8).rotation.z = 0.22;
        break;
      case 'trancas':
        calota();
        franja();
        for (const lado of [1, -1]) for (let i = 0; i < 5; i++) E(0.25 - i * 0.022, lado * (1.0 + i * 0.03), -0.05 - i * 0.33, -0.12 + i * 0.03);
        break;
      case 'coques':
        calota();
        franja();
        for (const lado of [1, -1]) {
          if (comChapeu) E(0.3, lado * 1.02, -0.1, -0.5);
          else E(0.36, lado * 0.66, 0.98, -0.12);
        }
        break;
      case 'raspado': {
        const c = malha(geo('raspado', () => new THREE.SphereGeometry(R * 1.012, 24, 14, 0, TAU, 0, Math.PI * 0.5)), m);
        c.scale.set(1.05, 0.95, 0.99);
        c.rotation.x = -0.42;
        grupo.add(c);
        break;
      }
    }
  }

  function acessorio(grupo) {
    const escuro = mat('#22252e', { roughness: 0.45 });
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
        const m = mat('#e5533d');
        const copa = malha(geo('copaBone', () => new THREE.SphereGeometry(R * 1.1, 24, 12, 0, TAU, 0, Math.PI * 0.43)), m, 0, 0.014, 0);
        copa.rotation.x = -0.14;
        const aba = malha(geo('aba', () => new THREE.CylinderGeometry(R * 0.63, R * 0.63, 0.018, 20)), m, 0, R * 0.4, R * 0.93);
        aba.scale.z = 1.2;
        aba.rotation.x = 0.14;
        grupo.add(copa, aba, malha(geo('botao', () => new THREE.SphereGeometry(0.023, 8, 6)), m, 0, R * 1.1, -0.035));
        break;
      }
      case 'gorro': {
        const m = mat('#3d7fd9');
        const copa = malha(geo('copaGorro', () => new THREE.SphereGeometry(R * 1.11, 24, 12, 0, TAU, 0, Math.PI * 0.5)), m, 0, 0.035, 0);
        copa.rotation.x = -0.2;
        const barra = malha(geo('barraGorro', () => new THREE.TorusGeometry(R * 1.08, 0.04, 8, 26)), mat('#f5f1e8'), 0, 0.052, 0);
        barra.rotation.x = Math.PI / 2 - 0.2;
        grupo.add(copa, barra, malha(geo('pompom', () => new THREE.SphereGeometry(0.07, 10, 8)), mat('#f5f1e8', { roughness: 1 }), 0, R * 1.28, -0.058));
        break;
      }
      case 'chapeu': {
        const palha = mat('#e8cf8a', { roughness: 1 });
        const g = new THREE.Group();
        g.add(malha(geo('abaChapeu', () => new THREE.CylinderGeometry(R * 1.72, R * 1.72, 0.02, 28)), palha, 0, R * 0.58, 0));
        g.add(malha(geo('copaChapeu', () => new THREE.CylinderGeometry(R * 0.79, R * 0.95, R * 0.65, 22)), palha, 0, R * 0.93, 0));
        g.add(malha(geo('fita', () => new THREE.CylinderGeometry(R * 0.965, R * 0.975, R * 0.19, 22)), mat('#c44536'), 0, R * 0.72, 0));
        g.rotation.x = -0.12;
        grupo.add(g);
        break;
      }
      case 'mago': {
        const roxo = mat('#6a4bc4');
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
    const eS = 1 + 0.5 * m + 0.28 * f, eA = (1 + 0.3 * m + 0.18 * f) * (v.larga ? 1.5 : 1);
    const ombroX = 0.2 + 0.04 * m + 0.045 * f;
    const eC = 1 + 0.32 * f + 0.22 * m, eK = 1 + 0.16 * f + 0.15 * m;
    const sepQ = 0.082 + 0.02 * f + 0.008 * m;
    const cabY = 0.39 * Lt + 0.21, yG = 0.39 * Lt - 0.026;
    const sxC = 1.05 + 0.03 * f;
    topo = (hQ + cabY + 0.26) * ku;

    const tecido = { roughness: v.liso ? 0.42 : 0.8 };
    const mPele = mat(cfg.pele), mCabelo = mat(cfg.corCabelo, { roughness: 0.9 });
    const mTorso = v.torso.pintar ? matTex('torso', v.torso.cor, v.torso.pintar, v.torso.paleta, tecido) : mat(v.torso.cor, tecido);
    const mManga = mat(v.corManga, tecido);
    const mPernaLisa = mat(v.corPerna);
    const mPerna = v.pintarPerna ? matTex('perna', v.corPerna, v.pintarPerna, v.paletaPerna) : mPernaLisa;
    const mAnel = v.anel ? mat(v.anel) : null;
    const mSapato = mat('#2f3340');
    const mSola = mat('#1c1e26', { roughness: 0.9 });
    const comChapeu = CHAPEUS.includes(cfg.acessorio);

    const braco = lado => {
      const ombro = new THREE.Group();
      ombro.position.set(lado * ombroX, 0.31 * Lt, 0);
      const mSup = v.manga === 'sem' ? mPele : mManga;
      const sup = malha(geo('bracoSup', () => new THREE.CapsuleGeometry(0.05, 0.08, 5, 10)), mSup, 0, -0.07, 0);
      sup.scale.set(eS, 1, eS);
      ombro.add(sup);
      if (m > 0.25) {
        const deltoide = malha(esferaGeo(), mSup, 0, -0.012, 0);
        deltoide.scale.setScalar(0.05 * eS + 0.012 * m);
        ombro.add(deltoide);
      }
      const cotovelo = new THREE.Group();
      cotovelo.position.y = -0.15;
      const ante = malha(geo('antebraco', () => new THREE.CapsuleGeometry(0.045, 0.07, 5, 10)), v.manga === 'longa' ? mManga : mPele, 0, -0.07, 0);
      ante.scale.set(eA, 1, eA);
      cotovelo.add(ante);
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
      const coxa = malha(geo('coxa', () => alturaLinear(new THREE.CapsuleGeometry(0.07, 0.07, 5, 10))), coberta ? mPerna : mPele, 0, -0.075 * Lp, 0);
      coxa.scale.set(eC, Lp, eC);
      quadril.add(coxa);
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
      const canela = malha(geo('canela', () => alturaLinear(new THREE.CapsuleGeometry(0.06, 0.06, 5, 10))), v.pernas === 'calca' ? (v.soCoxa ? mPernaLisa : mPerna) : mPele, 0, -0.07 * Lp, 0);
      canela.scale.set(eK, Lp, eK);
      joelho.add(canela);
      if (v.pernas === 'calca' && v.sino) joelho.add(malha(geo('sino', () => new THREE.CylinderGeometry(0.058, 0.092, 0.1, 14)), mPernaLisa, 0, -0.1 * Lp, 0));
      if (v.pernas === 'calca' && mAnel) {
        const s = malha(geo('anelPerna', () => new THREE.CylinderGeometry(0.064, 0.064, 0.028, 14)), mAnel, 0, -0.118 * Lp, 0);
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

    if (cfg.barba !== 'nenhuma') barba(cabeca, mCabelo);
    cabelo(cabeca, cfg.cabelo === 'raspado' ? mat(misturar(cfg.corCabelo, cfg.pele, 0.3), { roughness: 1 }) : mCabelo, comChapeu);
    acessorio(cabeca);

    const d = braco(1), e = braco(-1);
    tronco.add(d.ombro, e.ombro);
    // Tatuagem no antebraço (mangas compridas escondem)
    if (cfg.tatuagem && v.manga !== 'longa') {
      const tex = texturaTatuagem(cfg.tatuagem);
      texs.push(tex);
      const mTat = mat('#ffffff', { map: tex, transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 });
      const volta = !!VOLTA_INTEIRA[cfg.tatuagem], r = 0.045 * eA + 0.0012;
      for (const lado of volta ? [1, -1] : [1]) {
        const g = volta ? geo('tatVolta', () => new THREE.CylinderGeometry(1, 1, 1, 20, 1, true))
          : geo('tat' + lado, () => new THREE.CylinderGeometry(1, 1, 1, 12, 1, true, lado * Math.PI / 4 - 0.85, 1.7));
        const t = new THREE.Mesh(g, mTat);
        t.scale.set(r, volta ? 0.05 : 0.068, r);
        t.position.y = volta ? -0.06 : -0.07;
        (lado === 1 ? d : e).cotovelo.add(t);
      }
    }
    if (cfg.pulso) pulseira(e.cotovelo, 0.045 * eA);

    const frente = new THREE.Group();     // âncora para o que se segura com as duas mãos
    frente.position.set(0, 0.2 * Lt, 0.27 + 0.085 * f);
    tronco.add(frente);
    const ombroPet = new THREE.Group();   // poleiro do periquito
    ombroPet.position.set(-(ombroX + 0.035), 0.31 * Lt + 0.075, 0);
    tronco.add(ombroPet);

    p = { corpo, tronco, torso, cabeca, olhos, mOlho, boca, d, e, pd, pe, frente, ombroPet, chao, saia, Lt };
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
  function calcular(st, s) {
    const a = {
      y: hQ, z: 0, incl: 0, torY: 0, torZ: 0, cabX: 0, cabY: 0, cabZ: 0,
      oDx: 0.04, oDz: 0.17, cD: -0.18, gD: 0, oEx: 0.04, oEz: 0.17, cE: -0.18, gE: 0,
      pD: 0, jD: 0, pE: 0, jE: 0, ab: 0.03, salto: 0
    };
    const bracos = (ox, c, g = 0, oz = 0.12) => { a.oDx = a.oEx = ox; a.cD = a.cE = c; a.gD = a.gE = g; a.oDz = a.oEz = oz; };
    const balancar = (v, amp) => { a.jD = 1.45 + Math.sin(s * v) * amp; a.jE = 1.45 - Math.sin(s * v) * amp; };
    gole = 0;
    sinal = 0;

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
        a.incl = 0.12; a.cabX = 0.2 + Math.sin(s * 0.7) * 0.02; a.cabY = Math.sin(s * 0.31) * 0.07;
        a.oDx = -0.92 + w * 0.04; a.cD = -0.72 + w * 0.07; a.oEx = -0.92 + w2 * 0.04; a.cE = -0.72 + w2 * 0.07;
        a.gD = a.gE = 0.3; a.oDz = a.oEz = 0.1;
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

  // st: { base, gesto, hip, passo, grav, correr, efeito, carregando, dormindo, desde, lance, sinc }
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
    p.torso.scale.y = p.Lt * (1 + Math.sin(s * 1.8) * 0.014);

    if (efeitoAtual !== efeito + cfg.olhos) {
      efeitoAtual = efeito + cfg.olhos;
      const c = efeito === 'zen' ? '#e2463c' : cfg.corOlhos;
      p.mOlho.iris.color.set(c);
      p.mOlho.pupila.color.set(misturar(c, '#000000', 0.55));
      p.mOlho.contorno.color.set(misturar(c, '#101014', 0.72));
      for (const o of p.olhos) o.palpebra.visible = efeito === 'zen' || cfg.olhos === 'sono';
    }
    const fechado = st.dormindo || (cfg.olhos !== 'feliz' && efeito !== 'acelerado' && (s % 4.3) < 0.13);
    const esc = efeito === 'acelerado' ? 1.22 : 1;
    for (const o of p.olhos) o.globo.scale.set(esc, cfg.olhos === 'feliz' ? esc : esc * (fechado ? 0.1 : 1), 1);
    p.boca.scale.setScalar(efeito === 'acelerado' ? 1.25 : 1);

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
    get tempo() { return relogio; },
    get escala() { return ku; },
    get altura() { return topo; },
    get maoD() { return p.d.mao; },
    get maoE() { return p.e.mao; },
    get frente() { return p.frente; },
    get ombroPet() { return p.ombroPet; },
    get chao() { return p.chao; },
    get cabeca() { return p.cabeca; }
  };
}
