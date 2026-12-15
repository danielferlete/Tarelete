// Atrações do intervalo longo: um profissional aparece no cenário e fica até a pausa acabar.
// Mágico e palhaço são para assistir; com as professoras de ginástica, yoga e meditação a
// gente faz junto; com o pintor a gente pinta o mural; e o chef serve cachorro-quente.
import * as THREE from 'three';
import { criarPersonagem } from './personagem.js?v=15';
import { criarItem, criarPet, descartarObjeto } from './itens3d.js?v=15';

const TAU = Math.PI * 2;
const M = (cor, o) => new THREE.MeshStandardMaterial(Object.assign({ color: cor, roughness: 0.8 }, o));
const L = (cor, o) => new THREE.MeshBasicMaterial(Object.assign({ color: cor }, o));
function malha(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
const caixa = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cil = (rt, rb, h, s = 16, hs = 1, aberto = false) => new THREE.CylinderGeometry(rt, rb, h, s, hs, aberto);
const esf = (r, ws = 14, hs = 10) => new THREE.SphereGeometry(r, ws, hs);
const girar = (o, x = 0, y = 0, z = 0) => { o.rotation.set(x, y, z); return o; };
const suave = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const R = 0.25;   // raio da cabeça dos personagens

// nome: como aparece no menu Passear · aviso: quando chega · modo: o que o personagem faz lá
export const ATRACOES = {
  magico: { nome: 'Assistir ao show de mágica', aviso: 'Um mágico chegou para a pausa longa!', quem: 'Mágico' },
  palhaco: { nome: 'Assistir ao palhaço malabarista', aviso: 'Um palhaço malabarista chegou para a pausa longa!', quem: 'Palhaço' },
  ginastica: { nome: 'Fazer ginástica laboral', aviso: 'A professora de ginástica laboral chegou: hora de alongar!', quem: 'Professora de ginástica' },
  meditacao: { nome: 'Meditar com a professora', aviso: 'A professora de meditação chegou para a pausa longa.', quem: 'Professora de meditação' },
  pintura: { nome: 'Pintar o mural com o pintor', aviso: 'Um pintor chegou com um mural em branco: venha pintar junto!', quem: 'Pintor' },
  yoga: { nome: 'Fazer yoga com a professora', aviso: 'A professora de yoga chegou para a pausa longa.', quem: 'Professora de yoga' },
  chef: { nome: 'Comer um cachorro-quente com o chef', aviso: 'O chef chegou com o carrinho de cachorro-quente!', quem: 'Chef' }
};
export const IDS_ATRACAO = Object.keys(ATRACOES);

function rng(semente) {
  return () => {
    semente = (semente + 0x6D2B79F5) | 0;
    let t = Math.imul(semente ^ (semente >>> 15), 1 | semente);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Quem vem na n-ésima pausa longa da sessão (n começa em 0). A ordem é embaralhada pela semente
// da sessão, então ninguém se repete até todos terem aparecido — e todo mundo na sala vê o mesmo.
export function atracaoDaVez(semente, n) {
  const volta = Math.floor(n / IDS_ATRACAO.length), r = rng((Math.floor(semente) || 1) + volta * 7919);
  const ordem = IDS_ATRACAO.slice();
  for (let i = ordem.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [ordem[i], ordem[j]] = [ordem[j], ordem[i]];
  }
  return ordem[n % ordem.length];
}

const FIGURINOS = {
  magico: { pele: '#f1c9a5', cabelo: 'lateral', corCabelo: '#1f1b1b', olhos: 'amendoado', corOlhos: '#3a2a1c', barba: 'guidao', camisa: '#7b2d8e', calca: '#23232a', traje: 'tr_smoking', acessorio: 'nenhum', altura: 0.4 },
  palhaco: { pele: '#f6dcc4', cabelo: 'afro', corCabelo: '#e5533d', olhos: 'feliz', corOlhos: '#2f6fb5', maquiagem: 'blush', camisa: '#f4d35e', calca: '#4a90d9', top: 'top_bolinhas', baixo: 'bx_listras', acessorio: 'nenhum', corpo: 0.5 },
  ginastica: { pele: '#c68e62', cabelo: 'rabo', corCabelo: '#3a2416', olhos: 'brilho', corOlhos: '#3a2a1c', camisa: '#ff7b54', calca: '#2f3b52', top: 'top_regata', baixo: 'bx_calca', acessorio: 'nenhum', pulso: 'pul_esportivo', corpo: -0.5 },
  meditacao: { pele: '#e8b98f', cabelo: 'coque', corCabelo: '#5b5560', olhos: 'sono', corOlhos: '#4a3a2c', camisa: '#e9c46a', calca: '#fbf7ef', traje: 'tr_quimono', acessorio: 'nenhum', pulso: 'pul_micanga' },
  pintura: { pele: '#d9a27a', cabelo: 'ondulado', corCabelo: '#6b4a2f', olhos: 'redondo', corOlhos: '#4a6a3a', barba: 'vandyke', camisa: '#4a90d9', calca: '#3a5a8a', traje: 'tr_jardineira', acessorio: 'nenhum' },
  yoga: { pele: '#8d5a3b', cabelo: 'trancas', corCabelo: '#1f1b1b', olhos: 'cilios', corOlhos: '#3a2a1c', camisa: '#7fd1c2', calca: '#5a4a8a', top: 'top_regata', baixo: 'bx_calca', acessorio: 'nenhum', corpo: -0.3, altura: 0.2 },
  chef: { pele: '#f1c9a5', cabelo: 'curto', corCabelo: '#4a3526', olhos: 'feliz', corOlhos: '#3a2a1c', barba: 'bigode', camisa: '#ffffff', calca: '#2b2e38', top: 'top_longa', baixo: 'bx_calca', acessorio: 'nenhum', corpo: 0.7 }
};

function tapetinho(cor, x, z) {
  const t = malha(caixa(0.6, 0.016, 1.5), M(cor, { roughness: 1 }), x, 0.008, z);
  t.castShadow = false;
  return t;
}

// Imagem que vai aparecendo no mural conforme as pinceladas.
function paisagem() {
  const c = document.createElement('canvas');
  c.width = 768; c.height = 256;
  const x = c.getContext('2d');
  const ceu = x.createLinearGradient(0, 0, 0, 170);
  ceu.addColorStop(0, '#3f8fd9'); ceu.addColorStop(1, '#ffd9a0');
  x.fillStyle = ceu; x.fillRect(0, 0, 768, 256);
  x.fillStyle = '#fff3b0'; x.beginPath(); x.arc(600, 70, 34, 0, TAU); x.fill();
  x.fillStyle = '#ffffff';
  for (const [nx, ny, s] of [[130, 55, 1], [330, 40, 0.8], [470, 80, 0.6]]) for (const [dx, dy, r] of [[0, 0, 22], [24, 6, 18], [-24, 8, 16]]) { x.beginPath(); x.arc(nx + dx * s, ny + dy * s, r * s, 0, TAU); x.fill(); }
  const morro = (cor, base, amp, f, fase) => { x.fillStyle = cor; x.beginPath(); x.moveTo(0, 256); for (let i = 0; i <= 768; i += 12) x.lineTo(i, base - Math.sin(i * f + fase) * amp - Math.sin(i * f * 2.3 + fase) * amp * 0.3); x.lineTo(768, 256); x.fill(); };
  morro('#7a6cc0', 150, 34, 0.012, 0.5);
  morro('#4f9a6a', 178, 22, 0.017, 2.1);
  morro('#7fc36a', 206, 12, 0.03, 4);
  x.fillStyle = '#e5533d';
  for (let i = 0; i < 26; i++) { x.beginPath(); x.arc((i * 97) % 768, 222 + ((i * 53) % 30), 4, 0, TAU); x.fill(); }
  x.fillStyle = '#fff3b0';
  for (let i = 0; i < 20; i++) { x.beginPath(); x.arc((i * 131 + 40) % 768, 216 + ((i * 37) % 36), 3, 0, TAU); x.fill(); }
  return c;
}

// cenario: o cenário atual (usa palco e altura) · pai: onde pendurar
export function criarAtracao(id, cenario, pai) {
  if (!ATRACOES[id]) id = 'magico';
  const [px, pz] = cenario.palco.pos;
  const ry = Math.atan2(-px, -pz);          // de frente para a mesa
  const y0 = cenario.altura(px, pz);
  const g = new THREE.Group();
  g.position.set(px, y0, pz);
  g.rotation.y = ry;
  pai.add(g);
  const mundo = (x, z) => [px + x * Math.cos(ry) + z * Math.sin(ry), pz - x * Math.sin(ry) + z * Math.cos(ry)];

  const pers = criarPersonagem(FIGURINOS[id]);
  g.add(pers.grupo);
  const st = { base: 'pe', gesto: 'emPe' };
  // Plateia em pé, de frente para o profissional.
  const fila = (z, passo, extra) => [-1.5, -0.5, 0.5, 1.5].map(k => Object.assign({ x: k * passo, z, rot: Math.PI, base: 'pe' }, extra));
  let lugares = [], animar = null;

  if (id === 'magico') {
    st.gesto = 'magica';
    // Mesinha com a cartola, do lado da mão que puxa o coelho.
    const mesinha = new THREE.Group();
    mesinha.position.set(-0.52, 0, 0.12);
    mesinha.add(malha(cil(0.24, 0.24, 0.03, 20), M('#7b2d8e'), 0, 0.72, 0), malha(cil(0.03, 0.03, 0.7, 8), M('#2b2e38'), 0, 0.36, 0), malha(cil(0.16, 0.18, 0.03, 16), M('#2b2e38'), 0, 0.015, 0));
    mesinha.add(malha(cil(0.26, 0.3, 0.24, 20, 1), M('#5a1f6b', { side: THREE.DoubleSide }), 0, 0.6, 0));
    const preto = M('#1d1b1f', { roughness: 0.5, side: THREE.DoubleSide });
    mesinha.add(malha(cil(0.1, 0.085, 0.16, 18, 1, true), preto, 0, 0.815, 0), malha(cil(0.085, 0.085, 0.01, 18), preto, 0, 0.74, 0), malha(new THREE.RingGeometry(0.1, 0.16, 20), preto, 0, 0.895, 0));
    mesinha.children[mesinha.children.length - 1].rotation.x = -Math.PI / 2;
    mesinha.add(malha(cil(0.102, 0.102, 0.03, 18, 1, true), M('#c8372d', { side: THREE.DoubleSide }), 0, 0.875, 0));
    g.add(mesinha);
    // Cartola na cabeça e varinha na mão.
    const cartola = new THREE.Group();
    cartola.add(malha(cil(R * 1.4, R * 1.4, 0.02, 24), preto, 0, R * 0.62, 0), malha(cil(R * 0.82, R * 0.78, R * 1.15, 22), preto, 0, R * 1.2, 0), malha(cil(R * 0.8, R * 0.8, R * 0.2, 22), M('#c8372d'), 0, R * 0.74, 0));
    cartola.rotation.x = -0.1;
    pers.cabeca.add(cartola);
    const varinha = new THREE.Group();
    varinha.add(malha(cil(0.008, 0.008, 0.3, 6), M('#1d1b1f'), 0, 0.12, 0), malha(cil(0.009, 0.009, 0.05, 6), M('#ffffff'), 0, 0.295, 0), malha(cil(0.009, 0.009, 0.04, 6), M('#ffffff'), 0, -0.03, 0));
    varinha.position.set(0, 0, 0.02);
    varinha.rotation.x = -0.9;
    pers.maoD.add(varinha);
    const coelho = criarPet('coelho');
    coelho.alvo.removeFromParent();
    g.add(coelho.grupo);
    const brilho = malha(new THREE.OctahedronGeometry(0.05), L('#fff3b0', { transparent: true, opacity: 0 }));
    g.add(brilho);
    const v = new THREE.Vector3();
    animar = (t, dt) => {
      const k = pers.sinal;
      pers.maoE.getWorldPosition(v);
      g.worldToLocal(v);
      // O coelho sai da cartola e sobe na mão do mágico.
      const sobe = suave(0, 0.5, k);
      coelho.grupo.position.set(mesinha.position.x + (v.x - mesinha.position.x) * sobe, 0.84 + (v.y - 0.2 - 0.84) * sobe, mesinha.position.z + (v.z - mesinha.position.z) * sobe);
      coelho.grupo.scale.setScalar(Math.max(0.001, k) * 1.1);
      coelho.grupo.rotation.y = 0.3;
      coelho.atualizar(t, dt, 'parado', 0);
      brilho.position.set(mesinha.position.x, 0.98, mesinha.position.z);
      brilho.material.opacity = k > 0 && k < 0.5 ? 0.9 : 0;
      brilho.rotation.y = t * 6;
      brilho.scale.setScalar(1 + k * 3);
    };
    lugares = fila(1.75, 0.62, { gesto: 'aplaudir', emote: ['✦', '#ffd166', 2.2] });
  } else if (id === 'palhaco') {
    st.gesto = 'malabares';
    pers.cabeca.add(malha(esf(0.045), M('#e5202e', { roughness: 0.3 }), 0, -0.035, R * 0.99));
    const chapeu = new THREE.Group();
    chapeu.add(malha(new THREE.ConeGeometry(R * 0.4, R * 0.9, 14), M('#4a90d9'), 0, R * 1.3, 0), malha(esf(0.035), M('#f4d35e'), 0, R * 1.78, 0), malha(cil(R * 0.42, R * 0.42, 0.02, 14), M('#f4d35e'), 0, R * 0.88, 0));
    chapeu.rotation.z = -0.25;
    chapeu.position.x = 0.03;
    pers.cabeca.add(chapeu);
    pers.cabeca.add(malha(new THREE.TorusGeometry(R * 0.62, 0.04, 8, 18), M('#fbf7ef'), 0, -R * 1.0, 0.02));
    pers.cabeca.children[pers.cabeca.children.length - 1].rotation.x = Math.PI / 2;
    const bolas = criarItem('malabares');
    const u = bolas.userData;
    pers.frente.add(bolas);
    bolas.position.set(u.pos[0], u.pos[1], u.pos[2]);
    // Monociclo parado ao lado e uma maleta de truques.
    const mono = new THREE.Group();
    mono.position.set(0.75, 0, -0.2);
    mono.add(girar(malha(new THREE.TorusGeometry(0.24, 0.03, 8, 22), M('#1d1b1f')), 0, Math.PI / 2, 0), malha(cil(0.015, 0.015, 0.55, 6), M('#cfd4da', { metalness: 0.6 }), 0, 0.28, 0), malha(caixa(0.12, 0.04, 0.2), M('#e5533d'), 0, 0.57, 0));
    mono.children[0].position.y = 0.27;
    mono.rotation.z = 0.12;
    g.add(mono);
    g.add(malha(caixa(0.44, 0.26, 0.28), M('#f4d35e'), -0.72, 0.13, -0.15), malha(caixa(0.46, 0.04, 0.3), M('#e5533d'), -0.72, 0.27, -0.15));
    animar = () => { if (u.animar) u.animar(pers.tempo); };
    lugares = fila(1.75, 0.62, { gesto: 'aplaudir', emote: ['★', '#ff8fab', 1.8] });
  } else if (id === 'ginastica') {
    st.gesto = 'alongar';
    // Caixa de som no chão.
    const som = new THREE.Group();
    som.position.set(0.8, 0, -0.25);
    som.add(malha(caixa(0.46, 0.26, 0.16), M('#2b2e38', { roughness: 0.5 }), 0, 0.13, 0), malha(caixa(0.2, 0.03, 0.03), M('#cfd4da', { metalness: 0.5 }), 0, 0.29, 0));
    const cones = [-0.12, 0.12].map(x => { const c = girar(malha(cil(0.075, 0.075, 0.02, 18), M('#ff7b54')), Math.PI / 2); c.position.set(x, 0.13, 0.085); som.add(c); return c; });
    som.rotation.y = -0.3;
    g.add(som);
    for (const x of [-0.6, 0.6]) g.add(malha(new THREE.ConeGeometry(0.09, 0.26, 10), M('#f2762e'), x * 1.9, 0.13, 0.5));
    animar = t => cones.forEach((c, i) => c.scale.setScalar(1 + Math.abs(Math.sin(t * 6 + i)) * 0.08));
    lugares = fila(1.9, 0.72, { gesto: 'alongar', sinc: true, emote: ['♪', '#ffd166', 1.6] });
  } else if (id === 'yoga') {
    st.gesto = 'yoga';
    g.add(tapetinho('#7b6cf0', 0, 0));
    lugares = fila(2.0, 0.78, { gesto: 'yoga', sinc: true, emote: ['~', '#a6e3b0', 3] });
    for (const l of lugares) g.add(tapetinho('#7fd1c2', l.x, l.z));
    // Vaso de bambu e um sino dos ventos para o clima.
    const vaso = new THREE.Group();
    vaso.position.set(-0.95, 0, -0.25);
    vaso.add(malha(cil(0.14, 0.11, 0.26, 14), M('#d98b6a'), 0, 0.13, 0));
    for (const [x, z, h] of [[-0.03, 0, 0.9], [0.04, 0.03, 1.15], [0, -0.04, 0.7]]) vaso.add(malha(cil(0.016, 0.016, h, 6), M('#7fbf4f'), x, 0.26 + h / 2, z));
    g.add(vaso);
  } else if (id === 'meditacao') {
    st.base = 'lotus';
    st.gesto = 'meditar';
    const almofada = (cor, x, z) => { const a = malha(esf(0.3, 16, 10), M(cor, { roughness: 1 }), x, 0.04, z); a.scale.y = 0.2; a.castShadow = false; return a; };
    g.add(almofada('#c8553d', 0, 0));
    lugares = fila(1.85, 0.78, { base: 'lotus', gesto: 'meditar', sinc: true, emote: ['~', '#a6e3b0', 3.2] });
    for (const l of lugares) g.add(almofada('#e9c46a', l.x, l.z));
    // Tigela tibetana e velas.
    const tigela = malha(cil(0.11, 0.07, 0.08, 18, 1, true), M('#c9a14a', { metalness: 0.7, roughness: 0.3, side: THREE.DoubleSide }), 0.55, 0.06, 0.25);
    g.add(tigela, malha(cil(0.07, 0.07, 0.01, 18), M('#c9a14a', { metalness: 0.7, roughness: 0.3 }), 0.55, 0.025, 0.25), malha(esf(0.16, 14, 8), M('#8a3b3b', { roughness: 1 }), 0.55, 0, 0.25));
    const chamas = [[-0.55, 0.3], [-0.72, 0.1], [-0.45, 0.02]].map(([x, z], i) => {
      g.add(malha(cil(0.035, 0.035, 0.1 + i * 0.04, 10), M('#fbf7ef'), x, 0.05 + i * 0.02, z));
      const c = malha(esf(0.022, 8, 6), L('#ffcf6b'), x, 0.125 + i * 0.04, z);
      c.castShadow = false;
      g.add(c);
      return c;
    });
    animar = t => chamas.forEach((c, i) => { c.scale.set(1, 1.3 + Math.sin(t * 9 + i * 2) * 0.3, 1); });
  } else if (id === 'pintura') {
    st.gesto = 'pintar';
    // Mural comprido: o pintor de um lado e até quatro pessoas pintando junto.
    const alvoImg = paisagem();
    const tela = document.createElement('canvas');
    tela.width = 768; tela.height = 256;
    const cx = tela.getContext('2d');
    cx.fillStyle = '#fbf7ef'; cx.fillRect(0, 0, 768, 256);
    cx.strokeStyle = 'rgba(90,80,70,.25)'; cx.lineWidth = 2;
    cx.beginPath(); cx.arc(600, 70, 34, 0, TAU); cx.stroke();
    cx.beginPath(); for (let i = 0; i <= 768; i += 12) cx.lineTo(i, 150 - Math.sin(i * 0.012 + 0.5) * 34); cx.stroke();
    cx.beginPath(); for (let i = 0; i <= 768; i += 12) cx.lineTo(i, 178 - Math.sin(i * 0.017 + 2.1) * 22); cx.stroke();
    const tex = new THREE.CanvasTexture(tela);
    tex.colorSpace = THREE.SRGBColorSpace;
    const LARG = 3.5, CX0 = 0.2, ZM = -0.42;
    const mad = M('#8a5a3b');
    g.add(malha(caixa(LARG + 0.12, 1.3, 0.05), mad, CX0, 1.2, ZM - 0.03));
    const quadro = new THREE.Mesh(new THREE.PlaneGeometry(LARG, 1.17), M('#ffffff', { map: tex, roughness: 0.9 }));
    quadro.position.set(CX0, 1.2, ZM);
    g.add(quadro);
    for (const x of [-1.2, 0.2, 1.6]) g.add(girar(malha(caixa(0.06, 1.9, 0.06), mad, x, 0.92, ZM - 0.2), 0.16), malha(caixa(0.06, 0.06, 0.4), mad, x, 0.5, ZM - 0.12));
    g.add(malha(caixa(LARG + 0.12, 0.04, 0.14), mad, CX0, 0.55, ZM + 0.05));
    // Latas de tinta e o pincel do pintor.
    ['#e5533d', '#f4d35e', '#4a90d9', '#58b368'].forEach((cor, i) => g.add(malha(cil(0.07, 0.07, 0.13, 12), M('#cfd4da', { metalness: 0.5, roughness: 0.4 }), -1.75 + i * 0.01, 0.065, 0.05 + i * 0.19), malha(cil(0.062, 0.062, 0.01, 12), M(cor, { roughness: 0.3 }), -1.75 + i * 0.01, 0.132, 0.05 + i * 0.19)));
    const pincel = new THREE.Group();
    pincel.add(malha(cil(0.006, 0.008, 0.16, 6), M('#c98a4b'), 0, 0.06, 0), malha(new THREE.ConeGeometry(0.012, 0.04, 6), M('#4a90d9'), 0, 0.16, 0));
    pincel.position.set(0, 0, 0.02);
    pincel.rotation.x = -1.2;
    pers.maoD.add(pincel);
    pers.grupo.position.set(-1.25, 0, 0.12);
    pers.grupo.rotation.y = Math.PI;
    lugares = [-0.5, 0.2, 0.9, 1.6].map(x => ({ x, z: 0.16, rot: Math.PI, base: 'pe', gesto: 'pintar', prop: 'pincel', emote: ['✦', '#8fd3ff', 2.6] }));
    // Cada pessoa pinta a faixa do mural que está na sua frente.
    const faixa = x => ((x - CX0) / LARG + 0.5) * 768;
    let acum = 0;
    const pincelada = xLocal => {
      const u = faixa(xLocal) + (Math.random() - 0.5) * 170, v = 20 + Math.random() * 216;
      cx.save();
      cx.beginPath();
      cx.ellipse(u, v, 16 + Math.random() * 20, 8 + Math.random() * 10, Math.random() * Math.PI, 0, TAU);
      cx.clip();
      cx.drawImage(alvoImg, 0, 0);
      cx.restore();
    };
    animar = (t, dt, ctx) => {
      acum += dt;
      if (acum < 0.45) return;
      acum = 0;
      pincelada(-1.25);
      for (const i of ctx.participantes) if (lugares[i]) { pincelada(lugares[i].x); pincelada(lugares[i].x); }
      tex.needsUpdate = true;
    };
  } else if (id === 'chef') {
    st.gesto = 'cozinhar';
    pers.grupo.position.set(0, 0, -0.3);
    const touca = new THREE.Group();
    touca.add(malha(cil(R * 0.8, R * 0.84, R * 0.5, 20), M('#ffffff'), 0, R * 0.95, 0));
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; touca.add(malha(esf(R * 0.42, 12, 8), M('#ffffff'), Math.cos(a) * R * 0.5, R * 1.42, Math.sin(a) * R * 0.5)); }
    touca.add(malha(esf(R * 0.5, 12, 8), M('#ffffff'), 0, R * 1.55, 0));
    pers.cabeca.add(touca);
    // Carrinho de cachorro-quente com guarda-sol.
    const car = new THREE.Group();
    car.position.set(0, 0, 0.3);
    const vermelho = M('#d8372d', { roughness: 0.5 }), branco = M('#fbf7ef', { roughness: 0.6 }), inox = M('#cfd4da', { metalness: 0.6, roughness: 0.35 });
    car.add(malha(caixa(1.3, 0.5, 0.6), vermelho, 0, 0.62, 0), malha(caixa(1.36, 0.04, 0.66), inox, 0, 0.89, 0));
    for (let i = 0; i < 5; i++) car.add(malha(caixa(0.13, 0.5, 0.012), branco, -0.52 + i * 0.26, 0.62, 0.305));
    car.add(malha(caixa(0.5, 0.03, 0.4), M('#3a3f4b', { roughness: 0.4 }), -0.3, 0.925, 0));
    const salsichas = [-0.42, -0.3, -0.18].map(x => { const s = girar(malha(new THREE.CapsuleGeometry(0.022, 0.22, 4, 8), M('#b5482e', { roughness: 0.4 }), x, 0.965, 0), Math.PI / 2); car.add(s); return s; });
    car.add(malha(cil(0.05, 0.05, 0.16, 10), M('#f4d35e'), 0.25, 0.99, -0.12), malha(cil(0.05, 0.05, 0.16, 10), M('#c8372d'), 0.4, 0.99, -0.12));
    for (let i = 0; i < 3; i++) { const pao = malha(esf(1, 10, 8), M('#e8b96a', { roughness: 0.9 }), 0.22 + i * 0.13, 0.94, 0.14); pao.scale.set(0.05, 0.035, 0.11); car.add(pao); }
    for (const x of [-0.5, 0.5]) { const roda = girar(malha(new THREE.TorusGeometry(0.2, 0.035, 8, 20), M('#1d1b1f')), 0, Math.PI / 2, 0); roda.position.set(x * 1.34, 0.23, 0); car.add(roda, girar(malha(cil(0.05, 0.05, 0.03, 10), inox, x * 1.34, 0.23, 0), 0, 0, Math.PI / 2)); }
    car.add(malha(cil(0.02, 0.02, 0.37, 6), inox, 0.55, 0.19, 0.22), malha(cil(0.02, 0.02, 0.37, 6), inox, -0.55, 0.19, 0.22));
    car.add(malha(cil(0.02, 0.02, 1.5, 8), inox, 0.58, 1.6, -0.2));
    const sombrinha = new THREE.Group();
    sombrinha.position.set(0.58, 2.3, -0.2);
    for (let i = 0; i < 8; i++) sombrinha.add(malha(new THREE.ConeGeometry(0.95, 0.34, 8, 1, true, (i / 8) * TAU, TAU / 8), M(i % 2 ? '#fbf7ef' : '#d8372d', { side: THREE.DoubleSide, roughness: 0.8 })));
    car.add(sombrinha);
    const placa = document.createElement('canvas');
    placa.width = 256; placa.height = 64;
    const pc = placa.getContext('2d');
    pc.fillStyle = '#fff3c4'; pc.fillRect(0, 0, 256, 64);
    pc.fillStyle = '#c8372d'; pc.font = '900 34px Nunito, system-ui, sans-serif'; pc.textAlign = 'center'; pc.textBaseline = 'middle';
    pc.fillText('HOT DOG', 128, 34);
    const texPlaca = new THREE.CanvasTexture(placa);
    texPlaca.colorSpace = THREE.SRGBColorSpace;
    const letreiro = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.175), L('#ffffff', { map: texPlaca }));
    letreiro.position.set(0, 0.62, 0.313);
    car.add(letreiro);
    g.add(car);
    const fumaca = [0, 1, 2].map(i => { const f = new THREE.Mesh(esf(0.05, 8, 6), L('#ffffff', { transparent: true, opacity: 0.3, depthWrite: false })); car.add(f); return f; });
    animar = t => {
      salsichas.forEach((s, i) => { s.rotation.z = t * 1.5 + i; });
      fumaca.forEach((f, i) => { const k = (t * 0.5 + i / 3) % 1; f.position.set(-0.3 + Math.sin(k * 5 + i) * 0.05, 1.0 + k * 0.5, 0); f.scale.setScalar(0.6 + k * 1.4); f.material.opacity = 0.32 * (1 - k); });
    };
    lugares = fila(1.5, 0.6, { gesto: 'comer', prop: 'hotdog', emote: ['♥', '#ff8fab', 2.8] });
  }

  const alvo = new THREE.Mesh(caixa(id === 'pintura' ? 3.8 : 1.7, 2.0, 1.3), L('#ffffff', { transparent: true, opacity: 0, depthWrite: false }));
  alvo.position.set(id === 'pintura' ? 0.2 : 0, 1.0, 0);
  alvo.userData.atracao = true;
  g.add(alvo);

  let escala = 0, saindo = false, fim = false;
  g.scale.setScalar(0.001);
  return {
    id, nome: ATRACOES[id].nome, grupo: g, alvo, saindo: false,
    pos: [px, pz],
    get tempo() { return pers.tempo; },
    get acabou() { return fim; },
    // Onde fica (e o que faz) a pessoa do assento i.
    lugar(i) {
      const l = lugares[i % lugares.length], pos = mundo(l.x, l.z);
      return { pos, rot: ry + l.rot, base: l.base, gesto: l.gesto, prop: l.prop, emote: l.emote, sinc: !!l.sinc, elev: y0 - cenario.altura(pos[0], pos[1]) };
    },
    // ctx: { participantes: assentos de quem está na atração }
    atualizar(t, dt, ctx) {
      escala += ((saindo ? 0 : 1) - escala) * Math.min(1, dt * (saindo ? 9 : 5));
      if (saindo && escala < 0.03) fim = true;
      g.scale.setScalar(Math.max(0.001, escala));
      pers.atualizar(t, dt, st);
      if (animar) animar(t, dt, ctx);
    },
    sair() { saindo = true; },
    descartar() {
      descartarObjeto(g);
      pers.descartar();
      pai.remove(g);
    }
  };
}
