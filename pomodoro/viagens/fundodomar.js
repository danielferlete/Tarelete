// Fundo do mar: dá para viver debaixo d'água, como na Lua, com passos que flutuam. Concha-geladeira, armário
// de navio, fumarola quentinha, polvo baterista, baú do tesouro, água-viva de pular e submarino. Em volta: galeão
// naufragado, Atlântida, casas de vidro, algas, cardumes, arraias e uma baleia que passa por cima.
import * as THREE from 'three';
import { PECAS, KIT } from '../cenarios.js?v=75';
import { AJUDA } from '../treino.js?v=75';
import { BICHOS } from '../itens3d.js?v=75';
import { texturaTrama, alturaDaMalha } from '../agua.js?v=75';
import { acesa } from '../acabamento.js?v=75';
import { TAU, MEIA, escultura, janelas, pousar, terreno, pintura, pisoRedondo, barreira, nuvemDe, basico, longeDaPista } from './pecas.js?v=75';

const { M, malha, cil, esf, caixa, suave, mover } = PECAS;
const { rng, ceu, sol, bichoCenario } = KIT;
const CORAL = '#ff7f6b', ROSA = '#ff8fc0', LILAS = '#a583ea', TURQ = '#3fd0c0', OURO = '#f5c04a', AREIA = '#f0deb0', CREME = '#fff4e0', MADEIRA = '#8a6242', LATAO = '#d9a441';

KIT.ESTILOS_CANTINHO.fundodomar = { forma: 'modulo', sofa: '#ffd9cf', almofadas: [TURQ, CORAL, LILAS], poltrona: '#ff9f8a', pufe: '#5fd0c4', base: '#5f86a8', tapete: '#2f7fa8', tapete2: '#8ff0e4' };
// Tartaruga marinha: nada devagar, batendo as nadadeiras.
BICHOS.PETS.tartaruga = () => {
  const g = new THREE.Group(), tudo = new THREE.Group(), pele = '#8fc98a', e = escultura();
  g.add(tudo);
  e.esf(0.115, ['#c9a05a', '#5a8f5f'], 0, 0.1, 0, 1, 0.5, 1.2).esf(0.105, '#f3e2b0', 0, 0.082, 0, 1, 0.34, 1.2);
  for (const [x, z] of [[0, 0], [0, 0.07], [0, -0.07], [0.055, 0.035], [-0.055, 0.035], [0.055, -0.035], [-0.055, -0.035]]) e.por(new THREE.CylinderGeometry(0.022, 0.03, 0.012, 6), '#7fb06a', x, 0.152 - (Math.abs(x) + Math.abs(z)) * 0.16, z, z * 2.2, 0, -x * 4);
  e.cone(0.02, 0.05, pele, 0, 0.085, -0.15, 6, -MEIA);
  tudo.add(e.fim());
  const cab = new THREE.Group(), c = escultura();
  c.esf(0.05, pele, 0, 0, 0.03, 0.95, 0.9, 1.1).cil(0.03, 0.034, 0.06, pele, 0, -0.012, -0.02, 10, MEIA);
  for (const s of [-1, 1]) c.esf(0.0135, '#1d1b1f', s * 0.036, 0.012, 0.058).esf(0.005, '#ffffff', s * 0.041, 0.018, 0.067).esf(0.011, '#ffb0a8', s * 0.036, -0.01, 0.062, 1, 0.6, 0.6);
  cab.position.set(0, 0.105, 0.15);
  cab.add(c.fim());
  tudo.add(cab);
  const nad = [[1, 0.075, 1], [-1, 0.075, 1], [1, -0.1, 0.6], [-1, -0.1, 0.6]].map(([l, z, s]) => {
    const pv = new THREE.Group(), f = escultura();
    f.esf(0.05, pele, l * 0.075 * s, 0, -0.012, 1.7 * s, 0.24, 0.72 * s);
    pv.position.set(l * 0.085, 0.09, z);
    pv.rotation.y = l * (z > 0 ? 0.35 : 0.8);
    pv.add(f.fim());
    tudo.add(pv);
    return { pv, l, frente: z > 0 };
  });
  const fase = Math.random() * 9;
  return {
    grupo: g, boca: new THREE.Vector3(0, 0.1, 0.22),
    atualizar(t, dt, modo) {
      const v = modo === 'brincando' ? 5 : modo === 'dormindo' ? 0.8 : 2.4, k = modo === 'dormindo' ? 0.15 : modo === 'brincando' ? 0.75 : 0.5, w = Math.sin(t * v + fase);
      nad.forEach(n => { n.pv.rotation.z = n.l * (n.frente ? w * k : -w * k * 0.4); });
      cab.rotation.set(modo === 'comendo' ? 0.4 + Math.sin(t * 8) * 0.15 : -w * 0.06, Math.sin(t * 0.7 + fase) * 0.4, 0);
      tudo.position.y = Math.sin(t * v * 0.5 + fase) * 0.02;
      tudo.rotation.set(-w * 0.05, 0, modo === 'brincando' ? Math.sin(t * 2.2) * 0.4 : Math.sin(t * 0.8 + fase) * 0.06);
    }
  };
};

// ── Luz da superfície: a malha clara que passeia por cima de tudo o que está virado para cima.
const mar = { t: { value: 0 }, forca: { value: 1 } };
function molhado(alvo, k = 0.34) {
  const m = alvo.isMaterial ? alvo : alvo.material;
  m.onBeforeCompile = s => {
    s.uniforms.uT = mar.t; s.uniforms.uForca = mar.forca; s.uniforms.uTrama = { value: texturaTrama() };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMar; varying float vCima;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvCima = normalize(mat3(modelMatrix) * objectNormal).y;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMar = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMar; varying float vCima; uniform float uT; uniform float uForca; uniform sampler2D uTrama;').replace('#include <color_fragment>', `#include <color_fragment>
      vec2 pM = vMar.xz + vMar.y * vec2(0.35, 0.2);
      vec2 tM = vec2(sin(pM.y * 1.3 + uT * 0.6), cos(pM.x * 1.1 - uT * 0.5)) * 0.02;
      float aM = texture2D(uTrama, pM * 0.085 + tM + uT * vec2(0.010, 0.006)).r, bM = texture2D(uTrama, pM.yx * 0.068 - tM + uT * vec2(-0.007, 0.009)).r;
      float luzM = smoothstep(0.1, 0.75, min(aM, bM) * 1.3 + aM * bM * 0.5) * smoothstep(-0.1, 0.7, vCima) * (1.0 - smoothstep(16.0, 46.0, length(vMar.xz)));
      diffuseColor.rgb += vec3(0.75, 1.0, 0.95) * luzM * uForca * ${k.toFixed(2)};`);
  };
  m.customProgramCacheKey = () => 'molhado' + k;
  return alvo;
}

// A superfície lá no alto, vista de baixo, com o clarão do sol.
function superficie() {
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, uniforms: { uT: mar.t, uForca: mar.forca, uTrama: { value: texturaTrama() } },
    vertexShader: 'varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vP; uniform float uT; uniform float uForca; uniform sampler2D uTrama;
      void main() {
        vec2 p = vP.xy; float d = length(p - vec2(-14.0, -16.0));
        float a = texture2D(uTrama, p * 0.022 + uT * vec2(0.004, 0.003)).r, b = texture2D(uTrama, p.yx * 0.017 + uT * vec2(-0.003, 0.004)).r;
        float l = smoothstep(0.1, 0.8, min(a, b) * 1.4 + a * 0.18), some = 1.0 - smoothstep(24.0, 92.0, length(p));
        gl_FragColor = vec4(mix(vec3(0.62, 0.95, 1.0), vec3(1.0), l), (l * 0.55 + exp(-d * d * 0.004) * 0.6) * some * (0.12 + 0.88 * uForca));
      }`
  });
  const m = new THREE.Mesh(new THREE.CircleGeometry(95, 40), mat);
  m.rotation.x = MEIA;
  m.position.y = 27;
  m.renderOrder = -3;
  m.userData.passa = m.userData.semSombra = true;
  return m;
}
// Fachos de sol que descem inclinados.
function fachos(lista) {
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false, uniforms: { uT: mar.t, uForca: mar.forca },
    vertexShader: 'attribute float fase; varying vec2 vU; varying float vF; varying float vB; void main() { vU = uv; vF = fase; vec4 mv = modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * normal); vB = abs(dot(n, normalize(-mv.xyz))); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'varying vec2 vU; varying float vF; varying float vB; uniform float uT; uniform float uForca; void main() { float r = 0.55 + 0.45 * sin(vU.x * 25.0 + vF * 7.0 + uT * 0.35) * sin(vU.x * 44.0 - uT * 0.22 + vF); gl_FragColor = vec4(vec3(0.72, 1.0, 0.98), smoothstep(0.02, 0.75, vU.y) * r * vB * vB * (0.1 + 0.04 * sin(uT * 0.4 + vF * 3.0)) * uForca); }'
  });
  const g = new THREE.Group();
  lista.forEach(([x, z, r], i) => {
    const geo = new THREE.CylinderGeometry(r * 0.45, r, 27, 16, 1, true);
    geo.setAttribute('fase', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count).fill(i * 1.7), 1));
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x - 3.2, 13, z - 3.6);
    m.rotation.set(0.27, 0, -0.24);
    m.userData.passa = m.userData.semSombra = true;
    m.renderOrder = 4;
    g.add(m);
  });
  return g;
}

// Concha gigante. sinal: 1 de cima, -1 de baixo. A dobradiça fica em z = 0 e a boca em +Z.
function valva(e, r, sinal, cor, dentro) {
  const geo = new THREE.SphereGeometry(r, 44, 9, 0, TAU, 0, MEIA), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), q = Math.hypot(x, z) / r, k = 1 + Math.cos(a * 11) * 0.055 * q;
    p.setXYZ(i, x * k * 1.12, y * 0.52 + Math.cos(a * 11) * 0.05 * q * q, z * k + r * 0.9);
  }
  geo.computeVertexNormals();
  e.por(geo, cor, 0, 0, 0, 0, 0, 0, 1, sinal, 1);
  if (dentro) e.por(new THREE.CircleGeometry(r * 0.93, 30), dentro, 0, sinal * 0.02, r * 0.9, -MEIA * sinal, 0, 0, 1.1, 1, 1);
}
function conchaGeladeira() {
  const g = new THREE.Group(), e = escultura();
  for (const [x, z, r] of [[-0.55, 0.2, 0.34], [0.5, 0.15, 0.36], [0, 0.3, 0.46], [0.2, -0.35, 0.34], [-0.3, -0.3, 0.36]]) e.pedra(r, '#8f8a9c', x, 0.16, z, 0.72, x * 5);
  e.em(0, 0.72, -0.66, 0, 1, b => {
    valva(b, 0.72, -1, ['#d98aa8', '#ffc4d2'], '#ffe6ea');
    // Gelo, garrafinhas, onigiri e a pérola
    for (let i = 0; i < 9; i++) b.caixa(0.11, 0.1, 0.11, i % 2 ? '#d6f6ff' : '#bfeaf8', Math.sin(i * 2.4) * 0.42, 0.05, 0.62 + Math.cos(i * 2.4) * 0.34, i);
    for (const [x, z, c] of [[-0.4, 0.5, TURQ], [-0.22, 0.42, OURO], [0.3, 0.42, CORAL], [0.46, 0.55, LILAS]]) b.cil(0.045, 0.05, 0.2, c, x, 0.14, z, 10).cil(0.018, 0.028, 0.08, CREME, x, 0.28, z, 8);
    b.cone(0.09, 0.14, '#ffffff', -0.22, 0.12, 0.92, 3).caixa(0.08, 0.06, 0.02, '#2f4a3a', -0.22, 0.08, 0.965).cil(0.09, 0.075, 0.06, '#c98a4b', 0.24, 0.08, 0.95, 12).esf(0.07, ROSA, 0.24, 0.13, 0.95, 1, 0.8, 1);
  });
  g.add(molhado(e.fim({ side: THREE.DoubleSide, roughness: 0.55 }), 0.24));
  const perola = malha(esf(0.13, 20, 14), acesa('#f4ecff', { meia: 0.13, claro: '#ffffff', quente: '#b9a8ff' }), 0.02, 0.86, 0.02, false);
  g.add(perola);
  const tampa = new THREE.Group(), t = escultura();
  tampa.position.set(0, 0.76, -0.66);
  valva(t, 0.72, 1, ['#ffc4d2', '#d9769c'], '#ffe6ea');
  tampa.add(molhado(t.fim({ side: THREE.DoubleSide, roughness: 0.55 }), 0.24));
  g.add(tampa);
  let ab = 0;
  return { grupo: g, animar(aberto, dt, tt) { ab = mover(ab, aberto ? 1 : 0, dt); tampa.rotation.x = -0.5 - ab * 0.62 + Math.sin(tt * 0.7) * 0.025; } };
}

// Armário de navio, com escafandro de latão ao lado. Frente para +Z.
function armario() {
  const g = new THREE.Group(), e = escultura();
  e.caixa(1.2, 0.08, 0.62, '#6b4a30', -0.3, 0.1, 0).caixa(1.2, 1.7, 0.05, '#7a5538', -0.3, 0.95, -0.28).caixa(1.3, 0.1, 0.7, '#6b4a30', -0.3, 1.82, 0).caixa(0.9, 0.16, 0.1, LATAO, -0.3, 1.94, 0.2);
  for (const x of [-0.88, 0.28]) e.caixa(0.05, 1.7, 0.6, MADEIRA, x, 0.95, 0).cil(0.05, 0.06, 0.1, '#5a3d28', x, 0.04, 0.22, 8).cil(0.05, 0.06, 0.1, '#5a3d28', x, 0.04, -0.22, 8);
  // Roupas de mergulho penduradas
  [[-0.66, TURQ, '#23465f'], [-0.42, CORAL, '#4a2f4f'], [-0.18, OURO, '#23465f'], [0.06, LILAS, '#2f3a5f']].forEach(([x, a, b]) => e.caixa(0.17, 0.5, 0.2, b, x, 1.3, -0.08).caixa(0.18, 0.12, 0.21, a, x, 1.38, -0.08).caixa(0.07, 0.5, 0.16, b, x - 0.045, 0.82, -0.08).caixa(0.07, 0.5, 0.16, b, x + 0.045, 0.82, -0.08));
  e.cil(0.014, 0.014, 1.12, LATAO, -0.3, 1.62, -0.08, 6, 0, MEIA);
  for (const [x, c] of [[-0.6, TURQ], [-0.02, CORAL]]) e.caixa(0.12, 0.04, 0.34, c, x, 0.17, 0.02, 0.2).caixa(0.12, 0.04, 0.34, c, x + 0.16, 0.17, 0.02, 0.1);
  // Escafandro
  e.em(0.78, 0, 0.02, -0.12, 1, b => {
    b.cil(0.19, 0.22, 0.56, '#c9a878', 0, 0.78, 0, 14).cil(0.1, 0.11, 0.46, '#c9a878', -0.1, 0.28, 0, 10).cil(0.1, 0.11, 0.46, '#c9a878', 0.1, 0.28, 0, 10).caixa(0.18, 0.1, 0.28, '#5b6472', -0.1, 0.05, 0.04).caixa(0.18, 0.1, 0.28, '#5b6472', 0.1, 0.05, 0.04);
    for (const s of [-1, 1]) b.vara([s * 0.2, 0.98, 0], [s * 0.34, 0.6, 0.06], 0.07, '#c9a878').esf(0.075, LATAO, s * 0.35, 0.54, 0.07);
    b.cil(0.17, 0.25, 0.12, LATAO, 0, 1.1, 0, 16).esf(0.24, LATAO, 0, 1.34, 0).anel(0.12, 0.028, '#b5832f', 0, 1.35, 0.2, 0).por(new THREE.CircleGeometry(0.115, 18), '#2f5f78', 0, 1.35, 0.235).caixa(0.3, 0.05, 0.03, '#8a6242', 0, 0.62, 0.21).caixa(0.08, 0.08, 0.04, LATAO, 0, 0.62, 0.22);
    for (const s of [-1, 1]) b.anel(0.07, 0.02, '#b5832f', s * 0.22, 1.35, 0.04, 0, MEIA).cil(0.06, 0.06, 0.02, '#2f5f78', s * 0.23, 1.35, 0.04, 12, 0, MEIA);
  });
  for (const [x, y, z, c] of [[-0.92, 1.88, 0.1, CORAL], [0.3, 1.9, -0.1, ROSA], [-0.9, 0.3, 0.32, TURQ]]) e.bolota(0.09, c, x, y, z).bolota(0.06, c, x + 0.1, y - 0.02, z + 0.04);
  g.add(molhado(e.fim({ roughness: 0.6 }), 0.24));
  const portas = [-1, 1].map(l => {
    const pv = new THREE.Group(), p = escultura();
    pv.position.set(-0.3 + l * 0.58, 0.96, 0.31);
    p.caixa(0.57, 1.62, 0.045, MADEIRA, -l * 0.285, 0, 0).caixa(0.4, 0.6, 0.05, '#9c7150', -l * 0.285, 0.38, 0.003).caixa(0.4, 0.6, 0.05, '#9c7150', -l * 0.285, -0.38, 0.003).anel(0.1, 0.022, LATAO, -l * 0.285, 0.38, 0.03, 0).por(new THREE.CircleGeometry(0.09, 16), '#5fb0c8', -l * 0.285, 0.38, 0.032).esf(0.028, LATAO, -l * 0.52, 0, 0.05);
    pv.add(p.fim());
    g.add(pv);
    return { pv, l };
  });
  let ab = 0;
  return { grupo: g, animar(aberto, dt) { ab = mover(ab, aberto ? 1 : 0, dt); portas.forEach(({ pv, l }) => { pv.rotation.y = l * (0.12 + ab * 1.7); }); } };
}

// Submarino redondo, com cúpula de vidro. Bico para -X.
function submarino() {
  const g = new THREE.Group(), e = escultura(), a = '#e8563f', b = CREME;
  e.por(new THREE.SphereGeometry(1, 26, 18), a, 0, 0.98, 0, 0, 0, 0, 1.75, 0.76, 0.8).por(new THREE.TorusGeometry(1, 0.045, 8, 40), b, 0, 0.98, 0, MEIA, 0, 0, 1.75, 0.8, 1.2);
  e.cil(0.6, 0.66, 0.2, b, -0.35, 1.64, 0, 26).anel(0.62, 0.045, LATAO, -0.35, 1.75, 0);
  for (const s of [-1, 1]) for (const x of [-0.75, 0.05, 0.8]) e.anel(0.17, 0.035, LATAO, x, 0.98, s * (0.8 * Math.sqrt(1 - (x / 1.75) ** 2) - 0.005), 0, 0).por(new THREE.SphereGeometry(0.15, 12, 8), '#8fe6f5', x, 0.98, s * (0.8 * Math.sqrt(1 - (x / 1.75) ** 2) - 0.03), 0, 0, 0, 1, 1, 0.3);
  // Cauda, lemes, periscópio e pés
  e.cone(0.4, 0.7, a, 1.85, 0.98, 0, 16, 0, 0, -MEIA).caixa(0.42, 0.8, 0.06, b, 1.72, 1.35, 0, 0, 0, -0.35).caixa(0.42, 0.06, 1.3, b, 1.72, 0.98, 0).caixa(0.5, 0.05, 0.4, b, -0.9, 0.78, 0.85, 0.4).caixa(0.5, 0.05, 0.4, b, -0.9, 0.78, -0.85, -0.4);
  e.cil(0.045, 0.045, 0.62, LATAO, 0.72, 1.86, 0, 10).cil(0.06, 0.06, 0.2, LATAO, 0.65, 2.15, 0, 10, 0, MEIA);
  for (const s of [-1, 1]) e.vara([-0.7, 0.45, s * 0.45], [-0.75, 0.05, s * 0.62], 0.035, '#5b6472').vara([0.7, 0.45, s * 0.45], [0.75, 0.05, s * 0.62], 0.035, '#5b6472').caixa(2.0, 0.06, 0.1, '#5b6472', 0, 0.05, s * 0.62);
  e.por(new THREE.TorusGeometry(0.13, 0.016, 6, 18), '#3a3f4b', -0.7, 2.0, 0, 0, MEIA, 0).cil(0.012, 0.012, 0.3, '#3a3f4b', -0.74, 1.86, 0, 6);
  g.add(molhado(e.fim({ roughness: 0.4 }), 0.3));
  const farol = malha(new THREE.SphereGeometry(0.17, 14, 10), acesa('#fff0c0', { meia: 0.17, claro: '#ffffff', quente: '#ffd27a' }), -1.68, 0.86, 0, false);
  farol.material.userData.halo = { cor: '#ffe9b0', raio: 1.0, forca: 0.45 };
  g.add(farol);
  const vidro = new THREE.Mesh(new THREE.SphereGeometry(0.7, 26, 16, 0, TAU, 0, 1.95), M('#cfeaff', { transparent: true, opacity: 0.2, roughness: 0.05, depthWrite: false }));
  vidro.position.set(-0.35, 2.0, 0);
  vidro.renderOrder = 3;
  g.add(vidro);
  const helice = new THREE.Group(), h = escultura();
  for (let i = 0; i < 4; i++) h.em(0, 0, 0, 0, 1, q => q.por(new THREE.BoxGeometry(0.04, 0.34, 0.13), LATAO, 0, Math.cos(i * MEIA) * 0.2, Math.sin(i * MEIA) * 0.2, i * MEIA, 0.5, 0));
  h.esf(0.08, LATAO, 0.02, 0, 0);
  helice.position.set(2.2, 0.98, 0);
  helice.add(h.fim({ roughness: 0.4 }));
  g.add(helice);
  return { grupo: g, helice };
}

// Casco de navio em tábuas. Comprido no eixo z, proa em +Z, convés em y = 0.
function casco(b, L, W, H, cs) {
  const n = 22, faixas = 9, raio = u => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), u > 0 ? 2.2 : 5)), u > 0 ? 0.75 : 0.6);
  for (let f = 0; f < faixas; f++) for (const s of [-1, 1]) {
    const pos = [], idx = [], a0 = f / faixas * MEIA, a1 = (f + 1.03) / faixas * MEIA;
    for (let i = 0; i <= n; i++) {
      const u = i / n * 2 - 1, r = raio(u) * W / 2 + 0.02, sobe = u * u * H * 0.35;
      for (const a of [a0, a1]) pos.push(s * r * Math.pow(Math.max(0, Math.cos(a)), 0.55) * (1 + (f % 2) * 0.02), -H * Math.sin(a) * (0.55 + 0.45 * raio(u)) + sobe, u * L / 2);
    }
    for (let i = 0; i < n; i++) { const k = i * 2; idx.push(...(s > 0 ? [k, k + 1, k + 2, k + 1, k + 3, k + 2] : [k, k + 2, k + 1, k + 1, k + 2, k + 3])); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    b.por(geo, cs[f % cs.length]);
  }
  // Convés
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1; b.caixa(raio(u) * W * 0.97, 0.08, L / n * 1.04, i % 2 ? '#8a6a4c' : '#7a5c40', 0, u * u * H * 0.35 - 0.05, u * L / 2); }
}
function galeao(jan) {
  const e = escultura({ longe: true }), L = 13, W = 4.6, H = 2.7, cs = ['#6b4a32', '#7d583c', '#5f412b'];
  casco(e, L, W, H, cs);
  // Castelo de popa em dois andares, com janelas e lanterna
  e.caixa(4.0, 1.5, 3.0, cs[1], 0, 1.4, -4.7).caixa(4.3, 0.16, 3.3, LATAO, 0, 2.18, -4.7).caixa(3.6, 1.2, 1.9, cs[0], 0, 2.8, -5.3).caixa(3.9, 0.14, 2.2, LATAO, 0, 3.45, -5.3);
  for (let i = -1; i <= 1; i++) { e.caixa(0.7, 0.8, 0.1, '#3a4a5c', i * 1.1, 1.45, -6.22).caixa(0.6, 0.6, 0.1, '#3a4a5c', i * 1.0, 2.8, -6.26); jan.push([i * 1.1, 1.45, -6.28, 0.6, 0.7, 0], [i * 1.0, 2.8, -6.32, 0.5, 0.5, 0]); }
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { e.caixa(0.1, 0.7, 0.7, '#3a4a5c', s * 2.02, 1.45, -5.4 + i * 1.3); jan.push([s * 2.08, 1.45, -5.4 + i * 1.3, 0.58, 0.58, 1]); }
  // Amurada, canhões e escotilhas
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const z = -2.6 + i * 0.85, u = z / (L / 2), r = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), u > 0 ? 2.2 : 5)), 0.75) * W / 2, y = u * u * H * 0.35; e.caixa(0.1, 0.55, 0.1, cs[2], s * r, y + 0.3, z); if (i % 2 === 0 && i < 7) e.caixa(0.12, 0.5, 0.5, '#2f2a2c', s * (r + 0.03), y - 0.75, z).cil(0.1, 0.13, 0.7, '#3f4650', s * (r + 0.2), y - 0.75, z, 9, 0, MEIA); }
  // Mastros: um inteiro, um quebrado; velas rasgadas
  e.cil(0.13, 0.19, 8, cs[1], 0, 4, 0.6, 9).vara([-2.6, 6.2, 0.6], [2.6, 6.2, 0.6], 0.09, cs[1]).vara([-1.9, 7.5, 0.6], [1.9, 7.5, 0.6], 0.07, cs[1]).cil(0.5, 0.36, 0.5, cs[0], 0, 7.0, 0.6, 12);
  e.cil(0.15, 0.17, 2.2, cs[1], 0, 1.4, 3.9, 9).vara([0.1, 2.4, 3.9], [3.6, 0.2, 5.6], 0.12, cs[1]).vara([0, 0.9, 6.2], [0, 2.6, 9.2], 0.1, cs[1], 0.05);
  const vela = (x0, x1, y0, y1, dentes) => { const f = new THREE.Shape(), n = dentes * 2; f.moveTo(x0, y1); f.lineTo(x1, y1); for (let i = 0; i <= n; i++) f.lineTo(x1 + (x0 - x1) * i / n, y0 + (i % 2 ? 0.75 : 0) + Math.sin(i * 2.3) * 0.22); return new THREE.ShapeGeometry(f); };
  e.por(vela(-2.3, 2.3, 3.4, 6.15, 4), '#d9d2bc', 0, 0, 0.72, -0.05).por(vela(-1.6, 1.6, 6.5, 7.45, 3), '#c9c2ac', 0, 0, 0.72);
  // Rombo no casco, cracas e corais
  e.por(new THREE.CircleGeometry(0.85, 7), '#1f1a20', 2.24, -0.6, 0.6, 0, MEIA - 0.02, 0, 1, 0.75, 1);
  [[1.9, 0.3, 2.2, CORAL], [-2.0, 0.25, -1.8, ROSA], [1.4, 2.3, -4.0, TURQ], [-1.7, 2.3, -5.6, OURO], [0.6, 0.35, 3.3, LILAS], [-1.8, 0.2, 2.8, CORAL], [1.8, 3.55, -5.0, ROSA]].forEach(([x, y, z, c], i) => { for (let k = 0; k < 5; k++) e.bolota(0.17 + (k % 3) * 0.07, c, x + Math.sin(k * 2 + i) * 0.3, y + (k % 2) * 0.12, z + Math.cos(k * 2 + i) * 0.3); });
  return e.fim({ side: THREE.DoubleSide });
}

// Atlântida: templo de colunas sobre degraus, frontão com o tridente, colunas caídas e cúpula dourada atrás.
function atlantida(jan) {
  const e = escultura({ longe: true }), p = '#cfe0dc', p2 = '#eef6ee', s2 = '#a9c4c4';
  for (let i = 0; i < 4; i++) e.caixa(19 - i * 1.4, 0.6, 12 - i * 1.4, i % 2 ? s2 : p, 0, 0.3 + i * 0.6, 0);
  const coluna = (x, z, h, inc = 0) => { e.cil(0.52, 0.62, h, [p, p2], x + inc * h / 2, 2.4 + h / 2, z, 12, 0, -inc).caixa(1.5, 0.35, 1.5, p2, x, 2.55, z); if (!inc) e.caixa(1.5, 0.4, 1.5, p2, x, 2.4 + h, z); };
  for (let i = 0; i < 6; i++) coluna(-6.2 + i * 2.48, 3.4, i === 4 ? 3.1 : 6.2);
  for (let i = 0; i < 6; i++) coluna(-6.2 + i * 2.48, -3.2, 6.2);
  e.caixa(11.4, 1.0, 8.4, p, -1.3, 9.1, 0).caixa(4.0, 1.0, 8.4, p, 6.2, 8.5, 0, 0.05, 0, -0.16);
  const fr = new THREE.Shape([[-5.8, 0], [5.8, 0], [0, 2.7]].map(q => new THREE.Vector2(...q)));
  e.por(new THREE.ExtrudeGeometry(fr, { depth: 8.4, bevelEnabled: false }), p2, -1.3, 9.6, -4.2);
  // Tridente no frontão
  e.vara([-1.3, 9.9, 4.3], [-1.3, 11.6, 4.3], 0.07, OURO).vara([-1.8, 10.9, 4.3], [-0.8, 10.9, 4.3], 0.06, OURO).vara([-1.8, 10.9, 4.3], [-1.8, 11.5, 4.3], 0.06, OURO).vara([-0.8, 10.9, 4.3], [-0.8, 11.5, 4.3], 0.06, OURO);
  e.caixa(5.4, 5.8, 0.4, '#5f8a94', -1.3, 5.3, -1.2); jan.push([-1.3, 5.0, -0.95, 2.6, 4.8]);
  e.cil(3.0, 3.2, 4, p, 11.5, 2, -5, 20).esf(3.1, OURO, 11.5, 4.1, -5, 1, 0.85, 1).cil(0.1, 0.3, 1.4, OURO, 11.5, 7.2, -5, 8);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.4; e.caixa(0.8, 1.6, 0.2, '#5f8a94', 11.5 + Math.sin(a) * 3.05, 2.2, -5 + Math.cos(a) * 3.05, a); jan.push([11.5 + Math.sin(a) * 3.14, 2.2, -5 + Math.cos(a) * 3.14, 0.7, 1.5, a]); }
  e.cil(0.55, 0.6, 5, p, -11, 0.8, 5, 12, MEIA, 0.5).cil(0.55, 0.6, 3, p2, -9.6, 1.5, -3, 12).pedra(1, s2, -11.5, 0.4, -1, 0.7, 2).pedra(0.8, p, 9.5, 0.4, 5.5, 0.7, 1);
  [[-8, 2.6, 4, ROSA], [7.5, 2.6, 3.8, CORAL], [3.7, 5.8, 3.4, TURQ], [-6, 10.0, 3.9, LILAS], [9, 1, 2, OURO]].forEach(([x, y, z, c], i) => { for (let k = 0; k < 5; k++) e.bolota(0.35 + (k % 3) * 0.12, c, x + Math.sin(k * 2 + i) * 0.6, y + (k % 2) * 0.2, z + Math.cos(k * 2 + i) * 0.5); });
  return e.fim({ flatShading: true });
}

// Casas de vidro ligadas por túneis.
const DOMOS = [[21, 1.5, 5.0], [25.5, -7.5, 3.7], [20.5, 10.8, 3.6]];
function casasDeVidro(altura, g) {
  const e = escultura({ longe: true }), vidros = escultura({ longe: true }), y0 = 0;
  DOMOS.forEach(([x, z, r], k) => {
    e.cil(r + 0.35, r + 0.6, 1.0, ['#8fa8b8', '#f2f6f8'], x, y0 + 0.2, z, 32).cil(r - 0.1, r - 0.1, 0.1, k === 1 ? '#7fc06a' : '#d9b27a', x, y0 + 0.72, z, 32).anel(r + 0.12, 0.13, '#ffb35c', x, y0 + 0.72, z, MEIA, 0, TAU, 40);
    for (let i = 0; i < 8; i++) e.por(new THREE.TorusGeometry(r, 0.055, 5, 14, MEIA), '#e8eef2', x, y0 + 0.7, z, 0, i / 8 * TAU);
    e.anel(r * 0.72, 0.05, '#e8eef2', x, y0 + 0.7 + r * 0.69, z, MEIA, 0, TAU, 30).esf(0.3, '#ffb35c', x, y0 + 0.72 + r, z);
    vidros.por(new THREE.SphereGeometry(r, 28, 12, 0, TAU, 0, MEIA), '#bfeeff', x, y0 + 0.7, z);
    // O que tem dentro: casinha, horta, quarto
    if (k === 1) for (let i = 0; i < 9; i++) { const a = i * 2.4, d = 0.7 + (i % 3) * 0.85; e.cil(0.06, 0.08, 0.8, '#8a6242', x + Math.cos(a) * d, y0 + 1.1, z + Math.sin(a) * d, 6).bolota(0.45 + (i % 2) * 0.15, i % 2 ? '#5fb35a' : '#86c95f', x + Math.cos(a) * d, y0 + 1.75, z + Math.sin(a) * d); }
    else { e.em(x, y0 + 0.75, z, -MEIA, 1, b => b.caixa(r * 0.7, 1.5, r * 0.55, k ? '#ff9f8a' : CREME, 0, 0.75, -0.3).cone(r * 0.6, 1.0, k ? '#5b7fc0' : CORAL, 0, 2.0, -0.3, 4, 0, MEIA / 2).caixa(0.5, 0.95, 0.06, '#6b4a30', -r * 0.17, 0.48, r * 0.275 - 0.28).caixa(0.6, 0.5, 0.06, '#ffe08a', r * 0.17, 0.85, r * 0.275 - 0.28)); for (let i = 0; i < 4; i++) e.bolota(0.35, '#6fc06a', x - r * 0.55 + i * 0.1, y0 + 1.0, z - r * 0.5 + i * r * 0.33); }
  });
  for (const [a, b] of [[0, 1], [0, 2]]) {
    const [x1, z1, r1] = DOMOS[a], [x2, z2, r2] = DOMOS[b], d = Math.hypot(x2 - x1, z2 - z1), u = [(x2 - x1) / d, (z2 - z1) / d], p = [x1 + u[0] * r1, y0 + 1.2, z1 + u[1] * r1], q = [x2 - u[0] * r2, y0 + 1.2, z2 - u[1] * r2];
    e.vara(p, q, 0.95, '#dfe8ee', 0.95, 14);
    for (let i = 1; i < 4; i++) { const k = i / 4, m = [p[0] + (q[0] - p[0]) * k, p[1], p[2] + (q[2] - p[2]) * k]; e.vara([m[0] - u[0] * 0.12, m[1], m[2] - u[1] * 0.12], [m[0] + u[0] * 0.12, m[1], m[2] + u[1] * 0.12], 1.03, '#ffb35c', 1.03, 14); }
  }
  const m = e.fim(), v = vidros.fim({ transparent: true, opacity: 0.2, roughness: 0.08, depthWrite: false, emissive: '#7fe0ff', emissiveIntensity: 0.12 });
  v.renderOrder = 2;
  v.receiveShadow = false;
  for (const q of [m, v]) { q.userData.semSombra = true; g.add(q); }
  return v.material;
}

// ── Estação de treino: pedaço de convés com o mastro, o canhão de levantar e a alga elástica
function conves(g, o) {
  const { w, d } = o, e = escultura();
  for (let i = 0; i < 12; i++) e.caixa(w - (i % 3) * 0.12, 0.7, d / 12 - 0.02, i % 2 ? '#a07a56' : '#b58c64', (i % 2 - 0.5) * 0.06, -0.36, -d / 2 + (i + 0.5) * d / 12);
  // Barra: a verga entre dois mastros curtos
  const XB = 0.95, HB = 1.36;
  for (const s of [-1, 1]) e.cil(0.06, 0.075, 1.55, MADEIRA, XB, 0.77, -0.85 + s * 0.82, 10).cil(0.078, 0.078, 0.05, LATAO, XB, 0.5, -0.85 + s * 0.82, 10).esf(0.08, LATAO, XB, 1.56, -0.85 + s * 0.82);
  e.cil(0.024, 0.024, 1.66, LATAO, XB, HB, -0.85, 10, MEIA);
  // Timão, âncora encostada, corda enrolada, balas de canhão
  e.anel(0.3, 0.035, MADEIRA, 1.3, 0.85, 1.15, 0, MEIA).cil(0.06, 0.06, 0.12, LATAO, 1.3, 0.85, 1.15, 10, 0, MEIA).cil(0.06, 0.08, 0.85, MADEIRA, 1.38, 0.42, 1.15, 8);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; e.vara([1.3, 0.85, 1.15], [1.3, 0.85 + Math.cos(a) * 0.42, 1.15 + Math.sin(a) * 0.42], 0.018, MADEIRA); }
  for (let i = 0; i < 3; i++) e.anel(0.2 - i * 0.02, 0.035, '#d9c08a', -1.25, 0.035 + i * 0.06, 1.6);
  for (const [x, y, z] of [[1.25, 0.08, 0.35], [1.25, 0.08, 0.52], [1.4, 0.08, 0.43], [1.3, 0.2, 0.43]]) e.esf(0.085, '#3f4650', x, y, z);
  for (const [x, z, c] of [[-1.35, -1.7, CORAL], [1.4, -1.75, ROSA], [1.42, 1.72, TURQ]]) for (let k = 0; k < 4; k++) e.bolota(0.09 + (k % 2) * 0.04, c, x + Math.sin(k * 2) * 0.1, 0.06 + (k % 2) * 0.07, z + Math.cos(k * 2) * 0.1);
  g.add(molhado(e.fim(), 0.28));
  // Canhãozinho
  const XT = -0.15, ZT = 1.0, CHAO = [XT - 0.34, 0.15, ZT], c = escultura();
  c.cil(0.1, 0.14, 0.66, '#4a525e', 0, 0, 0, 14, 0, MEIA).esf(0.06, '#4a525e', 0.38, 0, 0);
  for (const x of [-0.31, -0.05, 0.2]) c.por(new THREE.TorusGeometry(0.125, 0.016, 6, 18), LATAO, x, 0, 0, 0, MEIA);
  const canhao = c.fim({ roughness: 0.5 });
  canhao.rotation.y = MEIA;
  canhao.position.set(...CHAO);
  g.add(canhao);
  // Alga elástica
  const XE = -0.45, ZE = -0.75, alga = malha(new THREE.CylinderGeometry(0.02, 0.02, 1, 8).rotateX(MEIA), M('#4fbf6a', { roughness: 0.6 }), XE - 0.3, 0.04, ZE);
  g.add(alga);
  const pB = [XB + 0.11, -0.85], pista = o.pista;
  return {
    nome: 'Convés do galeão', caixa: [w, 1.3, d, 0, 0.65, 0], marca: [0, 1.95, 0],
    etapas: [
      { pos: pB, rot: -MEIA, gesto: 'barra', elev: 0.3, sobe: 0.27, maos: AJUDA.maosEm(pB, -MEIA, HB, 0.27, 0.11) },
      { pos: [XT, ZT], rot: -MEIA, gesto: 'tora' },
      { pos: [XE, ZE], rot: -MEIA, gesto: 'elastico' },
      { pos: pista[0], circuito: pista, mundo: true }
    ],
    animar(t, dt, uso) {
      const l = uso[1], k = uso[2];
      if (l) canhao.position.set((l.d.x + l.e.x) / 2 - 0.03, (l.d.y + l.e.y) / 2 - 0.02, (l.d.z + l.e.z) / 2); else canhao.position.set(...CHAO);
      if (k) { alga.position.lerpVectors(k.d, k.e, 0.5); alga.lookAt(g.localToWorld(k.d.clone())); alga.scale.set(1, 1, Math.max(0.1, k.d.distanceTo(k.e))); }
      else { alga.position.set(XE - 0.3, 0.04, ZE); alga.rotation.set(0, 0.4, 0); alga.scale.set(1, 1, 0.5); }
    }
  };
}

function criar() {
  const g = new THREE.Group(), r = rng(8128), NAVIO = [-14, -20], ATL = [5, -36], TRID = [-8.4, -4.2], SUB = [9.4, -8.3], est = m => { m.userData.semSombra = true; m.receiveShadow = false; return m; };
  g.add(ceu('#8fecf2', '#1c86b0', '#0d5476', 190));
  const altura = (x, z) => {
    const d = Math.hypot(x, z);
    let h = suave(6, 17, d) * (Math.sin(x * 0.14 + 0.9) * Math.cos(z * 0.11 + 0.3) * 0.75 + Math.sin(x * 0.31 + z * 0.12) * 0.24) + suave(34, 80, d) * 9;
    h += Math.sin((x * 0.8 + z * 0.6) * 2.1 + Math.sin(z * 0.5) * 0.9) * 0.035 * suave(4.5, 8, d);     // ondinhas da areia
    for (const [a, b, q] of [[...NAVIO, 6], [...SUB, 1.6], [...ATL, 9]]) h *= suave(q, q + 4, Math.hypot(x - a, z - b));
    return h * (1 - suave(13, 16, x) * suave(19, 14, Math.abs(z - 1.5)) * suave(34, 30, x));
  };
  const c1 = new THREE.Color('#d9bf8c'), c2 = new THREE.Color('#c4a56e'), c3 = new THREE.Color('#79aa94'), c4 = new THREE.Color('#4a8a9c');
  const chao = terreno(altura, (x, z, y, c) => c.copy(c1).lerp(c2, 0.5 + 0.5 * Math.sin(x * 0.4 + Math.cos(z * 0.3) * 2)).lerp(c3, Math.max(0, Math.sin(x * 0.19 + 1) * Math.cos(z * 0.17 + 2)) * 0.7 * suave(7, 14, Math.hypot(x, z))).lerp(c4, suave(22, 60, Math.hypot(x, z)) * 0.8));
  molhado(chao.malha, 0.2);
  g.add(chao.malha, superficie(), fachos([[-7, -7, 3.2], [7.5, 2.5, 2.6], [-9, 4, 2.4], [2.5, -13, 3.6], [14, -14, 3.4], [-1, 9.5, 2.8]]));

  // Piso: mosaico antigo, com estrela-do-mar, ondas e conchas
  g.add(molhado(pisoRedondo(3.05, pintura(1024, 1024, (x, W) => {
    x.translate(W / 2, W / 2);
    const disco = (R, c) => { x.fillStyle = c; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.fill(); };
    disco(508, '#c9a24f'); disco(494, '#1f6f8f'); disco(478, '#2f8fa8');
    for (let i = 0; i < 26; i++) {             // ondas em espiral
      x.save(); x.rotate(i / 26 * TAU); x.translate(0, -424);
      x.fillStyle = '#eaf7f0'; x.beginPath(); x.moveTo(-54, 48); x.bezierCurveTo(-34, 44, -26, -42, 14, -42); x.bezierCurveTo(44, -40, 42, 4, 16, 4); x.bezierCurveTo(30, -10, 22, -24, 8, -20); x.bezierCurveTo(-8, -14, 0, 40, 54, 48); x.fill();
      x.restore();
    }
    disco(368, '#c9a24f'); disco(358, '#f4e6c4'); disco(300, '#56b8b8');
    for (let i = 0; i < 30; i++) { x.save(); x.rotate(i / 30 * TAU); x.fillStyle = i % 2 ? '#ff9f8a' : '#ffd0c0'; x.beginPath(); x.arc(0, -329, 23, Math.PI, 0); x.lineTo(0, -306); x.fill(); x.strokeStyle = 'rgba(180,90,80,.5)'; x.lineWidth = 2; for (let k = -2; k <= 2; k++) { x.beginPath(); x.moveTo(0, -308); x.lineTo(k * 9, -346 + Math.abs(k) * 4); x.stroke(); } x.restore(); }
    for (let i = 0; i < 40; i++) { const a = i * 2.4, q = 60 + (i / 40) * 215; x.fillStyle = i % 2 ? 'rgba(255,255,255,.28)' : 'rgba(20,90,110,.22)'; x.beginPath(); x.arc(Math.cos(a) * q, Math.sin(a) * q, 6 + (i % 4) * 4, 0, TAU); x.fill(); }
    x.lineJoin = 'round';
    for (const [R, c, l] of [[262, '#e8704f', 46], [250, '#ffa06f', 26]]) { x.fillStyle = x.strokeStyle = c; x.lineWidth = l; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - MEIA, q = i % 2 ? R * 0.44 : R * 0.86; x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); x.fill(); x.stroke(); }
    x.fillStyle = '#ffd9a8'; for (let i = 0; i < 5; i++) for (let k = 1; k < 7; k++) { const a = i / 5 * TAU - MEIA; x.beginPath(); x.arc(Math.cos(a) * k * 34, Math.sin(a) * k * 34, 10 - k, 0, TAU); x.fill(); }
    x.globalAlpha = 0.13; x.strokeStyle = '#123f52'; x.lineWidth = 3;
    for (let R = 24; R < 508; R += 22) { x.beginPath(); x.arc(0, 0, R, 0, TAU); x.stroke(); }
    for (let i = 0; i < 80; i++) { const a = i / 80 * TAU; x.beginPath(); x.moveTo(Math.cos(a) * 180, Math.sin(a) * 180); x.lineTo(Math.cos(a) * 506, Math.sin(a) * 506); x.stroke(); }
  })), 0.16));

  // Marcos
  const jan = janelas(), jn = [], ja = [];
  const nav = pousar(g, est(molhado(galeao(jn), 0.3)), NAVIO[0], 1.65, NAVIO[1], 0.85, 1.05);
  nav.rotation.set(0.07, 0.85, 0.2);
  nav.updateMatrix();
  const jNav = escultura({ longe: true });
  jn.forEach(([x, y, z, w, h, lado]) => jNav.caixa(lado ? 0.04 : w, h, lado ? w : 0.04, '#3a4a5c', x, y, z));
  const luzNavio = jNav.fim({ emissive: '#ffb14d', emissiveIntensity: 0 });
  est(luzNavio); nav.add(luzNavio);
  pousar(g, est(atlantida(ja)), ATL[0], altura(...ATL) - 0.2, ATL[1], -0.12);
  jan.em(ATL[0], altura(...ATL) - 0.2, ATL[1], -0.12, 1, b => ja.forEach(([x, y, z, w, h, a = 0]) => b.caixa(w, h, 0.06, '#5f8a94', x, y, z, a)));
  const vidroCasas = casasDeVidro(altura, g);
  jan.em(DOMOS[0][0], 0.75, DOMOS[0][1], -MEIA, 1, b => b.caixa(0.5, 0.42, 0.04, '#ffe08a', 0.85, 0.85, 1.14));
  jan.em(DOMOS[2][0], 0.75, DOMOS[2][1], -MEIA, 1, b => b.caixa(0.5, 0.42, 0.04, '#ffe08a', 0.61, 0.85, 0.76));
  const acende = jan.acender(g, '#ffc566', 1.1);

  // Corais, esponjas, pedras e conchas: uma malha só
  const livre = (x, z, f = 0) => { const d = Math.hypot(x, z); return d > 8.2 && longeDaPista(estacao.pista, x, z) > 1.0 + f && Math.hypot(x - 7.3, z - 5.9) > 3.6 + f && Math.hypot(x - SUB[0], z - SUB[1]) > 3.2 + f && Math.hypot(x - NAVIO[0], z - NAVIO[1]) > 7.5 && Math.hypot(x - 2.4, z + 7.4) > 3.2 + f && Math.hypot(x - TRID[0], z - TRID[1]) > 2 + f && Math.hypot(x + 6.6, z + 9) > 1.8 + f && !(x > 13 && Math.abs(z - 1.5) < 17) && Math.hypot(x - ATL[0], z - ATL[1]) > 12 && !(x > 5 && z < -4 && z > -9 && x < 9); };
  const co = escultura({ miudo: true }), cores = [CORAL, ROSA, LILAS, TURQ, OURO, '#ff9a4d', '#7fd86a', '#e8568a'];
  let postos = 0;
  for (let i = 0; i < 400 && postos < 64; i++) {
    const a = r() * TAU, d = 8.4 + r() * r() * 24, x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (!livre(x, z)) continue;
    const tipo = postos++ % 6, c = cores[Math.floor(r() * cores.length)], k = cores[Math.floor(r() * cores.length)];
    co.em(x, altura(x, z) - 0.05, z, r() * TAU, 0.75 + r() * 0.75, b => {
      if (tipo === 0) for (let q = 0; q < 7; q++) { const u = q / 7 * TAU, o = 0.12 + (q % 3) * 0.1; b.vara([0, 0, 0], [Math.cos(u) * o * 2, 0.55 + (q % 3) * 0.22, Math.sin(u) * o * 2], 0.06, c, 0.04).vara([Math.cos(u) * o * 1.2, 0.36, Math.sin(u) * o * 1.2], [Math.cos(u + 0.6) * o * 2.9, 0.72, Math.sin(u + 0.6) * o * 2.9], 0.04, c, 0.028).esf(0.05, CREME, Math.cos(u) * o * 2, 0.56 + (q % 3) * 0.22, Math.sin(u) * o * 2); }
      else if (tipo === 1) for (let q = 0; q < 5; q++) { const u = q * 1.3, h = 0.45 + (q % 3) * 0.25; b.em(Math.cos(u) * 0.2, 0, Math.sin(u) * 0.2, 0, 1, p => p.torno([[0.07, 0], [0.1, h * 0.6], [0.14, h], [0.1, h], [0.075, h * 0.7]], c, 0, 0, 0, 10)); }
      else if (tipo === 2) { b.esf(0.42, c, 0, 0.2, 0, 1.1, 0.8, 1); for (let q = 0; q < 6; q++) b.por(new THREE.TorusGeometry(0.40, 0.03, 4, 12, Math.PI), k, 0, 0.2, 0, 0, q / 6 * Math.PI, 0, 1.12, 0.84, 1.02); }
      else if (tipo === 3) { b.vara([0, 0, 0], [0, 0.4, 0], 0.05, k); for (let q = -4; q <= 4; q++) { const u = q * 0.27; b.vara([0, 0.3, 0], [Math.sin(u) * 0.75, 0.3 + Math.cos(u) * 0.85, 0], 0.028, c, 0.014, 5); } for (let q = 1; q < 4; q++) b.por(new THREE.TorusGeometry(q * 0.24, 0.014, 4, 14, 2.2), c, 0, 0.3, 0, 0, 0, MEIA - 1.1); }
      else if (tipo === 4) for (const [y, s] of [[0.28, 0.5], [0.52, 0.36], [0.72, 0.22]]) b.cil(s, s * 0.35, 0.09, c, 0, y, 0, 14).cil(s * 0.92, s * 0.92, 0.02, k, 0, y + 0.05, 0, 14).cil(0.07, 0.09, 0.26, c, 0, y - 0.15, 0, 8);
      else { b.pedra(0.42, '#7d8a98', 0, 0.16, 0, 0.7, r() * 6).pedra(0.26, '#93a0ac', 0.38, 0.08, 0.16, 0.7, r() * 6); for (let q = 0; q < 6; q++) b.vara([-0.1 + Math.sin(q) * 0.12, 0.4, Math.cos(q) * 0.12], [-0.1 + Math.sin(q) * 0.24, 0.62, Math.cos(q) * 0.24], 0.03, c, 0.018).esf(0.034, CREME, -0.1 + Math.sin(q) * 0.24, 0.64, Math.cos(q) * 0.24); }
    });
  }
  // Conchinhas, estrelas e búzios soltos
  for (let i = 0; i < 40; i++) {
    const a = r() * TAU, d = 3.6 + r() * 8, x = Math.cos(a) * d, z = Math.sin(a) * d, y = altura(x, z), c = cores[i % cores.length];
    if (i % 3 === 0) co.em(x, y + 0.02, z, r() * 6, 0.8 + r() * 0.5, b => { for (let q = 0; q < 5; q++) { const u = q / 5 * TAU; b.vara([0, 0, 0], [Math.cos(u) * 0.14, 0, Math.sin(u) * 0.14], 0.035, c, 0.01, 6); } });
    else if (i % 3 === 1) co.por(new THREE.SphereGeometry(0.075, 10, 5, 0, TAU, 0, MEIA), CREME, x, y, z, 0, r() * 6, 0, 1.1, 0.5, 1);
    else co.cone(0.04, 0.13, c, x, y + 0.035, z, 8, MEIA * 0.9, r() * 6);
  }
  const corais = molhado(co.fim({ side: THREE.DoubleSide, flatShading: true }), 0.3);
  corais.userData.semSombra = true;
  g.add(corais);

  // Algas altas, balançando
  const al = escultura();
  for (let k = 0; k < 4; k++) { const geo = new THREE.PlaneGeometry(0.24, 3.4, 2, 14).translate(0, 1.7, 0), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 3.4; p.setX(i, p.getX(i) * (0.55 + Math.sin(y * 19 + k) * 0.22) * (1.15 - y * 0.8) * 1.9 + Math.sin(y * 5 + k * 2) * 0.12); p.setZ(i, Math.abs(p.getX(i)) * 0.2 + Math.cos(y * 4 + k) * 0.1); } geo.computeVertexNormals(); al.por(geo, ['#2f8f5a', '#a8e06a'], Math.cos(k * 1.6) * 0.18, 0, Math.sin(k * 1.6) * 0.18, 0, k * 1.6, 0, 1, 0.65 + k * 0.13, 1); }
  const modelo = al.fim({ side: THREE.DoubleSide }), pes = [];
  for (let i = 0; i < 900 && pes.length < 96; i++) { const a = r() * TAU, d = pes.length < 26 ? 10 + r() * 4 : 13 + r() * 24, x = Math.cos(a) * d, z = Math.sin(a) * d; if (livre(x, z, 0.2) && (z < 1 || d > 16) && (d > 24 || Math.cos(a - Math.atan2(NAVIO[1], NAVIO[0])) < 0.955) && (d > 30 || Math.cos(a - Math.atan2(ATL[1], ATL[0])) < 0.985) && Math.sin(x * 0.32 + 1) * Math.cos(z * 0.3) > -0.12) pes.push([x, z]); }
  modelo.material.onBeforeCompile = s => {
    s.uniforms.uT = mar.t;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', `#include <begin_vertex>
      float fA = instanceMatrix[3].x * 0.5 + instanceMatrix[3].z * 0.4, kA = position.y * position.y * 0.055;
      transformed.x += (sin(uT * 0.9 + fA + position.y * 0.9) + 0.6) * kA; transformed.z += cos(uT * 0.7 + fA * 1.3 + position.y * 0.7) * kA * 0.7;`);
  };
  modelo.material.customProgramCacheKey = () => 'algas';
  const algas = new THREE.InstancedMesh(modelo.geometry, modelo.material, pes.length), ob = new THREE.Object3D();
  pes.forEach(([x, z], i) => { ob.position.set(x, altura(x, z) - 0.05, z); ob.rotation.y = r() * TAU; const s = 0.7 + r() * 0.9; ob.scale.set(s, s * (0.8 + r() * 0.6), s); ob.updateMatrix(); algas.setMatrixAt(i, ob.matrix); if (Math.hypot(x, z) < 13) barreira(g, x, z, 0.22, altura(x, z)); });
  algas.castShadow = algas.receiveShadow = true;
  algas.frustumCulled = false;
  algas.userData.passa = algas.userData.semSombra = true;
  g.add(algas);

  // ── Objetos em volta da mesa
  const { reg, qd, ls, dc, tl } = basico(g, altura, 'fundodomar', { quadro: { moldura: '#5f86a8', suporte: '#8fb0c4', fundo: '#0b3a52', tinta: '#8ff6ee', feito: '#ff8f6b', luz: true }, tipoQuadro: 'holo', lousa: MADEIRA, telao: 'lua' });
  const gel = conchaGeladeira();
  pousar(g, gel.grupo, -4.65, 0, 0.05, MEIA);
  const gr = armario();
  pousar(g, gr.grupo, 4.6, 0, 1.35, -MEIA);

  // Fumarola quentinha
  const FUM = [-1.85, 3.05], fu = escultura();
  for (const [x, z, h, s] of [[0, 0, 0.62, 0.24], [0.32, 0.12, 0.38, 0.18], [-0.27, 0.16, 0.3, 0.17]]) fu.torno([[s * 1.5, 0], [s * 1.1, h * 0.3], [s * 0.85, h * 0.7], [s * 0.7, h], [s * 0.45, h], [s * 0.4, h * 0.6]], ['#4a4552', '#8a7f8c'], x, 0, z, 11);
  for (const [x, z, q] of [[0.5, -0.15, 0.13], [-0.5, -0.05, 0.15], [0.1, 0.42, 0.14], [-0.2, -0.36, 0.12]]) fu.pedra(q, '#6f6878', x, 0.06, z, 0.7, x * 9);
  for (let i = 0; i < 9; i++) { const a = i * 0.7; fu.vara([Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4], [Math.cos(a) * 0.44, 0.2 + (i % 3) * 0.06, Math.sin(a) * 0.44], 0.018, CREME).esf(0.034, '#e8433a', Math.cos(a) * 0.44, 0.22 + (i % 3) * 0.06, Math.sin(a) * 0.44, 1, 1.4, 1); }
  pousar(g, fu.fim({ side: THREE.DoubleSide, flatShading: true }), FUM[0], 0, FUM[1]);
  const lava = M('#ff7a3d', { emissive: '#ff5a1f', emissiveIntensity: 1.7 });
  for (const [x, z, h, s] of [[0, 0, 0.55, 0.12], [0.32, 0.12, 0.33, 0.09], [-0.27, 0.16, 0.26, 0.085]]) g.add(malha(cil(s, s, 0.02, 12), lava, FUM[0] + x, h, FUM[1] + z, false));
  const luzF = new THREE.PointLight('#ff9a5a', 4.5, 8, 1.8);
  luzF.position.set(FUM[0], 1.0, FUM[1]);
  g.add(luzF);

  // Estrela-do-mar gigante de sentar
  const es = escultura();
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + MEIA; es.vara([0, 0.24, 0], [Math.cos(a) * 0.86, 0.13, Math.sin(a) * 0.86], 0.25, '#ff8f5c', 0.1, 12).esf(0.1, '#ff8f5c', Math.cos(a) * 0.86, 0.13, Math.sin(a) * 0.86); for (let k = 1; k < 5; k++) es.esf(0.042, '#ffd9a8', Math.cos(a) * k * 0.19, 0.42 - k * 0.045, Math.sin(a) * k * 0.19); }
  es.esf(0.36, '#ff8f5c', 0, 0.22, 0, 1, 0.66, 1).cil(0.24, 0.24, 0.03, '#ffb58a', 0, 0.45, 0, 16);
  pousar(g, molhado(es.fim(), 0.28), 1.11, 0, 4.2, -2.88);

  // Polvo baterista no palco de concha
  const PALCO = [-3.8, -3.75], rp = Math.atan2(-PALCO[0], -PALCO[1]), pq = escultura();
  pq.cil(1.02, 1.1, 0.14, ['#c9758f', '#ffc4d2'], 0, 0.07, 0, 30);
  for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; pq.esf(0.075, i % 2 ? CREME : '#ffb0c4', Math.cos(a) * 1.04, 0.09, Math.sin(a) * 1.04, 1, 0.8, 1); }
  // Tambores: baldes, conchas e um prato de latão
  for (const [x, z, h, s, c] of [[-0.42, 0.42, 0.34, 0.17, CORAL], [0.0, 0.56, 0.26, 0.2, TURQ], [0.42, 0.42, 0.34, 0.17, OURO]]) pq.cil(s, s * 0.85, h, c, x, 0.14 + h / 2, z, 16).cil(s * 0.98, s * 0.98, 0.02, CREME, x, 0.15 + h, z, 16).anel(s, 0.014, LATAO, x, 0.14 + h, z);
  for (const s of [-1, 1]) pq.cil(0.012, 0.012, 0.62, LATAO, s * 0.72, 0.45, 0.12, 6).cil(0.17, 0.17, 0.012, '#f0c95a', s * 0.72, 0.77, 0.12, 18);
  pousar(g, pq.fim(), PALCO[0], 0, PALCO[1], rp);
  const polvo = new THREE.Group(), corpo = new THREE.Group(), pc = escultura(), POL = '#b06ae0', POL2 = '#d9a8f5';
  pousar(g, polvo, PALCO[0], 0.14, PALCO[1], rp);
  pc.esf(0.36, ['#9a55cc', '#c98af0'], 0, 0.72, -0.12, 1, 1.12, 1).esf(0.27, POL, 0, 0.36, 0, 1.15, 0.8, 1);
  for (const [x, y, z] of [[-0.2, 1.0, -0.2], [0.16, 1.05, -0.16], [0.02, 0.98, 0.14], [-0.26, 0.76, -0.3], [0.28, 0.72, -0.26]]) pc.esf(0.045, POL2, x, y, z, 1, 0.8, 1);
  for (const s of [-1, 1]) pc.esf(0.085, '#ffffff', s * 0.13, 0.6, 0.19).esf(0.046, '#1d1b1f', s * 0.125, 0.6, 0.255).esf(0.015, '#ffffff', s * 0.11, 0.62, 0.295).esf(0.04, ROSA, s * 0.2, 0.47, 0.2, 1, 0.6, 0.5);
  pc.por(new THREE.TorusGeometry(0.055, 0.013, 6, 12, Math.PI), '#4a1f5f', 0, 0.47, 0.265, 0.1, 0, Math.PI);
  // Fones de concha
  pc.por(new THREE.TorusGeometry(0.36, 0.022, 6, 22, Math.PI), OURO, 0, 0.66, 0).esf(0.09, CORAL, 0.36, 0.64, 0, 0.6, 1, 1).esf(0.09, CORAL, -0.36, 0.64, 0, 0.6, 1, 1);
  corpo.add(pc.fim({ roughness: 0.55 }));
  polvo.add(corpo);
  const tentaculo = (pts, raio = 0.075) => { const e = escultura(), cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), n = 11; for (let i = 0; i < n; i++) { const p = cv.getPoint(i / (n - 1)), s = raio * (1 - i / n * 0.68); e.esf(s, i % 2 ? '#a862d8' : POL, p.x, p.y, p.z); if (i % 2) e.esf(s * 0.42, POL2, p.x, p.y - s * 0.72, p.z); } return e.fim({ roughness: 0.55 }); };
  for (const [a, q] of [[2.2, 1], [2.9, -1], [3.7, 1], [4.4, -1]]) corpo.add(tentaculo([[0, 0.24, 0], [Math.sin(a) * 0.35, 0.08, Math.cos(a) * 0.35], [Math.sin(a + q * 0.2) * 0.65, 0.05, Math.cos(a + q * 0.2) * 0.65], [Math.sin(a + q * 0.5) * 0.8, 0.14, Math.cos(a + q * 0.5) * 0.8]]));
  const bracos = [[-0.42, 0.4, 0.36], [0.42, 0.4, 0.36], [-0.7, 0.1, 0.66], [0.7, 0.1, 0.66]].map(([x, z, y], i) => {
    const pv = new THREE.Group(), s = Math.sign(x), t = tentaculo([[0, 0, 0], [x * 0.6, 0.16, z * 0.5 - 0.02], [x * 0.95, y - 0.16, z * 0.8]], 0.066), b = escultura();
    pv.position.set(s * 0.12, 0.32, 0.06);
    b.vara([x * 0.95 - s * 0.05, y - 0.12, z * 0.8 - 0.06], [x * 0.98 - s * 0.12, y - 0.06, z + 0.06], 0.014, CREME).esf(0.028, CORAL, x * 0.98 - s * 0.12, y - 0.06, z + 0.07);
    pv.add(t, b.fim());
    corpo.add(pv);
    return pv;
  });

  // Baú do tesouro
  const BAU = [-4.15, 3.95], rb = Math.atan2(-BAU[0], -BAU[1]), ba = escultura(), bau = new THREE.Group();
  ba.caixa(1.0, 0.44, 0.62, MADEIRA, 0, 0.24, 0).caixa(0.88, 0.04, 0.5, '#e0a52e', 0, 0.45, 0);
  for (const x of [-0.4, 0, 0.4]) ba.caixa(0.08, 0.47, 0.66, LATAO, x, 0.24, 0);
  ba.caixa(0.16, 0.16, 0.04, '#b5832f', 0, 0.36, 0.34);
  for (let i = 0; i < 34; i++) ba.cil(0.05, 0.05, 0.014, i % 3 ? OURO : '#ffe08a', (r() - 0.5) * 0.76, 0.47 + r() * 0.07, (r() - 0.5) * 0.38, 12, r() * 0.7, r() * 0.7);
  for (const [x, z, c] of [[-0.24, 0.08, '#e8433a'], [0.2, -0.06, '#4fd0a0'], [0.05, 0.14, '#6a8cf0']]) ba.por(new THREE.OctahedronGeometry(0.06, 0), c, x, 0.55, z);
  ba.vara([0.3, 0.5, 0.05], [0.36, 0.72, 0.02], 0.02, OURO).torno([[0.02, 0], [0.09, 0.06], [0.1, 0.16], [0.085, 0.16], [0.07, 0.07]], OURO, 0.36, 0.7, 0.02, 12);
  for (const [x, z] of [[0.62, 0.3], [0.7, 0.12], [-0.62, 0.36], [0.5, 0.45], [-0.45, 0.48]]) ba.cil(0.05, 0.05, 0.014, OURO, x, 0.012, z, 12);
  bau.add(molhado(ba.fim({ side: THREE.DoubleSide, roughness: 0.5 }), 0.26));
  const tampaB = new THREE.Group(), tb = escultura();
  tampaB.position.set(0, 0.47, -0.31);
  tb.por(new THREE.CylinderGeometry(0.31, 0.31, 1.0, 16, 1, false, 0, Math.PI), MADEIRA, 0, 0, 0.31, 0, 0, MEIA);
  for (const x of [-0.4, 0, 0.4]) tb.por(new THREE.CylinderGeometry(0.325, 0.325, 0.08, 16, 1, false, 0, Math.PI), LATAO, x, 0, 0.31, 0, 0, MEIA);
  tampaB.add(tb.fim({ side: THREE.DoubleSide }));
  bau.add(tampaB);
  const brilhoB = new THREE.Object3D();
  brilhoB.position.set(0, 0.62, 0.05); brilhoB.userData.halo = { cor: '#ffcf5a', raio: 0.9, forca: 0.45 };
  bau.add(brilhoB);
  pousar(g, bau, BAU[0], 0, BAU[1], rb);

  // Água-viva de pular
  const MED = [6.9, -1.5], yM = altura(...MED), me = new THREE.Group(), cupula = escultura(), mGel = o => new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, transparent: true, opacity: 0.78, roughness: 0.25, emissive: '#ff6fb0', emissiveIntensity: 0.22 }, o));
  const sino = (e, s, a, b) => e.por(new THREE.SphereGeometry(s, 24, 10, 0, TAU, 0, MEIA), [a, b], 0, 0, 0, 0, 0, 0, 1, 0.62, 1).por(new THREE.TorusGeometry(s * 0.98, s * 0.06, 6, 26), b, 0, 0, 0, MEIA);
  sino(cupula, 0.82, '#ff8fc0', '#ffd0e6');
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; cupula.esf(0.085, CREME, Math.cos(a) * 0.5, 0.4, Math.sin(a) * 0.5, 1, 0.5, 1); }
  const pele = cupula.fim();
  pele.material.dispose(); pele.material = mGel();
  me.add(pele);
  const saia = escultura();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; for (let k = 0; k < 4; k++) saia.esf(0.055 - k * 0.008, i % 2 ? '#ffb0d6' : '#ff8fc0', Math.cos(a) * (0.7 - k * 0.03 + Math.sin(k + i) * 0.03), -0.04 - k * 0.085, Math.sin(a) * (0.7 - k * 0.03)); }
  me.add(saia.fim());
  pousar(g, me, MED[0], yM + 0.3, MED[1]);
  me.userData.halo = { cor: '#ff8fc8', raio: 1.15, forca: 0.4 };
  barreira(g, MED[0], MED[1], 0.72, yM);

  // Tridente na pedra, entre colunas caídas
  const td = escultura(), yT = altura(...TRID);
  td.pedra(0.75, '#7d8a98', 0, 0.28, 0, 0.62, 1.2).pedra(0.45, '#93a0ac', 0.6, 0.16, 0.35, 0.7, 2.4).pedra(0.4, '#6f7c8a', -0.6, 0.14, 0.3, 0.7, 3.3);
  td.cil(0.3, 0.33, 1.9, ['#bcd0cc', '#eef6ee'], -1.35, 0.95, -0.7, 14).caixa(0.8, 0.16, 0.8, '#eef6ee', -1.35, 1.96, -0.7).caixa(0.8, 0.16, 0.8, '#eef6ee', -1.35, 0.04, -0.7).cil(0.3, 0.32, 1.7, ['#bcd0cc', '#eef6ee'], 0.7, 0.32, -1.25, 14, 0, MEIA).cil(0.3, 0.33, 1.1, ['#bcd0cc', '#eef6ee'], 1.5, 0.5, -0.35, 14);
  for (const [x, z, c] of [[-0.7, 0.62, CORAL], [1.0, 0.45, LILAS], [-1.6, -0.1, OURO]]) for (let k = 0; k < 5; k++) td.vara([x, 0, z], [x + Math.sin(k * 1.3) * 0.2, 0.3 + (k % 2) * 0.12, z + Math.cos(k * 1.3) * 0.2], 0.035, c, 0.022);
  pousar(g, molhado(td.fim(), 0.3), TRID[0], yT, TRID[1], Math.atan2(-TRID[0], -TRID[1]));
  const tri = new THREE.Group(), t3 = escultura();
  t3.cil(0.032, 0.032, 1.5, LATAO, 0, 0.5, 0, 10).esf(0.06, LATAO, 0, 1.2, 0).vara([-0.24, 1.3, 0], [0.24, 1.3, 0], 0.03, OURO);
  for (const x of [-0.24, 0, 0.24]) t3.vara([x, 1.28, 0], [x, 1.72 + (x ? 0 : 0.12), 0], 0.026, OURO, 0.018).cone(0.055, 0.14, OURO, x, 1.77 + (x ? 0 : 0.12), 0, 6);
  tri.add(t3.fim({ roughness: 0.3, metalness: 0.4, emissive: '#7a4a00', emissiveIntensity: 0.5 }));
  tri.userData.halo = { cor: '#8ff0ff', raio: 1.1, forca: 0.4, y: 1.5 };
  pousar(g, tri, TRID[0], yT + 0.25, TRID[1], Math.atan2(-TRID[0], -TRID[1]));
  tri.rotation.z = 0.12;

  const sub = submarino();
  pousar(g, sub.grupo, SUB[0], altura(...SUB), SUB[1], -0.12);

  // ── Vida marinha
  // Cardumes: um desenho para cada
  const peixe = (a, b) => { const e = escultura({ longe: true, miudo: true }); e.esf(0.12, a, 0, 0, 0, 0.42, 0.8, 1.35).esf(0.121, b, 0, 0, 0.03, 0.43, 0.8, 0.35).cone(0.085, 0.13, b, 0, 0, -0.2, 4, MEIA, 0, 0).caixa(0.012, 0.08, 0.12, b, 0, 0.1, -0.02); for (const s of [-1, 1]) e.esf(0.02, '#1d1b1f', s * 0.036, 0.022, 0.115); return e.fim({ roughness: 0.5 }); };
  const cardume = (n, a, b, [cx, cy, cz], raio, vel, abre, s = 1) => {
    const m = peixe(a, b);
    return nuvemDe(g, m.geometry, m.material, n, r, (o, d, t, i) => {
      const w = t * vel + d.a * abre, q = raio * (1 + (d.b - 0.5) * 0.35), x = Math.cos(w) * q, z = Math.sin(w) * q * 0.72;
      o.position.set(cx + x, cy + (d.c - 0.5) * 1.4 + Math.sin(w * 2 + d.d * 6) * 0.3, cz + z);
      o.rotation.set(0, Math.atan2(-Math.sin(w) * vel, Math.cos(w) * 0.72 * vel) + Math.sin(t * 9 + i) * 0.16, 0);
      o.scale.setScalar(s * (0.75 + d.d * 0.5));
    });
  };
  const peixes = [cardume(26, '#ff9a3d', '#fff4e0', [-9.5, 3.1, -9.5], 4.0, 0.16, 1.5), cardume(30, '#4fa8f0', '#ffe066', [4, 3.6, -11], 7, -0.12, 1.3, 1.1), cardume(22, '#ffd23f', '#5a4fc0', [9.5, 2.4, 9.5], 3.4, 0.2, 1.9, 0.9), cardume(34, '#d7eef5', '#8fb8d0', [0, 7.5, -4], 11, 0.09, 1.1, 1.3)];
  // Águas-vivas que brilham
  const aguas = [[-10.5, 3.2, 1.5, '#8f7bff', '#c9baff', '#8f9bff'], [-4.5, 4.4, -11, '#ff8fc0', '#ffd0e6', '#ff8fc8'], [11.5, 3.6, -3.5, '#5fe0d8', '#c4fff6', '#6ff0e8'], [3, 4.6, 11.5, '#ffb070', '#ffe2c4', '#ffb87a'], [-9, 4.0, 9.5, '#5fe0d8', '#c4fff6', '#6ff0e8'], [13.5, 5.2, 11, '#8f7bff', '#c9baff', '#8f9bff'], [1, 5.6, -15, '#8f7bff', '#c9baff', '#8f9bff']].map(([x, y, z, a, b, luz], i) => {
    const G = new THREE.Group(), e = escultura(), f = escultura();
    sino(e, 0.34, a, b);
    const m = e.fim(); m.material.dispose(); m.material = mGel({ emissive: luz, emissiveIntensity: 0.4 }); m.castShadow = false;
    for (let k = 0; k < 7; k++) { const u = k / 7 * TAU, l = 0.6 + (k % 3) * 0.25; f.vara([Math.cos(u) * 0.2, 0, Math.sin(u) * 0.2], [Math.cos(u) * 0.24 + 0.05, -l * 0.5, Math.sin(u) * 0.24], 0.016, b, 0.012, 5).vara([Math.cos(u) * 0.24 + 0.05, -l * 0.5, Math.sin(u) * 0.24], [Math.cos(u) * 0.18, -l, Math.sin(u) * 0.18], 0.012, b, 0.004, 5); }
    const fr = f.fim({ transparent: true, opacity: 0.6, emissive: luz, emissiveIntensity: 0.3 }); fr.castShadow = false;
    G.add(m, fr);
    G.userData.passa = G.userData.semSombra = true;
    G.userData.halo = { cor: luz, raio: 0.95, forca: 0.5, movel: true };
    g.add(G);
    return { G, m, fr, x, y, z, i };
  });
  // Baleia: dá uma volta larga lá no alto
  const bal = new THREE.Group(), bc = escultura({ longe: true }), cauda = new THREE.Group(), bt = escultura({ longe: true });
  bc.esf(1, ['#dfeef2', '#3f6f94'], 0, 0, 0, 1.5, 1.35, 4.0).esf(0.9, '#3f6f94', 0, 0.3, 0.2, 1.62, 1.3, 4.2).cone(0.95, 3.4, '#3f6f94', 0, 0.2, -4.4, 12, -MEIA);
  for (const s of [-1, 1]) bc.esf(0.12, '#1d2333', s * 1.32, 0.05, 2.0).esf(0.5, '#345f82', s * 1.9, -0.7, 1.0, 1.9, 0.22, 0.8);
  for (let i = -3; i <= 3; i++) bc.caixa(0.05, 0.04, 3.2, '#b9d0da', i * 0.26, -1.28 + Math.abs(i) * 0.05, 1.4);
  for (const s of [-1, 1]) bt.esf(0.62, '#345f82', s * 0.85, 0, -0.55, 1.7, 0.16, 0.75);
  bal.add(est(bc.fim({ roughness: 0.6 })));
  cauda.position.set(0, 0.2, -5.9);
  cauda.add(est(bt.fim({ roughness: 0.6 })));
  bal.add(cauda);
  // Arraias
  const arraias = [0, 1].map(i => {
    const G = new THREE.Group(), e = escultura({ longe: true }), asas = [-1, 1].map(s => { const pv = new THREE.Group(), a = escultura({ longe: true }); a.por(new THREE.SphereGeometry(0.5, 10, 6), '#41588a', s * 0.62, 0, -0.05, 0, s * 0.35, 0, 1.55, 0.1, 0.72); pv.add(est(a.fim())); G.add(pv); return { pv, s }; });
    e.esf(0.5, ['#eaf2f6', '#41588a'], 0, 0, 0, 0.8, 0.28, 1.15).vara([0, 0, -0.5], [0, 0.03, -1.7], 0.03, '#41588a', 0.008, 5);
    for (const s of [-1, 1]) e.vara([s * 0.2, 0, 0.5], [s * 0.24, -0.02, 0.76], 0.05, '#41588a', 0.03, 6);
    G.add(est(e.fim()));
    return { G, asas, i };
  });
  for (const o of [bal, ...arraias.map(a => a.G)]) { o.userData.passa = o.userData.semSombra = true; g.add(o); }

  // Bolhas: das fontes do cenário e da respiração das pessoas
  const matB = new THREE.MeshStandardMaterial({ color: '#e8fbff', transparent: true, opacity: 0.42, roughness: 0.05, emissive: '#9ff0ff', emissiveIntensity: 0.25, depthWrite: false }), geoB = new THREE.SphereGeometry(1, 9, 7);
  const FONTES = [[FUM[0], 0.7, FUM[1]], [FUM[0] + 0.3, 0.45, FUM[1] + 0.1], [-9.5, 0.2, 1.5], [6, 0.2, -11], [BAU[0], 0.6, BAU[1]], [10.5, 0.2, 2.8], [-4.4, 0.9, 0.1], [NAVIO[0] + 2, 1.5, NAVIO[1] + 2], [0.5, 0.1, 10]];
  const bolhas = nuvemDe(g, geoB, matB, 72, r, (o, d, t, i) => { const f = FONTES[i % FONTES.length], k = (t * (0.07 + d.a * 0.05) + d.b) % 1; o.position.set(f[0] + Math.sin(k * 14 + d.c * 9) * 0.16 * (1 + k * 2), f[1] + k * 9, f[2] + Math.cos(k * 12 + d.d * 9) * 0.16 * (1 + k * 2)); o.scale.setScalar((0.018 + d.c * 0.05) * (0.7 + k) * suave(0, 0.05, k) * (1 - suave(0.9, 1, k))); });
  let gente = [];
  const alvoG = new THREE.Vector3(), respira = nuvemDe(g, geoB, matB, 40, r, (o, d, t, i) => {
    const q = gente[i % Math.max(1, gente.length)], ciclo = (t / 4.2 + (i % Math.max(1, gente.length)) * 0.37) % 1, k = (ciclo - (Math.floor(i / Math.max(1, gente.length)) % 6) * 0.045) / 0.62;
    if (!q || k <= 0 || k >= 1) { o.scale.setScalar(0.0001); return; }
    q.getWorldPosition(alvoG);
    const a = q.rotation.y;
    o.position.set(alvoG.x + Math.sin(a) * 0.3 + Math.sin(k * 11 + d.a * 8) * 0.07, alvoG.y + 1.1 + k * 1.7, alvoG.z + Math.cos(a) * 0.3 + Math.cos(k * 9 + d.b * 8) * 0.07);
    o.scale.setScalar((0.012 + d.c * 0.02) * suave(0, 0.1, k) * (1 - suave(0.85, 1, k)));
  });

  reg.add({ id: 'geladeira', nome: 'Concha-geladeira', pos: [-3.4, 0.1], olhar: [-5, 0.1], gesto: 'pegar', redor: [[0, 0], [-0.7, 0.6], [0.2, 1.3], [0.85, 0.65]], caixa: [1.7, 1.7, 1.8, -4.6, 0.85, 0.05] });
  reg.add({ id: 'guarda', nome: 'Armário do navio', pos: [3.4, 1.55], olhar: [5, 1.55], gesto: 'vestir', caixa: [1.0, 2.0, 2.2, 4.55, 1.0, 1.35] });
  reg.add({ id: 'fumarola', nome: 'Esquentar as mãos na fumarola', pos: [-1.42, 2.3], olhar: FUM, base: 'joelhos', gesto: 'aquecer', redor: [[0, 0], [0.85, -0.1], [-0.85, 0.05], [1.55, 0.3]], caixa: [1.4, 0.9, 1.2, FUM[0], 0.45, FUM[1]] });
  reg.add({ id: 'estrela', nome: 'Sentar na estrela-do-mar', pos: [1.11, 4.2], rot: -2.88, chegada: [0.79, 2.98], base: 'sentado', hip: 0.46, gesto: 'relaxar', caixa: [1.9, 0.6, 1.8, 1.11, 0.3, 4.2], marca: [1.11, 1.0, 4.2] });
  reg.add({ id: 'polvo', nome: 'Dançar com o polvo', pos: [-2.5, -2.5], olhar: PALCO, gesto: 'dancar', emote: ['♪', '#c9a0ff', 0.7], redor: [[0, 0], [-0.9, 0.1], [0.2, 0.95], [-0.8, 1.0]], caixa: [2.2, 1.6, 2.2, PALCO[0], 0.8, PALCO[1]], marca: [PALCO[0], 1.75, PALCO[1]] });
  const qb = [BAU[0] + Math.sin(rb) * 0.95, BAU[1] + Math.cos(rb) * 0.95];
  reg.add({ id: 'bau', nome: 'Abrir o baú do tesouro', pos: qb, olhar: BAU, base: 'joelhos', gesto: 'coletar', emote: ['✦', '#ffd45e', 0.9], redor: [[0, 0], [-0.8, 0.1], [0.8, 0.1], [0, 0.95]], caixa: [1.3, 0.9, 1.3, BAU[0], 0.45, BAU[1]], marca: [BAU[0], 1.3, BAU[1]] });
  reg.add({ id: 'aguaviva', nome: 'Pular na água-viva', pos: MED, rot: Math.atan2(-MED[0], -MED[1]), chegada: [5.85, -1.25], gesto: 'pular', elev: 0.74, redor: [[0, 0], [-1.6, -0.9], [1.6, -0.9], [0, 1.6]], caixa: [1.7, 1.1, 1.7, MED[0], 0.5, MED[1]], marca: [MED[0], 1.35, MED[1]] });
  const sb = [SUB[0] - 0.35 * Math.cos(0.12), SUB[1] - 0.35 * Math.sin(0.12)];
  reg.add({ id: 'submarino', nome: 'Pilotar o submarino', pos: sb, rot: -MEIA - 0.12, chegada: [8.2, -6.6], base: 'sentado', hip: 0.45, elev: 1.06, gesto: 'dirigir', redor: [[0, 0], [0.85, 0], [-0.85, 0], [0, 0.95]], caixa: [4.2, 2.7, 1.9, SUB[0], 1.3, SUB[1]], marca: [SUB[0], 3.1, SUB[1]] });
  reg.add({ id: 'galeao', nome: 'Espiar o galeão naufragado', pos: [-6.6, -9.0], olhar: NAVIO, gesto: 'espiar', redor: [[0, 0], [0.85, 0], [-0.85, 0], [0, 0.95]], caixa: [8, 7, 9, NAVIO[0], 3, NAVIO[1]], marca: [-7.1, 1.9, -9.8] });
  const nt = Math.hypot(...TRID), qt = [TRID[0] - TRID[0] / nt * 1.2, TRID[1] - TRID[1] / nt * 1.2];
  reg.add({ id: 'tridente', nome: 'Tentar tirar o tridente da pedra', pos: qt, olhar: TRID, gesto: 'pegar', emote: ['✦', '#8ff0ff', 1.3], redor: [[0, 0], [0.9, 0.2], [-0.9, 0.3], [0, 1.0]], caixa: [1.6, 2.4, 1.6, TRID[0], 1.2, TRID[1]], marca: [TRID[0], yT + 2.55, TRID[1]] });

  const tar = bichoCenario(g, altura, 'tartaruga', [[4.3, -0.9, 6, 'parado', 0.55], [5.6, 3.2, 3, 'parado', 1.1], [1.0, 6.3, 5, 'parado', 0.8], [-5.0, 5.6, 3, 'comendo', 1.2], [-6.6, 0.6, 5, 'parado', 0.9], [-5.6, -6.0, 3, 'parado', 1.5], [0, -8.0, 4, 'parado', 1.8], [5.0, -6.0, 5, 'parado', 0.9]], { vel: 0.55, voa: true, escala: 1.35, vy: 0.5, brinca: { pos: [3.75, -1.55], pet: [4.2, -1.05], y: 0.55 } });
  reg.add({ id: 'tartaruga', nome: 'Fazer carinho na tartaruga', pos: [3.75, -1.55], olhar: [4.2, -1.05], base: 'joelhos', gesto: 'carinho', emote: ['♥', '#ff8fab', 1.1], redor: [[0, 0], [0.75, -0.5], [-0.75, -0.5], [0, -1.15]], pai: tar.grupo, caixa: [0.7, 0.5, 0.7, 0, 0.2, 0], marca: [0, 0.75, 0] });

  g.add(new THREE.HemisphereLight('#c4f4ff', '#4a8a94', 1.45), sol('#eafff2', 2.3, -7, 10, 7));
  mar.forca.value = 1;

  return {
    grupo: g, neblina: new THREE.Fog('#1c86b0', 13, 88), altura, grav: 0.5, piso: alturaDaMalha(chao.geo),
    objetos: reg.objetos, alvos: reg.alvos, quadro: qd, descanso: dc, telao: tl, lousa: ls, palco: { pos: [3.7, 3.8] }, pet: tar, clima, luzes, natal, estacao,
    anoitecer(k) {
      acende(k);
      mar.forca.value = 1 - k * 0.72;
      luzNavio.material.emissiveIntensity = k * 0.9;
      vidroCasas.emissiveIntensity = 0.12 + k * 0.55;
      aguas.forEach(a => { a.m.material.emissiveIntensity = 0.4 + k * 0.7; a.fr.material.emissiveIntensity = 0.3 + k * 0.6; });
      pele.material.emissiveIntensity = 0.22 + k * 0.6;
    },
    atualizar(t, dt, cam, ctx) {
      const em = ctx.ativos;
      mar.t.value = t % 7200;
      tl.animar(t);
      gel.animar(em.has('geladeira'), dt, t);
      gr.animar(em.has('guarda'), dt, t);
      reg.animar(t, ctx.marcas, em);
      tar.livre = !em.has('tartaruga');
      tar.animar(t, dt, em.has('tartaruga'), ctx.emotes);
      gente = Object.values(ctx.bonecos || {}).filter(b => b && b.b && b.b.grupo).map(b => b.b.grupo);
      bolhas(t); respira(t);
      peixes.forEach(f => f(t));
      const pulso = 0.85 + Math.sin(t * 2.3) * 0.1 + Math.sin(t * 5.7) * 0.05;
      lava.emissiveIntensity = 1.7 * pulso;
      luzF.intensity = 4.5 * pulso;
      // Polvo na batida
      const b = t * 6.2, ritmo = [Math.sin(b), Math.sin(b + Math.PI), Math.sin(b * 0.5 + 0.8), Math.sin(b * 0.5 + 0.8 + Math.PI)];
      bracos.forEach((p, i) => { p.rotation.x = -Math.max(0, ritmo[i]) * 0.42; });
      corpo.position.y = Math.abs(Math.sin(b * 0.5)) * 0.03;
      corpo.rotation.set(Math.sin(b * 0.5) * 0.05, Math.sin(t * 0.8) * 0.12, Math.sin(b * 0.25) * 0.07);
      tampaB.rotation.x = mover(tampaB.rotation.x, em.has('bau') ? -1.75 : -0.75, dt, 5);
      const pula = em.has('aguaviva'), v = pula ? Math.abs(Math.sin(t * Math.PI / 2.2)) : 0.5 + 0.5 * Math.sin(t * 1.2);
      me.scale.set(1.06 - v * 0.08, 0.9 + v * 0.12, 1.06 - v * 0.08);
      tri.rotation.z = 0.12 + (em.has('tridente') ? Math.sin(t * 13) * 0.025 : 0);
      sub.helice.rotation.x = t * (em.has('submarino') ? 9 : 0.6);
      aguas.forEach(({ G, m, x, y, z, i }) => { const p = Math.sin(t * 1.5 + i * 1.9); G.position.set(x + Math.sin(t * 0.09 + i * 2) * 1.5, y + Math.sin(t * 0.21 + i) * 0.6 + p * 0.06, z + Math.cos(t * 0.08 + i * 1.6) * 1.5); G.rotation.set(Math.sin(t * 0.3 + i) * 0.12, 0, Math.cos(t * 0.27 + i) * 0.12); m.scale.set(1 + p * 0.09, 1 - p * 0.13, 1 + p * 0.09); });
      const w = t * 0.045;
      bal.position.set(Math.cos(w) * 30 - 2, 15.5 + Math.sin(t * 0.1) * 1.2, Math.sin(w) * 24 - 12);
      bal.rotation.set(Math.cos(t * 0.1) * 0.06, Math.atan2(-Math.sin(w) * 30, Math.cos(w) * 24), -0.12);
      cauda.rotation.x = Math.sin(t * 0.9) * 0.32;
      arraias.forEach(({ G, asas, i }) => { const q = -t * (0.07 + i * 0.02) + i * 2.6, R = 12 + i * 5; G.position.set(Math.cos(q) * R, 5.2 + i * 1.6 + Math.sin(t * 0.3 + i) * 0.5, Math.sin(q) * R * 0.8 - 2); G.rotation.set(0, Math.atan2(Math.sin(q) * R, -Math.cos(q) * R * 0.8), 0.16); asas.forEach(({ pv, s }) => { pv.rotation.z = s * Math.sin(t * 1.7 + i) * 0.42; }); });
    }
  };
}

const clima = {
  halo: 0.2,
  pausa: { ceu: ['#5fb0d8', '#2a5f9c', '#123a62'], neblina: '#2a5f9c', hemi: ['#9fd0ff', '#4a6a9a', 0.55, 0.78], sol: ['#ffd0b0', 0.55, 0.62], lampadas: 1.4, exp: 0.94, estrelas: 0, vagalumes: 0.25, brilho: ['#7ff0e8', 4], halo: 0.52 },
  longa: { ceu: ['#12407a', '#0c2350', '#071630'], neblina: '#0c2350', hemi: ['#7f9cff', '#1c2c58', 0.72, 0.4], sol: ['#8fb0ff', 0.8, 0.24], lampadas: 2.3, amb: 0.34, exp: 0.74, estrelas: 0, vagalumes: 0.95, brilho: ['#6ff0e8', 9], halo: 1 }
};
const natal = { arvore: [3.75, -3.35, 1], canto: [-1.6, 5.5, 0.3, 'areia', 1] };
const estacao = {
  centro: [7.3, 5.9], giro: -0.68, area: [3.2, 3.8], piso: 0.14, montar: conves,
  pista: [[8.9, 0.8], [6.5, 2.3], [5.0, 4.4], [3.4, 6.5], [0.6, 6.7], [-3.5, 6.6], [-6.9, 4.7], [-6.9, 1.0], [-6.4, -1.4], [-6.4, -5.6], [-4.2, -6.1], [-1.2, -6.5], [0.9, -6.35], [2.6, -5.35], [4.1, -5.0], [5.0, -5.45], [7.6, -4.6], [8.8, -3.0]]
};
function luzes(o) {
  // Cogumelos-corais que brilham, e pérolas em varal
  const tons = [['#2f9f98', '#6ff5e6'], ['#b0508f', '#ff8fd0'], ['#6a55c0', '#a99bff'], ['#5f9f4a', '#b8f57a']], vid = tons.map(([c, q], i) => o.vidro('mar' + i, acesa(c, { meia: 0.12, claro: '#dffcf4', quente: q, forca: 0.75 })));
  vid.forEach(v => { delete o.vidros[v].userData.halo; });   // só o cogumelo mais alto de cada moita ganha clarão
  const moita = (x, z, i, s = 1) => {
    const G = new THREE.Group(), y = o.chao(x, z), e = escultura();
    for (const [a, h, d] of [[0, 0.62, 0], [1.3, 0.42, 0.2], [3.4, 0.3, 0.24], [5.0, 0.48, 0.17]]) {
      const p = [Math.cos(a) * d, h, Math.sin(a) * d];
      e.vara([p[0] * 0.5, 0, p[2] * 0.5], p, 0.032, '#e6d9c4', 0.024);
      const q = o.peca(G, o.molde('chapeu', () => new THREE.SphereGeometry(0.12, 14, 8, 0, TAU, 0, MEIA * 1.2).scale(1.15, 0.85, 1.15)), o.vidros[vid[i % 4]], p[0], p[1] - 0.02, p[2], false);
      if (h > 0.6) o.luz(q, tons[i % 4][1], 0.7, 0.5);
    }
    G.add(e.fim());
    G.position.set(x, y, z); G.scale.setScalar(s);
    o.g.add(G);
    o.poca(x, z, 1.7 * s, tons[i % 4][1], 0.34);
  };
  [[6.3, 0.8], [-8.0, 2.4], [9.7, 2.6], [-4.9, -7.7], [4.9, -7.3], [-2.8, 7.9], [3.4, 7.9], [-7.4, -6.6], [-8.6, 5.8]].forEach(([x, z], i) => moita(x, z, i, 0.95 + (i % 3) * 0.12));
  const alto = 2.5, m = [[-5.6, -4.9], [0.35, -7.2], [5.7, -4.6], [-5.9, 3.9]].map(([x, z]) => o.mastro(x, z, alto, '#ff9f8a'));
  for (const [a, b] of [[0, 1], [1, 2], [3, 0]]) o.varal(m[a], m[b], 12, { globos: true, r: 0.062, barriga: 0.42, cores: [vid[0], vid[1], vid[2]], tons: ['#6ff5e6', '#ff8fd0', '#a99bff'] });
  for (const [x, y, z, raio, cor, f] of [[-14, 3.5, -20, 5.5, '#ffb870', 0.4], [4, 6, -31, 9, '#7ff0e8', 0.4], [21, 3.4, 1.5, 6, '#ffd08a', 0.42], [25.5, 2.6, -7.5, 4.6, '#b8f58a', 0.4], [20.5, 2.6, 10.8, 4.5, '#ffb0c8', 0.4]]) { const a = new THREE.Object3D(); a.position.set(x, y, z); a.userData.halo = { cor, raio, forca: f }; o.g.add(a); }
}

export default { criar };
