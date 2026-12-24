// Luminárias espalhadas pelos cenários: lanternas, varais, tochas, arandelas, velas na água e cristais.
// Nenhuma delas acende uma luz de verdade (cada uma custaria em todos os pixels): o vidro brilha por dentro e o
// clima desenha o clarão em volta (`userData.halo`) e a poça de luz no chão ou na parede (`userData.poca`).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { acesa } from './acabamento.js?v=75';

const TAU = Math.PI * 2, AMBAR = '#ff9440', VELA = '#ff7a2e';
const BRILHO = 0.5;   // força geral dos clarões e das poças de luz destas luminárias
const cil = (a, b, h, s = 10) => new THREE.CylinderGeometry(a, b, h, s), caixa = (x, y, z) => new THREE.BoxGeometry(x, y, z), esf = (r, a = 12, b = 9) => new THREE.SphereGeometry(r, a, b), cone = (r, h, s = 8) => new THREE.ConeGeometry(r, h, s);
const em = (geo, x, y, z, rx = 0, ry = 0, rz = 0) => geo.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));

// Peças de cores diferentes numa malha só: a cor vai em cada vértice.
function juntar(lista) {
  const cor = new THREE.Color();
  return mergeGeometries(lista.map(([geo, c]) => {
    const n = geo.attributes.position.count, a = new Float32Array(n * 3);
    cor.set(c);
    for (let i = 0; i < n; i++) { a[i * 3] = cor.r; a[i * 3 + 1] = cor.g; a[i * 3 + 2] = cor.b; }
    geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
    return geo;
  }));
}

function oficina(cenario) {
  const g = new THREE.Group(), corpo = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), moldes = {}, anima = [];
  const chao = (x, z) => cenario.altura(x, z);
  const vidros = {
    ambar: acesa('#b9793a', { meia: 0.11, claro: '#ffdf95', quente: '#f08a35' }),
    papel: acesa('#b8864a', { forma: 'caixa', meia: 0.2, claro: '#ffe3a6', quente: '#ee8b3c' }),
    chama: acesa('#c9602a', { meia: 0.12, claro: '#ffeeb0', quente: '#ff6a1a', forca: 1.15 }),
    globo: acesa('#c08a52', { meia: 0.2, aros: 6, claro: '#ffe9bd', quente: '#f0994a' })
  };
  g.name = 'luminarias';
  // Molde: a geometria de cada tipo é feita uma vez e repetida.
  const molde = (nome, fazer) => moldes[nome] || (moldes[nome] = fazer());
  function peca(pai, geo, mat, x, y, z, sombra = true) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = sombra;
    m.receiveShadow = sombra;
    pai.add(m);
    return m;
  }
  const luz = (m, cor, raio, forca = 1, mais) => { m.userData.halo = Object.assign({ cor, raio, forca: forca * BRILHO }, mais); return m; };
  // Poça de luz deitada no chão: no terreno, ela segue cada dobra. y: altura fixa (água).
  function poca(x, z, raio, cor = AMBAR, forca = 0.4, y = null, pai = g) {
    (pai.userData.poca = pai.userData.poca || []).push({ pos: [x, y === null ? chao(x, z) + 0.035 : y + 0.035, z], u: [raio, 0, 0], v: [0, 0, raio], cor, forca: forca * BRILHO, piso: y === null });
  }
  // Luz que lambe uma parede. u, v: metade da largura e da altura, no plano da parede.
  const banho = (pai, pos, u, v, cor = AMBAR, forca = 0.5) => { (pai.userData.poca = pai.userData.poca || []).push({ pos, u, v, cor, forca: forca * BRILHO }); };

  const tipos = {
    // Lanterna de pé, de metal e vidro.
    lanterna(x, z, e = 1, y = null) {
      const G = new THREE.Group(), base = y === null ? chao(x, z) : y, c = '#3b3029';
      G.position.set(x, base, z); G.scale.setScalar(e); G.rotation.y = x * 3 + z;
      peca(G, molde('lanterna', () => juntar([[em(caixa(0.24, 0.035, 0.24), 0, 0.018, 0), c], [em(caixa(0.22, 0.03, 0.22), 0, 0.315, 0), c], [em(cone(0.17, 0.12, 4), 0, 0.39, 0, 0, Math.PI / 4), c], [em(new THREE.TorusGeometry(0.045, 0.009, 6, 14), 0, 0.48, 0), c],
        ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [em(caixa(0.02, 0.28, 0.02), a * 0.095, 0.17, b * 0.095), c])])), corpo, 0, 0, 0);
      luz(peca(G, molde('vela', () => esf(0.075).scale(1, 1.25, 1)), vidros.ambar, 0, 0.165, 0, false), AMBAR, 0.62);
      g.add(G);
      if (y === null) poca(x, z, 1.15 * e, AMBAR, 0.42);
      return G;
    },
    // Poste de madeira com a lanterna pendurada no braço.
    poste(x, z, giro = 0, alt = 1.55) {
      const G = new THREE.Group(), m = '#6b4a2f', f = '#33291f';
      G.position.set(x, chao(x, z), z); G.rotation.y = giro;
      peca(G, molde('poste' + alt, () => juntar([[em(cil(0.035, 0.05, alt, 8), 0, alt / 2, 0), m], [em(cil(0.022, 0.026, 0.46, 7), 0.18, alt - 0.08, 0, 0, 0, -Math.PI / 2), m], [em(cil(0.014, 0.014, 0.26, 6), 0.09, alt - 0.17, 0, 0, 0, -0.8), m],
        [em(cil(0.006, 0.006, 0.09, 5), 0.34, alt - 0.13, 0), f], [em(cone(0.115, 0.08, 10), 0.34, alt - 0.2, 0), f], [em(cil(0.085, 0.085, 0.02, 10), 0.34, alt - 0.42, 0), f],
        ...[0, 1, 2, 3].map(i => [em(cil(0.006, 0.006, 0.19, 4), 0.34 + Math.cos(i * TAU / 4) * 0.078, alt - 0.325, Math.sin(i * TAU / 4) * 0.078), f])])), corpo, 0, 0, 0);
      luz(peca(G, molde('vidroPoste', () => cil(0.068, 0.062, 0.17, 12)), vidros.ambar, 0.34, alt - 0.325, 0, false), AMBAR, 0.85);
      g.add(G);
      poca(x + Math.cos(giro) * 0.34, z - Math.sin(giro) * 0.34, 1.7, AMBAR, 0.42);
      return G;
    },
    // Tocha de bambu com a chama viva.
    tocha(x, z, alt = 1.3) {
      const G = new THREE.Group(), b = '#c9a05a', n = '#a57f3e', f = '#5a3f24', i = anima.length;
      G.position.set(x, chao(x, z), z); G.rotation.z = Math.sin(x * 5 + z) * 0.05;
      peca(G, molde('tocha' + alt, () => juntar([[em(cil(0.03, 0.036, alt, 8), 0, alt / 2, 0), b], ...[0.25, 0.5, 0.75].map(k => [em(cil(0.04, 0.04, 0.025, 8), 0, alt * k, 0), n]), [em(cil(0.085, 0.045, 0.17, 10), 0, alt + 0.04, 0), f], [em(cil(0.09, 0.09, 0.025, 10), 0, alt + 0.12, 0), n]])), corpo, 0, 0, 0);
      const c = luz(peca(G, molde('chama', () => new THREE.LatheGeometry([[0, 0], [0.05, 0.03], [0.062, 0.08], [0.04, 0.16], [0.012, 0.24], [0, 0.27]].map(p => new THREE.Vector2(...p)), 10).translate(0, -0.1, 0)), vidros.chama, 0, alt + 0.2, 0, false), VELA, 1.05);
      anima.push(t => { c.scale.set(1 + Math.sin(t * 9 + i * 2) * 0.07, 1 + Math.sin(t * 7.3 + i) * 0.12 + Math.sin(t * 13 + i * 3) * 0.06, 1); c.rotation.z = Math.sin(t * 3.1 + i) * 0.09; });
      g.add(G);
      poca(x, z, 1.75, VELA, 0.4);
      return G;
    },
    // Luminária de papel japonesa, de chão.
    andon(x, z, e = 1) {
      const G = new THREE.Group(), c = '#2f2520';
      G.position.set(x, chao(x, z), z); G.scale.setScalar(e); G.rotation.y = z * 0.7;
      peca(G, molde('andon', () => juntar([[em(caixa(0.3, 0.035, 0.3), 0, 0.06, 0), c], [em(caixa(0.3, 0.035, 0.3), 0, 0.52, 0), c], [em(caixa(0.262, 0.014, 0.262), 0, 0.29, 0), c],
        ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [em(caixa(0.024, 0.55, 0.024), a * 0.128, 0.275, b * 0.128), c])])), corpo, 0, 0, 0);
      luz(peca(G, molde('papel', () => caixa(0.235, 0.42, 0.235)), vidros.papel, 0, 0.29, 0, false), AMBAR, 0.85);
      g.add(G);
      poca(x, z, 1.3 * e, AMBAR, 0.42);
      return G;
    },
    // Lanterninha que boia: balança e passeia um pouco. nivel: a altura da água.
    boia(x, z, nivel, cor = 'ambar', tom = AMBAR) {
      const G = new THREE.Group(), i = anima.length;
      G.userData.passa = G.userData.semSombra = true;
      peca(G, molde('boia', () => juntar([[em(cil(0.17, 0.15, 0.04, 14), 0, 0.02, 0), '#6b4a2f'], [em(cil(0.112, 0.112, 0.015, 14), 0, 0.285, 0), '#3b3029']])), corpo, 0, 0, 0, false);
      luz(peca(G, molde('vidroBoia', () => cil(0.11, 0.1, 0.24, 14)), vidros[cor], 0, 0.16, 0, false), tom, 0.8, 1, { movel: true });
      anima.push(t => {
        G.position.set(x + Math.sin(t * 0.13 + i * 1.7) * 0.28, nivel + Math.sin(t * 1.1 + i) * 0.018, z + Math.cos(t * 0.11 + i * 2.3) * 0.24);
        G.rotation.set(Math.sin(t * 0.9 + i) * 0.05, t * 0.06 + i, Math.cos(t * 0.8 + i) * 0.05);
      });
      G.position.set(x, nivel, z);
      g.add(G);
      poca(x, z, 0.95, tom, 0.62, nivel);
      return G;
    },
    // Varal entre dois pontos. globos: bolas de papel; senão, lampadazinhas. cores: um vidro ou vários.
    varal(a, b, n, { barriga = 0.35, globos = false, cores = ['ambar'], tons = [AMBAR], pai = g, r = 0.042 } = {}) {
      const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), em1 = u => new THREE.Vector3().lerpVectors(A, B, u).add(new THREE.Vector3(0, -Math.sin(u * Math.PI) * barriga, 0)), G = new THREE.Group();
      G.userData.passa = G.userData.semSombra = true;
      const curva = new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => em1(i / 12)));
      peca(G, new THREE.TubeGeometry(curva, 26, 0.007, 4, false), molde('fio', () => new THREE.MeshStandardMaterial({ color: '#3b2f26', roughness: 1 })), 0, 0, 0, false);
      const m4 = new THREE.Matrix4(), geo = globos ? molde('globoVaral' + r, () => esf(r, 14, 10).scale(1, 0.92, 1)) : molde('bulbo' + r, () => esf(r, 9, 7).scale(1, 1.25, 1));
      cores.forEach((c, q) => {
        const pts = [];
        for (let i = q; i < n; i += cores.length) { const p = em1((i + 0.5) / n); pts.push([p.x, p.y - (globos ? r + 0.02 : 0.05), p.z]); }
        const inst = new THREE.InstancedMesh(geo, vidros[c], pts.length);
        pts.forEach((p, i) => inst.setMatrixAt(i, m4.makeTranslation(...p)));
        inst.frustumCulled = false;
        luz(inst, tons[q % tons.length], globos ? r * 4.6 : 0.27, 0.6, { pontos: pts });
        G.add(inst);
      });
      pai.add(G);
      return G;
    },
    // Mastro simples para segurar varal.
    mastro(x, z, alt, cor = '#7a5533') {
      const y = chao(x, z), m = peca(g, molde('mastro' + alt + cor, () => juntar([[em(cil(0.028, 0.042, alt, 7), 0, alt / 2, 0), cor], [em(esf(0.045, 8, 6), 0, alt, 0), cor]])), corpo, x, y, z);
      return [m.position.x, y + alt - 0.04, m.position.z];
    }
  };
  function vidro(nome, m) { vidros[nome] = m; return nome; }
  return { g, chao, corpo, molde, peca, luz, poca, banho, anima, vidro, vidros, ...tipos };
}

const LUGARES = {
  casa(o, cen) {
    const { N, S, L, O } = cen.paredes, { peca, luz, banho, molde, vidros, corpo } = o;
    // Varal de lampadazinhas em três ondas por cima da janela.
    for (const [a, b] of [[-2.3, -0.77], [-0.77, 0.77], [0.77, 2.3]]) o.varal([a, 3.5, -4.86], [b, 3.5, -4.86], 7, { barriga: 0.2, pai: N });
    // Luz atrás da TV: clareia a parede em volta dela.
    const tv = cen.telao.grupo.position;
    banho(N, [tv.x, 1.62, -4.965], [1.75, 0, 0], [0, 1.15, 0], '#ff7a5c', 0.55);
    // Arandelas dos dois lados da lareira e ao lado da estante: a luz sobe e desce pela parede.
    const arandela = (pai, x, y, z, nx, nz) => {
      const G = new THREE.Group();
      G.position.set(x, y, z); G.rotation.y = Math.atan2(nx, nz);
      peca(G, molde('arandela', () => juntar([[em(caixa(0.09, 0.2, 0.025), 0, 0, 0.012), '#8a6a3c'], [em(cil(0.012, 0.012, 0.09, 6), 0, -0.02, 0.06, Math.PI / 2), '#8a6a3c'], [em(cil(0.03, 0.02, 0.03, 10), 0, -0.02, 0.11), '#8a6a3c']])), corpo, 0, 0, 0, false);
      luz(peca(G, molde('cupula', () => new THREE.CylinderGeometry(0.06, 0.1, 0.17, 16)), vidros.ambar, 0, 0.08, 0.11, false), AMBAR, 0.6, 0.6);
      pai.add(G);
      const w = [Math.abs(nz) * 0.62, 0, Math.abs(nx) * 0.62], px = x + nx * 0.012, pz = z + nz * 0.012;
      banho(pai, [px, y + 0.45, pz], w, [0, 0.95, 0], AMBAR, 0.34);
      banho(pai, [px, y - 0.4, pz], w, [0, 0.8, 0], AMBAR, 0.24);
    };
    arandela(O, -4.985, 2.1, -1.35, 1, 0);
    arandela(O, -4.985, 2.1, 1.8, 1, 0);
    arandela(L, 4.985, 2.1, 1.35, -1, 0);
    // Fita de luz escondida em cima da estante.
    peca(L, caixa(0.03, 0.02, 2.1), vidros.papel, 4.9, 2.6, -0.4, false).userData.halo = { cor: AMBAR, raio: 0.01, forca: 0 };
    banho(L, [4.985, 3.05, -0.4], [0, 0, 1.55], [0, 0.85, 0], AMBAR, 0.75);
    // Três globos de papel pendurados no canto da porta.
    for (const [x, y, z, r] of [[-4.25, 2.95, 4.2, 0.24], [-3.75, 3.3, 4.5, 0.17], [-4.5, 3.4, 3.65, 0.14]]) {
      peca(S, cil(0.005, 0.005, 4 - y - r, 4), corpo, x, (4 + y + r) / 2, z, false).userData.passa = true;
      const b = peca(S, molde('globo', () => esf(0.2, 20, 14)), vidros.globo, x, y, z, false);
      b.scale.setScalar(r / 0.2);
      luz(b, AMBAR, 0.75, 0.8);
    }
    // Velas no parapeito da janela.
    [[-1.05, 0.13], [-0.88, 0.09], [-0.74, 0.11]].forEach(([x, h], i) => {
      peca(N, cil(0.032, 0.035, h, 10), molde('cera', () => new THREE.MeshStandardMaterial({ color: '#f6e7cd', roughness: 0.7 })), x, 1.13 + h / 2, -4.75 + (i % 2) * 0.05, false);
      const c = peca(N, molde('chaminha', () => esf(0.018, 8, 6).scale(1, 1.9, 1)), vidros.chama, x, 1.13 + h + 0.035, -4.75 + (i % 2) * 0.05, false);
      luz(c, VELA, 0.3, 0.8);
      o.anima.push(t => c.scale.set(1, 1 + Math.sin(t * 8 + i * 2) * 0.16, 1));
    });
    // Lanterna no chão, ao lado do cantinho de leitura.
    o.lanterna(1.72, -3.05, 0.9);
  },
  praia(o) {
    const cores = [o.vidro('coral', acesa('#c4553c', { meia: 0.13, aros: 6, claro: '#ffc58f', quente: '#ff5a3c' })), 'globo', o.vidro('mar', acesa('#2f8f8a', { meia: 0.13, aros: 6, claro: '#c8fff0', quente: '#22b8a8' }))];
    for (const [x, z] of [[-0.1, 8.3], [-5.2, 6.2], [7.6, 4.4], [-6.8, 0.8], [5.3, -6.3]]) o.tocha(x, z);
    // Lanternas de papel entre dois mastros, atrás do sofá.
    o.varal(o.mastro(-4.1, -6.35, 2.35, '#b98f58'), o.mastro(1.25, -6.75, 2.35, '#b98f58'), 9, { globos: true, r: 0.13, barriga: 0.42, cores, tons: ['#ff6a45', AMBAR, '#35d0bd'] });
    o.lanterna(1.55, 3.35); o.lanterna(2.45, -3.65, 0.9); o.lanterna(0.95, -5.7, 0.8); o.lanterna(-3.55, -3.55, 0.9);
    // Lanternas boiando depois da arrebentação.
    for (const [x, z] of [[-6.5, -13.5], [-2.4, -15.2], [1.8, -13.6], [5.6, -16.0], [9.4, -14.2], [-10.8, -16.4]]) o.boia(x, z, -0.2);
  },
  montanha(o) {
    for (const [x, z, giro] of [[6.3, 1.9, 2.6], [-2.5, 6.9, 0.6], [-6.7, -1.3, -0.5], [6.6, -5.3, 2.9], [2.7, 6.9, 1.6]]) o.poste(x, z, giro);
    o.varal(o.mastro(-3.1, -6.7, 2.5), o.mastro(0.35, -6.9, 2.5), 12, { barriga: 0.4 });
    o.lanterna(-2.95, -5.6); o.lanterna(-3.05, -3.75, 0.9); o.lanterna(5.1, -3.35, 0.9); o.lanterna(-2.6, 3.35, 0.8);
    // A barraca acesa por dentro: a luz escapa pela porta.
    o.poca(-4.35, -3.3, 1.5, AMBAR, 0.6);
    for (const [x, z] of [[8.6, -11.2], [11.4, -10.6], [13.8, -13.0], [10.4, -14.6], [7.0, -13.4]]) o.boia(x, z, -0.12);
  },
  lua(o) {
    const { peca, luz, poca, molde, corpo } = o;
    const ciano = o.vidro('ciano', acesa('#1f8f9c', { meia: 0.06, claro: '#d6ffff', quente: '#25c9e0' })), roxo = o.vidro('roxo', acesa('#7a4fd0', { meia: 0.06, claro: '#f0dcff', quente: '#9a5cff' }));
    const TOM = { ciano: '#38d8f0', roxo: '#a06bff', ambar: AMBAR };
    // Balizas baixas, como as de pista de pouso.
    for (const [x, z, c] of [[-2.7, -2.75, ciano], [2.75, -1.75, ciano], [-2.95, 1.35, ciano], [5.75, 2.0, ciano], [6.2, -2.6, roxo], [-5.9, 1.0, roxo], [-4.75, -3.55, 'ambar'], [0.95, -2.95, ciano], [-2.95, 6.7, roxo], [5.9, 5.0, roxo]]) {
      const G = new THREE.Group();
      G.position.set(x, o.chao(x, z), z);
      peca(G, molde('baliza', () => juntar([[em(cil(0.1, 0.13, 0.05, 12), 0, 0.025, 0), '#5b6275'], [em(cil(0.045, 0.055, 0.3, 10), 0, 0.18, 0), '#cfd5e2'], [em(cil(0.075, 0.05, 0.04, 12), 0, 0.34, 0), '#5b6275'], [em(cil(0.03, 0.08, 0.035, 12), 0, 0.485, 0), '#5b6275']])), corpo, 0, 0, 0);
      luz(peca(G, molde('vidroBaliza', () => cil(0.06, 0.06, 0.11, 12)), o.vidros[c], 0, 0.415, 0, false), TOM[c], 0.7, 0.9);
      o.g.add(G);
      poca(x, z, 1.3, TOM[c], 0.42);
    }
    // Moitas de cristal na beira das crateras.
    const matC = {};
    for (const [x, z, cor, e] of [[7.1, 3.4, '#5ff0e6', 1.3], [-7.1, 1.9, '#c58bff', 1.5], [6.7, -7.1, '#ff8fd0', 1.4], [-2.6, 8.6, '#5ff0e6', 1.6], [-1.6, -8.6, '#c58bff', 1.4], [3.9, 8.7, '#ff8fd0', 1.3]]) {
      const mat = matC[cor] || (matC[cor] = new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: 0.75, roughness: 0.25, flatShading: true }));
      const m = peca(o.g, molde('cristal', () => mergeGeometries([[0, 0, 0.5, 0.075, 0, 0], [0.11, 0.05, 0.34, 0.055, 0.1, -0.38], [-0.1, 0.06, 0.38, 0.055, 0.12, 0.34], [0.02, -0.12, 0.27, 0.05, -0.42, 0.05], [0.03, 0.14, 0.24, 0.045, 0.45, -0.1]].map(([a, b, h, r, rx, rz]) => em(cone(r, h, 5), a, h * 0.42, b, rx, a * 9, rz)))), mat, x, o.chao(x, z), z);
      m.scale.setScalar(e); m.rotation.y = x;
      luz(m, cor, 0.72, 0.6, { y: 0.2 });
      poca(x, z, 1.35, cor, 0.45);
    }
    // Luz por baixo da estação de treino e no pé do módulo.
    for (const x of [0.2, 1.6, 3.0]) poca(x, 4.25, 1.1, TOM.ciano, 0.32);
    poca(-6.8, -6.2, 2.5, AMBAR, 0.5);
  },
  japao(o) {
    const carmim = o.vidro('carmim', acesa('#b83a22', { meia: 0.15, aros: 7, claro: '#ffb347', quente: '#e8351c' })), rosa = o.vidro('rosa', acesa('#c4648a', { meia: 0.12, claro: '#ffe6ee', quente: '#ff6f9c' }));
    // Luminárias de papel ao longo do caminho de pedras.
    for (const [x, z] of [[0.95, 5.55], [-0.95, 6.75], [0.95, 8.0], [-5.75, -3.3], [6.25, 4.4], [-7.0, 2.4]]) o.andon(x, z);
    // Chochins atrás do sofá.
    o.varal(o.mastro(-3.15, -6.7, 2.5, '#3a2a22'), o.mastro(-0.2, -7.6, 2.5, '#3a2a22'), 6, { globos: true, r: 0.15, barriga: 0.35, cores: [carmim, 'globo'], tons: ['#ff5a30', AMBAR] });
    // Lanterninhas soltas no lago, como nos festivais de verão.
    for (const [x, z, c] of [[8.9, -9.7, 'ambar'], [10.6, -10.6, rosa], [13.4, -10.2, 'ambar'], [15.6, -12.0, rosa], [12.6, -13.8, 'ambar'], [9.4, -13.0, rosa], [7.2, -12.4, 'ambar'], [14.4, -15.2, 'ambar'], [10.8, -16.0, rosa]]) o.boia(x, z, -0.12, c, c === rosa ? '#ff7fa8' : AMBAR);
    // Luz de baixo para cima nas cerejeiras e no portal vermelho.
    for (const [x, z] of [[-4.25, 6.95], [-6.1, -8.3]]) {
      const alvo = new THREE.Object3D();
      alvo.position.set(x, o.chao(x, z) + 2.5, z);
      alvo.userData.halo = { cor: '#ff7fa0', raio: 2.5, forca: 0.42 * BRILHO };
      o.g.add(alvo);
      o.poca(x, z, 2.1, '#ff9a8a', 0.55);
    }
    const portal = new THREE.Object3D();
    portal.position.set(12, 1.5, -11.5);
    portal.userData.halo = { cor: '#ff5a30', raio: 3.2, forca: 0.3 * BRILHO };
    o.g.add(portal);
    o.poca(12, -11.5, 2.6, '#ff6a3a', 0.4, -0.12);
  }
};

export function iluminar(cenario, id) {
  const acender = LUGARES[id] || cenario.luzes;   // os cenários de viagem trazem as suas
  if (!acender) return;
  const o = oficina(cenario);
  acender(o, cenario);
  cenario.grupo.add(o.g);
  if (!o.anima.length) return;
  const antes = cenario.atualizar;
  cenario.atualizar = function (t, ...resto) {
    if (antes) antes.call(this, t, ...resto);
    for (const f of o.anima) f(t);
  };
}
