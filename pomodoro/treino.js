// Estação de treino: a segunda forma de fazer o pomodoro. Quem clica nela troca a mesa pelo treino (e a escolha
// fica guardada); cada cenário tem a sua, com lugar para quatro pessoas. Onde há mais de um aparelho, as pessoas
// fazem um rodízio: cada uma começa no primeiro e, a cada TREINO.duracao segundos, passa para o seguinte
// (quem encontra o seu ocupado vai para o próximo livre: a conta é feita em app.js, etapasDoTreino).

import * as THREE from 'three';
import { PECAS } from './cenarios.js?v=75';

const { M, MAD, acesa, B, malha, caixa, cil, esf, cone, gira, haste, suave, mover, marcador } = PECAS;

export const TREINO = { duracao: 50, fixa: null };   // fixa: prende o rodízio numa etapa (só para testes)

const TAU = Math.PI * 2, MEIA = Math.PI / 2;
const V = new THREE.Vector3(), EIXO_Y = new THREE.Vector3(0, 1, 0);
const metal = (cor = '#c9ced6') => M(cor, { roughness: 0.32, metalness: 0.65 });
const ferro = () => M('#3a3f4b', { roughness: 0.45, metalness: 0.45 });
const SUOR = ['✦', '#ffd166', 7];

// Textura pequena desenhada na hora (tábuas do deque, lona da esteira, placas de borracha).
function textura(w, h, desenhar, rx = 1, ry = 1) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  desenhar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 4;
  return t;
}
const tabuas = (cor, risco, rx, ry) => textura(64, 64, (x, w, h) => {
  x.fillStyle = cor; x.fillRect(0, 0, w, h);
  x.fillStyle = risco;
  for (let i = 0; i < 4; i++) x.fillRect(0, i * 16, w, 1.5);
  x.fillRect(20, 0, 1.5, 16); x.fillRect(46, 16, 1.5, 16); x.fillRect(10, 32, 1.5, 16); x.fillRect(36, 48, 1.5, 16);
}, rx, ry);

// Cilindro de comprimento 1 que depois é esticado entre dois pontos (elástico, mangueira).
function fio(raio, mat) {
  const m = malha(cil(raio, raio, 1, 8), mat);
  m.userData.entre = (a, b) => {
    V.copy(b).sub(a);
    const d = V.length() || 1e-4;
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(EIXO_Y, V.divideScalar(d));
    m.scale.y = d;
  };
  return m;
}
// Onde ficam as mãos de quem está em `pos` olhando para `rot`: meia = distância de cada mão ao centro,
// frente = quanto à frente do corpo. Devolve [mão d, mão e] (a mão "d" fica do lado +x do personagem).
function maosEm(pos, rot, y, meia, frente = 0) {
  const fx = Math.sin(rot), fz = Math.cos(rot), lx = Math.cos(rot), lz = -Math.sin(rot);
  return [[pos[0] + fx * frente + lx * meia, y, pos[1] + fz * frente + lz * meia], [pos[0] + fx * frente - lx * meia, y, pos[1] + fz * frente - lz * meia]];
}
// Fecha e suaviza o caminho da corrida: pontos a cada ~35 cm.
function pista(pontos) {
  const curva = new THREE.CatmullRomCurve3(pontos.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'catmullrom', 0.5);
  const n = Math.max(24, Math.round(curva.getLength() / 0.35));
  return curva.getSpacedPoints(n).slice(0, n).map(v => [v.x, v.z]);
}
// Halter pequeno, deitado ao longo de x.
function halter(cor, k = 1) {
  const g = new THREE.Group();
  g.add(gira(malha(cil(0.009, 0.009, 0.12, 8), metal()), 0, 0, MEIA));
  for (const x of [-0.048, 0.048]) g.add(gira(malha(cil(0.034, 0.034, 0.028, 14), ferro(), x, 0, 0), 0, 0, MEIA), gira(malha(cil(0.026, 0.026, 0.012, 14), M(cor, { roughness: 0.5 }), x * 1.42, 0, 0), 0, 0, MEIA));
  g.scale.setScalar(k);
  return g;
}
// Barra com anilhas, deitada ao longo de z, com o centro na origem.
function barraDePeso(comprimento, cores, raio = 0.15) {
  const g = new THREE.Group();
  g.add(gira(malha(cil(0.014, 0.014, comprimento, 10), metal()), MEIA, 0, 0));
  for (const s of [-1, 1]) {
    cores.forEach((cor, i) => g.add(gira(malha(cil(raio - i * 0.03, raio - i * 0.03, 0.035, 20), M(cor, { roughness: 0.55 }), 0, 0, s * (comprimento / 2 - 0.13 + i * 0.04)), MEIA, 0, 0)));
    g.add(gira(malha(cil(0.024, 0.024, 0.04, 10), metal(), 0, 0, s * (comprimento / 2 - 0.045)), MEIA, 0, 0));
  }
  return g;
}

// ───────────────────────── Casa: cantinho do treino ─────────────────────────
// Esteira (a corrida), halteres pequenos, elástico e colchonete, num canto forrado de placas de borracha.
function casa(g) {
  const placas = textura(64, 64, (x, w, h) => {
    x.fillStyle = '#4b5563'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#566173'; x.fillRect(0, 0, w / 2, h / 2); x.fillRect(w / 2, h / 2, w / 2, h / 2);
  }, 3, 2);
  g.add(malha(caixa(2.9, 0.024, 2.06), M('#ffffff', { map: placas, roughness: 0.95 }), 0, 0.012, 0, false));
  g.add(malha(caixa(2.96, 0.016, 2.12), M('#2a9d8f', { roughness: 0.9 }), 0, 0.008, 0, false));

  // Esteira: quem corre olha para -x; o painel fica na ponta da frente.
  const est = new THREE.Group();
  est.position.set(0.6, 0, 0.55);
  const lona = textura(64, 16, (x, w, h) => {
    x.fillStyle = '#23262d'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#3a3f49'; for (let i = 0; i < 4; i++) x.fillRect(i * 16, 0, 2, h);
  }, 5, 1);
  est.add(malha(caixa(1.62, 0.12, 0.68), M('#d9dde3', { roughness: 0.5 }), 0, 0.07, 0));
  est.add(malha(caixa(1.3, 0.02, 0.5), M('#ffffff', { map: lona, roughness: 0.9 }), 0.1, 0.137, 0, false));
  est.add(malha(caixa(0.3, 0.2, 0.68), M('#3a3f4b', { roughness: 0.5 }), -0.68, 0.2, 0));
  for (const z of [-0.31, 0.31]) {
    est.add(haste([-0.72, 0.2, z], [-0.56, 1.02, z], 0.022, metal('#aeb4bd')));
    est.add(haste([-0.57, 0.95, z], [-0.14, 0.88, z], 0.02, ferro()));
  }
  const painel = gira(malha(caixa(0.07, 0.24, 0.66), M('#3a3f4b', { roughness: 0.5 }), -0.55, 1.06, 0), 0, 0, -0.35);
  est.add(painel);
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.14), B('#7ef0c0'));
  tela.position.set(0.037, 0.01, 0);
  tela.rotation.y = MEIA;
  painel.add(tela);
  g.add(est);

  // Suporte com os halteres, a garrafa e os elásticos de reserva, junto da parede.
  const sup = new THREE.Group();
  sup.position.set(1.24, 0, -0.62);
  for (const z of [-0.3, 0.3]) sup.add(haste([-0.16, 0, z], [0.1, 0.72, z], 0.02, ferro()), haste([0.16, 0, z], [0.1, 0.72, z], 0.02, ferro()));
  const prat = [[0.3, '#f2a03d', 0.95], [0.52, '#4a90d9', 0.85]];
  for (const [y, cor, k] of prat) {
    sup.add(gira(malha(caixa(0.2, 0.02, 0.7), M('#6b7280', { roughness: 0.6 }), -0.04 + y * 0.12, y, 0), 0, 0, 0.3));
    for (const z of [-0.2, 0.2]) { const h = halter(cor, k); h.position.set(-0.05 + y * 0.12, y + 0.045, z); h.rotation.y = MEIA; sup.add(h); }
  }
  // O par vermelho é o que a pessoa pega: some do suporte enquanto está em uso.
  const par = new THREE.Group();
  for (const z of [-0.2, 0.2]) { const h = halter('#e5533d'); h.position.set(-0.11, 0.115, z); h.rotation.y = MEIA; par.add(h); }
  sup.add(gira(malha(caixa(0.2, 0.02, 0.7), M('#6b7280', { roughness: 0.6 }), -0.1, 0.07, 0), 0, 0, 0.3), par);
  sup.add(malha(cil(0.035, 0.04, 0.2, 12), M('#5fb4ff', { roughness: 0.3, transparent: true, opacity: 0.85 }), 0.1, 0.83, -0.22));
  sup.add(malha(cil(0.02, 0.025, 0.04, 10), M('#ffffff'), 0.1, 0.95, -0.22));
  // Elástico pendurado: um laço fino, enquanto ninguém usa.
  const laco = gira(malha(new THREE.TorusGeometry(0.09, 0.012, 8, 20), M('#e5533d', { roughness: 0.6 }), 0.1, 0.63, 0.33), 0, MEIA, 0);
  laco.scale.y = 1.6;
  sup.add(laco, gira(malha(new THREE.TorusGeometry(0.08, 0.012, 8, 20), M('#58b368', { roughness: 0.6 }), 0.1, 0.62, 0.22), 0, MEIA, 0));
  // Peso de chão, de enfeite.
  sup.add(malha(esf(0.1, 14, 10), ferro(), -0.42, 0.1, 0.5), gira(malha(new THREE.TorusGeometry(0.055, 0.016, 8, 14), ferro(), -0.42, 0.21, 0.5), 0, 0.4, 0));
  g.add(sup);

  // Elástico em uso: vai de uma mão à outra, com um pegador em cada ponta.
  const tira = fio(0.012, M('#e5533d', { roughness: 0.6 }));
  const pegas = [malha(esf(0.026, 10, 8), ferro()), malha(esf(0.026, 10, 8), ferro())];
  g.add(tira, ...pegas);

  // Colchonete, com uma ponta enrolada.
  g.add(malha(caixa(1.16, 0.035, 0.6), M('#2a9d8f', { roughness: 0.9 }), -0.84, 0.042, 0.55, false));
  g.add(gira(malha(cil(0.05, 0.05, 0.6, 14), M('#238779', { roughness: 0.9 }), -1.4, 0.075, 0.55), MEIA, 0, 0));

  const R = -1.15;   // em pé, virado para o meio da sala e um pouco para a câmera
  return {
    nome: 'Cantinho do treino',
    caixa: [2.9, 1.15, 2.06, 0, 0.58, 0], marca: [0.2, 1.55, 0],
    etapas: [
      { pos: [0.68, 0.55], rot: -MEIA, esteira: true, elev: 0.147 },
      { pos: [-0.95, -0.5], rot: R, gesto: 'halteres', mao: 'item:halteres' },
      { pos: [0.15, -0.5], rot: R, gesto: 'elastico' },
      { pos: [-0.7, 0.55], rot: MEIA, base: 'chao', gesto: 'abdominal', elev: 0.06 }
    ],
    animar(t, dt, uso) {
      const corre = uso[0];
      if (corre) lona.offset.x = -corre.passo * 0.085;
      tela.material.color.set(corre ? (Math.sin(t * 6) > 0 ? '#7ef0c0' : '#c8ffe6') : '#3d6b5c');
      par.visible = !uso[1];
      const el = uso[2];
      tira.visible = pegas[0].visible = pegas[1].visible = !!el;
      laco.visible = !el;
      if (el) { tira.userData.entre(el.d, el.e); pegas[0].position.copy(el.d); pegas[1].position.copy(el.e); }
    }
  };
}

// ───────────────────────── Praia: academia ao ar livre ─────────────────────────
// Um deque com supino, barra fixa e paralelas; a quarta etapa é a corrida em volta da praia.
function praia(g, o) {
  const { w, d } = o;
  const madeira = M('#ffffff', { map: tabuas('#d6aa72', '#b98a52', 3, 5), roughness: 0.85 });
  g.add(malha(caixa(w, 0.7, d), madeira, 0, -0.35, 0));
  g.add(malha(caixa(w + 0.1, 0.08, d + 0.1), MAD('#b98a52'), 0, -0.07, 0, false));
  const tubo = () => M('#2f80c2', { roughness: 0.4, metalness: 0.3 }), aco = metal('#d5dae0');

  // Barra fixa, ao fundo: dois postes e a barra em cima.
  const HB = 1.36, ZB = -1.52;
  for (const x of [-0.82, 0.82]) {
    g.add(malha(cil(0.045, 0.05, HB + 0.1, 12), tubo(), x, (HB + 0.1) / 2, ZB));
    g.add(malha(esf(0.055, 12, 8), tubo(), x, HB + 0.1, ZB));
  }
  g.add(gira(malha(cil(0.022, 0.022, 1.64, 10), aco, 0, HB, ZB), 0, 0, MEIA));

  // Paralelas, no meio: quem usa olha para -x.
  const HP = 0.78, ZP = 0.1, MP = 0.27;
  for (const s of [-1, 1]) {
    g.add(gira(malha(cil(0.022, 0.022, 1.2, 10), aco, 0, HP, ZP + s * MP), 0, 0, MEIA));
    for (const x of [-0.5, 0.5]) g.add(malha(cil(0.035, 0.04, HP, 10), tubo(), x, HP / 2, ZP + s * MP));
  }

  // Supino, na frente: banco ao longo de x (cabeça para +x), suporte e a barra com anilhas.
  const ZS = 1.6, banco = new THREE.Group();
  banco.position.set(-0.2, 0, ZS);
  banco.add(malha(caixa(0.6, 0.07, 0.3), M('#e5533d', { roughness: 0.6 }), 0.0, 0.33, 0));
  banco.add(malha(caixa(0.34, 0.06, 0.26), M('#e5533d', { roughness: 0.6 }), 0.5, 0.19, 0));
  for (const x of [-0.24, 0.52]) banco.add(malha(caixa(0.05, 0.3, 0.34), ferro(), x, 0.15, 0));
  banco.add(malha(caixa(0.86, 0.04, 0.06), ferro(), 0.14, 0.03, 0));
  for (const z of [-0.43, 0.43]) {
    banco.add(malha(cil(0.03, 0.035, 0.95, 10), tubo(), 0.5, 0.475, z));
    banco.add(malha(caixa(0.12, 0.03, 0.05), tubo(), 0.45, 0.86, z));
    banco.add(malha(caixa(0.03, 0.08, 0.05), tubo(), 0.4, 0.89, z));
    banco.add(malha(caixa(0.3, 0.04, 0.08), ferro(), 0.5, 0.02, z));
  }
  g.add(banco);
  const peso = barraDePeso(1.3, ['#e5533d', '#f2a03d'], 0.125);
  const DESCANSO = [0.24, 0.9, ZS];
  peso.position.set(...DESCANSO);
  g.add(peso);

  // Enfeites: árvore de anilhas, pesos de chão, caixa térmica e uma toalha na paralela.
  const arv = new THREE.Group();
  arv.position.set(1.32, 0, 0.95);
  arv.add(malha(cil(0.03, 0.04, 0.8, 10), tubo(), 0, 0.4, 0), malha(cil(0.2, 0.22, 0.04, 16), ferro(), 0, 0.02, 0));
  [['#4a90d9', 0.16, 0.2], ['#58b368', 0.13, 0.42], ['#f2a03d', 0.11, 0.62]].forEach(([cor, r, y], i) => {
    for (const s of [-1, 1]) arv.add(gira(malha(cil(r, r, 0.035, 18), M(cor, { roughness: 0.55 }), 0, y, s * (0.07 + (i % 2) * 0.01)), MEIA, 0, 0));
    arv.add(gira(malha(cil(0.014, 0.014, 0.3, 8), metal(), 0, y, 0), MEIA, 0, 0));
  });
  g.add(arv);
  for (const [x, z, cor, k] of [[1.35, -0.2, '#e5533d', 1], [1.2, -0.5, '#4a90d9', 0.8]]) {
    g.add(malha(esf(0.11 * k, 14, 10), M(cor, { roughness: 0.5 }), x, 0.1 * k, z), gira(malha(new THREE.TorusGeometry(0.06 * k, 0.017 * k, 8, 14), ferro(), x, 0.215 * k, z), 0, 0.5, 0));
  }
  g.add(malha(caixa(0.44, 0.3, 0.3), M('#4a90d9', { roughness: 0.5 }), -1.3, 0.15, -0.75), malha(caixa(0.46, 0.06, 0.32), M('#ffffff', { roughness: 0.5 }), -1.3, 0.33, -0.75));
  g.add(malha(caixa(0.2, 0.26, 0.012), M('#ffd166', { roughness: 0.95 }), 0.42, HP - 0.11, ZP - MP - 0.026), malha(caixa(0.2, 0.26, 0.012), M('#ffd166', { roughness: 0.95 }), 0.42, HP - 0.11, ZP - MP + 0.026));

  const pBarra = [0, ZB - 0.11], pPar = [0.02, ZP];
  return {
    nome: 'Academia da praia',
    caixa: [w, 1.5, d, 0, 0.75, 0], marca: [0, 1.95, 0],
    etapas: [
      { pos: [-0.2, ZS], rot: -MEIA, base: 'sentado', hip: 0.45, gesto: 'supino', chegada: [-0.2, ZS - 0.6] },
      { pos: pBarra, rot: 0, gesto: 'barra', elev: 0.3, sobe: 0.27, maos: maosEm(pBarra, 0, HB, 0.27, 0.11) },
      { pos: pPar, rot: -MEIA, gesto: 'paralelas', elev: 0.25, sobe: 0.2, maos: maosEm(pPar, -MEIA, HP + 0.02, MP, 0.02) },
      { pos: o.pista[0], circuito: o.pista, mundo: true }
    ],
    animar(t, dt, uso) {
      const s = uso[0];
      if (s) peso.position.set((s.d.x + s.e.x) / 2, (s.d.y + s.e.y) / 2, ZS);
      else peso.position.set(...DESCANSO);
    }
  };
}

// ───────────────────────── Montanha: treino do lenhador ─────────────────────────
// Uma clareira de terra batida com o cepo de rachar lenha, a tora de levantar e o paredão de escalada;
// a quarta etapa é a corrida pela trilha em volta do acampamento.
function rnd(semente) { let s = semente; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
function pedra(rx, ry, rz, cor, semente) {
  const geo = new THREE.IcosahedronGeometry(1, 1), p = geo.attributes.position, r = rnd(semente), mapa = new Map();
  for (let i = 0; i < p.count; i++) {
    const k = p.getX(i).toFixed(2) + p.getY(i).toFixed(2) + p.getZ(i).toFixed(2);
    if (!mapa.has(k)) mapa.set(k, 0.86 + r() * 0.28);
    const f = mapa.get(k);
    p.setXYZ(i, p.getX(i) * f * rx, p.getY(i) * f * ry, p.getZ(i) * f * rz);
  }
  geo.computeVertexNormals();
  return malha(geo, M(cor, { flatShading: true, roughness: 0.95 }));
}
function toraDeLenha(raio, comp, casca = '#7a5236') {
  const g = new THREE.Group();
  g.add(gira(malha(cil(raio, raio, comp, 12), M(casca, { roughness: 0.95 })), 0, 0, MEIA));
  for (const s of [-1, 1]) g.add(gira(malha(cil(raio * 0.82, raio * 0.82, 0.012, 12), M('#e3c08a', { roughness: 0.9 }), s * comp / 2, 0, 0), 0, 0, MEIA));
  return g;
}
function montanha(g, o) {
  const { w, d } = o;
  g.add(malha(caixa(w, 0.7, d), M('#b28a5c', { roughness: 1 }), 0, -0.35, 0, false));
  // Moldura de troncos em volta da clareira.
  const casca = MAD('#6b4a30', { roughness: 0.95 });
  for (const s of [-1, 1]) {
    g.add(gira(malha(cil(0.07, 0.07, w + 0.1, 10), casca, 0, 0.03, s * d / 2), 0, 0, MEIA));
    g.add(gira(malha(cil(0.07, 0.07, d + 0.1, 10), casca, s * w / 2, 0.03, 0), MEIA, 0, 0));
  }

  // Cepo de rachar lenha: a acha em cima se abre em duas a cada machadada.
  const CX = 1.42, CZ = -0.6;
  g.add(malha(cil(0.25, 0.28, 0.42, 14), MAD('#7a5236', { roughness: 0.95 }), CX, 0.21, CZ), malha(cil(0.22, 0.22, 0.012, 14), M('#e3c08a', { roughness: 0.9 }), CX, 0.425, CZ));
  const metades = [-1, 1].map(s => {
    const m = new THREE.Group();
    m.add(malha(new THREE.CylinderGeometry(0.09, 0.09, 0.3, 10, 1, false, s > 0 ? 0 : Math.PI, Math.PI), MAD('#8a6038', { roughness: 0.95 }), 0, 0.15, 0));
    m.add(gira(malha(new THREE.PlaneGeometry(0.18, 0.3), M('#e3c08a', { roughness: 0.9, side: THREE.DoubleSide }), 0, 0.15, 0), 0, MEIA, 0));
    m.position.set(CX, 0.43, CZ);
    g.add(m);
    return m;
  });
  // Machado cravado no cepo enquanto ninguém usa.
  const cravado = new THREE.Group();
  cravado.add(gira(malha(cil(0.016, 0.02, 0.5, 8), MAD('#b98a52', { roughness: 0.8 }), 0, 0.2, 0), 0, 0, 0));
  cravado.add(malha(caixa(0.16, 0.1, 0.03), metal('#aeb4bd'), 0.05, 0.02, 0));
  cravado.position.set(CX - 0.1, 0.48, CZ + 0.12);
  cravado.rotation.z = 0.75;
  g.add(cravado);
  // Pilha de lenha.
  [[0, 0.09, 0], [0.19, 0.09, 0], [0.38, 0.09, 0], [0.095, 0.25, 0], [0.285, 0.25, 0], [0.19, 0.41, 0]].forEach(([x, y], i) => {
    const t = toraDeLenha(0.09, 0.62, i % 2 ? '#7a5236' : '#6b4a30');
    t.rotation.y = MEIA;
    t.position.set(1.3 + x, y, 1.1);
    g.add(t);
  });

  // Tora de levantar: fica no chão, na frente de quem treina, e sobe com as mãos.
  const TX = -0.1, TZ = 0.55, tora = toraDeLenha(0.1, 1.05);
  const CHAO = [TX, 0.11, TZ + 0.34];
  tora.position.set(...CHAO);
  g.add(tora);

  // Paredão de escalada: uma pedra alta com agarras coloridas na face de cá.
  const PX = -1.3, PZ = -0.95;
  const rocha = pedra(0.95, 1.2, 0.5, '#8d939c', 7);
  rocha.position.set(PX, 1.0, PZ);
  g.add(rocha);
  const base = pedra(0.5, 0.35, 0.4, '#7c828b', 3);
  base.position.set(PX + 0.95, 0.2, PZ + 0.1);
  g.add(base);
  const cores = ['#e5533d', '#f4d35e', '#4a90d9', '#58b368', '#f2a03d', '#ff8fab'], r = rnd(11);
  for (let i = 0; i < 14; i++) {
    const x = (r() - 0.5) * 1.3, y = 0.3 + r() * 1.5;
    g.add(malha(esf(0.045, 8, 6), M(cores[i % cores.length], { roughness: 0.6 }), PX + x, y, PZ + 0.47 * Math.sqrt(Math.max(0.2, 1 - (x / 0.95) ** 2 - ((y - 1) / 1.25) ** 2)) + 0.02));
  }
  // Corda de segurança presa no alto.
  g.add(haste([PX + 0.25, 2.1, PZ + 0.1], [PX + 0.3, 0.05, PZ + 0.7], 0.012, M('#f4d35e', { roughness: 0.8 })));

  const pRacha = [CX - 0.56, CZ], pEsc = [PX, PZ + 0.72];
  return {
    nome: 'Treino do lenhador',
    caixa: [w, 1.3, d, 0, 0.65, 0], marca: [0.2, 2.0, 0],
    etapas: [
      { pos: pRacha, rot: MEIA, gesto: 'machado', mao: 'prop:machado' },
      { pos: [TX, TZ], rot: 0, gesto: 'tora' },
      { pos: pEsc, rot: Math.PI, gesto: 'escalar', elev: 0.06, sobe: 0.62 },
      { pos: o.pista[0], circuito: o.pista, mundo: true }
    ],
    animar(t, dt, uso) {
      const m = uso[0], abre = m ? m.sinal : 0;
      cravado.visible = !m;
      metades.forEach((h, i) => { const s = i ? 1 : -1; h.position.x = CX + s * abre * 0.13; h.rotation.z = -s * abre * 1.1; });
      const l = uso[1];
      if (l) tora.position.set((l.d.x + l.e.x) / 2, (l.d.y + l.e.y) / 2 - 0.02, (l.d.z + l.e.z) / 2 + 0.03);
      else tora.position.set(...CHAO);
    }
  };
}

// ───────────────────────── Japão: dojô ao ar livre ─────────────────────────
// Um tablado de madeira com tatame: golpes no poste de palha, cortes com a espada de madeira e as
// pisadas do sumô dentro do círculo de corda; a quarta etapa é a corrida pelo jardim.
function espadaDeMadeira() {
  const g = new THREE.Group();
  g.add(gira(malha(cil(0.012, 0.016, 0.62, 8), MAD('#8a5a3c', { roughness: 0.7 }), 0, 0, 0.4), MEIA, 0, 0));
  g.add(gira(malha(cil(0.018, 0.018, 0.2, 8), MAD('#5b3a26', { roughness: 0.8 }), 0, 0, 0), MEIA, 0, 0));
  return g;
}
function lanternaDePedra() {
  const g = new THREE.Group(), p = M('#9aa0a8', { roughness: 0.95 });
  g.add(malha(caixa(0.3, 0.08, 0.3), p, 0, 0.04, 0), malha(cil(0.06, 0.08, 0.42, 8), p, 0, 0.29, 0), malha(caixa(0.26, 0.05, 0.26), p, 0, 0.52, 0));
  g.add(malha(caixa(0.18, 0.16, 0.18), acesa('#a8703a', { forma: 'caixa', meia: 0.09, emissiveIntensity: 1.2, claro: '#ffdc8c', quente: '#f07a28' }), 0, 0.63, 0));
  g.add(malha(cone(0.24, 0.16, 4), p, 0, 0.79, 0), malha(esf(0.04, 8, 6), p, 0, 0.89, 0));
  g.children[4].rotation.y = Math.PI / 4;
  return g;
}
function japao(g, o) {
  const { w, d } = o;
  const piso = M('#ffffff', { map: tabuas('#8f6242', '#6e4a30', 3, 4), roughness: 0.85 });
  g.add(malha(caixa(w, 0.7, d), piso, 0, -0.35, 0));
  g.add(malha(caixa(w + 0.12, 0.08, d + 0.12), MAD('#5b3a26'), 0, -0.07, 0, false));
  // Tatame: esteiras de palha com a borda escura.
  const palha = textura(64, 64, (x, W, H) => {
    x.fillStyle = '#cfc98e'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#bdb67a'; for (let i = 0; i < 16; i++) x.fillRect(0, i * 4, W, 1);
    x.fillStyle = '#3f5a3a'; x.fillRect(0, 0, W, 3); x.fillRect(0, 0, 3, H);
  }, 2, 3);
  g.add(malha(caixa(2.3, 0.03, 3.3), M('#ffffff', { map: palha, roughness: 0.95 }), -0.2, 0.015, 0, false));
  // Degrau de pedra na entrada.
  g.add(malha(caixa(0.36, 0.12, 0.9), M('#9aa0a8', { roughness: 0.95 }), -w / 2 - 0.2, -0.1, 0.3));

  // Poste de palha para os socos (quem treina olha para -x).
  const ZK = -1.15, XK = -0.72;
  g.add(malha(cil(0.045, 0.055, 1.0, 10), MAD('#8a5a3c', { roughness: 0.8 }), XK, 0.5, ZK));
  g.add(malha(cil(0.07, 0.07, 0.26, 12), M('#e3cf8f', { roughness: 1 }), XK, 0.84, ZK));
  for (const y of [0.75, 0.84, 0.93]) g.add(malha(cil(0.073, 0.073, 0.015, 12), M('#b89b54', { roughness: 1 }), XK, y, ZK));

  // Círculo de corda do sumô.
  const ZS = 1.12, XS = -0.2;
  g.add(gira(malha(new THREE.TorusGeometry(0.62, 0.035, 8, 28), M('#d9c27e', { roughness: 1 }), XS, 0.045, ZS), MEIA, 0, 0));

  // Suporte das espadas e o estandarte, no fundo do tablado.
  const XF = w / 2 - 0.16, mad = MAD('#5b3a26', { roughness: 0.8 });
  for (const z of [-0.4, 0.4]) g.add(malha(caixa(0.06, 0.78, 0.06), mad, XF, 0.39, z));
  const reserva = [0.3, 0.52, 0.72].map(y => {
    for (const z of [-0.4, 0.4]) g.add(malha(caixa(0.14, 0.03, 0.05), mad, XF - 0.07, y - 0.03, z));
    const e = espadaDeMadeira();
    e.position.set(XF - 0.1, y + 0.005, -0.3);
    g.add(e);
    return e;
  });
  for (const z of [-1.55, 1.55]) g.add(malha(cil(0.035, 0.04, 2.0, 10), mad, XF, 1.0, z));
  g.add(gira(malha(cil(0.03, 0.03, 3.3, 10), mad, XF, 1.96, 0), MEIA, 0, 0));
  const pano = textura(256, 128, (x, W, H) => {
    x.fillStyle = '#f7f1e3'; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#c8402f'; x.lineWidth = 11; x.lineCap = 'round';
    x.beginPath(); x.arc(W / 2, H / 2, 36, 0.5, 6.1); x.stroke();
    x.fillStyle = '#2b2622'; x.fillRect(0, 0, W, 5); x.fillRect(0, H - 5, W, 5);
  });
  const estandarte = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.95, 12, 1), M('#ffffff', { map: pano, roughness: 0.95, side: THREE.DoubleSide }));
  estandarte.position.set(XF, 1.46, 0);
  estandarte.rotation.y = -MEIA;
  estandarte.castShadow = true;
  g.add(estandarte);
  const ondas = estandarte.geometry.attributes.position, x0 = Array.from({ length: ondas.count }, (_, i) => ondas.getX(i));
  for (const z of [-1.62, 1.62]) { const l = lanternaDePedra(); l.position.set(-w / 2 + 0.26, 0, z); g.add(l); }

  const R = -MEIA;
  return {
    nome: 'Dojô ao ar livre',
    caixa: [w, 1.3, d, 0, 0.65, 0], marca: [-0.2, 2.25, 0],
    etapas: [
      { pos: [XK + 0.5, ZK], rot: R, gesto: 'kata' },
      { pos: [-0.2, 0], rot: R, gesto: 'suburi', mao: 'prop:bokken' },
      { pos: [XS, ZS], rot: 0.35, gesto: 'shiko' },
      { pos: o.pista[0], circuito: o.pista, mundo: true }
    ],
    animar(t, dt, uso) {
      reserva[2].visible = !uso[1];
      // O estandarte balança de leve com o vento.
      for (let i = 0; i < ondas.count; i++) ondas.setZ(i, Math.sin(t * 1.6 + x0[i] * 2.4) * 0.035 * (0.5 - ondas.getY(i) / 0.95));
      ondas.needsUpdate = true;
    }
  };
}

// ───────────────────────── Lua: câmara hiperbárica ─────────────────────────
// Uma cápsula comprida com teto de vidro e quatro poltronas. Entra-se pela escotilha da ponta; com gente
// dentro ela fecha, as luzes correm pelo teto, o manômetro sobe, o ventilador gira e o oxigênio borbulha.
function lua(g, o) {
  const R = 1.1, L = 4.6, EIXO = 0.57, CHAO = -o.piso, A = 1.294;   // A: até onde vai o casco, o resto é vidro
  const casco = M('#eef1f5', { roughness: 0.45, metalness: 0.15, side: THREE.DoubleSide });
  const azul = M('#2f80c2', { roughness: 0.45, metalness: 0.2 });
  const vidro = new THREE.MeshStandardMaterial({ color: '#a9dcff', transparent: true, opacity: 0.17, roughness: 0.08, metalness: 0, side: THREE.DoubleSide, depthWrite: false });
  const arco = (ini, tam, mat, raio = R, comp = L) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(raio, raio, comp, 36, 1, true, ini, tam), mat);
    m.rotation.x = MEIA;
    m.position.y = EIXO;
    return m;
  };
  const inferior = arco(-A, 2 * A, casco);
  inferior.castShadow = true;
  g.add(inferior, arco(A, TAU - 2 * A, vidro));
  g.add(arco(-A, 0.16, azul, R + 0.012), arco(A - 0.16, 0.16, azul, R + 0.012));
  g.add(malha(caixa(1.86, 0.04, L - 0.06), M('#cfd6de', { roughness: 0.6 }), 0, -0.02, 0, false));
  // Aros de reforço e os berços em que a cápsula se apoia.
  for (const z of [-L / 2, -L / 6, L / 6, L / 2]) g.add(malha(new THREE.TorusGeometry(R + 0.015, 0.04, 8, 40), metal('#c2c8d0'), 0, EIXO, z));
  for (const z of [-1.5, 0, 1.5]) g.add(malha(caixa(2.0, 0.34, 0.24), M('#8f98a3', { roughness: 0.6 }), 0, CHAO + 0.17, z));
  // Fundo: calota com uma vigia.
  const calota = new THREE.Mesh(new THREE.SphereGeometry(R, 28, 12, 0, TAU, 0, MEIA), casco);
  calota.scale.y = 0.4;
  calota.rotation.x = -MEIA;
  calota.position.set(0, EIXO, -L / 2);
  calota.castShadow = true;
  g.add(calota, gira(malha(cil(0.24, 0.24, 0.03, 20), M('#2b4a6b', { roughness: 0.2, metalness: 0.3 }), 0, EIXO + 0.15, -L / 2 - 0.42), MEIA, 0, 0));
  // Frente: parede com o vão redondo e a escotilha, que gira na dobradiça.
  const VAO = 0.58, YV = 0.63;
  const forma = new THREE.Shape();
  forma.absarc(0, EIXO, R, 0, TAU, false);
  const furo = new THREE.Path();
  furo.absarc(0, YV, VAO, 0, TAU, true);
  forma.holes.push(furo);
  const parede = new THREE.Mesh(new THREE.ShapeGeometry(forma, 36), casco);
  parede.position.z = L / 2;
  g.add(parede, malha(new THREE.TorusGeometry(VAO + 0.02, 0.045, 8, 32), azul, 0, YV, L / 2));
  const porta = new THREE.Group();
  porta.position.set(-VAO - 0.04, YV, L / 2 + 0.05);
  const disco = gira(malha(cil(VAO + 0.03, VAO + 0.03, 0.07, 32), casco, VAO + 0.04, 0, 0), MEIA, 0, 0);
  porta.add(disco, gira(malha(cil(0.2, 0.2, 0.09, 20), M('#2b4a6b', { roughness: 0.2, metalness: 0.3 }), VAO + 0.04, 0.14, 0), MEIA, 0, 0));
  porta.add(malha(new THREE.TorusGeometry(0.15, 0.022, 8, 20), metal('#aeb4bd'), VAO + 0.04, -0.22, 0.07), malha(cil(0.03, 0.03, 0.3, 10), metal('#aeb4bd'), 0, 0, 0));
  g.add(porta);
  // Degraus até a escotilha.
  g.add(malha(caixa(1.0, 0.16, 0.42), M('#8f98a3', { roughness: 0.6 }), 0, CHAO + 0.08, L / 2 + 0.72), malha(caixa(1.0, 0.3, 0.42), M('#8f98a3', { roughness: 0.6 }), 0, CHAO + 0.15, L / 2 + 0.3));

  // Quatro poltronas em fila, viradas para -x (para a mesa); o corredor fica do lado de cá.
  const ZS = [-1.5, -0.5, 0.5, 1.5], XP = 0.3;
  for (const z of ZS) {
    g.add(malha(caixa(0.46, 0.26, 0.5), M('#3d7ea6', { roughness: 0.7 }), XP + 0.02, 0.13, z));
    g.add(gira(malha(caixa(0.12, 0.62, 0.5), M('#3d7ea6', { roughness: 0.7 }), XP + 0.3, 0.5, z), 0, 0, -0.22));
    g.add(gira(malha(caixa(0.1, 0.16, 0.3), M('#ffffff', { roughness: 0.7 }), XP + 0.36, 0.86, z), 0, 0, -0.22));
  }
  // Luzes do teto: uma fileira que corre quando a câmara está ligada.
  const luzes = [];
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.26), B('#35506b'));
    m.position.set(0, EIXO + R - 0.05, -L / 2 + 0.4 + i * (L - 0.8) / 9);
    g.add(m);
    luzes.push(m);
  }
  // Sinaleiro no alto da entrada.
  const sinal = new THREE.Mesh(esf(0.09, 14, 10), B('#58d68d'));
  sinal.position.set(0, EIXO + R + 0.1, L / 2);
  g.add(sinal, malha(cil(0.11, 0.12, 0.05, 14), M('#8f98a3'), 0, EIXO + R + 0.03, L / 2));
  // Bolhas de oxigênio subindo lá dentro.
  const r = rnd(5), bolhas = [];
  for (let i = 0; i < 18; i++) {
    const m = new THREE.Mesh(esf(0.028, 8, 6), B('#dff4ff', { transparent: true, opacity: 0.7 }));
    m.userData = { x: -0.75 + r() * 0.75, z: -L / 2 + 0.4 + r() * (L - 0.8), f: r(), v: 0.16 + r() * 0.14 };
    g.add(m);
    bolhas.push(m);
  }

  // Do lado de fora: cilindros de oxigênio no fundo, com as mangueiras, e o painel perto da porta.
  const ZT = -L / 2 - 0.95;
  [['#58b368', -0.5], ['#eef1f5', 0], ['#58b368', 0.5]].forEach(([cor, x]) => {
    g.add(malha(cil(0.17, 0.17, 1.05, 16), M(cor, { roughness: 0.4, metalness: 0.25 }), x, CHAO + 0.56, ZT), malha(esf(0.17, 16, 10), M(cor, { roughness: 0.4, metalness: 0.25 }), x, CHAO + 1.08, ZT));
    g.add(malha(cil(0.045, 0.045, 0.12, 10), metal('#aeb4bd'), x, CHAO + 1.3, ZT));
    g.add(haste([x, CHAO + 1.34, ZT], [x * 0.4, EIXO + 0.25, -L / 2 - 0.36], 0.018, M('#3a3f4b', { roughness: 0.7 })));
  });
  g.add(malha(caixa(1.5, 0.1, 0.5), M('#8f98a3', { roughness: 0.6 }), 0, CHAO + 0.05, ZT));
  // Compressor com ventilador.
  const comp = new THREE.Group();
  comp.position.set(1.05, CHAO, ZT + 0.05);
  comp.add(malha(caixa(0.5, 0.55, 0.5), M('#d9dde3', { roughness: 0.5 }), 0, 0.28, 0), gira(malha(cil(0.2, 0.2, 0.03, 20), M('#2b2f38'), 0, 0.3, 0.26), MEIA, 0, 0));
  const helice = new THREE.Group();
  helice.position.set(0, 0.3, 0.285);
  for (let i = 0; i < 4; i++) { const p = malha(caixa(0.3, 0.07, 0.012), metal('#aeb4bd')); p.rotation.z = i * Math.PI / 4; helice.add(p); }
  comp.add(helice);
  g.add(comp);
  // Painel: tela com o gráfico da sessão e o manômetro de ponteiro.
  const painel = new THREE.Group();
  painel.position.set(-1.42, CHAO, L / 2 - 0.2);
  painel.rotation.y = -0.7;
  painel.add(malha(caixa(0.16, 0.8, 0.16), M('#8f98a3', { roughness: 0.6 }), 0, 0.4, 0));
  const cabeca = gira(malha(caixa(0.62, 0.42, 0.08), M('#eef1f5', { roughness: 0.5 }), 0, 0.98, 0), -0.3, 0, 0);
  painel.add(cabeca);
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 64;
  const cx2 = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.26), B('#ffffff', { map: tex }));
  tela.position.set(-0.13, 0, 0.042);
  const mostrador = new THREE.Mesh(new THREE.CircleGeometry(0.12, 24), B('#ffffff'));
  mostrador.position.set(0.16, 0, 0.042);
  const ponteiro = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.1, 0.004), B('#e5533d'));
  ponteiro.geometry.translate(0, 0.04, 0);
  ponteiro.position.set(0.16, 0, 0.046);
  cabeca.add(tela, mostrador, ponteiro, new THREE.Mesh(new THREE.RingGeometry(0.12, 0.135, 24), B('#3a3f4b')).translateX(0.16).translateZ(0.043));
  g.add(painel);

  const ENTRADA = [0, L / 2 + 1.05];
  let aberta = 1, pressao = 0, tTela = 0, tVapor = 0;
  return {
    nome: 'Câmara hiperbárica',
    fixo: true,
    caixa: [2.3, 1.9, L + 0.5, 0, 0.6, 0], marca: [0, EIXO + R + 0.55, 0.6],
    etapas: ZS.map(z => ({ pos: [XP, z], rot: -MEIA, base: 'sentado', hip: 0.38, gesto: 'camara', chegada: [-0.42, z], porta: ENTRADA, mao: 'prop:mascara', emote: ['○', '#bfeaff', 3.2] })),
    animar(t, dt, uso, ctx) {
      const ligada = uso.some(Boolean);
      // A escotilha abre para quem chega ou sai, e quando a câmara está vazia.
      const [ex, ez] = o.mundo(0, L / 2);
      const passando = (ctx.passantes || []).some(p => Math.hypot(p[0] - ex, p[1] - ez) < 3.2);
      aberta = mover(aberta, !ligada || passando ? 1 : 0, dt, 4);
      porta.rotation.y = -aberta * 1.95;
      pressao = mover(pressao, ligada && aberta < 0.3 ? 1 : 0, dt, 0.6);
      ponteiro.rotation.z = 2.2 - pressao * 3.6 + (pressao > 0.9 ? Math.sin(t * 9) * 0.03 : 0);
      helice.rotation.z += dt * (2 + pressao * 22);
      luzes.forEach((m, i) => {
        const k = ligada ? 0.5 + 0.5 * Math.sin(t * 4.2 - i * 0.8) : 0;
        m.material.color.setRGB(0.21 + k * 0.5, 0.31 + k * 0.69, 0.42 + k * 0.58);
      });
      sinal.material.color.set(!ligada ? '#58d68d' : Math.sin(t * 5) > 0 ? '#5fd0ff' : '#2f80c2');
      vidro.opacity = 0.17 + pressao * 0.05 * (0.5 + 0.5 * Math.sin(t * 1.3));
      for (const m of bolhas) {
        const u = m.userData, k = (t * u.v + u.f) % 1;
        m.visible = pressao > 0.15;
        m.position.set(u.x + Math.sin(t * 1.7 + u.f * 20) * 0.04, 0.2 + k * 1.25, u.z);
        m.material.opacity = 0.75 * Math.sin(Math.PI * k) * pressao;
      }
      // Tela: curva da sessão andando.
      if ((tTela += dt) > 0.12) {
        tTela = 0;
        cx2.fillStyle = '#0d2233'; cx2.fillRect(0, 0, 128, 64);
        cx2.strokeStyle = ligada ? '#5fd0ff' : '#35506b'; cx2.lineWidth = 3;
        cx2.beginPath();
        for (let x = 0; x <= 128; x += 4) { const y = 34 - (ligada ? Math.sin(x * 0.12 - t * 4) * 12 * pressao + Math.sin(x * 0.31 - t * 7) * 4 * pressao : 0); if (x) cx2.lineTo(x, y); else cx2.moveTo(x, y); }
        cx2.stroke();
        cx2.fillStyle = ligada ? '#7ef0c0' : '#35506b'; cx2.fillRect(6, 6, 30 * (0.2 + pressao * 0.8), 6);
        tex.needsUpdate = true;
      }
      // Um sopro de vapor pela válvula de vez em quando.
      if (ligada && ctx.emotes && (tVapor += dt) > 2.6) {
        tVapor = 0;
        const [vx, vz] = o.mundo(0.5, ZT);
        ctx.emotes.soltar('○', { x: vx, y: o.y0 + CHAO + 1.45, z: vz }, '#dff4ff', 0.2);
      }
    }
  };
}

// ───────────────────────── Montagem ─────────────────────────
// centro [x, z] e área [largura, fundo] no cenário; piso = quanto o chão da estação fica acima do terreno
// (nos cenários de chão irregular a estação tem o seu próprio piso plano).
// pista: por onde passa a corrida em volta do cenário (pontos no mundo, fechados e suavizados depois).
const ESTACOES = {
  casa: { centro: [3.65, 3.95], area: [2.9, 2.06], montar: casa },
  praia: {
    // No canto sul, de frente para a mesa: do lado leste a cabine, a lousa e o quadro tapavam a vista.
    centro: [3.9, 7.8], giro: -0.99, area: [3.4, 4.8], piso: 0.06, montar: praia,
    pista: [[6.2, 3.5], [3.6, 4.85], [0.7, 5.6], [-1.5, 6.6], [-5.2, 5.8], [-7.4, 3.2], [-8.2, -0.5], [-7.2, -4.6], [-4.2, -6.6], [0.5, -7.3], [4.6, -7.0], [6.6, -4.6], [7.9, -2.4], [8.3, 0.4], [7.6, 2.5]]
  },
  montanha: {
    centro: [-5.2, 5.0], area: [4.2, 3.2], piso: 0.05, montar: montanha,
    pista: [[-2.6, 5.9], [1.0, 6.6], [5.0, 6.3], [7.2, 3.6], [7.4, 0], [7.5, -3.3], [5.6, -5.3], [3.0, -6.0], [0.2, -6.7], [-2.5, -6.8], [-6.5, -6.15], [-8.0, -4.0], [-7.6, -1.0], [-7.9, 2.2], [-7.9, 5.4], [-6.0, 7.2], [-3.6, 7.1]]
  },
  lua: { centro: [1.5, 5.6], giro: MEIA, area: [1.86, 4.6], piso: 0.28, montar: lua },
  japao: {
    centro: [8.1, 0.8], area: [3.2, 3.8], piso: 0.1, montar: japao,
    pista: [[6.1, 3.6], [4.5, 5.6], [0.6, 6.2], [-3.5, 5.4], [-6.3, 2.4], [-6.6, -2.0], [-6.0, -5.0], [-3.0, -6.4], [0.5, -6.4], [4.5, -6.0], [7.4, -3.4], [10.3, -1.6], [10.6, 2.4], [8.6, 4.3]]
  }
};

export const AJUDA = { metal, ferro, textura, tabuas, maosEm };
export function montarTreino(cenario, id) {
  const cfg = ESTACOES[id] || cenario.estacao;
  if (!cfg || cenario.treino) return;
  const [cx, cz] = cfg.centro, [w, d] = cfg.area;
  // A estação pode estar girada no cenário: mundo() leva um ponto dela para o cenário.
  const giro = cfg.giro || 0, co = Math.cos(giro), si = Math.sin(giro);
  const mundo = (x, z) => [cx + x * co + z * si, cz - x * si + z * co];
  const terreno = cenario.altura;
  let y0 = terreno(cx, cz);
  if (cfg.piso !== undefined) {
    for (const sx of [-1, 0, 1]) for (const sz of [-1, 0, 1]) { const q = mundo(sx * w / 2, sz * d / 2); y0 = Math.max(y0, terreno(q[0], q[1])); }
    y0 += cfg.piso;
    // Dentro da estação o chão é o piso dela: as pessoas sobem e descem sozinhas.
    cenario.altura = (x, z) => {
      const dx = x - cx, dz = z - cz;
      return Math.abs(dx * co - dz * si) <= w / 2 && Math.abs(dx * si + dz * co) <= d / 2 ? y0 : terreno(x, z);
    };
  }
  const g = new THREE.Group();
  g.position.set(cx, y0, cz);
  g.rotation.y = giro;
  cenario.grupo.add(g);
  const est = cfg.montar(g, { w, d, y0, piso: cfg.piso || 0, pista: cfg.pista ? pista(cfg.pista) : null, mundo });
  const P = p => (p ? mundo(p[0], p[1]) : undefined);
  const lugares = est.etapas.map((e, n) => Object.assign({ emote: SUOR }, e, {
    n, centro: [cx, cz], pos: e.mundo ? e.pos : P(e.pos), rot: (e.rot || 0) + (e.mundo ? 0 : giro), chegada: P(e.chegada), porta: P(e.porta),
    maos: e.maos ? e.maos.map(([x, y, z]) => { const q = mundo(x, z); return [q[0], y0 + y, q[1]]; }) : undefined
  }));

  // Área de clique e o losango que mostra que dá para clicar.
  const [bw, bh, bd, bx, by, bz] = est.caixa;
  const alvo = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), B('#ffffff', { transparent: true, opacity: 0, depthWrite: false }));
  alvo.position.set(bx, by, bz);
  alvo.userData.objeto = 'treino';
  g.add(alvo);
  cenario.alvos.push(alvo);
  const marca = marcador();
  marca.position.set(est.marca[0], est.marca[1], est.marca[2]);
  g.add(marca);
  cenario.objetos.treino = { id: 'treino', nome: est.nome, pos: [cx, cz], caixa: est.caixa };

  const uso = lugares.map(() => null), dados = lugares.map(() => ({ d: new THREE.Vector3(), e: new THREE.Vector3(), sinal: 0, passo: 0, assento: 0 }));
  cenario.treino = {
    nome: est.nome,
    etapas: lugares.length,
    rodizio: !est.fixo,   // na câmara da Lua cada um fica na sua poltrona: não há troca com o tempo
    lugar(n) { return lugares[n] || null; }
  };
  const antes = cenario.atualizar;
  cenario.atualizar = (t, dt, cam, ctx) => {
    antes(t, dt, cam, ctx);
    const gente = (ctx && ctx.treinando) || [];
    uso.fill(null);
    g.updateMatrixWorld();
    for (const tr of gente) {
      const u = dados[tr.n];
      if (!u || !tr.maoD) continue;
      g.worldToLocal(tr.maoD.getWorldPosition(u.d));
      g.worldToLocal(tr.maoE.getWorldPosition(u.e));
      u.sinal = tr.sinal; u.passo = tr.passo; u.assento = tr.assento;
      uso[tr.n] = u;
    }
    est.animar(t, dt, uso, ctx || {});
    marca.visible = !!(ctx && ctx.sentado) && !gente.length;
    marca.position.y = est.marca[1] + Math.sin(t * 2.4) * 0.05;
    marca.rotation.y = t * 1.6;
  };
}
