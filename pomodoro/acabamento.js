// Acabamento das peças 3D: madeira com veios, sombra de contato sob os móveis e luminárias acesas por dentro.
// Tudo é preparado uma vez só (textura, manchas prontas), para não pesar a cada quadro.
import * as THREE from 'three';

const TAU = Math.PI * 2;

// ───────────────────────── Madeira ─────────────────────────
// Uma textura só, em tons de cinza, serve para todas as madeiras: ela multiplica a cor da peça e também dá o
// relevo. Os veios correm no eixo U; COMP × LARG é o pedaço de tábua, em metros, que a textura cobre.
const COMP = 1.6, LARG = 0.8, W = 512, H = 512;
let veios = null, media = 1;
function texturaVeios() {
  if (veios) return veios;
  // Ruído que se repete nas bordas (a textura é ladrilhada), alongado no sentido do veio.
  const grade = (nx, ny, s) => {
    const v = new Float32Array(nx * ny);
    for (let i = 0; i < v.length; i++) { s = (s * 1664525 + 1013904223) >>> 0; v[i] = s / 4294967296; }
    return (u, w) => {
      const x = ((u % 1) + 1) % 1 * nx, y = ((w % 1) + 1) % 1 * ny, i = Math.floor(x) % nx, j = Math.floor(y) % ny;
      let a = x - Math.floor(x), b = y - Math.floor(y); a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
      const i1 = (i + 1) % nx, j1 = (j + 1) % ny;
      return (v[j * nx + i] * (1 - a) + v[j * nx + i1] * a) * (1 - b) + (v[j1 * nx + i] * (1 - a) + v[j1 * nx + i1] * a) * b;
    };
  };
  const onda = grade(3, 5, 7), manchas = grade(3, 9, 21), fino = grade(6, 90, 33), poros = grade(26, 170, 51);
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d'), im = x.createImageData(W, H);
  let soma = 0;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const u = i / W, w = j / H;
    // Anéis: linhas largas e macias, tortas de leve pela onda.
    const a = 0.5 + 0.5 * Math.sin((w * 9 + onda(u, w) * 1.7) * TAU), anel = a * a * a;
    const v = 0.99 - anel * 0.15 - (manchas(u, w) - 0.5) * 0.12 - (fino(u, w) - 0.5) * 0.1 - Math.max(0, poros(u, w) - 0.8) * 0.3;
    const k = Math.round(Math.min(1, Math.max(0, v)) * 255), p = (j * W + i) * 4;
    im.data[p] = im.data[p + 1] = im.data[p + 2] = k; im.data[p + 3] = 255;
    soma += k / 255;
  }
  media = soma / (W * H);
  x.putImageData(im, 0, 0);
  veios = new THREE.CanvasTexture(c);
  veios.colorSpace = THREE.NoColorSpace;      // é um multiplicador, não uma cor
  veios.wrapS = veios.wrapT = THREE.RepeatWrapping;
  veios.anisotropy = 4;
  veios.userData.compartilhada = true;        // nunca é jogada fora junto com um cenário
  return veios;
}
// Material de madeira: a cor média da peça continua a que foi pedida.
export function madeira(cor, o) {
  const t = texturaVeios();
  const m = new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.8, metalness: 0, map: t, bumpMap: t, bumpScale: 1.4 }, o));
  m.userData.madeira = true;
  pintarMadeira(m, cor);
  return m;
}
// Troca a cor de um material de madeira. Com lisa = true ele vira um material comum (as peças de metal da lua).
export function pintarMadeira(m, cor, lisa = false) {
  const t = lisa ? null : texturaVeios();
  m.color.set(cor);
  if (!lisa) m.color.multiplyScalar(1 / media);
  if (m.map !== t) { m.map = m.bumpMap = t; m.needsUpdate = true; }
}
// Estica a textura no tamanho real da peça, com o veio ao longo do lado mais comprido. Cada peça começa num
// pedaço diferente da tábua, para duas iguais lado a lado não terem o mesmo desenho.
let pecas = 0;
export function veiosNaPeca(geo) {
  if (geo.userData.veios) return geo;
  geo.userData.veios = true;
  const pos = geo.attributes.position, nor = geo.attributes.normal, velho = geo.attributes.uv, uv = new Float32Array(pos.count * 2);
  geo.computeBoundingBox();
  const cx = geo.boundingBox, t = [cx.max.x - cx.min.x, cx.max.y - cx.min.y, cx.max.z - cx.min.z];
  const eixo = t[0] >= t[1] && t[0] >= t[2] ? 0 : t[1] >= t[2] ? 1 : 2;
  const du = (pecas * 0.379) % 1, dv = (pecas++ * 0.617) % 1, redonda = geo.type === 'CylinderGeometry';
  const p = [0, 0, 0], n = [0, 0, 0], raio = Math.max(t[0], t[2]) / 2;
  const por = (i, u, v) => { uv[i * 2] = u / COMP + du; uv[i * 2 + 1] = v / LARG + dv; };
  // Peça sem índice: a face inteira usa a mesma projeção, senão o canto arredondado rasgaria o veio.
  const passo = geo.index ? 1 : 3;
  for (let i = 0; i < pos.count; i += passo) {
    n[0] = n[1] = n[2] = 0;
    for (let k = 0; k < passo; k++) { n[0] += nor.getX(i + k); n[1] += nor.getY(i + k); n[2] += nor.getZ(i + k); }
    const ax = Math.abs(n[0]), ay = Math.abs(n[1]), az = Math.abs(n[2]), face = ax >= ay && ax >= az ? 0 : ay >= az ? 1 : 2;
    for (let k = 0; k < passo; k++) {
      const q = i + k;
      p[0] = pos.getX(q); p[1] = pos.getY(q); p[2] = pos.getZ(q);
      if (redonda && ay < 0.9 * passo) {      // volta do cilindro: desenrola pelo ângulo
        const volta = velho.getX(q) * TAU * raio;
        if (eixo === 1) por(q, p[1], volta); else por(q, volta, p[1]);
      } else if (face === eixo) por(q, p[(eixo + 1) % 3], p[(eixo + 2) % 3]);
      else por(q, p[eixo], p[3 - eixo - face]);
    }
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}

// ───────────────────────── Sombra de contato ─────────────────────────
// Manchas escuras e macias no chão, no lugar onde cada móvel encosta. São calculadas pelas próprias peças quando
// o cenário é montado e viram uma malha só (uma por parede da casa, que some junto com os móveis dela).
const matSombra = () => new THREE.ShaderMaterial({
  uniforms: { quanto: { value: 1 } }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
  vertexShader: 'attribute vec4 forma; attribute float dose; attribute vec2 lugar; varying vec4 vF; varying float vD; varying vec2 vL;\nvoid main(){ vF = forma; vD = dose; vL = lugar; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  // Distância até um retângulo de cantos redondos: escuro dentro, sumindo na largura da borda.
  fragmentShader: 'uniform float quanto; varying vec4 vF; varying float vD; varying vec2 vL;\nvoid main(){ vec2 q = abs(vL) - vF.xy + vF.z; float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - vF.z; float k = clamp(1.0 - d / vF.w, 0.0, 1.0); gl_FragColor = vec4(0.045, 0.02, 0.012, quanto * vD * k * k * (3.0 - 2.0 * k)); }'
});
const invisivel = o => { const m = Array.isArray(o.material) ? o.material[0] : o.material; return m.transparent && (m.opacity < 0.5 || m.isMeshBasicMaterial) || m.isShaderMaterial; };   // cliques, chamas, clarões
const _m = new THREE.Matrix4(), _v = new THREE.Vector3(), _b = new THREE.Box3();

// O retângulo mais justo em volta dos pontos, girando de 5 em 5 graus: uma prancha atravessada não vira um quadrado.
function melhorGiro(pts) {
  let melhor = null;
  for (let k = 0; k < 18; k++) {
    const a = k * Math.PI / 36, co = Math.cos(a), si = Math.sin(a);
    let u0 = Infinity, u1 = -Infinity, w0 = Infinity, w1 = -Infinity;
    for (let i = 0; i < pts.length; i += 2) {
      const u = pts[i] * co + pts[i + 1] * si, w = pts[i + 1] * co - pts[i] * si;
      if (u < u0) u0 = u; if (u > u1) u1 = u; if (w < w0) w0 = w; if (w > w1) w1 = w;
    }
    const area = (u1 - u0) * (w1 - w0);
    if (melhor && area > melhor.area * 0.97) continue;
    const u = (u0 + u1) / 2, w = (w0 + w1) / 2;
    melhor = { area, co, si, hx: (u1 - u0) / 2, hz: (w1 - w0) / 2, x: u * co - w * si, z: u * si + w * co };
  }
  return melhor;
}
// raiz: o grupo cujas peças ganham sombra. altura(x, z): o chão. limite: até onde o chão vai (a casa tem borda).
export function sombrasDeContato(raiz, altura, { alcance = 10, limite = Infinity, folga = 0.022 } = {}) {
  raiz.updateMatrixWorld(true);
  const donos = new Map();
  (function descer(o) {
    if (!o.visible && o !== raiz || o.userData.passa || o.userData.semSombra) return;
    if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !invisivel(o)) {
      if (!donos.has(o.parent)) donos.set(o.parent, []);
      donos.get(o.parent).push(o);
    }
    for (const f of o.children) descer(f);
  })(raiz);

  const inv = new THREE.Matrix4().copy(raiz.matrixWorld).invert(), porPai = new Map();
  for (const [dono, malhas] of donos) {
    // Retângulo que cada peça baixa ocupa, no eixo do próprio móvel (que pode estar girado).
    const M = new THREE.Matrix4().multiplyMatrices(inv, dono.matrixWorld), sx = Math.hypot(M.elements[0], M.elements[2]), caixas = [];
    if (Math.abs(M.elements[5]) < 0.95 * Math.hypot(M.elements[4], M.elements[5], M.elements[6])) continue;   // tombado
    for (const o of malhas) {
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      o.updateMatrix();
      _b.copy(o.geometry.boundingBox).applyMatrix4(o.matrix);
      const lx = _b.max.x - _b.min.x, lz = _b.max.z - _b.min.z;
      if (Math.max(lx, lz) * sx > 3.2) continue;                                   // chão, paredes, morros
      _v.set((_b.min.x + _b.max.x) / 2, _b.min.y, (_b.min.z + _b.max.z) / 2).applyMatrix4(M);
      if (Math.hypot(_v.x, _v.z) > alcance) continue;
      const chao = altura(_v.x, _v.z), de = _v.y - chao, ate = de + (_b.max.y - _b.min.y) * sx;
      if (de > 0.42 || ate < 0.045 || ate - Math.max(de, 0) < 0.02) continue;      // alto demais, enterrado ou tapete
      // Só conta a parte de baixo: um poste inclinado escurece o pé dele, não o caminho todo.
      const pos = o.geometry.attributes.position, teto = _b.min.y + (0.45 - de) / sx, pts = [];
      let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
      for (let i = 0; i < pos.count; i++) {
        _v.fromBufferAttribute(pos, i).applyMatrix4(o.matrix);
        if (_v.y > teto) continue;
        pts.push(_v.x, _v.z);
        x0 = Math.min(x0, _v.x); x1 = Math.max(x1, _v.x); z0 = Math.min(z0, _v.z); z1 = Math.max(z1, _v.z);
      }
      caixas.push({ x0, x1, z0, z1, de, topo: ate, pts, redonda: /Cylinder|Sphere|Cone|Lathe|Dodeca|Icosa|Torus/.test(o.geometry.type) && Math.abs(lx - lz) < 0.25 * Math.max(lx, lz) });
    }
    // Junta as peças que se tocam: pés, base e braços de um sofá são um móvel só.
    const F = 0.04 / sx;
    for (let mudou = true; mudou;) {
      mudou = false;
      for (let i = 0; i < caixas.length && !mudou; i++) for (let j = i + 1; j < caixas.length; j++) {
        const a = caixas[i], b = caixas[j];
        if (a.x0 - F > b.x1 || b.x0 - F > a.x1 || a.z0 - F > b.z1 || b.z0 - F > a.z1) continue;
        const area = c => (c.x1 - c.x0) * (c.z1 - c.z0), maior = area(a) > area(b) ? a : b;
        a.redonda = maior.redonda && area(maior) >= 0.7 * (Math.max(a.x1, b.x1) - Math.min(a.x0, b.x0)) * (Math.max(a.z1, b.z1) - Math.min(a.z0, b.z0));
        a.x0 = Math.min(a.x0, b.x0); a.x1 = Math.max(a.x1, b.x1); a.z0 = Math.min(a.z0, b.z0); a.z1 = Math.max(a.z1, b.z1);
        a.pts = a.pts.concat(b.pts);
        a.de = Math.min(a.de, b.de); a.topo = Math.max(a.topo, b.topo);
        caixas.splice(j, 1);
        mudou = true;
        break;
      }
    }
    // A malha vai no grupo de cima (a parede da casa), para sumir junto com ele.
    let pai = dono;
    while (pai !== raiz && pai.parent && pai.parent !== raiz) pai = pai.parent;
    pai.updateMatrix();
    if (pai !== raiz && !pai.matrix.equals(_m.identity())) pai = raiz;
    for (const c of caixas) {
      if (c.de > 0.09 || c.topo < 0.1) continue;                                   // não encosta no chão, ou é raso
      if (!porPai.has(pai)) porPai.set(pai, { pos: [], forma: [], dose: [], lugar: [], idx: [] });
      const g = c.redonda ? null : melhorGiro(c.pts), co = g ? g.co : 1, si = g ? g.si : 0;
      const s = porPai.get(pai), hx = (g ? g.hx : (c.x1 - c.x0) / 2) * sx, hz = (g ? g.hz : (c.z1 - c.z0) / 2) * sx, menor = Math.min(hx, hz);
      const mx = g ? g.x : (c.x0 + c.x1) / 2, mz = g ? g.z : (c.z0 + c.z1) / 2, borda = Math.min(0.24, 0.07 + menor * 0.45);
      // Peça muito larga ou muito baixa (almofada, caixa rasa) escurece menos o chão.
      const forca = (Math.min(0.38, 0.26 + menor * 0.35) - Math.max(0, menor - 0.5) * 0.25) * Math.min(1, 0.45 + c.topo * 2);
      const raio = c.redonda ? menor : Math.min(0.06, menor * 0.4), n = Math.max(hx, hz) > 0.3 ? 6 : 3, i0 = s.pos.length / 3;
      for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
        let lx = (i / n * 2 - 1) * (hx + borda), lz = (j / n * 2 - 1) * (hz + borda);
        _v.set(mx + (lx * co - lz * si) / sx, 0, mz + (lx * si + lz * co) / sx).applyMatrix4(M);
        const x = Math.max(-limite, Math.min(limite, _v.x)), z = Math.max(-limite, Math.min(limite, _v.z));
        if (x !== _v.x || z !== _v.z) {                                            // parou na borda do chão: refaz o ponto dentro da mancha
          const y = _v.y; _v.set(x, y, z).applyMatrix4(_m.copy(M).invert()); const dx = (_v.x - mx) * sx, dz = (_v.z - mz) * sx; lx = dx * co + dz * si; lz = dz * co - dx * si;
        }
        s.pos.push(x, altura(x, z) + folga, z);
        s.forma.push(hx, hz, raio, borda); s.dose.push(forca); s.lugar.push(lx, lz);
        if (i < n && j < n) { const a = i0 + j * (n + 1) + i, b = a + n + 1; s.idx.push(a, b, a + 1, a + 1, b, b + 1); }
      }
    }
  }
  const feitas = [];
  for (const [pai, s] of porPai) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(s.pos, 3));
    geo.setAttribute('forma', new THREE.Float32BufferAttribute(s.forma, 4));
    geo.setAttribute('dose', new THREE.Float32BufferAttribute(s.dose, 1));
    geo.setAttribute('lugar', new THREE.Float32BufferAttribute(s.lugar, 2));
    geo.setIndex(s.idx);
    const m = new THREE.Mesh(geo, matSombra());
    m.userData.passa = m.userData.semSombra = true;     // não atrapalha quem anda
    m.renderOrder = -1;                                 // antes das outras peças transparentes
    m.raycast = () => {};
    pai.add(m);
    feitas.push(m);
  }
  return feitas;
}

// A mancha de quem se mexe: acompanha a pessoa, deita na inclinação do chão e clareia quando ela pula ou se senta.
// lx × lz: o quanto os pés (ou as pernas, no chão) ocupam, para cada jeito de estar.
const PEGADA = { pe: [0.13, 0.1], andar: [0.12, 0.14], joelhos: [0.15, 0.2], lotus: [0.27, 0.2], chao: [0.2, 0.26] };
export function sombraDePessoa(pegadas = PEGADA, dose = 0.36) {
  const geo = new THREE.BufferGeometry(), quinas = [-1, -1, 1, -1, -1, 1, 1, 1], borda = 0.13;
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3));
  for (const [nome, n] of [['forma', 4], ['dose', 1], ['lugar', 2]]) geo.setAttribute(nome, new THREE.BufferAttribute(new Float32Array(4 * n), n));
  geo.setIndex([0, 2, 1, 1, 2, 3]);
  const m = new THREE.Mesh(geo, matSombra()), cima = new THREE.Vector3(0, 1, 0), n = new THREE.Vector3(), giro = new THREE.Quaternion();
  m.userData.passa = m.userData.semSombra = true;
  m.renderOrder = -1;
  m.frustumCulled = false;
  m.raycast = () => {};
  let feita = '', k = 0;
  function medir(base) {
    if (base === feita) return;
    feita = base;
    const [hx, hz] = pegadas[base], a = geo.attributes;
    for (let i = 0; i < 4; i++) {
      const lx = quinas[i * 2] * (hx + borda), lz = quinas[i * 2 + 1] * (hz + borda);
      a.position.setXYZ(i, lx, 0, lz); a.lugar.setXY(i, lx, lz); a.forma.setXYZW(i, hx, hz, Math.min(hx, hz), borda); a.dose.setX(i, dose);
    }
    for (const c in a) a[c].needsUpdate = true;
  }
  medir('pe');
  return {
    malha: m,
    // y: a altura dos pés. altura(x, z): o chão.
    seguir(x, y, z, rot, base, altura, dt) {
      const chao = altura(x, z), alvo = pegadas[base] ? Math.max(0, 1 - Math.max(0, y - chao - 0.03) / 0.3) : 0;
      k += (alvo - k) * Math.min(1, dt * 10);
      m.visible = k > 0.02;
      if (!m.visible) return;
      if (pegadas[base]) medir(base);
      m.material.uniforms.quanto.value = k;
      const dx = (altura(x + 0.2, z) - altura(x - 0.2, z)) / 0.4, dz = (altura(x, z + 0.2) - altura(x, z - 0.2)) / 0.4;
      if (Math.hypot(dx, dz) < 0.6) n.set(-dx, 1, -dz).normalize(); else n.copy(cima);      // degrau não é ladeira
      m.position.set(x, chao + 0.024, z);
      m.quaternion.setFromUnitVectors(cima, n).multiply(giro.setFromAxisAngle(cima, rot));
    },
    descartar() { m.removeFromParent(); geo.dispose(); m.material.dispose(); }
  };
}

// A mesma mancha para um bicho, do tamanho do corpo dele. Chamar com o pet recém-criado, ainda sem girar.
export function sombraDePet(pet) {
  pet.grupo.updateMatrixWorld(true);
  const cx = new THREE.Box3(), b = new THREE.Box3();
  pet.grupo.traverse(o => { if (o.isMesh && o !== pet.alvo && o.visible) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); cx.union(b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } });
  const t = cx.getSize(new THREE.Vector3()), meio = v => Math.min(0.3, Math.max(0.05, v));
  return sombraDePessoa({ pe: [meio(t.x * 0.34), meio(t.z * 0.3)] }, 0.34);
}

// ───────────────────────── Luminárias ─────────────────────────
// Papel, vidro e tecido com a lâmpada dentro: o meio fica claro e a borda, mais quente. `forma`: 'caixa' (o
// clarão fica no meio de cada face) ou 'redonda' (no meio visto pela câmera). meia: metade da altura da peça.
export function acesa(cor, { forma = 'redonda', meia = 0.15, aros = 0, claro = '#fff0c9', quente = '#ff8a3a', forca = 1, ...o } = {}) {
  const m = new THREE.MeshStandardMaterial(Object.assign({ color: cor, roughness: 0.8, metalness: 0, emissive: '#ffb347', emissiveIntensity: 1 }, o));
  const f = n => n.toFixed(4), uC = { value: new THREE.Color(claro).multiplyScalar(1.25 * forca) }, uQ = { value: new THREE.Color(quente).multiplyScalar(0.72 * forca) };
  // O brilho vem das duas cores; a emissão do material só diz o quanto a luz está acesa agora.
  m.emissive.set('#ffffff');
  m.onBeforeCompile = s => {
    s.uniforms.uClaro = uC; s.uniforms.uQuente = uQ;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDentro;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvDentro = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vDentro; uniform vec3 uClaro; uniform vec3 uQuente;').replace('#include <emissivemap_fragment>', `
      ${forma === 'caixa'
    ? `vec3 lado = vDentro / ${f(meia)}; float centro = clamp(1.0 - (dot(lado, lado) - 1.0) * 0.55, 0.0, 1.0);`
    : `float alt = vDentro.y / ${f(meia)}; float centro = abs(dot(normal, normalize(vViewPosition))); centro = centro * centro * clamp(1.0 - alt * alt * 0.55, 0.0, 1.0);`}
      ${aros ? `centro *= 0.78 + 0.22 * abs(sin(vDentro.y / ${f(meia)} * ${f(aros * Math.PI / 2)}));` : ''}
      totalEmissiveRadiance *= mix(uQuente, uClaro, centro);`);
  };
  m.userData.halo = { cor: quente, raio: 0.35 + meia * 3.2 };   // o clima acende um clarão em volta quando escurece
  m.customProgramCacheKey = () => ['acesa', forma, meia, aros].join('|');
  return m;
}
