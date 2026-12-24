// Atrações do intervalo longo: um profissional aparece no cenário e fica até a pausa acabar.
// Mágico e palhaço são para assistir; com as professoras de ginástica, yoga e meditação a
// gente faz junto; com o pintor a gente pinta o mural; e os carrinhos de comida (cachorro-quente,
// coffee break, tacos e pipoca) servem um lanche para quem chegar.
import * as THREE from 'three';
import { criarPersonagem } from './personagem.js?v=75';
import { criarItem, criarPet, criarProp, descartarObjeto } from './itens3d.js?v=75';
import { sombrasDeContato, sombraDePessoa } from './acabamento.js?v=75';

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
  chef: { nome: 'Comer um cachorro-quente com o chef', aviso: 'O chef chegou com o carrinho de cachorro-quente!', quem: 'Chef' },
  cafe: { nome: 'Tomar um café no coffee break', aviso: 'O carrinho de coffee break chegou: cafezinho e pão de queijo!', quem: 'Barista' },
  mexicano: { nome: 'Comer tacos no carrinho mexicano', aviso: 'O carrinho de comida mexicana chegou com tacos fresquinhos!', quem: 'Taqueira' },
  pipoca: { nome: 'Comer pipoca do pipoqueiro', aviso: 'O pipoqueiro chegou: pipoca estourando na hora!', quem: 'Pipoqueiro' }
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
  chef: { pele: '#f1c9a5', cabelo: 'curto', corCabelo: '#4a3526', olhos: 'feliz', corOlhos: '#3a2a1c', barba: 'bigode', camisa: '#ffffff', calca: '#2b2e38', top: 'top_longa', baixo: 'bx_calca', acessorio: 'nenhum', corpo: 0.7 },
  cafe: { pele: '#c98a5a', cabelo: 'coque', corCabelo: '#2a1a12', olhos: 'brilho', corOlhos: '#3a2a1c', maquiagem: 'batom', camisa: '#6b4f3a', calca: '#2f3b52', top: 'top_polo', baixo: 'bx_calca', acessorio: 'oculos', corpo: -0.2 },
  mexicano: { pele: '#b9784e', cabelo: 'trancas', corCabelo: '#1f1b1b', olhos: 'cilios', corOlhos: '#3a2a1c', camisa: '#2a9d8f', calca: '#2f3b52', top: 'top_lisa', baixo: 'bx_jeans', acessorio: 'bone', corAcessorio: '#ff8fab', marca: 'pinta' },
  pipoca: { pele: '#f1c9a5', cabelo: 'curto', corCabelo: '#8b5a2b', olhos: 'feliz', corOlhos: '#2f6fb5', barba: 'rala', camisa: '#d8372d', calca: '#2f3b52', top: 'top_listrada', baixo: 'bx_calca', acessorio: 'nenhum', corpo: 0.3 }
};

// Placa pintada (letreiro dos carrinhos): fundo, título e uma linha menor embaixo.
function placa(w, h, fundo, titulo, corTitulo, sub, corSub, borda) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = Math.round(512 * h / w);
  const x = c.getContext('2d');
  x.fillStyle = fundo; x.fillRect(0, 0, c.width, c.height);
  if (borda) { x.strokeStyle = borda; x.lineWidth = 14; x.strokeRect(7, 7, c.width - 14, c.height - 14); }
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = corTitulo; x.font = `900 ${Math.round(c.height * (sub ? 0.42 : 0.6))}px Nunito, system-ui, sans-serif`;
  x.fillText(titulo, c.width / 2, c.height * (sub ? 0.4 : 0.53), c.width - 40);
  if (sub) { x.fillStyle = corSub; x.font = `800 ${Math.round(c.height * 0.17)}px Nunito, system-ui, sans-serif`; x.fillText(sub, c.width / 2, c.height * 0.78, c.width - 40); }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), M('#ffffff', { map: tex, roughness: 0.9 }));
}
// Roda de carrinho: pneu, cubo e raios, com o eixo no X.
function roda(r, corPneu, corCubo, raios) {
  const g = new THREE.Group();
  g.add(girar(malha(new THREE.TorusGeometry(r, r * 0.15, 8, 24), M(corPneu, { roughness: 0.6 })), 0, Math.PI / 2, 0));
  g.add(girar(malha(cil(r * 0.24, r * 0.24, r * 0.2, 12), M(corCubo, { roughness: 0.4 })), 0, 0, Math.PI / 2));
  for (let i = 0; i < raios; i++) g.add(girar(malha(caixa(0.012, r * 1.9, 0.012), M(corCubo, { roughness: 0.4 })), (i / raios) * Math.PI));
  return g;
}
// Caixote de madeira atrás do balcão: quem vende sobe nele para aparecer por cima do carrinho.
function caixote(g, pers, x, z) {
  const h = 0.2, mad = M('#b08455', { roughness: 0.9 }), frisos = M('#8a6440', { roughness: 0.9 });
  g.add(malha(caixa(0.6, h, 0.44), mad, x, h / 2, z));
  for (const y of [0.05, 0.15]) g.add(malha(caixa(0.61, 0.012, 0.45), frisos, x, y, z));
  pers.grupo.position.set(x, h, z);
}
// Fumacinha que sobe: n bolinhas em ciclo, a partir de (x, y, z).
function fumacas(pai, n, x, y, z, alto = 0.5) {
  const fs = Array.from({ length: n }, () => { const f = new THREE.Mesh(esf(0.05, 8, 6), L('#ffffff', { transparent: true, opacity: 0.3, depthWrite: false })); f.castShadow = false; pai.add(f); return f; });
  return t => fs.forEach((f, i) => { const k = (t * 0.5 + i / n) % 1; f.position.set(x + Math.sin(k * 5 + i) * 0.05, y + k * alto, z); f.scale.setScalar(0.5 + k * 1.3); f.material.opacity = 0.3 * (1 - k); });
}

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
    coelho.grupo.userData.semSombra = true;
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
  } else if (id === 'cafe') {
    st.gesto = 'cozinhar';
    caixote(g, pers, 0.1, -0.34);
    // Carrinho de madeira com toldo listrado, máquina de espresso e pão de queijo.
    const car = new THREE.Group();
    car.position.set(0, 0, 0.3);
    const madeira = M('#a06d43', { roughness: 0.85 }), escura = M('#5e3b24', { roughness: 0.8 }), creme = M('#f3e6cc', { roughness: 0.75 }), inox = M('#d6dade', { metalness: 0.65, roughness: 0.28 });
    car.add(malha(caixa(1.3, 0.52, 0.6), madeira, 0, 0.61, 0), malha(caixa(1.38, 0.045, 0.68), escura, 0, 0.892, 0), malha(caixa(1.34, 0.05, 0.64), escura, 0, 0.345, 0));
    for (const x of [-0.6, 0.6]) car.add(malha(caixa(0.06, 0.52, 0.62), escura, x, 0.61, 0));
    const lousa = placa(0.9, 0.38, '#2f3a33', 'COFFEE BREAK', '#fbf7ef', 'café · pão de queijo · bolo', '#f2c27a', '#8a5a3b');
    lousa.position.set(0, 0.62, 0.302);
    car.add(lousa);
    for (const x of [-1, 1]) { const r = roda(0.25, '#3a2a1f', '#c9a14a', 6); r.position.set(x * 0.7, 0.25, 0); car.add(r); }
    car.add(malha(cil(0.02, 0.02, 0.32, 6), escura, 0, 0.17, 0.24), malha(cil(0.02, 0.02, 0.32, 6), escura, 0, 0.17, -0.24));
    // Máquina de espresso: corpo de inox, tampa vermelha, manômetro e dois bicos.
    const maq = new THREE.Group();
    maq.position.set(-0.3, 0.915, -0.04);
    maq.add(malha(caixa(0.42, 0.3, 0.28), inox, 0, 0.15, 0), malha(caixa(0.44, 0.035, 0.3), M('#c8372d', { roughness: 0.35 }), 0, 0.315, 0), malha(caixa(0.38, 0.02, 0.1), escura, 0, 0.01, 0.18));
    maq.add(girar(malha(cil(0.045, 0.045, 0.012, 18), M('#fbf7ef'), 0, 0.235, 0.141), Math.PI / 2), girar(malha(new THREE.TorusGeometry(0.045, 0.007, 6, 18), escura, 0, 0.235, 0.146)));
    maq.add(girar(malha(caixa(0.004, 0.032, 0.002), M('#c8372d'), 0.008, 0.24, 0.149), 0, 0, -0.7));
    for (const x of [-0.1, 0.1]) maq.add(malha(cil(0.032, 0.026, 0.05, 12), escura, x, 0.18, 0.165), girar(malha(cil(0.008, 0.008, 0.12, 6), escura, x, 0.18, 0.24), Math.PI / 2));
    maq.add(girar(malha(cil(0.006, 0.006, 0.16, 6), inox, 0.24, 0.18, 0.1), 0, 0, 0.5));
    const xic = criarProp('cafezinho');
    xic.position.set(0.1, 0.02, 0.165);
    xic.children[3].visible = false;
    maq.add(xic);
    for (const x of [-0.12, 0, 0.12]) { const c = criarProp('cafezinho'); c.position.set(x, 0.39, 0); c.children[1].visible = c.children[3].visible = false; c.rotation.set(Math.PI, x * 9, 0); maq.add(c); }
    car.add(maq);
    // Pirâmide de xícaras e a bandeja de pão de queijo.
    for (const [x, y, z] of [[0.08, 0, 0.05], [0.16, 0, -0.07], [0.0, 0, -0.08], [0.08, 0.058, -0.03]]) { const c = criarProp('cafezinho'); c.position.set(x, 0.915 + y, z); c.children[3].visible = false; c.rotation.y = x * 20; car.add(c); }
    const bandeja = new THREE.Group();
    bandeja.position.set(0.42, 0.915, 0.02);
    bandeja.add(malha(cil(0.16, 0.14, 0.02, 24), M('#fbf7ef', { roughness: 0.4 }), 0, 0.01, 0));
    const queijo = M('#e9b457', { roughness: 0.9 });
    [[0, 0], [0.07, 0.04], [-0.07, 0.04], [0.07, -0.05], [-0.07, -0.05], [0, 0.09], [0, -0.09], [0.035, 0, 1], [-0.035, 0.02, 1]].forEach(([x, z, cima]) => { const b = malha(esf(0.034, 12, 8), queijo, x, cima ? 0.07 : 0.042, z); b.scale.y = 0.82; bandeja.add(b); });
    car.add(bandeja);
    // Toldo listrado de duas águas, com franja em gomos na frente.
    for (const x of [-0.64, 0.64]) car.add(malha(cil(0.018, 0.018, 1.1, 8), escura, x, 1.46, -0.27));
    const toldo = new THREE.Group();
    toldo.position.set(0, 2.02, -0.27);
    toldo.rotation.x = 0.24;
    for (let i = 0; i < 6; i++) {
      const cor = i % 2 ? creme : M('#7a4a2c', { roughness: 0.85 });
      toldo.add(malha(caixa(0.245, 0.025, 1.0), cor, -0.6125 + i * 0.245, 0, 0.15));
      const gomo = new THREE.Mesh(new THREE.CircleGeometry(0.1225, 14, Math.PI, Math.PI), M(i % 2 ? '#f3e6cc' : '#7a4a2c', { side: THREE.DoubleSide, roughness: 0.85 }));
      gomo.position.set(-0.6125 + i * 0.245, -0.012, 0.651);
      toldo.add(gomo);
    }
    car.add(toldo);
    g.add(car);
    const vapor = fumacas(car, 3, 0.0, 1.2, -0.02, 0.45), vaporXic = fumacas(car, 2, -0.2, 1.0, 0.13, 0.3);
    animar = t => { vapor(t); vaporXic(t + 0.3); };
    lugares = fila(1.55, 0.6, { gesto: 'comer', prop: 'cafezinho', emote: ['♨', '#c98a5a', 2.8] });
  } else if (id === 'mexicano') {
    st.gesto = 'cozinhar';
    caixote(g, pers, -0.1, -0.34);
    // Carrinho turquesa com faixas, chapa de tortilhas, tacos prontos e bandeirinhas de papel picado.
    const car = new THREE.Group();
    car.position.set(0, 0, 0.3);
    const turquesa = M('#2a9d8f', { roughness: 0.55 }), rosa = M('#ff5d8f', { roughness: 0.55 }), amarelo = M('#f4d35e', { roughness: 0.55 }), inox = M('#cfd4da', { metalness: 0.6, roughness: 0.35 });
    car.add(malha(caixa(1.3, 0.52, 0.6), turquesa, 0, 0.61, 0), malha(caixa(1.38, 0.045, 0.68), amarelo, 0, 0.892, 0), malha(caixa(1.32, 0.05, 0.62), rosa, 0, 0.375, 0));
    const letra = placa(0.86, 0.3, '#ff5d8f', 'TACOS', '#fff3c4', 'quesadilla · nachos · guacamole', '#ffffff', '#f4d35e');
    letra.position.set(0, 0.64, 0.302);
    car.add(letra);
    for (const x of [-1, 1]) { const r = roda(0.2, '#1d1b1f', '#f4d35e', 5); r.position.set(x * 0.69, 0.22, 0); car.add(r); }
    car.add(malha(cil(0.02, 0.02, 0.37, 6), inox, 0.55, 0.19, 0.22), malha(cil(0.02, 0.02, 0.37, 6), inox, -0.55, 0.19, 0.22));
    // Chapa com tortilhas que viram.
    car.add(malha(caixa(0.48, 0.03, 0.38), M('#3a3f4b', { roughness: 0.4 }), -0.34, 0.93, -0.02));
    const tortilhas = [[-0.46, 0.06], [-0.32, -0.1], [-0.22, 0.08]].map(([x, z]) => { const tt = malha(cil(0.062, 0.062, 0.006, 18), M('#f2d38b', { roughness: 0.9 }), x, 0.949, z); car.add(tt); return tt; });
    // Suporte com três tacos de pé.
    car.add(malha(caixa(0.3, 0.03, 0.1), M('#c98a5a', { roughness: 0.8 }), 0.12, 0.93, 0.05));
    for (const x of [0.03, 0.12, 0.21]) { const tc = criarProp('taco'); tc.position.set(x, 1.005, 0.05); tc.rotation.z = (x - 0.12) * 1.2; tc.scale.setScalar(1.35); car.add(tc); }
    // Bisnagas de molho e tigela de limões.
    [['#d8372d', 0.44], ['#58b368', 0.55]].forEach(([cor, x]) => car.add(malha(cil(0.032, 0.036, 0.14, 12), M(cor, { roughness: 0.4 }), x, 0.985, -0.16), malha(new THREE.ConeGeometry(0.02, 0.06, 10), M('#fbf7ef'), x, 1.085, -0.16)));
    car.add(malha(cil(0.1, 0.06, 0.06, 18, 1, true), M('#e07a3f', { roughness: 0.7, side: THREE.DoubleSide }), 0.48, 0.945, 0.12));
    for (const [x, z] of [[0.45, 0.1], [0.51, 0.13], [0.48, 0.07], [0.5, 0.16]]) car.add(malha(esf(0.03, 10, 8), M('#8fcf4a', { roughness: 0.5 }), x, 0.975, z));
    // Varal de papel picado entre dois postes.
    for (const x of [-0.66, 0.66]) car.add(malha(cil(0.016, 0.016, 1.12, 8), inox, x, 1.47, -0.27), malha(esf(0.03, 10, 8), amarelo, x, 2.04, -0.27));
    const furos = document.createElement('canvas');
    furos.width = 64; furos.height = 80;
    const fx = furos.getContext('2d');
    fx.fillStyle = '#fff'; fx.fillRect(0, 0, 64, 70);
    fx.beginPath(); for (let i = 0; i <= 8; i++) fx.lineTo(i * 8, i % 2 ? 80 : 70); fx.lineTo(64, 0); fx.lineTo(0, 0); fx.fill();
    fx.fillStyle = '#000';
    for (const [x, y, r] of [[32, 30, 9], [14, 16, 4], [50, 16, 4], [14, 48, 4], [50, 48, 4], [32, 56, 3], [32, 8, 3]]) { fx.beginPath(); fx.arc(x, y, r, 0, TAU); fx.fill(); }
    for (const [x, y] of [[22, 30], [42, 30]]) { fx.beginPath(); fx.moveTo(x, y - 6); fx.lineTo(x + 4, y); fx.lineTo(x, y + 6); fx.lineTo(x - 4, y); fx.fill(); }
    const texFuros = new THREE.CanvasTexture(furos);
    const CORES = ['#ff5d8f', '#f4d35e', '#2a9d8f', '#f2762e', '#7b61ff', '#58b368', '#4a90d9', '#e5533d'];
    const bandeiras = CORES.map((cor, i) => {
      const x = -0.56 + i * 0.16, y = 2.0 - 0.13 * (1 - Math.pow(x / 0.66, 2));
      const b = new THREE.Group();
      b.position.set(x, y, -0.27);
      const f = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.175), M(cor, { alphaMap: texFuros, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 }));
      f.position.y = -0.09;
      b.add(f);
      car.add(b);
      return b;
    });
    const fio = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([-0.66, -0.33, 0, 0.33, 0.66].map(x => new THREE.Vector3(x, 2.0 - 0.13 * (1 - Math.pow(x / 0.66, 2)), -0.27))), 16, 0.005, 4), M('#fbf7ef'));
    car.add(fio);
    // Cacto no vaso, do lado do carrinho.
    const cacto = new THREE.Group();
    cacto.position.set(0.95, 0, -0.05);
    const verde = M('#4f9a55', { roughness: 0.8 });
    cacto.add(malha(cil(0.13, 0.1, 0.2, 14), M('#d9774a', { roughness: 0.9 }), 0, 0.1, 0), malha(new THREE.CapsuleGeometry(0.07, 0.32, 6, 12), verde, 0, 0.43, 0));
    for (const lado of [-1, 1]) { const braco = malha(new THREE.CapsuleGeometry(0.04, 0.1, 6, 10), verde, lado * 0.11, 0.48 + lado * 0.06, 0); const junta = girar(malha(new THREE.CapsuleGeometry(0.035, 0.06, 6, 10), verde, lado * 0.075, 0.4 + lado * 0.06, 0), 0, 0, Math.PI / 2); cacto.add(braco, junta); }
    cacto.add(malha(esf(0.035, 10, 8), M('#ff8fab', { roughness: 0.6 }), 0, 0.68, 0));
    g.add(car, cacto);
    const vapor = fumacas(car, 3, -0.34, 1.0, -0.02, 0.4);
    animar = t => {
      vapor(t);
      bandeiras.forEach((b, i) => { b.rotation.x = Math.sin(t * 1.8 + i * 0.9) * 0.22; });
      tortilhas.forEach((tt, i) => { const k = (t * 0.35 + i / 3) % 1, vira = suave(0.9, 1, k); tt.rotation.x = vira * Math.PI; tt.position.y = 0.949 + Math.sin(vira * Math.PI) * 0.08; });
    };
    lugares = fila(1.55, 0.6, { gesto: 'comer', prop: 'taco', emote: ['♥', '#ff5d8f', 2.6] });
  } else if (id === 'pipoca') {
    st.gesto = 'cozinhar';
    caixote(g, pers, 0, -0.36);
    // Chapeuzinho de pipoqueiro: copa branca com faixa vermelha.
    const quepe = new THREE.Group();
    quepe.add(malha(cil(R * 0.86, R * 0.9, R * 0.42, 22), M('#fbf7ef', { roughness: 0.7 }), 0, R * 0.86, 0), malha(cil(R * 0.905, R * 0.915, R * 0.12, 22), M('#d8372d'), 0, R * 0.74, 0));
    quepe.rotation.x = -0.12;
    pers.cabeca.add(quepe);
    // Carrinho vermelho com vitrine de vidro, panela pendurada e telhadinho listrado.
    const car = new THREE.Group();
    car.position.set(0, 0, 0.28);
    const vermelho = M('#d8372d', { roughness: 0.45 }), branco = M('#fbf7ef', { roughness: 0.55 }), amarelo = M('#f4d35e', { roughness: 0.5 }), inox = M('#d6dade', { metalness: 0.65, roughness: 0.3 });
    car.add(malha(caixa(1.0, 0.5, 0.56), vermelho, 0, 0.6, 0), malha(caixa(1.06, 0.04, 0.62), branco, 0, 0.87, 0), malha(caixa(1.02, 0.06, 0.58), amarelo, 0, 0.38, 0));
    const letra = placa(0.8, 0.26, '#d8372d', 'PIPOCA', '#f4d35e', 'doce · salgada · com bacon', '#fbf7ef', '#f4d35e');
    letra.position.set(0, 0.62, 0.282);
    car.add(letra);
    for (const x of [-1, 1]) { const r = roda(0.24, '#1d1b1f', '#f4d35e', 8); r.position.set(x * 0.55, 0.24, 0); car.add(r); }
    car.add(malha(cil(0.018, 0.018, 0.34, 6), inox, 0, 0.17, 0.22));
    car.add(girar(malha(cil(0.016, 0.016, 0.62, 8), inox, 0, 0.78, -0.42), 0, 0, Math.PI / 2), malha(cil(0.014, 0.014, 0.2, 6), inox, -0.3, 0.72, -0.34), malha(cil(0.014, 0.014, 0.2, 6), inox, 0.3, 0.72, -0.34));
    // Vitrine: quatro colunas, vidro e o monte de pipoca no fundo.
    const VX = 0.38, VZ = 0.24, Y0 = 0.89, VH = 0.6;
    for (const x of [-VX, VX]) for (const z of [-VZ, VZ]) car.add(malha(caixa(0.035, VH, 0.035), vermelho, x, Y0 + VH / 2, z));
    car.add(malha(caixa(VX * 2 + 0.06, 0.04, VZ * 2 + 0.06), vermelho, 0, Y0 + VH + 0.02, 0));
    const vidro = new THREE.Mesh(caixa(VX * 2, VH, VZ * 2), M('#dff3ff', { transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.1, depthWrite: false }));
    vidro.position.set(0, Y0 + VH / 2, 0);
    vidro.renderOrder = 2;
    car.add(vidro);
    const milho = new THREE.IcosahedronGeometry(0.019, 0), N = 150;
    const monte = new THREE.InstancedMesh(milho, M('#ffffff', { roughness: 0.9 }), N);
    const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), um = new THREE.Vector3(1, 1, 1), c = new THREE.Color();
    const sorte = rng(42);
    const alturaMonte = (x, z) => 0.13 * Math.max(0, 1 - Math.pow(x / (VX - 0.02), 2)) * Math.max(0, 1 - Math.pow(z / (VZ - 0.02), 2));
    for (let i = 0; i < N; i++) {
      const x = (sorte() * 2 - 1) * (VX - 0.03), z = (sorte() * 2 - 1) * (VZ - 0.03);
      v.set(x, Y0 + 0.015 + sorte() * (alturaMonte(x, z) + 0.01), z);
      mx.compose(v, q.setFromEuler(e.set(sorte() * 6, sorte() * 6, 0)), um);
      monte.setMatrixAt(i, mx);
      monte.setColorAt(i, c.set(sorte() < 0.3 ? '#ffe49a' : '#fff6dc'));
    }
    monte.castShadow = true;
    car.add(monte);
    // Panela pendurada, com tampa que pula a cada estouro.
    const panela = new THREE.Group();
    panela.position.set(0.12, Y0 + 0.4, 0);
    panela.add(malha(cil(0.1, 0.085, 0.11, 18), inox, 0, 0, 0), malha(caixa(0.012, 0.15, 0.012), inox, 0, 0.13, 0), girar(malha(cil(0.01, 0.01, 0.16, 6), M('#1d1b1f'), -0.17, 0.02, 0), 0, 0, Math.PI / 2));
    const tampa = malha(cil(0.105, 0.105, 0.015, 18), inox, 0, 0.065, 0);
    panela.add(tampa);
    car.add(panela);
    // Pipocas no ar: saem da panela e caem no monte.
    const voando = Array.from({ length: 12 }, (_, i) => {
      const p = malha(milho, M(i % 3 ? '#fff6dc' : '#ffe49a', { roughness: 0.9 }));
      p.userData.v = [-0.12 - sorte() * 0.35, 0.45 + sorte() * 0.4, (sorte() - 0.5) * 0.35];
      car.add(p);
      return p;
    });
    // Telhadinho de quatro águas listrado, letreiro e lâmpada no alto.
    const telhado = new THREE.Group();
    telhado.position.set(0, Y0 + VH + 0.04, 0);
    for (let i = 0; i < 8; i++) telhado.add(girar(malha(new THREE.ConeGeometry(0.62, 0.26, 8, 1, true, (i / 8) * TAU, TAU / 8), M(i % 2 ? '#fbf7ef' : '#d8372d', { side: THREE.DoubleSide, roughness: 0.6 }), 0, 0.13, 0)));
    telhado.scale.set(1, 1, 0.68);
    car.add(telhado);
    const lampada = malha(esf(0.04, 12, 8), L('#fff3b0'), 0, Y0 + VH + 0.3, 0);
    car.add(lampada, malha(cil(0.012, 0.012, 0.04, 8), inox, 0, Y0 + VH + 0.26, 0));
    const topo = placa(0.6, 0.16, '#f4d35e', 'PIPOCA', '#d8372d', '', '', '#d8372d');
    topo.position.set(0, Y0 + VH + 0.11, 0.45);
    topo.rotation.x = -0.15;
    car.add(topo);
    g.add(car);
    animar = t => {
      let pulo = 0;
      voando.forEach((p, i) => {
        const k = (t * 1.1 + i / voando.length) % 1, tau = k * 0.75, [vx, vy, vz] = p.userData.v;
        const x = Math.max(-VX + 0.03, 0.12 + vx * tau), z = Math.max(-VZ + 0.03, Math.min(VZ - 0.03, vz * tau));
        const y = Math.max(Y0 + 0.02 + alturaMonte(x, z), Y0 + 0.47 + vy * tau - 1.7 * tau * tau);
        p.position.set(x, y, z);
        p.rotation.set(t * 5 + i, t * 3, 0);
        if (k < 0.08) pulo = Math.max(pulo, 1 - k / 0.08);
      });
      tampa.position.y = 0.065 + pulo * 0.025;
      panela.rotation.z = Math.sin(t * 7) * 0.05;
      lampada.material.color.setHSL(0.14, 1, 0.8 + Math.sin(t * 3) * 0.05);
    };
    lugares = fila(1.5, 0.6, { gesto: 'comer', prop: 'pipoca', emote: ['✦', '#ffd166', 2.2] });
  }

  // Sombra de contato: a das peças fica pronta aqui (o grupo ainda está no tamanho cheio); a do profissional o acompanha.
  const chaoLocal = (x, z) => { const q = mundo(x, z); return cenario.altura(q[0], q[1]) - y0; };
  pers.grupo.userData.semSombra = true;
  sombrasDeContato(g, chaoLocal);
  const pes = sombraDePessoa();
  g.add(pes.malha);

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
      // Em cima do caixote ou da almofada a mancha some: quem encosta no chão é o caixote.
      const p = pers.grupo.position;
      pes.seguir(p.x, p.y, p.z, pers.grupo.rotation.y, st.base, chaoLocal, dt);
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
