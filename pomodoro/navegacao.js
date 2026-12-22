// Por onde dá para andar em cada cenário. O mapa sai das próprias peças 3D: tudo o que ocupa a altura de quem
// passa vira obstáculo (móveis, árvores, pedras, água funda, estação de treino, enfeites de Natal), então um
// objeto novo no cenário já entra na conta sozinho. Pessoas e pets procuram o caminho nele (A*).
// As contas só dependem do cenário: todo mundo na sala vê os mesmos caminhos.
import * as THREE from 'three';

const CEL = 0.08, MEIO = 13, N = Math.round(MEIO * 2 / CEL), TOTAL = N * N;
// Altura (acima do chão) em que um objeto atrapalha, o raio de quem passa e o raio da mesa com as cadeiras.
const TIPOS = {
  pessoa: { de: 0.14, ate: 1.3, raio: 0.21, mesa: 1.7 },
  pet: { de: 0.15, ate: 0.5, raio: 0.15, mesa: 1.68 },
  ar: { de: 0.85, ate: 1.9, raio: 0.2, mesa: 0 }          // quem voa
};
const FOLGA = 0.16;                                       // distância a mais que se prefere manter
const PRESO = 9, DENTRO = 70, PERTO = 1.7;                // custo de encostar, de atravessar e de passar rente

const col = v => Math.min(N - 1, Math.max(0, Math.floor((v + MEIO) / CEL)));
const centro = i => (i + 0.5) * CEL - MEIO;

// Passa por todas as peças do grupo e chama ponto(x, y, z) em pontos espalhados pela superfície delas.
const A = new THREE.Vector3(), Bv = new THREE.Vector3(), C = new THREE.Vector3(), M4 = new THREE.Matrix4(), MI = new THREE.Matrix4();
function varrer(raiz, yMin, yMax, ponto) {
  const passo = CEL * 0.75, inv = p => p < -MEIO || p > MEIO;
  function triangulo() {
    if (Math.max(A.y, Bv.y, C.y) < yMin || Math.min(A.y, Bv.y, C.y) > yMax) return;
    const x0 = Math.min(A.x, Bv.x, C.x), x1 = Math.max(A.x, Bv.x, C.x), z0 = Math.min(A.z, Bv.z, C.z), z1 = Math.max(A.z, Bv.z, C.z);
    if (x1 < -MEIO || x0 > MEIO || z1 < -MEIO || z0 > MEIO) return;
    const maior = Math.max(A.distanceTo(Bv), Bv.distanceTo(C), C.distanceTo(A));
    const det = (Bv.z - C.z) * (A.x - C.x) + (C.x - Bv.x) * (A.z - C.z);
    if (maior > 1 && Math.abs(det) > maior * maior * 0.02) {
      // Peça grande e deitada (chão, água, tampos): uma conta por célula, só no pedaço que interessa.
      for (let i = col(x0); i <= col(x1); i++) for (let j = col(z0); j <= col(z1); j++) {
        const x = centro(i), z = centro(j), a = ((Bv.z - C.z) * (x - C.x) + (C.x - Bv.x) * (z - C.z)) / det, b = ((C.z - A.z) * (x - C.x) + (A.x - C.x) * (z - C.z)) / det;
        if (a >= 0 && b >= 0 && a + b <= 1) ponto(x, a * A.y + b * Bv.y + (1 - a - b) * C.y, z);
      }
      return;
    }
    const n = Math.min(500, Math.max(1, Math.ceil(maior / passo)));
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) {
      const a = i / n, b = j / n, c = 1 - a - b, x = a * A.x + b * Bv.x + c * C.x, z = a * A.z + b * Bv.z + c * C.z;
      if (!inv(x) && !inv(z)) ponto(x, a * A.y + b * Bv.y + c * C.y, z);
    }
  }
  function malha(m, matriz) {
    const pos = m.geometry.attributes.position, idx = m.geometry.index, n = idx ? idx.count : pos.count;
    for (let i = 0; i + 2 < n; i += 3) {
      A.fromBufferAttribute(pos, idx ? idx.getX(i) : i).applyMatrix4(matriz);
      Bv.fromBufferAttribute(pos, idx ? idx.getX(i + 1) : i + 1).applyMatrix4(matriz);
      C.fromBufferAttribute(pos, idx ? idx.getX(i + 2) : i + 2).applyMatrix4(matriz);
      triangulo();
    }
  }
  (function descer(o) {
    if (!o.visible || o.userData.passa) return;
    if (o.isMesh && o.geometry && o.geometry.attributes.position) {
      const mat = Array.isArray(o.material) ? o.material[0] : o.material;
      if (!(mat.transparent && mat.opacity < 0.02)) {     // áreas de clique não são objetos
        if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, MI); malha(o, M4.multiplyMatrices(o.matrixWorld, MI)); }
        else malha(o, o.matrixWorld);
      }
    }
    for (const f of o.children) descer(f);
  })(raiz);
}

// Mapa de um tipo de andante: a distância de cada célula até o objeto mais próximo e o custo de pisar nela.
function criarCamada(tipo) {
  const base = new Uint8Array(TOTAL), extra = new Uint8Array(TOTAL), dist = new Float32Array(TOTAL), custo = new Float32Array(TOTAL);
  const g = new Float32Array(TOTAL), pai = new Int32Array(TOTAL), marca = new Int32Array(TOTAL);
  const alcanca = new Uint8Array(TOTAL), pilha = new Int32Array(TOTAL);   // onde se chega andando a partir da mesa
  const achados = new Map();
  let vez = 0;
  function fechar() {
    achados.clear();
    const D = CEL, E = CEL * Math.SQRT2;
    for (let k = 0; k < TOTAL; k++) dist[k] = base[k] || extra[k] ? 0 : 99;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const k = j * N + i; let d = dist[k];
      if (i) d = Math.min(d, dist[k - 1] + D);
      if (j) { d = Math.min(d, dist[k - N] + D); if (i) d = Math.min(d, dist[k - N - 1] + E); if (i < N - 1) d = Math.min(d, dist[k - N + 1] + E); }
      dist[k] = d;
    }
    for (let j = N - 1; j >= 0; j--) for (let i = N - 1; i >= 0; i--) {
      const k = j * N + i; let d = dist[k];
      if (i < N - 1) d = Math.min(d, dist[k + 1] + D);
      if (j < N - 1) { d = Math.min(d, dist[k + N] + D); if (i < N - 1) d = Math.min(d, dist[k + N + 1] + E); if (i) d = Math.min(d, dist[k + N - 1] + E); }
      dist[k] = d;
      custo[k] = d === 0 ? DENTRO : d < tipo.raio ? PRESO : d < tipo.raio + FOLGA ? PERTO : 1;
    }
    alcanca.fill(0);
    let n = 0;
    const visitar = k => { if (!alcanca[k] && custo[k] < PRESO) { alcanca[k] = 1; pilha[n++] = k; } };
    for (let a = 0; a < 64; a++) visitar(cel(Math.cos(a / 32 * Math.PI) * 2.1, Math.sin(a / 32 * Math.PI) * 2.1));
    while (n) { const k = pilha[--n], i = k % N; if (i) visitar(k - 1); if (i < N - 1) visitar(k + 1); if (k >= N) visitar(k - N); if (k < TOTAL - N) visitar(k + N); }
  }
  const cel = (x, z) => col(z) * N + col(x);
  // Quanto custa ir em linha reta de um ponto ao outro (e o pior pedaço dela).
  let pior = 0;
  function reta(x0, z0, x1, z1) {
    const d = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(d / (CEL * 0.6)));
    let soma = 0;
    pior = 0;
    for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, c = custo[cel(x0 + (x1 - x0) * k, z0 + (z1 - z0) * k)]; soma += c; if (c > pior) pior = c; }
    return soma / n * d;
  }
  const livreReto = (a, b) => { reta(a[0], a[1], b[0], b[1]); return pior < PRESO; };

  // Fila de prioridade
  const fila = new Int32Array(TOTAL * 4), chave = new Float32Array(TOTAL * 4);
  let tam = 0;
  function por(k, f) {
    if (tam >= fila.length) return;
    let i = tam++;
    while (i) { const p = (i - 1) >> 1; if (chave[p] <= f) break; fila[i] = fila[p]; chave[i] = chave[p]; i = p; }
    fila[i] = k; chave[i] = f;
  }
  function tirar() {
    const r = fila[0], k = fila[--tam], f = chave[tam];
    let i = 0;
    for (;;) { let c = 2 * i + 1; if (c >= tam) break; if (c + 1 < tam && chave[c + 1] < chave[c]) c++; if (chave[c] >= f) break; fila[i] = fila[c]; chave[i] = chave[c]; i = c; }
    fila[i] = k; chave[i] = f;
    return r;
  }
  const VIZ = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];
  // Busca a partir de `ini` até chegou(k). alvo (opcional) apressa a busca. Devolve a célula de chegada.
  function buscar(ini, alvo, chegou) {
    vez++;
    tam = 0;
    const ax = alvo % N, az = (alvo / N) | 0;
    const h = k => { if (alvo < 0) return 0; const dx = Math.abs(k % N - ax), dz = Math.abs(((k / N) | 0) - az); return dx + dz - 0.5858 * Math.min(dx, dz); };
    g[ini] = 0; pai[ini] = -1; marca[ini] = vez * 2;
    por(ini, h(ini));
    while (tam) {
      const k = tirar();
      if (marca[k] === vez * 2 + 1) continue;
      marca[k] = vez * 2 + 1;
      if (chegou(k)) return k;
      const i = k % N, j = (k / N) | 0;
      for (const [dx, dz, d] of VIZ) {
        const a = i + dx, b = j + dz;
        if (a < 0 || b < 0 || a >= N || b >= N) continue;
        const q = b * N + a;
        if (marca[q] === vez * 2 + 1) continue;
        const ng = g[k] + d * (custo[k] + custo[q]) / 2;
        if (marca[q] !== vez * 2 || ng < g[q]) { g[q] = ng; pai[q] = k; marca[q] = vez * 2; por(q, ng + h(q)); }
      }
    }
    return -1;
  }
  // Pontos por onde passar de A até B (sem o A). Começo ou fim encostado num móvel: sai e entra pelo lado mais curto.
  function rota(ax, az, bx, bz) {
    reta(ax, az, bx, bz);
    if (pior < PERTO) return [[bx, bz]];
    const fim = cel(bx, bz), r = buscar(cel(ax, az), fim, k => k === fim);
    if (r < 0) return [[bx, bz]];
    const P = [];
    for (let k = r; k >= 0; k = pai[k]) P.push([centro(k % N), centro((k / N) | 0)]);
    P.reverse();
    P[0] = [ax, az];
    P[P.length - 1] = [bx, bz];
    // Estica: corta os degraus da grade sempre que ir direto não sai mais caro.
    const acum = [0];
    for (let i = 1; i < P.length; i++) acum.push(acum[i - 1] + reta(P[i - 1][0], P[i - 1][1], P[i][0], P[i][1]));
    const pts = [];
    for (let i = 0; i < P.length - 1;) {
      let j = P.length - 1;
      for (; j > i + 1; j -= Math.max(1, (j - i) >> 4)) if (reta(P[i][0], P[i][1], P[j][0], P[j][1]) <= acum[j] - acum[i] + 0.02) break;
      j = Math.max(i + 1, j);
      pts.push(P[j]);
      i = j;
    }
    return pts;
  }
  // O lugar livre mais perto de p (o próprio p, se já couber).
  function livrar(p, folga = tipo.raio) {
    const c = cel(p[0], p[1]);
    if (dist[c] >= folga && alcanca[c]) return p;
    const chave = c + folga;   // já procurado antes: a resposta só muda quando o mapa muda
    if (!achados.has(chave)) achados.set(chave, buscar(c, -1, k => dist[k] >= folga && alcanca[k] === 1));
    const r = achados.get(chave);
    return r < 0 ? p : [centro(r % N), centro((r / N) | 0)];
  }
  // Volta fechada: pula os pontos que caem em cima de alguma coisa e contorna o que estiver entre os outros.
  function circuito(pts) {
    const bons = pts.filter(p => dist[cel(p[0], p[1])] >= tipo.raio), l = [];
    if (bons.length < 3) return pts;
    bons.forEach((p, i) => { const q = bons[(i + 1) % bons.length]; l.push(...(livreReto(p, q) ? [q] : rota(p[0], p[1], q[0], q[1]))); });
    return l;
  }
  return { tipo, base, extra, dist, custo, fechar, rota, livrar, circuito, livreReto, folga: (x, z) => dist[cel(x, z)], vaga: (x, z) => (alcanca[cel(x, z)] ? dist[cel(x, z)] : 0) };
}

export function criarMapa(cenario) {
  // Um quadro com a câmera no meio: põe no lugar o que é animado (chamas, portas) e mostra todas as paredes.
  const olho = new THREE.PerspectiveCamera();
  olho.position.set(0, 3, 0);
  cenario.atualizar(0.5, 0.001, olho, { ativos: new Set(), emotes: null, marcas: false, sentado: false, treinando: [], passantes: [] });
  const terreno = new Float32Array(TOTAL), chao = new Float32Array(TOTAL), camadas = {};
  let yMin = Infinity, yMax = -Infinity;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const y = terreno[j * N + i] = cenario.altura(centro(i), centro(j)); yMin = Math.min(yMin, y); yMax = Math.max(yMax, y); }
  // Na beira de um deque vale o piso de cima: é um degrau, não uma parede.
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    let y = -99;
    for (let b = Math.max(0, j - 2); b <= Math.min(N - 1, j + 2); b++) for (let a = Math.max(0, i - 2); a <= Math.min(N - 1, i + 2); a++) y = Math.max(y, terreno[b * N + a]);
    chao[j * N + i] = y;
  }
  for (const id in TIPOS) camadas[id] = criarCamada(TIPOS[id]);
  const lista = Object.values(camadas);
  function pintar(raiz, onde) {
    raiz.updateWorldMatrix(true, true);
    varrer(raiz, yMin, yMax + 2, (x, y, z) => {
      const k = col(z) * N + col(x), h = y - chao[k];
      for (const c of lista) if (h > c.tipo.de && h < c.tipo.ate) c[onde][k] = 1;
    });
  }
  pintar(cenario.grupo, 'base');
  for (const c of lista) {
    if (c.tipo.mesa) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (Math.hypot(centro(i), centro(j)) < c.tipo.mesa) c.base[j * N + i] = 1;
    c.fechar();
  }
  return {
    pessoa: camadas.pessoa, pet: camadas.pet, ar: camadas.ar,
    versao: 1,
    // Onde pôr a atração: o ponto mais perto do palco em que ninguém fica em cima de um objeto.
    // pontos: [x, z, folga] das pessoas, do que está na frente delas e das peças da atração, com ela no palco.
    encaixar([px, pz], pontos) {
      const r0 = Math.atan2(-px, -pz), c = camadas.pessoa;
      let melhor = [px, pz], menor = Infinity;
      for (let i = -18; i <= 18; i++) for (let j = -18; j <= 18; j++) {
        const x = px + i * 0.125, z = pz + j * 0.125, g = Math.atan2(-x, -z) - r0, cs = Math.cos(g), sn = Math.sin(g);
        let v = Math.hypot(i, j) * 0.004;
        for (const [a, b, livre] of pontos) { const dx = a - px, dz = b - pz; v += Math.max(0, livre - c.vaga(x + dx * cs + dz * sn, z - dx * sn + dz * cs)); if (v >= menor) break; }
        if (v < menor) { menor = v; melhor = [x, z]; }
      }
      return melhor;
    },
    // Obstáculo passageiro (a atração do intervalo longo). null tira.
    visita(grupo) {
      for (const c of lista) c.extra.fill(0);
      if (grupo) pintar(grupo, 'extra');
      for (const c of lista) c.fechar();
      this.versao++;
      if (cenario.pet) cenario.pet.usarMapa(this);
    }
  };
}

// Cria a atração já no lugar livre. criar(cenario) é quem a monta.
export function encaixarAtracao(cenario, criar) {
  const a = criar(cenario), pontos = [[...cenario.palco.pos, 0.3]];
  for (let i = 0; i < 4; i++) { const l = a.lugar(i); for (const d of [0, 0.35, 0.7]) pontos.push([l.pos[0] + Math.sin(l.rot) * d, l.pos[1] + Math.cos(l.rot) * d, 0.3]); }
  // As peças dela (carrinho, cavaletes, guarda-sol) também não podem ficar dentro de nada.
  const y0 = cenario.altura(...cenario.palco.pos), vistos = new Set();
  a.grupo.scale.setScalar(1);
  a.grupo.updateWorldMatrix(true, true);
  varrer(a.grupo, y0, y0 + 2.4, (x, y, z) => {
    const k = Math.round(x / 0.16) * 1000 + Math.round(z / 0.16);
    if (y > y0 + 0.1 && y < y0 + 2.4 && !vistos.has(k)) { vistos.add(k); pontos.push([x, z, 0.14]); }
  });
  const pos = cenario.mapa.encaixar(cenario.palco.pos, pontos);
  if (pos[0] === cenario.palco.pos[0] && pos[1] === cenario.palco.pos[1]) return a;
  a.descartar();
  return criar(Object.assign({}, cenario, { palco: { pos } }));
}

// Anda de pos até alvo por dentro do mapa, um passo por vez. A rota fica guardada e só é refeita quando o alvo
// muda de lugar. Muda pos e devolve { dx, dz, chegou }.
export function criarGuia() {
  let pts = null, fim = null, feitoEm = 0, versao = 0;
  return {
    esquecer() { pts = null; },
    passo(camada, mapa, pos, alvo, passo, t) {
      const x0 = pos[0], z0 = pos[1];
      const mudou = !pts || versao !== mapa.versao || Math.hypot(fim[0] - alvo[0], fim[1] - alvo[1]) > 0.02;
      if (mudou && (!pts || !pts.length || versao !== mapa.versao || t - feitoEm > 0.35 || t < feitoEm)) { pts = camada.rota(pos[0], pos[1], alvo[0], alvo[1]); fim = alvo.slice(0, 2); feitoEm = t; versao = mapa.versao; }
      let resta = passo;
      while (resta > 0 && pts.length) {
        const dx = pts[0][0] - pos[0], dz = pts[0][1] - pos[1], d = Math.hypot(dx, dz);
        if (d <= resta) { pos[0] = pts[0][0]; pos[1] = pts[0][1]; resta -= d; pts.shift(); }
        else { pos[0] += dx / d * resta; pos[1] += dz / d * resta; resta = 0; }
      }
      const chegou = !pts.length && Math.hypot(alvo[0] - pos[0], alvo[1] - pos[1]) < 0.03;
      if (chegou) pts = null;
      return { dx: pos[0] - x0, dz: pos[1] - z0, chegou };
    }
  };
}
