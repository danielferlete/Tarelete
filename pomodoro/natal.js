// Natal na Pomotopia: de 22 a 26 de dezembro, todo cenário ganha uma árvore com pisca-pisca e presentes,
// e um cantinho com bengalas doces, varal de luzes e um boneco (de neve, de areia na praia, de poeira na Lua).

import * as THREE from 'three';

const TAU = Math.PI * 2;
const NATAL = ['2026-12-22', '2026-12-26'];
export function ehNatal(d = new Date()) {
  const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return k >= NATAL[0] && k <= NATAL[1];
}

// Onde cada coisa fica: arvore [x, z, escala] · canto [x, z, giro, tipo do boneco, escala].
// O canto fica longe do palco das atrações (cenario.palco), para uma coisa não cair em cima da outra.
// Na casa não há canto: quem se enfeita é a lareira (meias, luzes e um bonequinho em cima).
const ONDE = {
  casa: { arvore: [2.35, -4.25, 1], lareira: true },
  praia: { arvore: [2.3, -5.7, 1.05], canto: [-1.7, 4.3, 0.35, 'areia', 1] },
  montanha: { arvore: [6.1, -2.6, 1.1], canto: [0.9, 4.8, -0.15, 'neve', 1] },
  lua: { arvore: [2.7, -5.0, 1.05], canto: [-1.8, 3.2, 0.35, 'lua', 1] },
  japao: { arvore: [3.5, -2.3, 1], canto: [-1.6, 5.2, 0.3, 'neve', 1] }
};
const CORES_LUZ = ['#ff4d4d', '#ffd23f', '#4ddc6a', '#5fb4ff'];

const M = (cor, o) => new THREE.MeshStandardMaterial(Object.assign({ color: cor, roughness: 0.8, metalness: 0 }, o));
function malha(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
}

// Lâmpadas: quatro cores, cada uma numa malha instanciada, piscando em fila.
function criarLuzes() {
  const pontos = CORES_LUZ.map(() => []), mats = CORES_LUZ.map(c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1, roughness: 0.4 }));
  let n = 0;
  return {
    por(x, y, z) { pontos[n++ % pontos.length].push(x, y, z); },
    montar(g, raio = 0.034) {
      const geo = new THREE.SphereGeometry(raio, 8, 6), m4 = new THREE.Matrix4();
      pontos.forEach((p, i) => {
        if (!p.length) return;
        const inst = new THREE.InstancedMesh(geo, mats[i], p.length / 3);
        for (let k = 0; k < p.length; k += 3) inst.setMatrixAt(k / 3, m4.makeTranslation(p[k], p[k + 1], p[k + 2]));
        inst.frustumCulled = false;
        inst.userData.halo = { cor: CORES_LUZ[i], raio: raio * 6, forca: 0.2, pontos: Array.from({ length: p.length / 3 }, (_, k) => p.slice(k * 3, k * 3 + 3)) };
        g.add(inst);
      });
    },
    animar(t) { mats.forEach((m, i) => { m.emissiveIntensity = 0.25 + 1.5 * Math.pow(0.5 + 0.5 * Math.sin(t * 2.6 - i * TAU / mats.length), 2); }); }
  };
}

function estrela(r) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + Math.PI / 2, q = i % 2 ? r * 0.45 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: r * 0.3, bevelEnabled: true, bevelSize: r * 0.06, bevelThickness: r * 0.06, bevelSegments: 1 });
  geo.translate(0, 0, -r * 0.15);
  return geo;
}

function presente(w, h, d, cor, fita) {
  const g = new THREE.Group(), mf = M(fita, { roughness: 0.5 });
  g.add(malha(new THREE.BoxGeometry(w, h, d), M(cor, { roughness: 0.6 }), 0, h / 2, 0));
  g.add(malha(new THREE.BoxGeometry(w * 1.02, h * 1.02, d * 0.2), mf, 0, h / 2, 0), malha(new THREE.BoxGeometry(w * 0.2, h * 1.02, d * 1.02), mf, 0, h / 2, 0));
  for (const l of [1, -1]) { const laco = malha(new THREE.SphereGeometry(Math.min(w, d) * 0.16, 8, 6), mf, l * Math.min(w, d) * 0.15, h + Math.min(w, d) * 0.07, 0); laco.scale.set(1.3, 0.7, 0.8); g.add(laco); }
  return g;
}

// Árvore: três saias de pinheiro, bolas, pisca-pisca em espiral, estrela e presentes em volta.
function arvore(luzes, e) {
  const g = new THREE.Group(), verde = M('#1f7a4a', { flatShading: true }), verde2 = M('#27915a', { flatShading: true });
  const SAIAS = [[0.34, 0.8, 0.95], [0.88, 0.62, 0.85], [1.38, 0.43, 0.8]];        // [base y, raio, altura]
  g.add(malha(new THREE.CylinderGeometry(0.09, 0.11, 0.42, 8), M('#6b4630'), 0, 0.21, 0));
  g.add(malha(new THREE.CylinderGeometry(0.62, 0.66, 0.035, 20), M('#c93838', { roughness: 0.9 }), 0, 0.018, 0));
  SAIAS.forEach(([y, r, h], i) => g.add(malha(new THREE.ConeGeometry(r, h, 9), i % 2 ? verde2 : verde, 0, y + h / 2, 0)));
  const raioEm = y => Math.max(0, ...SAIAS.map(([y0, r, h]) => (y >= y0 && y <= y0 + h ? r * (1 - (y - y0) / h) : 0)));
  // Bolas penduradas na beirada de cada saia.
  const bolas = [['#e23c3c', []], ['#f2c230', []], ['#3f8fe0', []]];
  SAIAS.forEach(([y, r], i) => { const n = 7 - i * 2; for (let k = 0; k < n; k++) { const a = k * TAU / n + i * 0.7; bolas[(k + i) % 3][1].push(Math.cos(a) * r * 0.9, y + 0.07, Math.sin(a) * r * 0.9); } });
  const geoBola = new THREE.SphereGeometry(0.06, 10, 8), m4 = new THREE.Matrix4();
  for (const [cor, p] of bolas) {
    const inst = new THREE.InstancedMesh(geoBola, M(cor, { roughness: 0.25, metalness: 0.35 }), p.length / 3);
    for (let k = 0; k < p.length; k += 3) inst.setMatrixAt(k / 3, m4.makeTranslation(p[k], p[k + 1], p[k + 2]));
    inst.castShadow = true;
    g.add(inst);
  }
  // Pisca-pisca: espiral subindo pela árvore (em coordenadas do grupo; quem chama converte para o mundo).
  const pontosLuz = [];
  for (let k = 0; k < 46; k++) { const y = 0.42 + k / 45 * 1.62, a = k * 0.83, r = raioEm(y) + 0.025; pontosLuz.push([Math.cos(a) * r, y, Math.sin(a) * r]); }
  const ponta = malha(estrela(0.17), new THREE.MeshStandardMaterial({ color: '#ffd23f', emissive: '#ffb300', emissiveIntensity: 0.9, roughness: 0.3, metalness: 0.4 }), 0, 2.3, 0);
  g.add(ponta);
  const PRES = [[0.62, 0.05, 0.3, 0.26, 0.3, '#e23c3c', '#fff3d6', 0.3], [-0.5, 0.42, 0.26, 0.2, 0.26, '#3f8fe0', '#ffd23f', -0.4], [0.12, 0.66, 0.36, 0.18, 0.26, '#2fa866', '#e23c3c', 0.15], [-0.7, -0.12, 0.2, 0.32, 0.2, '#f2c230', '#e23c3c', 0.6], [0.5, -0.46, 0.22, 0.16, 0.22, '#b45ad6', '#fff3d6', -0.2]];
  for (const [x, z, w, h, d, cor, fita, giro] of PRES) { const p = presente(w, h, d, cor, fita); p.position.set(x, 0, z); p.rotation.y = giro; g.add(p); }
  g.scale.setScalar(e);
  return { grupo: g, pontosLuz, ponta };
}

// Bengala doce: um cano listrado em diagonal, com a ponta curvada.
function bengala(h = 1.5) {
  const R = 0.17, pts = [];
  for (let i = 0; i <= 10; i++) pts.push(new THREE.Vector3(0, (h - R) * i / 10, 0));
  for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 1.05; pts.push(new THREE.Vector3(R - Math.cos(a) * R, h - R + Math.sin(a) * R, 0)); }
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 110, 0.05, 10, false), uv = geo.attributes.uv, cor = new Float32Array(uv.count * 3);
  const a = new THREE.Color('#e23c3c'), b = new THREE.Color('#fff8f0');
  for (let i = 0; i < uv.count; i++) { const c = (uv.getX(i) * 13 + uv.getY(i)) % 1 < 0.5 ? a : b; cor[i * 3] = c.r; cor[i * 3 + 1] = c.g; cor[i * 3 + 2] = c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(cor, 3));
  const m = malha(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35 }));
  m.userData.ponta = pts[pts.length - 1].clone();
  return m;
}

function gorro(r) {
  const g = new THREE.Group(), verm = M('#d62f2f', { roughness: 0.9 }), branco = M('#fffaf2', { roughness: 1 });
  const barra = malha(new THREE.TorusGeometry(r * 0.98, r * 0.24, 8, 18), branco, 0, 0, 0);
  barra.rotation.x = Math.PI / 2;
  const cone = malha(new THREE.ConeGeometry(r * 0.95, r * 1.7, 12), verm, r * 0.12, r * 0.8, 0);
  cone.rotation.z = -0.3;
  const ponta = malha(new THREE.ConeGeometry(r * 0.4, r * 0.9, 10), verm, r * 0.62, r * 1.5, 0);
  ponta.rotation.z = -1.5;
  g.add(barra, cone, ponta, malha(new THREE.SphereGeometry(r * 0.27, 10, 8), branco, r * 1.1, r * 1.42, 0));
  return g;
}

// Boneco de três bolas: de neve, de areia (praia) ou de poeira lunar (Lua), sempre de gorro e cachecol.
function boneco(tipo, comChao = true) {
  const g = new THREE.Group(), cor = tipo === 'areia' ? '#ecd29b' : tipo === 'lua' ? '#d3d7e2' : '#ffffff';
  const corpo = M(cor, { roughness: 1, flatShading: tipo !== 'neve' }), escuro = M('#2b2622', { roughness: 0.6 }), pau = M('#6b4630');
  const seg = tipo === 'neve' ? [20, 14] : [10, 7];
  if (tipo === 'neve' && comChao) { const neve = malha(new THREE.CylinderGeometry(0.62, 0.7, 0.03, 22), M('#ffffff', { roughness: 1 }), 0, 0.015, 0); neve.castShadow = false; neve.receiveShadow = true; g.add(neve); }
  g.add(malha(new THREE.SphereGeometry(0.3, ...seg), corpo, 0, 0.27, 0), malha(new THREE.SphereGeometry(0.22, ...seg), corpo, 0, 0.66, 0), malha(new THREE.SphereGeometry(0.165, ...seg), corpo, 0, 0.96, 0));
  for (const l of [1, -1]) g.add(malha(new THREE.SphereGeometry(0.022, 8, 6), escuro, l * 0.06, 1.0, 0.148));
  for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.3; g.add(malha(new THREE.SphereGeometry(0.013, 6, 5), escuro, Math.sin(a) * 0.09, 0.915 - Math.cos(a) * 0.03 + 0.03, 0.14 + Math.cos(a) * 0.012)); }
  const nariz = malha(new THREE.ConeGeometry(0.028, 0.15, 8), M(tipo === 'areia' ? '#ff7a59' : '#ff8a1f'), 0, 0.96, 0.22);
  nariz.rotation.x = Math.PI / 2;
  g.add(nariz);
  for (const y of [0.58, 0.68, 0.78]) g.add(malha(new THREE.SphereGeometry(0.02, 8, 6), tipo === 'areia' ? M('#ff9fb0') : escuro, 0, y, y === 0.68 ? 0.218 : 0.205));
  for (const l of [1, -1]) {
    const braco = malha(new THREE.CylinderGeometry(0.012, 0.016, 0.34, 6), pau, l * 0.33, 0.74, 0);
    braco.rotation.z = -l * 1.0;
    g.add(braco);
  }
  const cachecol = malha(new THREE.TorusGeometry(0.15, 0.04, 8, 18), M('#2fa866', { roughness: 0.9 }), 0, 0.83, 0);
  cachecol.rotation.x = Math.PI / 2;
  g.add(cachecol, malha(new THREE.BoxGeometry(0.07, 0.2, 0.03), M('#2fa866', { roughness: 0.9 }), 0.1, 0.73, 0.15));
  const chapeu = gorro(0.14);
  chapeu.position.set(0, 1.07, 0);
  chapeu.rotation.set(-0.12, 0.4, 0.1);
  g.add(chapeu);
  if (tipo === 'lua') {        // na Lua, o boneco usa capacete
    const vidro = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 12), new THREE.MeshStandardMaterial({ color: '#cfeaff', transparent: true, opacity: 0.2, roughness: 0.08, depthWrite: false }));
    vidro.position.set(0.03, 1.08, 0);
    vidro.renderOrder = 2;
    g.add(vidro);
  }
  return g;
}

// Meia de Natal, pendurada pelo cano.
function meia(cor) {
  const g = new THREE.Group(), m = M(cor, { roughness: 0.95 }), branco = M('#fffaf2', { roughness: 1 });
  g.add(malha(new THREE.BoxGeometry(0.1, 0.07, 0.035), branco, 0, -0.035, 0), malha(new THREE.BoxGeometry(0.085, 0.2, 0.03), m, 0, -0.16, 0));
  const pe = malha(new THREE.SphereGeometry(0.055, 10, 8), m, 0.04, -0.27, 0);
  pe.scale.set(1.5, 0.85, 0.3);
  g.add(pe, malha(new THREE.SphereGeometry(0.022, 8, 6), branco, 0.1, -0.275, 0));
  return g;
}

// Fio com lâmpadas entre dois pontos, com barriga.
function varal(g, luzes, a, b, barriga, paraMundo) {
  const pts = [], n = 14;
  for (let i = 0; i <= n; i++) { const u = i / n; pts.push(new THREE.Vector3().lerpVectors(a, b, u).setY(a.y + (b.y - a.y) * u - Math.sin(u * Math.PI) * barriga)); }
  const fio = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.008, 5, false), M('#1d4a30'));
  g.add(fio);
  for (let i = 1; i < n; i++) { const p = paraMundo(pts[i].clone()); luzes.por(p.x, p.y - 0.035, p.z); }
}

export function enfeitarNatal(cenario, id) {
  const cfg = ONDE[id] || (cenario && cenario.natal);
  if (!cfg || !cenario || !cenario.grupo) return;
  const g = new THREE.Group(), luzes = criarLuzes(), V = new THREE.Vector3();
  g.name = 'natal';
  const chao = (x, z) => (cenario.altura ? cenario.altura(x, z) : 0);

  const [ax, az, ae] = cfg.arvore, arv = arvore(luzes, ae);
  arv.grupo.position.set(ax, chao(ax, az), az);
  g.add(arv.grupo);
  arv.grupo.updateMatrixWorld(true);
  for (const p of arv.pontosLuz) { V.set(p[0], p[1], p[2]).applyMatrix4(arv.grupo.matrixWorld); luzes.por(V.x, V.y, V.z); }

  let bon = null, luzesLar = null;
  if (cfg.canto) {
    const [cx, cz, giro, tipo, ce] = cfg.canto, canto = new THREE.Group();
    canto.position.set(cx, chao(cx, cz), cz);
    canto.rotation.y = giro;
    canto.scale.setScalar(ce);
    const b1 = bengala(), b2 = bengala();
    b1.position.x = -1.05;
    b2.position.x = 1.05;
    b2.rotation.y = Math.PI;
    bon = boneco(tipo);
    canto.add(b1, b2, bon);
    g.add(canto);
    canto.updateMatrixWorld(true);
    b1.updateMatrix(); b2.updateMatrix();
    const p1 = b1.userData.ponta.clone().applyMatrix4(b1.matrix), p2 = b2.userData.ponta.clone().applyMatrix4(b2.matrix);
    varal(canto, luzes, p1, p2, 0.14, p => p.applyMatrix4(canto.matrixWorld));
  }
  if (cfg.lareira) {
    // A lareira fica na parede oeste, que some quando a câmera passa para trás dela: os enfeites vão no mesmo grupo.
    const obs = cenario.objetos, lista = !obs ? [] : Array.isArray(obs) ? obs : typeof obs.values === 'function' ? [...obs.values()] : Object.values(obs);
    const lar = lista.find(o => o && o.id === 'lareira'), pai = lar && lar.pai && lar.pai.isObject3D ? lar.pai : g, gl = new THREE.Group();
    const X = -4.33, Y = 1.455;
    [['#d62f2f', -0.4], ['#2fa866', 0.2], ['#d62f2f', 0.8]].forEach(([cor, z], i) => { const m = meia(cor); m.position.set(X, Y, z); m.rotation.set(0, Math.PI / 2, (i - 1) * 0.08); gl.add(m); });
    luzesLar = criarLuzes();
    varal(gl, luzesLar, new THREE.Vector3(X - 0.01, 1.53, -0.83), new THREE.Vector3(X - 0.01, 1.53, 1.23), 0.1, p => p);
    luzesLar.montar(gl, 0.028);
    bon = boneco('neve', false);
    bon.scale.setScalar(0.3);
    bon.position.set(-4.47, 1.545, 1.08);
    bon.rotation.y = Math.PI / 2 - 0.3;
    gl.add(bon);
    pai.add(gl);
  }
  luzes.montar(g);
  cenario.grupo.add(g);

  const antes = cenario.atualizar;
  cenario.atualizar = function (t, ...resto) {
    if (antes) antes.call(this, t, ...resto);
    luzes.animar(t);
    if (luzesLar) luzesLar.animar(t + 0.6);
    arv.ponta.rotation.y = t * 0.8;
    arv.ponta.material.emissiveIntensity = 0.7 + 0.5 * Math.sin(t * 3.1);
    if (bon) bon.rotation.z = Math.sin(t * 1.3) * 0.03;
  };
}
