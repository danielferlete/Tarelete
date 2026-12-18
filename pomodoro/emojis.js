// Humores e reações: emojis 3D.
//  - Humor: uma bolinha de emoji que fica flutuando em cima do personagem até a pessoa tirar.
//  - Reação: uma rajada de emojis que sobe e some (palmas, coração, joinha...).
// O rosto é pintado numa textura que embrulha a esfera; lágrima, zzz, flor etc. são peças 3D.

import * as THREE from 'three';

const TAU = Math.PI * 2;
const M = (cor, o) => new THREE.MeshStandardMaterial(Object.assign({ color: cor, roughness: 0.45, metalness: 0 }, o));
const malha = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };
const esf = (r, a = 24, b = 16) => new THREE.SphereGeometry(r, a, b);
const cil = (r1, r2, h, s = 12) => new THREE.CylinderGeometry(r1, r2, h, s);
const caixa = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cone = (r, h, s = 12) => new THREE.ConeGeometry(r, h, s);
// Ponto na superfície da bolinha (raio 1): ax para os lados, ay para cima, em radianos a partir do meio do rosto.
const tem = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
const pos = (ax, ay, r = 1) => new THREE.Vector3(Math.sin(ax) * Math.cos(ay) * r, Math.sin(ay) * r, Math.cos(ax) * Math.cos(ay) * r);

// ───────────────────────── Catálogo ─────────────────────────
// Rosto: o = olhos, b = boca, s = sobrancelhas, c = cor, x = extras (separados por espaço).

export const HUMORES = [
  { id: 'feliz', nome: 'Feliz', o: '^', b: 'S', x: 'B' },
  { id: 'focado', nome: 'Focado', o: 'p', b: 'r', s: 'b', x: 'alvo' },
  { id: 'tranquilo', nome: 'Tranquilo', o: 'u', b: 'v', x: 'B flor' },
  { id: 'cansado', nome: 'Cansado', o: 'm', b: 'f', s: 't', x: 'suor' },
  { id: 'sono', nome: 'Com sono', o: 'u', b: 'o', x: 'zzz' },
  { id: 'triste', nome: 'Triste', o: 'p', b: 't', s: 't', x: 'lagrima' },
  { id: 'raiva', nome: 'Com raiva', o: 'p', b: 't', s: 'b', c: 'r', x: 'raiva' },
  // livro: só libera depois de ler esse título até o fim.
  { id: 'debochado', nome: 'Debochado', o: 'm', b: 'k', s: 'd', livro: 'inimigos' },
  { id: 'descolado', nome: 'Descolado', b: 'k', x: 'oculos', livro: 'aviao' },
  { id: 'apaixonado', nome: 'Apaixonado', b: 'S', x: 'B amor', livro: 'sofa' },
  { id: 'panico', nome: 'Em pânico', o: 'g', b: 'O', s: 't', c: 'a', x: 'suor', livro: 'prazo' },
  { id: 'enjoado', nome: 'Enjoado', o: 'm', b: 'w', s: 't', c: 'v', livro: 'anemicos' },
  { id: 'inspirado', nome: 'Inspirado', o: 'P', b: 'S', s: 'a', x: 'lampada', livro: 'foco' },
  { id: 'vencedor', nome: 'Vencedor', b: 'S', x: 'B trofeus', livro: 'quatro' },
  { id: 'guerra', nome: 'Em guerra', o: 'p', b: 'O', s: 'b', c: 'r', x: 'chamas', livro: 'despertador' }
];
export const HUMOR = Object.fromEntries(HUMORES.map(h => [h.id, h]));

export const REACOES = [
  ['palmas', 'Palmas'], ['maos', 'Mãos para cima'], ['coracao', 'Coração'], ['joinha', 'Joinha'], ['risada', 'Risada'], ['uau', 'Uau'],
  ['festa', 'Festa'], ['fogo', 'Fogo'], ['estrela', 'Estrela'], ['foguete', 'Foguete'], ['pena', 'Que pena'],
  ['ampulheta', 'Ampulheta', 'atrasadas'], ['cafe', 'Café', 'depois'], ['sol', 'Sol', 'manha'], ['diamante', 'Diamante', 'menos'],
  ['email', 'E-mail', 'reuniao'], ['fazol', 'Faz o L']
].map(([id, nome, livro]) => ({ id, nome, livro: livro || '' }));
export const REACAO = Object.fromEntries(REACOES.map(r => [r.id, r]));
// Prêmio de cada livro: { tipo: 'humor' | 'reacao', id, nome }.
export const PREMIO = Object.fromEntries([
  ...HUMORES.filter(h => h.livro).map(h => [h.livro, { tipo: 'humor', id: h.id, nome: h.nome }]),
  ...REACOES.filter(r => r.livro).map(r => [r.livro, { tipo: 'reacao', id: r.id, nome: r.nome }])
]);

// ───────────────────────── Rosto pintado ─────────────────────────

const LARG = 1024, ALT = 512, K = LARG / TAU;   // pixels por radiano
const CX = LARG * 0.25, CY = ALT / 2;           // o meio do rosto fica na frente da esfera
const TINTA = '#3b2a20', BOCA = '#6e2b25', LINGUA = '#ff7d8e', BRANCO = '#ffffff', AGUA = '#62c1ff';
const CORES = {
  '': ['#ffe36b', '#ffb52e'],   // amarelo de emoji, de cima para baixo
  r: ['#ff7a5c', '#dc3c2c'],    // vermelho de raiva
  a: ['#7fb8f5', '#ffd04a'],    // testa azul de pânico
  v: ['#c3dc6e', '#86b23f']     // verde de enjoo
};

function pintarRosto(h) {
  const cv = document.createElement('canvas');
  cv.width = LARG;
  cv.height = ALT;
  const g = cv.getContext('2d');
  const X = a => CX + a * K, Y = p => CY - p * K, R = r => r * K;
  const [c1, c2] = CORES[h.c || ''] || CORES[''];
  const fundo = g.createLinearGradient(0, Y(0.9), 0, Y(-0.9));
  fundo.addColorStop(0, c1);
  fundo.addColorStop(1, c2);
  g.fillStyle = fundo;
  g.fillRect(0, 0, LARG, ALT);
  g.lineCap = g.lineJoin = 'round';

  const elipse = (x, y, rx, ry, cor) => { g.beginPath(); g.ellipse(X(x), Y(y), R(rx), R(ry), 0, 0, TAU); g.fillStyle = cor; g.fill(); };
  const linha = (pts, lw) => {
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))));
    g.lineWidth = R(lw);
    g.strokeStyle = TINTA;
    g.stroke();
  };
  // a0 e a1 em "meias voltas": de 1 a 2 é o arco de cima (∩), de 0 a 1 o de baixo (∪).
  const arco = (x, y, r, a0, a1, lw) => { g.beginPath(); g.arc(X(x), Y(y), R(r), a0 * Math.PI, a1 * Math.PI); g.lineWidth = R(lw); g.strokeStyle = TINTA; g.stroke(); };

  // Bochechas coradas
  if ((h.x || '').split(' ').includes('B')) {
    for (const s of [-1, 1]) {
      const b = g.createRadialGradient(X(s * 0.6), Y(-0.15), 0, X(s * 0.6), Y(-0.15), R(0.19));
      b.addColorStop(0, 'rgba(255,96,116,.62)');
      b.addColorStop(1, 'rgba(255,96,116,0)');
      g.fillStyle = b;
      g.fillRect(X(s * 0.6 - 0.2), Y(0.05), R(0.4), R(0.4));
    }
  }

  for (const s of [-1, 1]) {
    const x = s * 0.34, y = 0.16;
    // Sobrancelhas: bravas (b), tristes (t) ou erguidas (a)
    if (h.s === 'b') linha([[x + s * 0.13, 0.5], [x - s * 0.13, 0.36]], 0.055);
    else if (h.s === 't') linha([[x + s * 0.13, 0.37], [x - s * 0.13, 0.5]], 0.05);
    else if (h.s === 'a') arco(x, 0.38, 0.14, 1.2, 1.8, 0.045);
    else if (h.s === 'd') { if (s < 0) linha([[x - 0.13, 0.39], [x + 0.13, 0.39]], 0.05); else arco(x, 0.44, 0.14, 1.15, 1.85, 0.05); }   // deboche: uma reta, outra erguida
    // Olhos
    switch (h.o) {
      case 'p': elipse(x, y, 0.075, 0.11, TINTA); elipse(x + 0.026, y + 0.045, 0.024, 0.03, BRANCO); break;
      case 'P': elipse(x, y, 0.11, 0.14, TINTA); elipse(x + 0.04, y + 0.055, 0.042, 0.048, BRANCO); elipse(x - 0.045, y - 0.055, 0.02, 0.022, BRANCO); break;
      case 'g': elipse(x, y, 0.125, 0.155, TINTA); elipse(x, y, 0.105, 0.135, BRANCO); elipse(x, y, 0.055, 0.063, TINTA); break;
      case '^': arco(x, y - 0.04, 0.1, 1.08, 1.92, 0.048); break;
      case 'u': arco(x, y + 0.05, 0.1, 0.08, 0.92, 0.048); break;
      case '>': linha([[x + s * 0.1, y + 0.075], [x - s * 0.07, y], [x + s * 0.1, y - 0.075]], 0.045); break;
      case 'm':   // pálpebra caída: só a metade de baixo do olho
        g.save();
        g.beginPath();
        g.rect(X(x - 0.2), Y(y + 0.012), R(0.4), R(0.3));
        g.clip();
        elipse(x, y, 0.085, 0.115, TINTA);
        g.restore();
        linha([[x - 0.125, y + 0.012], [x + 0.125, y + 0.012]], 0.04);
        break;
    }
  }

  // Boca
  switch (h.b) {
    case 'v': arco(0, -0.27, 0.15, 0.18, 0.82, 0.048); break;
    case 't': arco(0, -0.62, 0.28, 1.22, 1.78, 0.055); break;
    case 'f': arco(0, -0.52, 0.14, 1.2, 1.8, 0.048); break;
    case 'r': linha([[-0.15, -0.38], [0.15, -0.38]], 0.05); break;
    case 'k': linha([[-0.17, -0.42], [-0.02, -0.43], [0.13, -0.38], [0.24, -0.27]], 0.05); break;   // sorriso de canto
    case 'w': linha([-0.24, -0.16, -0.08, 0, 0.08, 0.16, 0.24].map((x, i) => [x, -0.42 + (i % 2 ? 0.045 : -0.045)]), 0.048); break;   // boca ondulada
    case 'o': elipse(0, -0.4, 0.06, 0.075, BOCA); break;
    case 'O': elipse(0, -0.42, 0.13, 0.18, BOCA); elipse(0, -0.535, 0.085, 0.055, LINGUA); break;
    case 'S': case 'D': {   // sorriso aberto (D: gargalhada)
      const rx = h.b === 'D' ? 0.36 : 0.3, ry = h.b === 'D' ? 0.34 : 0.26, y0 = -0.22;
      g.save();
      g.beginPath();
      g.moveTo(X(-rx), Y(y0));
      g.lineTo(X(rx), Y(y0));
      g.ellipse(X(0), Y(y0), R(rx), R(ry), 0, 0, Math.PI);
      g.closePath();
      g.fillStyle = BOCA;
      g.fill();
      g.clip();
      g.fillStyle = BRANCO;
      g.fillRect(X(-rx), Y(y0), R(rx * 2), R(0.075));
      elipse(0, y0 - ry * 0.95, rx * 0.62, ry * 0.42, LINGUA);
      g.restore();
      break;
    }
  }
  return cv;
}

// ───────────────────────── Peças 3D ─────────────────────────

function gota(s = 1) {   // ponta para cima
  const g = new THREE.Group(), m = M(AGUA, { roughness: 0.2 });
  g.add(malha(esf(0.1), m), malha(cone(0.085, 0.2, 12), m, 0, 0.13, 0));
  g.scale.setScalar(s);
  return g;
}
function coracao3d() {
  const f = new THREE.Shape();
  f.moveTo(0, -0.5);
  f.bezierCurveTo(-0.9, 0.1, -0.5, 0.75, 0, 0.3);
  f.bezierCurveTo(0.5, 0.75, 0.9, 0.1, 0, -0.5);
  const geo = new THREE.ExtrudeGeometry(f, { depth: 0.2, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 3, curveSegments: 10 });
  geo.center();
  return malha(geo, M('#e8364f', { roughness: 0.35 }));
}
function estrela3d() {
  const f = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU + Math.PI / 2, r = i % 2 ? 0.45 : 1;
    if (i) f.lineTo(Math.cos(a) * r, Math.sin(a) * r); else f.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  f.closePath();
  const geo = new THREE.ExtrudeGeometry(f, { depth: 0.22, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 });
  geo.center();
  return malha(geo, M('#ffc93c', { roughness: 0.3, emissive: '#ffc93c', emissiveIntensity: 0.25 }));
}
function letraZ(m) {
  const g = new THREE.Group(), d = malha(caixa(1.1, 0.22, 0.22), m);
  d.rotation.z = Math.PI / 4;
  g.add(malha(caixa(1, 0.22, 0.22), m, 0, 0.39, 0), malha(caixa(1, 0.22, 0.22), m, 0, -0.39, 0), d);
  return g;
}

// Põe uma peça na superfície do rosto, com o +z dela virado para fora.
function noRosto(o, ax, ay, r) {
  o.position.copy(pos(ax, ay, r));
  o.lookAt(o.position.clone().multiplyScalar(2));
}
// Cada extra recebe o grupo do emoji e a lista de animações (funções do tempo, em segundos).
const EXTRAS = {
  lagrima(g) { const d = gota(0.85); d.position.copy(pos(-0.38, -0.1, 1.04)); g.add(d); },
  // Lágrimas de riso, uma em cada canto dos olhos
  riso(g) {
    for (const s of [-1, 1]) { const d = gota(1.25); d.position.copy(pos(s * 0.66, 0.1, 1.06)); d.rotation.z = s * 1.0; g.add(d); }
  },
  suor(g) { const d = gota(1); d.position.copy(pos(0.62, 0.55, 1.08)); d.rotation.z = -0.35; g.add(d); },
  zzz(g, an) {
    const m = M('#5b8def', { roughness: 0.4, emissive: '#2a4fa8', emissiveIntensity: 0.3 });
    const zs = [[0.62, 1.0, 0.2], [0.98, 1.38, 0.27], [1.42, 1.86, 0.36]].map(([x, y, s]) => { const z = letraZ(m); z.position.set(x, y, 0.3); z.scale.setScalar(s); z.userData.y = y; g.add(z); return z; });
    an.push(t => zs.forEach((z, i) => { z.position.y = z.userData.y + Math.sin(t * 1.8 - i * 0.9) * 0.06; z.rotation.z = Math.sin(t * 1.4 + i) * 0.12; }));
  },
  // 💢: quatro arcos com a barriga virada para o meio
  raiva(g, an) {
    const s = new THREE.Group(), m = M('#e0302a', { roughness: 0.4, emissive: '#7a0d0d', emissiveIntensity: 0.4 });
    for (let i = 0; i < 4; i++) {
      const q = i * Math.PI / 2, a = malha(new THREE.TorusGeometry(0.17, 0.05, 6, 10, Math.PI / 2), m, Math.cos(q + Math.PI / 4) * 0.3, Math.sin(q + Math.PI / 4) * 0.3, 0);
      a.rotation.z = q + Math.PI;
      s.add(a);
    }
    s.position.set(0.8, 0.9, 0.62);
    s.rotation.y = 0.5;
    g.add(s);
    an.push(t => s.scale.setScalar(1 + 0.12 * Math.sin(t * 7)));
  },
  // Flor de lótus no topo da cabeça
  flor(g) {
    const f = new THREE.Group(), m = M('#ff9ec4', { roughness: 0.6 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU, pt = malha(esf(1, 10, 8), m, Math.cos(a) * 0.2, 0.12, Math.sin(a) * 0.2);
      pt.scale.set(0.13, 0.3, 0.13);
      pt.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7);
      f.add(pt);
    }
    f.add(malha(esf(0.11), M('#ffd23f'), 0, 0.08, 0), malha(cil(0.03, 0.03, 0.2, 6), M('#3f9b4b'), 0, -0.1, 0));
    f.position.set(0, 1.12, 0);
    g.add(f);
  },
  // Óculos escuros
  oculos(g) {
    const m = M('#1d2230', { roughness: 0.18, metalness: 0.3 });
    for (const s of [-1, 1]) {
      const l = new THREE.Group(), d = malha(cil(0.27, 0.27, 0.1, 24), m);
      d.rotation.x = Math.PI / 2;
      l.add(d);
      noRosto(l, s * 0.37, 0.17, 0.98);
      l.scale.y = 0.82;
      g.add(l);
      const haste = malha(caixa(0.07, 0.07, 0.75), m);
      haste.position.copy(pos(s * 1.05, 0.2, 1.0));
      haste.rotation.y = s * 1.05;
      g.add(haste);
    }
    const ponte = malha(caixa(0.26, 0.07, 0.08), m);
    noRosto(ponte, 0, 0.24, 1.0);
    g.add(ponte);
  },
  // Corações no lugar dos olhos
  amor(g, an) {
    const hs = [-1, 1].map(s => { const h = new THREE.Group(), c = coracao3d(); c.scale.setScalar(0.34); h.add(c); noRosto(h, s * 0.36, 0.17, 1.03); g.add(h); return h; });
    an.push(t => hs.forEach(h => h.scale.setScalar(1 + 0.12 * Math.sin(t * 6))));
  },
  // Um troféu dourado no lugar de cada olho
  trofeus(g, an) {
    const ouro = M('#f5a800', { roughness: 0.3, metalness: 0.35, emissive: '#c26a00', emissiveIntensity: 0.45 }), pe = M('#5a3a22', { roughness: 0.6 });
    const ts = [-1, 1].map(s => {
      const tr = new THREE.Group();
      tr.add(malha(cil(0.5, 0.26, 0.62, 16), ouro, 0, 0.3, 0), malha(cil(0.08, 0.08, 0.26, 8), ouro, 0, -0.12, 0), malha(cil(0.36, 0.4, 0.2, 14), pe, 0, -0.33, 0));
      for (const l of [-1, 1]) tr.add(malha(new THREE.TorusGeometry(0.2, 0.055, 6, 12), ouro, l * 0.5, 0.34, 0));
      const h = new THREE.Group();
      tr.scale.setScalar(0.4);
      h.add(tr);
      noRosto(h, s * 0.38, 0.14, 1.08);
      g.add(h);
      return tr;
    });
    an.push(t => ts.forEach((tr, i) => { tr.scale.setScalar(0.4 * (1 + 0.08 * Math.sin(t * 5 + i))); ouro.emissiveIntensity = 0.4 + 0.2 * Math.sin(t * 5); }));
  },
  // Cabeça pegando fogo
  chamas(g, an) {
    const fora = M('#ff7a1a', { roughness: 0.6, emissive: '#ff4a00', emissiveIntensity: 0.8 }), dentro = M('#ffd23f', { roughness: 0.6, emissive: '#ffb300', emissiveIntensity: 0.9 });
    const fs = [[0, 0.95, 0, 0.46, 1.0], [-0.48, 0.8, 0.1, 0.36, 0.72], [0.5, 0.78, 0.05, 0.36, 0.76], [-0.2, 0.86, -0.4, 0.34, 0.68], [0.24, 0.84, -0.36, 0.34, 0.7], [-0.82, 0.48, 0, 0.26, 0.5], [0.84, 0.46, 0, 0.26, 0.5]].map(([x, y, z, r, h], i) => {
      const f = new THREE.Group();
      f.add(malha(cone(r, h, 10), fora, 0, h / 2, 0), malha(cone(r * 0.52, h * 0.62, 8), dentro, 0, h * 0.34, r * 0.42));
      f.position.set(x, y, z);
      f.rotation.z = -x * 0.5;
      f.userData = { h: 1, i };
      g.add(f);
      return f;
    });
    an.push(t => fs.forEach(f => { const k = 1 + 0.16 * Math.sin(t * 9 + f.userData.i * 1.7); f.scale.set(1 / Math.sqrt(k), k, 1 / Math.sqrt(k)); }));
  },
  // Lâmpada acesa em cima da cabeça
  lampada(g, an) {
    const l = new THREE.Group(), luz = M('#ffe066', { roughness: 0.3, emissive: '#ffc400', emissiveIntensity: 0.9 });
    l.add(malha(esf(0.3, 16, 12), luz, 0, 0.2, 0), malha(cil(0.15, 0.13, 0.2, 12), M('#9aa3ad', { roughness: 0.4, metalness: 0.5 }), 0, -0.14, 0));
    for (let i = 0; i < 5; i++) {
      const a = -0.9 + i * 0.45, r = malha(caixa(0.05, 0.17, 0.05), luz, Math.sin(a) * 0.52, 0.2 + Math.cos(a) * 0.52, 0);
      r.rotation.z = -a;
      l.add(r);
    }
    l.position.set(0, 1.42, 0);
    g.add(l);
    an.push(t => { luz.emissiveIntensity = 0.75 + 0.35 * Math.sin(t * 5); l.position.y = 1.42 + Math.sin(t * 2.2) * 0.04; });
  },
  // Alvo com um dardo no meio
  alvo(g) {
    const a = new THREE.Group(), dardo = new THREE.Group();
    [[0.36, '#e0302a'], [0.25, '#ffffff'], [0.13, '#e0302a']].forEach(([r, cor], i) => { const d = malha(cil(r, r, 0.04, 28), M(cor, { roughness: 0.5 }), 0, 0, i * 0.02); d.rotation.x = Math.PI / 2; a.add(d); });
    dardo.add(malha(cil(0.02, 0.02, 0.4, 6), M('#3a3f4b'), 0, 0.2, 0), malha(cone(0.07, 0.16, 6), M('#2a9d8f'), 0, 0.42, 0));
    dardo.rotation.set(1.1, 0, -0.4);
    dardo.position.z = 0.06;
    a.add(dardo);
    a.position.set(1.0, 0.82, 0.48);
    a.rotation.y = 0.3;
    g.add(a);
  }
};

// Emoji a partir da descrição do rosto. O raio da bolinha é 1.
function emojiDe(h) {
  const g = new THREE.Group();
  const tx = new THREE.CanvasTexture(pintarRosto(h));
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 4;
  // Um pouco de luz própria, para o rosto não sumir nos cenários escuros.
  g.add(malha(new THREE.SphereGeometry(1, 40, 28), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.42, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: 0.22 })));
  const an = [];
  for (const x of (h.x || '').split(' ')) if (EXTRAS[x]) EXTRAS[x](g, an);
  g.userData.animar = t => { for (const f of an) f(t); };
  g.userData.animar(0.6);
  return g;
}
export const criarEmoji = id => (tem(HUMOR, id) ? emojiDe(HUMOR[id]) : null);

function descartar(obj) {
  obj.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
  });
}

// ───────────────────────── Reações ─────────────────────────

const AMARELO = '#ffc83d';
const emGrupo = g => { const o = new THREE.Group(); o.add(g); return o; };   // quem usa o modelo mexe na escala e no giro de fora
function mao(m) {   // mão aberta: palma para +z, dedos para cima, polegar para +x
  const g = new THREE.Group(), palma = malha(esf(1, 14, 10), m), pol = malha(new THREE.CapsuleGeometry(0.08, 0.2, 4, 8), m, 0.36, 0.05, 0);
  palma.scale.set(0.34, 0.38, 0.14);
  pol.rotation.z = -0.9;
  g.add(palma, pol);
  for (let i = 0; i < 4; i++) g.add(malha(new THREE.CapsuleGeometry(0.075, 0.26, 4, 8), m, -0.21 + i * 0.14, 0.42 + (i === 1 || i === 2 ? 0.05 : 0), 0));
  return g;
}
const MODELOS = {
  // Tarefa concluída: disco verde com o check branco (não aparece no menu de reações).
  feito() {
    const g = new THREE.Group(), branco = M('#ffffff', { roughness: 0.4, emissive: '#ffffff', emissiveIntensity: 0.25 });
    const disco = malha(cil(1, 1, 0.22, 36), M('#22b866', { roughness: 0.35, emissive: '#0c7a3d', emissiveIntensity: 0.45 }));
    disco.rotation.x = Math.PI / 2;
    const curto = malha(caixa(0.52, 0.2, 0.12), branco, -0.34, -0.14, 0.14), longo = malha(caixa(1.02, 0.2, 0.12), branco, 0.16, 0.06, 0.14);
    curto.rotation.z = -Math.PI / 4;
    longo.rotation.z = Math.PI / 4;
    g.add(disco, curto, longo);
    return emGrupo(g);
  },
  palmas() {
    const g = new THREE.Group(), m = M(AMARELO, { roughness: 0.5 });
    for (const s of [-1, 1]) {
      const h = mao(m);
      h.name = s < 0 ? 'maoE' : 'maoD';
      h.rotation.y = -s * 1.15;     // uma palma virada para a outra
      h.scale.x = -s;
      h.position.x = s * 0.3;
      g.add(h);
    }
    g.rotation.z = -0.45;
    g.scale.setScalar(1.25);
    return emGrupo(g);
  },
  // Duas mãos abertas para o alto, palmas para a frente, com os risquinhos de comemoração em cima.
  maos() {
    const g = new THREE.Group(), m = M(AMARELO, { roughness: 0.5 }), risco = M('#4a90d9', { roughness: 0.4, emissive: '#4a90d9', emissiveIntensity: 0.3 });
    for (const s of [-1, 1]) {
      const h = mao(m);
      h.scale.x = -s;              // polegares para dentro
      h.position.set(s * 0.46, -0.2, 0);
      h.rotation.z = -s * 0.2;
      g.add(h);
    }
    for (const [x, y, r] of [[0, 0.78, 0], [-0.24, 0.7, 0.5], [0.24, 0.7, -0.5]]) {
      const c = malha(new THREE.CapsuleGeometry(0.04, 0.16, 4, 8), risco, x, y, 0);
      c.rotation.z = r;
      g.add(c);
    }
    g.scale.setScalar(1.15);
    return emGrupo(g);
  },
  coracao() { const h = coracao3d(); h.scale.setScalar(1.6); return emGrupo(h); },
  joinha() {
    const g = new THREE.Group(), m = M(AMARELO, { roughness: 0.5 }), punho = malha(esf(1, 16, 12), m), pol = malha(new THREE.CapsuleGeometry(0.11, 0.34, 4, 10), m, -0.2, 0.52, 0.05), manga = malha(cil(0.3, 0.33, 0.3, 14), M('#4a90d9', { roughness: 0.6 }), 0.62, -0.05, 0);
    punho.scale.set(0.44, 0.4, 0.34);
    pol.rotation.z = 0.15;
    manga.rotation.z = Math.PI / 2;
    g.add(punho, pol, manga);
    for (let i = 0; i < 4; i++) { const d = malha(new THREE.CapsuleGeometry(0.085, 0.36, 4, 8), m, 0.1, 0.24 - i * 0.16, 0.26); d.rotation.z = Math.PI / 2; g.add(d); }
    g.scale.setScalar(1.3);
    g.position.x = -0.15;
    return emGrupo(g);
  },
  risada: () => emojiDe({ o: '>', b: 'D', x: 'riso' }),
  uau: () => emojiDe({ o: 'g', b: 'O', s: 'a' }),
  pena: () => emojiDe({ o: 'P', b: 'f', s: 't', x: 'lagrima' }),
  festa() {
    const g = new THREE.Group(), c = malha(cone(0.36, 0.95, 16), M('#7b6cf0', { roughness: 0.5 }), -0.3, -0.3, 0);
    c.rotation.z = Math.PI * 0.75;    // a boca do cone aponta para cima e para a direita
    g.add(c);
    const cores = ['#e5533d', '#ffd23f', '#2a9d8f', '#ff8fab', '#4a90d9'];
    for (let i = 0; i < 11; i++) {
      const a = 0.1 + (i / 10) * 1.4, r = 0.55 + ((i * 7) % 5) * 0.14;
      const p = i % 3 ? malha(caixa(0.14, 0.14, 0.04), M(cores[i % 5], { roughness: 0.6 })) : malha(esf(0.07), M(cores[i % 5], { roughness: 0.5 }));
      p.position.set(Math.cos(a) * r, Math.sin(a) * r, ((i % 3) - 1) * 0.15);
      p.rotation.set(i, i * 2, i * 3);
      g.add(p);
    }
    g.scale.setScalar(1.15);
    return emGrupo(g);
  },
  fogo() {
    const g = new THREE.Group(), fora = M('#ff7a1a', { roughness: 0.6, emissive: '#ff5a0a', emissiveIntensity: 0.6 }), dentro = M('#ffd23f', { roughness: 0.6, emissive: '#ffb300', emissiveIntensity: 0.8 }), ponta = malha(cone(0.44, 1.0, 16), fora, 0.04, 0.42, 0);
    ponta.rotation.z = -0.08;
    g.add(malha(esf(0.5, 16, 12), fora, 0, -0.25, 0), ponta, malha(cone(0.2, 0.5, 10), fora, -0.34, 0.2, 0), malha(esf(0.27, 12, 10), dentro, 0, -0.32, 0.3), malha(cone(0.22, 0.5, 12), dentro, 0, 0.06, 0.3));
    g.scale.setScalar(1.25);
    return emGrupo(g);
  },
  estrela: () => emGrupo(estrela3d()),
  foguete() {
    const g = new THREE.Group(), mb = M('#f4f6f8', { roughness: 0.35 }), mv = M('#e5402e', { roughness: 0.4 }), chama = malha(cone(0.2, 0.5, 10), M('#ffb300', { emissive: '#ff7a1a', emissiveIntensity: 1 }), 0, -0.85, 0);
    chama.rotation.x = Math.PI;
    g.add(malha(new THREE.CapsuleGeometry(0.3, 0.6, 6, 16), mb), malha(cone(0.3, 0.42, 16), mv, 0, 0.72, 0), malha(esf(0.13, 12, 10), M('#4a90d9', { roughness: 0.15 }), 0, 0.15, 0.25), chama);
    for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5, f = malha(caixa(0.06, 0.4, 0.3), mv, Math.cos(a) * 0.32, -0.45, Math.sin(a) * 0.32); f.rotation.y = -a; g.add(f); }
    g.rotation.z = -0.6;
    g.scale.setScalar(1.15);
    return emGrupo(g);
  },
  ampulheta() {
    const g = new THREE.Group(), vidro = M('#bfe6ff', { roughness: 0.1, transparent: true, opacity: 0.55 }), areia = M('#f2c14e', { roughness: 0.8 }), madeira = M('#8a5a34', { roughness: 0.7 });
    const cima = malha(cone(0.42, 0.62, 16), vidro, 0, 0.31, 0), baixo = malha(cone(0.42, 0.62, 16), vidro, 0, -0.31, 0), a1 = malha(cone(0.26, 0.38, 14), areia, 0, 0.2, 0), a2 = malha(cone(0.36, 0.3, 14), areia, 0, -0.46, 0);
    cima.rotation.x = a1.rotation.x = Math.PI;
    g.add(cima, baixo, a1, a2, malha(cil(0.02, 0.02, 0.5, 6), areia, 0, -0.1, 0), malha(cil(0.5, 0.5, 0.1, 18), madeira, 0, 0.67, 0), malha(cil(0.5, 0.5, 0.1, 18), madeira, 0, -0.67, 0));
    for (const s of [-1, 1]) g.add(malha(cil(0.035, 0.035, 1.3, 6), madeira, s * 0.44, 0, 0));
    g.rotation.z = -0.25;
    g.scale.setScalar(1.15);
    return emGrupo(g);
  },
  cafe() {
    const g = new THREE.Group(), louca = M('#fbfbf7', { roughness: 0.3 }), alca = malha(new THREE.TorusGeometry(0.22, 0.06, 8, 16), louca, 0.52, -0.1, 0), cafe = malha(cil(0.42, 0.42, 0.03, 20), M('#4a2c1a', { roughness: 0.3 }), 0, 0.24, 0), fumo = M('#ffffff', { roughness: 0.9, transparent: true, opacity: 0.75 });
    g.add(malha(cil(0.47, 0.36, 0.7, 20), louca, 0, -0.1, 0), alca, cafe, malha(cil(0.72, 0.55, 0.07, 22), louca, 0, -0.5, 0));
    [[-0.14, 0.5, 0.09], [0.02, 0.68, 0.11], [-0.1, 0.9, 0.08], [0.16, 0.56, 0.07], [0.2, 0.82, 0.09]].forEach(([x, y, r]) => g.add(malha(esf(r, 10, 8), fumo, x, y, 0)));
    g.position.y = -0.1;
    g.scale.setScalar(1.15);
    return emGrupo(g);
  },
  sol() {
    const g = new THREE.Group(), m = M('#ffd23f', { roughness: 0.4, emissive: '#ffb300', emissiveIntensity: 0.6 }), raio = M('#ff9f1c', { roughness: 0.5, emissive: '#ff7a00', emissiveIntensity: 0.4 });
    g.add(malha(esf(0.55, 20, 14), m));
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, r = malha(cone(0.13, 0.36, 8), raio, Math.cos(a) * 0.85, Math.sin(a) * 0.85, 0); r.rotation.z = a - Math.PI / 2; g.add(r); }
    return emGrupo(g);
  },
  diamante() {
    const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#59d8ff', roughness: 0.12, metalness: 0.2, flatShading: true, emissive: '#1b7fb5', emissiveIntensity: 0.35 }), baixo = malha(cone(0.8, 0.95, 8), m, 0, -0.3, 0);
    baixo.rotation.x = Math.PI;
    g.add(baixo, malha(cil(0.5, 0.8, 0.32, 8), m, 0, 0.335, 0));
    g.rotation.z = -0.12;
    return emGrupo(g);
  },
  // Faz o L: mão aberta para quem olha, indicador para cima, polegar para o lado e os outros três dobrados.
  fazol() {
    const g = new THREE.Group(), pele = M('#fde0c4', { roughness: 0.55 }), dobra = M('#f4c9a2', { roughness: 0.6 });
    const palma = malha(esf(1, 18, 14), pele), dedo = (r, c) => new THREE.CapsuleGeometry(r, c, 4, 10);
    palma.scale.set(0.37, 0.42, 0.17);
    g.add(palma);
    g.add(malha(dedo(0.1, 0.6), pele, 0.21, 0.6, 0));                        // indicador
    const pol = malha(dedo(0.1, 0.34), pele, 0.51, 0.02, 0);                  // polegar, deitado para a direita
    pol.rotation.z = 0.45 - Math.PI / 2;
    g.add(pol);
    for (const [x, y] of [[-0.25, 0.27], [-0.1, 0.33], [0.05, 0.35]]) {     // dedos dobrados: a junta e a ponta sobre a palma
      g.add(malha(dedo(0.085, 0.2), pele, x, y, 0.02));
      g.add(malha(esf(0.078, 12, 10), dobra, x, y - 0.13, 0.12));
    }
    const linha = malha(new THREE.TorusGeometry(0.2, 0.02, 6, 18, Math.PI / 2), dobra, 0.14, -0.3, 0.13);
    linha.rotation.z = Math.PI / 2;                                           // a linha da palma, um quarto de volta
    g.add(linha);
    g.position.set(-0.17, -0.28, 0);
    const o = emGrupo(g);
    o.scale.setScalar(1.45);
    return emGrupo(o);
  },
  email() {
    const g = new THREE.Group(), aba = new THREE.Shape();
    aba.moveTo(-0.78, 0.5); aba.lineTo(0.78, 0.5); aba.lineTo(0, -0.1); aba.closePath();
    const tampa = malha(new THREE.ExtrudeGeometry(aba, { depth: 0.04, bevelEnabled: false }), M('#dfe6ee', { roughness: 0.6 }), 0, 0, 0.07), ponto = malha(esf(0.22, 14, 10), M('#e5402e', { roughness: 0.4, emissive: '#8a1206', emissiveIntensity: 0.4 }), 0.74, 0.5, 0.14);
    g.add(malha(caixa(1.6, 1.04, 0.14), M('#ffffff', { roughness: 0.6 })), tampa, ponto);
    g.rotation.z = -0.15;
    return emGrupo(g);
  },
};
export const criarReacao = id => (tem(MODELOS, id) ? MODELOS[id]() : null);

// ───────────────────────── Em cena ─────────────────────────

const RAIO_HUMOR = 0.17;
// Um emoji de humor por assento, flutuando em cima da cabeça e virado para a câmera.
export function criarHumores(pai) {
  const lista = [null, null, null, null];
  const V = new THREE.Vector3();
  return {
    definir(i, id) {
      const atual = lista[i];
      id = tem(HUMOR, id) ? id : '';
      if ((atual ? atual.id : '') === id) return;
      if (atual) { pai.remove(atual.g); descartar(atual.g); lista[i] = null; }
      if (id) {
        const g = criarEmoji(id);
        g.scale.setScalar(0.0001);
        pai.add(g);
        lista[i] = { id, g, k: 0 };
      }
    },
    de: i => (lista[i] ? lista[i].id : ''),
    // topoDe(i, v): ponto logo acima da cabeça do personagem do assento i (ou null).
    atualizar(t, dt, camera, topoDe) {
      for (let i = 0; i < 4; i++) {
        const e = lista[i];
        if (!e) continue;
        const p = topoDe(i, V);
        e.g.visible = !!p;
        if (!p) continue;
        e.k = Math.min(1, e.k + dt * 3.5);
        const pulo = e.k < 1 ? 1 + 0.3 * Math.sin(e.k * Math.PI) : 1;
        e.g.position.set(p.x, p.y + 0.46 + Math.sin(t * 2 + i * 1.7) * 0.025, p.z);
        e.g.lookAt(camera.position);
        e.g.rotateY(Math.sin(t * 0.9 + i * 2) * 0.25);
        e.g.rotateZ(Math.sin(t * 1.3 + i) * 0.06);
        e.g.scale.setScalar(RAIO_HUMOR * e.k * pulo);
        e.g.userData.animar(t);
      }
    }
  };
}

const VIDA = 2.2;
const RAJADA = { fazol: 11 };   // quantos sobem de cada vez (o padrão é 6)
// Rajada de emojis que sobe de cima da cabeça de quem reagiu.
export function criarReacoes(pai) {
  const modelos = {}, vivos = [];
  const modelo = id => modelos[id] || (modelos[id] = criarReacao(id));
  return {
    soltar(id, origem) {
      if (!tem(MODELOS, id) || vivos.length > 60) return;
      const n = RAJADA[id] || 6, abre = n > 6 ? 1.3 : 0.9;
      for (let i = 0; i < n; i++) {
        vivos.push({
          id, o: null, espera: i * (n > 6 ? 0.09 : 0.13), t: 0, x: origem.x, y: origem.y + 0.12, z: origem.z,
          dx: (Math.random() - 0.5) * abre, dz: (Math.random() - 0.5) * abre, fase: Math.random() * TAU,
          tam: 0.11 + Math.random() * 0.05, vy: 0.5 + Math.random() * 0.3
        });
      }
    },
    // Um só, grande e firme, subindo devagar (o check de tarefa concluída).
    soltarUm(id, origem) {
      if (!tem(MODELOS, id) || vivos.length > 60) return;
      vivos.push({ id, o: null, espera: 0, t: 0, x: origem.x, y: origem.y + 0.42, z: origem.z, dx: 0, dz: 0, fase: 0, tam: 0.17, vy: 0.14, firme: true });
    },
    atualizar(dt, camera) {
      for (let i = vivos.length - 1; i >= 0; i--) {
        const p = vivos[i];
        if (p.espera > 0) { p.espera -= dt; continue; }
        if (!p.o) {
          p.o = modelo(p.id).clone();
          p.maoE = p.o.getObjectByName('maoE');
          p.maoD = p.o.getObjectByName('maoD');
          pai.add(p.o);
        }
        p.t += dt;
        const k = p.t / VIDA;
        if (k >= 1) { pai.remove(p.o); vivos.splice(i, 1); continue; }
        const entra = Math.min(1, p.t / 0.25), pulo = 1 + 0.35 * Math.sin(entra * Math.PI), sai = k > 0.75 ? 1 - (k - 0.75) / 0.25 : 1;
        p.o.position.set(p.x + p.dx * k + (p.firme ? 0 : Math.sin(p.t * 3 + p.fase) * 0.05), p.y + p.vy * p.t, p.z + p.dz * k);
        p.o.lookAt(camera.position);
        if (!p.firme) p.o.rotateZ(Math.sin(p.t * 4 + p.fase) * 0.25);
        p.o.scale.setScalar(p.tam * entra * pulo * sai + 0.0001);
        if (p.maoE) {   // palmas: as mãos batem
          const a = Math.abs(Math.sin(p.t * 9 + p.fase)) * 0.22;
          p.maoE.position.x = -0.14 - a;
          p.maoD.position.x = 0.14 + a;
        }
      }
    },
    get quantos() { return vivos.length; }
  };
}
