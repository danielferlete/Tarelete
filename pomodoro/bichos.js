// Bichos de quatro patas da Pomotopia: um corpo só, de pele contínua, com ossos por dentro.
// O corpo nasce de formas simples (elipsoides e cones arredondados) fundidas por uma união suave: em vez de
// peças empilhadas, sai uma malha única, com pescoço, coxas, orelhas e rabo brotando do tronco. Cada forma
// pertence a um osso, e é isso que dá o peso de cada vértice na hora de dobrar. A pelagem (barriga, peito,
// listras, pintas, máscara) é pintada nos vértices.

import * as THREE from 'three';

const TAU = Math.PI * 2;
const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const DIRS_MANCHAS = [[0.6, 0.7, 0.3], [-0.5, 0.8, 0.1], [0.2, 0.9, -0.4], [-0.7, 0.5, -0.5], [0.8, 0.3, -0.3], [-0.8, 0.3, 0.4], [0.1, 0.95, 0.3], [0.5, 0.5, -0.7], [-0.3, 0.6, 0.7], [0.75, 0.1, 0.55], [-0.75, 0.05, -0.1], [0.3, 0.8, 0]];

// ───────────────────────── Formas e a união suave ─────────────────────────
// e: elipsoide { c, r } · c: cone arredondado { a, b, ra, rb } (achata: [sx, sy, sz] espreme em volta do meio).
function distForma(f, x, y, z) {
  if (f.t === 'e') {
    const px = (x - f.c[0]) / f.r[0], py = (y - f.c[1]) / f.r[1], pz = (z - f.c[2]) / f.r[2];
    const k0 = Math.sqrt(px * px + py * py + pz * pz);       // (Math.hypot é lento demais para tantas contas)
    if (k0 < 1e-6) return -Math.min(f.r[0], f.r[1], f.r[2]);
    const qx = px / f.r[0], qy = py / f.r[1], qz = pz / f.r[2];
    return k0 * (k0 - 1) / Math.sqrt(qx * qx + qy * qy + qz * qz);
  }
  let k = 1;
  if (f.achata) { x = f.m[0] + (x - f.m[0]) * f.achata[0]; y = f.m[1] + (y - f.m[1]) * f.achata[1]; z = f.m[2] + (z - f.m[2]) * f.achata[2]; k = f.kAchata; }
  const ax = x - f.a[0], ay = y - f.a[1], az = z - f.a[2];
  const h = Math.min(1, Math.max(0, (ax * f.d[0] + ay * f.d[1] + az * f.d[2]) / f.d2));
  const bx = ax - f.d[0] * h, by = ay - f.d[1] * h, bz = az - f.d[2] * h;
  return (Math.sqrt(bx * bx + by * by + bz * bz) - (f.ra + (f.rb - f.ra) * h)) / k;
}
function prepararFormas(formas) {
  for (const f of formas) {
    if (f.t === 'e') { f.centro = f.c; f.alcance = Math.max(f.r[0], f.r[1], f.r[2]); continue; }
    f.d = [f.b[0] - f.a[0], f.b[1] - f.a[1], f.b[2] - f.a[2]];
    f.d2 = Math.max(1e-9, f.d[0] * f.d[0] + f.d[1] * f.d[1] + f.d[2] * f.d[2]);
    f.m = [(f.a[0] + f.b[0]) / 2, (f.a[1] + f.b[1]) / 2, (f.a[2] + f.b[2]) / 2];
    if (f.achata) f.kAchata = Math.max(f.achata[0], f.achata[1], f.achata[2]);
    f.centro = f.m;
    f.alcance = Math.sqrt(f.d2) / 2 + Math.max(f.ra, f.rb);
  }
}
// A união suave de duas distâncias: perto uma da outra, as formas se fundem numa curva só (k = largura da fusão).
const unir = (d, di, k) => { const h = Math.max(k - Math.abs(d - di), 0) / k; return Math.min(d, di) - h * h * k * 0.25; };

// ───────────────────────── Da união para a malha (surface nets) ─────────────────────────
const CANTOS = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
const ARESTAS = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
function malhaDaPele(formas, passo) {
  const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
  for (const f of formas) for (let e = 0; e < 3; e++) { min[e] = Math.min(min[e], f.centro[e] - f.alcance); max[e] = Math.max(max[e], f.centro[e] + f.alcance); }
  const n = [0, 1, 2].map(e => Math.ceil((max[e] - min[e]) / passo) + 4), o = min.map(v => v - passo * 2);
  const px = n[0] + 1, py = n[1] + 1, pz = n[2] + 1, vals = new Float32Array(px * py * pz).fill(1e9), corte = passo * 3, P = [px, py, pz];
  // Cada forma só é medida na caixa em volta dela: o resto da grade nem sabe que ela existe.
  for (const f of formas) {
    const lim = f.alcance + corte, de = [0, 0, 0], ate = [0, 0, 0];
    for (let e = 0; e < 3; e++) { de[e] = Math.max(0, Math.floor((f.centro[e] - lim - o[e]) / passo)); ate[e] = Math.min(P[e] - 1, Math.ceil((f.centro[e] + lim - o[e]) / passo)); }
    for (let k = de[2]; k <= ate[2]; k++) for (let j = de[1]; j <= ate[1]; j++) for (let i = de[0], q = i + px * (j + py * k); i <= ate[0]; i++, q++) vals[q] = unir(vals[q], distForma(f, o[0] + i * passo, o[1] + j * passo, o[2] + k * passo), f.k);
  }
  const val = (i, j, k) => vals[i + px * (j + py * k)];
  const cel = new Int32Array(n[0] * n[1] * n[2]).fill(-1), pos = [], v8 = new Float32Array(8);
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) {
    let dentro = 0;
    for (let c = 0; c < 8; c++) { v8[c] = val(i + CANTOS[c][0], j + CANTOS[c][1], k + CANTOS[c][2]); if (v8[c] < 0) dentro++; }
    if (dentro === 0 || dentro === 8) continue;
    let sx = 0, sy = 0, sz = 0, m = 0;
    for (const [a, b] of ARESTAS) {
      if ((v8[a] < 0) === (v8[b] < 0)) continue;
      const u = v8[a] / (v8[a] - v8[b]);
      sx += CANTOS[a][0] + (CANTOS[b][0] - CANTOS[a][0]) * u; sy += CANTOS[a][1] + (CANTOS[b][1] - CANTOS[a][1]) * u; sz += CANTOS[a][2] + (CANTOS[b][2] - CANTOS[a][2]) * u;
      m++;
    }
    cel[i + n[0] * (j + n[1] * k)] = pos.length / 3;
    pos.push(o[0] + (i + sx / m) * passo, o[1] + (j + sy / m) * passo, o[2] + (k + sz / m) * passo);
  }
  const c = (i, j, k) => cel[i + n[0] * (j + n[1] * k)], idx = [];
  const quad = (a, b, d, e, vira) => { if (a < 0 || b < 0 || d < 0 || e < 0) return; if (vira) idx.push(a, e, d, a, d, b); else idx.push(a, b, d, a, d, e); };
  for (let k = 1; k < n[2]; k++) for (let j = 1; j < n[1]; j++) for (let i = 1; i < n[0]; i++) {
    const v0 = val(i, j, k) < 0;
    if (v0 !== (val(i + 1, j, k) < 0)) quad(c(i, j - 1, k - 1), c(i, j, k - 1), c(i, j, k), c(i, j - 1, k), !v0);
    if (v0 !== (val(i, j + 1, k) < 0)) quad(c(i - 1, j, k - 1), c(i - 1, j, k), c(i, j, k), c(i, j, k - 1), !v0);
    if (v0 !== (val(i, j, k + 1) < 0)) quad(c(i - 1, j - 1, k), c(i, j - 1, k), c(i, j, k), c(i - 1, j, k), !v0);
  }
  return { pos, idx };
}

// Pele pronta para a placa de vídeo: posição, normal, cor e os ossos de cada vértice.
function geometriaDoBicho(formas, passo, kPeso, corDe) {
  prepararFormas(formas);
  const { pos, idx } = malhaDaPele(formas, passo), nv = pos.length / 3;
  const normal = new Float32Array(nv * 3), cor = new Float32Array(nv * 3), iOsso = new Uint16Array(nv * 4), pOsso = new Float32Array(nv * 4);
  const longe = Math.max(passo * 4, kPeso * 1.5);       // formas além disto não mexem no ponto
  const ds = new Float32Array(formas.length), vizinhas = new Int16Array(formas.length), e = passo * 0.6, porOsso = new Map(), C = new THREE.Color(), nrm = [0, 0, 0];
  let nViz = 0;
  // Distância até a pele, contando só as formas vizinhas do vértice. Com `guarda`, anota a de cada forma (pesos e cores).
  const campo = (x, y, z, guarda) => {
    let d = 1e9;
    for (let a = 0; a < nViz; a++) { const f = formas[vizinhas[a]], di = distForma(f, x, y, z); if (guarda) ds[vizinhas[a]] = di; d = unir(d, di, f.k); }
    return d;
  };
  for (let v = 0; v < nv; v++) {
    const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2];
    nViz = 0;
    for (let i = 0; i < formas.length; i++) {
      const f = formas[i], cx = x - f.centro[0], cy = y - f.centro[1], cz = z - f.centro[2], lim = f.alcance + longe + e;
      ds[i] = 1e9;
      if (cx * cx + cy * cy + cz * cz <= lim * lim) vizinhas[nViz++] = i;
    }
    const gx = campo(x + e, y, z) - campo(x - e, y, z), gy = campo(x, y + e, z) - campo(x, y - e, z), gz = campo(x, y, z + e) - campo(x, y, z - e);
    const g = Math.sqrt(gx * gx + gy * gy + gz * gz) || 1;
    nrm[0] = normal[v * 3] = gx / g; nrm[1] = normal[v * 3 + 1] = gy / g; nrm[2] = normal[v * 3 + 2] = gz / g;
    campo(x, y, z, true);
    let perto = 0;
    for (let i = 1; i < formas.length; i++) if (ds[i] < ds[perto]) perto = i;
    // Peso de cada osso: quanto a forma dele participa da pele neste ponto.
    porOsso.clear();
    for (let i = 0; i < formas.length; i++) {
      const w = Math.max(0, 1 - (ds[i] - ds[perto]) / (formas[i].kPeso || kPeso));
      if (w > 0) porOsso.set(formas[i].osso, (porOsso.get(formas[i].osso) || 0) + w * w);
    }
    const ordem = [...porOsso].sort((a, b) => b[1] - a[1]).slice(0, 4), soma = ordem.reduce((s, p) => s + p[1], 0);
    ordem.forEach(([osso, w], i) => { iOsso[v * 4 + i] = osso; pOsso[v * 4 + i] = w / soma; });
    C.set(corDe(formas[perto], x, y, z, nrm, ds));
    cor[v * 3] = C.r; cor[v * 3 + 1] = C.g; cor[v * 3 + 2] = C.b;
  }
  // Sentido dos triângulos: a face tem de olhar para fora, como a normal do campo.
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3;
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const fx = uy * vz - uz * vy, fy = uz * vx - ux * vz, fz = ux * vy - uy * vx;
    if (fx * (normal[a] + normal[b] + normal[c]) + fy * (normal[a + 1] + normal[b + 1] + normal[c + 1]) + fz * (normal[a + 2] + normal[b + 2] + normal[c + 2]) < 0) { const tmp = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = tmp; }
  }
  // Alisa de leve as cores, para as bordas da pelagem não ficarem serrilhadas.
  const viz = Array.from({ length: nv }, () => []);
  for (let i = 0; i < idx.length; i += 3) for (let a = 0; a < 3; a++) viz[idx[i + a]].push(idx[i + (a + 1) % 3]);
  const lisa = new Float32Array(cor);
  for (let v = 0; v < nv; v++) {
    const vs = viz[v];
    if (!vs.length) continue;
    for (let e2 = 0; e2 < 3; e2++) { let s = 0; for (const u of vs) s += cor[u * 3 + e2]; lisa[v * 3 + e2] = cor[v * 3 + e2] * 0.6 + s / vs.length * 0.4; }
  }
  const geo = new THREE.BufferGeometry();
  geo.setIndex(idx);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(lisa, 3));
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(iOsso, 4));
  geo.setAttribute('skinWeight', new THREE.BufferAttribute(pOsso, 4));
  geo.userData.compartilhada = true;      // uma por espécie: quem descarta o bicho não a destrói
  return geo;
}

// ───────────────────────── O bicho ─────────────────────────
// o: cores (cor, cor2 = barriga/focinho/patas, cor3 = orelhas), medidas e opcionais de pelagem:
// corCabeca, corFocinho, corPata, corOlho, corRabo, peito, costas, testa, mascara, listras (tigrado), manchas (pintas).
const cachePele = new Map();
const FASE_PERNA = [0, Math.PI, Math.PI + 0.35, 0.35];      // frente +x, frente -x, trás +x, trás -x: anda em diagonais
const dentro = (x, y, z, c, r) => Math.pow((x - c[0]) / r[0], 2) + Math.pow((y - c[1]) / r[1], 2) + Math.pow((z - c[2]) / r[2], 2) < 1;

export function quadrupede(o) {
  const g = new THREE.Group(), tudo = new THREE.Group();
  g.add(tudo);
  const [cx, cy, cz] = o.corpo, r = o.cabeca, pH = o.pernaH, pR = o.pernaR, yc = pH + cy * 0.82, yCab = yc + cy * 0.5 + r * 0.4, zCab = cz * 0.8;
  const [fx, fy, fz] = o.focinho, oT = o.orelhaTam || 1, C = [0, yCab, zCab], T0 = [0, yc + cy * 0.3, -cz * 0.9];
  const gato = o.orelha === 'gato', rabos = { gato: [[0, 0.25, -0.45], [0, 0.5, -0.25], [0, 0.52, 0], [0, 0.42, 0.2]], cao: [[0, 0.36, -0.36], [0, 0.42, -0.2]], enrolado: [[0, 0.42, -0.12], [0, 0.24, 0.3], [0, -0.2, 0.26]] }[o.rabo] || [];

  // Ossos: [pai, x, y, z] no bicho em pé.
  const OSSOS = [[-1, 0, 0, 0], [0, 0, yc, -cz * 0.45], [1, 0, yc, -cz * 0.02], [2, 0, yc, cz * 0.4], [3, 0, yc + cy * 0.35, cz * 0.6], [4, 0, yCab - r * 0.3, zCab - r * 0.25]];
  const baseOrelha = l => (o.orelha === 'cao' ? [l * r * 0.78, yCab + r * 0.5, zCab] : o.orelha === 'coelho' ? [l * r * 0.38, yCab + r * 0.7, zCab - r * 0.1] : o.orelha === 'rato' ? [l * r * 0.62, yCab + r * 0.45, zCab - r * 0.1] : [l * r * 0.55, yCab + r * 0.6, zCab - (gato ? 0 : r * 0.05)]);
  for (const l of [1, -1]) OSSOS.push([5, ...baseOrelha(l)]);
  const pernas = [];
  for (const f of [1, -1]) for (const l of [1, -1]) {
    const H = [l * cx * 0.52, yc - cy * 0.35, f * cz * 0.5], K = [l * cx * 0.55, pH * 0.56, f * cz * 0.5 - (f < 0 ? pR * 0.5 : 0)], A = [l * cx * 0.55, pR * 0.9, f * cz * 0.5];
    const i = OSSOS.length;
    OSSOS.push([f > 0 ? 3 : 1, ...H], [i, ...K], [i + 1, ...A]);
    pernas.push({ u: i, l: i + 1, p: i + 2, frente: f > 0, lado: l, H, K, A });
  }
  const iRabo = OSSOS.length, ptsRabo = [T0];
  for (let i = 0; i < 4; i++) {
    const d = rabos[i], a = ptsRabo[ptsRabo.length - 1];
    OSSOS.push([i ? iRabo + i - 1 : 1, ...a]);
    if (d) ptsRabo.push([a[0] + d[0] * r, a[1] + d[1] * r, a[2] + d[2] * r]);
  }

  // Formas da pele: cada uma num osso, com a sua zona de pelagem.
  const F = [], elip = (osso, zona, c, rr, k, extra) => F.push(Object.assign({ t: 'e', osso, zona, c, r: rr, k }, extra));
  const cone = (osso, zona, a, b, ra, rb, k, extra) => F.push(Object.assign({ t: 'c', osso, zona, a, b, ra, rb, k }, extra));
  const kC = cy * 0.5;
  elip(1, 'corpo', [0, yc, -cz * 0.42], [cx * 0.94, cy * 0.96, cz * 0.56], kC);
  elip(2, 'corpo', [0, yc - cy * 0.02, 0], [cx * 0.98, cy * 0.98, cz * 0.5], kC);
  elip(3, 'corpo', [0, yc + cy * 0.02, cz * 0.42], [cx, cy, cz * 0.56], kC);
  cone(4, 'pescoco', [0, yc + cy * 0.3, cz * 0.58], C, cx * 0.64, r * 0.6, kC);
  elip(5, 'cabeca', C, [r, r * 0.92, r * 0.95], r * 0.25);
  if (gato) for (const l of [1, -1]) elip(5, 'cabeca', [l * r * 0.5, yCab - r * 0.3, zCab + r * 0.32], [r * 0.52, r * 0.44, r * 0.52], r * 0.3);
  elip(5, 'focinho', [0, yCab - r * 0.22, zCab + r * 0.8], [r * fx, r * fy, r * fz], r * 0.14);
  [1, -1].forEach((l, i) => {
    const b = baseOrelha(l), kO = r * 0.1, w = { lado: l, kPeso: r * 0.12 };
    if (o.orelha === 'cao') cone(6 + i, 'orelha', b, [l * r * 1.14, yCab + r * (0.5 - 0.9 * oT), zCab], r * 0.2, r * 0.27 * oT, kO, Object.assign({ achata: [2.3, 1, 1] }, w));
    else if (o.orelha === 'coelho') cone(6 + i, 'orelha', b, [l * r * 0.52, yCab + r * 2.3, zCab - r * 0.1], r * 0.2, r * 0.17, kO, Object.assign({ achata: [1, 1, 1.9] }, w));
    else if (o.orelha === 'rato') elip(6 + i, 'orelha', [l * r * 0.8, yCab + r * 0.64, zCab - r * 0.1], [r * 0.5, r * 0.5, r * 0.13], kO, w);
    else cone(6 + i, 'orelha', b, [l * r * (gato ? 0.82 : 0.72), yCab + r * (gato ? 1.2 : 1.42), b[2]], r * (gato ? 0.42 : 0.38), r * 0.1, kO, Object.assign({ achata: [1, 1, 1.9] }, w));
  });
  for (const p of pernas) {
    const kL = { kPeso: pR * 1.1 }, tras = !p.frente;
    cone(p.u, 'perna', p.H, p.K, pR * (tras ? 2.0 : 1.7), pR * 1.15, pR * 1.6, kL);
    cone(p.l, 'perna', p.K, p.A, pR * 1.15, pR, pR * 0.6, kL);
    elip(p.p, 'pata', [p.A[0], p.A[1] - pR * 0.18, p.A[2] + pR * 0.42], [pR * 1.25, pR * 0.82, pR * 1.6], pR * 0.6, kL);
  }
  const nR = ptsRabo.length - 1;
  for (let i = 0; i < nR; i++) cone(iRabo + i, 'rabo', ptsRabo[i], ptsRabo[i + 1], r * (0.175 - 0.012 * i) * (o.rabo === 'cao' ? 1.0 - i * 0.22 : 1), r * (0.175 - 0.012 * (i + 1)) * (o.rabo === 'cao' ? 0.78 - i * 0.22 : 1), r * 0.14, { parte: i, kPeso: r * 0.14 });
  if (o.rabo === 'coelho') elip(iRabo, 'pompom', [0, yc + cy * 0.12, -cz * 0.9], [r * 0.34, r * 0.34, r * 0.34], r * 0.12);

  // Pelagem: a cor de cada ponto da pele.
  const corCab = o.corCabeca || o.cor, corOrelha = o.orelha === 'cao' || o.orelha === 'pontuda' ? o.cor3 || o.cor : o.orelha === 'gato' ? corCab : o.cor;
  const mascaras = o.mascara ? [1, -1].map(l => [[l * r * 0.42, yCab - r * 0.2, zCab + r * 0.66], [r * 0.52, r * 0.5, r * 0.6]]) : [];
  const pintasCorpo = o.manchas ? DIRS_MANCHAS.map(d => { const n = Math.hypot(d[0], d[1], d[2]) / 0.9; return [d[0] / n * cx, yc + d[1] / n * cy, d[2] / n * cz]; }) : [];
  const pintasCab = o.manchas ? [[0.5, 0.6, 0.5], [-0.62, 0.25, 0.55], [0.1, 0.9, 0.1], [-0.3, 0.7, -0.4]].map(d => { const n = Math.hypot(d[0], d[1], d[2]) / 0.9; return [d[0] / n * r, yCab + d[1] / n * r * 0.92, zCab + d[2] / n * r * 0.95]; }) : [];
  const perto = (x, y, z, pts, raio) => pts.some(p => Math.hypot(x - p[0], y - p[1], z - p[2]) < raio);
  function corDe(f, x, y, z, n) {
    const qx = x - C[0], qy = y - C[1], qz = z - C[2];
    switch (f.zona) {
      case 'focinho': return o.corFocinho || o.cor2;
      case 'pata': return o.corPata || o.cor2;
      case 'pompom': return o.cor2;
      case 'rabo': return o.listras && o.rabo === 'gato' && f.parte % 2 ? o.listras : o.corRabo || o.cor;
      case 'orelha': {       // por dentro, rosa (ou branco nas pontudas)
        const miolo = o.orelha === 'cao' ? false : o.orelha === 'rato' ? n[2] > 0.5 && Math.hypot(x - f.c[0], y - f.c[1]) < r * 0.36 : n[2] > 0.5 && Math.abs(x - f.m[0] - (y - f.m[1]) * (f.d[0] / f.d[1])) < f.ra * 0.42 && y > f.a[1] + r * 0.16 && y < f.b[1] - r * 0.1;
        return miolo ? (o.orelha === 'pontuda' ? '#f4f4f2' : o.orelha === 'gato' ? '#ffb4b4' : '#ffb4c2') : corOrelha;
      }
      case 'perna':
        if (o.listras && y > pH * 0.45 && Math.sin(y / pH * 9) > 0.55) return o.listras;
        return o.cor;
      case 'cabeca': {
        if (o.testa && Math.abs(qx) < r * 0.17 && qy > 0 && qz > r * 0.35) return o.testa;
        if (mascaras.some(m => dentro(x, y, z, m[0], m[1]))) return o.mascara;
        if (o.listras && qz > 0) {
          if (qy > r * 0.42 && [0, 0.27, -0.27].some(x0 => Math.abs(qx - x0 * r) < r * 0.055)) return o.listras;
          if (Math.abs(qy + r * 0.02) < r * 0.045 && Math.abs(qx) > r * 0.6) return o.listras;
        }
        if (perto(x, y, z, pintasCab, r * 0.3)) return o.manchas;
        return corCab;
      }
      default: {            // tronco e pescoço
        if (f.zona === 'pescoco' && y > yCab - r * 0.75) return corCab;
        if (o.peito && z > cz * 0.32 && n[2] > 0.05 && y < yc + cy * 0.75) return o.peito;
        if (n[1] < -0.3) return o.cor2;
        if (perto(x, y, z, pintasCorpo, cx * 0.3)) return o.manchas;
        if (o.costas && y > yc + cy * 0.12) return o.costas;
        if (o.listras && n[1] > -0.15 && Math.sin(z / cz * 8.2 + 0.6) > 0.5) return o.listras;
        return o.cor;
      }
    }
  }
  const chave = JSON.stringify(o);
  if (!cachePele.has(chave)) cachePele.set(chave, geometriaDoBicho(F, Math.max(cx, r) / 9.5, cy * 0.4, corDe));
  const pele = new THREE.SkinnedMesh(cachePele.get(chave), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }));
  pele.castShadow = true;
  pele.frustumCulled = false;
  pele.raycast = () => {};       // o clique vai na área invisível do pet, não na pele

  const B = OSSOS.map(() => new THREE.Bone());
  OSSOS.forEach(([pai, x, y, z], i) => {
    if (pai < 0) return;
    const P = OSSOS[pai];
    B[i].position.set(x - (pai ? P[1] : 0), y - (pai ? P[2] : 0), z - (pai ? P[3] : 0));
    B[pai].add(B[i]);
  });
  pele.add(B[0]);
  pele.updateMatrixWorld(true);
  pele.bind(new THREE.Skeleton(B));
  tudo.add(pele);

  // Olhos, nariz (e o rabo fino do rato) vão presos aos ossos.
  const noOsso = (i, malha, x, y, z) => { malha.position.set(x - OSSOS[i][1], y - OSSOS[i][2], z - OSSOS[i][3]); B[i].add(malha); return malha; };
  const bola = (cor, rx, ry, rz, rug = 0.3) => { const m = new THREE.Mesh(GEO_BOLA, new THREE.MeshStandardMaterial({ color: cor, roughness: rug })); m.scale.set(rx, ry, rz); return m; };
  const olhos = [1, -1].map(l => {
    const e = new THREE.Group();
    if (o.corOlho) { e.add(bola(o.corOlho, r * 0.15, r * 0.17, r * 0.06), bola('#1d1b1f', r * 0.06, r * 0.13, r * 0.05)); e.children[1].position.z = r * 0.03; }
    else e.add(bola('#1d1b1f', r * 0.12, r * 0.16, r * 0.06));
    const brilho = bola('#ffffff', r * 0.035, r * 0.04, r * 0.02);
    brilho.position.set(r * 0.035, r * 0.06, r * 0.055);
    e.add(brilho);
    return noOsso(5, e, l * r * 0.4, yCab + r * 0.12, zCab + r * (gato ? 0.9 : 0.87));
  });
  noOsso(5, bola(o.nariz || '#3a2a2a', r * 0.13, r * 0.1, r * 0.1, 0.4), 0, yCab - r * 0.13, zCab + r * (0.8 + fz * 0.9));
  let raboFino = null;
  if (o.rabo === 'rato') {
    raboFino = new THREE.Group();
    const fio = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.03, r * 0.07, r * 2.6, 6), new THREE.MeshStandardMaterial({ color: '#ffb4c2', roughness: 0.6 }));
    fio.rotation.x = Math.PI / 2 + 0.15;
    fio.position.set(0, -cy * 0.2, -r * 1.25);
    raboFino.add(fio);
    noOsso(1, raboFino, 0, yc + cy * 0.2, -cz * 0.85);
  }
  return animar({ g, tudo, B, o, olhos, pernas, iRabo, nR, raboFino, ptsRabo, medidas: { cx, cy, cz, r, pH, pR, yc, yCab, zCab, fz }, gato });
}
const GEO_BOLA = new THREE.SphereGeometry(1, 14, 10);
GEO_BOLA.userData.compartilhada = true;

// ───────────────────────── Movimento ─────────────────────────
// modo: 'parado' | 'andando' | 'dormindo' | 'brincando' | 'comendo' | 'carinho'. As poses se misturam aos poucos:
// o bicho não troca de pose de uma vez, ele passa de uma para a outra.
function animar({ g, tudo, B, o, olhos, pernas, iRabo, nR, raboFino, ptsRabo, medidas, gato }) {
  const { cy, cz, r, pH, yc, yCab, zCab, fz } = medidas;
  const RX = new Float32Array(B.length), RY = new Float32Array(B.length), RZ = new Float32Array(B.length);
  const fase = Math.random() * 10, cao = o.rabo === 'cao' || o.rabo === 'enrolado', senta = !o.pula && o.rabo !== 'rato' && o.rabo !== 'coelho';
  let passo = 0, kA = 0, kD = 0, kC = 0, kB = 0, kM = 0, kS = 0, tParado = 0, olho = 1;
  const V = new THREE.Vector3(), V2 = new THREE.Vector3(), Q = new THREE.Quaternion(), QA = new THREE.Quaternion(), QB = new THREE.Quaternion();
  const restoRabo = [];
  for (let i = 0; i < nR; i++) restoRabo.push(new THREE.Vector3(ptsRabo[i + 1][0] - ptsRabo[i][0], ptsRabo[i + 1][1] - ptsRabo[i][1], ptsRabo[i + 1][2] - ptsRabo[i][2]).normalize());
  function atualizar(t, dt, modo, vel = 1) {
    const anda = modo === 'andando', q = Math.min(1, dt * 7);
    kA += ((anda ? 1 : 0) - kA) * Math.min(1, dt * 9);
    kD += ((modo === 'dormindo' ? 1 : 0) - kD) * Math.min(1, dt * 3.2);
    kC += ((modo === 'comendo' ? 1 : 0) - kC) * q;
    kB += ((modo === 'brincando' ? 1 : 0) - kB) * q;
    kM += ((modo === 'carinho' ? 1 : 0) - kM) * Math.min(1, dt * 4.5);
    tParado = modo === 'parado' ? tParado + dt : 0;
    kS += ((senta && tParado > 2.4 ? 1 : 0) - kS) * Math.min(1, dt * (tParado > 0 ? 3.2 : 8));
    if (anda) passo += dt * 11 * vel;
    RX.fill(0); RY.fill(0); RZ.fill(0);
    const acordado = 1 - kD, sp = Math.sin(passo), cp = Math.cos(passo), rapido = kB > 0.3 || kA > 0.3 || kM > 0.3;
    let y = 0;

    // Andar: patas em diagonal, joelho dobrando na passada, quadril e peito gingando em sentidos opostos.
    if (kA > 0.001) {
      if (o.pula) {          // coelho: as de trás empurram juntas, as da frente recebem
        const h = passo * 0.5, vai = Math.sin(h * 2);
        y += Math.abs(Math.sin(h)) * pH * 1.4 * kA;
        RX[0] -= Math.cos(h * 2) * 0.17 * kA;
        for (const p of pernas) {
          if (p.frente) { RX[p.u] += (-0.25 - vai * 0.45) * kA; RX[p.l] += Math.max(0, vai) * 0.5 * kA; }
          else { RX[p.u] += (0.15 + vai * 0.75) * kA; RX[p.l] += Math.max(0, -vai) * 0.9 * kA; }
        }
      } else {
        y += Math.abs(sp) * pH * 0.1 * kA;
        pernas.forEach((p, i) => {
          const ph = passo + FASE_PERNA[i], s = Math.sin(ph), sobe = Math.max(0, Math.cos(ph));
          RX[p.u] += (-s * 0.6 - sobe * 0.22) * kA;
          RX[p.l] += sobe * 1.0 * kA;
          RX[p.p] += (s * 0.3 - sobe * 0.4) * kA;
        });
        RY[1] += sp * 0.11 * kA; RY[2] -= sp * 0.11 * kA; RY[3] -= sp * 0.1 * kA; RY[5] += sp * 0.1 * kA;
        RZ[1] += cp * 0.05 * kA; RZ[3] -= cp * 0.08 * kA;
        RX[4] += (0.1 + Math.sin(passo * 2) * 0.05) * kA; RX[5] -= 0.08 * kA;
      }
    }
    // Acordado e à toa: olha em volta, sem pressa.
    const livre = acordado * (1 - kA) * (1 - kC) * (1 - kM * 0.7);
    const olha = Math.sin(t * 0.6 + fase) * 0.34 + Math.sin(t * 0.23 + fase * 2) * 0.2;
    RY[4] += olha * 0.35 * livre; RY[5] += olha * 0.65 * livre;
    RZ[5] += Math.sin(t * 0.37 + fase) * 0.07 * livre; RX[5] += Math.sin(t * 0.5 + fase * 1.3) * 0.05 * livre;

    // Sentar depois de um tempo parado: o traseiro desce, as patas de trás dobram, as da frente ficam retas.
    if (kS > 0.001) {
      y -= Math.sin(0.52) * cz * 0.85 * kS;
      RX[1] -= 0.52 * kS; RX[2] += 0.1 * kS; RX[3] += 0.12 * kS; RX[4] += 0.2 * kS; RX[5] += 0.1 * kS;
      for (const p of pernas) {
        if (p.frente) RX[p.u] += 0.3 * kS;
        else { RX[p.u] += -0.78 * kS; RX[p.l] += 1.95 * kS; RX[p.p] += -0.65 * kS; }
      }
    }
    // Dormir: deita de barriga, encolhe as patas, enrosca o corpo e encosta a cabeça.
    if (kD > 0.001) {
      y -= (pH - cy * 0.1) * kD;
      RZ[0] += 0.1 * kD;
      for (const p of pernas) { RX[p.u] += (p.frente ? -1.3 : -1.15) * kD; RX[p.l] += (p.frente ? 2.3 : 2.1) * kD; RX[p.p] -= 0.5 * kD; }
      RY[2] += 0.22 * kD; RY[3] += 0.22 * kD; RY[4] += 0.3 * kD; RY[5] += 0.16 * kD;
      RX[4] += 0.5 * kD; RX[5] += 0.12 * kD; RZ[5] += 0.08 * kD;
    }
    // Comer: a frente abaixa e a cabeça vai ao pote, mastigando.
    if (kC > 0.001) {
      RX[3] += 0.22 * kC; RX[4] += 0.75 * kC; RX[5] += (0.3 + Math.sin(t * 9) * 0.12) * kC;
      for (const p of pernas) if (p.frente) RX[p.u] -= 0.22 * kC;
    }
    // Brincar: pulinhos, patas da frente batendo uma de cada vez, cabeça de lado.
    if (kB > 0.001) {
      const b = t * 5 + fase;
      y += Math.abs(Math.sin(b)) * 0.05 * kB;
      RX[0] += Math.sin(b) * 0.14 * kB;
      pernas.forEach((p, i) => { if (p.frente) { RX[p.u] -= Math.max(0, Math.sin(b + i * Math.PI)) * 0.75 * kB; RX[p.l] += Math.max(0, Math.sin(b + i * Math.PI)) * 0.5 * kB; } });
      RX[5] -= 0.1 * kB; RZ[5] += Math.sin(t * 2.5 + fase) * 0.2 * kB;
    }
    // Carinho: estica o pescoço para a mão, esfrega a cabeça de um lado para o outro e o corpo vai junto.
    if (kM > 0.001) {
      const ron = Math.sin(t * 2.1 + fase), esfrega = Math.sin(t * 1.05 + fase);
      y += (0.5 + 0.5 * ron) * pH * 0.12 * kM;
      RX[4] += (-0.28 + ron * 0.1) * kM; RX[5] -= 0.12 * kM;
      RZ[5] += esfrega * 0.26 * kM; RZ[4] += esfrega * 0.1 * kM; RZ[0] += esfrega * 0.07 * kM;
      RY[2] += Math.sin(t * 1.05 + fase + 1) * 0.12 * kM;
      if (cao) RY[1] += Math.sin(t * 13) * 0.09 * kM;        // cachorro rebola de alegria
    }

    // Rabo
    if (o.rabo === 'gato') {
      for (let i = 0; i < nR; i++) {
        RZ[iRabo + i] += Math.sin(t * 1.6 + fase - i * 0.9) * 0.2 * (1 - kD * 0.85) * (1 - kM * 0.6) + Math.sin(passo - 0.8 * i) * 0.12 * kA;
      }
      RX[iRabo] += 0.3 * kM;
      RZ[iRabo + nR - 1] += Math.sin(t * 19) * 0.07 * kM;   // de pé e tremendo na ponta, de contente
    } else if (cao) {
      const abana = Math.sin(t * (rapido ? 16 : 8) + fase) * (o.rabo === 'cao' ? 0.5 + 0.3 * kM : 0.24) * acordado;
      RZ[iRabo] += abana; RZ[iRabo + 1] += Math.sin(t * (rapido ? 16 : 8) + fase - 0.7) * 0.3 * acordado * (o.rabo === 'cao' ? 1 : 0.4);
    } else if (raboFino) raboFino.rotation.y = Math.sin(t * 3 + fase) * 0.3 * acordado + 0.5 * kD;

    // Orelhas: a +x é o osso 6, a -x é o 7.
    const pisca = ((t + fase) % 4.7) < 0.28 ? Math.sin(((t + fase) % 4.7) / 0.28 * Math.PI) : 0;
    if (o.orelha === 'cao') {
      const balanca = Math.sin(passo * 2 - 0.8) * 0.16 * kA + Math.abs(Math.sin(t * 5 + fase)) * 0.3 * kB + pisca * 0.12 * acordado;
      RZ[6] += balanca; RZ[7] -= balanca;
      RX[6] += Math.sin(passo * 2 - 1.2) * 0.14 * kA; RX[7] += Math.sin(passo * 2 - 1.2) * 0.14 * kA;
    } else if (o.orelha === 'coelho') {
      for (let i = 0; i < 2; i++) RX[6 + i] += Math.sin(t * 2 + i) * 0.08 - kD * 0.95 - Math.sin(passo * 0.5) * 0.2 * kA - 0.3 * kM;
    } else {
      RZ[6] -= pisca * 0.3 * acordado + 0.28 * kM + 0.12 * kD; RZ[7] += 0.28 * kM + 0.12 * kD;
      RX[6] -= 0.1 * kM; RX[7] -= 0.1 * kM;
    }

    for (let i = 0; i < B.length; i++) B[i].rotation.set(RX[i], RY[i], RZ[i]);
    // Sentado ou dormindo, o rabo deita no chão e dá a volta no corpo (o do cachorro só deita para trás).
    const kChao = o.rabo === 'gato' ? Math.max(kD, kS) : o.rabo === 'cao' ? Math.max(kD, kS * 0.7) : 0;
    if (kChao > 0.001) {
      QA.copy(B[0].quaternion).multiply(B[1].quaternion);
      const mexe = Math.sin(t * 1.1 + fase) * 0.12 * (1 - kD);
      for (let i = 0; i < nR; i++) {
        const ang = gato ? 0.5 + i * 0.72 + mexe * i : 0.25 + i * 0.3 + mexe;
        V.set(Math.sin(ang), i ? -0.04 : -0.5, -Math.cos(ang)).normalize().applyQuaternion(QB.copy(QA).invert());
        Q.setFromUnitVectors(restoRabo[i], V);
        B[iRabo + i].quaternion.slerp(Q, kChao);
        QA.multiply(B[iRabo + i].quaternion);
      }
    }
    B[0].position.y = y;
    // Respiração: o lombo enche e esvazia (mais fundo e devagar dormindo); o peito desfaz a escala para não inflar a cabeça.
    const ar = 1 + Math.sin(t * (1.3 + 1.1 * acordado) + fase) * (0.018 + 0.022 * kD) + Math.sin(t * 31) * 0.004 * kM;
    B[2].scale.set(ar, ar, 1);
    B[3].scale.set(1 / ar, 1 / ar, 1);
    // Olhos: piscam; dormindo e ganhando carinho, ficam fechados.
    const fecha = kD > 0.45 || kM > 0.5 || ((t + fase) % 3.7) < 0.12;
    olho += ((fecha ? 0.1 : 1) - olho) * Math.min(1, dt * 22);
    for (const e of olhos) e.scale.y = olho;
  }
  return {
    grupo: g,
    boca: new THREE.Vector3(0, yCab - r * 0.3, zCab + r * (0.85 + fz * 0.9)),   // onde carrega o brinquedo
    cabeca: B[5], tronco: B[3],
    atualizar,
    // Ponto do dorso para a mão de quem faz carinho: u = 0 no alto da cabeça, 1 no meio das costas (no mundo).
    afago(u, v) {
      V.set(0, r * 1.2, r * 0.2).applyMatrix4(B[5].matrixWorld);
      V2.set(0, cy * 1.02, 0).applyMatrix4(B[2].matrixWorld);
      return v.copy(V).lerp(V2, u);
    },
    get gato() { return gato; }
  };
}
