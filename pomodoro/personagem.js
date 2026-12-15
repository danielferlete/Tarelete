// Personagem "chibi" (cabeça grande, corpo curto), montado só com primitivas do three.js.
// Origem do grupo = ponto do chão onde ele está; o personagem olha para +Z.
import * as THREE from 'three';
import { ITENS } from './catalogo.js?v=2';

export const PELES = ['#ffe3cc', '#f7cba4', '#e3ab7e', '#c98a5a', '#9c623c', '#6d4329'];
export const CORES_CABELO = ['#1f1b1b', '#4b2e1f', '#8b5a2b', '#d6a544', '#b8402a', '#e9e5dd', '#7b61ff', '#ff7eb6', '#27a69a'];
export const CORES_ROUPA = ['#e5533d', '#f2a03d', '#f4d35e', '#58b368', '#2a9d8f', '#4a90d9', '#5b5bd6', '#b565d9', '#ff8fab', '#f5f1e8', '#3a3f4b'];
export const CORES_CALCA = ['#2f3b52', '#4a5568', '#6b4f3a', '#1f1f24', '#c9b28a', '#5a7d5a', '#8a3b3b', '#f5f1e8', '#4a90d9'];
export const CORES_OLHOS = ['#1c1c22', '#5a3a22', '#2f6fb5', '#2f8f5b', '#7a55c7', '#7d8794'];
export const CABELOS = [
  ['curto', 'Curto'], ['longo', 'Longo'], ['chanel', 'Chanel'], ['coque', 'Coque'], ['rabo', 'Rabo'], ['chiquinhas', 'Chiquinhas'],
  ['cacheado', 'Cacheado'], ['afro', 'Black power'], ['espetado', 'Espetado'], ['topete', 'Topete'], ['moicano', 'Moicano'], ['careca', 'Careca']
];
export const OLHOS = [['redondo', 'Redondos'], ['oval', 'Ovais'], ['brilho', 'Brilhantes'], ['feliz', 'Sorridentes'], ['sono', 'Sonolentos'], ['cilios', 'Com cílios']];
export const ACESSORIOS = ITENS.filter(i => i.slot === 'acessorio').map(i => [i.id, i.nome]);

export const PRESETS = [
  { pele: '#f7cba4', cabelo: 'curto', corCabelo: '#4b2e1f', olhos: 'redondo', corOlhos: '#1c1c22', camisa: '#4a90d9', calca: '#2f3b52', acessorio: 'nenhum', barba: false },
  { pele: '#e3ab7e', cabelo: 'longo', corCabelo: '#1f1b1b', olhos: 'cilios', corOlhos: '#5a3a22', camisa: '#e5533d', calca: '#4a5568', acessorio: 'oculos', barba: false },
  { pele: '#9c623c', cabelo: 'afro', corCabelo: '#1f1b1b', olhos: 'brilho', corOlhos: '#1c1c22', camisa: '#f4d35e', calca: '#1f1f24', acessorio: 'fones', barba: false },
  { pele: '#ffe3cc', cabelo: 'coque', corCabelo: '#b8402a', olhos: 'oval', corOlhos: '#2f8f5b', camisa: '#58b368', calca: '#c9b28a', acessorio: 'nenhum', barba: false },
  { pele: '#c98a5a', cabelo: 'topete', corCabelo: '#1f1b1b', olhos: 'redondo', corOlhos: '#1c1c22', camisa: '#f5f1e8', calca: '#6b4f3a', acessorio: 'bone', barba: true },
  { pele: '#6d4329', cabelo: 'careca', corCabelo: '#1f1b1b', olhos: 'sono', corOlhos: '#1c1c22', camisa: '#2a9d8f', calca: '#2f3b52', acessorio: 'oculos', barba: true },
  { pele: '#f7cba4', cabelo: 'chiquinhas', corCabelo: '#d6a544', olhos: 'feliz', corOlhos: '#2f6fb5', camisa: '#ff8fab', calca: '#4a5568', acessorio: 'nenhum', barba: false },
  { pele: '#e3ab7e', cabelo: 'espetado', corCabelo: '#7b61ff', olhos: 'oval', corOlhos: '#7a55c7', camisa: '#3a3f4b', calca: '#1f1f24', acessorio: 'gorro', barba: false }
];

const HEX = /^#[0-9a-f]{6}$/i;
const cor = (v, padrao) => (typeof v === 'string' && HEX.test(v) ? v.toLowerCase() : padrao);
const umDe = (v, lista, padrao) => (lista.some(([id]) => id === v) ? v : padrao);

// Os dados do personagem chegam de outras pessoas pela sala: sempre validar.
export function normalizarChar(c) {
  c = c && typeof c === 'object' ? c : {};
  const p = PRESETS[0];
  return {
    pele: cor(c.pele, p.pele),
    cabelo: umDe(c.cabelo, CABELOS, p.cabelo),
    corCabelo: cor(c.corCabelo, p.corCabelo),
    olhos: umDe(c.olhos, OLHOS, 'redondo'),
    corOlhos: cor(c.corOlhos, p.corOlhos),
    camisa: cor(c.camisa, p.camisa),
    calca: cor(c.calca, p.calca),
    acessorio: umDe(c.acessorio, ACESSORIOS, 'nenhum'),
    barba: c.barba === true
  };
}

// Sorteia só entre os acessórios que a pessoa pode usar.
export function charAleatorio(acessorios) {
  const s = l => l[Math.floor(Math.random() * l.length)];
  return {
    pele: s(PELES), cabelo: s(CABELOS)[0], corCabelo: s(CORES_CABELO), olhos: s(OLHOS)[0], corOlhos: s(CORES_OLHOS),
    camisa: s(CORES_ROUPA), calca: s(CORES_CALCA), acessorio: s(acessorios && acessorios.length ? acessorios : ['nenhum']),
    barba: Math.random() < 0.2
  };
}

// Geometrias são compartilhadas entre todos os personagens e nunca descartadas.
const G = {};
const geo = (chave, criar) => G[chave] || (G[chave] = criar());
const R = 0.25;              // raio da cabeça
export const QUADRIL = 0.36; // altura do quadril em pé
export const ALTURA = 1.22;  // altura total em pé
const CHAPEUS = ['bone', 'gorro', 'chapeu', 'mago'];
const TAU = Math.PI * 2;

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

export function criarPersonagem(cfgInicial) {
  const raiz = new THREE.Group();
  let cfg = normalizarChar(cfgInicial);
  let mats = [];
  let p = null; // partes animadas
  const fase = Math.random() * 20;
  let pose = null;
  let relogio = fase;      // tempo próprio: corre mais rápido com café, mais devagar com chá
  let nasceu = performance.now();
  let efeitoAtual = '';

  const mat = (c, extra) => {
    const m = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.8, metalness: 0 }, extra));
    mats.push(m);
    return m;
  };
  const malha = (g, m, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(g, m);
    o.position.set(x, y, z);
    o.castShadow = true;
    o.receiveShadow = true;
    return o;
  };
  const esferaGeo = () => geo('esf', () => new THREE.SphereGeometry(1, 16, 12));

  function braco(lado, mCamisa, mPele) {
    const ombro = new THREE.Group();
    ombro.position.set(lado * 0.2, 0.31, 0);
    ombro.add(malha(geo('bracoSup', () => new THREE.CapsuleGeometry(0.05, 0.08, 5, 10)), mCamisa, 0, -0.07, 0));
    const cotovelo = new THREE.Group();
    cotovelo.position.y = -0.15;
    cotovelo.add(malha(geo('antebraco', () => new THREE.CapsuleGeometry(0.045, 0.07, 5, 10)), mPele, 0, -0.07, 0));
    cotovelo.add(malha(geo('mao', () => new THREE.SphereGeometry(0.056, 12, 10)), mPele, 0, -0.155, 0));
    const mao = new THREE.Group();   // âncora para o que a mão segura
    mao.position.set(0, -0.165, 0.02);
    cotovelo.add(mao);
    ombro.add(cotovelo);
    return { ombro, cotovelo, mao };
  }

  function perna(lado, mCalca, mSapato) {
    const quadril = new THREE.Group();
    quadril.position.set(lado * 0.082, 0, 0);
    quadril.add(malha(geo('coxa', () => new THREE.CapsuleGeometry(0.07, 0.07, 5, 10)), mCalca, 0, -0.075, 0));
    const joelho = new THREE.Group();
    joelho.position.y = -0.16;
    joelho.add(malha(geo('canela', () => new THREE.CapsuleGeometry(0.06, 0.06, 5, 10)), mCalca, 0, -0.07, 0));
    const pe = malha(esferaGeo(), mSapato, 0, -0.165, 0.032);
    pe.scale.set(0.07, 0.05, 0.108);
    joelho.add(pe);
    quadril.add(joelho);
    return { quadril, joelho };
  }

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

  function olho(lado, mIris, mPupila, mPele) {
    const g = new THREE.Group();
    g.position.set(lado * 0.098, -0.02, 0.222);
    g.rotation.y = lado * 0.3;
    const tam = { redondo: [1, 1], oval: [0.85, 1.32], brilho: [1.18, 1.3], sono: [1, 1], cilios: [1, 1.1], feliz: [1, 1] }[cfg.olhos];
    const globo = new THREE.Group();
    g.add(globo);
    if (cfg.olhos === 'feliz') {
      const arco = new THREE.Mesh(geo('olhoFeliz', () => new THREE.TorusGeometry(0.032, 0.009, 6, 14, Math.PI)), mPupila);
      arco.position.z = 0.008;
      globo.add(arco);
    } else {
      const iris = new THREE.Mesh(esferaGeo(), mIris);
      iris.scale.set(0.038 * tam[0], 0.038 * tam[1], 0.014);
      const pupila = new THREE.Mesh(esferaGeo(), mPupila);
      pupila.scale.set(0.022 * tam[0], 0.024 * tam[1], 0.012);
      pupila.position.z = 0.007;
      const brilho = new THREE.Mesh(geo('brilho', () => new THREE.SphereGeometry(0.009, 8, 6)), mat('#ffffff', { roughness: 0.2 }));
      brilho.position.set(0.012, 0.016 * tam[1], 0.016);
      globo.add(iris, pupila, brilho);
      if (cfg.olhos === 'brilho') {
        const b2 = new THREE.Mesh(geo('brilho2', () => new THREE.SphereGeometry(0.005, 6, 5)), brilho.material);
        b2.position.set(-0.012, -0.014, 0.016);
        globo.add(b2);
      }
      if (cfg.olhos === 'cilios') {
        for (const [dx, rz] of [[0.03, -0.75], [0.04, -1.15]]) {
          const c = new THREE.Mesh(geo('cilio', () => new THREE.CapsuleGeometry(0.0045, 0.022, 3, 6)), mPupila);
          c.position.set(lado * dx, 0.04 - (dx - 0.03) * 1.6, 0.004);
          c.rotation.z = lado * rz;
          g.add(c);
        }
      }
    }
    // Pálpebra: aparece nos olhos sonolentos e com o chá tranquilizante.
    const palpebra = new THREE.Mesh(geo('palpebra', () => new THREE.SphereGeometry(1, 14, 8, 0, TAU, 0, Math.PI / 2)), mPele);
    palpebra.scale.set(0.043 * tam[0], 0.043 * tam[1], 0.02);
    palpebra.position.set(0, 0.004, 0.003);
    palpebra.visible = false;
    g.add(palpebra);
    return { g, globo, palpebra, tam };
  }

  function montar() {
    raiz.traverse(o => { if (o.userData.propria && o.geometry) o.geometry.dispose(); });
    const guardados = p ? [p.d.mao, p.e.mao, p.frente, p.ombroPet].map(a => a.children.slice()) : null;
    raiz.clear();
    mats.forEach(m => m.dispose());
    mats = [];
    const mPele = mat(cfg.pele), mCabelo = mat(cfg.corCabelo, { roughness: 0.9 });
    const mCamisa = mat(cfg.camisa), mCalca = mat(cfg.calca), mSapato = mat('#2f3340');
    const mPupila = mat('#17171c', { roughness: 0.3 }), mIris = mat(cfg.corOlhos, { roughness: 0.35 });
    const comChapeu = CHAPEUS.includes(cfg.acessorio);

    const corpo = new THREE.Group();
    corpo.position.y = QUADRIL;
    raiz.add(corpo);
    const pd = perna(1, mCalca, mSapato), pe = perna(-1, mCalca, mSapato);
    corpo.add(pd.quadril, pe.quadril);

    // Tronco: gira no quadril para inclinar
    const tronco = new THREE.Group();
    corpo.add(tronco);
    const torso = malha(geo('torso', () => new THREE.CapsuleGeometry(0.15, 0.11, 6, 16)), mCamisa, 0, 0.185, 0);
    torso.scale.set(1.08, 1, 0.92);
    tronco.add(torso);
    const barra = malha(geo('barraCamisa', () => new THREE.CylinderGeometry(0.158, 0.172, 0.085, 18)), mCamisa, 0, 0.04, 0);
    barra.scale.z = 0.9;
    tronco.add(barra);

    const cabeca = new THREE.Group();
    cabeca.position.set(0, 0.6, 0.012);
    tronco.add(cabeca);
    const cranio = malha(geo('cranio', () => new THREE.SphereGeometry(R, 30, 22)), mPele);
    cranio.scale.set(1.05, 0.95, 0.99);
    cabeca.add(cranio);
    const orelha = geo('orelha', () => new THREE.SphereGeometry(0.046, 10, 8));
    cabeca.add(malha(orelha, mPele, R * 1.02, -0.02, 0), malha(orelha, mPele, -R * 1.02, -0.02, 0));

    const olhos = [olho(1, mIris, mPupila, mPele), olho(-1, mIris, mPupila, mPele)];
    for (const o of olhos) cabeca.add(o.g);
    const mBochecha = mat('#ff8f8f', { transparent: true, opacity: 0.5, roughness: 1, depthWrite: false });
    for (const lado of [1, -1]) {
      const bochecha = new THREE.Mesh(geo('bochecha', () => new THREE.CircleGeometry(0.036, 14)), mBochecha);
      bochecha.position.set(lado * 0.158, -0.078, 0.188);
      bochecha.rotation.y = lado * 0.68;
      cabeca.add(bochecha);
    }
    const boca = new THREE.Mesh(geo('boca', () => new THREE.TorusGeometry(0.03, 0.0075, 6, 14, Math.PI)), mat('#8a3f33'));
    boca.position.set(0, -0.088, 0.232);
    boca.rotation.z = Math.PI;
    cabeca.add(boca);

    if (cfg.barba) {
      const b = malha(geo('barba', () => new THREE.SphereGeometry(R * 1.035, 22, 10, Math.PI * 0.1, Math.PI * 0.8, Math.PI * 0.68, Math.PI * 0.32)), mCabelo);
      b.scale.set(1.05, 0.95, 0.99);
      cabeca.add(b);
    }
    cabelo(cabeca, mCabelo, comChapeu);
    acessorio(cabeca);

    const d = braco(1, mCamisa, mPele), e = braco(-1, mCamisa, mPele);
    tronco.add(d.ombro, e.ombro);
    const frente = new THREE.Group();     // âncora para o que se segura com as duas mãos
    frente.position.set(0, 0.2, 0.27);
    tronco.add(frente);
    const ombroPet = new THREE.Group();   // poleiro do periquito
    ombroPet.position.set(-0.235, 0.385, 0);
    tronco.add(ombroPet);

    p = { corpo, tronco, torso, cabeca, olhos, mIris, boca, d, e, pd, pe, frente, ombroPet };
    if (guardados) [d.mao, e.mao, frente, ombroPet].forEach((a, i) => guardados[i].forEach(f => a.add(f)));
    efeitoAtual = '';
    if (pose) aplicarPose();
  }

  function aplicarPose() {
    p.corpo.position.set(0, pose.y + pose.salto, pose.z);
    p.tronco.rotation.set(pose.incl, pose.torY, pose.torZ);
    p.cabeca.rotation.set(pose.cabX, pose.cabY, pose.cabZ);
    p.d.ombro.rotation.set(pose.oDx, 0, pose.oDz);
    p.e.ombro.rotation.set(pose.oEx, 0, -pose.oEz);
    p.d.cotovelo.rotation.set(pose.cD, 0, -pose.gD);
    p.e.cotovelo.rotation.set(pose.cE, 0, pose.gE);
    p.pd.quadril.rotation.set(pose.pD, 0, pose.ab);
    p.pe.quadril.rotation.set(pose.pE, 0, -pose.ab);
    p.pd.joelho.rotation.x = pose.jD;
    p.pe.joelho.rotation.x = pose.jE;
  }

  // Ângulos-alvo de cada junta para a postura (base) e o gesto pedidos.
  // Braços: oX gira para a frente (negativo), oZ abre para o lado, c dobra o cotovelo, g vira o antebraço para dentro.
  let gole = 0;
  function calcular(st, s) {
    const a = {
      y: QUADRIL, z: 0, incl: 0, torY: 0, torZ: 0, cabX: 0, cabY: 0, cabZ: 0,
      oDx: 0.04, oDz: 0.17, cD: -0.18, gD: 0, oEx: 0.04, oEz: 0.17, cE: -0.18, gE: 0,
      pD: 0, jD: 0, pE: 0, jE: 0, ab: 0.03, salto: 0
    };
    const bracos = (ox, c, g = 0, oz = 0.12) => { a.oDx = a.oEx = ox; a.cD = a.cE = c; a.gD = a.gE = g; a.oDz = a.oEz = oz; };
    const balancar = (v, amp) => { a.jD = 1.45 + Math.sin(s * v) * amp; a.jE = 1.45 - Math.sin(s * v) * amp; };
    gole = 0;

    switch (st.base) {
      case 'sentado':
        a.y = st.hip || 0.58; a.pD = a.pE = -1.5; a.jD = a.jE = 1.45; a.ab = 0.05;
        break;
      case 'chao':
        a.y = 0.078; a.pD = a.pE = -1.5; a.jD = a.jE = 0.12; a.ab = 0.1;
        break;
      case 'joelhos':
        a.y = 0.215; a.pD = a.pE = -0.25; a.jD = a.jE = 1.95; a.incl = 0.3;
        break;
      case 'andar': {
        const c = st.passo || 0, lua = (st.grav || 1) < 1;
        a.pD = Math.sin(c) * 0.8; a.pE = -a.pD;
        a.jD = Math.max(0, -Math.cos(c)) * 0.9; a.jE = Math.max(0, Math.cos(c)) * 0.9;
        a.oDx = -Math.sin(c) * 0.7; a.oEx = Math.sin(c) * 0.7; a.cD = a.cE = -0.5;
        a.salto = Math.abs(Math.sin(c)) * (lua ? 0.2 : 0.03);
        a.torZ = Math.sin(c) * 0.05; a.incl = lua ? 0.02 : 0.1; a.cabX = -0.04;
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
      case 'comer': { // leva o que estiver na mão direita até a boca
        const g = gole = pulso(s, 7, 0.1, 0.22, 0.42, 0.56);
        a.incl = -0.06; a.cabX = 0.02 + g * 0.12; a.cabY = Math.sin(s * 0.45) * 0.3 * (1 - g);
        a.oDx = mistura(-0.75, -1.35, g); a.cD = mistura(-0.9, -1.8, g); a.gD = mistura(0.25, 0.9, g); a.oDz = mistura(0.1, 0.32, g);
        a.oEx = -0.45; a.cE = -0.95; a.gE = 0.2;
        balancar(2.2, 0.18);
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
      case 'celular':
        a.incl = 0.06; a.cabX = 0.34; a.cabY = -0.08;
        a.oDx = -1.05; a.cD = -1.5 + Math.sin(s * 3) * 0.03; a.gD = 0.55; a.oDz = 0.1;
        a.oEx = -0.5; a.cE = -0.95; a.gE = 0.25;
        break;
      case 'videogame':
        a.incl = 0.1; a.cabX = 0.32; a.torZ = Math.sin(s * 7) * 0.03;
        bracos(-0.8, -1.3, 0.6, 0.06);
        a.oDx += Math.sin(s * 11) * 0.03; a.oEx += Math.sin(s * 9) * 0.03;
        break;
      case 'cubo':
        a.incl = 0.08; a.cabX = 0.3; a.cabZ = Math.sin(s * 1.5) * 0.08;
        bracos(-0.85, -1.3, 0.6, 0.06);
        a.cD += Math.sin(s * 6) * 0.14; a.cE -= Math.sin(s * 6) * 0.14;
        break;
      case 'trico':
        a.incl = 0.06; a.cabX = 0.28;
        bracos(-0.75, -1.4, 0.62, 0.06);
        a.cD += Math.sin(s * 5) * 0.12; a.cE += Math.sin(s * 5 + 2) * 0.12;
        break;
      case 'ukulele':
        a.incl = -0.04; a.cabX = 0.05; a.cabZ = Math.sin(s * 3) * 0.12; a.torZ = Math.sin(s * 3) * 0.04;
        a.oEx = -0.85; a.cE = -1.15; a.oEz = 0.45; a.gE = 0.1;
        a.oDx = -0.5; a.cD = -1.35 + Math.sin(s * 10) * 0.22; a.gD = 0.7; a.oDz = 0.1;
        break;
      case 'ioio':
        a.cabX = 0.12; a.cabY = -0.2;
        a.oDx = -1.25; a.cD = -0.35 + Math.sin(s * 4) * 0.3; a.oDz = 0.3;
        a.oEx = -0.4; a.cE = -0.9;
        break;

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
      case 'chutar': { // embaixadinhas
        const w = Math.max(0, Math.sin(s * 5.2));
        a.pD = -1.0 * w; a.jD = 0.5 - w * 0.3; a.salto = w * 0.02;
        a.oDz = a.oEz = 0.75; a.oDx = a.oEx = -0.2; a.torZ = 0.06; a.cabX = 0.2;
        break;
      }
      case 'surfar':
        a.ab = 0.38; a.y = 0.33; a.pD = a.pE = -0.35; a.jD = a.jE = 0.7;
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
    }

    if (st.carregando) { a.oDx = -0.95; a.cD = -1.05; a.gD = 0.25; a.oDz = 0.1; }
    if (st.efeito === 'acelerado') {
      a.cabZ += Math.sin(s * 23) * 0.035; a.torZ += Math.sin(s * 19) * 0.02; a.z += Math.sin(s * 31) * 0.004;
    } else if (st.efeito === 'zen') {
      a.torZ += Math.sin(s * 0.9) * 0.07; a.cabZ += Math.sin(s * 0.9 + 0.6) * 0.1; a.cabX += 0.06;
    }
    return a;
  }

  // st: { base, gesto, hip, passo, grav, efeito, carregando, dormindo }
  function atualizar(t, dt, st) {
    const efeito = st.efeito || '';
    relogio += dt * (efeito === 'acelerado' ? 1.9 : efeito === 'zen' ? 0.6 : 1);
    const s = relogio;
    const a = calcular(st, s);
    if (!pose) pose = a;
    else {
      const k = 1 - Math.exp(-dt * (st.base === 'andar' ? 20 : 9));
      for (const c in a) pose[c] += (a[c] - pose[c]) * k;
    }
    aplicarPose();
    p.torso.scale.y = 1 + Math.sin(s * 1.8) * 0.014;

    if (efeitoAtual !== efeito + cfg.olhos) {
      efeitoAtual = efeito + cfg.olhos;
      p.mIris.color.set(efeito === 'zen' ? '#e2463c' : cfg.corOlhos);
      for (const o of p.olhos) o.palpebra.visible = efeito === 'zen' || cfg.olhos === 'sono';
    }
    const fechado = st.dormindo || (cfg.olhos !== 'feliz' && efeito !== 'acelerado' && (s % 4.3) < 0.13);
    const esc = efeito === 'acelerado' ? 1.22 : 1;
    for (const o of p.olhos) o.globo.scale.set(esc, cfg.olhos === 'feliz' ? esc : esc * (fechado ? 0.1 : 1), 1);
    p.boca.scale.setScalar(efeito === 'acelerado' ? 1.25 : 1);

    const idade = Math.min(1, (performance.now() - nasceu) / 480);
    raiz.scale.setScalar(Math.max(0.001, saltar(idade)));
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
    },
    get gole() { return gole; },
    get maoD() { return p.d.mao; },
    get maoE() { return p.e.mao; },
    get frente() { return p.frente; },
    get ombroPet() { return p.ombroPet; },
    get cabeca() { return p.cabeca; }
  };
}
