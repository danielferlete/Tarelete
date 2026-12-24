// Buenos Aires: praça de baldosas com quiosque, parrilla, mate no banco, café de esquina, par de tango no
// tablado e potrero de treino. Em volta: Obelisco, Casa Rosada, Ponte da Mulher sobre o cais de Puerto Madero, a flor
// de metal que abre de dia e fecha à noite, as casas coloridas do Caminito, o coletivo e os jacarandás.
import * as THREE from 'three';
import { PECAS, KIT } from '../cenarios.js?v=75';
import { BICHOS } from '../itens3d.js?v=75';
import { criarAgua, alturaDaMalha } from '../agua.js?v=75';
import { TAU, MEIA, escultura, janelas, pousar, terreno, pintura, pisoRedondo, letreiro, bandeirolas, morador, vapor, nuvemDe, basico, noCaminho, longeDaPista } from './pecas.js?v=75';

const { M, malha, cil, esf, caixa, suave, mover } = PECAS;
const { rng, ceu, sol, nuvem, bando, bichoCenario } = KIT;
const CELESTE = '#74b8e8', SOL = '#f6b92b', LILAS = '#a06fd0', ROSA = '#e58aa0', AZUL = '#2a5aa8', VERM = '#cf3b36', VERDE = '#2f7d5b', CREME = '#fbf3e2', FERRO = '#2f3440';

KIT.ESTILOS_CANTINHO.buenosaires = { forma: 'tecido', sofa: '#3f6fa8', almofadas: [CREME, SOL, LILAS], poltrona: '#c9543a', pufe: LILAS, base: '#4a3326', tapete: AZUL, tapete2: CREME };
// Capivara com um bem-te-vi de carona.
BICHOS.PETS.capivara = () => {
  const p = BICHOS.quadrupede(Object.assign({}, BICHOS.CAO, { cor: '#9a6b42', cor2: '#b98a5c', cor3: '#6e4a2c', corFocinho: '#7d5434', corPata: '#5f4029', corpo: [0.108, 0.1, 0.17], cabeca: 0.086, pernaH: 0.056, pernaR: 0.027, focinho: [0.72, 0.6, 0.74], nariz: '#3a2a20', orelha: 'pontuda', orelhaTam: 0.5, rabo: 'coelho' }));
  const e = escultura();
  e.esf(0.03, '#f6cf3a', 0, 0, 0, 0.9, 0.9, 1.2).esf(0.022, '#6e5236', 0, 0.018, -0.012, 1, 0.8, 1.7).esf(0.021, CREME, 0, 0.033, 0.024).esf(0.022, '#2b2622', 0, 0.041, 0.022, 1.02, 0.6, 1.02).cone(0.006, 0.02, '#2b2622', 0, 0.032, 0.05, 5, MEIA);
  p.grupo.updateMatrixWorld(true);
  const ave = e.fim(), c = p.tronco.getWorldPosition(new THREE.Vector3());
  ave.position.set(0, 0.285, -0.05).sub(c);
  p.tronco.add(ave);
  return p;
};
// Cuia de mate com a bomba.
BICHOS.PROPS.mate = () => {
  const e = escultura();
  e.torno([[0, 0], [0.024, 0.004], [0.036, 0.026], [0.034, 0.05], [0.026, 0.062]], '#7a4a2a').cil(0.027, 0.027, 0.008, '#d9dde3', 0, 0.062, 0, 14).cil(0.023, 0.023, 0.006, '#6f8f3a', 0, 0.066, 0, 12).vara([0.004, 0.06, 0.004], [0.014, 0.125, -0.034], 0.0035, '#e8ebf0').vara([0.014, 0.125, -0.034], [0.015, 0.128, -0.052], 0.005, SOL);
  const g = new THREE.Group();
  g.add(e.fim({ roughness: 0.5 }));
  g.userData = { onde: 'mao', pos: [0, -0.035, 0.035], firme: 0 };
  return g;
};

// Arabesco de filete porteño: volutas, folhas e uma flor no meio.
function filete(x, W, H, fundo, texto) {
  x.fillStyle = fundo; x.fillRect(0, 0, W, H);
  x.lineCap = 'round';
  const m = H / 2;
  for (const s of [-1, 1]) {
    x.save(); x.translate(W / 2, m); x.scale(s, 1);
    for (const [cor, larg, d] of [['#1b2a4a', 13, 3], [SOL, 9, 0], ['#fff2c0', 3, -2]]) {
      x.strokeStyle = cor; x.lineWidth = larg * H / 128;
      for (const v of [-1, 1]) {
        x.beginPath(); x.moveTo(W * 0.24, d); x.bezierCurveTo(W * 0.3, v * m * 0.9 + d, W * 0.36, v * m * 0.8 + d, W * 0.375, v * m * 0.2 + d); x.stroke();
        x.beginPath(); for (let i = 0; i < 26; i++) { const a = i * 0.32, r = m * 0.62 * (1 - i / 28); x.lineTo(W * 0.43 + Math.cos(a + v) * r * 0.9, v * m * 0.12 + Math.sin(a + v) * r * v + d); } x.stroke();
      }
    }
    for (const [a, b, r] of [[0.245, 0, 0.2], [0.335, 0, 0.12]]) { for (let i = 0; i < 5; i++) { x.fillStyle = i % 2 ? '#ff8fab' : VERM; x.beginPath(); x.arc(W * a + Math.cos(i * 1.257) * H * r * 0.7, Math.sin(i * 1.257) * H * r * 0.7, H * r * 0.55, 0, TAU); x.fill(); } x.fillStyle = SOL; x.beginPath(); x.arc(W * a, 0, H * r * 0.4, 0, TAU); x.fill(); }
    x.restore();
  }
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `900 ${Math.round(H * 0.42)}px Nunito, system-ui, sans-serif`;
  x.fillStyle = '#1b2a4a'; x.fillText(texto, W / 2 + 4, m + 5, W * 0.42); x.fillStyle = '#fff2c0'; x.fillText(texto, W / 2, m, W * 0.42);
}

// Quiosque verde: revistas nas portas, alfajores e empanadas no balcão, geladeirinha que abre. Frente para +Z.
function quiosque() {
  const g = new THREE.Group(), e = escultura(), v = '#2c6e55', v2 = '#3f8f6f';
  e.caixa(1.5, 0.82, 0.72, v, 0, 0.45, 0).caixa(1.6, 0.05, 0.84, '#d9b27a', 0, 0.88, 0.03).caixa(1.56, 0.08, 0.78, '#1f4f3d', 0, 0.05, 0);
  for (const x of [-0.5, 0, 0.5]) e.caixa(0.42, 0.56, 0.03, v2, x, 0.47, 0.36).caixa(0.3, 0.42, 0.035, v, x, 0.47, 0.365);
  e.caixa(1.5, 1.1, 0.05, v, 0, 1.45, -0.33);
  for (const x of [-0.73, 0.73]) e.caixa(0.05, 1.12, 0.72, v, x, 1.45, 0).caixa(0.4, 1.0, 0.04, v2, x * 1.28, 1.46, 0.42, x > 0 ? -0.5 : 0.5);
  // Revistas nas portas
  const cr = [VERM, SOL, CELESTE, ROSA, LILAS, '#f29a4a'];
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) e.em(s * 0.935, 1.46, 0.42, s > 0 ? -0.5 : 0.5, 1, b => b.caixa(0.14, 0.2, 0.02, cr[(i + (s > 0 ? 2 : 0)) % 6], (i % 2 - 0.5) * 0.17, 0.3 - Math.floor(i / 2) * 0.28, 0.028).caixa(0.1, 0.04, 0.02, CREME, (i % 2 - 0.5) * 0.17, 0.36 - Math.floor(i / 2) * 0.28, 0.034));
  // Telhado curvo com a cúpula
  e.caixa(1.86, 0.1, 1.1, v, 0, 2.05, 0.05).caixa(1.6, 0.14, 0.84, v2, 0, 2.15, 0.03).esf(0.42, v, 0, 2.2, 0.03, 1.5, 0.55, 0.8).cil(0.02, 0.04, 0.2, SOL, 0, 2.5, 0.03, 8).esf(0.045, SOL, 0, 2.61, 0.03);
  for (let i = 0; i < 9; i++) e.caixa(0.2, 0.14, 0.02, i % 2 ? CREME : CELESTE, -0.8 + i * 0.2, 1.95, 0.6);
  // Prateleira do fundo: latas de mate e sifões
  e.caixa(1.4, 0.03, 0.2, '#d9b27a', 0, 1.4, -0.22);
  for (let i = 0; i < 6; i++) e.cil(0.055, 0.055, 0.15, cr[i], -0.55 + i * 0.22, 1.49, -0.22, 12).cil(0.057, 0.057, 0.03, CREME, -0.55 + i * 0.22, 1.5, -0.22, 12);
  // Alfajores empilhados e empanadas
  for (let k = 0; k < 3; k++) for (let i = 0; i < 3 - k; i++) { const x = 0.28 + (i + k / 2) * 0.12; e.cil(0.05, 0.05, 0.018, '#5a3420', x, 0.925 + k * 0.05, 0.1, 14).cil(0.045, 0.045, 0.012, CREME, x, 0.94 + k * 0.05, 0.1, 14).cil(0.05, 0.05, 0.018, '#5a3420', x, 0.955 + k * 0.05, 0.1, 14); }
  e.cil(0.17, 0.15, 0.02, CREME, -0.08, 0.915, 0.14, 18);
  for (let i = 0; i < 5; i++) e.esf(0.052, '#dfa252', -0.08 + Math.cos(i * 1.257) * 0.085, 0.945, 0.14 + Math.sin(i * 1.257) * 0.085, 1.2, 0.6, 0.75);
  g.add(e.fim());
  const pl = letreiro(1.1, 0.24, '#1f4f3d', [['KIOSCO', SOL, 0.72, 0.54]], { borda: SOL });
  pl.position.set(0, 1.77, 0.56);
  g.add(pl);
  // Geladeirinha de bebidas
  const f = escultura();
  f.caixa(0.44, 0.82, 0.05, VERM, 0, 0.45, -0.2).caixa(0.04, 0.82, 0.42, VERM, -0.2, 0.45, 0).caixa(0.04, 0.82, 0.42, VERM, 0.2, 0.45, 0).caixa(0.44, 0.06, 0.42, VERM, 0, 0.87, 0).caixa(0.44, 0.08, 0.42, '#8f2a26', 0, 0.06, 0).caixa(0.36, 0.02, 0.34, '#d9dde3', 0, 0.46, 0);
  for (const y of [0.12, 0.48]) for (let i = 0; i < 3; i++) f.cil(0.035, 0.038, 0.17, [CELESTE, SOL, '#6fbf73'][(i + (y > 0.3 ? 1 : 0)) % 3], -0.11 + i * 0.11, y + 0.08, 0.06, 10).cil(0.014, 0.02, 0.06, CREME, -0.11 + i * 0.11, y + 0.19, 0.06, 8);
  const fr = pousar(g, f.fim(), -1.1, 0, -0.06, 0.2), porta = new THREE.Group();
  porta.position.set(-0.21, 0.46, 0.21);
  porta.add(malha(caixa(0.42, 0.78, 0.02), M('#cfeaff', { transparent: true, opacity: 0.35, roughness: 0.1 }), 0.21, 0, 0.012, false), malha(caixa(0.03, 0.26, 0.03), M('#e8ebf0', { roughness: 0.3 }), 0.38, 0, 0.035));
  fr.add(porta);
  let ab = 0;
  return { grupo: g, animar(aberto, dt) { ab = mover(ab, aberto ? 1 : 0, dt); porta.rotation.y = -ab * 1.7; } };
}

// Antiquário de San Telmo: arara de latão com casacos, espelho oval, chapéus e o baú que abre. Frente para +Z.
function antiquario() {
  const g = new THREE.Group(), e = escultura(), lat = '#d9a441';
  for (const x of [-0.92, 0.28]) e.cil(0.024, 0.028, 1.62, lat, x, 0.82, -0.18, 10).caixa(0.06, 0.04, 0.5, lat, x, 0.03, -0.18).esf(0.045, lat, x, 1.66, -0.18);
  e.cil(0.02, 0.02, 1.2, lat, -0.32, 1.55, -0.18, 8, 0, MEIA);
  [['#2f3f5f', 0.8], ['#b8344a', 0.92], ['#6a4a3a', 0.74], ['#3f7f6f', 0.86]].forEach(([c, h], i) => { const x = -0.74 + i * 0.27; e.vara([x - 0.1, 1.43, -0.18], [x, 1.52, -0.18], 0.012, lat).vara([x + 0.1, 1.43, -0.18], [x, 1.52, -0.18], 0.012, lat).caixa(0.22, h, 0.15, c, x, 1.42 - h / 2, -0.18).caixa(0.06, h * 0.9, 0.16, i % 2 ? CREME : '#1d2333', x, 1.42 - h / 2 + 0.02, -0.176); });
  // Espelho oval de pé
  e.por(new THREE.TorusGeometry(0.36, 0.035, 8, 28), '#7a4e31', 0.78, 1.06, -0.2, -0.1, 0, 0, 0.82, 1.45, 1).cil(0.03, 0.03, 0.6, '#7a4e31', 0.78, 0.3, -0.24, 8).caixa(0.56, 0.05, 0.36, '#7a4e31', 0.78, 0.03, -0.2);
  // Chapéus de tango numa mesinha de baú
  e.caixa(0.72, 0.36, 0.42, '#8a5a3b', -0.4, 0.22, 0.24);
  for (const x of [-0.68, -0.4, -0.12]) e.caixa(0.05, 0.38, 0.44, '#5f3b25', x, 0.22, 0.24);
  e.caixa(0.62, 0.02, 0.34, '#c9543a', -0.4, 0.405, 0.24);
  g.add(e.fim());
  const vidro = malha(new THREE.CircleGeometry(0.35, 26), M('#dcecf5', { roughness: 0.08, metalness: 0.75 }), 0.78, 1.06, -0.2, false);
  vidro.scale.set(0.82, 1.45, 1);
  vidro.rotation.x = -0.1;
  g.add(vidro);
  const tampa = new THREE.Group(), t = escultura();
  tampa.position.set(-0.4, 0.41, 0.03);
  t.caixa(0.74, 0.12, 0.44, '#9a6843', 0, 0.06, 0.21);
  for (const x of [-0.28, 0, 0.28]) t.caixa(0.05, 0.14, 0.46, '#5f3b25', x, 0.06, 0.21);
  for (const [x, c] of [[-0.18, '#2b2622'], [0.16, '#8a8f98']]) chapeu(t, x, 0.125, 0.2, c, 0.8);
  tampa.add(t.fim());
  g.add(tampa);
  let ab = 0;
  return { grupo: g, animar(aberto, dt) { ab = mover(ab, aberto ? 1 : 0, dt); tampa.rotation.x = -ab * 0.9; } };
}
const chapeu = (e, x, y, z, cor, s = 1) => e.em(x, y, z, 0, s, b => b.torno([[0.17, 0.012], [0.165, 0], [0.1, 0.004], [0.1, 0.075], [0.085, 0.1], [0.05, 0.088], [0, 0.082]], cor, 0, 0, 0, 20).anel(0.102, 0.011, '#cfa76a', 0, 0.02, 0));

// Coletivo de motor à frente. Comprido no eixo z, frente para +Z, janelas abertas; piso em y = 0,42.
function coletivo() {
  const g = new THREE.Group(), e = escultura(), L = 4.6, W = 1.72, az = '#23509a', cl = '#f6efe0';
  e.caixa(W, 0.14, L, FERRO, 0, 0.35, 0);
  for (const s of [-1, 1]) {
    e.caixa(0.07, 0.62, L, az, s * (W / 2 - 0.035), 0.72, 0).caixa(0.09, 0.07, L + 0.04, VERM, s * (W / 2 - 0.035), 1.06, 0).caixa(0.07, 0.42, L, cl, s * (W / 2 - 0.035), 2.13, 0);
    for (let i = 0; i <= 5; i++) e.caixa(0.07, 0.88, 0.09, cl, s * (W / 2 - 0.035), 1.5, -L / 2 + 0.05 + i * (L - 0.1) / 5);
    for (const z of [-1.35, 1.4]) e.cil(0.36, 0.36, 0.22, '#23262e', s * (W / 2 - 0.08), 0.36, z, 20, 0, MEIA).cil(0.19, 0.19, 0.24, '#d9dde3', s * (W / 2 - 0.08), 0.36, z, 14, 0, MEIA).cil(0.07, 0.07, 0.27, VERM, s * (W / 2 - 0.08), 0.36, z, 10, 0, MEIA);
  }
  e.caixa(W, 0.62, 0.07, az, 0, 0.72, -L / 2).caixa(W, 1.3, 0.07, cl, 0, 1.68, -L / 2).caixa(W, 0.42, 0.07, cl, 0, 2.13, L / 2).caixa(W, 0.66, 0.07, az, 0, 0.74, L / 2).caixa(0.05, 0.86, 0.06, cl, 0, 1.5, L / 2);
  e.caixa(W + 0.06, 0.1, L + 0.1, cl, 0, 2.38, 0).caixa(W * 0.75, 0.08, L * 0.9, az, 0, 2.45, 0);
  // Grade, faróis, para-choque e viseira
  e.caixa(0.7, 0.4, 0.05, '#d9dde3', 0, 0.74, L / 2 + 0.05).caixa(W + 0.1, 0.12, 0.1, '#d9dde3', 0, 0.42, L / 2 + 0.08).caixa(W * 0.96, 0.04, 0.24, az, 0, 1.97, L / 2 + 0.12);
  for (let i = 0; i < 5; i++) e.caixa(0.64, 0.025, 0.06, FERRO, 0, 0.6 + i * 0.07, L / 2 + 0.055);
  // Bancos, volante e alavanca com bola
  for (const z of [-1.7, -0.9, -0.1]) for (const s of [-1, 1]) e.caixa(0.5, 0.08, 0.42, VERM, s * 0.5, 0.82, z).caixa(0.5, 0.44, 0.07, VERM, s * 0.5, 1.05, z - 0.2).caixa(0.4, 0.36, 0.3, FERRO, s * 0.5, 0.6, z);
  e.caixa(0.5, 0.09, 0.44, VERM, 0.42, 0.82, 1.12).caixa(0.5, 0.5, 0.07, VERM, 0.42, 1.1, 0.9).caixa(0.36, 0.34, 0.3, FERRO, 0.42, 0.6, 1.12).vara([0.42, 0.5, 2.1], [0.42, 1.12, 1.72], 0.022, FERRO).por(new THREE.TorusGeometry(0.17, 0.017, 6, 22), FERRO, 0.42, 1.13, 1.7, -0.55 + 0, 0, 0).vara([0.02, 0.45, 1.6], [0.05, 0.95, 1.5], 0.012, '#d9dde3').esf(0.04, VERM, 0.05, 0.97, 1.5);
  g.add(e.fim({ roughness: 0.55 }));
  const farol = M('#fff6dc', { emissive: '#ffd98a', emissiveIntensity: 0.25 });
  for (const s of [-1, 1]) g.add(malha(cil(0.11, 0.11, 0.06, 16).rotateX(MEIA), farol, s * 0.6, 0.76, L / 2 + 0.06, false));
  const tex = pintura(1024, 128, (x, W1, H1) => filete(x, W1, H1, '#1f4688', 'Mi Buenos Aires'));
  for (const s of [-1, 1]) { const p = malha(new THREE.PlaneGeometry(L - 0.2, 0.5), M('#ffffff', { map: tex, roughness: 0.6 }), s * (W / 2 + 0.006), 0.76, 0, false); p.rotation.y = s * MEIA; g.add(p); }
  const pl = letreiro(1.1, 0.24, '#1d2333', [['25 · LA BOCA', '#ffe08a', 0.66, 0.54]], { brilho: 0.4 });
  pl.position.set(0, 2.15, L / 2 + 0.045);
  g.add(pl);
  return { grupo: g, farol };
}

// Uma casa do Caminito: chapa ondulada, venezianas, sacada e beiral. Frente para +Z.
function casinha(b, w, h, cor, cor2, det, r, jan) {
  const d = 3.4, n = Math.round(w / 0.24), meio = h * 0.52;
  b.caixa(w, meio, d, cor, 0, meio / 2, -d / 2).caixa(w, h - meio, d, cor2, 0, (h + meio) / 2, -d / 2);
  for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * w / n; b.caixa(0.1, meio, 0.05, cor, x, meio / 2, 0.02).caixa(0.1, h - meio, 0.05, cor2, x, (h + meio) / 2, 0.02); }
  b.caixa(w + 0.1, 0.14, d + 0.1, det, 0, meio, -d / 2 + 0.04).caixa(w + 0.2, 0.2, d + 0.2, det, 0, h, -d / 2 + 0.05).caixa(w * 0.5, 0.4, 0.14, cor2, 0, h + 0.25, 0.02).caixa(w * 0.56, 0.1, 0.2, det, 0, h + 0.47, 0.02);
  const q = Math.max(2, Math.round(w / 1.35));
  for (let i = 0; i < q; i++) {
    const x = (i - (q - 1) / 2) * w / q, porta = i === 0;
    b.caixa(0.62, porta ? 1.75 : 1.0, 0.1, det, x, porta ? 0.88 : 1.3, 0.04).caixa(0.48, porta ? 1.6 : 0.86, 0.12, porta ? '#5c3f27' : '#3f4a5c', x, porta ? 0.82 : 1.3, 0.05);
    b.caixa(0.6, 1.15, 0.1, det, x, meio + 0.82, 0.04).caixa(0.46, 1.0, 0.12, '#3f4a5c', x, meio + 0.82, 0.05);
    for (const s of [-1, 1]) { b.caixa(0.24, 1.0, 0.05, det, x + s * 0.4, meio + 0.82, 0.1); if (!porta) b.caixa(0.24, 0.86, 0.05, det, x + s * 0.4, 1.3, 0.1); }
    if (r() < 0.6) jan.push([x, meio + 0.82, 0.44, 0.96]);
    if (!porta && r() < 0.6) jan.push([x, 1.3, 0.46, 0.82]);
  }
  // Sacada
  b.caixa(w * 0.94, 0.08, 0.62, det, 0, meio + 0.1, 0.34).caixa(w * 0.94, 0.05, 0.05, det, 0, meio + 0.72, 0.62);
  for (let i = 0; i <= w * 3; i++) b.caixa(0.03, 0.58, 0.03, det, -w * 0.46 + i * w * 0.92 / Math.floor(w * 3), meio + 0.42, 0.62);
  for (let i = 0; i < 4; i++) b.bolota(0.13, i % 2 ? '#e8486a' : '#5fae5a', -w * 0.34 + i * w * 0.22, meio + 0.2, 0.72);
}

function obelisco() {
  const e = escultura({ longe: true }), c = '#f7f3ea', q = MEIA / 2;
  e.caixa(7, 0.3, 7, '#cfc9bb', 0, 0.15, 0).caixa(5, 0.3, 5, '#e2dccd', 0, 0.45, 0);
  e.por(new THREE.CylinderGeometry(1.15, 1.75, 17, 4), ['#e6e0d2', c], 0, 9, 0, 0, q).por(new THREE.CylinderGeometry(0.06, 1.15, 1.5, 4), c, 0, 18.25, 0, 0, q);
  for (let l = 0; l < 4; l++) e.em(0, 0, 0, l * MEIA, 1, b => b.caixa(0.34, 0.5, 0.1, '#4a5266', 0, 16.6, 0.86).caixa(0.8, 1.4, 0.12, '#6d6a62', 0, 1.3, 1.22));
  // Canteiro com cerca viva
  for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; e.bolota(0.55, i % 2 ? '#5fae5a' : '#4c9850', Math.cos(a) * 5.4, 0.3, Math.sin(a) * 5.4); }
  return e.fim({ flatShading: true });
}

function casaRosada(jan) {
  const e = escultura({ longe: true }), p = '#eb9aa2', p2 = '#f4b6b8', cr = '#fbeee6', jn = '#6a4a58';
  e.caixa(34, 0.5, 12, '#d9cfc4', 0, 0.25, 0);
  for (const s of [-1, 1]) { e.caixa(11.5, 7.4, 9, [p, p2], s * 9.6, 4.2, 0).caixa(12, 0.4, 9.6, cr, s * 9.6, 8.0, 0).caixa(11.8, 0.18, 9.3, cr, s * 9.6, 4.2, 0).caixa(3.2, 1.3, 3.2, p, s * 13.4, 8.8, 2.6).cone(2.3, 1.6, '#7d8a94', s * 13.4, 10.2, 2.6, 4, 0, MEIA / 2); }
  e.caixa(7.8, 9.2, 8.4, [p, p2], 0, 5.1, -0.4).caixa(8.4, 0.5, 9, cr, 0, 9.8, -0.4).caixa(3.4, 6.4, 0.2, jn, 0, 3.7, 3.82).por(new THREE.CylinderGeometry(1.7, 1.7, 0.2, 18), jn, 0, 6.9, 3.82, MEIA).por(new THREE.TorusGeometry(1.8, 0.24, 6, 18, Math.PI), cr, 0, 6.9, 3.9);
  for (const s of [-1, 1]) e.caixa(0.4, 6.8, 0.4, cr, s * 1.95, 3.7, 3.9);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) for (const [y, h] of [[2.2, 2.2], [6.0, 2.2]]) { const x = s * (5.2 + i * 2.15); e.caixa(1.1, h, 0.2, jn, x, y, 4.52).caixa(1.5, 0.2, 0.4, cr, x, y + h / 2 + 0.2, 4.6).caixa(1.5, 0.14, 0.5, cr, x, y - h / 2 - 0.1, 4.6); jan.push([x, y, 1.0, h * 0.94, 4.64]); }
  e.cil(0.06, 0.08, 4, '#d9dde3', 0, 12, -0.4, 6).caixa(1.9, 0.36, 0.06, CELESTE, 0.98, 13.6, -0.4).caixa(1.9, 0.36, 0.06, '#ffffff', 0.98, 13.24, -0.4).caixa(1.9, 0.36, 0.06, CELESTE, 0.98, 12.88, -0.4).esf(0.13, SOL, 0.98, 13.24, -0.36);
  return e.fim();
}

// Ponte branca de um mastro só, inclinado, com os cabos em leque.
function ponte() {
  const e = escultura({ longe: true }), b = '#f7f7f4';
  e.caixa(21, 0.26, 1.7, b, 0, 1.0, 0).caixa(21, 0.05, 1.3, '#c99a62', 0, 1.15, 0).cil(1.0, 1.2, 1.6, '#d9d6cc', -2.2, 0.1, 0, 16);
  for (const s of [-1, 1]) e.caixa(21, 0.05, 0.05, '#d9dde3', 0, 1.62, s * 0.8);
  for (let i = 0; i < 22; i++) for (const s of [-1, 1]) e.caixa(0.05, 0.5, 0.05, '#d9dde3', -10.3 + i * 0.98, 1.38, s * 0.8);
  e.vara([-3.2, 1.1, 0], [6.6, 10.4, 0], 0.62, b, 0.1, 8);
  for (let i = 0; i < 13; i++) { const k = 0.3 + i * 0.056; e.vara([-3.2 + 9.8 * k, 1.1 + 9.3 * k, 0], [-0.6 + i * 0.82, 1.15, 0], 0.022, '#cfd3da', 0.022, 4); }
  return e.fim({ roughness: 0.5 });
}

// Prédios de tijolo do cais e torres de vidro atrás.
function cais(jan, r) {
  const e = escultura({ longe: true });
  for (let k = 0; k < 3; k++) e.em(8 + k * 11.5, -0.3, -25.5 + k * 3.4, -0.3, 1, b => {
    b.caixa(10, 5.6, 5, ['#9a4a36', '#b85f45'], 0, 2.8, 0).caixa(10.4, 0.3, 5.4, CREME, 0, 5.7, 0).caixa(10.2, 0.16, 5.2, CREME, 0, 2.9, 0);
    for (let i = 0; i < 6; i++) for (const y of [1.5, 4.3]) { const x = -4.1 + i * 1.64; b.caixa(0.9, 1.5, 0.12, '#4a4f5f', x, y, 2.5).por(new THREE.CylinderGeometry(0.45, 0.45, 0.12, 12), '#4a4f5f', x, y + 0.75, 2.5, MEIA).caixa(1.1, 0.12, 0.2, CREME, x, y - 0.8, 2.55); if (r() < 0.7) jan.push([8 + k * 11.5, -25.5 + k * 3.4, -0.3, x, y, 0.82, 1.4, 2.59, -0.3]); }
  });
  for (const [x, z, w, h, c] of [[24, -62, 6, 21, '#7fb2d0'], [33, -58, 5, 27, '#9cc6d9'], [42, -52, 6, 19, '#6f9fc4'], [49, -42, 5, 24, '#8fbfd4']]) {
    const g = -Math.atan2(x, -z) ;
    e.em(x, -0.5, z, g, 1, b => { b.caixa(w, h, w, [c, '#d3e8f2'], 0, h / 2, 0).caixa(w * 0.6, 1.4, w * 0.6, '#e8eef2', 0, h + 0.6, 0); for (let y = 1.5; y < h - 0.5; y += 1.5) b.caixa(w + 0.12, 0.14, w + 0.12, '#eef4f7', 0, y, 0); });
    for (let y = 2.2; y < h - 1; y += 1.5) for (let i = 0; i < 4; i++) if (r() < 0.5) jan.push([x, z, g, (i - 1.5) * w / 4.4, y, w / 5.4, 0.9, w / 2 + 0.05, -0.5]);
  }
  return e.fim();
}

// ── Estação de treino: potrero de La Boca, com gol, saco de boxe e colchonete
function potrero(g, o) {
  const { w, d } = o, e = escultura();
  e.caixa(w + 0.1, 0.1, d + 0.1, '#7a5a3c', 0, -0.045, 0);
  // Gol
  const gx = w / 2 - 0.16, gz = 1.05;
  for (const s of [-1, 1]) e.cil(0.035, 0.035, 1.35, '#ffffff', gx, 0.68, s * gz, 10).vara([gx, 1.33, s * gz], [gx + 0.5, 0.02, s * gz], 0.016, '#d9dde3');
  e.cil(0.035, 0.035, gz * 2 + 0.07, '#ffffff', gx, 1.35, 0, 10, MEIA);
  for (let i = 0; i <= 12; i++) { const z = -gz + i * gz / 6; e.vara([gx, 1.33, z], [gx + 0.5, 0.02, z], 0.004, '#f3f6f8', 0.004, 3); }
  for (let i = 1; i < 7; i++) { const k = i / 7; e.vara([gx + 0.5 * k, 1.33 - 1.31 * k, -gz], [gx + 0.5 * k, 1.33 - 1.31 * k, gz], 0.004, '#f3f6f8', 0.004, 3); }
  // Forca do saco de boxe, pneus pintados e colchonete
  const XB = -0.62, ZB = -1.2;
  e.cil(0.045, 0.055, 2.0, FERRO, XB - 0.06, 1.0, ZB - 0.56, 10).vara([XB - 0.06, 1.95, ZB - 0.56], [XB, 1.95, ZB + 0.06], 0.035, FERRO).vara([XB - 0.05, 1.5, ZB - 0.54], [XB - 0.02, 1.93, ZB - 0.22], 0.022, FERRO).cil(0.22, 0.24, 0.06, FERRO, XB - 0.06, 0.03, ZB - 0.56, 16);
  for (const [x, z, c] of [[-1.3, -1.62, SOL], [-1.3, 1.62, CELESTE], [0.55, 1.68, VERM]]) e.anel(0.15, 0.07, c, x, 0.07, z);
  e.caixa(1.45, 0.05, 0.62, '#2f6fb0', -0.35, 0.035, 1.12).caixa(0.3, 0.052, 0.62, SOL, 0.3, 0.036, 1.12);
  g.add(e.fim());
  const gramado = pintura(512, 512, (x, W) => {
    for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#6fb552' : '#82c45e'; x.fillRect(i * W / 8, 0, W / 8, W); }
    x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 9; x.strokeRect(18, 18, W - 36, W - 36);
    x.beginPath(); x.arc(W * 0.45, W / 2, 74, 0, TAU); x.stroke(); x.strokeRect(W - 140, W * 0.24, 122, W * 0.52);
  });
  const piso = malha(new THREE.PlaneGeometry(w, d), M('#ffffff', { map: gramado, roughness: 1 }), 0, 0.008, 0, false);
  piso.rotation.x = -MEIA;
  g.add(piso);
  const saco = new THREE.Group(), s = escultura();
  s.cil(0.17, 0.17, 0.72, ['#8f2a26', VERM], 0, -1.02, 0, 16).cil(0.173, 0.173, 0.05, CREME, 0, -0.86, 0, 16).cil(0.173, 0.173, 0.05, CREME, 0, -1.2, 0, 16).cil(0.008, 0.008, 0.5, '#8f98a3', 0, -0.42, 0, 5).cone(0.16, 0.14, '#8f98a3', 0, -0.61, 0, 12);
  saco.position.set(XB, 1.93, ZB);
  saco.add(s.fim());
  g.add(saco);
  const bola = malha(esf(0.075, 16, 12), M('#ffffff', { map: pintura(256, 128, (x, W, H) => { x.fillStyle = '#fbfbf7'; x.fillRect(0, 0, W, H); x.fillStyle = '#23262e'; for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const a = (i + (j % 2) / 2) * W / 6, b = (j + 0.5) * H / 4; x.beginPath(); for (let k = 0; k < 5; k++) x.lineTo(a + Math.cos(k * 1.257 - MEIA) * 9 / Math.max(0.4, Math.sin((j + 0.5) / 4 * Math.PI)), b + Math.sin(k * 1.257 - MEIA) * 9); x.fill(); } }), roughness: 0.5 }), 0, 0.09, 0);
  g.add(bola);
  const XF = 0.42, ZF = 0;
  const pista = o.pista;
  return {
    nome: 'Potrero e saco de boxe', caixa: [w, 1.3, d, 0, 0.65, 0], marca: [0, 1.8, 0],
    etapas: [
      { pos: [XB + 0.5, ZB], rot: -MEIA, gesto: 'kata' },
      { pos: [XF, ZF], rot: -MEIA, gesto: 'futebol' },
      { pos: [-0.2, 1.12], rot: -MEIA, base: 'chao', gesto: 'abdominal', elev: 0.055, chegada: [-0.2, 0.62] },
      { pos: pista[0], circuito: pista, mundo: true }
    ],
    animar(t, dt, uso) {
      saco.rotation.z = mover(saco.rotation.z, (uso[0] ? uso[0].sinal : 0) * 0.36 + Math.sin(t * 3) * 0.015, dt, 12);
      if (uso[1]) { bola.position.set(XF - 0.3, 0.17 + Math.abs(Math.sin((t * 5.2 - MEIA) / 2)) * 0.42, ZF - 0.085); bola.rotation.z = t * 4; }
      else bola.position.set(XF - 0.3, 0.085, ZF);
    }
  };
}

function criar() {
  const g = new THREE.Group(), r = rng(2810), CAIS = { x: 11.5, z: -14, rx: 10.5, rz: 5.8 }, FLOR = [-16.5, -6.5], OB = [-15, -30];
  g.add(ceu('#3a90dc', '#b9dff6', '#a9cf86', 190));
  const noCais = (x, z) => (((x - CAIS.x) / CAIS.rx) ** 4 + ((z - CAIS.z) / CAIS.rz) ** 4) ** 0.25;
  const altura = (x, z) => {
    const d = Math.hypot(x, z);
    let h = suave(7, 18, d) * (Math.sin(x * 0.11 + 0.4) * Math.cos(z * 0.12) * 0.5 + Math.sin(x * 0.27 + 2) * 0.14) + suave(48, 95, d) * 4;
    h *= suave(6, 11, Math.hypot(x - FLOR[0], z - FLOR[1]));
    h *= 1 - suave(7.5, 9.5, x) * suave(24, 18, Math.abs(z - 3)) * suave(34, 28, x);      // a rua e o Caminito são planos
    const l = noCais(x, z);
    return l < 1.3 ? THREE.MathUtils.lerp(-0.7, h, suave(1.0, 1.3, l)) : h;
  };
  // Jacarandás: os lugares vêm antes do chão, que fica lilás embaixo deles.
  const arvores = [];
  for (let i = 0; i < 400 && arvores.length < 26; i++) {
    const a = r() * TAU, d = arvores.length < 9 ? 8.4 + r() * 3.4 : 13 + r() * 20, x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (noCais(x, z) < 1.4 || noCaminho(x, z, 2.6) || Math.hypot(x - 2.4, z + 7.4) < 3.6 || (x > 6 && Math.abs(z - 2) < 14) || Math.hypot(x - FLOR[0], z - FLOR[1]) < 7.5 || Math.hypot(x - OB[0], z - OB[1]) < 9 || Math.abs(x + z * 0.52) < 3.2 && z < -8 || Math.hypot(x + 6.4, z + 8.6) < 2.2 || Math.hypot(x + 5.5, z - 5.5) < 1.6 || (z < -22 && x > 0)) continue;
    if (d < 15 && Math.cos(a - Math.atan2(FLOR[1], FLOR[0])) > 0.94) continue;                    // nada na frente da flor
    if (longeDaPista(estacao.pista, x, z) < 1.3 || Math.hypot(x - 7.3, z - 5.9) < 4.6) continue;
    if (arvores.some(b => Math.hypot(b.x - x, b.z - z) < (d < 12 ? 3.6 : 3.0))) continue;
    arvores.push({ x, z, s: d < 12 ? 0.95 + r() * 0.25 : 1.1 + r() * 0.5 });
  }
  const c1 = new THREE.Color('#86ba5e'), c2 = new THREE.Color('#6fa64f'), c3 = new THREE.Color('#b48ad6'), c4 = new THREE.Color('#d8cdb8'), c5 = new THREE.Color('#d9a98a');
  const chao = terreno(altura, (x, z, y, c) => {
    c.copy(c1).lerp(c2, 0.5 + 0.5 * Math.sin(x * 0.35 + Math.cos(z * 0.28) * 2));
    const m = Math.min(...arvores.map(b => Math.hypot(b.x - x, b.z - z) / b.s));
    c.lerp(c3, (1 - suave(0.7, 2.6, m)) * 0.75);
    c.lerp(c4, 1 - suave(1.5, 1.75, noCais(x, z)));
    if (x > 13 && x < 27 && Math.abs(z - 3) < 18) c.copy(c5);
  });
  g.add(chao.malha);

  // Praça: anéis de baldosas com o sol no meio
  const pat = pintura(1024, 1024, (x, W) => {
    x.translate(W / 2, W / 2);
    const disco = (R, c) => { x.fillStyle = c; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.fill(); };
    disco(508, '#8f8a80'); disco(494, '#f3ead6');
    for (let k = 0; k < 3; k++) { const R1 = 478 - k * 34, n = 54 - k * 4; for (let i = 0; i < n; i++) { x.fillStyle = (i + k) % 2 ? '#e8c77a' : '#dcae5c'; x.beginPath(); x.arc(0, 0, R1, i / n * TAU + 0.008, (i + 1) / n * TAU - 0.008); x.arc(0, 0, R1 - 30, (i + 1) / n * TAU - 0.008, i / n * TAU + 0.008, true); x.fill(); } }
    disco(368, '#f3ead6'); disco(358, '#5ea3d8'); disco(300, '#fbf7ec');
    for (let i = 0; i < 40; i++) { x.save(); x.rotate(i / 40 * TAU); x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(-2, 300, 4, 58); x.restore(); }
    for (let i = 0; i < 32; i++) { x.save(); x.rotate(i / 32 * TAU); x.fillStyle = i % 2 ? '#e09a2c' : SOL; x.beginPath(); if (i % 2) { x.moveTo(-9, 150); x.quadraticCurveTo(-22, 210, 0, 252); x.quadraticCurveTo(10, 210, 9, 150); } else { x.moveTo(-14, 150); x.lineTo(0, 276); x.lineTo(14, 150); } x.fill(); x.restore(); }
    disco(160, '#e09a2c'); disco(150, SOL);
  });
  g.add(pisoRedondo(3.05, pat));

  // Cais: água, borda de pedra, ponte, prédios e barcos
  const agua = criarAgua({
    chao: { geo: chao.geo, area: [CAIS.x - CAIS.rx * 1.3, CAIS.z - CAIS.rz * 1.3, CAIS.x + CAIS.rx * 1.3, CAIS.z + CAIS.rz * 1.3] }, raso: '#9fd3d8', meio: '#4f9fc0', fundo: '#2f6f9c', espuma: 0.012,
    borda: `(1.16 - pow(pow(abs((p.x - ${CAIS.x.toFixed(1)}) / ${CAIS.rx.toFixed(1)}), 4.0) + pow(abs((p.y - (${CAIS.z.toFixed(1)})) / ${CAIS.rz.toFixed(1)}), 4.0), 0.25)) * 0.9 + 0.1`
  });
  const lago = malha(new THREE.PlaneGeometry(CAIS.rx * 2.24, CAIS.rz * 2.24), agua.material, CAIS.x, -0.14, CAIS.z, false);
  lago.rotation.x = -MEIA;
  g.add(lago);
  const mu = escultura();
  for (let i = 0; i < 64; i++) {
    const f = a => { const c = Math.cos(a), s = Math.sin(a), k = 1.13 / (c ** 4 + s ** 4) ** 0.25; return [CAIS.x + c * k * CAIS.rx, CAIS.z + s * k * CAIS.rz]; };
    const [x1, z1] = f(i / 64 * TAU), [x2, z2] = f((i + 1) / 64 * TAU);
    mu.caixa(Math.hypot(x2 - x1, z2 - z1) + 0.12, 0.8, 0.5, ['#8a8378', i % 2 ? '#d2c9b8' : '#c6bca9'], (x1 + x2) / 2, -0.34, (z1 + z2) / 2, -Math.atan2(z2 - z1, x2 - x1));
  }
  const muro = mu.fim(); muro.userData.passa = muro.userData.semSombra = true;
  g.add(muro);
  const est = m => { m.userData.semSombra = true; m.receiveShadow = false; g.add(m); return m; };
  const pn = est(ponte()); pousar(g, pn, 11, 0, -16.4, 0.06);
  const lote = [], jan = janelas(), cor = '#4a4f5f';
  est(cais(lote, r));
  for (const [x, z, gi, lx, y, w, h, f, y0] of lote) jan.em(x, y0, z, gi, 1, b => b.caixa(w, h, 0.04, cor, lx, y, f));
  const lr = [];
  pousar(g, est(casaRosada(lr)), 1, altura(1, -60) - 0.4, -60);
  jan.em(1, altura(1, -60) - 0.4, -60, 0, 1, b => lr.forEach(([x, y, w, h, z]) => b.caixa(w, h, 0.05, '#6a4a58', x, y, z)));
  pousar(g, est(obelisco()), OB[0], altura(...OB) - 0.15, OB[1], 0.46, 1.1);

  // Caminito
  const cm = escultura({ longe: true }), pal = [['#e2483d', '#f2c230', '#2f6fb0'], ['#2f8fc9', '#f07f2a', CREME], ['#f2c230', '#3fa66b', '#c8342f'], ['#8a4fae', '#5bc0c9', SOL], ['#3fa66b', '#ef7fa5', CREME], ['#f07f2a', '#2f6fb0', SOL], ['#5bc0c9', '#e2483d', CREME], ['#ef7fa5', '#8a4fae', SOL], ['#f2c230', '#2f8fc9', '#c8342f']];
  let zc = -9.6;
  pal.forEach((p, i) => {
    const w = 2.7 + r() * 1.0, h = 4.2 + r() * 1.5, x = 18.4 + Math.sin(i * 1.7) * 0.5, z = zc + w / 2, js = [];
    zc += w + 0.06;
    cm.em(x, 0, z, -MEIA, 1, b => casinha(b, w, h, p[0], p[1], p[2], r, js));
    jan.em(x, 0, z, -MEIA, 1, b => js.forEach(([a, y, q, k]) => b.caixa(q, k, 0.04, '#3f4a5c', a, y, 0.115)));
  });
  // Varais de roupa entre as sacadas
  for (const [z, y] of [[-5.5, 3.6], [4.4, 3.8], [11, 3.5]]) { cm.vara([17.4, y, z - 1.3], [17.4, y, z + 1.3], 0.012, '#5b4a3c', 0.012, 4); for (let i = 0; i < 5; i++) cm.caixa(0.03, 0.42 + (i % 2) * 0.12, 0.34, [CELESTE, '#ffffff', VERM, SOL, '#6fbf73'][i], 17.4, y - 0.24, z - 1 + i * 0.5); }
  est(cm.fim());
  const acende = jan.acender(g, '#ffb14d', 1.1);

  // Rua de paralelepípedos e o coletivo
  const RUA = 11.4;
  const rua = malha(new THREE.PlaneGeometry(3.4, 26), M('#ffffff', { roughness: 0.95, map: pintura(256, 256, (x, W) => { x.fillStyle = '#6f7482'; x.fillRect(0, 0, W, W); for (let j = 0; j < 8; j++) for (let i = 0; i < 6; i++) { x.fillStyle = ['#8a90a0', '#9aa0ae', '#7f8595'][(i * 2 + j * 3 + (i * j) % 2) % 3]; x.fillRect(i * W / 6 + (j % 2) * W / 12 + 2 - (j % 2 && i === 5 ? W : 0), j * W / 8 + 2, W / 6 - 4, W / 8 - 4); if (j % 2 && i === 5) x.fillRect(W - W / 12 + 2, j * W / 8 + 2, W / 12, W / 8 - 4); } }, { repete: true, rx: 3, ry: 16 }) }), RUA, 0.03, 6.8, false);
  rua.rotation.x = -MEIA;
  g.add(rua);
  const mf = escultura();
  for (const s of [-1, 1]) mf.caixa(0.22, 0.1, 26, '#cfc6b4', RUA + s * 1.8, 0.04, 6.8);
  const meio = mf.fim(); meio.userData.passa = meio.userData.semSombra = true;
  g.add(meio);
  const bus = coletivo();
  pousar(g, bus.grupo, RUA, 0.03, 0.1, Math.PI);

  // A flor de metal num espelho d'água
  const flor = new THREE.Group(), base = escultura();
  pousar(g, flor, FLOR[0], altura(...FLOR), FLOR[1], 0.3);
  base.cil(5.2, 5.4, 0.3, '#d9d3c6', 0, 0.12, 0, 40).cil(0.5, 0.7, 0.9, '#b9c2cb', 0, 0.6, 0, 14);
  for (let i = 0; i < 4; i++) base.vara([Math.cos(i * 1.57 + 0.7) * 0.25, 0.9, Math.sin(i * 1.57 + 0.7) * 0.25], [Math.cos(i * 1.57 + 0.4) * 0.5, 2.5, Math.sin(i * 1.57 + 0.4) * 0.5], 0.05, '#8d6f4a').esf(0.12, '#c98a4b', Math.cos(i * 1.57 + 0.4) * 0.5, 2.55, Math.sin(i * 1.57 + 0.4) * 0.5, 0.8, 2, 0.8);
  flor.add(base.fim({ roughness: 0.6 }));
  const espelho = malha(new THREE.CircleGeometry(4.8, 40), M('#8fd0e8', { roughness: 0.12, metalness: 0.2 }), 0, 0.29, 0, false);
  espelho.rotation.x = -MEIA;
  flor.add(espelho);
  const gp = new THREE.PlaneGeometry(1, 1, 8, 14), pp = gp.attributes.position;
  for (let i = 0; i < pp.count; i++) { const u = pp.getX(i) * 2, k = pp.getY(i) + 0.5, larg = Math.sin(Math.pow(k, 0.72) * Math.PI * 0.94 + 0.12) * 1.42 + 0.12; pp.setXYZ(i, u * larg, k * 5.2, Math.sin(k * 2.3) * 0.75 - u * u * larg * 0.42); }
  gp.computeVertexNormals();
  const metal = M('#e6edf5', { metalness: 0.35, roughness: 0.32, emissive: '#8fa3c0', emissiveIntensity: 0.12, side: THREE.DoubleSide }), petalas = Array.from({ length: 6 }, (_, i) => {
    const eixo = new THREE.Group(), p = malha(gp, metal, 0, 0, 0.42);
    eixo.rotation.y = i / 6 * TAU; eixo.position.y = 0.95;
    eixo.add(p); flor.add(eixo);
    return p;
  });
  let abertura = 1, querAbrir = 1;
  const abrir = () => petalas.forEach((p, i) => { p.rotation.x = 0.02 + abertura * (0.56 + (i % 2) * 0.06); });
  abrir();

  // Jacarandás
  const tr = escultura();
  for (const b of arvores) tr.em(b.x, altura(b.x, b.z) - 0.05, b.z, r() * TAU, b.s, q => {
    q.vara([0, 0, 0], [0.08, 1.25, 0.04], 0.13, '#6b4f3a', 0.09).vara([0.08, 1.2, 0.04], [0.75, 2.1, 0.2], 0.075, '#6b4f3a', 0.04).vara([0.08, 1.2, 0.04], [-0.62, 2.05, -0.25], 0.075, '#6b4f3a', 0.04).vara([0.08, 1.2, 0.04], [0.1, 2.2, 0.6], 0.06, '#6b4f3a', 0.04);
    [[0, 2.65, 0, 0.88], [0.85, 2.3, 0.2, 0.62], [-0.78, 2.25, -0.25, 0.66], [0.1, 2.35, 0.8, 0.6], [0.05, 2.25, -0.8, 0.58], [0.45, 2.95, -0.3, 0.52], [-0.4, 2.9, 0.35, 0.5]].forEach(([x, y, z, s], i) => q.bolota(s, ['#9a63cf', '#ab7bdc', '#8d58c2', '#b98ce4'][i % 4], x, y, z, 1, 0.78, 1, r() * 6));
  });
  for (let i = 0; i < 34; i++) { const a = r() * TAU, d = 9 + r() * 18, x = Math.cos(a) * d, z = Math.sin(a) * d; if (noCais(x, z) > 1.5 && !noCaminho(x, z) && x < 8 && Math.hypot(x - FLOR[0], z - FLOR[1]) > 6 && Math.hypot(x - 2.4, z + 7.4) > 3.4 && Math.hypot(x + 6.4, z + 8.6) > 1.8) tr.bolota(0.22 + r() * 0.2, i % 3 ? '#5fae5a' : '#74b84f', x, altura(x, z) + 0.12, z, 1.2, 0.8, 1); }
  g.add(tr.fim({ flatShading: true }));
  const perto = arvores.slice(0, 9), pet = nuvemDe(g, new THREE.PlaneGeometry(0.075, 0.05), M('#b98ce4', { side: THREE.DoubleSide, emissive: '#7a4ab0', emissiveIntensity: 0.25 }), 54, r, (o, d, t, i) => {
    const b = perto[i % perto.length], k = (t * 0.09 + d.a) % 1, a = d.b * TAU + k * 2.4, q = 0.3 + d.c * 1.5 + k * 0.8;
    o.position.set(b.x + Math.cos(a) * q + Math.sin(t * 1.3 + d.d * 9) * 0.18, altura(b.x, b.z) + 0.05 + (1 - k) * 2.4, b.z + Math.sin(a) * q);
    o.rotation.set(t * 1.7 + d.a * 9, t * 1.1 + d.b * 9, k * 5);
  });

  // Bandeirinhas celestes e brancas
  const ALTO = 2.75, mastros = [[-5.6, -4.9], [0.35, -7.2], [5.7, -4.6], [-5.9, 3.9]], ms = escultura();
  for (const [x, z] of mastros) ms.em(x, altura(x, z), z, 0, 1, b => b.cil(0.04, 0.055, ALTO + 0.1, FERRO, 0, ALTO / 2, 0, 10).esf(0.08, SOL, 0, ALTO + 0.1, 0).cil(0.09, 0.15, 0.3, FERRO, 0, 0.15, 0, 10));
  g.add(ms.fim({ roughness: 0.5 }));
  const pt = i => [mastros[i][0], altura(...mastros[i]) + ALTO, mastros[i][1]];
  const tri = pintura(64, 80, (x, W, H) => { x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(0, 0); x.lineTo(W, 0); x.lineTo(W / 2, H); x.fill(); });
  const band = bandeirolas([[pt(0), pt(1)], [pt(1), pt(2)], [pt(3), pt(0)]], tri, [CELESTE, '#ffffff', CELESTE, SOL], { w: 0.26, h: 0.32 });
  g.add(band.grupo);

  // ── Objetos da praça
  const { reg, qd, ls, dc, tl } = basico(g, altura, 'buenosaires', { quadro: { moldura: FERRO, suporte: FERRO, fundo: '#fdf6e6', tinta: '#2a4a7a', feito: VERM }, tipoQuadro: 'postes', lousa: '#4a3326', telao: 'praia' });
  const gel = quiosque();
  pousar(g, gel.grupo, -4.5, 0, 0.05, MEIA);
  const gr = antiquario();
  pousar(g, gr.grupo, 4.55, 0, 1.3, -MEIA);

  // Parrilla
  const pr = escultura(), tijolo = '#b8603f';
  pr.caixa(1.15, 0.5, 0.62, tijolo, 0, 0.26, 0).caixa(1.2, 0.07, 0.68, '#d9cbb8', 0, 0.54, 0).caixa(0.7, 0.3, 0.02, '#2b2622', 0, 0.25, 0.31);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) pr.caixa(0.2, 0.09, 0.02, j % 2 ? '#c9744f' : '#a8543a', -0.46 + i * 0.23 + (j % 2) * 0.04, 0.08 + j * 0.115, i > 0 && i < 4 ? 0.302 : 0.312);
  pr.caixa(0.96, 0.05, 0.5, '#3a2f2a', 0, 0.6, 0);
  for (let i = 0; i < 12; i++) pr.cil(0.008, 0.008, 0.48, '#8f98a3', -0.44 + i * 0.08, 0.72, 0, 5, MEIA);
  for (const x of [-0.48, 0.48]) pr.cil(0.016, 0.016, 0.62, FERRO, x, 0.86, -0.24, 6).cil(0.014, 0.014, 0.5, FERRO, x, 0.71, 0, 6, MEIA);
  pr.cil(0.014, 0.014, 0.98, FERRO, 0, 1.16, -0.24, 6, 0, MEIA).por(new THREE.TorusGeometry(0.09, 0.012, 6, 16), FERRO, 0.54, 1.16, -0.24, 0, MEIA);
  for (const [x, z, a] of [[-0.32, 0.08, 0.2], [-0.24, -0.1, 0.1], [-0.14, 0.1, -0.1]]) pr.por(new THREE.CapsuleGeometry(0.032, 0.13, 4, 8), '#9a3a26', x, 0.755, z, MEIA, 0, a);
  pr.caixa(0.24, 0.045, 0.3, '#7a3522', 0.1, 0.75, 0.02, 0.1).caixa(0.2, 0.02, 0.26, '#a8543a', 0.1, 0.775, 0.02, 0.1).cil(0.075, 0.08, 0.05, '#7a3522', 0.34, 0.75, 0.1, 12).cil(0.06, 0.06, 0.03, '#f6e3bf', 0.34, 0.752, -0.1, 14);
  const parr = new THREE.Group();
  parr.position.set(-1.85, 0, 3.05); parr.rotation.y = 2.62;
  parr.add(pr.fim());
  const brasa = M('#ff6a2d', { emissive: '#ff4a14', emissiveIntensity: 1.5 });
  parr.add(malha(caixa(0.86, 0.03, 0.42), brasa, 0, 0.635, 0, false));
  const vap = vapor(parr, 5, 0, 0.82, 0, { alto: 1.1, r: 0.09, forca: 0.24 });
  g.add(parr);
  const luzB = new THREE.PointLight('#ff9a4d', 4.5, 8, 1.8);
  luzB.position.set(-1.85, 1.0, 3.05);
  g.add(luzB);

  // Banco de praça com a garrafa térmica e o mate
  const bc = escultura();
  for (const s of [-1, 1]) bc.caixa(0.05, 0.42, 0.05, FERRO, s * 0.72, 0.21, 0.17).caixa(0.05, 0.84, 0.05, FERRO, s * 0.72, 0.42, -0.2, 0, -0.12).caixa(0.05, 0.05, 0.44, FERRO, s * 0.72, 0.4, 0).caixa(0.05, 0.05, 0.4, FERRO, s * 0.72, 0.62, -0.02);
  for (let i = 0; i < 4; i++) bc.caixa(1.6, 0.04, 0.09, '#a8683c', 0, 0.45, 0.16 - i * 0.105);
  for (let i = 0; i < 3; i++) bc.caixa(1.6, 0.09, 0.035, '#a8683c', 0, 0.58 + i * 0.12, -0.215 - i * 0.015);
  bc.cil(0.045, 0.05, 0.24, '#d9dde3', 0.56, 0.59, 0.02, 12).cil(0.036, 0.045, 0.05, VERM, 0.56, 0.73, 0.02, 12);
  pousar(g, bc.fim(), 1.11, 0, 4.15, -2.88);

  // Café de esquina: mesinha de mármore, duas cadeiras de palhinha e o cavalete com o menu
  const CAFE = [-4.2, 4.0], rc = Math.atan2(-CAFE[0], -CAFE[1]), cf = escultura();
  cf.cil(0.4, 0.4, 0.035, '#f1ece2', 0, 0.68, 0, 26).anel(0.4, 0.014, '#b98a4b', 0, 0.68, 0).cil(0.03, 0.03, 0.62, FERRO, 0, 0.36, 0, 10).cil(0.08, 0.22, 0.05, FERRO, 0, 0.04, 0, 14);
  for (const s of [-1, 1]) cf.em(s * 0.72, 0, 0, s > 0 ? -MEIA : MEIA, 1, b => {
    b.cil(0.2, 0.2, 0.04, '#7a4a2c', 0, 0.44, 0, 20).cil(0.165, 0.165, 0.045, '#e3bd83', 0, 0.442, 0, 18);
    for (const [x, z] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]]) b.vara([x, 0.43, z], [x * 1.25, 0, z * 1.25], 0.015, '#7a4a2c');
    b.por(new THREE.TorusGeometry(0.18, 0.016, 6, 18, Math.PI), '#7a4a2c', 0, 0.72, -0.2).vara([-0.18, 0.44, -0.16], [-0.18, 0.73, -0.2], 0.015, '#7a4a2c').vara([0.18, 0.44, -0.16], [0.18, 0.73, -0.2], 0.015, '#7a4a2c');
  });
  // Medialunas e xícara
  cf.cil(0.13, 0.1, 0.015, CREME, 0.06, 0.705, 0.12, 18).anel(0.045, 0.02, '#d9943f', 0.03, 0.728, 0.12, MEIA, 0, Math.PI * 1.2, 10).anel(0.045, 0.02, '#e0a24a', 0.1, 0.73, 0.14, MEIA, 0, Math.PI * 1.2, 10).cil(0.032, 0.025, 0.05, CREME, -0.18, 0.722, -0.08, 12).cil(0.06, 0.05, 0.01, CREME, -0.18, 0.702, -0.08, 14);
  pousar(g, cf.fim({ side: THREE.DoubleSide }), CAFE[0], 0, CAFE[1], rc);
  const menu = letreiro(0.44, 0.62, '#23303a', [['CAFÉ', '#ffe08a', 0.2, 0.2], ['medialunas', '#ffffff', 0.11, 0.46], ['alfajor', '#ffffff', 0.11, 0.62], ['submarino', '#ffffff', 0.11, 0.78]], { borda: '#a8683c' });
  menu.rotation.x = -0.16; menu.position.set(0, 0.4, 0);
  const cv = new THREE.Group(), ce = escultura();
  ce.caixa(0.5, 0.68, 0.03, '#8a5a3b', 0, 0.38, -0.025, 0, -0.16).caixa(0.5, 0.68, 0.03, '#8a5a3b', 0, 0.38, -0.2, 0, 0.16);
  cv.add(ce.fim(), menu);
  pousar(g, cv, -5.1, 0, 3.0, 1.35);

  // Tablado de tango: o par e a vitrola
  const PALCO = [-3.8, -3.75], pq = escultura();
  pq.cil(1.08, 1.12, 0.12, ['#5a2f2a', '#8f3a3a'], 0, 0.06, 0, 32).cil(1.03, 1.03, 0.015, '#b07a45', 0, 0.125, 0, 32);
  for (let i = -4; i <= 4; i++) pq.caixa(0.012, 0.006, Math.sqrt(1 - (i * 0.22) ** 2 / 1.06) * 2, '#8a5a30', i * 0.22, 0.133, 0);
  pousar(g, pq.fim(), PALCO[0], 0, PALCO[1], 0.5);
  const vt = escultura();
  vt.caixa(0.36, 0.5, 0.36, '#6b4227', 0, 0.25, 0).caixa(0.4, 0.05, 0.4, '#8a5a3b', 0, 0.52, 0).cil(0.02, 0.02, 0.2, '#d9a441', -0.13, 0.64, -0.13, 8);
  vt.por(new THREE.LatheGeometry([[0.018, 0], [0.03, 0.12], [0.07, 0.24], [0.16, 0.33], [0.2, 0.345]].map(p => new THREE.Vector2(...p)), 18), '#e0ac45', -0.12, 0.72, -0.12, 0.95, 0.5, 0);
  const vitrola = pousar(g, vt.fim({ side: THREE.DoubleSide, roughness: 0.45 }), -5.15, 0, -3.1, 1.1);
  const disco = malha(cil(0.14, 0.14, 0.012, 26), M('#1d1b1f', { roughness: 0.35 }), 0.04, 0.555, 0.04), selo = malha(caixa(0.07, 0.014, 0.045), M(VERM), 0, 0.001, 0, false);
  disco.add(selo);
  vitrola.add(disco);
  const par = [
    { char: { pele: '#e2b08c', cabelo: 'curto', corCabelo: '#1f1b1b', olhos: 'feliz', corOlhos: '#3a2a1c', barba: 'bigode', camisa: '#2b2f3d', calca: '#2b2f3d', traje: 'tr_terno', acessorio: 'nenhum', altura: 0.2 }, st: { base: 'pe', gesto: 'tango' } },
    { char: { pele: '#f0c4a0', cabelo: 'coque', corCabelo: '#4a2218', olhos: 'cilios', corOlhos: '#4a6a3a', maquiagem: 'batom', camisa: VERM, calca: VERM, traje: 'tr_gala', acessorio: 'nenhum' }, st: { base: 'pe', gesto: 'tango', espelho: true } }
  ].map((d, i) => morador(g, altura, Object.assign({ x: PALCO[0], z: PALCO[1], y: 0.135, bloqueio: i ? 0 : 0.8 }, d)));
  const ch = escultura();
  chapeu(ch, 0, 0.185, -0.01, '#23262e', 1.62);
  par[0].p.cabeca.add(ch.fim({ side: THREE.DoubleSide }));

  // Pombos
  const POMBOS = [6.9, -2.0], corpoP = escultura(), pombos = [];
  corpoP.esf(0.06, '#8b93a5', 0, 0.075, 0, 0.8, 0.8, 1.35).esf(0.034, '#4f7f78', 0, 0.12, 0.06, 0.9, 1.2, 0.9).esf(0.032, '#6f7890', 0, 0.155, 0.075).cone(0.009, 0.026, '#3a3f4b', 0, 0.152, 0.115, 5, MEIA).caixa(0.05, 0.012, 0.09, '#5f667a', 0, 0.08, -0.1).caixa(0.008, 0.045, 0.008, '#d9705f', 0.018, 0.02, 0.01).caixa(0.008, 0.045, 0.008, '#d9705f', -0.018, 0.02, 0.01);
  const mP = corpoP.fim();
  for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(mP.geometry, mP.material); m.castShadow = true; m.userData.passa = m.userData.semSombra = true; g.add(m); pombos.push({ m, a: r() * TAU, d: 0.35 + r() * 0.75, f: r() * 9, x: POMBOS[0], z: POMBOS[1], rot: 0 }); }

  // Bote no cais e veleiros ao fundo
  const bt = escultura();
  bt.por(new THREE.SphereGeometry(1, 20, 8, 0, TAU, MEIA, MEIA), VERM, 0, 0.3, 0, 0, 0, 0, 1.55, 0.5, 0.62).por(new THREE.SphereGeometry(0.95, 20, 8, 0, TAU, MEIA, MEIA), '#c99a62', 0, 0.3, 0, 0, 0, 0, 1.55, 0.25, 0.6).por(new THREE.TorusGeometry(1, 0.035, 6, 36), CREME, 0, 0.3, 0, MEIA, 0, 0, 1.55, 0.62, 1);
  for (const x of [-0.62, 0.1, 0.8]) bt.caixa(0.26, 0.05, 1.0, '#a8683c', x, 0.24, 0);
  for (const s of [-1, 1]) bt.vara([0.35, 0.36, s * 0.55], [0.75, 0.02, s * 1.35], 0.02, '#e3bd83').esf(0.09, '#e3bd83', 0.78, 0, s * 1.42, 1.6, 0.3, 0.8);
  const bote = pousar(g, bt.fim({ side: THREE.DoubleSide }), 9.2, -0.16, -9.05, 0);
  const veleiros = [[15.5, -11.5, 0.5, CELESTE], [5.2, -12.6, -0.6, SOL], [18.6, -14.2, 0.2, VERM]].map(([x, z, ry, c]) => {
    const v = escultura();
    v.por(new THREE.SphereGeometry(1, 16, 6, 0, TAU, MEIA, MEIA), '#f7f7f4', 0, 0.28, 0, 0, 0, 0, 1.5, 0.42, 0.5).cil(0.98, 0.98, 0.04, '#c99a62', 0, 0.28, 0, 24).caixa(0.7, 0.24, 0.42, CREME, -0.25, 0.42, 0).cil(0.025, 0.03, 2.9, '#d9dde3', 0.2, 1.7, 0, 6);
    const s = new THREE.Shape([[0, 0], [1.25, 0.05], [0, 2.35]].map(p => new THREE.Vector2(...p))), f = new THREE.Shape([[0, 0], [-0.95, 0.05], [0, 1.9]].map(p => new THREE.Vector2(...p)));
    v.por(new THREE.ShapeGeometry(s), '#ffffff', 0.25, 0.7, 0).por(new THREE.ShapeGeometry(f), c, 0.15, 0.62, 0.02);
    const m = v.fim({ side: THREE.DoubleSide }); m.userData.passa = true; m.scale.setScalar(1);
    return { m: pousar(g, m, x, -0.14, z, ry), x, z, ry };
  });

  reg.add({ id: 'geladeira', nome: 'Quiosque', pos: [-3.5, 0.1], olhar: [-5, 0.1], gesto: 'pegar', redor: [[0, 0], [-0.6, 0.7], [0.1, 1.4], [0.75, 0.75]], caixa: [0.95, 2.3, 2.0, -4.45, 1.15, 0.05] });
  reg.add({ id: 'guarda', nome: 'Antiquário de San Telmo', pos: [3.55, 1.3], olhar: [5, 1.3], gesto: 'vestir', caixa: [1.0, 1.8, 2.1, 4.55, 0.9, 1.35] });
  reg.add({ id: 'parrilla', nome: 'Cuidar da parrilla', pos: [-1.4, 2.28], olhar: [-1.85, 3.05], gesto: 'cozinhar', redor: [[0, 0], [0.8, -0.1], [-0.85, 0.1], [1.55, 0.3]], caixa: [1.3, 1.3, 1.0, -1.85, 0.65, 3.05] });
  reg.add({ id: 'mate', nome: 'Tomar um mate no banco', pos: [1.11, 4.15], rot: -2.88, base: 'sentado', hip: 0.49, gesto: 'comer', prop: 'mate', caixa: [1.8, 0.9, 0.8, 1.11, 0.45, 4.15], marca: [1.11, 1.2, 4.15] });
  reg.add({ id: 'tango', nome: 'Dançar tango', pos: [-2.5, -2.5], olhar: PALCO, gesto: 'tango', emote: ['♪', '#ff9ab0', 0.7], redor: [[0, 0], [-0.9, 0.1], [0.2, 0.95], [-0.8, 1.0]], caixa: [2.2, 1.7, 2.2, PALCO[0], 0.85, PALCO[1]], marca: [PALCO[0], 2.0, PALCO[1]] });
  reg.add({ id: 'pombos', nome: 'Dar milho aos pombos', pos: [5.95, -1.5], olhar: POMBOS, base: 'joelhos', gesto: 'coletar', redor: [[0, 0], [0.8, 0], [-0.8, 0], [0, 0.9]], caixa: [1.8, 0.4, 1.8, POMBOS[0], 0.2, POMBOS[1]], marca: [POMBOS[0], 0.85, POMBOS[1]] });
  const cad = [CAFE[0] - Math.cos(rc) * 0.72, CAFE[1] + Math.sin(rc) * 0.72];
  reg.add({ id: 'cafe', nome: 'Café com medialunas', pos: cad, olhar: CAFE, chegada: [cad[0] + Math.sin(rc) * 0.42, cad[1] + Math.cos(rc) * 0.42], base: 'sentado', hip: 0.48, gesto: 'comer', prop: 'cafezinho', redor: [[0, 0], [0.75, 0.1], [0.4, 0.8], [1.2, 0.8]], caixa: [1.8, 1.0, 1.4, CAFE[0], 0.5, CAFE[1]], marca: [CAFE[0], 1.35, CAFE[1]] });
  reg.add({ id: 'bote', nome: 'Passear de bote no cais', pos: [9.3, -9.05], rot: -MEIA, chegada: [8.4, -6.8], base: 'sentado', hip: 0.34, elev: -0.12 - altura(9.3, -9.05), gesto: 'relaxar', redor: [[0, 0], [-0.82, 0.1], [-1.64, 0.2], [-2.46, 0.3]], caixa: [3.4, 1.0, 1.6, 9.2, 0.3, -9.05], marca: [9.2, 1.3, -9.05] });
  reg.add({ id: 'coletivo', nome: 'Dirigir o coletivo', pos: [RUA - 0.42, 0.1 - 1.12], rot: Math.PI, chegada: [9.9, -1.1], base: 'sentado', hip: 0.45, elev: 0.45 - altura(RUA - 0.42, -1.02), gesto: 'dirigir', redor: [[0, 0], [0.85, 0], [-0.85, 0], [0, 0.95]], caixa: [1.9, 2.5, 4.8, RUA, 1.25, 0.1], marca: [RUA, 2.95, 0.1] });
  reg.add({ id: 'obelisco', nome: 'Tirar foto no Obelisco', pos: [-6.4, -8.6], rot: Math.atan2(6.4, 8.6), gesto: 'acenar', redor: [[0, 0], [0.85, 0], [-0.85, 0], [0, 0.95]], caixa: [5, 20, 5, OB[0], 10, OB[1]], marca: [-6.4, 1.9, -9.3] });
  reg.add({ id: 'floralis', nome: 'Ver a flor de metal se mexer', pos: [-8.6, -3.6], olhar: FLOR, gesto: 'aplaudir', emote: ['✦', '#cfe8ff', 1.4], redor: [[0, 0], [0.85, 0], [1.7, 0.1], [0.4, 0.95]], caixa: [8, 5.5, 8, FLOR[0], 2.7, FLOR[1]], marca: [-9.4, 1.9, -3.95] });

  const cap = bichoCenario(g, altura, 'capivara', [[4.22, -1.0, 7, 'parado'], [6.3, -5.0, 6, 'comendo'], [5.9, -3.4, 0], [6.4, 1.8, 5, 'parado'], [3.0, 6.0, 0], [-0.6, 5.0, 7, 'comendo'], [-5.6, 2.2, 0], [-6.5, -0.6, 14, 'dormindo'], [-6.4, -2.6, 0], [-4.6, -6.6, 5, 'parado'], [-1.0, -7.7, 0], [5.2, -6.9, 8, 'parado']], { vel: 0.6, brinca: { pos: [3.95, -1.5], pet: [4.22, -1.0] } });
  reg.add({ id: 'capivara', nome: 'Fazer carinho na capivara', pos: [3.95, -1.5], olhar: [4.22, -1.0], base: 'joelhos', gesto: 'carinho', emote: ['♥', '#ff8fab', 1.1], redor: [[0, 0], [0.75, -0.5], [-0.75, -0.5], [0, -1.15]], pai: cap.grupo, caixa: [0.6, 0.55, 0.6, 0, 0.27, 0], marca: [0, 0.8, 0] });

  const nuvens = Array.from({ length: 7 }, () => { const n = nuvem(r), a = r() * TAU; n.position.set(Math.cos(a) * 66, 30 + r() * 12, Math.sin(a) * 66); n.scale.setScalar(1.4 + r() * 1.3); n.userData.passa = true; g.add(n); return n; });
  const voar = bando(g, r, 5, '#5b6472', 12);
  g.add(new THREE.HemisphereLight('#e8f4ff', '#9fb87a', 1.75), sol('#fff0d2', 2.9, -7, 9, 7));

  return {
    grupo: g, neblina: new THREE.Fog('#dcebf2', 60, 210), altura, grav: 1, piso: alturaDaMalha(chao.geo),
    objetos: reg.objetos, alvos: reg.alvos, quadro: qd, descanso: dc, telao: tl, lousa: ls, palco: { pos: [3.7, 3.8] }, pet: cap, clima, luzes, natal, estacao,
    anoitecer(k) { acende(k); querAbrir = 1 - k; bus.farol.emissiveIntensity = 0.25 + k * 1.4; },
    atualizar(t, dt, cam, ctx) {
      const em = ctx.ativos;
      tl.animar(t); agua.animar(t); band.animar(t); vap(t); voar(t); pet(t);
      gel.animar(em.has('geladeira'), dt, t);
      gr.animar(em.has('guarda'), dt, t);
      reg.animar(t, ctx.marcas, em);
      cap.livre = !em.has('capivara');
      cap.animar(t, dt, em.has('capivara'), ctx.emotes);
      // O par gira pelo tablado, de frente um para o outro.
      const gi = t * 0.35 + Math.sin(t * 0.9) * 0.35, cx = PALCO[0] + Math.cos(t * 0.23) * 0.2, cz = PALCO[1] + Math.sin(t * 0.31) * 0.2;
      par.forEach((m, i) => { const s = i ? -1 : 1; m.mover(cx + Math.sin(gi) * 0.31 * s, cz + Math.cos(gi) * 0.31 * s, gi + (i ? 0 : Math.PI)); m.atualizar(t, dt); });
      disco.rotation.y = -t * 3;
      const pulso = 0.85 + Math.sin(t * 5.3) * 0.08 + Math.sin(t * 11.7) * 0.07;
      brasa.emissiveIntensity = 1.5 * pulso;
      luzB.intensity = 4.5 * pulso;
      const alvo = em.has('floralis') ? 0.55 + Math.sin(t * 0.8) * 0.45 : 0.08 + querAbrir * 0.92;
      if (Math.abs(alvo - abertura) > 1e-3) { abertura += (alvo - abertura) * Math.min(1, dt * 0.9); abrir(); }
      const milho = em.has('pombos');
      pombos.forEach((p, i) => {
        const fase = t * (milho ? 0.5 : 0.22) + p.f, passo = Math.floor(fase), k = suave(0, 0.35, fase - passo), n = q => { const a = p.a + q * 1.9, d = (milho ? 0.75 : 1.25) * p.d; return [POMBOS[0] + Math.cos(a) * d - (milho ? 0.25 : 0), POMBOS[1] + Math.sin(a) * d]; };
        const [x0, z0] = n(passo), [x1, z1] = n(passo + 1), anda = k > 0 && k < 1, bica = !anda && Math.sin(t * (milho ? 11 : 6) + p.f) > 0.2;
        const x = x0 + (x1 - x0) * k, z = z0 + (z1 - z0) * k;
        if (anda) p.rot = Math.atan2(x1 - x0, z1 - z0);
        p.m.position.set(x, altura(x, z) + 0.01 + (anda ? Math.abs(Math.sin(t * 14)) * 0.012 : 0), z);
        p.m.rotation.set(0, p.rot, 0);
        p.m.rotateX(bica ? 0.55 : 0);
      });
      bote.position.y = -0.16 + Math.sin(t * 0.9) * 0.012;
      bote.rotation.x = Math.sin(t * 0.8) * 0.02;
      veleiros.forEach((v, i) => { v.m.position.set(v.x + Math.sin(t * 0.06 + i * 2) * 1.1, -0.14 + Math.sin(t * 0.9 + i) * 0.015, v.z); v.m.rotation.set(Math.sin(t * 0.7 + i) * 0.03, v.ry, 0); });
      bus.grupo.position.y = 0.03 + (em.has('coletivo') ? Math.abs(Math.sin(t * 17)) * 0.008 : 0);
      nuvens.forEach((n, i) => { const a = Math.atan2(n.position.z, n.position.x) + 0.0002 * (1 + i * 0.2), d = Math.hypot(n.position.x, n.position.z); n.position.x = Math.cos(a) * d; n.position.z = Math.sin(a) * d; });
    }
  };
}

const clima = {
  halo: 0.36,
  pausa: { ceu: ['#5a6ab8', '#ffb08a', '#b89a7a'], neblina: '#f6bfa0', hemi: ['#ffd2b0', '#8a8a5a', 0.55, 0.82], sol: ['#ffa264', 0.75, 0.7], lampadas: 1.4, exp: 0.95, estrelas: 0.1, vagalumes: 0, brilho: ['#ffb870', 4], halo: 0.48 },
  longa: { ceu: ['#0a1030', '#2f3a72', '#1a2032'], neblina: '#283258', hemi: ['#aebcff', '#26302c', 0.72, 0.34], sol: ['#a8b8ff', 0.8, 0.22], lampadas: 2.3, amb: 0.32, exp: 0.72, estrelas: 1, vagalumes: 0.5, brilho: ['#ffa85a', 10], halo: 1 }
};
const natal = { arvore: [3.75, -3.35, 1], canto: [-1.6, 5.4, 0.3, 'areia', 1] };
const estacao = {
  centro: [7.3, 5.9], giro: -0.68, area: [3.2, 3.8], piso: 0.05, montar: potrero,
  pista: [[9.0, 1.0], [6.5, 2.3], [5.0, 4.4], [3.4, 6.5], [0.6, 6.7], [-3.5, 6.6], [-6.9, 4.7], [-6.9, 1.0], [-6.4, -1.4], [-6.4, -5.6], [-4.2, -6.1], [-1.2, -6.5], [0.9, -6.35], [2.6, -5.35], [4.1, -5.0], [5.0, -5.45], [7.6, -4.6], [8.8, -3.0]]
};
function luzes(o) {
  // Farol de ferro com dois globos
  const farol = (x, z, gi = 0) => {
    const G = new THREE.Group(), e = escultura(), h = 2.15;
    e.cil(0.1, 0.14, 0.3, FERRO, 0, 0.15, 0, 10).cil(0.032, 0.05, h, FERRO, 0, h / 2, 0, 9).cil(0.055, 0.055, 0.05, SOL, 0, 0.95, 0, 9).esf(0.05, FERRO, 0, h + 0.05, 0);
    for (const s of [-1, 1]) e.por(new THREE.TorusGeometry(0.15, 0.015, 6, 12, Math.PI), FERRO, s * 0.15, h - 0.06, 0, Math.PI).cil(0.05, 0.035, 0.05, FERRO, s * 0.3, h - 0.03, 0, 9).cone(0.04, 0.06, FERRO, s * 0.3, h + 0.22, 0, 8);
    G.add(e.fim({ roughness: 0.5 }));
    G.position.set(x, o.chao(x, z), z); G.rotation.y = gi;
    for (const s of [-1, 1]) o.luz(o.peca(G, o.molde('globoFarol', () => esf(0.105, 14, 10)), o.vidros.globo, s * 0.3, h + 0.09, 0, false), '#ffb45e', 0.7, 0.9);
    o.g.add(G);
    o.poca(x, z, 2.0, '#ffb45e', 0.42);
  };
  for (const [x, z, gi] of [[6.1, -2.9, 0.4], [-8.0, 2.4, 1.2], [9.3, 3.0, 1.4], [-4.9, -7.7, 0.4], [4.9, -7.0, 0.2], [-8.4, -6.2, 0.9]]) farol(x, z, gi);
  o.varal(o.mastro(-3.3, -6.75, 2.4, '#4a3326'), o.mastro(-0.1, -7.75, 2.4, '#4a3326'), 11, { barriga: 0.34 });
  o.lanterna(3.3, 7.6, 0.9); o.lanterna(-5.35, 4.5, 0.8);
  // Barraca de luz das casas, da ponte e dos monumentos
  for (const [x, y, z, raio, cor, f] of [[-15, 12, -30, 8, '#cfe0ff', 0.36], [1, 7, -55, 13, '#ff9ab0', 0.24], [14, 6, -16.4, 6, '#d8e6ff', 0.3], [-16.5, 3.4, -6.5, 4.6, '#c9a8ff', 0.34]]) { const a = new THREE.Object3D(); a.position.set(x, y, z); a.userData.halo = { cor, raio, forca: f }; o.g.add(a); }
  for (const x of [4, 8, 12, 16]) o.poca(x, -14.6, 1.6, '#ffc98a', 0.5, -0.14);
  o.poca(11.0, -4.2, 2.6, '#ffe0a0', 0.4);
}

export default { criar };
