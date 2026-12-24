// México: praça de mosaico com barraca de tacos, mariachis, piñata, altar do Dia dos Mortos e ringue de
// luta livre. Em volta: pirâmide de Chichén Itzá, cabeça olmeca, canal de Xochimilco com as trajineras, o Anjo da
// Independência, o Palácio de Belas-Artes, as casas coloridas de Guanajuato e o vulcão Popocatépetl.
import * as THREE from 'three';
import { PECAS, KIT } from '../cenarios.js?v=75';
import { AJUDA } from '../treino.js?v=75';
import { BICHOS, criarItem } from '../itens3d.js?v=75';
import { criarAgua, alturaDaMalha } from '../agua.js?v=75';
import { acesa } from '../acabamento.js?v=75';
import { TAU, MEIA, escultura, janelas, pousar, terreno, pintura, pisoRedondo, letreiro, bandeirolas, morador, vapor, basico, BEIRA, noCaminho } from './pecas.js?v=75';

const { M, malha, cil, esf, caixa, gira, suave, mover } = PECAS;
const { rng, ceu, sol, nuvem, bando, bichoCenario } = KIT;
const ROSA = '#e84a8a', TURQ = '#1fa8a0', AMAR = '#f6b92b', LARA = '#f07f2a', ROXO = '#7a4aa8', VERM = '#d63a34', AZUL = '#2b62b8', VERDE = '#3f9b4b', CREME = '#fbf1dc';
const FESTA = [ROSA, TURQ, AMAR, LARA, ROXO, VERM];

KIT.ESTILOS_CANTINHO.mexico = { forma: 'tecido', sofa: '#c9543a', almofadas: [AMAR, TURQ, ROSA], poltrona: TURQ, pufe: AMAR, base: '#6b4630', tapete: ROSA, tapete2: AMAR };
// Chihuahua de sombreiro.
BICHOS.PETS.chihuahua = () => {
  const p = BICHOS.quadrupede(Object.assign({}, BICHOS.CAO, { cor: '#d9a566', cor2: '#f6e6c8', cor3: '#8a5a33', corpo: [0.066, 0.064, 0.11], cabeca: 0.084, pernaH: 0.066, pernaR: 0.018, focinho: [0.4, 0.34, 0.4], orelha: 'pontuda', orelhaTam: 1.5, corOlho: '#3a2a1c' }));
  const ch = escultura();
  ch.torno([[0.078, 0.016], [0.074, 0.004], [0.036, 0], [0.034, 0.03], [0.02, 0.052], [0, 0.056]], '#e9c877', 0, 0, 0, 20).anel(0.036, 0.005, ROSA, 0, 0.01, 0).anel(0.077, 0.004, VERM, 0, 0.016, 0);
  const m = ch.fim({ side: THREE.DoubleSide });
  m.position.set(0, 0.078, -0.012);
  m.rotation.x = -0.14;
  p.cabeca.add(m);
  return p;
};

// Barraca de tacos: trompo girando, chapa, caixa térmica que abre. Frente para +Z.
function barraca() {
  const g = new THREE.Group(), e = escultura();
  e.caixa(1.35, 0.8, 0.6, TURQ, 0, 0.44, 0).caixa(1.45, 0.06, 0.72, '#f3dfb5', 0, 0.87, 0).caixa(1.38, 0.08, 0.63, ROSA, 0, 0.06, 0);
  for (let i = 0; i < 7; i++) e.caixa(0.13, 0.13, 0.02, FESTA[i % 6], -0.54 + i * 0.18, 0.72, 0.305, 0, 0, MEIA / 2);
  for (const x of [-0.66, 0.66]) for (const z of [-0.28, 0.3]) e.cil(0.022, 0.022, 1.2, '#fbf1dc', x, 1.45, z, 8);
  // Toldo listrado
  for (let i = 0; i < 8; i++) e.caixa(0.2, 0.035, 0.95, i % 2 ? CREME : VERM, -0.7 + i * 0.2, 2.06, 0.08, 0, 0.16).caixa(0.2, 0.12, 0.02, i % 2 ? CREME : VERM, -0.7 + i * 0.2, 1.925, 0.55);
  // Chapa, tortilhas, molhos e limões
  e.caixa(0.44, 0.05, 0.4, '#3a3f4b', 0.36, 0.92, 0.04);
  for (const [x, z] of [[0.24, -0.05], [0.42, 0.0], [0.3, 0.14], [0.49, 0.15]]) e.cil(0.062, 0.062, 0.012, '#f3d58a', x, 0.952, z, 14);
  [[VERM, -0.02], [VERDE, 0.09]].forEach(([c, x]) => e.cil(0.05, 0.035, 0.05, '#8a5a3b', x, 0.925, 0.22, 12).cil(0.042, 0.042, 0.01, c, x, 0.95, 0.22, 12));
  for (const [x, z] of [[-0.05, 0.06], [0.03, 0.08], [0, 0.02]]) e.esf(0.026, '#9ccf4a', x, 0.925, z);
  // Base do trompo com a brasa atrás
  e.cil(0.12, 0.13, 0.04, '#8f98a3', -0.3, 0.92, 0, 16).cil(0.012, 0.012, 0.62, '#8f98a3', -0.3, 1.2, 0, 6).caixa(0.3, 0.42, 0.05, '#5b6472', -0.3, 1.14, -0.2);
  g.add(e.fim());
  const brasa = malha(caixa(0.24, 0.34, 0.02), M('#ff7a3d', { emissive: '#ff5a1f', emissiveIntensity: 1.3 }), -0.3, 1.14, -0.17, false);
  g.add(brasa);
  const t = escultura();
  for (let i = 0; i < 9; i++) t.cil(0.075 + i * 0.009, 0.068 + i * 0.009, 0.045, i % 2 ? '#b5482a' : '#d0673a', Math.sin(i * 2) * 0.006, i * 0.042, Math.cos(i * 3) * 0.006, 12);
  t.esf(0.07, AMAR, 0, 0.43, 0, 1, 1.15, 1);
  for (let i = 0; i < 5; i++) t.cone(0.014, 0.1, VERDE, Math.cos(i * 1.26) * 0.02, 0.54, Math.sin(i * 1.26) * 0.02, 5, Math.sin(i * 1.26) * 0.5, 0, -Math.cos(i * 1.26) * 0.5);
  const trompo = t.fim();
  trompo.position.set(-0.3, 0.97, 0);
  g.add(trompo);
  const placa = letreiro(0.9, 0.24, ROSA, [['TACOS', CREME, 0.7, 0.54]], { borda: AMAR });
  placa.position.set(0, 1.78, 0.5);
  g.add(placa);
  // Caixa térmica do lado, com a tampa que abre.
  const cx = escultura();
  cx.caixa(0.5, 0.36, 0.36, AZUL, 0, 0.2, 0).caixa(0.44, 0.02, 0.3, '#eaf6fb', 0, 0.375, 0);
  for (const [x, c] of [[-0.14, VERM], [0, AMAR], [0.14, VERDE]]) cx.cil(0.03, 0.03, 0.1, c, x, 0.4, 0, 8);
  const cooler = pousar(g, cx.fim(), 0.96, 0, 0.16, -0.25);
  const tampa = new THREE.Group();
  tampa.position.set(0, 0.385, -0.18);
  tampa.add(malha(caixa(0.52, 0.06, 0.38), M('#f5f1e8', { roughness: 0.5 }), 0, 0.03, 0.18));
  cooler.add(tampa);
  const fumo = vapor(g, 3, 0.36, 0.98, 0.04, { alto: 0.45, r: 0.05 });
  let ab = 0;
  return {
    grupo: g,
    animar(aberto, dt, tt) {
      ab = mover(ab, aberto ? 1 : 0, dt);
      tampa.rotation.x = -ab * 1.5;
      trompo.rotation.y = tt * 0.9;
      brasa.material.emissiveIntensity = 1.3 + Math.sin(tt * 6) * 0.2;
      fumo(tt);
    }
  };
}

// Arara de ponchos com os sombreiros em cima e um baú pintado. Frente para +Z.
function sombreiro(e, x, y, z, cor, fita, s = 1, rx = 0) {
  e.em(x, y, z, 0, s, b => b.por(new THREE.LatheGeometry([[0.27, 0.05], [0.25, 0.012], [0.12, 0], [0.115, 0.1], [0.07, 0.19], [0, 0.2]].map(p => new THREE.Vector2(...p)), 20), cor, 0, 0, 0, rx)
    .por(new THREE.TorusGeometry(0.119, 0.012, 6, 20), fita, 0, rx ? 0 : 0.02, rx ? 0.02 : 0, rx ? rx + MEIA : MEIA).por(new THREE.TorusGeometry(0.268, 0.01, 6, 24), fita, 0, rx ? 0 : 0.05, rx ? 0.05 : 0, rx ? rx + MEIA : MEIA));
}
function arara() {
  const g = new THREE.Group(), e = escultura();
  for (const x of [-0.95, 0.95]) e.cil(0.035, 0.045, 1.85, '#7a4e31', x, 0.92, -0.18, 8).caixa(0.1, 0.06, 0.6, '#6b4630', x, 0.03, -0.12);
  e.cil(0.025, 0.025, 2.0, '#7a4e31', 0, 1.42, -0.18, 8, 0, MEIA).caixa(2.0, 0.1, 0.08, '#6b4630', 0, 1.82, -0.18);
  // Ponchos listrados
  [[-0.55, [ROSA, AMAR, TURQ, ROXO]], [0.02, [VERDE, CREME, VERM, AMAR]]].forEach(([x, cs]) => {
    for (let i = 0; i < 8; i++) e.caixa(0.46 - Math.abs(i - 3.5) * 0.012, 0.105, 0.05, cs[i % 4], x, 1.36 - i * 0.1, -0.16);
    for (let i = 0; i < 9; i++) e.caixa(0.012, 0.07, 0.03, CREME, x - 0.2 + i * 0.05, 0.57, -0.16);
  });
  for (const [x, c, f] of [[-0.6, '#e9c877', VERM], [0.02, '#2b2622', AMAR], [0.62, '#c98a4b', TURQ]]) sombreiro(e, x, 1.84, -0.06, c, f, 0.95, 0);
  // Baú
  e.caixa(0.62, 0.4, 0.42, AZUL, 0.58, 0.22, 0).caixa(0.64, 0.05, 0.44, AMAR, 0.58, 0.05, 0).caixa(0.54, 0.02, 0.34, ROSA, 0.58, 0.425, 0);
  for (const [x, c] of [[0.42, ROSA], [0.58, AMAR], [0.74, VERM]]) for (let k = 0; k < 5; k++) e.esf(0.026, k ? c : CREME, x + (k ? Math.cos(k * 1.57) * 0.035 : 0), 0.25 + (k ? Math.sin(k * 1.57) * 0.035 : 0), 0.212, 1, 1, 0.4);
  g.add(e.fim({ side: THREE.DoubleSide }));
  const tampa = new THREE.Group();
  tampa.position.set(0.58, 0.43, -0.21);
  tampa.add(malha(caixa(0.64, 0.09, 0.44), M(TURQ), 0, 0.045, 0.21));
  g.add(tampa);
  let ab = 0;
  return { grupo: g, animar(aberto, dt) { ab = mover(ab, aberto ? 1 : 0, dt); tampa.rotation.x = -ab * 1.35; } };
}

// Pirâmide de nove degraus com as quatro escadarias e o templo no alto. Base de 11 m.
function piramide() {
  const e = escultura({ longe: true }), clara = '#d9cba6', escura = '#b8a67e';
  const N = 9, B = 11, H = 0.72;
  for (let i = 0; i < N; i++) {
    const w = B - i * 0.96;
    e.caixa(w, H, w, [escura, clara], 0, H * (i + 0.5), 0).caixa(w + 0.12, 0.1, w + 0.12, clara, 0, H * (i + 1) - 0.05, 0);
    // Almofadas em baixo-relevo
    for (let k = -2; k <= 2; k++) if (Math.abs(k) > 0) for (const f of [0, 1]) e.caixa(f ? 0.08 : w * 0.13, H * 0.45, f ? w * 0.13 : 0.08, escura, f ? w / 2 : k * w * 0.19, H * (i + 0.45), f ? k * w * 0.19 : w / 2);
  }
  const alto = N * H, inc = Math.atan2(alto, B / 2 - (B - (N - 1) * 0.96) / 2 + 0.7);
  for (let l = 0; l < 4; l++) e.em(0, 0, 0, l * MEIA, 1, b => {
    const d = B / 2 - (B - (N - 1) * 0.96) / 2 + 0.7, z0 = B / 2 + 0.7, comp = Math.hypot(d, alto);
    b.caixa(1.9, 0.5, comp, clara, 0, alto / 2 - 0.12, z0 - d / 2 - 0.05, 0, inc);
    for (const s of [-1, 1]) b.caixa(0.26, 0.62, comp, escura, s * 1.05, alto / 2 - 0.1, z0 - d / 2, 0, inc);
    for (let i = 0; i < 22; i++) b.caixa(1.86, 0.1, 0.12, i % 2 ? '#c9b98f' : '#efe3c4', 0, (i + 0.6) / 22 * alto + 0.12, z0 - (i + 0.6) / 22 * d + 0.02);
    // Cabeças de serpente no pé da escada
    for (const s of [-1, 1]) b.caixa(0.36, 0.4, 0.7, clara, s * 1.05, 0.2, z0 + 0.35).caixa(0.3, 0.1, 0.3, '#8d7c58', s * 1.05, 0.2, z0 + 0.66);
  });
  e.caixa(2.7, 0.2, 2.7, clara, 0, alto + 0.1, 0).caixa(2.2, 1.3, 2.2, [escura, clara], 0, alto + 0.85, 0).caixa(2.4, 0.22, 2.4, clara, 0, alto + 1.55, 0);
  for (let l = 0; l < 4; l++) e.em(0, 0, 0, l * MEIA, 1, b => { for (const x of l % 2 ? [0] : [-0.5, 0, 0.5]) b.caixa(0.34, 0.95, 0.06, '#4a4030', x, alto + 0.68, 1.11); });
  return e.fim({ flatShading: true });
}

// Cabeça colossal de pedra, com capacete. Frente para +Z.
function cabecaDePedra() {
  const e = escultura(), p = '#8b8279', p2 = '#a39a8f', esc = '#5d564f';
  e.esf(0.78, [p, p2], 0, 0.78, 0, 1, 1.02, 0.92).esf(0.8, p, 0, 1.12, -0.06, 1.0, 0.62, 0.95);
  e.anel(0.76, 0.075, p2, 0, 1.12, 0.0, MEIA - 0.08, 0, TAU, 28);
  for (const x of [-0.4, 0, 0.4]) e.caixa(0.2, 0.2, 0.08, p2, x, 1.32, 0.62 - Math.abs(x) * 0.28, x * 0.7);
  for (const s of [-1, 1]) {
    e.caixa(0.1, 0.62, 0.3, p2, s * 0.77, 0.78, 0.02).cil(0.1, 0.1, 0.1, p, s * 0.83, 0.5, 0.02, 12, 0, MEIA);
    e.esf(0.13, p2, s * 0.27, 0.92, 0.64, 1.25, 0.6, 0.5).esf(0.055, esc, s * 0.27, 0.92, 0.715, 1.2, 0.7, 0.3).caixa(0.3, 0.07, 0.12, p, s * 0.27, 1.03, 0.66, s * 0.3);
  }
  e.esf(0.17, p2, 0, 0.76, 0.72, 1.25, 0.75, 0.65).caixa(0.14, 0.22, 0.14, p2, 0, 0.9, 0.7);
  e.esf(0.2, p2, 0, 0.5, 0.66, 1.45, 0.32, 0.55).esf(0.2, p2, 0, 0.41, 0.64, 1.3, 0.34, 0.55).caixa(0.46, 0.02, 0.06, esc, 0, 0.455, 0.76);
  for (const [x, z, r] of [[0.95, 0.35, 0.2], [-1.0, 0.1, 0.26], [0.7, -0.65, 0.24]]) e.pedra(r, p2, x, r * 0.5, z, 0.7, x * 4);
  return e.fim();
}

// Coluna da Vitória Alada: 14 m, com a figura dourada de asas abertas.
function anjo() {
  const e = escultura({ longe: true }), pd = '#e9e1d0', ouro = '#f0b93a';
  for (let i = 0; i < 4; i++) e.cil(4.2 - i * 0.7, 4.4 - i * 0.7, 0.4, i % 2 ? '#cfc6b2' : pd, 0, 0.2 + i * 0.4, 0, 28);
  e.caixa(2.0, 1.8, 2.0, pd, 0, 2.5, 0).caixa(2.3, 0.2, 2.3, '#cfc6b2', 0, 3.5, 0);
  for (let l = 0; l < 4; l++) { const a = l * MEIA + MEIA / 2; e.caixa(0.7, 1.0, 0.7, pd, Math.cos(a) * 2.4, 2.1, Math.sin(a) * 2.4).esf(0.34, '#8d7a55', Math.cos(a) * 2.4, 2.9, Math.sin(a) * 2.4, 1, 1.4, 1); }
  e.cil(0.55, 0.7, 8.2, [pd, '#fbf5e8'], 0, 7.6, 0, 16);
  for (const y of [5.4, 7.6, 9.8]) e.anel(0.66, 0.1, ouro, 0, y, 0);
  e.cil(1.0, 0.6, 0.6, pd, 0, 11.9, 0, 16).caixa(1.6, 0.2, 1.6, '#cfc6b2', 0, 12.3, 0).esf(0.34, ouro, 0, 12.7, 0);
  e.cone(0.42, 1.5, ouro, 0, 13.7, 0, 10).esf(0.34, ouro, 0, 14.4, 0, 0.8, 1, 0.65).esf(0.2, ouro, 0, 14.95, 0);
  e.vara([0.25, 14.6, 0], [0.75, 15.5, 0.2], 0.07, ouro).anel(0.2, 0.05, ouro, 0.8, 15.65, 0.2, 0).vara([-0.25, 14.5, 0], [-0.7, 14.0, 0.25], 0.07, ouro);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) e.vara([s * 0.12, 14.5 - i * 0.07, -0.2], [s * (1.5 - i * 0.16), 15.5 - i * 0.42, -0.6], 0.13, i % 2 ? '#f7cf62' : ouro, 0.04);
  return e.fim({ roughness: 0.6 });
}

// Palácio de mármore com as três cúpulas alaranjadas.
function palacio() {
  const e = escultura({ longe: true }), mar = '#f3ece0', som = '#d9cfbf', jan = '#6d5f58', cup = '#e08a2c';
  e.caixa(24, 0.8, 12, som, 0, 0.4, 0).caixa(22, 5.4, 9.4, [som, mar], 0, 3.5, 0).caixa(22.6, 0.5, 10, mar, 0, 6.4, 0);
  e.caixa(8.6, 7.4, 10.6, [som, mar], 0, 4.5, 0).caixa(9, 0.5, 11, mar, 0, 8.3, 0);
  for (const x of [-9.6, 9.6]) e.caixa(3, 6.6, 10.4, [som, mar], x, 4.1, 0).caixa(3.4, 0.4, 10.8, mar, x, 7.5, 0).esf(1.5, cup, x, 7.7, 0, 1, 0.9, 1);
  for (let i = -3; i <= 3; i++) if (Math.abs(i) > 1) e.caixa(1.0, 2.6, 0.2, jan, i * 2.15 + Math.sign(i) * 0.2, 3.6, 4.72).cil(0.17, 0.2, 4.4, mar, i * 2.15 + Math.sign(i) * 1.2, 3.4, 4.9, 8);
  for (const x of [-2.6, 0, 2.6]) e.caixa(1.5, 3.4, 0.2, jan, x, 2.9, 5.32).por(new THREE.CylinderGeometry(0.75, 0.75, 0.2, 14), jan, x, 4.6, 5.32, MEIA);
  for (const x of [-3.9, -1.3, 1.3, 3.9]) e.cil(0.24, 0.28, 5.6, mar, x, 3.7, 5.7, 10);
  e.por(new THREE.SphereGeometry(3.6, 18, 8, 0, Math.PI), '#efe6d6', 0, 6.6, 5.0, -MEIA, 0, 0, 1, 0.22, 0.42);
  e.cil(3.1, 3.4, 1.3, mar, 0, 9.0, -0.5, 20).esf(3.2, cup, 0, 9.6, -0.5, 1, 0.92, 1);
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; e.por(new THREE.TorusGeometry(3.2, 0.08, 5, 14, MEIA), '#f6d9a8', 0, 9.6, -0.5, 0, a, 0, 1.01, 0.94, 1.01); }
  e.cil(0.7, 0.9, 0.9, mar, 0, 12.8, -0.5, 12).esf(0.7, cup, 0, 13.3, -0.5).cil(0.05, 0.08, 1.4, '#8d7a55', 0, 14.4, -0.5, 6);
  return e.fim();
}

// Morro de casinhas coloridas em volta de uma igreja amarela de cúpula vermelha.
function casario(altura, r, jan) {
  const e = escultura({ longe: true }), cs = ['#f0c23c', '#e8674a', '#5bb7c9', '#f2a7b5', '#7fb35a', '#efe3c4', '#d9583f', '#8a6fc0', '#f29a4a', '#4f8fc9'];
  for (let l = 0; l < 8; l++) for (let i = 0; i < 11; i++) {
    const x = 20 + l * 3.4 + r() * 1.2, z = -17 + i * 3.3 + r() * 1.2;
    if (Math.hypot(x - 29.5, z - 1) < 5.2 || r() < 0.08) continue;
    const w = 2.1 + r() * 1.1, h = 2.2 + r() * 1.8, d = 2.1 + r() * 0.9, y = altura(x, z) - 0.6, cor = cs[Math.floor(r() * cs.length)];
    const giro = -MEIA + (r() - 0.5) * 0.3;
    e.em(x, y, z, giro, 1, b => {
      b.caixa(w, h, d, cor, 0, h / 2, 0).caixa(w + 0.16, 0.16, d + 0.16, r() < 0.5 ? CREME : '#b8553a', 0, h, 0);
      const n = Math.floor(w / 0.95);
      for (let a = 0; a < 2; a++) for (let q = 0; q < n; q++) (b.caixa(0.42, a || q ? 0.55 : 1.0, 0.08, a || q ? '#4a4a5c' : '#6b4630', (q - (n - 1) / 2) * 0.9, (a ? h * 0.72 : a || q ? h * 0.36 + 0.2 : 1.0), d / 2 + 0.02), (a || q) && r() < 0.55 && jan.em(x, y, z, giro, 1, v => v.caixa(0.4, 0.53, 0.03, '#5a5a6c', (q - (n - 1) / 2) * 0.9, a ? h * 0.72 : h * 0.36 + 0.2, d / 2 + 0.055)), b).caixa(0.54, 0.07, 0.12, CREME, (q - (n - 1) / 2) * 0.9, (a ? h * 0.72 + 0.32 : q ? h * 0.36 + 0.52 : 1.55), d / 2 + 0.03);
    });
  }
  e.em(29.5, altura(29.5, 1) - 0.4, 1, -MEIA, 1.05, b => {
    b.caixa(5, 5.4, 8, ['#e8b22e', '#f6cf5a'], 0, 2.7, -0.5).caixa(5.3, 0.4, 8.3, CREME, 0, 5.4, -0.5);
    b.cil(2.0, 2.2, 1.3, '#f6cf5a', 0, 6.2, -2, 16).esf(2.05, '#c8402f', 0, 6.8, -2, 1, 1, 1).cil(0.3, 0.4, 0.8, CREME, 0, 9.0, -2, 8).cone(0.3, 0.7, '#c8402f', 0, 9.7, -2, 8);
    for (const s of [-1, 1]) b.caixa(1.3, 8.2, 1.3, ['#e8b22e', '#f6cf5a'], s * 2.2, 4.1, 3.7).caixa(1.5, 0.25, 1.5, CREME, s * 2.2, 6.3, 3.7).caixa(0.5, 1.1, 1.4, '#4a4a5c', s * 2.2, 7.2, 3.7).cone(0.85, 1.5, '#c8402f', s * 2.2, 8.95, 3.7, 8);
    b.caixa(1.3, 2.4, 0.2, '#5c3f27', 0, 1.2, 3.55).cil(0.6, 0.6, 0.2, '#4a4a5c', 0, 4.0, 3.56, 14, MEIA);
  });
  return e.fim();
}

// Trajinera: barco chato de Xochimilco, com teto e o arco de flores na frente. Comprido no eixo x; convés em y = 0,1.
function trajinera(nome, cor, cor2, r) {
  const g = new THREE.Group(), e = escultura();
  e.caixa(3.3, 0.26, 1.24, cor, 0, 0, 0).caixa(3.4, 0.06, 1.32, cor2, 0, 0.13, 0).caixa(3.1, 0.03, 1.06, '#c99a62', 0, 0.145, 0);
  for (const s of [-1, 1]) e.caixa(0.5, 0.22, 1.1, cor, s * 1.78, 0.07, 0, 0, 0, s * 0.35);
  for (const x of [-1.25, 1.25]) for (const z of [-0.52, 0.52]) e.cil(0.03, 0.03, 1.35, cor2, x, 0.82, z, 8);
  e.caixa(2.8, 0.07, 1.34, cor2, 0, 1.52, 0).caixa(2.6, 0.06, 1.2, cor, 0, 1.58, 0);
  // Mesa comprida e bancos
  e.caixa(1.8, 0.05, 0.3, AMAR, 0, 0.6, -0.12).cil(0.03, 0.03, 0.44, cor, -0.6, 0.38, -0.12, 6).cil(0.03, 0.03, 0.44, cor, 0.6, 0.38, -0.12, 6);
  for (const z of [-0.44, 0.24]) e.caixa(1.9, 0.05, 0.22, ROSA, 0, 0.42, z).caixa(0.06, 0.26, 0.18, cor, -0.8, 0.28, z).caixa(0.06, 0.26, 0.18, cor, 0.8, 0.28, z);
  // Arco pintado na borda do teto, virado para a margem, coberto de flores
  const n = 15;
  for (let i = 0; i < n; i++) {
    const a = i / (n - 1) * Math.PI, x = -Math.cos(a) * 1.3, y = 1.5 + Math.sin(a) * 0.62;
    e.bolota(0.1, FESTA[i % 6], x, y, 0.66, 1, 1, 0.6).bolota(0.055, i % 2 ? AMAR : CREME, x * 0.98, y + 0.01, 0.73);
  }
  e.por(new THREE.CircleGeometry(1.24, 22, 0, Math.PI), cor2, 0, 1.5, 0.64, 0, 0, 0, 1, 0.48, 1);
  g.add(e.fim({ side: THREE.DoubleSide }));
  const pl = letreiro(1.5, 0.34, cor, [[nome, AMAR, 0.78, 0.55]]);
  pl.position.set(0, 1.74, 0.655);
  g.add(pl);
  return g;
}

// ── Estação de treino: ringue de luta livre
function ringue(g, o) {
  const { w, d } = o, e = escultura(), HL = [0.42, 0.68, 0.94], a = w / 2 - 0.12, c = d / 2 - 0.12;
  e.caixa(w, 0.7, d, AZUL, 0, -0.36, 0).caixa(w + 0.08, 0.07, d + 0.08, VERM, 0, -0.02, 0);
  for (const x of [-a, a]) for (const z of [-c, c]) {
    e.cil(0.05, 0.055, 1.12, '#d9dde3', x, 0.55, z, 10).esf(0.075, AMAR, x, 1.14, z);
    for (const y of HL) e.caixa(0.15, 0.14, 0.15, x * z > 0 ? VERM : AZUL, x * 0.97, y, z * 0.97, MEIA / 2);
  }
  // Cordas em três lados: o da mesa fica aberto para entrar.
  HL.forEach((y, i) => {
    const cor = ['#ffffff', VERM, '#ffffff'][i];
    e.vara([a, y, -c], [a, y, c], 0.018, cor);
    for (const z of [-c, c]) e.vara([-a, y, z], [a, y, z], 0.018, cor);
  });
  e.caixa(0.4, 0.12, 1.0, AMAR, -w / 2 - 0.24, -0.16, 0);
  // Troféu e máscaras penduradas do lado de fora
  g.add(e.fim());
  const lona = pintura(512, 512, (x, W) => {
    x.fillStyle = '#f3ead6'; x.fillRect(0, 0, W, W);
    x.strokeStyle = VERM; x.lineWidth = 14; x.strokeRect(24, 24, W - 48, W - 48);
    x.translate(W / 2, W / 2);
    for (let i = 0; i < 16; i++) { x.rotate(TAU / 16); x.fillStyle = i % 2 ? AMAR : ROSA; x.beginPath(); x.moveTo(-26, 74); x.lineTo(0, 150); x.lineTo(26, 74); x.fill(); }
    x.fillStyle = TURQ; x.beginPath(); x.arc(0, 0, 78, 0, TAU); x.fill();
    x.fillStyle = CREME; x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? 24 : 58, b = i / 10 * TAU - MEIA; x[i ? 'lineTo' : 'moveTo'](Math.cos(b) * q, Math.sin(b) * q); } x.fill();
  });
  const piso = malha(new THREE.PlaneGeometry(w - 0.1, d - 0.1), M('#ffffff', { map: lona, roughness: 0.95 }), 0, 0.018, 0, false);
  piso.rotation.set(-MEIA, 0, MEIA);
  g.add(piso);
  // Boneco de treino: saco de pancada mascarado, num pé de mola.
  const XB = -0.62, ZB = -1.15, boneco = new THREE.Group(), bn = escultura();
  bn.cil(0.17, 0.2, 0.62, [ROXO, VERM], 0, 0.52, 0, 16).anel(0.185, 0.02, AMAR, 0, 0.42, 0).esf(0.17, TURQ, 0, 0.96, 0, 1, 1.1, 1);
  for (const s of [-1, 1]) bn.esf(0.05, CREME, 0.13, 1.0, s * 0.07, 0.6, 0.8, 1.1).esf(0.022, '#1d1b1f', 0.165, 1.0, s * 0.07);
  bn.esf(0.045, CREME, 0.14, 0.89, 0, 0.6, 0.5, 1.6).caixa(0.12, 0.04, 0.02, AMAR, 0.05, 1.13, 0);
  boneco.position.set(XB, 0.02, ZB);
  g.add(malha(cil(0.24, 0.27, 0.08, 18), M('#3a3f4b'), XB, 0.05, ZB), malha(cil(0.035, 0.035, 0.24, 8), M('#8f98a3', { metalness: 0.5 }), XB, 0.17, ZB));
  boneco.add(bn.fim());
  g.add(boneco);
  // Barril de levantar
  const XT = 0.05, ZT = 0.05, CHAO = [XT - 0.34, 0.15, ZT], bt = escultura();
  bt.cil(0.13, 0.13, 0.62, '#b07a45', 0, 0, 0, 14, 0, MEIA);
  for (const x of [-0.2, 0, 0.2]) bt.por(new THREE.TorusGeometry(0.133, 0.012, 6, 18), '#5b6472', x, 0, 0, 0, MEIA);
  const barril = bt.fim();
  barril.rotation.y = MEIA;
  barril.position.set(...CHAO);
  g.add(barril);
  const pista = o.pista;
  return {
    nome: 'Ringue de luta livre', caixa: [w, 1.3, d, 0, 0.65, 0], marca: [0, 1.75, 0],
    etapas: [
      { pos: [XB + 0.52, ZB], rot: -MEIA, gesto: 'kata' },
      { pos: [XT, ZT], rot: -MEIA, gesto: 'tora' },
      { pos: [-0.35, 1.2], rot: -1.2, gesto: 'shiko' },
      { pos: pista[0], circuito: pista, mundo: true }
    ],
    animar(t, dt, uso) {
      const s = uso[0] ? uso[0].sinal : 0;
      boneco.rotation.z = mover(boneco.rotation.z, s * 0.42 + Math.sin(t * 9) * 0.03 * (uso[0] ? 1 : 0), dt, 12);
      const l = uso[1];
      if (l) barril.position.set((l.d.x + l.e.x) / 2 - 0.03, (l.d.y + l.e.y) / 2 - 0.02, (l.d.z + l.e.z) / 2);
      else barril.position.set(...CHAO);
    }
  };
}

function criar() {
  const g = new THREE.Group(), r = rng(521), LAGO = { x: 11, z: -13, rx: 9, rz: 5.5 }, OLMECA = [-8.3, -4.1], PIR = [-13, -21];
  g.add(ceu('#1f86d8', '#bfe8f2', '#d9b878', 190));
  const noLago = (x, z) => Math.hypot((x - LAGO.x) / LAGO.rx, (z - LAGO.z) / LAGO.rz);
  const altura = (x, z) => {
    const d = Math.hypot(x, z);
    let h = suave(6, 17, d) * (Math.sin(x * 0.12 + 0.6) * Math.cos(z * 0.1) * 0.9 + Math.sin(x * 0.29 + 1.3) * 0.3 + Math.cos(z * 0.25) * 0.3) + suave(40, 85, d) * 5;
    h = THREE.MathUtils.lerp(h, 0.1, 1 - suave(7, 11, Math.hypot(x - PIR[0], z - PIR[1])));   // a pirâmide fica no plano
    h += suave(16, 44, x) * suave(27, 12, Math.abs(z + 1)) * 13;                                 // o morro das casas
    const l = noLago(x, z);
    return l < 1.25 ? THREE.MathUtils.lerp(-0.6, h, suave(0.85, 1.25, l)) : h;
  };
  const c1 = new THREE.Color('#dcb377'), c2 = new THREE.Color('#cb9a5c'), c3 = new THREE.Color('#9fb05c'), c4 = new THREE.Color('#7fa350');
  const chao = terreno(altura, (x, z, y, c) => {
    c.copy(c1).lerp(c2, 0.5 + 0.5 * Math.sin(x * 0.4 + Math.cos(z * 0.3) * 2)).lerp(c3, Math.max(0, Math.sin(x * 0.17 + 2) * Math.cos(z * 0.21)) * 0.95 * suave(6, 14, Math.hypot(x, z)));
    c.lerp(c4, 1 - suave(1.1, 1.9, noLago(x, z)));
  });
  g.add(chao.malha);

  // Praça: mosaico de sol com uma barra de gregas em volta
  g.add(pisoRedondo(3.05, pintura(1024, 1024, (x, W) => {
    x.translate(W / 2, W / 2);
    const disco = (R, c) => { x.fillStyle = c; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.fill(); };
    disco(508, '#b5563a'); disco(494, '#f0dcb0'); disco(474, '#c9694a');
    for (let i = 0; i < 30; i++) {                        // gregas em degrau
      x.save(); x.rotate(i / 30 * TAU);
      x.fillStyle = i % 2 ? '#1fa8a0' : '#f0dcb0';
      for (const [a, b, w, h] of [[-42, 396, 84, 13], [-42, 409, 13, 50], [-20, 446, 50, 13], [17, 422, 13, 30], [-14, 422, 44, 11]]) x.fillRect(a, b, w, h);
      x.restore();
    }
    disco(388, '#f0dcb0'); disco(378, '#e2a05a');
    for (let k = 0; k < 2; k++) for (let i = 0; i < 24; i++) { x.save(); x.rotate((i + k * 0.5) / 24 * TAU); x.fillStyle = k ? '#c9543a' : '#f6cf5a'; x.beginPath(); x.moveTo(-34 + k * 8, 232); x.lineTo(0, 366 - k * 34); x.lineTo(34 - k * 8, 232); x.fill(); x.restore(); }
    disco(246, '#1f8f8a'); disco(234, '#f0dcb0'); disco(222, '#c9694a');
    x.globalAlpha = 0.16; x.strokeStyle = '#6b3a26'; x.lineWidth = 3;          // juntas dos ladrilhos
    for (let R = 30; R < 508; R += 26) { x.beginPath(); x.arc(0, 0, R, 0, TAU); x.stroke(); }
    for (let i = 0; i < 72; i++) { const a = i / 72 * TAU; x.beginPath(); x.moveTo(Math.cos(a) * 200, Math.sin(a) * 200); x.lineTo(Math.cos(a) * 506, Math.sin(a) * 506); x.stroke(); }
  })));

  // Canal com as trajineras
  const agua = criarAgua({
    chao: { geo: chao.geo, area: [LAGO.x - LAGO.rx * 1.2, LAGO.z - LAGO.rz * 1.2, LAGO.x + LAGO.rx * 1.2, LAGO.z + LAGO.rz * 1.2] }, raso: '#bfe3b8', meio: '#5fae9a', fundo: '#2f7f7c',
    borda: `(1.13 - length((p - vec2(${LAGO.x}.0, ${LAGO.z}.0)) / vec2(${LAGO.rx.toFixed(1)}, ${LAGO.rz.toFixed(1)}))) * 0.9`
  });
  const lago = malha(new THREE.CircleGeometry(1, 40), agua.material, LAGO.x, -0.12, LAGO.z, false);
  lago.rotation.x = -MEIA;
  lago.scale.set(LAGO.rx * 1.15, LAGO.rz * 1.15, 1);
  g.add(lago);
  const barcos = [[9.2, -9.05, 0, 'LUPITA', VERM, AMAR, 0], [12.4, -12.4, 0.35, 'XÓCHITL', ROXO, ROSA, 1], [7.2, -14.4, -0.4, 'FRIDA', TURQ, LARA, 1]].map(([x, z, ry, nome, a, b, anda], i) => {
    const t = trajinera(nome, a, b, r);
    t.userData.passa = i > 0;
    pousar(g, t, x, 0, z, ry);
    return { t, x, z, ry, anda, i };
  });

  // Monumentos
  const est = m => { m.userData.semSombra = true; m.receiveShadow = false; return m; };
  pousar(g, est(piramide()), PIR[0], altura(...PIR) - 0.1, PIR[1], 0.55);
  pousar(g, est(anjo()), 15.5, altura(15.5, -29) - 0.2, -29, -0.3, 1.15);
  pousar(g, est(palacio()), 5, altura(5, -64) - 0.5, -64, -0.08, 1.15);
  const jan = janelas();
  g.add(est(casario(altura, r, jan)));
  jan.em(5, altura(5, -64) - 0.5, -64, -0.08, 1.15, b => { for (const x of [-2.6, 0, 2.6]) b.caixa(1.4, 3.3, 0.05, '#6d5f58', x, 2.9, 5.45); for (let i = -3; i <= 3; i++) if (Math.abs(i) > 1) b.caixa(0.95, 2.5, 0.05, '#6d5f58', i * 2.15 + Math.sign(i) * 0.2, 3.6, 4.85); });
  const acende = jan.acender(g);
  pousar(g, cabecaDePedra(), OLMECA[0], altura(...OLMECA) - 0.06, OLMECA[1], Math.atan2(-OLMECA[0], -OLMECA[1] + 1), 1.15);

  // Vulcões: um com neve e fumaça, outro deitado como uma mulher dormindo
  const vulcao = (perfil, neve, x, z, sx) => {
    const geo = new THREE.LatheGeometry(perfil.map(p => new THREE.Vector2(...p)), 30), p = geo.attributes.position, cs = new Float32Array(p.count * 3), c = new THREE.Color(), topo = new THREE.Color('#ffffff'), rocha = new THREE.Color('#8a78a0'), pe = new THREE.Color('#c79a86');
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)); if (y > neve + Math.sin(a * 6) * 2.2) c.copy(topo); else c.copy(pe).lerp(rocha, Math.min(1, y / 20)); cs.set([c.r, c.g, c.b], i * 3); }
    geo.setAttribute('color', new THREE.BufferAttribute(cs, 3));
    const m = new THREE.Mesh(geo, M('#ffffff', { vertexColors: true, roughness: 1, fog: false, side: THREE.DoubleSide }));
    m.position.set(x, 0, z);
    m.scale.x = sx;
    g.add(m);
  };
  vulcao([[0.1, 36], [3, 37], [6, 35.5], [13, 25], [23, 13], [36, 5], [54, 0]], 27, -34, -126, 1);
  vulcao([[0.1, 25], [5, 24.6], [12, 19], [22, 11], [34, 4.5], [50, 0]], 20, 34, -130, 1.9);
  const pluma = vapor(g, 6, -34, 37, -126, { alto: 26, r: 6, forca: 0.55, vel: 0.03, abre: 3 });

  // Cactos, agaves e nopais: tudo numa malha só
  const livre = (x, z) => noLago(x, z) > 1.35 && !noCaminho(x, z) && Math.hypot(x - 2.4, z + 7.4) > 3.4 && Math.hypot(x - PIR[0], z - PIR[1]) > 9.5 && Math.hypot(x - OLMECA[0], z - OLMECA[1]) > 2.2 && Math.hypot(x - 7.3, z - 5.9) > 3.6 && Math.hypot(x - 6.9, z + 1.2) > 2 && Math.hypot(x + 6.4, z + 8.6) > 1.8 && !(x > 18 && Math.abs(z) < 20);
  const veg = escultura();
  let postos = 0;
  for (let i = 0; i < 90 && postos < 46; i++) {
    const a = r() * TAU, d = 9.4 + r() * 21, x = Math.cos(a) * d, z = Math.sin(a) * d, tipo = r();
    if (!livre(x, z)) continue;
    postos++;
    veg.em(x, altura(x, z) - 0.05, z, r() * TAU, 0.85 + r() * 0.6, b => {
      const v = tipo < 0.5 ? '#4f8f4a' : '#5f9a52', v2 = '#7db561';
      if (tipo < 0.36) {            // cacto de braços
        const h = 1.9 + r() * 1.2;
        b.cil(0.17, 0.2, h, [v, v2], 0, h / 2, 0, 9).esf(0.17, v2, 0, h, 0).esf(0.06, ROSA, 0, h + 0.17, 0);
        for (const s of [-1, 1]) { const y = h * (0.45 + r() * 0.2), q = 0.5 + r() * 0.5; b.cil(0.1, 0.1, 0.36, v, s * 0.27, y, 0, 8, 0, MEIA).esf(0.11, v, s * 0.45, y, 0).cil(0.1, 0.11, q, [v, v2], s * 0.45, y + q / 2, 0, 8).esf(0.1, v2, s * 0.45, y + q, 0); }
      } else if (tipo < 0.72) {     // agave azul
        for (let k = 0; k < 15; k++) { const w = k * 2.4, inc = 0.35 + (k / 15) * 0.85; b.em(0, 0, 0, w, 1, q => q.vara([0, 0.05, 0.05], [0, Math.cos(inc) * 0.75, Math.sin(inc) * 0.75], 0.055, k % 2 ? '#6aa5a0' : '#7fb8ae', 0.006, 5)); }
      } else {                      // nopal de raquetes
        for (const [x1, y1, s, t] of [[0, 0.35, 0.34, 0], [-0.25, 0.82, 0.26, 0.4], [0.24, 0.86, 0.28, -0.4], [-0.05, 1.02, 0.22, 0.1], [0.42, 1.22, 0.18, -0.6]]) b.por(new THREE.SphereGeometry(s, 10, 8), y1 > 0.8 ? v2 : v, x1, y1, 0, 0, 0, t, 0.82, 1.15, 0.28);
        for (const [x1, y1] of [[-0.35, 1.1], [0.2, 1.18], [0.5, 1.42]]) b.esf(0.05, VERM, x1, y1, 0);
      }
    });
  }
  for (let i = 0; i < 26; i++) { const a = r() * TAU, d = 8.6 + r() * 16, x = Math.cos(a) * d, z = Math.sin(a) * d; if (livre(x, z)) veg.pedra(0.16 + r() * 0.3, i % 2 ? '#b8936a' : '#a37f5c', x, altura(x, z) + 0.05, z, 0.6, r() * 6); }
  g.add(veg.fim({ flatShading: true }));

  // Papel picado: do varal atrás do sofá até os mastros da praça
  const ALTO = 2.75, mastros = [[-5.6, -4.9], [0.35, -7.2], [5.7, -4.6], [-5.9, 3.9]], ms = escultura();
  for (const [x, z] of mastros) ms.em(x, altura(x, z), z, 0, 1, b => b.cil(0.045, 0.06, ALTO + 0.1, ROSA, 0, ALTO / 2, 0, 10).esf(0.085, AMAR, 0, ALTO + 0.12, 0).cil(0.13, 0.16, 0.16, TURQ, 0, 0.08, 0, 12));
  g.add(ms.fim());
  const pt = i => [mastros[i][0], altura(...mastros[i]) + ALTO, mastros[i][1]];
  const furos = pintura(128, 160, (x, W, H) => {
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H - 20);
    for (let i = 0; i < 8; i++) { x.beginPath(); x.arc(8 + i * 16, H - 20, 8, 0, Math.PI); x.fill(); }
    x.globalCompositeOperation = 'destination-out';
    const c = (a, b, q) => { x.beginPath(); x.arc(a, b, q, 0, TAU); x.fill(); };
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; x.save(); x.translate(64 + Math.cos(a) * 25, 66 + Math.sin(a) * 25); x.rotate(a); x.beginPath(); x.ellipse(0, 0, 14, 6, 0, 0, TAU); x.fill(); x.restore(); }
    c(64, 66, 8);
    for (const [a, b] of [[20, 24], [108, 24], [20, 112], [108, 112]]) { c(a, b, 7); c(a + (a < 64 ? 13 : -13), b, 4); c(a, b + (b < 64 ? 13 : -13), 4); }
    for (let i = 0; i < 6; i++) c(19 + i * 18, 134, 4);
  });
  const papel = bandeirolas([[pt(0), pt(1)], [pt(1), pt(2)], [pt(3), pt(0)]], furos, FESTA);
  g.add(papel.grupo);

  // ── Objetos da praça
  const { reg, qd, ls, dc, tl } = basico(g, altura, 'mexico', { quadro: { moldura: '#6b4630', suporte: TURQ, fundo: '#fff4dc', tinta: '#8a2f4f', feito: VERM }, tipoQuadro: 'postes', lousa: '#7a4e31', telao: 'praia' });
  const gel = barraca();
  pousar(g, gel.grupo, -4.5, 0, 0.05, MEIA);
  const gr = arara();
  pousar(g, gr.grupo, 4.55, 0, 1.3, -MEIA);

  // Comal: fogareiro de barro com as tortilhas, o pilão de pedra e a masa
  const cm = escultura();
  cm.cil(0.3, 0.24, 0.3, ['#9a4a30', '#c9694a'], 0, 0.15, 0, 18).cil(0.36, 0.33, 0.04, '#4a4038', 0, 0.33, 0, 22);
  cm.cil(0.34, 0.34, 0.05, '#8a5a3b', -0.52, 0.26, 0.42, 18);
  for (let i = 0; i < 3; i++) cm.cil(0.03, 0.03, 0.24, '#6b4630', -0.52 + Math.cos(i * 2.1) * 0.24, 0.12, 0.42 + Math.sin(i * 2.1) * 0.24, 6);
  cm.cil(0.13, 0.09, 0.1, '#6f6a66', -0.62, 0.34, 0.36, 12).cil(0.105, 0.105, 0.01, '#7fb04a', -0.62, 0.385, 0.36, 12).vara([-0.6, 0.38, 0.36], [-0.52, 0.5, 0.3], 0.02, '#5b5652', 0.028).esf(0.07, '#f1d79a', -0.38, 0.32, 0.5, 1, 0.8, 1).esf(0.055, '#f1d79a', -0.48, 0.31, 0.58, 1, 0.8, 1);
  const comal = new THREE.Group();
  comal.position.set(-1.75, 0, 2.8);
  comal.add(cm.fim());
  const tort = [[-0.12, 0.08], [0.13, 0.1], [0, -0.14]].map(([x, z]) => { const m = malha(cil(0.105, 0.105, 0.014, 18), M('#f0cf82', { roughness: 0.9 }), x, 0.36, z); comal.add(m); return m; });
  const brasa = M('#ff7a3d', { emissive: '#ff5a1f', emissiveIntensity: 1.6 });
  comal.add(gira(malha(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 12, 1, false, 0, Math.PI), brasa, 0.2, 0.1, 0.17, false), 0, 0.85, MEIA));
  const vap = vapor(comal, 4, 0, 0.42, 0, { alto: 0.8 });
  g.add(comal);
  const luzBrasa = new THREE.PointLight('#ff9a4d', 5, 8, 1.8);
  luzBrasa.position.set(-1.75, 0.7, 2.8);
  g.add(luzBrasa);

  // Banco de azulejos
  const bc = escultura(), azul = [AZUL, AMAR, TURQ, VERM];
  bc.caixa(1.7, 0.4, 0.46, CREME, 0, 0.21, 0).caixa(1.78, 0.07, 0.52, '#c9694a', 0, 0.43, 0).caixa(1.74, 0.06, 0.5, '#c9694a', 0, 0.03, 0);
  for (const f of [-1, 1]) for (let i = 0; i < 6; i++) bc.caixa(0.22, 0.22, 0.02, '#ffffff', -0.68 + i * 0.272, 0.235, f * 0.232).por(new THREE.BoxGeometry(0.11, 0.11, 0.02), azul[i % 4], -0.68 + i * 0.272, 0.235, f * 0.238, 0, 0, MEIA / 2).esf(0.026, azul[(i + 1) % 4], -0.68 + i * 0.272, 0.235, f * 0.248, 1, 1, 0.4);
  pousar(g, bc.fim(), 1.11, 0, 4.15, 0.265);

  // Mariachis no palquinho
  const PALCO = [-3.8, -3.75], pq = escultura();
  pq.cil(0.98, 1.04, 0.12, ['#8a2f4f', ROSA], 0, 0.06, 0, 28).cil(0.94, 0.94, 0.015, '#c99a62', 0, 0.125, 0, 28);
  for (let i = 0; i < 16; i++) pq.esf(0.035, i % 2 ? AMAR : CREME, Math.cos(i / 16 * TAU) * 1.02, 0.1, Math.sin(i / 16 * TAU) * 1.02);
  pousar(g, pq.fim(), PALCO[0], 0, PALCO[1]);
  const traje = (o) => Object.assign({ olhos: 'feliz', corOlhos: '#3a2a1c', camisa: '#23232a', calca: '#23232a', traje: 'tr_smoking', acessorio: 'nenhum' }, o);
  const rotP = Math.atan2(-PALCO[0], -PALCO[1]);
  const musicos = [
    [traje({ pele: '#b9784e', cabelo: 'curto', corCabelo: '#1f1b1b', barba: 'guidao', altura: 0.2 }), 0.42, 'trompete'],
    [traje({ pele: '#d9a27a', cabelo: 'longo', corCabelo: '#2a1a12', olhos: 'cilios', maquiagem: 'batom', camisa: '#8a1f3a', calca: '#8a1f3a' }), -0.42, 'ukulele']
  ].map(([char, lado, inst]) => {
    const x = PALCO[0] + Math.cos(rotP) * lado, z = PALCO[1] - Math.sin(rotP) * lado;
    const m = morador(g, altura, { char, x, z, rot: rotP - lado * 0.5, y: 0.13, st: { base: 'pe', gesto: inst }, bloqueio: 0.42 });
    const ch = escultura();
    sombreiro(ch, 0, 0.17, -0.01, lado > 0 ? '#2b2622' : '#8a1f3a', AMAR, 1.55);
    m.p.cabeca.add(ch.fim({ side: THREE.DoubleSide }));
    const it = criarItem(inst), u = it.userData;
    (u.onde === 'frente' ? m.p.frente : u.onde === 'cabeca' ? m.p.cabeca : m.p.maoD).add(it);
    if (u.pos) it.position.set(...u.pos);
    it.rotation.set(u.incl || 0, 0, u.rolar || 0);
    m.item = u;
    return m;
  });

  // Piñata de sete pontas, pendurada no arco
  const PIN = [6.9, -1.2], RP = Math.atan2(-PIN[0], -PIN[1]), yPin = altura(...PIN), naPin = (l, f) => [PIN[0] + Math.cos(RP) * l + Math.sin(RP) * f, PIN[1] - Math.sin(RP) * l + Math.cos(RP) * f];
  const ar = escultura();
  for (const s of [-1, 1]) ar.cil(0.04, 0.055, 2.15, '#8a5a3b', s * 0.72, 1.07, 0, 9).caixa(0.12, 0.06, 0.62, '#6b4630', s * 0.72, 0.03, 0).vara([s * 0.72, 1.75, 0], [s * 0.42, 2.12, 0], 0.024, '#8a5a3b');
  ar.cil(0.036, 0.036, 1.7, '#8a5a3b', 0, 2.13, 0, 9, 0, MEIA);
  pousar(g, ar.fim(), PIN[0], yPin, PIN[1], RP);
  const pin = new THREE.Group(), pe = escultura();
  pin.rotation.order = 'YXZ';
  pin.rotation.y = RP;
  pin.position.set(PIN[0], yPin + 2.12, PIN[1]);
  pe.esf(0.2, ROSA, 0, -0.98, 0).cil(0.006, 0.006, 0.8, '#c9b98f', 0, -0.4, 0, 5);
  for (let i = 0; i < 7; i++) {
    const a = i / 6 * TAU, dir = i < 6 ? [Math.cos(a), Math.sin(a), 0] : [0, 0, 1], c = FESTA[i % 6];
    const P = k => [dir[0] * k, -0.98 + dir[1] * k, dir[2] * k];
    pe.vara(P(0.14), P(0.42), 0.1, c, 0.008, 10);
    for (const k of [0.2, 0.28]) pe.vara(P(k), P(k + 0.025), 0.1 - (k - 0.14) * 0.31, i % 2 ? AMAR : CREME, 0.095 - (k - 0.14) * 0.31, 10);
    pe.vara(P(0.41), P(0.5), 0.012, AMAR, 0.03, 5);
  }
  pin.add(pe.fim());
  g.add(pin);
  const balas = Array.from({ length: 9 }, (_, i) => { const b = malha(esf(0.028, 8, 6), M(FESTA[i % 6], { roughness: 0.4 }), 0, -9, 0); b.userData.passa = b.userData.semSombra = true; g.add(b); return b; });

  // Altar do Dia dos Mortos: três degraus, cravos-de-defunto, velas, caveirinhas de açúcar e pão
  const of = escultura();
  [[0.95, 0.24, 0.62, ROXO, 0.12, 0.08], [0.78, 0.24, 0.42, ROSA, 0.36, -0.02], [0.6, 0.24, 0.24, LARA, 0.6, -0.11]].forEach(([w, h, d, c, y, z]) => { of.caixa(w, h, d, c, 0, y, z); for (let i = 0; i < 6; i++) of.cone(w / 13, 0.1, CREME, (i - 2.5) * w / 6.2, y + 0.06, z + d / 2 + 0.006, 3, Math.PI); });
  for (let i = 0; i < 17; i++) { const a = i / 16 * Math.PI; of.bolota(0.075, i % 2 ? LARA : AMAR, -Math.cos(a) * 0.56, 0.62 + Math.sin(a) * 0.72, -0.2); }
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) of.bolota(0.07, i % 2 ? AMAR : LARA, s * 0.56, 0.08 + i * 0.125, -0.2);
  const caveira = (x, y, z, c) => of.esf(0.06, '#fbf7ef', x, y + 0.06, z).caixa(0.06, 0.035, 0.05, '#fbf7ef', x, y + 0.015, z + 0.02).esf(0.017, c, x - 0.022, y + 0.066, z + 0.05).esf(0.017, c, x + 0.022, y + 0.066, z + 0.05).esf(0.012, ROSA, x, y + 0.105, z + 0.04);
  caveira(-0.2, 0.72, -0.1, ROXO); caveira(0.2, 0.72, -0.1, TURQ); caveira(-0.3, 0.48, 0.1, VERM); caveira(0.3, 0.48, 0.1, AZUL);
  of.caixa(0.2, 0.26, 0.02, '#7a4e31', 0, 0.86, -0.14, 0, -0.12).caixa(0.15, 0.2, 0.022, '#f6e3bf', 0, 0.86, -0.137, 0, -0.12);
  of.esf(0.09, '#c9833f', 0, 0.5, 0.1, 1, 0.55, 1).vara([-0.07, 0.54, 0.1], [0.07, 0.54, 0.1], 0.016, '#e8c08a').vara([0, 0.54, 0.03], [0, 0.54, 0.17], 0.016, '#e8c08a');
  const VELAS = [[-0.38, 0.24, 0.3], [-0.14, 0.24, 0.32], [0.14, 0.24, 0.32], [0.38, 0.24, 0.3], [-0.1, 0.48, 0.14], [0.1, 0.48, 0.14]];
  VELAS.forEach(([x, y, z], i) => of.cil(0.022, 0.024, 0.1, FESTA[i], x, y + 0.05, z, 8));
  for (let i = 0; i < 12; i++) of.bolota(0.045, i % 2 ? LARA : AMAR, -0.55 + i * 0.1, 0.03, 0.46 + (i % 3) * 0.05);
  const oferenda = pousar(g, of.fim(), -4.05, 0, 3.95, Math.atan2(4.05, -3.95), 1.05);
  const mChama = acesa('#c9602a', { meia: 0.03, claro: '#ffeeb0', quente: '#ff6a1a' });
  mChama.userData.halo = { cor: '#ff8a3a', raio: 0.3, forca: 0.55 };
  const chamas = VELAS.map(([x, y, z]) => { const c = malha(esf(0.016, 8, 6), mChama, x, y + 0.125, z, false); oferenda.add(c); return c; });

  reg.add({ id: 'geladeira', nome: 'Barraca de tacos', pos: [-3.55, 0.1], olhar: [-5, 0.1], gesto: 'pegar', redor: [[0, 0], [-0.6, 0.7], [0.1, 1.4], [0.75, 0.75]], caixa: [0.9, 2.0, 1.5, -4.45, 1.0, 0.1] });
  reg.add({ id: 'guarda', nome: 'Ponchos e sombreiros', pos: [3.6, 1.3], olhar: [5, 1.3], gesto: 'vestir', caixa: [1.0, 1.9, 2.1, 4.55, 0.95, 1.35] });
  reg.add({ id: 'comal', nome: 'Fazer tortilhas no comal', pos: [-1.38, 2.2], olhar: [-1.75, 2.8], base: 'joelhos', gesto: 'aquecer', redor: [[0, 0], [0.85, -0.3], [0.9, 0.6], [1.5, 0.1]], caixa: [1.3, 0.9, 1.1, -1.95, 0.45, 2.95] });
  reg.add({ id: 'banco', nome: 'Sentar no banco de azulejos', pos: [1.11, 4.15], rot: -2.88, base: 'sentado', hip: 0.47, gesto: 'relaxar', caixa: [1.8, 0.6, 0.7, 1.11, 0.3, 4.15], marca: [1.11, 1.0, 4.15] });
  reg.add({ id: 'mariachi', nome: 'Dançar com os mariachis', pos: [-2.55, -2.55], olhar: PALCO, gesto: 'dancar', emote: ['♪', '#ffd166', 0.7], redor: [[0, 0], [-0.85, 0.1], [0.2, 0.95], [-0.8, 1.0]], caixa: [2.0, 1.7, 2.0, PALCO[0], 0.85, PALCO[1]], marca: [PALCO[0], 2.0, PALCO[1]] });
  reg.add({ id: 'pinata', nome: 'Bater na piñata', pos: naPin(-0.2, 0.95), olhar: PIN, gesto: 'suburi', prop: 'bokken', emote: ['★', '#ffd166', 1.6], redor: [[0, 0], [-0.95, 0.16], [-0.5, 0.95], [-1.5, 0.8]], caixa: [0.95, 2.2, 1.5, PIN[0], yPin + 1.1, PIN[1]], marca: [PIN[0], yPin + 2.4, PIN[1]] });
  reg.add({ id: 'oferenda', nome: 'Acender uma vela no altar', pos: [-3.45, 3.37], olhar: [-4.05, 3.95], base: 'joelhos', gesto: 'coletar', redor: [[0, 0], [-0.8, 0.1], [0.8, 0.1], [0, 0.95]], caixa: [1.2, 1.4, 1.1, -4.05, 0.7, 3.95] });
  reg.add({ id: 'trajinera', nome: 'Passear de trajinera', pos: [9.2, -8.95], rot: 0, chegada: BEIRA, base: 'sentado', hip: 0.45, elev: 0.16 - altura(9.2, -8.95), gesto: 'relaxar', redor: [[0, 0], [-0.82, 0.1], [-1.64, 0.2], [-2.46, 0.3]], caixa: [3.6, 2.2, 1.6, 9.2, 1.0, -9.05], marca: [9.2, 2.45, -9.05] });
  reg.add({ id: 'piramide', nome: 'Bater palmas na pirâmide e ouvir o eco', pos: [-6.4, -8.6], olhar: PIR, gesto: 'aplaudir', emote: ['♪', '#7ef0c0', 1.4], redor: [[0, 0], [0.85, 0], [-0.85, 0], [0, 0.95]], caixa: [10, 7, 10, PIR[0], 3.5, PIR[1]], marca: [-6.4, 1.9, -9.4] });
  const po = [OLMECA[0] + 1.55, OLMECA[1] + 0.75];
  reg.add({ id: 'olmeca', nome: 'Posar com a cabeça olmeca', pos: po, rot: Math.atan2(-po[0], -po[1]), gesto: 'acenar', redor: [[0, 0], [-0.8, 0.1], [0, -0.85], [-0.8, -0.8]], caixa: [2, 2, 2, OLMECA[0], 1, OLMECA[1]], marca: [OLMECA[0], 2.35, OLMECA[1]] });

  // Chihuahua: ronda a praça atrás de um pedacinho de taco
  const cao = bichoCenario(g, altura, 'chihuahua', [[4.22, -1.0, 7, 'parado'], [6.3, -5.0, 6, 'parado'], [5.8, -1.6, 0], [6.0, 3.6, 5, 'brincando'], [3.0, 6.0, 0], [-0.6, 5.0, 7, 'parado'], [-5.6, 3.0, 0], [-6.3, -0.6, 12, 'dormindo'], [-5.6, 0.9, 9, 'comendo'], [-5.7, -2.6, 0], [-4.6, -6.6, 5, 'parado'], [-1.0, -7.7, 0], [0.4, -9.0, 4, 'parado'], [5.2, -8.5, 6, 'parado']], { vel: 1.0, brinca: { pos: [3.95, -1.5], pet: [4.22, -1.0] } });
  reg.add({ id: 'chihuahua', nome: 'Brincar com o chihuahua', pos: [3.95, -1.5], olhar: [4.22, -1.0], base: 'joelhos', gesto: 'carinho', emote: ['♥', '#ff8fab', 1.1], redor: [[0, 0], [0.75, -0.5], [-0.75, -0.5], [0, -1.15]], pai: cao.grupo, caixa: [0.5, 0.45, 0.5, 0, 0.22, 0], marca: [0, 0.66, 0] });

  const nuvens = Array.from({ length: 6 }, () => { const n = nuvem(r), a = r() * TAU; n.position.set(Math.cos(a) * 64, 30 + r() * 12, Math.sin(a) * 64); n.scale.setScalar(1.4 + r() * 1.2); n.userData.passa = true; g.add(n); return n; });
  const voar = bando(g, r, 3, '#4a3a34', 12);
  g.add(new THREE.HemisphereLight('#fff0d8', '#c9a468', 1.75), sol('#ffeccb', 3.1, -7, 9, 7));

  return {
    grupo: g, neblina: new THREE.Fog('#d9e6dc', 60, 210), altura, grav: 1, piso: alturaDaMalha(chao.geo),
    objetos: reg.objetos, alvos: reg.alvos, quadro: qd, descanso: dc, telao: tl, lousa: ls, palco: { pos: [3.7, 3.8] }, pet: cao, clima, luzes, natal, estacao, anoitecer: acende,
    atualizar(t, dt, cam, ctx) {
      const em = ctx.ativos;
      tl.animar(t); agua.animar(t); papel.animar(t); vap(t); pluma(t); voar(t);
      gel.animar(em.has('geladeira'), dt, t);
      gr.animar(em.has('guarda'), dt, t);
      reg.animar(t, ctx.marcas, em);
      cao.livre = !em.has('chihuahua');
      cao.animar(t, dt, em.has('chihuahua'), ctx.emotes);
      musicos.forEach(m => { m.atualizar(t, dt); if (m.item.animar) m.item.animar(t); });
      const pulso = 0.85 + Math.sin(t * 5.3) * 0.08 + Math.sin(t * 11.7) * 0.07;
      brasa.emissiveIntensity = 1.6 * pulso;
      luzBrasa.intensity = 5 * pulso;
      tort.forEach((m, i) => { const k = (t * 0.22 + i / 3) % 1, v = suave(0.9, 1, k); m.rotation.x = v * Math.PI; m.position.y = 0.36 + Math.sin(v * Math.PI) * 0.12; });
      const bate = em.has('pinata');
      pin.rotation.z = Math.sin(t * (bate ? 5.7 : 1.1)) * (bate ? 0.34 : 0.05);
      pin.rotation.x = Math.sin(t * (bate ? 4.1 : 0.8)) * (bate ? 0.2 : 0.03);
      balas.forEach((b, i) => { b.visible = bate; if (bate) { const k = (t * 0.9 + i / 9) % 1; b.position.set(PIN[0] + Math.cos(i * 2.4) * k * 0.7, yPin + Math.max(0.05, 1.1 + k * 0.5 - k * k * 2.6), PIN[1] + Math.sin(i * 2.4) * k * 0.7); } });
      const vela = em.has('oferenda');
      chamas.forEach((c, i) => c.scale.set(1, (vela ? 2.4 : 1.7) + Math.sin(t * 9 + i * 2) * 0.3, 1));
      for (const b of barcos) {
        b.t.position.y = Math.sin(t * 0.9 + b.i * 2) * 0.012;
        b.t.rotation.z = Math.sin(t * 0.7 + b.i) * 0.008;
        if (b.anda) { b.t.position.x = b.x + Math.sin(t * 0.05 + b.i * 2) * 1.4; b.t.position.z = b.z + Math.cos(t * 0.04 + b.i) * 0.35; }
      }
      nuvens.forEach((n, i) => { const a = Math.atan2(n.position.z, n.position.x) + 0.0002 * (1 + i * 0.2), d = Math.hypot(n.position.x, n.position.z); n.position.x = Math.cos(a) * d; n.position.z = Math.sin(a) * d; });
    }
  };
}

const clima = {
  halo: 0.36,
  pausa: { ceu: ['#4a4a9c', '#ff9a5c', '#c98a5a'], neblina: '#ffb07a', hemi: ['#ffcf9c', '#b8864a', 0.55, 0.8], sol: ['#ff9f52', 0.75, 0.68], lampadas: 1.4, exp: 0.94, estrelas: 0.1, vagalumes: 0, brilho: ['#ffb060', 4], halo: 0.48 },
  longa: { ceu: ['#0b0c2c', '#3a3068', '#201a2c'], neblina: '#332a58', hemi: ['#c0a8ff', '#3a2a2c', 0.72, 0.32], sol: ['#a9a0ff', 0.8, 0.2], lampadas: 2.3, amb: 0.32, exp: 0.7, estrelas: 1, vagalumes: 0.4, brilho: ['#ff9a4d', 10], halo: 1 }
};
const natal = { arvore: [3.75, -3.35, 1], canto: [-1.6, 5.2, 0.3, 'areia', 1] };
const estacao = {
  centro: [7.3, 5.9], giro: -0.68, area: [3.2, 3.8], piso: 0.22, montar: ringue,
  pista: [[8.4, 1.0], [6.5, 2.3], [5.0, 4.4], [3.4, 6.5], [0.6, 6.6], [-3.5, 6.4], [-6.9, 4.7], [-6.9, 1.0], [-6.4, -1.4], [-6.4, -5.6], [-4.2, -6.1], [-1.2, -6.5], [0.9, -6.35], [2.6, -5.35], [4.1, -5.0], [5.0, -5.45], [7.6, -4.6], [8.6, -3.0]]
};
function luzes(o) {
  const vidro = (n, c, q) => o.vidro(n, acesa(c, { meia: 0.13, aros: 6, claro: '#fff0c9', quente: q }));
  const cs = [vidro('rosaMx', '#c8447a', '#ff3f8a'), 'globo', vidro('turqMx', '#2a8f88', '#20c8b8'), vidro('laraMx', '#c8662a', '#ff7a20')], tons = ['#ff5a9a', '#ff9440', '#30d0c0', '#ff8030'];
  o.varal(o.mastro(-3.3, -6.75, 2.4, '#8a5a3b'), o.mastro(-0.1, -7.75, 2.4, '#8a5a3b'), 8, { globos: true, r: 0.12, barriga: 0.38, cores: cs, tons });
  for (const [x, z, gi] of [[6.1, -2.4, 2.6], [-8.0, 2.4, -0.4], [9.9, 2.4, -2.6], [-4.9, -7.7, 0.4]]) o.poste(x, z, gi);
  o.lanterna(3.3, 7.6); o.lanterna(-2.6, 4.3, 0.8); o.lanterna(6.7, -7.0, 0.9);
  // Velas de Dia dos Mortos boiando no canal
  for (const [x, z] of [[7.0, -10.6], [11.6, -10.0], [14.6, -11.2], [9.8, -12.6], [13.2, -15.0], [10.6, -16.2]]) o.boia(x, z, -0.12);
  o.poca(-4.0, 3.9, 1.2, '#ff8a3a', 0.6);
  // Monumentos iluminados de baixo para cima
  for (const [x, y, z, raio, cor, f] of [[-13, 3, -21, 8, '#ffb060', 0.3], [15.5, 12, -29, 6, '#ffc860', 0.4], [5, 8, -58, 15, '#ff9a50', 0.2]]) { const a = new THREE.Object3D(); a.position.set(x, y, z); a.userData.halo = { cor, raio, forca: f }; o.g.add(a); }
}

export default { criar };
