// Ferramentas dos cenários de viagem. A ideia central é a "escultura": cada objeto é feito de muitas peças
// simples, mas vira uma malha só (a cor vai em cada vértice), então um monumento inteiro custa um desenho.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PECAS, KIT } from '../cenarios.js?v=75';
import { criarPersonagem } from '../personagem.js?v=75';
import { sombraDePessoa } from '../acabamento.js?v=75';

export const TAU = Math.PI * 2, MEIA = Math.PI / 2;
const { malha } = PECAS;

// longe: peças do horizonte; miudo: coisas pequenas e repetidas (corais, peixes), com menos faces.
export function escultura({ longe = false, miudo = false } = {}) {
  const partes = [], pilha = [new THREE.Matrix4()], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), A = new THREE.Color(), B = new THREE.Color();
  // cor: uma cor, ou [embaixo, em cima] para um degradê.
  function por(geo, cor, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (g !== geo) geo.dispose();
    for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n);
    g.morphAttributes = {};
    g.clearGroups();
    const n = g.attributes.position.count, cores = new Float32Array(n * 3), dupla = Array.isArray(cor);
    A.set(dupla ? cor[0] : cor);
    if (dupla) { B.set(cor[1]); g.computeBoundingBox(); }
    const y0 = dupla ? g.boundingBox.min.y : 0, dy = dupla ? g.boundingBox.max.y - y0 || 1 : 1;
    for (let i = 0; i < n; i++) {
      const k = dupla ? (g.attributes.position.getY(i) - y0) / dy : 0;
      cores[i * 3] = A.r + (B.r - A.r) * k; cores[i * 3 + 1] = A.g + (B.g - A.g) * k; cores[i * 3 + 2] = A.b + (B.b - A.b) * k;
    }
    g.setAttribute('color', new THREE.BufferAttribute(cores, 3));
    m4.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
    g.applyMatrix4(m4.premultiply(pilha[pilha.length - 1]));
    partes.push(g);
    return b;
  }
  const b = {
    por,
    caixa: (w, h, d, cor, x, y, z, ry = 0, rx = 0, rz = 0) => por(longe ? new THREE.BoxGeometry(w, h, d) : PECAS.caixa(w, h, d), cor, x, y, z, rx, ry, rz),
    cil: (rt, rb, h, cor, x, y, z, s = 12, rx = 0, rz = 0) => por(new THREE.CylinderGeometry(rt, rb, h, s), cor, x, y, z, rx, 0, rz),
    esf: (r, cor, x, y, z, sx = 1, sy = sx, sz = sx) => por(new THREE.SphereGeometry(r, miudo ? (r < 0.06 ? 5 : 8) : longe ? 10 : 14, miudo ? (r < 0.06 ? 4 : 6) : longe ? 7 : 10), cor, x, y, z, 0, 0, 0, sx, sy, sz),
    cone: (r, h, cor, x, y, z, s = 10, rx = 0, ry = 0, rz = 0) => por(new THREE.ConeGeometry(r, h, s), cor, x, y, z, rx, ry, rz),
    pedra: (r, cor, x, y, z, sy = 0.7, giro = 0, sx = 1) => por(new THREE.DodecahedronGeometry(r, 0), cor, x, y, z, giro * 0.7, giro, giro * 0.4, sx, sy, 1),
    bolota: (r, cor, x, y, z, sx = 1, sy = sx, sz = sx, giro = 0) => por(new THREE.IcosahedronGeometry(r, 1), cor, x, y, z, 0, giro, 0, sx, sy, sz),
    anel: (r, fino, cor, x, y, z, rx = MEIA, ry = 0, arco = TAU, s = 20) => por(new THREE.TorusGeometry(r, fino, 6, s, arco), cor, x, y, z, rx, ry),
    torno: (perfil, cor, x = 0, y = 0, z = 0, s = 16) => por(new THREE.LatheGeometry(perfil.map(p => new THREE.Vector2(...p)), s), cor, x, y, z),
    // Vareta de um ponto ao outro.
    vara(p, r, raio, cor, raio2 = raio, s = miudo ? 5 : 7) {
      const a = new THREE.Vector3(...p), c = new THREE.Vector3(...r), d = c.clone().sub(a), g = new THREE.CylinderGeometry(raio2, raio, d.length(), s);
      g.applyMatrix4(new THREE.Matrix4().compose(a.add(c).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)));
      return por(g, cor);
    },
    // Desenha dentro de outro lugar: posição, giro e tamanho.
    em(x, y, z, ry, s, desenhar) {
      const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(s, s, s));
      pilha.push(m.premultiply(pilha[pilha.length - 1]));
      desenhar(b);
      pilha.pop();
      return b;
    },
    get vazia() { return !partes.length; },
    fim(mat = {}, sombra = !longe) {
      const geo = mergeGeometries(partes);
      partes.forEach(p => p.dispose());
      const m = malha(geo, new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: 0.85, metalness: 0 }, mat)), 0, 0, 0, sombra);
      return m;
    }
  };
  return b;
}
// Janelas que acendem à noite: uma escultura só delas. fim(g) devolve quem regula o brilho (0 a 1).
export function janelas() {
  const e = escultura({ longe: true });
  e.acender = (g, cor = '#ffb955', forca = 1.15) => { const m = e.fim({ emissive: cor, emissiveIntensity: 0 }); m.userData.semSombra = m.userData.passa = true; g.add(m); return k => { m.material.emissiveIntensity = k * forca; }; };
  return e;
}
// Peça pronta num grupo, no lugar dela.
export function pousar(pai, m, x, y, z, ry = 0, s = 1) { m.position.set(x, y, z); m.rotation.y = ry; m.scale.setScalar(s); pai.add(m); return m; }

// Chão ondulado de 220 m. pintar(x, z, y, cor): a cor de cada ponto.
export function terreno(altura, pintar, mat = {}) {
  const geo = new THREE.PlaneGeometry(220, 220, 110, 110).rotateX(-MEIA), p = geo.attributes.position, cores = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = altura(x, z);
    p.setY(i, y);
    pintar(x, z, y, c);
    cores[i * 3] = c.r; cores[i * 3 + 1] = c.g; cores[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cores, 3));
  geo.computeVertexNormals();
  const m = malha(geo, new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: 1, flatShading: true }, mat)), 0, 0, 0, false);
  return { geo, malha: m };
}

// Textura desenhada na hora.
export function pintura(w, h, desenhar, { rx = 1, ry = 1, repete = false } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  desenhar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repete) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); }
  return t;
}
// Piso redondo pintado, rente ao chão.
export function pisoRedondo(raio, tex, y = 0.014, mat = {}) {
  const m = malha(new THREE.CircleGeometry(raio, 72), new THREE.MeshStandardMaterial(Object.assign({ map: tex, roughness: 0.95, transparent: true }, mat)), 0, y, 0, false);
  m.rotation.x = -MEIA;
  m.renderOrder = -2;
  return m;
}
// Placa com letreiro.
export function letreiro(w, h, fundo, linhas, { borda = null, brilho = 0 } = {}) {
  const tex = pintura(512, Math.round(512 * h / w), (x, W, H) => {
    x.fillStyle = fundo; x.fillRect(0, 0, W, H);
    if (borda) { x.strokeStyle = borda; x.lineWidth = 12; x.strokeRect(10, 10, W - 20, H - 20); }
    x.textAlign = 'center'; x.textBaseline = 'middle';
    for (const [txt, cor, tam, y] of linhas) { x.fillStyle = cor; x.font = `900 ${Math.round(H * tam)}px Nunito, system-ui, sans-serif`; x.fillText(txt, W / 2, H * y, W - 50); }
  });
  return malha(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, emissive: '#ffffff', emissiveMap: brilho ? tex : null, emissiveIntensity: brilho }), 0, 0, 0, false);
}

// Cordão com bandeirinhas recortadas, balançando no vento. Tudo num desenho só.
export function bandeirolas(cordoes, tex, cores, { w = 0.3, h = 0.36, passo = 0.36, barriga = 0.3 } = {}) {
  const pos = [], uv = [], cor = [], idx = [], c = new THREE.Color(), fios = [], tempo = { value: 0 };
  let n = 0, k = 0;
  for (const [a, b] of cordoes) {
    const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), comp = D.length(), q = Math.max(3, Math.floor(comp / passo)), dir = D.clone().setY(0).normalize();
    const em = u => A.clone().addScaledVector(D, u).setY(A.y + D.y * u - Math.sin(u * Math.PI) * barriga);
    for (let i = 0; i < 14; i++) { const p = em(i / 14), r = em((i + 1) / 14); fios.push(p.x, p.y, p.z, r.x, r.y, r.z); }
    for (let i = 0; i < q; i++) {
      const m = em((i + 0.5) / q);
      c.set(cores[k++ % cores.length]);
      for (const [s, t] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) {
        pos.push(m.x + dir.x * s * w / 2, m.y - t * h, m.z + dir.z * s * w / 2);
        uv.push((s + 1) / 2, 1 - t); cor.push(c.r, c.g, c.b);
      }
      idx.push(n, n + 2, n + 1, n + 1, n + 2, n + 3);
      n += 4;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ map: tex, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.06 });
  mat.onBeforeCompile = s => {
    s.uniforms.uT = tempo;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', `#include <begin_vertex>
      float solta = 1.0 - uv.y; float vento = sin(uT * 1.9 + position.x * 1.7 + position.z * 1.3) * 0.09 + sin(uT * 3.7 + position.x * 4.0) * 0.03;
      transformed.z += vento * solta; transformed.x += vento * 0.4 * solta;`);
  };
  mat.customProgramCacheKey = () => 'bandeirolas';
  const g = new THREE.Group(), m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  const gf = new THREE.BufferGeometry();
  gf.setAttribute('position', new THREE.Float32BufferAttribute(fios, 3));
  g.add(m, new THREE.LineSegments(gf, new THREE.LineBasicMaterial({ color: '#5b4a3c' })));
  g.userData.passa = g.userData.semSombra = true;
  return { grupo: g, animar(t) { tempo.value = t % 3600; } };
}

// Bloqueio invisível no mapa de caminhos (para quem ainda não cresceu quando o mapa é feito, ou para um vão).
export function barreira(g, x, z, r, y = 0) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1.2, 12), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
  m.position.set(x, y + 0.7, z);
  m.userData.semSombra = true;
  m.raycast = () => {};
  g.add(m);
  return m;
}

// Morador: um personagem que vive no cenário. y: altura do palquinho em que ele está.
export function morador(g, altura, { char, x, z, rot = 0, y = 0, st, bloqueio = 0.26 }) {
  const p = criarPersonagem(char), pes = sombraDePessoa(), chao = (a, b) => altura(a, b) + y, G = p.grupo;
  G.userData.semSombra = G.userData.passa = true;
  G.position.set(x, chao(x, z), z);
  G.rotation.y = rot;
  g.add(G, pes.malha);
  if (bloqueio) barreira(g, x, z, bloqueio, altura(x, z));
  return {
    p, st, grupo: G,
    mover(nx, nz, r) { G.position.set(nx, chao(nx, nz), nz); G.rotation.y = r; },
    atualizar(t, dt) {
      p.atualizar(t, dt, st);
      pes.seguir(G.position.x, G.position.y, G.position.z, G.rotation.y, st.base, chao, dt);
    }
  };
}

// Fumaça ou vapor que sobe.
export function vapor(pai, n, x, y, z, { alto = 0.9, r = 0.08, forca = 0.28, vel = 0.3, abre = 0.05 } = {}) {
  const fs = Array.from({ length: n }, () => {
    const f = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }));
    f.userData.passa = f.userData.semSombra = true;
    pai.add(f);
    return f;
  });
  return t => fs.forEach((f, i) => {
    const k = (t * vel + i / n) % 1;
    f.position.set(x + Math.sin(k * 5 + i) * abre, y + k * alto, z + Math.cos(k * 4 + i) * abre);
    f.scale.setScalar(0.4 + k * 0.9);
    f.material.opacity = forca * (1 - k) * Math.min(1, k * 6);
  });
}

// Pontos soltos no ar (pétalas, bolhas): n cópias de uma peça, cada uma na sua volta.
export function nuvemDe(g, geo, mat, n, r, colocar) {
  const inst = new THREE.InstancedMesh(geo, mat, n), o = new THREE.Object3D(), dados = Array.from({ length: n }, () => ({ a: r(), b: r(), c: r(), d: r() }));
  inst.frustumCulled = false;
  inst.userData.passa = inst.userData.semSombra = true;
  g.add(inst);
  return t => {
    dados.forEach((d, i) => { o.scale.setScalar(1); colocar(o, d, t, i); o.updateMatrix(); inst.setMatrixAt(i, o.matrix); });
    inst.instanceMatrix.needsUpdate = true;
  };
}

// Tudo o que os três cenários têm em comum: quadro de pomodoros, quadro branco, cantinho e telão.
export function basico(g, altura, estilo, { quadro, tipoQuadro, lousa, telao, posTelao = [2.4, -7.4, -0.3], larguraTelao = 3.0 }) {
  const reg = KIT.registro(g);
  const qd = KIT.quadroDePe(quadro, tipoQuadro);
  pousar(g, qd.grupo, -4.0, altura(-4.0, -1.85), -1.85, 1.15);
  const ls = KIT.lousaDePe(lousa);
  pousar(g, ls.grupo, -4.55, altura(-4.55, 1.75), 1.75, 1.5);
  const dc = KIT.instalarCantinho(g, reg, altura, estilo, -1.0, -5.4, 0.08, false);
  const [tx, tz, tr] = posTelao, y = altura(tx, tz);
  const tl = KIT.telao(telao, larguraTelao, altura(tx + Math.sin(tr) * 2.4, tz + Math.cos(tr) * 2.4) - y);
  pousar(g, tl.grupo, tx, y, tz, tr);
  reg.alvos.push(ls.tela, tl.tela);
  return { reg, qd, ls, dc, tl };
}
export const BEIRA = [7.6, -7.6];
// Distância de um ponto até a linha da corrida (para nada nascer no meio dela).
export const longeDaPista = (pista, x, z) => Math.min(...pista.map(([a, b], i) => {
  const [c, d] = pista[(i + 1) % pista.length], q = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)));
  return Math.hypot(x - a - (c - a) * q, z - b - (d - b) * q);
}));
// O caminho da mesa até a beira precisa ficar livre.
export const noCaminho = (x, z, folga = 2.2) => {
  const k = Math.min(1, Math.max(0, (x * BEIRA[0] + z * BEIRA[1]) / (BEIRA[0] ** 2 + BEIRA[1] ** 2)));
  return Math.hypot(x - BEIRA[0] * k, z - BEIRA[1] * k) < folga;
};
