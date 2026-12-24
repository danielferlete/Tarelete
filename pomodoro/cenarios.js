// Mesa com 4 assentos e os cenários (casa, praia, montanha, lua e Japão), cada um com geladeira,
// guarda-roupa, quadro de pomodoros, cantinho de descanso e objetos para interagir no intervalo.
// Tudo é gerado por código: nenhuma imagem ou modelo externo.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { criarPet } from './itens3d.js?v=75';
import { criarGuia } from './navegacao.js?v=75';
import { criarAgua, molharAreia, alturaDaMalha } from './agua.js?v=75';
import { madeira as MAD, pintarMadeira, veiosNaPeca, sombrasDeContato, sombraDePet, acesa } from './acabamento.js?v=75';

// Gira um ângulo até outro pelo lado mais curto.
const giraPara = (a, b, k) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * Math.min(1, k); };

// Bicho do cenário: segue uma rota pelo relógio (igual para todo mundo na sala), para aqui e ali,
// vem quando alguém clica nele e vai brincar com os pets da mesa quando é chamado.
// rota: [x, z, pausa em s, modo parado, altura acima do chão]. Um ponto só = fica sempre nele.
// o: { vel, lateral (anda de lado), voa, brinca: { pos, pet, y } }
function bichoCenario(g, altura, id, rota, o) {
  const pet = criarPet(id), G = new THREE.Group();
  G.add(pet.grupo);
  if (o.escala) pet.grupo.scale.multiplyScalar(o.escala);
  G.userData.passa = true;   // não é obstáculo no mapa de caminhos
  g.add(G);
  const pes = sombraDePet(pet);   // a mancha no chão debaixo dele
  g.add(pes.malha);
  const paradas = rota, vel = o.vel || 0.75, trechos = [], guia = criarGuia(), pousos = o.brinca ? [o.brinca.pet] : [];
  let volta = 0, mapa = null, camada = null;
  // Cada trecho guarda os pontos por onde passa; com o mapa do cenário, eles contornam os objetos.
  function tracar() {
    trechos.length = 0;
    volta = 0;
    rota.forEach((p, i) => {
      const q = rota[(i + 1) % rota.length], pts = [p, ...(camada ? camada.rota(p[0], p[1], q[0], q[1]) : [q])], ac = [0];
      for (let k = 1; k < pts.length; k++) ac.push(ac[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
      const longe = ac[ac.length - 1], anda = Math.hypot(longe, (q[4] || 0) - (p[4] || 0)) / vel;
      trechos.push({ t0: volta, para: p[2], anda, pts, ac, longe });
      volta += p[2] + anda;
    });
  }
  tracar();
  const fantasma = seg => {
    if (rota.length < 2) return { pos: rota[0], y: rota[0][4] || 0, modo: rota[0][3] || 'parado' };
    const f = seg % volta;
    let i = trechos.length - 1;
    while (trechos[i].t0 > f) i--;
    const tr = trechos[i], p = rota[i], q = rota[(i + 1) % rota.length], k = tr.anda ? Math.max(0, f - tr.t0 - tr.para) / tr.anda : 0;
    const s = Math.min(1, k) * tr.longe;
    let n = 1;
    while (n < tr.pts.length - 1 && tr.ac[n] < s) n++;
    const a = tr.pts[n - 1], b = tr.pts[n], u = tr.ac[n] > tr.ac[n - 1] ? (s - tr.ac[n - 1]) / (tr.ac[n] - tr.ac[n - 1]) : 0;
    return { pos: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], y: k > 0 ? (q[4] || 0) : p[4] || 0, modo: k > 0 ? 'parado' : p[3] || 'parado' };
  };
  const ini = fantasma(Date.now() / 1000), pos = ini.pos.slice(0, 2);
  let y = ini.y, rot = o.rot || 0, chamado = null, tZ = 0, parado = false;
  return {
    pet, grupo: G, pos,
    get parado() { return parado; },
    // m: o mapa do cenário já pronto. Paradas que caem em cima de alguma coisa vão para o lado (menos os pousos de quem voa).
    // Chamado de novo quando o mapa muda (uma atração chegou ou foi embora): refaz a rota e vai andando até ela.
    usarMapa(m) {
      const primeira = !mapa;
      mapa = m;
      camada = o.voa ? m.ar : m.pet;
      if (paradas.length > 1) rota = paradas.map(p => (o.voa && p[4] ? p : [...m.pet.livrar([p[0], p[1]]), ...p.slice(2)]));
      if (!o.voa) for (const p of pousos) { const q = m.pet.livrar(p); p[0] = q[0]; p[1] = q[1]; }
      tracar();
      if (!primeira) return;
      const f = fantasma(Date.now() / 1000);
      pos[0] = f.pos[0]; pos[1] = f.pos[1]; y = f.y;
    },
    chamar(c) { chamado = c; },
    animar(t, dt, brincam, emotes) {
      let alvo, alvoY = 0, olhar = null, modoParado = 'parado', v = vel * 1.15, seguindo = false;
      if (brincam) { alvo = o.brinca.pet; alvoY = o.brinca.y || 0; olhar = o.brinca.pos; modoParado = 'brincando'; v = Math.max(2.4, vel * 2); }
      else if (chamado) { alvo = mapa ? mapa.pet.livrar(chamado.alvo) : chamado.alvo; olhar = chamado.olhar; modoParado = 'brincando'; v = Math.max(2.0, vel * 2); }
      else {
        const f = fantasma(Date.now() / 1000);
        alvo = f.pos; alvoY = f.y; modoParado = f.modo;
        seguindo = Math.hypot(alvo[0] - pos[0], alvo[1] - pos[1]) < 0.3;   // em cima da própria rota: ela já contorna tudo
        if (!seguindo) v = Math.max(1.8, vel * 2);
      }
      const d = Math.hypot(alvo[0] - pos[0], alvo[1] - pos[1]);
      // Quem voa sobe antes de atravessar e só desce perto do pouso.
      const yQuer = o.voa && d > 0.35 ? Math.max(alvoY, y, Math.min(1.5, 0.5 + d * 0.4)) : alvoY;
      const vy = (o.voa ? 1.6 : o.vy || 0.5) * dt;
      y += Math.max(-vy, Math.min(vy, yQuer - y));
      let anda = false;
      if (d > 0.03) {
        let mx, mz;
        if (seguindo || !mapa) {
          const k = Math.min(1, v * dt / d);
          mx = (alvo[0] - pos[0]) * k; mz = (alvo[1] - pos[1]) * k;
          pos[0] += mx; pos[1] += mz;
          guia.esquecer();
        } else { const m = guia.passo(camada, mapa, pos, alvo, v * dt, t); mx = m.dx; mz = m.dz; }
        if (Math.hypot(mx, mz) > 1e-5) { rot = giraPara(rot, Math.atan2(mx, mz) + (o.lateral ? Math.PI / 2 : 0), dt * 10); anda = true; }
      } else if (olhar) rot = giraPara(rot, Math.atan2(olhar[0] - pos[0], olhar[1] - pos[1]), dt * 8);
      else if (rota.length < 2 && !brincam && !chamado) rot = giraPara(rot, o.rot || 0, dt * 6);
      const noAr = Math.abs(alvoY - y) > 0.03 || (anda && y > 0.06);
      parado = !anda && !noAr;
      G.position.set(pos[0], altura(pos[0], pos[1]) + y + (o.flutua && y > 0.3 ? Math.sin(t * 1.3) * 0.08 : 0), pos[1]);
      pes.seguir(pos[0], G.position.y, pos[1], rot, 'pe', altura, dt);
      pet.grupo.rotation.set(o.flutua && y > 0.3 ? Math.sin(t * 0.7) * 0.25 : 0, rot, o.flutua && y > 0.3 ? Math.sin(t * 0.5) * 0.2 : 0);
      const modo = o.voa ? (anda || noAr ? 'voando' : modoParado) : anda || (noAr && o.flutua) || (o.flutua && y > 0.3) ? 'andando' : modoParado;
      pet.atualizar(t, dt, modo, anda ? v / 1.1 : 0.5);
      // Dormindo: um "z" sobe da cabeça de vez em quando.
      tZ += dt;
      if (modo === 'dormindo' && emotes && tZ > 1.5) { tZ = 0; emotes.soltar('z', { x: pos[0], y: G.position.y + 0.42, z: pos[1] }, '#ffffff', 0.13); }
    }
  };
}

const TAU = Math.PI * 2;
const M = (cor, o) => new THREE.MeshStandardMaterial(Object.assign({ color: cor, roughness: 0.85, metalness: 0 }, o));
const B = (cor, o) => new THREE.MeshBasicMaterial(Object.assign({ color: cor }, o));
// Cores que são madeira quando chegam como estilo (moldura do quadro, base do sofá): ganham veios.
const CORES_MADEIRA = new Set(['#8a5a3b', '#6b4630', '#7a5236', '#6b4a2f', '#6a4a30', '#5c3f27', '#7a5533', '#5a3a28', '#3a2a22', '#4a3526', '#c9a05a', '#b98f58']);
const MC = (cor, o) => (CORES_MADEIRA.has(cor) ? MAD : M)(cor, o);
function malha(geo, mat, x = 0, y = 0, z = 0, projeta = true) {
  if (mat.userData.madeira) veiosNaPeca(geo);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = projeta;
  m.receiveShadow = true;
  return m;
}
// Caixas com as quinas arredondadas (cara de brinquedo). Peças muito finas ou enormes (piso, paredes)
// continuam de aresta viva: nas finas o arredondado não aparece e nas enormes abriria frestas nos cantos.
const caixa = (w, h, d) => {
  const menor = Math.min(w, h, d), maior = Math.max(w, h, d);
  if (menor < 0.05 || maior > 6) return new THREE.BoxGeometry(w, h, d);
  const raio = Math.min(0.04, menor * 0.24);
  return new RoundedBoxGeometry(w, h, d, raio >= 0.03 ? 2 : 1, raio);
};
const cil = (rt, rb, h, s = 24) => new THREE.CylinderGeometry(rt, rb, h, s);
const esf = (r, ws = 24, hs = 16) => new THREE.SphereGeometry(r, ws, hs);
const cone = (r, h, s = 12) => new THREE.ConeGeometry(r, h, s);
const gira = (o, x = 0, y = 0, z = 0) => { o.rotation.set(x, y, z); return o; };
const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Abre e fecha portas e tampas aos poucos.
const mover = (atual, alvo, dt, v = 6) => atual + (alvo - atual) * Math.min(1, dt * v);
// Cilindro entre dois pontos (pernas de tripé, escoras...).
function haste(a, b, raio, mat) {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), d = vb.clone().sub(va);
  const m = malha(cil(raio, raio, d.length(), 7), mat);
  m.position.copy(va).add(vb).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}
// Aleatório com semente: todo mundo vê as árvores nos mesmos lugares.
function rng(semente) {
  return () => {
    semente = (semente + 0x6D2B79F5) | 0;
    let t = Math.imul(semente ^ (semente >>> 15), 1 | semente);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ───────────────────────── Mesa e assentos ─────────────────────────

export const CORES_ASSENTO = ['#e5533d', '#f2a03d', '#2a9d8f', '#7b6cf0'];
export const RAIO_ASSENTO = 1.28;
export const ALTURA_TAMPO = 0.75;

export function criarMesa() {
  const grupo = new THREE.Group();
  const mTampo = MAD('#8a5a3b', { roughness: 0.6 });
  const mPe = MAD('#6b4630');
  const mCadeira = MAD('#74492f', { roughness: 0.7 });

  grupo.add(malha(cil(1.05, 1.05, 0.06, 48), mTampo, 0, 0.72, 0));
  grupo.add(malha(cil(0.98, 0.95, 0.035, 48), mPe, 0, 0.673, 0));
  grupo.add(malha(cil(0.09, 0.13, 0.66, 16), mPe, 0, 0.33, 0));
  grupo.add(malha(cil(0.44, 0.48, 0.05, 28), mPe, 0, 0.025, 0));

  // Tomate-timer no centro, com anel de progresso
  const tomate = new THREE.Group();
  tomate.position.y = 0.75;
  const corpo = malha(esf(0.14, 24, 16), M('#e5402e', { roughness: 0.4 }), 0, 0.118, 0);
  corpo.scale.y = 0.86;
  tomate.add(corpo);
  const mFolha = M('#3f9b4b');
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    const f = malha(cone(0.03, 0.12, 5), mFolha, Math.cos(a) * 0.05, 0.236, Math.sin(a) * 0.05, false);
    f.rotation.set(0, -a, -Math.PI / 2 + 0.25, 'YXZ');
    f.scale.z = 0.45;
    tomate.add(f);
  }
  tomate.add(malha(cil(0.012, 0.016, 0.06, 6), mFolha, 0, 0.26, 0, false));
  grupo.add(tomate);

  const trilho = new THREE.Mesh(new THREE.RingGeometry(0.215, 0.255, 64), B('#2b2622', { transparent: true, opacity: 0.16, side: THREE.DoubleSide }));
  trilho.rotation.x = -Math.PI / 2;
  trilho.position.y = 0.7515;
  const mAnel = B('#e5533d', { side: THREE.DoubleSide });
  const anel = new THREE.Mesh(new THREE.BufferGeometry(), mAnel);
  anel.rotation.x = -Math.PI / 2;
  anel.position.y = 0.753;
  anel.visible = false;
  grupo.add(trilho, anel);
  let fracAtual = -1;

  const assentos = [];
  const alvos = [];
  for (let i = 0; i < 4; i++) {
    const ang = Math.PI / 4 + i * Math.PI / 2;
    const pos = new THREE.Vector3(Math.cos(ang) * RAIO_ASSENTO, 0, Math.sin(ang) * RAIO_ASSENTO);
    const rot = Math.atan2(-pos.x, -pos.z); // +Z local aponta para a mesa
    const cad = new THREE.Group();
    cad.position.copy(pos);
    cad.rotation.y = rot;
    const mAlmofada = M(CORES_ASSENTO[i], { roughness: 0.95 });

    // Banquinho redondo com encosto baixo
    cad.add(malha(cil(0.25, 0.23, 0.06, 24), mCadeira, 0, 0.46, 0));
    cad.add(malha(cil(0.215, 0.228, 0.036, 24), mAlmofada, 0, 0.5, 0));
    for (const [x, z] of [[0.15, 0.15], [-0.15, 0.15], [0.15, -0.15], [-0.15, -0.15]]) {
      cad.add(haste([x, 0.44, z], [x * 1.3, 0, z * 1.3], 0.024, mCadeira));
    }
    cad.add(malha(cil(0.02, 0.02, 0.36, 8), mCadeira, 0.15, 0.64, -0.2));
    cad.add(malha(cil(0.02, 0.02, 0.36, 8), mCadeira, -0.15, 0.64, -0.2));
    cad.add(malha(caixa(0.42, 0.13, 0.04), mCadeira, 0, 0.78, -0.205));

    // Lugares na mesa para o computador, a planta e o snack de quem senta aqui
    const ancora = (x, z) => { const a = new THREE.Group(); a.position.set(x, ALTURA_TAMPO, z); cad.add(a); return a; };
    const ancoraPC = ancora(0, 0.43), ancoraPlanta = ancora(-0.27, 0.45), ancoraSnack = ancora(0.27, 0.39);

    // Marcador flutuante de assento livre
    const marcador = new THREE.Group();
    marcador.position.set(0, 1.3, 0);
    const mMarca = B(CORES_ASSENTO[i]);
    marcador.add(new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 10, 32), mMarca));
    marcador.add(new THREE.Mesh(caixa(0.14, 0.036, 0.03), mMarca));
    marcador.add(new THREE.Mesh(caixa(0.036, 0.14, 0.03), mMarca));
    cad.add(marcador);

    // Volume invisível para o clique
    const alvo = new THREE.Mesh(caixa(0.75, 1.5, 0.8), B('#ffffff', { transparent: true, opacity: 0, depthWrite: false }));
    alvo.position.y = 0.75;
    alvo.userData.assento = i;
    cad.add(alvo);
    alvos.push(alvo);

    grupo.add(cad);
    assentos.push({ i, grupo: cad, ancoraPC, ancoraPlanta, ancoraSnack, marcador, angulo: ang, pos, rot, livre: true, escalaMarca: 1 });
  }

  // O tampo também é clicável: quem está na estação de treino volta para a mesa clicando nela.
  const alvoMesa = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.08, 0.9, 20), B('#ffffff', { transparent: true, opacity: 0, depthWrite: false }));
  alvoMesa.position.y = 0.45;
  alvoMesa.userData.mesa = true;
  grupo.add(alvoMesa);
  sombrasDeContato(grupo, () => 0);
  const quatInv = new THREE.Quaternion();
  return {
    grupo, assentos, alvos, alvoMesa,
    tema(t) {
      const lisa = t.madeira === false;      // na lua a mesa é de metal
      pintarMadeira(mTampo, t.tampo, lisa);
      pintarMadeira(mPe, t.pe, lisa);
      pintarMadeira(mCadeira, t.cadeira, lisa || t.cadeiraLisa);
    },
    ocupar(i, ocupado) { assentos[i].livre = !ocupado; },
    // frac: 0..1 do período atual; fase: 'foco' | 'pausa' | outro
    progresso(frac, fase) {
      frac = Math.min(1, Math.max(0, frac));
      mAnel.color.set(fase === 'pausa' ? '#3d9a6d' : '#e5533d');
      if (Math.abs(frac - fracAtual) < 0.002) return;
      fracAtual = frac;
      anel.visible = frac > 0.001;
      if (anel.visible) {
        anel.geometry.dispose();
        anel.geometry = new THREE.RingGeometry(0.215, 0.255, 64, 1, Math.PI / 2, -frac * TAU);
      }
    },
    atualizar(t, dt, camera, opc) {
      tomate.rotation.y += dt * (opc.fase === 'foco' ? 0.5 : opc.fase === 'pausa' ? 0.15 : 0);
      tomate.scale.setScalar(1 + (opc.fase === 'fim' ? Math.abs(Math.sin(t * 5)) * 0.12 : 0));
      for (const a of assentos) {
        const mostra = opc.marcadores && a.livre;
        a.marcador.visible = mostra;
        if (mostra) {
          const alvoEsc = opc.sobre === a.i ? 1.3 : 1;
          a.escalaMarca += (alvoEsc - a.escalaMarca) * Math.min(1, dt * 12);
          a.marcador.position.y = 1.3 + Math.sin(t * 2.2 + a.i) * 0.05;
          a.marcador.scale.setScalar(a.escalaMarca);
          quatInv.copy(a.grupo.quaternion).invert();
          a.marcador.quaternion.copy(quatInv).multiply(camera.quaternion);
        }
      }
    }
  };
}

// ───────────────────────── Peças reutilizadas ─────────────────────────

function ceu(topo, horizonte, base, raio = 160) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {
      topo: { value: new THREE.Color(topo) },
      hor: { value: new THREE.Color(horizonte) },
      base: { value: new THREE.Color(base) }
    },
    vertexShader: 'varying vec3 vP;\nvoid main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 topo; uniform vec3 hor; uniform vec3 base; varying vec3 vP;\nvoid main(){\n float h = normalize(vP).y;\n vec3 c = h > 0.0 ? mix(hor, topo, pow(h, 0.55)) : mix(hor, base, pow(-h, 0.4));\n gl_FragColor = vec4(c, 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(raio, 32, 16), mat);
  m.frustumCulled = false;
  return m;
}

function sol(cor, intensidade, x, y, z) {
  const l = new THREE.DirectionalLight(cor, intensidade);
  l.position.set(x, y, z).normalize().multiplyScalar(18);
  l.castShadow = true;
  l.shadow.mapSize.set(2048, 2048);
  const c = l.shadow.camera;
  c.left = -8; c.right = 8; c.top = 8; c.bottom = -8; c.near = 1; c.far = 45;
  l.shadow.bias = -0.0004;
  l.shadow.normalBias = 0.03;
  return l;
}

function nuvem(r) {
  const g = new THREE.Group();
  const mat = M('#ffffff', { roughness: 1, flatShading: true });
  const n = 4 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const s = 1.3 + r() * 1.7;
    const m = malha(new THREE.IcosahedronGeometry(s, 1), mat, (i - n / 2) * 1.9 + r(), r() * 0.7, r() * 1.6 - 0.8, false);
    m.receiveShadow = false;
    m.scale.y = 0.6;
    g.add(m);
  }
  return g;
}

function passaro(cor) {
  const g = new THREE.Group();
  const mat = M(cor, { side: THREE.DoubleSide, flatShading: true });
  const asa = new THREE.BufferGeometry();
  asa.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.14, 0.8, 0, 0.03, 0, 0, 0.14], 3));
  asa.computeVertexNormals();
  const d = new THREE.Mesh(asa, mat), e = new THREE.Mesh(asa, mat);
  e.scale.x = -1;
  g.add(d, e);
  g.userData.asas = [d, e];
  return g;
}
function bando(g, r, n, cor, alt) {
  const lista = [];
  for (let i = 0; i < n; i++) {
    const p = passaro(cor);
    g.add(p);
    lista.push({ p, raio: 14 + r() * 12, vel: 0.12 + r() * 0.1, fase: r() * TAU, alt: alt + r() * 4, bate: 6 + r() * 3 });
  }
  return t => {
    for (const b of lista) {
      const a = b.fase + t * b.vel;
      b.p.position.set(Math.cos(a) * b.raio, b.alt + Math.sin(t * 0.6 + b.fase) * 0.8, Math.sin(a) * b.raio);
      b.p.rotation.y = -a;
      const w = Math.sin(t * b.bate + b.fase) * 0.55;
      b.p.userData.asas[0].rotation.z = w;
      b.p.userData.asas[1].rotation.z = -w;
    }
  };
}

function fogo() {
  const g = new THREE.Group();
  g.userData.semSombra = true;   // chama não escurece o chão
  g.userData.halo = { cor: '#ff8a3a', raio: 1.45, y: 0.28 };   // clarão em volta, quando escurece
  // Perfil de chama: gota larga embaixo e ponta fina, girada em volta do eixo.
  const perfil = [];
  for (let i = 0; i <= 12; i++) { const u = i / 12; perfil.push(new THREE.Vector2(Math.sin(Math.PI * Math.pow(u, 0.62)) * (1 - u * 0.2), u)); }
  const geoChama = new THREE.LatheGeometry(perfil, 12);
  // [cor, raio, altura, x, z, opacidade]: três camadas no centro (de fora para dentro) e três línguas em volta.
  const defs = [
    ['#ff4d17', 0.215, 0.62, 0, 0, 0.55], ['#ff8a1f', 0.15, 0.5, 0, 0, 0.8], ['#ffd257', 0.085, 0.34, 0, 0, 1],
    ['#ff6a1a', 0.1, 0.4, 0.13, 0.04, 0.7], ['#ff7a1f', 0.09, 0.34, -0.12, -0.05, 0.7], ['#ff9a2e', 0.08, 0.3, 0.02, 0.13, 0.75]
  ];
  const chamas = defs.map(([cor, raio, alt, x, z, op], i) => {
    const c = new THREE.Mesh(geoChama, B(cor, { transparent: op < 1, opacity: op, depthWrite: op >= 1 }));
    c.position.set(x, 0.02, z);
    c.renderOrder = 2 + (i < 3 ? i : 0);
    c.userData = { raio, alt, fase: i * 1.7 };
    g.add(c);
    return c;
  });
  // Brasa no pé do fogo e faíscas que sobem e somem.
  const brasa = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8), B('#ff9a3a', { transparent: true, opacity: 0.55, depthWrite: false }));
  brasa.scale.y = 0.3;
  brasa.position.y = 0.04;
  g.add(brasa);
  const geoFaisca = new THREE.SphereGeometry(0.012, 5, 4), matFaisca = B('#ffd98a');
  const faiscas = [];
  for (let i = 0; i < 9; i++) {
    const f = new THREE.Mesh(geoFaisca, matFaisca);
    f.userData = { fase: i / 9, vel: 0.32 + (i % 4) * 0.07, raio: 0.05 + (i % 3) * 0.045, giro: i * 2.4 };
    g.add(f);
    faiscas.push(f);
  }
  return {
    grupo: g,
    animar(t) {
      for (const c of chamas) {
        const { raio, alt, fase } = c.userData;
        const s = 1 + Math.sin(t * 9.5 + fase) * 0.13 + Math.sin(t * 17.3 + fase * 2.1) * 0.08;
        c.scale.set(raio * (1 + Math.sin(t * 7 + fase) * 0.09), alt * s, raio * (1 + Math.cos(t * 8 + fase) * 0.09));
        c.rotation.set(Math.sin(t * 3.1 + fase) * 0.1, t * (0.8 + fase * 0.2), Math.cos(t * 2.7 + fase) * 0.1);
      }
      brasa.material.opacity = 0.45 + Math.sin(t * 6) * 0.12;
      for (const f of faiscas) {
        const { fase, vel, raio, giro } = f.userData, u = (t * vel + fase) % 1;
        f.position.set(Math.cos(giro + u * 3) * raio * (1 + u), 0.25 + u * 0.85, Math.sin(giro + u * 3) * raio * (1 + u));
        f.scale.setScalar(u < 0.1 ? u * 10 : 1.15 - u);
      }
    },
    tremor: t => 1 + Math.sin(t * 11) * 0.12 + Math.sin(t * 23.7) * 0.08
  };
}

function planta(r, altura = 1) {
  const g = new THREE.Group();
  g.add(malha(cil(0.22, 0.16, 0.32, 14), M('#c8693f'), 0, 0.16, 0));
  g.add(malha(cil(0.2, 0.2, 0.02, 14), M('#4a3526'), 0, 0.315, 0, false));
  const verdes = ['#3f8f55', '#4fa565', '#2f7a4a'];
  const folha = esf(0.2, 10, 8);
  for (let i = 0; i < 9; i++) {
    const pivo = new THREE.Group();
    pivo.position.y = 0.3;
    pivo.rotation.set(0, (i / 9) * TAU + r() * 0.5, 0.25 + r() * 0.75, 'YXZ');
    const comp = (0.7 + r() * 0.7) * altura;
    const f = malha(folha, M(verdes[i % 3], { roughness: 0.7 }), 0, comp * 0.42, 0);
    f.scale.set(0.5, comp * 2.1, 0.16);
    pivo.add(f);
    g.add(pivo);
  }
  return g;
}

// ───────────────────────── Objetos interativos ─────────────────────────

function marcador() {
  const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), B('#fff3c4', { transparent: true, opacity: 0.92, fog: false }));
  m.scale.y = 1.35;
  m.userData.passa = true;
  return m;
}

// Guarda os objetos em que dá para clicar: onde o personagem fica, o que ele faz e a área de clique.
// def: { id, nome, pos:[x,z], olhar:[x,z] | rot, base, gesto, hip, elev, emote, prop,
//        caixa:[w,h,d, x,y,z], marca:[x,y,z], pai }
function registro(g) {
  const objetos = {}, alvos = [], marcas = [];
  return {
    objetos, alvos, marcas,
    add(def) {
      const [w, h, d, x, y, z] = def.caixa;
      const pai = def.pai || g;
      const alvo = new THREE.Mesh(caixa(w, h, d), B('#ffffff', { transparent: true, opacity: 0, depthWrite: false }));
      alvo.position.set(x, y, z);
      alvo.userData.objeto = def.id;
      pai.add(alvo);
      alvos.push(alvo);
      const m = marcador();
      const mp = def.marca || [x, y + h / 2 + 0.25, z];
      m.position.set(mp[0], mp[1], mp[2]);
      m.userData.y0 = mp[1];
      pai.add(m);
      marcas.push({ m, id: def.id });
      objetos[def.id] = def;
    },
    // Marcadores só aparecem quando dá para interagir e o objeto não está em uso.
    animar(t, mostrar, ativos) {
      marcas.forEach(({ m, id }, i) => {
        m.visible = mostrar && !ativos.has(id);
        m.position.y = m.userData.y0 + Math.sin(t * 2.4 + i * 1.3) * 0.05;
        m.rotation.y = t * 1.6 + i;
      });
    }
  };
}

// Quadro de pomodoros: um tomate para cada pomodoro da sessão, preenchido quando termina.
function placar(estilo) {
  const c = document.createElement('canvas');
  c.width = 384; c.height = 256;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const g = new THREE.Group();
  g.add(malha(caixa(1.32, 0.92, 0.05), MC(estilo.moldura), 0, 0, 0));
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.8), estilo.luz ? B('#ffffff', { map: tex }) : M('#ffffff', { map: tex, roughness: 0.9 }));
  tela.position.z = 0.027;
  g.add(tela);
  let chave = '';
  function definir(feitos, total) {
    const k = feitos + '/' + total;
    if (k === chave) return;
    chave = k;
    const x = c.getContext('2d');
    x.fillStyle = estilo.fundo;
    x.fillRect(0, 0, 384, 256);
    x.fillStyle = estilo.tinta;
    x.textAlign = 'center';
    x.font = '900 34px Nunito, system-ui, sans-serif';
    x.fillText('POMODOROS', 192, 48);
    x.font = '800 22px Nunito, system-ui, sans-serif';
    x.fillText(feitos + ' de ' + total, 192, 238);
    const cols = total <= 6 ? total : Math.ceil(total / 2), linhas = total <= 6 ? 1 : 2;
    const passo = Math.min(58, 336 / cols), r = passo * 0.36;
    x.lineWidth = 4;
    x.lineCap = 'round';
    x.lineJoin = 'round';
    for (let i = 0; i < total; i++) {
      const cx = 192 + ((i % cols) - (cols - 1) / 2) * passo, cy = (linhas === 1 ? 138 : 106) + Math.floor(i / cols) * 64;
      x.strokeStyle = estilo.tinta;
      x.beginPath(); x.arc(cx, cy, r, 0, TAU);
      if (i < feitos) { x.fillStyle = estilo.feito; x.fill(); }
      x.stroke();
      x.beginPath(); x.moveTo(cx, cy - r); x.lineTo(cx + r * 0.3, cy - r - r * 0.45); x.stroke();
      if (i < feitos) {
        x.strokeStyle = '#ffffff';
        x.beginPath(); x.moveTo(cx - r * 0.45, cy); x.lineTo(cx - r * 0.1, cy + r * 0.4); x.lineTo(cx + r * 0.5, cy - r * 0.35); x.stroke();
      }
    }
    tex.needsUpdate = true;
  }
  definir(0, 4);
  return { grupo: g, definir };
}

// O quadro com o suporte de cada cenário. A frente fica virada para +Z.
function quadroDePe(estilo, tipo) {
  const p = placar(estilo);
  const g = new THREE.Group();
  p.grupo.position.y = 1.28;
  g.add(p.grupo);
  const m = MC(estilo.suporte || estilo.moldura, { flatShading: tipo === 'troncos' });
  if (tipo === 'cavalete') {
    p.grupo.rotation.x = -0.1;
    g.add(haste([-0.52, 0, 0.16], [-0.42, 1.85, -0.06], 0.028, m), haste([0.52, 0, 0.16], [0.42, 1.85, -0.06], 0.028, m), haste([0, 0, -0.6], [0, 1.8, -0.07], 0.028, m));
    g.add(malha(caixa(1.2, 0.04, 0.1), m, 0, 0.8, 0.07));
  } else if (tipo === 'holo') {
    g.add(malha(cil(0.03, 0.03, 0.85, 8), m, 0, 0.42, -0.02), malha(cil(0.3, 0.34, 0.06, 20), m, 0, 0.03, -0.02));
    g.add(gira(malha(new THREE.TorusGeometry(0.3, 0.015, 6, 28), B('#7ef0ff'), 0, 0.07, -0.02, false), Math.PI / 2));
  } else {
    for (const x of [-0.58, 0.58]) g.add(malha(cil(0.05, 0.06, 1.9, 7), m, x, 0.95, -0.05));
    if (tipo === 'torii') g.add(malha(caixa(1.62, 0.08, 0.14), M('#26211f'), 0, 1.94, -0.05), malha(caixa(1.36, 0.06, 0.1), m, 0, 1.8, -0.05));
    if (tipo === 'troncos') for (const l of [1, -1]) g.add(gira(malha(caixa(0.86, 0.05, 0.36), MAD('#7a5533', { flatShading: true }), l * 0.37, 1.98, -0.02), 0, 0, -l * 0.3));
  }
  return { grupo: g, definir: p.definir };
}

// Quadro branco da sala (flipchart de pé). É o mesmo em todos os cenários: o desenho vem do app,
// que usa `tela` como textura (lousa.js). A origem fica no chão e a frente olha para +Z.
function lousaDePe(cor) {
  const g = new THREE.Group(), w = 1.5, h = 1.0, yc = 1.42;
  const m = M(cor, { metalness: 0.35, roughness: 0.5 });
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M('#ffffff', { roughness: 0.9, emissive: '#ffffff', emissiveIntensity: 0.3 }));
  tela.position.set(0, yc, 0.024);
  tela.userData.lousa = true;
  g.add(tela, malha(caixa(w + 0.08, h + 0.08, 0.04), m, 0, yc, 0));
  g.add(malha(caixa(w * 0.6, 0.025, 0.09), m, 0, yc - h / 2 - 0.05, 0.06));
  ['#22252b', '#e5533d', '#2f6fd6'].forEach((c, i) => g.add(gira(malha(cil(0.013, 0.013, 0.14, 6), M(c), -0.2 + i * 0.2, yc - h / 2 - 0.025, 0.07, false), 0, 0, Math.PI / 2)));
  for (const s of [-1, 1]) g.add(malha(cil(0.022, 0.022, yc + h / 2, 8), m, s * 0.6, (yc + h / 2) / 2, -0.04), malha(caixa(0.06, 0.04, 0.62), m, s * 0.6, 0.02, -0.04));
  return { grupo: g, tela };
}

// ── Geladeiras e guarda-roupas: um par para cada cenário. Frente virada para +Z.
// Todos devolvem { grupo, animar(aberto, dt, t) }.

function geladeiraRetro() {
  const g = new THREE.Group();
  const cor = M('#bfe3d0', { roughness: 0.35 }), cromo = M('#d9dde3', { roughness: 0.25, metalness: 0.7 });
  g.add(malha(caixa(0.9, 1.76, 0.7), cor, 0, 0.96, 0));
  for (const x of [-0.36, 0.36]) for (const z of [-0.28, 0.28]) g.add(malha(cil(0.035, 0.03, 0.08, 8), M('#2b2622'), x, 0.04, z));
  // Interior: só aparece com a porta aberta
  g.add(malha(caixa(0.78, 1.0, 0.02), B('#fff0c2'), 0, 0.65, 0.352, false));
  for (const y of [0.42, 0.7, 0.98]) g.add(malha(caixa(0.76, 0.02, 0.06), M('#e9edf3'), 0, y, 0.372, false));
  [['#e5533d', -0.25, 0.49], ['#f4d35e', -0.05, 0.49], ['#58b368', 0.2, 0.49], ['#4a90d9', -0.2, 0.77], ['#ff8fab', 0.1, 0.77], ['#f2a03d', 0.26, 0.77], ['#ffffff', -0.1, 1.05], ['#9be22d', 0.18, 1.05]]
    .forEach(([c, x, y]) => g.add(malha(cil(0.034, 0.034, 0.11, 10), M(c), x, y, 0.378, false)));
  g.add(malha(caixa(0.86, 0.58, 0.07), cor, 0, 1.52, 0.385));
  g.add(malha(caixa(0.03, 0.3, 0.03), cromo, 0.33, 1.5, 0.435));
  [['#e5533d', -0.2, 1.62], ['#f4d35e', -0.05, 1.5], ['#4a90d9', -0.26, 1.42]].forEach(([c, x, y]) => g.add(malha(caixa(0.07, 0.07, 0.012), M(c), x, y, 0.424, false)));
  g.add(malha(caixa(0.14, 0.17, 0.006), M('#fffdf6'), 0.02, 1.62, 0.424, false));
  const porta = new THREE.Group();
  porta.position.set(-0.43, 0.65, 0.35);
  porta.add(malha(caixa(0.86, 1.1, 0.07), cor, 0.43, 0, 0.035), malha(caixa(0.03, 0.42, 0.03), cromo, 0.76, 0.2, 0.085));
  g.add(porta);
  let ab = 0;
  return { grupo: g, animar(aberto, dt) { ab = mover(ab, aberto ? 1 : 0, dt); porta.rotation.y = -ab * 1.9; } };
}

function guardaRoupaMadeira() {
  const g = new THREE.Group();
  const mad = MAD('#8a5a3b', { roughness: 0.6 }), escura = MAD('#6b4630');
  g.add(malha(caixa(1.4, 1.9, 0.56), mad, 0, 1.09, 0), malha(caixa(1.5, 0.09, 0.64), escura, 0, 2.08, 0), malha(caixa(1.46, 0.14, 0.6), escura, 0, 0.07, 0));
  g.add(malha(caixa(1.28, 1.66, 0.02), M('#3a2a22'), 0, 1.1, 0.285, false));
  g.add(gira(malha(cil(0.015, 0.015, 1.26, 6), M('#d9dde3', { metalness: 0.6, roughness: 0.3 }), 0, 1.78, 0.31, false), 0, 0, Math.PI / 2));
  [['#e5533d', -0.44], ['#4a90d9', -0.22], ['#f4d35e', 0.01], ['#58b368', 0.23], ['#b565d9', 0.45]]
    .forEach(([c, x]) => g.add(malha(caixa(0.17, 0.62, 0.05), M(c, { roughness: 1 }), x, 1.44, 0.31, false)));
  const portas = [1, -1].map(l => {
    const pv = new THREE.Group();
    pv.position.set(l * 0.68, 1.1, 0.34);
    pv.add(malha(caixa(0.66, 1.7, 0.045), mad, -l * 0.33, 0, 0.022), malha(esf(0.03, 10, 8), M('#e8c35a', { metalness: 0.6, roughness: 0.3 }), -l * 0.6, -0.05, 0.06));
    if (l === 1) pv.add(malha(caixa(0.42, 1.25, 0.01), M('#dff1f7', { roughness: 0.08, metalness: 0.6 }), -0.33, 0.1, 0.05, false));
    g.add(pv);
    return pv;
  });
  let ab = 0;
  return { grupo: g, animar(aberto, dt) { ab = mover(ab, aberto ? 1 : 0, dt); portas[0].rotation.y = ab * 1.7; portas[1].rotation.y = -ab * 1.7; } };
}

function quiosquePraia() {
  const g = new THREE.Group();
  const branco = M('#fff6e6'), azul = M('#2ab3c2'), mad = MAD('#c99a5b');
  g.add(malha(caixa(1.3, 0.8, 0.62), branco, 0, 0.5, 0), malha(caixa(1.32, 0.16, 0.64), azul, 0, 0.42, 0), malha(caixa(1.4, 0.06, 0.72), mad, 0, 0.93, 0));
  for (const x of [-0.5, 0.5]) g.add(gira(malha(cil(0.14, 0.14, 0.08, 14), M('#3a3f4b'), x, 0.14, 0.34), Math.PI / 2));
  // Caixa de gelo embutida, com tampa
  g.add(malha(caixa(0.56, 0.02, 0.46), B('#dff6ff'), 0.3, 0.965, 0, false));
  [['#e5533d', 0.14, -0.1], ['#f4d35e', 0.3, 0.08], ['#58b368', 0.44, -0.08], ['#4a90d9', 0.22, 0.12], ['#ff8fab', 0.42, 0.12]]
    .forEach(([c, x, z]) => g.add(malha(cil(0.035, 0.035, 0.1, 8), M(c), x, 0.985, z, false)));
  const tampa = new THREE.Group();
  tampa.position.set(0.3, 0.97, -0.25);
  tampa.add(malha(caixa(0.6, 0.07, 0.5), azul, 0, 0.035, 0.25));
  g.add(tampa);
  // Toldo listrado
  for (const x of [-0.62, 0.62]) g.add(malha(cil(0.025, 0.025, 2.1, 8), branco, x, 1.05, -0.28));
  for (let i = 0; i < 7; i++) g.add(gira(malha(caixa(0.2, 0.03, 1.0), M(i % 2 ? '#fff6e6' : '#e5533d', { roughness: 1 }), -0.6 + i * 0.2, 2.08, 0.1), 0.22));
  // Coco com canudo e placa de picolé
  g.add(malha(esf(0.09, 10, 8), M('#6b4a2f'), -0.4, 1.05, 0.05), malha(cil(0.008, 0.008, 0.16, 5), M('#e5533d'), -0.38, 1.16, 0.05));
  g.add(malha(caixa(0.1, 0.22, 0.04), M('#ff8fab'), -0.1, 1.7, -0.28), malha(caixa(0.02, 0.1, 0.02), mad, -0.1, 1.55, -0.28));
  let ab = 0;
  return { grupo: g, animar(aberto, dt) { ab = mover(ab, aberto ? 1 : 0, dt); tampa.rotation.x = -ab * 1.25; } };
}

function cabinePraia() {
  const g = new THREE.Group();
  const cores = ['#4ab3c9', '#fff6e6'];
  const tabua = (cor, x, z, ry, h = 1.8) => gira(malha(caixa(0.14, h, 0.04), M(cor, { roughness: 0.9 }), x, h / 2 + 0.05, z), 0, ry, 0);
  for (let i = 0; i < 8; i++) {
    const u = -0.49 + i * 0.14;
    g.add(tabua(cores[i % 2], u, -0.5, 0), tabua(cores[i % 2], -0.56, u, Math.PI / 2), tabua(cores[i % 2], 0.56, u, Math.PI / 2));
    if (i < 2 || i > 5) g.add(tabua(cores[i % 2], u, 0.5, 0));
  }
  g.add(malha(caixa(1.2, 0.05, 1.1), MAD('#c99a5b'), 0, 0.025, 0));
  g.add(malha(caixa(1.0, 1.7, 0.02), M('#3a2a22'), 0, 0.9, -0.46, false));
  [['#f2a03d', -0.25], ['#ff8fab', 0.02], ['#58b368', 0.28]].forEach(([c, x]) => g.add(malha(caixa(0.2, 0.7, 0.05), M(c, { roughness: 1 }), x, 1.2, -0.42, false)));
  for (const l of [1, -1]) g.add(gira(malha(caixa(0.8, 0.05, 1.24), M('#e5533d', { roughness: 0.9 }), l * 0.32, 2.06, 0), 0, 0, -l * 0.5));
  g.add(malha(caixa(1.1, 0.14, 0.04), M('#fff6e6'), 0, 1.92, 0.5));
  const porta = new THREE.Group();
  porta.position.set(-0.28, 0, 0.5);
  for (let i = 0; i < 4; i++) porta.add(tabua(cores[i % 2], 0.07 + i * 0.14, 0, 0, 1.75));
  porta.add(malha(esf(0.03, 8, 6), M('#e8c35a', { metalness: 0.6, roughness: 0.3 }), 0.5, 0.95, 0.04));
  g.add(porta);
  let ab = 0;
  return { grupo: g, animar(aberto, dt) { ab = mover(ab, aberto ? 1 : 0, dt); porta.rotation.y = -ab * 1.8; } };
}

function caixaTermica() {
  const g = new THREE.Group();
  const mad = MAD('#9b7a52', { flatShading: true }), azul = M('#3d7fd9', { roughness: 0.4 });
  g.add(malha(caixa(1.0, 0.36, 0.62), mad, 0, 0.18, 0));
  for (const y of [0.1, 0.26]) g.add(malha(caixa(1.02, 0.02, 0.64), MAD('#6b4a2f'), 0, y, 0));
  g.add(malha(caixa(0.84, 0.42, 0.5), azul, 0, 0.57, 0), malha(caixa(0.76, 0.02, 0.42), B('#e9f7ff'), 0, 0.785, 0, false));
  [['#e5533d', -0.22, -0.08], ['#f4d35e', -0.02, 0.08], ['#9be22d', 0.2, -0.06], ['#ffffff', 0.26, 0.1]]
    .forEach(([c, x, z]) => g.add(malha(cil(0.04, 0.04, 0.1, 8), M(c), x, 0.8, z, false)));
  const tampa = new THREE.Group();
  tampa.position.set(0, 0.79, -0.27);
  tampa.add(malha(caixa(0.88, 0.08, 0.54), M('#f5f1e8', { roughness: 0.4 }), 0, 0.04, 0.27), malha(caixa(0.3, 0.03, 0.04), M('#2b2622'), 0, 0.09, 0.27));
  g.add(tampa);
  // Lampião num poste e garrafa térmica
  const pau = MAD('#6b4a2f', { flatShading: true }), preto = M('#2b2622');
  g.add(malha(cil(0.03, 0.04, 1.9, 7), pau, -0.68, 0.95, -0.2), gira(malha(cil(0.02, 0.02, 0.4, 6), pau, -0.5, 1.82, -0.2), 0, 0, Math.PI / 2));
  g.add(malha(cil(0.07, 0.07, 0.16, 8), acesa('#c98a45', { meia: 0.08, emissiveIntensity: 1.1, claro: '#ffdf95' }), -0.34, 1.68, -0.2, false), malha(cone(0.1, 0.07, 8), preto, -0.34, 1.8, -0.2), malha(cil(0.08, 0.08, 0.02, 8), preto, -0.34, 1.59, -0.2));
  g.add(malha(cil(0.06, 0.06, 0.3, 12), M('#e5533d', { roughness: 0.35 }), 0.64, 0.15, 0.2), malha(cil(0.045, 0.06, 0.06, 12), M('#d9dde3', { metalness: 0.5, roughness: 0.3 }), 0.64, 0.33, 0.2));
  let ab = 0;
  return { grupo: g, animar(aberto, dt) { ab = mover(ab, aberto ? 1 : 0, dt); tampa.rotation.x = -ab * 1.2; } };
}

function araraAcampamento() {
  const g = new THREE.Group();
  const tronco = MAD('#6b4a2f', { flatShading: true }), mad = MAD('#8a5a3b');
  g.add(malha(caixa(0.95, 0.42, 0.5), mad, 0, 0.21, 0.05));
  for (const x of [-0.3, 0.3]) g.add(malha(caixa(0.06, 0.44, 0.52), M('#3a3f4b', { metalness: 0.4, roughness: 0.5 }), x, 0.21, 0.05));
  g.add(malha(caixa(0.86, 0.02, 0.42), M('#3a2a22'), 0, 0.425, 0.05, false));
  [['#ff8fab', -0.24], ['#f4d35e', 0], ['#4a90d9', 0.24]].forEach(([c, x]) => g.add(malha(caixa(0.2, 0.05, 0.3), M(c, { roughness: 1 }), x, 0.45, 0.05, false)));
  const tampa = new THREE.Group();
  tampa.position.set(0, 0.43, -0.2);
  tampa.add(malha(caixa(0.97, 0.1, 0.52), mad, 0, 0.05, 0.25), malha(caixa(0.12, 0.08, 0.03), M('#e8c35a', { metalness: 0.6, roughness: 0.3 }), 0, 0.03, 0.515));
  g.add(tampa);
  // Arara de galhos com roupas penduradas
  for (const x of [-0.85, 0.85]) g.add(malha(cil(0.035, 0.05, 1.7, 6), tronco, x, 0.85, -0.3));
  g.add(gira(malha(cil(0.03, 0.03, 1.9, 6), tronco, 0, 1.66, -0.3), 0, 0, Math.PI / 2));
  [['#e5533d', -0.5], ['#2a9d8f', -0.1], ['#f5f1e8', 0.3]].forEach(([c, x]) => {
    const m = M(c, { roughness: 1 });
    g.add(malha(caixa(0.3, 0.4, 0.05), m, x, 1.38, -0.3), malha(caixa(0.46, 0.14, 0.05), m, x, 1.5, -0.3), malha(cil(0.006, 0.006, 0.1, 4), M('#2b2622'), x, 1.62, -0.3, false));
  });
  g.add(gira(malha(cil(0.2, 0.2, 0.02, 20), M('#e8cf8a', { roughness: 1 }), 0.68, 1.36, -0.26), Math.PI / 2 - 0.12), gira(malha(cil(0.09, 0.11, 0.1, 16), M('#e8cf8a', { roughness: 1 }), 0.68, 1.37, -0.2), Math.PI / 2 - 0.12));
  let ab = 0;
  return { grupo: g, animar(aberto, dt) { ab = mover(ab, aberto ? 1 : 0, dt); tampa.rotation.x = -ab * 1.15; } };
}

function maquinaSnacks() {
  const g = new THREE.Group();
  const casco = M('#e9edf3', { roughness: 0.35, metalness: 0.2 }), azul = M('#3d6df0', { roughness: 0.4 });
  // O corpo acaba um pouco antes das faixas azuis: com as faces na mesma altura, o topo ficava piscando conforme a câmera.
  g.add(malha(caixa(1.05, 1.84, 0.7), casco, 0, 0.98, 0), malha(caixa(1.07, 0.12, 0.72), azul, 0, 1.87, 0), malha(caixa(1.07, 0.1, 0.72), azul, 0, 0.08, 0));
  const vitrine = B('#8fe9ff');
  g.add(malha(caixa(0.64, 1.15, 0.02), vitrine, -0.14, 1.15, 0.355, false));
  const cores = ['#e5533d', '#f4d35e', '#58b368', '#ff8fab', '#f2a03d', '#ffffff'];
  for (let l = 0; l < 4; l++) {
    g.add(malha(caixa(0.62, 0.015, 0.05), M('#8d95a3'), -0.14, 0.68 + l * 0.27, 0.375, false));
    for (let c = 0; c < 4; c++) g.add(malha(caixa(0.09, 0.15, 0.04), M(cores[(l * 3 + c) % 6]), -0.37 + c * 0.153, 0.77 + l * 0.27, 0.375, false));
  }
  g.add(malha(caixa(0.2, 0.34, 0.02), M('#22252e'), 0.36, 1.35, 0.355, false));
  const luz = B('#7ef0c0');
  g.add(malha(caixa(0.14, 0.08, 0.025), luz, 0.36, 1.44, 0.36, false));
  for (let i = 0; i < 6; i++) g.add(malha(caixa(0.035, 0.035, 0.03), M('#d9dde3'), 0.325 + (i % 2) * 0.07, 1.33 - Math.floor(i / 2) * 0.055, 0.36, false));
  g.add(malha(caixa(0.62, 0.22, 0.02), M('#22252e'), -0.14, 0.32, 0.352, false));
  const aba = new THREE.Group();
  aba.position.set(-0.14, 0.43, 0.365);
  aba.add(malha(caixa(0.6, 0.2, 0.02), M('#5b6472'), 0, -0.1, 0));
  g.add(aba);
  g.add(malha(cil(0.012, 0.012, 0.3, 6), M('#8d95a3'), 0.4, 2.08, -0.2), malha(esf(0.035, 8, 6), luz, 0.4, 2.25, -0.2, false));
  let ab = 0;
  return {
    grupo: g,
    animar(aberto, dt, t) {
      ab = mover(ab, aberto ? 1 : 0, dt);
      aba.rotation.x = -ab * 0.9;
      vitrine.color.setHSL(0.52, 0.9, 0.72 + ab * 0.1 + Math.sin(t * 3) * 0.02);
      luz.color.setHSL(aberto ? 0.12 : 0.43, 0.8, 0.55 + Math.sin(t * 6) * 0.15);
    }
  };
}

function capsulaTrajes() {
  const g = new THREE.Group();
  const casco = M('#f1f3f6', { roughness: 0.35, metalness: 0.2 }), laranja = M('#ff7a3d', { roughness: 0.4 });
  g.add(malha(cil(0.62, 0.62, 1.6, 20), casco, 0, 0.9, 0), malha(new THREE.SphereGeometry(0.62, 20, 10, 0, TAU, 0, Math.PI / 2), casco, 0, 1.7, 0));
  g.add(malha(cil(0.7, 0.74, 0.12, 20), laranja, 0, 0.06, 0), malha(cil(0.635, 0.635, 0.1, 20), laranja, 0, 1.62, 0));
  g.add(malha(caixa(0.84, 1.44, 0.3), M('#c5cbd6'), 0, 0.86, 0.5));
  g.add(malha(caixa(0.7, 1.3, 0.02), B('#17324d'), 0, 0.86, 0.655, false));
  // Traje pendurado lá dentro
  const traje = M('#ffffff', { roughness: 0.5 });
  const capacete = malha(esf(0.17, 14, 10), traje, 0, 1.18, 0.665, false);
  capacete.scale.z = 0.12;
  g.add(malha(caixa(0.36, 0.5, 0.012), traje, 0, 0.74, 0.668, false), capacete, malha(caixa(0.2, 0.11, 0.006), B('#2b3a55'), 0, 1.19, 0.69, false),
    malha(caixa(0.12, 0.4, 0.012), traje, -0.25, 0.76, 0.668, false), malha(caixa(0.12, 0.4, 0.012), traje, 0.25, 0.76, 0.668, false));
  const porta = new THREE.Group();
  porta.position.set(0, 0.86, 0.72);
  porta.add(malha(caixa(0.72, 1.32, 0.04), casco), malha(caixa(0.3, 0.3, 0.045), B('#8fe9ff'), 0, 0.3, 0, false));
  g.add(porta);
  const anel = B('#7ef0ff');
  g.add(gira(malha(new THREE.TorusGeometry(0.74, 0.025, 6, 32), anel, 0, 0.13, 0, false), Math.PI / 2));
  let ab = 0;
  return {
    grupo: g,
    animar(aberto, dt, t) {
      ab = mover(ab, aberto ? 1 : 0, dt);
      porta.position.y = 0.86 + ab * 1.22;
      anel.color.setHSL(0.52, 0.9, 0.6 + Math.sin(t * 4) * 0.12);
    }
  };
}

function telescopio(corTubo, alvo) {
  const g = new THREE.Group();
  const perna = M('#3a3f4b', { roughness: 0.5 });
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + 0.5;
    g.add(haste([Math.cos(a) * 0.38, 0, Math.sin(a) * 0.38], [0, 0.95, 0], 0.02, perna));
  }
  const tubo = new THREE.Group();
  tubo.position.y = 1.0;
  tubo.add(gira(malha(cil(0.075, 0.06, 0.75, 14), M(corTubo, { roughness: 0.4 }), 0, 0, 0.12), Math.PI / 2), gira(malha(cil(0.085, 0.085, 0.07, 14), perna, 0, 0, 0.5), Math.PI / 2),
    gira(malha(cil(0.03, 0.035, 0.12, 10), perna, 0, 0, -0.3), Math.PI / 2));
  tubo.lookAt(alvo[0], alvo[1], alvo[2]);
  g.add(tubo);
  return g;
}

// ───────────────────────── Casa relaxante ─────────────────────────

function texturaTabuas() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const x = c.getContext('2d');
  const r = rng(5);
  const tons = ['#b98858', '#b17f50', '#c0915f', '#ab7a4c'];
  for (let i = 0; i < 8; i++) {
    let px = -r() * 200;
    while (px < 512) {
      const w = 140 + r() * 160;
      x.fillStyle = tons[Math.floor(r() * tons.length)];
      x.fillRect(px, i * 64, w, 64);
      x.fillStyle = 'rgba(60,35,15,.35)';
      x.fillRect(px + w - 2, i * 64, 2, 64);
      px += w;
    }
    x.fillStyle = 'rgba(60,35,15,.4)';
    x.fillRect(0, i * 64, 512, 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 3);
  t.anisotropy = 4;
  return t;
}

function texturaJanela() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 176;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 176);
  g.addColorStop(0, '#27356b');
  g.addColorStop(0.55, '#b9708a');
  g.addColorStop(0.8, '#f3a877');
  g.addColorStop(1, '#ffd9a6');
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 176);
  const r = rng(9);
  x.fillStyle = 'rgba(255,255,255,.85)';
  for (let i = 0; i < 26; i++) x.fillRect(r() * 256, r() * 80, 1.6, 1.6);
  x.fillStyle = '#fff3d6';
  x.beginPath(); x.arc(196, 42, 15, 0, TAU); x.fill();
  x.fillStyle = '#3b3558';
  x.beginPath(); x.moveTo(0, 176); x.lineTo(0, 132); x.quadraticCurveTo(60, 96, 120, 136); x.quadraticCurveTo(190, 104, 256, 140); x.lineTo(256, 176); x.fill();
  x.fillStyle = '#2a2745';
  x.beginPath(); x.moveTo(0, 176); x.lineTo(0, 156); x.quadraticCurveTo(90, 132, 170, 160); x.quadraticCurveTo(220, 146, 256, 158); x.lineTo(256, 176); x.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function quadro(w, h, fundo, formas) {
  const g = new THREE.Group();
  g.add(malha(caixa(w + 0.1, h + 0.1, 0.04), M('#f7efe2'), 0, 0, 0, false));
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M(fundo));
  tela.position.z = 0.021;
  g.add(tela);
  formas.forEach(([cor, x, y, r], i) => {
    const f = new THREE.Mesh(new THREE.CircleGeometry(r, 24), M(cor));
    f.position.set(x, y, 0.023 + i * 0.001);
    g.add(f);
  });
  return g;
}

// ───────────────────────── Cantinho de descanso ─────────────────────────
// Sofá de dois lugares, poltrona e pufe em volta de um tapete: é onde o pessoal senta no
// intervalo e usa os itens de diversão. Cada cenário tem o seu estilo.
// Origem no meio do sofá, no chão; +Z é para onde as pessoas ficam viradas.

const ESTILOS_CANTINHO = {
  casa: { forma: 'tecido', sofa: '#4f8f86', almofadas: ['#e9b44c', '#f3e6d0', '#d9765c'], poltrona: '#d9903d', pufe: '#c8553d', base: '#4a3526', tapete: '#e8d9bf', tapete2: '#c97b5a' },
  praia: { forma: 'vime', sofa: '#d9b57c', almofadas: ['#2a9d8f', '#fbf7ef', '#ff8fab'], poltrona: '#d9b57c', pufe: '#ff7b54', base: '#b98f58', tapete: '#5fc3d6', tapete2: '#fbf7ef' },
  montanha: { forma: 'tronco', sofa: '#7a5533', almofadas: ['#c8372d', '#3a5a40', '#e9c46a'], poltrona: '#3f6b4f', pufe: '#8a5a3b', base: '#5c3f27', tapete: '#8a3b3b', tapete2: '#e9c46a' },
  lua: { forma: 'modulo', sofa: '#eef1f5', almofadas: ['#4a90d9', '#5ff0e6', '#7b6cf0'], poltrona: '#dfe3ea', pufe: '#aab2bd', base: '#8d95a3', tapete: '#3a4a6b', tapete2: '#5ff0e6' },
  japao: { forma: 'tecido', sofa: '#e8dcc3', almofadas: ['#c8372d', '#2f3e5c', '#f2b5c4'], poltrona: '#2f3e5c', pufe: '#c8372d', base: '#3a2a22', tapete: '#c9b98a', tapete2: '#3a5a40' }
};

function cantinho(e, espelho) {
  const g = new THREE.Group(), s = espelho ? -1 : 1;
  const mS = MC(e.sofa, { roughness: 0.95 }), mP = M(e.poltrona, { roughness: 0.95 }), mB = MC(e.base, { roughness: 0.8 });
  const mA = e.almofadas.map(c => M(c, { roughness: 1 }));
  const almofada = (m, x, y, z, w, rz) => gira(malha(caixa(w, w, 0.13), m, x, y, z), -0.22, 0, rz);
  const vime = e.forma === 'vime';

  // Tapete
  const mT = M(e.tapete, { roughness: 1 }), mT2 = M(e.tapete2, { roughness: 1 });
  [[1.2, mT, 0.006], [0.95, mT2, 0.009], [0.7, mT, 0.012]].forEach(([r, m, y]) => {
    const tp = malha(cil(r, r, 0.012, 36), m, 0.05 * s, y, 0.95, false);
    tp.scale.z = 0.7;
    g.add(tp);
  });

  // Sofá de dois lugares
  const sofa = new THREE.Group();
  if (e.forma === 'tronco') {          // banco de toras com manta xadrez
    const tora = (comp, r, x, y, z, deitada) => { const tr = malha(cil(r, r, comp, 10), mS, x, y, z); if (deitada) tr.rotation.z = Math.PI / 2; return tr; };
    sofa.add(tora(1.7, 0.15, 0, 0.17, 0.12, true), tora(1.7, 0.15, 0, 0.17, -0.14, true), tora(1.7, 0.12, 0, 0.66, -0.36, true));
    sofa.add(tora(0.7, 0.07, -0.72, 0.35, -0.36, false), tora(0.7, 0.07, 0.72, 0.35, -0.36, false));
    sofa.add(malha(caixa(1.5, 0.08, 0.56), mA[0], 0, 0.36, 0), malha(caixa(1.5, 0.3, 0.06), mA[0], 0, 0.56, -0.25));
    for (const x of [-0.45, 0, 0.45]) sofa.add(malha(caixa(0.06, 0.085, 0.57), mA[2], x, 0.36, 0));
  } else if (e.forma === 'modulo') {   // módulo inflável com faixa de luz
    const rolo = (comp, r, x, y, z, achata) => { const rl = malha(new THREE.CapsuleGeometry(r, comp, 6, 14), mS, x, y, z); rl.rotation.z = Math.PI / 2; rl.scale.x = achata; return rl; };
    sofa.add(rolo(1.2, 0.3, 0, 0.21, 0, 0.7), rolo(1.2, 0.2, 0, 0.62, -0.36, 1));
    sofa.add(malha(caixa(1.3, 0.04, 0.03), B('#5ff0e6'), 0, 0.1, 0.3, false));
    for (const x of [-0.4, 0.4]) sofa.add(malha(caixa(0.7, 0.08, 0.5), mA[0], x, 0.4, 0.02));
    for (const x of [-0.6, 0.6]) sofa.add(malha(cil(0.05, 0.07, 0.1, 10), mB, x, 0.05, 0));
  } else {                             // estofado (casa) ou vime com almofadões (praia)
    sofa.add(malha(caixa(1.6, vime ? 0.12 : 0.3, 0.56), vime ? mB : mS, 0, vime ? 0.27 : 0.2, 0));
    sofa.add(malha(caixa(1.6, 0.5, vime ? 0.08 : 0.2), vime ? mB : mS, 0, 0.6, vime ? -0.32 : -0.36));
    for (const x of [-0.9, 0.9]) sofa.add(malha(caixa(vime ? 0.08 : 0.2, vime ? 0.4 : 0.5, 0.76), vime ? mB : mS, x * (vime ? 0.92 : 1), 0.45, -0.08));
    const mAss = M(new THREE.Color(vime ? '#fbf7ef' : e.sofa).multiplyScalar(vime ? 1 : 1.15), { roughness: 0.95 });
    for (const x of [-0.4, 0.4]) sofa.add(malha(caixa(0.76, 0.12, 0.52), mAss, x, 0.38, 0.01), gira(malha(caixa(0.7, 0.34, 0.13), mAss, x, 0.62, -0.2), -0.15));
    for (const [x, z] of [[-0.72, -0.3], [0.72, -0.3], [-0.72, 0.22], [0.72, 0.22]]) sofa.add(malha(cil(0.035, 0.03, vime ? 0.22 : 0.1, 8), mB, x, vime ? 0.11 : 0.05, z));
  }
  sofa.add(almofada(mA[1], -0.68 * s, 0.6, -0.12, 0.32, 0.2 * s), almofada(mA[2], 0.02, 0.58, -0.15, 0.28, -0.12));
  g.add(sofa);

  // Poltrona, virada para o meio
  const pol = new THREE.Group();
  if (e.forma === 'tronco') {          // cadeira de acampamento
    const mTubo = M('#3a3f4b', { roughness: 0.5 });
    for (const x of [-0.3, 0.3]) pol.add(haste([x, 0, -0.3], [x, 0.5, 0.28], 0.018, mTubo), haste([x, 0, 0.28], [x, 0.95, -0.34], 0.018, mTubo), malha(caixa(0.05, 0.03, 0.5), mTubo, x * 1.07, 0.6, 0));
    pol.add(malha(caixa(0.62, 0.03, 0.5), mP, 0, 0.42, 0.02), gira(malha(caixa(0.62, 0.48, 0.03), mP, 0, 0.7, -0.27), -0.22));
  } else if (e.forma === 'modulo') {   // poltrona-casulo
    const casca = malha(new THREE.SphereGeometry(0.52, 20, 14, 0, Math.PI), M(e.poltrona, { roughness: 0.4, side: THREE.DoubleSide }), 0, 0.62, -0.02);
    casca.rotation.y = Math.PI;
    const encosto = malha(esf(1), mA[0], 0, 0.68, -0.3);
    encosto.scale.set(0.3, 0.3, 0.1);
    pol.add(casca, encosto, malha(cil(0.1, 0.2, 0.14, 14), mB, 0, 0.07, 0), malha(cil(0.36, 0.3, 0.14, 18), mA[0], 0, 0.37, 0.04));
  } else {
    pol.add(malha(caixa(0.78, vime ? 0.12 : 0.3, 0.56), vime ? mB : mP, 0, vime ? 0.27 : 0.2, 0), malha(caixa(0.78, 0.6, vime ? 0.08 : 0.2), vime ? mB : mP, 0, 0.65, vime ? -0.32 : -0.36));
    for (const x of [-0.36, 0.36]) pol.add(malha(caixa(vime ? 0.07 : 0.14, 0.42, 0.7), vime ? mB : mP, x, 0.45, -0.05));
    const mAss = vime ? mA[0] : M(new THREE.Color(e.poltrona).multiplyScalar(1.12), { roughness: 0.95 });
    pol.add(malha(caixa(0.56, 0.12, 0.52), mAss, 0, 0.38, 0.01), gira(malha(caixa(0.54, 0.36, 0.13), mAss, 0, 0.64, -0.2), -0.15));
    for (const [x, z] of [[-0.32, -0.3], [0.32, -0.3], [-0.32, 0.22], [0.32, 0.22]]) pol.add(malha(cil(0.035, 0.03, vime ? 0.22 : 0.1, 8), mB, x, vime ? 0.11 : 0.05, z));
  }

  // Pufe (ou boia, toco, bolha...)
  const pufe = new THREE.Group();
  if (vime) {                          // boia
    const boia = malha(new THREE.TorusGeometry(0.2, 0.13, 10, 22), M(e.pufe, { roughness: 0.4 }), 0, 0.22, 0);
    boia.rotation.x = Math.PI / 2;
    pufe.add(boia, malha(cil(0.2, 0.2, 0.2, 16), M('#fbf7ef', { roughness: 0.5 }), 0, 0.2, 0));
  } else if (e.forma === 'tronco') {   // toco com almofada
    pufe.add(malha(cil(0.27, 0.31, 0.32, 12), MAD('#6a4a30'), 0, 0.16, 0), malha(cil(0.25, 0.25, 0.02, 12), M('#c9a56b'), 0, 0.325, 0), malha(cil(0.24, 0.26, 0.05, 14), mA[1], 0, 0.355, 0));
  } else if (e.forma === 'modulo') {
    const bolha = malha(esf(0.3, 18, 12), M(e.pufe, { roughness: 0.35, metalness: 0.4 }), 0, 0.19, 0);
    bolha.scale.y = 0.64;
    pufe.add(bolha, gira(malha(new THREE.TorusGeometry(0.3, 0.012, 6, 28), B('#5ff0e6'), 0, 0.19, 0, false), Math.PI / 2));
  } else {
    pufe.add(malha(cil(0.28, 0.31, 0.34, 20), M(e.pufe, { roughness: 1 }), 0, 0.17, 0), malha(cil(0.26, 0.28, 0.03, 20), M(new THREE.Color(e.pufe).multiplyScalar(1.18), { roughness: 1 }), 0, 0.352, 0));
  }

  const hip = e.forma === 'tronco' ? 0.47 : 0.5;
  const ra = -0.5 * s, rp = 0.75 * s, xP = 1.5 * s, zP = 0.3, xF = -1.35 * s, zF = 0.85;
  pol.position.set(xP, 0, zP);
  pol.rotation.y = ra;
  pufe.position.set(xF, 0, zF);
  g.add(pol, pufe);
  return {
    grupo: g,
    // Onde fica o quadril de quem senta: dois no sofá, um na poltrona e um no pufe.
    lugares: [
      { x: -0.4, z: 0.14, rot: 0, hip }, { x: 0.4, z: 0.14, rot: 0, hip },
      { x: xP + Math.sin(ra) * 0.14, z: zP + Math.cos(ra) * 0.14, rot: ra, hip: 0.5 },
      { x: xF + Math.sin(rp) * 0.14, z: zF + Math.cos(rp) * 0.14, rot: rp, hip: 0.43 }
    ],
    pe: { x: 0.05 * s, z: 1.55 },      // em pé, no tapete: bola e halteres
    caixa: [3.8, 1.0, 1.75, 0.05 * s, 0.5, 0.3], marca: [0, 1.35, -0.1]
  };
}

// Põe o cantinho no cenário e devolve onde cada pessoa senta (em coordenadas do cenário).
function instalarCantinho(pai, reg, altura, estilo, px, pz, ry, espelho) {
  const c = cantinho(ESTILOS_CANTINHO[estilo], espelho);
  const y0 = altura(px, pz);
  c.grupo.position.set(px, y0, pz);
  c.grupo.rotation.y = ry;
  pai.add(c.grupo);
  const mundo = (x, z) => [px + x * Math.cos(ry) + z * Math.sin(ry), pz - x * Math.sin(ry) + z * Math.cos(ry)];
  const lugares = c.lugares.map(l => { const pos = mundo(l.x, l.z); return { pos, rot: ry + l.rot, hip: l.hip, elev: y0 - altura(pos[0], pos[1]) }; });
  reg.add({ id: 'descanso', nome: 'Sentar no cantinho de descanso', pos: lugares[0].pos, rot: lugares[0].rot, base: 'sentado', hip: lugares[0].hip, gesto: 'relaxar', caixa: c.caixa, marca: c.marca, pai: c.grupo });
  return { lugares, pe: { pos: mundo(c.pe.x, c.pe.z), rot: ry } };
}

// ───────────────────────── Telão ─────────────────────────
// Onde passa o vídeo da sala: TV (casa), tela de cinema ao ar livre (praia) ou tela com projetor
// (montanha e lua). `tela` é o plano 16:9 em que o vídeo aparece — quem põe o vídeo ali é o app
// (telao.js). A origem do grupo fica no chão e a tela olha para +z.
// dyProj: quanto o chão debaixo do projetor está acima do chão debaixo da tela.
function telao(tipo, w, dyProj = 0) {
  const g = new THREE.Group(), h = w * 9 / 16;
  const acesas = [];            // materiais que brilham mais quando há vídeo: [material, apagado, aceso]
  let yc, lente = null, feixe = null, drone = null, led = null;
  const tv = tipo === 'tv';
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M(tv ? '#15171c' : tipo === 'lua' ? '#e9edf3' : '#f6f1e6', { roughness: tv ? 0.22 : 0.95 }));
  tela.receiveShadow = !tv;
  tela.userData.telao = true;
  const brilha = (cor, apagado, aceso) => { const m = M(cor, { emissive: cor, emissiveIntensity: apagado, roughness: 0.4 }); acesas.push([m, apagado, aceso]); return m; };

  if (tv) {
    yc = 2.12;
    const preto = M('#0e0f12', { roughness: 0.35 }), madeira = MAD('#8a5a3b', { roughness: 0.7 });
    g.add(malha(caixa(w + 0.08, h + 0.08, 0.06), preto, 0, yc, 0.03, false));
    tela.position.set(0, yc, 0.062);
    led = malha(esf(0.014, 8, 6), B('#ff4d3d'), w / 2 - 0.08, yc - h / 2 - 0.018, 0.064, false);
    g.add(led);
    // Rack baixo com caixa de som
    g.add(malha(caixa(1.3, 0.4, 0.4), madeira, 0, 0.32, 0.22), malha(caixa(1.36, 0.04, 0.44), MAD('#a06c45', { roughness: 0.6 }), 0, 0.54, 0.22));
    for (const x of [-0.55, 0.55]) for (const z of [0.07, 0.37]) g.add(malha(cil(0.025, 0.02, 0.12, 8), preto, x, 0.06, z));
    for (const x of [-0.325, 0.325]) g.add(malha(caixa(0.6, 0.3, 0.02), MAD('#7a4e31', { roughness: 0.7 }), x, 0.32, 0.425, false), malha(esf(0.018, 8, 6), M('#e8c35a', { metalness: 0.6, roughness: 0.3 }), x - Math.sign(x) * 0.24, 0.32, 0.44, false));
    g.add(malha(caixa(0.95, 0.075, 0.1), M('#22252b', { roughness: 0.5 }), 0, 0.6, 0.2));
  } else {
    const praia = tipo === 'praia', lunar = tipo === 'lua';
    const base = praia ? 0.95 : 0.9, px = w / 2 + (lunar ? 0.06 : 0.15), topo = base + h + 0.2;
    yc = base + h / 2;
    tela.position.set(0, yc, 0);
    const mPoste = lunar ? M('#d9dde3', { metalness: 0.6, roughness: 0.3 }) : MAD(praia ? '#c9a05a' : '#6a4a30', { roughness: 0.8 });
    // Moldura de pano (ou de metal, na lua) atrás da tela
    g.add(malha(caixa(w + 0.12, h + 0.12, 0.02), lunar ? mPoste : M('#fbf7ef', { roughness: 1 }), 0, yc, -0.014));
    for (const s of [-1, 1]) {
      if (lunar) {
        g.add(malha(cil(0.03, 0.03, base + 0.1, 8), mPoste, s * (w / 2 - 0.35), (base + 0.1) / 2 - 0.05, -0.03), malha(cil(0.24, 0.28, 0.05, 20), mPoste, s * (w / 2 - 0.35), 0.025, -0.03));
      } else {
        const r = praia ? 0.05 : 0.075;
        g.add(malha(cil(r, r * 1.2, topo + 0.45, 8), mPoste, s * px, (topo + 0.45) / 2 - 0.3, 0));
        // Cordas: prendem os cantos da tela aos postes e os postes ao chão
        const mCorda = M('#8a6b3f', { roughness: 1 });
        for (const y of [yc + h / 2, yc - h / 2]) g.add(haste([s * w / 2, y, 0], [s * px, y + (y > yc ? 0.1 : -0.06), 0], 0.012, mCorda));
        for (const z of [-1.1, 1.1]) g.add(haste([s * px, topo, 0], [s * (px + 0.5), -0.05, z], 0.01, mCorda));
      }
    }
    if (!lunar) g.add(gira(malha(cil(0.04, 0.04, px * 2 + 0.3, 8), mPoste, 0, topo, 0), 0, 0, Math.PI / 2));
    if (praia) {
      // Varal de luzinhas e duas caixas de som na areia
      const cores = ['#ffd166', '#ff8fab', '#5fc3d6', '#fff6e6'];
      for (let i = 0; i < 11; i++) {
        const u = i / 10, x = (u - 0.5) * px * 2;
        g.add(malha(esf(0.045, 8, 6), brilha(cores[i % 4], 0.9, 2.2), x, topo - 0.1 - Math.sin(u * Math.PI) * 0.12, 0.03, false));
      }
      for (const s of [-1, 1]) {
        const cx = new THREE.Group();
        cx.add(malha(caixa(0.3, 0.44, 0.26), M('#2b2622', { roughness: 0.6 }), 0, 0.22, 0), gira(malha(cil(0.09, 0.09, 0.02, 16), M('#55504a'), 0, 0.3, 0.135, false), Math.PI / 2), gira(malha(cil(0.05, 0.05, 0.02, 12), M('#55504a'), 0, 0.12, 0.135, false), Math.PI / 2));
        cx.position.set(s * (w / 2 - 0.25), -0.03, 0.4);
        cx.rotation.y = -s * 0.25;
        g.add(cx);
      }
    } else {
      // Projetor: num toco (montanha) ou num drone que paira (lua). Ele joga um feixe de luz na tela.
      const zp = lunar ? 2.3 : 2.4, yp = lunar ? 2.85 : 0.7 + dyProj;
      const cabeca = new THREE.Group();
      cabeca.position.set(0, yp, zp);
      const vidro = brilha(lunar ? '#aef6ff' : '#fff3c9', 0.15, 3);
      lente = new THREE.Vector3(0, yp, zp - 0.2);
      if (lunar) {
        const corpo = malha(esf(0.22, 18, 12), M('#eef1f5', { roughness: 0.35, metalness: 0.3 }));
        corpo.scale.y = 0.5;
        const anel = gira(malha(new THREE.TorusGeometry(0.3, 0.02, 8, 28), brilha('#5ff0e6', 0.8, 2)), Math.PI / 2);
        cabeca.add(corpo, anel, gira(malha(cil(0.06, 0.07, 0.1, 14), M('#3a4a6b'), 0, -0.02, -0.18), Math.PI / 2), gira(malha(cil(0.045, 0.045, 0.02, 14), vidro, 0, -0.02, -0.235, false), Math.PI / 2));
        for (const s of [-1, 1]) cabeca.add(malha(cil(0.008, 0.008, 0.16, 5), M('#8d95a3'), s * 0.1, 0.14, 0.05, false), malha(esf(0.02, 8, 6), brilha('#ff6b6b', 1, 2), s * 0.1, 0.23, 0.05, false));
        drone = { g: cabeca, anel, y: yp };
        for (const m of [brilha('#5ff0e6', 0.7, 1.6)]) g.add(malha(caixa(w + 0.12, 0.03, 0.03), m, 0, yc + h / 2 + 0.075, 0), malha(caixa(w + 0.12, 0.03, 0.03), m, 0, yc - h / 2 - 0.075, 0));
      } else {
        const toco = malha(cil(0.24, 0.29, 0.55, 12), MAD('#6a4a30'), 0, 0.275 + dyProj, zp);
        g.add(toco, malha(cil(0.225, 0.225, 0.012, 12), M('#c9a56b'), 0, 0.556 + dyProj, zp, false));
        const cinza = M('#3a3f4b', { roughness: 0.5 });
        cabeca.add(malha(caixa(0.4, 0.16, 0.3), cinza, 0, -0.04, 0), gira(malha(cil(0.065, 0.075, 0.1, 14), M('#22252b'), 0.08, -0.03, -0.19), Math.PI / 2), gira(malha(cil(0.05, 0.05, 0.02, 14), vidro, 0.08, -0.03, -0.245, false), Math.PI / 2), malha(caixa(0.12, 0.02, 0.1), M('#e5533d'), -0.1, 0.05, 0.04, false));
        lente.set(0.08, yp - 0.03, zp - 0.25);
      }
      g.add(cabeca);
      // Feixe: pirâmide da lente aos quatro cantos da tela
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(36), 3));
      feixe = new THREE.Mesh(geo, B(lunar ? '#bff8ff' : '#fff1cf', { transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
      feixe.visible = false;
      feixe.renderOrder = 4;
      g.add(feixe);
    }
  }
  g.add(tela);
  // Claridade que a tela joga no que está em frente
  const luz = new THREE.PointLight(tv ? '#cfe0ff' : '#fff3dc', 0, 7, 1.7);
  luz.position.set(0, yc, 1.1);
  g.add(luz);

  const cantos = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([sx, sy]) => [sx * w / 2, yc + sy * h / 2, 0.012]);
  function apontarFeixe() {
    const p = feixe.geometry.attributes.position;
    for (let i = 0; i < 4; i++) {
      const a = cantos[i], b = cantos[(i + 1) % 4];
      p.setXYZ(i * 3, lente.x, lente.y, lente.z);
      p.setXYZ(i * 3 + 1, a[0], a[1], a[2]);
      p.setXYZ(i * 3 + 2, b[0], b[1], b[2]);
    }
    p.needsUpdate = true;
  }
  if (feixe) apontarFeixe();
  let ligado = false;
  return {
    grupo: g, tela, w, h, nome: tv ? 'TV' : 'Telão',
    ligar(on) {
      ligado = !!on;
      for (const [m, apagado, aceso] of acesas) m.emissiveIntensity = ligado ? aceso : apagado;
      if (feixe) feixe.visible = ligado;
      if (led) led.visible = !ligado;
      luz.intensity = ligado ? (tv ? 5 : 7) : 0;
    },
    animar(t) {
      if (drone) {
        drone.g.position.y = drone.y + Math.sin(t * 1.7) * 0.05;
        drone.g.rotation.y = Math.sin(t * 0.8) * 0.08;
        drone.anel.rotation.z = t * 1.5;
        lente.y = drone.g.position.y - 0.02;
        if (ligado) apontarFeixe();
      }
      if (ligado) {
        if (feixe) feixe.material.opacity = 0.06 + Math.sin(t * 23) * 0.008 + Math.sin(t * 7.3) * 0.01;
        luz.intensity = (tv ? 5 : 7) * (0.86 + Math.sin(t * 3.1) * 0.08 + Math.sin(t * 11.7) * 0.06);
      }
    }
  };
}

function casa() {
  const g = new THREE.Group();
  const r = rng(11);
  g.add(ceu('#1b2036', '#3b3152', '#15131a'));

  const piso = malha(new THREE.PlaneGeometry(10, 10), M('#ffffff', { map: texturaTabuas(), roughness: 0.65 }), 0, 0.002, 0, false);
  piso.rotation.x = -Math.PI / 2;
  g.add(piso);
  g.add(malha(caixa(10.3, 0.3, 10.3), M('#4d3626'), 0, -0.152, 0, false));
  // Caixa vista por dentro: a parede entre a câmera e a sala some sozinha.
  g.add(malha(caixa(10, 4, 10), M('#efe1cc', { side: THREE.BackSide, roughness: 0.95 }), 0, 2, 0, false));

  const pN = new THREE.Group(), pS = new THREE.Group(), pL = new THREE.Group(), pO = new THREE.Group();
  g.add(pN, pS, pL, pO);

  // Rodapé e moldura do teto em cada parede (somem junto com ela).
  const mRodape = M('#fbf4e8', { roughness: 0.7 }), mSanca = M('#f7eddc', { roughness: 0.8 });
  for (const [p, eixo, sinal] of [[pN, 'z', -1], [pS, 'z', 1], [pL, 'x', 1], [pO, 'x', -1]]) {
    const trechos = p === pS ? [[-4.15, 1.7], [1.45, 7.1]] : [[0, 10]];   // na parede sul o rodapé pula a porta
    for (const [meio, comp] of trechos) {
      const r = malha(caixa(eixo === 'z' ? comp : 0.05, 0.13, eixo === 'z' ? 0.05 : comp), mRodape, eixo === 'z' ? meio : sinal * 4.975, 0.065, eixo === 'z' ? sinal * 4.975 : meio, false);
      p.add(r);
    }
    p.add(malha(caixa(eixo === 'z' ? 10 : 0.09, 0.12, eixo === 'z' ? 0.09 : 10), mSanca, eixo === 'z' ? 0 : sinal * 4.955, 3.94, eixo === 'z' ? sinal * 4.955 : 0, false));
  }

  // Tapete e centro da sala
  const tap = [['#e7d8bd', 2.55], ['#7fa596', 2.32], ['#e7d8bd', 2.18], ['#d9c3a0', 0.95]];
  tap.forEach(([cor, raio], i) => {
    const c = malha(new THREE.CircleGeometry(raio, 48), M(cor, { roughness: 1 }), 0, 0.006 + i * 0.002, 0, false);
    c.rotation.x = -Math.PI / 2;
    g.add(c);
  });
  g.add(malha(cil(0.012, 0.012, 1.15, 6), M('#2b2622'), 0, 3.42, 0, false));
  g.add(malha(new THREE.CylinderGeometry(0.16, 0.46, 0.34, 28, 1, true), acesa('#b9793a', { meia: 0.17, side: THREE.DoubleSide, emissiveIntensity: 0.75, claro: '#ffd98c', quente: '#f08a35' }), 0, 2.7, 0, false));
  g.add(malha(esf(0.075), B('#fff1cf'), 0, 2.6, 0, false));

  // Gato da casa: dorme no tapete, e só acorda para brincar com alguém ou com outro pet.
  const gato = bichoCenario(g, () => 0.012, 'gato', [[-3.2, 1.75, 1, 'dormindo']], { rot: 2.2, brinca: { pos: [-2.75, 1.42], pet: [-3.2, 1.75] } });

  // ── Parede norte: janela, cortinas, sofá, plantas
  const jan = new THREE.Group();
  jan.position.set(0, 2.15, -4.96);
  jan.add(malha(caixa(3.0, 2.05, 0.1), M('#fbf6ee'), 0, 0, 0, false));
  const vidro = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.75), B('#ffffff', { map: texturaJanela() }));
  vidro.position.z = 0.055;
  jan.add(vidro);
  jan.add(malha(caixa(0.06, 1.75, 0.05), M('#fbf6ee'), 0, 0, 0.07, false));
  jan.add(malha(caixa(2.7, 0.06, 0.05), M('#fbf6ee'), 0, 0.1, 0.07, false));
  jan.add(malha(caixa(3.2, 0.08, 0.32), M('#fbf6ee'), 0, -1.06, 0.14));
  pN.add(jan);
  const mCortina = M('#d98b6a', { roughness: 1 });
  pN.add(malha(caixa(0.6, 2.6, 0.14), mCortina, 1.85, 2.05, -4.86));
  pN.add(malha(caixa(0.6, 2.6, 0.14), mCortina, -1.85, 2.05, -4.86));
  const varao = malha(cil(0.025, 0.025, 4.6, 8), MAD('#4a3526'), 0, 3.38, -4.84, false);
  varao.rotation.z = Math.PI / 2;
  pN.add(varao);
  const p1 = planta(r, 1.5); p1.position.set(-4.62, 0, -4.5); p1.scale.setScalar(0.85); pN.add(p1);
  const p2 = planta(r, 1.1); p2.position.set(-2.5, 0, -4.4); pN.add(p2);
  const pv = planta(r, 0.5); pv.position.set(1.15, 1.13, -4.76); pv.scale.setScalar(0.45); pN.add(pv);

  // ── Parede oeste: lareira
  const lar = new THREE.Group();
  lar.position.set(-4.72, 0, 0.2);
  lar.rotation.y = Math.PI / 2;
  const mTijolo = M('#b9694a'), mTijolo2 = M('#a85c40');
  lar.add(malha(caixa(0.42, 1.1, 0.55), mTijolo, 0.72, 0.55, 0));
  lar.add(malha(caixa(0.42, 1.1, 0.55), mTijolo, -0.72, 0.55, 0));
  lar.add(malha(caixa(1.86, 0.36, 0.55), mTijolo2, 0, 1.28, 0));
  lar.add(malha(caixa(1.02, 1.1, 0.06), M('#1c1614'), 0, 0.55, -0.22, false));
  lar.add(malha(caixa(1.9, 0.07, 0.7), M('#3a2c26'), 0, 0.035, 0.08));
  lar.add(malha(caixa(2.1, 0.09, 0.66), MAD('#6b4630'), 0, 1.5, 0.03));
  lar.add(malha(caixa(1.45, 2.42, 0.4), M('#e6d6bf'), 0, 2.76, -0.07));
  for (const [x, rz] of [[-0.14, 0.2], [0.16, -0.25]]) {
    const tora = malha(cil(0.06, 0.06, 0.6, 8), MAD('#5a3d28'), x, 0.13, 0.02);
    tora.rotation.set(Math.PI / 2, 0, rz);
    lar.add(tora);
  }
  const fg = fogo();
  fg.grupo.position.set(0, 0.12, 0.02);
  fg.grupo.scale.setScalar(1.1);
  lar.add(fg.grupo);
  lar.add(malha(cil(0.03, 0.03, 0.22, 8), M('#fbf4e6'), -0.75, 1.655, 0.05));
  lar.add(malha(esf(0.11, 12, 10), M('#2a9d8f', { roughness: 0.4 }), 0.72, 1.65, 0.05));
  const qLar = quadro(0.9, 0.7, '#f3d9b1', [['#e5533d', -0.15, 0.05, 0.2], ['#2a9d8f', 0.2, -0.1, 0.16], ['#f2a03d', 0.15, 0.18, 0.09]]);
  qLar.position.set(0, 2.5, 0.15);
  lar.add(qLar);
  pO.add(lar);
  const luzFogo = new THREE.PointLight('#ff8a3c', 9, 9, 1.8);
  luzFogo.position.set(-4.0, 0.6, 0.2);
  pO.add(luzFogo);
  const cesto = malha(cil(0.3, 0.24, 0.36, 14), M('#b08a5a', { roughness: 1 }), -4.4, 0.18, 2.0);
  pO.add(cesto);
  for (let i = 0; i < 4; i++) {
    const t = malha(cil(0.06, 0.06, 0.5, 7), MAD('#6b4a2f'), -4.4 + (i % 2) * 0.13 - 0.06, 0.42 + Math.floor(i / 2) * 0.1, 2.0);
    t.rotation.x = Math.PI / 2 - 0.2;
    pO.add(t);
  }
  const p3 = planta(r, 1.2); p3.position.set(-4.35, 0, 3.4); pO.add(p3);

  // ── Parede leste: estante de livros
  const est = new THREE.Group();
  est.position.set(4.8, 0, -0.4);
  est.rotation.y = -Math.PI / 2;
  const mEst = MAD('#7a5236');
  est.add(malha(caixa(2.2, 2.6, 0.04), mEst, 0, 1.3, -0.16));
  est.add(malha(caixa(0.05, 2.6, 0.36), mEst, 1.1, 1.3, 0));
  est.add(malha(caixa(0.05, 2.6, 0.36), mEst, -1.1, 1.3, 0));
  const coresLivro = ['#e5533d', '#f2a03d', '#f4d35e', '#58b368', '#2a9d8f', '#4a90d9', '#5b5bd6', '#f5f1e8', '#3a3f4b', '#b565d9'];
  for (let n = 0; n <= 5; n++) {
    const y = 0.06 + n * 0.5;
    est.add(malha(caixa(2.2, 0.04, 0.36), mEst, 0, y, 0));
    if (n === 5) break;
    let x = -1.02;
    while (x < 0.95) {
      if (r() < 0.14) { x += 0.2 + r() * 0.2; continue; }
      const w = 0.045 + r() * 0.05, h = 0.24 + r() * 0.14;
      const l = malha(caixa(w, h, 0.22), M(coresLivro[Math.floor(r() * coresLivro.length)]), x + w / 2, y + 0.02 + h / 2, 0);
      if (r() < 0.12) l.rotation.z = 0.18;
      est.add(l);
      x += w + 0.006;
    }
  }
  pL.add(est);
  const p4 = planta(r, 1.3); p4.position.set(4.4, 0, 1.25); pL.add(p4);
  const qL = quadro(0.7, 0.9, '#dfe8e3', [['#4f8f86', 0, -0.1, 0.24], ['#f2a03d', 0.12, 0.22, 0.1]]);
  qL.position.set(4.96, 2.3, 2.6);
  qL.rotation.y = -Math.PI / 2;
  pL.add(qL);

  // ── Parede sul: porta, quadros, abajur
  const porta = new THREE.Group();
  porta.position.set(-2.7, 0, 4.96);
  porta.rotation.y = Math.PI;
  porta.add(malha(caixa(1.2, 2.3, 0.06), M('#fbf6ee'), 0, 1.15, 0, false));
  porta.add(malha(caixa(1.02, 2.14, 0.05), MAD('#cfa77a'), 0, 1.1, 0.02, false));
  porta.add(malha(esf(0.045, 10, 8), M('#e8c35a', { metalness: 0.6, roughness: 0.3 }), 0.4, 1.05, 0.07, false));
  pS.add(porta);
  const qS1 = quadro(1.2, 0.8, '#f1e2c6', [['#d9765c', -0.3, -0.05, 0.22], ['#4a90d9', 0.25, 0.05, 0.26], ['#f4d35e', 0, 0.2, 0.1]]);
  qS1.position.set(0.5, 2.3, 4.96); qS1.rotation.y = Math.PI; pS.add(qS1);
  const qS2 = quadro(0.5, 0.5, '#e7efe9', [['#58b368', 0, 0, 0.15]]);
  qS2.position.set(1.75, 2.55, 4.96); qS2.rotation.y = Math.PI; pS.add(qS2);
  const ap = new THREE.Group();
  ap.position.set(0.9, 0, 4.66);
  ap.add(malha(caixa(1.6, 0.06, 0.42), MAD('#7a5236'), 0, 0.82, 0));
  for (const x of [-0.72, 0.72]) for (const z of [-0.15, 0.15]) ap.add(malha(cil(0.025, 0.02, 0.8, 8), MAD('#7a5236'), x, 0.4, z));
  ap.add(malha(cil(0.07, 0.11, 0.3, 12), M('#f3e6d0', { roughness: 0.4 }), -0.45, 1.0, 0));
  ap.add(malha(caixa(0.36, 0.05, 0.26), M('#e5533d'), 0.35, 0.875, 0));
  ap.add(malha(caixa(0.32, 0.05, 0.24), M('#4a90d9'), 0.37, 0.925, 0));
  pS.add(ap);
  const aba = new THREE.Group();
  aba.position.set(-0.55, 0, 4.5);   // ao lado do aparador: o canto sudeste é do treino
  aba.add(malha(cil(0.18, 0.2, 0.04, 16), M('#2b2622'), 0, 0.02, 0));
  aba.add(malha(cil(0.02, 0.02, 1.6, 8), M('#2b2622'), 0, 0.82, 0));
  aba.add(malha(new THREE.CylinderGeometry(0.17, 0.3, 0.36, 20, 1, true), acesa('#b9793a', { meia: 0.18, side: THREE.DoubleSide, emissiveIntensity: 0.9, claro: '#ffd98c', quente: '#f08a35' }), 0, 1.75, 0, false));
  pS.add(aba);
  const luzAbajur = new THREE.PointLight('#ffd08a', 7, 8, 1.8);
  luzAbajur.position.set(-0.55, 1.7, 4.5);
  pS.add(luzAbajur);

  // ── Geladeira, guarda-roupa, quadro de pomodoros e vitrola
  const reg = registro(g);
  const gel = geladeiraRetro();
  gel.grupo.position.set(3.55, 0, -4.55);
  pN.add(gel.grupo);
  const gr = guardaRoupaMadeira();
  gr.grupo.position.set(-4.66, 0, -3.0);
  gr.grupo.rotation.y = Math.PI / 2;
  pO.add(gr.grupo);
  const qd = quadroDePe({ moldura: '#8a5a3b', fundo: '#2f4a3c', tinta: '#f5f1e8', feito: '#e5533d' }, 'cavalete');
  qd.grupo.position.set(4.15, 0, -2.05);
  qd.grupo.rotation.y = -1.2;
  g.add(qd.grupo);
  const vit = new THREE.Group();
  vit.position.set(4.5, 0, 2.2);
  vit.rotation.y = -Math.PI / 2;
  const mVit = MAD('#7a5236');
  vit.add(malha(cil(0.34, 0.34, 0.05, 18), mVit, 0, 0.62, 0), malha(cil(0.05, 0.08, 0.6, 10), mVit, 0, 0.3, 0), malha(cil(0.24, 0.26, 0.04, 14), mVit, 0, 0.02, 0));
  vit.add(malha(caixa(0.46, 0.1, 0.38), M('#c8553d', { roughness: 0.5 }), 0, 0.7, 0));
  const disco = new THREE.Group();
  disco.position.set(-0.03, 0.76, 0);
  disco.add(malha(cil(0.15, 0.15, 0.012, 24), M('#1d1b1f', { roughness: 0.3 })), malha(cil(0.05, 0.05, 0.014, 16), M('#f4d35e')), malha(caixa(0.02, 0.016, 0.1), M('#f4d35e'), 0, 0, 0.1));
  vit.add(disco);
  vit.add(gira(malha(new THREE.ConeGeometry(0.17, 0.32, 14, 1, true), M('#e8c35a', { metalness: 0.6, roughness: 0.3, side: THREE.DoubleSide }), 0.17, 1.0, -0.1), -2.2, 0, -0.4));
  pL.add(vit);

  reg.add({ id: 'geladeira', nome: 'Geladeira', pos: [3.55, -3.55], olhar: [3.55, -5], gesto: 'pegar', caixa: [1.0, 1.9, 0.95, 3.55, 0.95, -4.5], pai: pN });
  reg.add({ id: 'guarda', nome: 'Guarda-roupa', pos: [-3.7, -3.0], olhar: [-5, -3.0], gesto: 'vestir', caixa: [0.8, 2.1, 1.5, -4.6, 1.05, -3.0], pai: pO });
  reg.add({ id: 'lareira', nome: 'Aquecer as mãos na lareira', pos: [-3.85, 0.2], olhar: [-5, 0.2], gesto: 'aquecer', caixa: [0.8, 1.5, 1.9, -4.6, 0.75, 0.2], marca: [-4.15, 1.95, 0.2], pai: pO });
  reg.add({ id: 'gato', nome: 'Fazer carinho no gato', pos: [-2.75, 1.42], olhar: [-3.2, 1.75], base: 'joelhos', gesto: 'carinho', emote: ['♥', '#ff8fab', 1.1], pai: gato.grupo, caixa: [0.6, 0.45, 0.6, 0, 0.22, 0], marca: [0, 0.62, 0] });
  reg.add({ id: 'planta', nome: 'Regar a planta', pos: [-2.5, -3.72], olhar: [-2.5, -4.4], gesto: 'regar', prop: 'regador', redor: [[0, 0], [0.82, 0.16], [0.45, 0.9], [-0.4, 0.9]], caixa: [0.8, 1.4, 0.8, -2.5, 0.7, -4.4], pai: pN });
  reg.add({ id: 'vitrola', nome: 'Colocar um disco e dançar', pos: [3.65, 2.2], olhar: [5, 2.2], gesto: 'dancar', emote: ['♪', '#ffd166', 0.7], redor: [[0, 0], [0.82, 0.4], [-0.82, 0.16], [0, 0.86]], caixa: [0.8, 1.3, 0.8, 4.5, 0.65, 2.2], pai: pL });
  reg.add({ id: 'estante', nome: 'Folhear um livro da estante', pos: [4.02, -0.4], olhar: [5, -0.4], gesto: 'folhear', prop: 'livro', caixa: [0.5, 2.6, 2.2, 4.75, 1.3, -0.4], marca: [4.5, 2.85, -0.4], pai: pL });
  const dc = instalarCantinho(g, reg, () => 0, 'casa', -0.35, -4.25, 0, false);
  const tl = telao('tv', 1.9);
  tl.grupo.position.set(-3.45, 0, -4.97);
  pN.add(tl.grupo);
  reg.alvos.push(tl.tela);
  const ls = lousaDePe('#b9bec7');
  ls.grupo.position.set(-4.1, 0, -1.5);
  ls.grupo.rotation.y = 1.2;
  pO.add(ls.grupo);
  reg.alvos.push(ls.tela);

  // Luzes
  g.add(new THREE.HemisphereLight('#ffe9cf', '#5b4636', 1.5));
  const spot = new THREE.SpotLight('#ffdcab', 34, 16, 1.08, 0.85, 2);
  spot.position.set(0, 3.75, 0);
  spot.castShadow = true;
  spot.shadow.mapSize.set(2048, 2048);
  spot.shadow.bias = -0.0005;
  spot.shadow.normalBias = 0.03;
  g.add(spot, spot.target);
  const frio = new THREE.DirectionalLight('#9fb4ff', 0.55);
  frio.position.set(0, 3, -6);
  const quente = new THREE.DirectionalLight('#fff1dd', 0.85);
  quente.position.set(2, 4, 6);
  g.add(frio, quente);

  return {
    grupo: g,
    neblina: null,
    altura: () => 0,
    grav: 1,
    pet: gato,
    paredes: { N: pN, S: pS, L: pL, O: pO },   // o que é pendurado some junto com a parede
    objetos: reg.objetos, alvos: reg.alvos, quadro: qd, descanso: dc, telao: tl, lousa: ls, palco: { pos: [-3.3, 3.5] },
    atualizar(t, dt, cam, ctx) {
      tl.animar(t);
      const p = cam.position, em = ctx.ativos;
      gel.animar(em.has('geladeira'), dt, t);
      gr.animar(em.has('guarda'), dt, t);
      reg.animar(t, ctx.marcas, em);
      if (em.has('vitrola')) disco.rotation.y += dt * 3.5;
      pN.visible = p.z > -3.3;
      pS.visible = p.z < 3.3;
      pL.visible = p.x < 3.3;
      pO.visible = p.x > -3.3;
      fg.animar(t);
      luzFogo.intensity = 9 * fg.tremor(t);
      gato.livre = !em.has('gato');
      gato.animar(t, dt, em.has('gato'), ctx.emotes);
    }
  };
}

// ───────────────────────── Praia ─────────────────────────

function geoFolhaPalmeira() {
  const g = new THREE.PlaneGeometry(2.1, 0.55, 8, 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = (p.getX(i) + 1.05) / 2.1, w = p.getY(i);
    const larg = w * (1 - u * 0.85) * (0.45 + 0.55 * Math.sin(Math.min(1, u * 3) * Math.PI / 2));
    p.setXYZ(i, u * 2.1, Math.sin(u * 2.2) * 0.6 - u * u * 1.3 - Math.abs(w) * 0.55, larg);
  }
  g.computeVertexNormals();
  return g;
}

function palmeira(r, altura) {
  const g = new THREE.Group();
  const mTronco = MAD('#9b7a52', { flatShading: true });
  const curva = (0.25 + r() * 0.3) * altura;
  const n = 9;
  const cima = new THREE.Vector3(0, 1, 0);
  const ponto = k => new THREE.Vector3(curva * k * k, altura * k, 0);
  for (let i = 0; i < n; i++) {
    const a = ponto(i / n), b = ponto((i + 1) / n);
    const dir = b.clone().sub(a);
    const seg = malha(cil(0.115 - i * 0.006, 0.135 - i * 0.006, dir.length() * 1.06, 7), mTronco);
    seg.position.copy(a).add(b).multiplyScalar(0.5);
    seg.quaternion.setFromUnitVectors(cima, dir.normalize());
    g.add(seg);
  }
  const copa = new THREE.Group();
  copa.position.copy(ponto(1));
  const folha = geoFolhaPalmeira();
  const verdes = ['#3f9b4b', '#4fae58', '#35873f'];
  for (let i = 0; i < 9; i++) {
    const f = malha(folha, M(verdes[i % 3], { side: THREE.DoubleSide, flatShading: true }));
    f.rotation.set(0, (i / 9) * TAU + r() * 0.3, (r() - 0.5) * 0.35, 'YXZ');
    f.scale.setScalar(0.85 + r() * 0.35);
    copa.add(f);
  }
  for (let i = 0; i < 3; i++) copa.add(malha(esf(0.13, 8, 6), M('#5a3d28'), Math.cos(i * 2.1) * 0.16, -0.14, Math.sin(i * 2.1) * 0.16));
  g.add(copa);
  g.userData.copa = copa;
  return g;
}

function guardaSol(corA, corB) {
  const g = new THREE.Group();
  g.add(malha(cil(0.03, 0.03, 2.5, 8), M('#f5f1e8'), 0, 1.25, 0));
  const fatias = 10;
  for (let i = 0; i < fatias; i++) {
    const geo = new THREE.ConeGeometry(1.55, 0.5, 3, 1, true, (i / fatias) * TAU, TAU / fatias);
    g.add(malha(geo, M(i % 2 ? corA : corB, { side: THREE.DoubleSide, flatShading: true }), 0, 2.45, 0));
  }
  g.add(malha(esf(0.05, 8, 6), M('#f5f1e8'), 0, 2.73, 0, false));
  return g;
}

function espreguicadeira(cor) {
  const g = new THREE.Group();
  const mad = M('#f5f1e8');
  g.add(malha(caixa(0.62, 0.05, 1.25), mad, 0, 0.26, 0.15));
  g.add(malha(caixa(0.56, 0.06, 1.18), M(cor, { roughness: 1 }), 0, 0.31, 0.15));
  const enc = new THREE.Group();
  enc.position.set(0, 0.28, -0.47);
  enc.rotation.x = -0.9;
  enc.add(malha(caixa(0.62, 0.05, 0.72), mad, 0, 0, -0.36));
  enc.add(malha(caixa(0.56, 0.06, 0.66), M(cor, { roughness: 1 }), 0, 0.05, -0.36));
  g.add(enc);
  for (const [x, z] of [[0.27, 0.7], [-0.27, 0.7], [0.27, -0.35], [-0.27, -0.35]]) g.add(malha(cil(0.025, 0.025, 0.26, 6), mad, x, 0.13, z));
  return g;
}

function praia() {
  const g = new THREE.Group();
  const r = rng(23);
  g.add(ceu('#2a86d6', '#c5ecff', '#f3dfae'));
  const NIVEL = -0.22;

  // Areia: plana perto da mesa, dunas em volta e descida até o mar (lado -Z)
  const altura = (x, z) => {
    const d = Math.hypot(x, z);
    let h = (Math.sin(x * 0.35) + Math.cos(z * 0.28 + x * 0.1)) * 0.2 * suave(4.5, 10, d);
    if (z < -6) h -= (-6 - z) * 0.09;
    return Math.max(h, -2.5);
  };
  const geoAreia = new THREE.PlaneGeometry(150, 110, 90, 70);
  geoAreia.rotateX(-Math.PI / 2);
  const pa = geoAreia.attributes.position;
  for (let i = 0; i < pa.count; i++) pa.setY(i, altura(pa.getX(i), pa.getZ(i) + 20));
  geoAreia.computeVertexNormals();
  const areia = malha(geoAreia, molharAreia(M('#f3dfae', { roughness: 1 }), NIVEL), 0, 0, 20, false);
  g.add(areia);

  const esteira = [['#e2bd77', 2.55], ['#f1d596', 2.35], ['#e2bd77', 1.2]];
  esteira.forEach(([cor, raio], i) => {
    const c = malha(new THREE.CircleGeometry(raio, 48), M(cor, { roughness: 1 }), 0, 0.008 + i * 0.002, 0, false);
    c.rotation.x = -Math.PI / 2;
    g.add(c);
  });

  // Mar com ondas
  const geoMar = new THREE.PlaneGeometry(220, 90, 70, 30);
  geoMar.rotateX(-Math.PI / 2);
  const agua = criarAgua({
    chao: { geo: geoAreia, area: [-75, -34, 75, -5], passo: 0.4, dz: 20 }, raso: '#8fe3dc', meio: '#3cc3cb', fundo: '#1fa3ba', funda: 1.3, espuma: 0.028, malha: 0.21,
    borda: '(-6.05 - p.y) * 0.12', mar: true, flatShading: true, roughness: 0.22, metalness: 0.1
  });
  const mar = new THREE.Mesh(geoMar, agua.material);
  mar.position.set(0, NIVEL, -51);
  mar.receiveShadow = true;
  g.add(mar);

  // Sol e nuvens
  const disco = new THREE.Mesh(esf(7, 20, 14), B('#fff6cf', { fog: false }));
  disco.position.set(45, 70, -110);
  g.add(disco);
  const nuvens = [];
  for (let i = 0; i < 7; i++) {
    const n = nuvem(r);
    n.position.set(-70 + r() * 140, 20 + r() * 10, -60 - r() * 40);
    n.scale.setScalar(1.3 + r());
    g.add(n);
    nuvens.push(n);
  }
  const voar = bando(g, r, 4, '#ffffff', 9);

  // Palmeiras (longe o bastante para a câmera nunca entrar nelas)
  const palmeiras = [];
  for (const [x, z, h, giro] of [[-8.5, -3.5, 5.2, 0.4], [-10.5, 1.5, 4.4, 2.6], [9, -4.2, 5.6, 2.9], [11, 2.5, 4.6, 0.2], [-7.5, 8.5, 5, 1.3], [8, 9, 4.8, 4.2], [-13, -7, 4.2, 0.9]]) {
    const p = palmeira(r, h);
    p.position.set(x, altura(x, z) - 0.05, z);
    p.rotation.y = giro;
    g.add(p);
    palmeiras.push(p);
  }

  // Guarda-sol com espreguiçadeiras
  const gs = guardaSol('#e5533d', '#fff6e6');
  gs.position.set(4.6, 0, -2.6);
  gs.rotation.z = 0.08;
  g.add(gs);
  const e1 = espreguicadeira('#4a90d9'); e1.position.set(3.9, 0, -2.2); e1.rotation.y = 2.5; g.add(e1);
  const e2 = espreguicadeira('#f2a03d'); e2.position.set(5.5, 0, -2.0); e2.rotation.y = 2.9; g.add(e2);

  // Pranchas fincadas na areia
  for (const [x, z, cor, rz] of [[-5.35, 2.0, '#ff8fab', 0.12], [-5.9, 2.2, '#2a9d8f', -0.1]]) {
    const p = malha(esf(1, 16, 12), M(cor, { roughness: 0.35 }), x, 0.95, z);
    p.scale.set(0.3, 1.15, 0.045);
    p.rotation.set(-0.12, 0.5, rz);
    g.add(p);
  }

  // Bola de praia
  const bola = new THREE.Group();
  const coresBola = ['#e5533d', '#ffffff', '#f4d35e', '#ffffff', '#4a90d9', '#ffffff'];
  coresBola.forEach((cor, i) => bola.add(malha(new THREE.SphereGeometry(0.26, 6, 12, (i / 6) * TAU, TAU / 6), M(cor, { roughness: 0.4 }))));
  bola.position.set(-2.9, 0.26, 2.0);
  bola.rotation.set(0.5, 0.3, 0.4);
  g.add(bola);

  // Castelo de areia, balde e conchas
  const mCastelo = M('#e4c583', { roughness: 1 });
  const cast = new THREE.Group();
  cast.add(malha(cil(0.5, 0.6, 0.22, 14), mCastelo, 0, 0.11, 0));
  for (const [x, z] of [[0.3, 0.3], [-0.3, 0.3], [0.3, -0.3], [-0.3, -0.3]]) {
    cast.add(malha(cil(0.13, 0.15, 0.42, 10), mCastelo, x, 0.3, z));
    cast.add(malha(cone(0.16, 0.2, 10), mCastelo, x, 0.61, z));
  }
  cast.add(malha(cil(0.18, 0.2, 0.55, 10), mCastelo, 0, 0.4, 0));
  cast.add(malha(cone(0.22, 0.26, 10), mCastelo, 0, 0.8, 0));
  cast.add(malha(cil(0.008, 0.008, 0.22, 5), MAD('#6b4630'), 0, 1.02, 0, false));
  cast.add(malha(caixa(0.12, 0.07, 0.005), M('#e5533d'), 0.06, 1.09, 0, false));
  cast.position.set(2.9, 0, 2.7);
  g.add(cast);
  g.add(malha(new THREE.CylinderGeometry(0.13, 0.1, 0.2, 12, 1, true), M('#4a90d9', { side: THREE.DoubleSide }), 3.75, 0.1, 2.5));
  const mConcha = [M('#ffb4a2'), M('#ffffff'), M('#f2a03d')];
  for (let i = 0; i < 16; i++) {
    const x = -14 + r() * 28, z = -6.6 + r() * 2.2;
    const c = malha(i % 3 === 0 ? cone(0.09, 0.03, 5) : esf(0.06, 7, 5), mConcha[i % 3], x, altura(x, z) + 0.015, z, false);
    c.scale.y = 0.45;
    c.rotation.y = r() * TAU;
    g.add(c);
  }

  // Veleiro ao longe
  const barco = new THREE.Group();
  barco.add(malha(caixa(1.6, 0.35, 0.6), M('#f5f1e8'), 0, 0.1, 0, false));
  barco.add(malha(cil(0.03, 0.03, 2.2, 6), MAD('#6b4630'), 0, 1.3, 0, false));
  const vela = new THREE.BufferGeometry();
  vela.setAttribute('position', new THREE.Float32BufferAttribute([0.05, 0.4, 0, 0.05, 2.35, 0, 1.2, 0.4, 0], 3));
  vela.computeVertexNormals();
  barco.add(new THREE.Mesh(vela, M('#ffffff', { side: THREE.DoubleSide })));
  barco.position.set(-18, NIVEL, -38);
  g.add(barco);

  // ── Quiosque (geladeira), cabine (guarda-roupa), quadro de pomodoros e prancha deitada
  const reg = registro(g);
  const gel = quiosquePraia();
  gel.grupo.position.set(-4.7, 0, 0.5);
  gel.grupo.rotation.y = Math.PI / 2;
  g.add(gel.grupo);
  const gr = cabinePraia();
  gr.grupo.position.set(5.0, 0, 1.2);
  gr.grupo.rotation.y = -Math.PI / 2;
  g.add(gr.grupo);
  const qd = quadroDePe({ moldura: '#b98f58', fundo: '#fff6e6', tinta: '#2b6f7f', feito: '#e5533d' }, 'postes');
  qd.grupo.position.set(4.3, altura(4.3, 3.3), 3.3);
  qd.grupo.rotation.y = -1.95;
  g.add(qd.grupo);
  const prancha = malha(esf(1, 16, 12), M('#f4d35e', { roughness: 0.35 }), 1.3, 0.06, -4.4);
  prancha.scale.set(0.3, 0.045, 1.15);
  prancha.rotation.y = 0.5;
  g.add(prancha);

  reg.add({ id: 'geladeira', nome: 'Quiosque de snacks', pos: [-3.75, 0.5], olhar: [-5, 0.5], gesto: 'pegar', caixa: [0.9, 2.2, 1.5, -4.7, 1.1, 0.5] });
  reg.add({ id: 'guarda', nome: 'Cabine de troca', pos: [4.05, 1.2], olhar: [5.5, 1.2], gesto: 'vestir', caixa: [1.2, 2.3, 1.3, 5.0, 1.15, 1.2] });
  reg.add({ id: 'mar', nome: 'Molhar os pés no mar', pos: [0.6, -8.9], olhar: [0.6, -14], gesto: 'molhar', caixa: [9, 0.6, 3, 0.6, -0.1, -10.2], marca: [0.6, 0.75, -8.9] });
  reg.add({ id: 'espreguicadeira', nome: 'Deitar na espreguiçadeira', pos: [3.83, -2.1], rot: 2.5, chegada: [3.35, -2.46], base: 'sentado', hip: 0.41, gesto: 'deitar', caixa: [1.0, 0.9, 1.6, 3.95, 0.45, -2.2], marca: [3.9, 1.3, -2.2] });
  reg.add({ id: 'castelo', nome: 'Construir o castelo de areia', pos: [2.35, 2.2], olhar: [2.9, 2.7], base: 'joelhos', gesto: 'construir', caixa: [1.3, 1.2, 1.3, 2.9, 0.6, 2.7] });
  reg.add({ id: 'bola', nome: 'Fazer embaixadinhas', pos: [-3.2, 1.6], olhar: [-2.9, 2.0], gesto: 'chutar', caixa: [0.7, 0.7, 0.7, -2.9, 0.3, 2.0] });
  reg.add({ id: 'prancha', nome: 'Surfar na areia', pos: [1.3, -4.4], rot: 0.5 + Math.PI / 2, gesto: 'surfar', elev: 0.1, caixa: [1.3, 0.5, 2.4, 1.3, 0.2, -4.4], marca: [1.3, 0.8, -4.4] });
  reg.add({ id: 'conchas', nome: 'Catar conchinhas', pos: [-1.6, -6.3], olhar: [-1.6, -9], base: 'joelhos', gesto: 'coletar', redor: [[0, 0], [0.9, -0.25], [-0.9, -0.25], [1.8, -0.1]], caixa: [3, 0.5, 1.4, -1.6, 0.1, -6.9], marca: [-1.6, 0.6, -6.6] });
  const dc = instalarCantinho(g, reg, altura, 'praia', -1.5, -5.55, 0.12, true);
  const tl = telao('praia', 2.9);
  tl.grupo.position.set(-5.2, altura(-5.2, -2.2), -2.2);
  tl.grupo.rotation.y = 0.75;
  g.add(tl.grupo);
  reg.alvos.push(tl.tela);
  const ls = lousaDePe('#c9a05a');
  ls.grupo.position.set(4.9, altura(4.9, -0.45), -0.45);
  ls.grupo.rotation.y = -1.3;
  g.add(ls.grupo);
  reg.alvos.push(ls.tela);

  g.add(new THREE.HemisphereLight('#cfeaff', '#f3dfae', 1.55));
  g.add(sol('#fff1d6', 3.0, 5, 9, 6));

  // Caranguejo: anda de lado pela areia molhada, para lá e para cá, sem pressa.
  const siri = bichoCenario(g, altura, 'caranguejo', [[-5.0, -7.3, 5, 'parado'], [-2.2, -7.5, 3, 'comendo'], [1.5, -7.3, 0], [4.2, -7.4, 6, 'parado'], [1.5, -7.3, 3, 'parado'], [-2.2, -7.5, 0]],
    { vel: 0.32, lateral: true, escala: 1.5, brinca: { pos: [3.65, -6.8], pet: [3.0, -6.95] } });
  reg.add({ id: 'caranguejo', nome: 'Brincar com o caranguejo', pos: [3.65, -6.8], olhar: [3.0, -6.95], base: 'joelhos', gesto: 'carinho', emote: ['♥', '#ff8fab', 1.1],
    redor: [[0, 0], [0.75, -0.55], [-0.75, -0.55], [0, -1.3]], pai: siri.grupo, caixa: [0.5, 0.4, 0.5, 0, 0.2, 0], marca: [0, 0.55, 0] });

  return {
    grupo: g,
    pet: siri,
    neblina: new THREE.Fog('#c5ecff', 60, 190),
    altura,
    grav: 1,
    piso: alturaDaMalha(geoAreia, 20),   // o chão como foi desenhado, em triângulos
    objetos: reg.objetos, alvos: reg.alvos, quadro: qd, descanso: dc, telao: tl, lousa: ls, palco: { pos: [-3.8, 3.8] },
    atualizar(t, dt, cam, ctx) {
      tl.animar(t);
      const em = ctx.ativos;
      gel.animar(em.has('geladeira'), dt, t);
      gr.animar(em.has('guarda'), dt, t);
      reg.animar(t, ctx.marcas, em);
      siri.livre = !em.has('caranguejo');
      siri.animar(t, dt, em.has('caranguejo'), ctx.emotes);
      if (em.has('bola')) { bola.position.set(-3.03, 0.42 + Math.abs(Math.sin(t * 2.6)) * 0.5, 1.82); bola.rotation.x += dt * 4; }
      else bola.position.set(-2.9, 0.26, 2.0);
      prancha.rotation.z = em.has('prancha') ? Math.sin(t * 1.7) * 0.08 : 0;
      agua.animar(t);
      nuvens.forEach((n, i) => {
        n.position.x += 0.012 * (1 + i * 0.15);
        if (n.position.x > 85) n.position.x = -85;
      });
      palmeiras.forEach((p, i) => { p.userData.copa.rotation.z = Math.sin(t * 0.9 + i) * 0.04; p.userData.copa.rotation.x = Math.cos(t * 0.7 + i) * 0.03; });
      barco.position.y = NIVEL + Math.sin(t * 1.2) * 0.06;
      barco.rotation.z = Math.sin(t * 0.9) * 0.04;
      barco.position.x = -18 + ((t * 0.35) % 60);
      voar(t);
    }
  };
}

// ───────────────────────── Montanha ─────────────────────────

function pico(r, raio, alt) {
  const geo = new THREE.ConeGeometry(raio, alt, 9, 6);
  const p = geo.attributes.position;
  const cores = new Float32Array(p.count * 3);
  const rocha = new THREE.Color('#5d6189'), rocha2 = new THREE.Color('#7b7396'), neve = new THREE.Color('#ffffff'), c = new THREE.Color();
  const cache = new Map();
  for (let i = 0; i < p.count; i++) {
    const chave = p.getX(i).toFixed(2) + p.getY(i).toFixed(2) + p.getZ(i).toFixed(2);
    if (!cache.has(chave)) cache.set(chave, [(r() - 0.5) * raio * 0.22, (r() - 0.5) * alt * 0.06, (r() - 0.5) * raio * 0.22, r()]);
    const j = cache.get(chave);
    const y = p.getY(i);
    const topo = y > alt * 0.49;
    if (!topo) p.setXYZ(i, p.getX(i) + j[0], y + j[1], p.getZ(i) + j[2]);
    const k = (y + alt / 2) / alt;
    if (k > 0.56 + j[3] * 0.12) c.copy(neve); else c.copy(rocha).lerp(rocha2, j[3]);
    cores[i * 3] = c.r; cores[i * 3 + 1] = c.g; cores[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cores, 3));
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, M('#ffffff', { vertexColors: true, flatShading: true, roughness: 1 }));
  m.position.y = alt / 2 - 1.5;
  return m;
}

function pinheiro(r) {
  const g = new THREE.Group();
  g.add(malha(cil(0.09, 0.13, 0.6, 7), MAD('#6b4a2f', { flatShading: true }), 0, 0.3, 0));
  const verdes = ['#2f6b4f', '#37795a', '#28604a'];
  const mat = M(verdes[Math.floor(r() * 3)], { flatShading: true });
  [[0.72, 1.0, 0.95], [0.56, 0.9, 1.5], [0.4, 0.8, 2.0]].forEach(([raio, h, y]) => g.add(malha(cone(raio, h, 8), mat, 0, y, 0)));
  return g;
}

function barraca() {
  const g = new THREE.Group();
  const v = [-1.25, 0, -1.2, 1.25, 0, -1.2, 0, 1.55, -1.2, -1.25, 0, 1.2, 1.25, 0, 1.2, 0, 1.55, 1.2];
  const tri = (a, b, c) => [a, b, c].flatMap(i => v.slice(i * 3, i * 3 + 3));
  const lona = new THREE.BufferGeometry();
  lona.setAttribute('position', new THREE.Float32BufferAttribute([...tri(0, 2, 5), ...tri(0, 5, 3), ...tri(1, 4, 5), ...tri(1, 5, 2), ...tri(0, 1, 2)], 3));
  lona.computeVertexNormals();
  g.add(malha(lona, M('#e07a3f', { side: THREE.DoubleSide, roughness: 1 })));
  const frente = new THREE.BufferGeometry();
  frente.setAttribute('position', new THREE.Float32BufferAttribute([...tri(3, 4, 5)], 3));
  frente.computeVertexNormals();
  g.add(malha(frente, M('#c9652f', { side: THREE.DoubleSide, roughness: 1 })));
  const portaGeo = new THREE.BufferGeometry();
  portaGeo.setAttribute('position', new THREE.Float32BufferAttribute([-0.42, 0, 1.21, 0.42, 0, 1.21, 0, 1.05, 1.21], 3));
  portaGeo.computeVertexNormals();
  g.add(new THREE.Mesh(portaGeo, M('#3a2a22', { side: THREE.DoubleSide })));
  return g;
}

function montanha() {
  const g = new THREE.Group();
  const r = rng(47);
  g.add(ceu('#3d6db3', '#ffd2a6', '#8ebf68', 190));

  const LAGO = { x: 11, z: -13, rx: 9, rz: 5.5 };
  const TELAO = [3.2, -6.7, -0.3];   // x, z e giro do telão
  const noLago = (x, z) => Math.hypot((x - LAGO.x) / LAGO.rx, (z - LAGO.z) / LAGO.rz);
  const altura = (x, z) => {
    const d = Math.hypot(x, z);
    let h = suave(5.5, 16, d) * (Math.sin(x * 0.13) * Math.cos(z * 0.11) * 1.5 + Math.sin(x * 0.31 + 1.3) * 0.45 + Math.cos(z * 0.27) * 0.45);
    h += suave(34, 80, d) * 7;
    const l = noLago(x, z);
    if (l < 1.25) h = THREE.MathUtils.lerp(-0.6, h, suave(0.85, 1.25, l));
    return h;
  };
  const geoChao = new THREE.PlaneGeometry(220, 220, 110, 110);
  geoChao.rotateX(-Math.PI / 2);
  const pc = geoChao.attributes.position;
  for (let i = 0; i < pc.count; i++) pc.setY(i, altura(pc.getX(i), pc.getZ(i)));
  geoChao.computeVertexNormals();
  g.add(malha(geoChao, M('#8ebf68', { roughness: 1, flatShading: true }), 0, 0, 0, false));

  const terra = [['#c2a676', 2.6], ['#d0b684', 2.2]];
  terra.forEach(([cor, raio], i) => {
    const c = malha(new THREE.CircleGeometry(raio, 40), M(cor, { roughness: 1 }), 0, 0.012 + i * 0.002, 0, false);
    c.rotation.x = -Math.PI / 2;
    g.add(c);
  });

  const agua = criarAgua({
    chao: { geo: geoChao, area: [LAGO.x - LAGO.rx * 1.2, LAGO.z - LAGO.rz * 1.2, LAGO.x + LAGO.rx * 1.2, LAGO.z + LAGO.rz * 1.2] }, raso: '#a9e2e0', meio: '#6cc0dc', fundo: '#4795c4',
    borda: `(1.13 - length((p - vec2(${LAGO.x}.0, ${LAGO.z}.0)) / vec2(${LAGO.rx.toFixed(1)}, ${LAGO.rz.toFixed(1)}))) * 0.9`
  });
  const lago = malha(new THREE.CircleGeometry(1, 40), agua.material, LAGO.x, -0.12, LAGO.z, false);
  lago.rotation.x = -Math.PI / 2;
  lago.scale.set(LAGO.rx * 1.15, LAGO.rz * 1.15, 1);
  g.add(lago);

  // Cordilheira
  const n = 13;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + r() * 0.25;
    const dist = 62 + r() * 28;
    const m = pico(r, 15 + r() * 12, 22 + r() * 20);
    m.position.x = Math.cos(a) * dist;
    m.position.z = Math.sin(a) * dist;
    m.rotation.y = r() * TAU;
    g.add(m);
  }

  // Pinheiros
  for (let i = 0; i < 46; i++) {
    const a = r() * TAU, d = 7.8 + r() * 26;
    const x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (noLago(x, z) < 1.3) continue;
    if (Math.hypot(x + 5.2, z + 4.2) < 2.6 || Math.hypot(x - 5.2, z + 6.2) < 2.6) continue;
    const p = pinheiro(r);
    p.position.set(x, altura(x, z) - 0.1, z);
    p.visible = Math.hypot(x - TELAO[0], z - TELAO[1]) > 3;   // nada de pinheiro atravessando o telão
    p.scale.setScalar(1.3 + r() * 1.5);
    p.rotation.y = r() * TAU;
    g.add(p);
  }

  // Pedras e flores
  const mPedra = M('#a9a8a4', { flatShading: true, roughness: 1 });
  for (let i = 0; i < 14; i++) {
    const a = r() * TAU, d = 5.9 + r() * 8;
    const x = Math.cos(a) * d, z = Math.sin(a) * d;
    const p = malha(new THREE.DodecahedronGeometry(0.18 + r() * 0.3, 0), mPedra, x, altura(x, z) + 0.08, z);
    p.scale.y = 0.6 + r() * 0.3;
    p.rotation.set(r(), r() * TAU, r());
    g.add(p);
  }
  const nFlores = 90;
  const flores = new THREE.InstancedMesh(esf(0.055, 6, 5), M('#ffffff', { roughness: 0.8 }), nFlores);
  const mtx = new THREE.Matrix4(), corFlor = new THREE.Color();
  const coresFlor = ['#ffd166', '#ef476f', '#ffffff', '#c8b6ff'];
  for (let i = 0; i < nFlores; i++) {
    const a = r() * TAU, d = 2.9 + r() * 11;
    const x = Math.cos(a) * d, z = Math.sin(a) * d;
    mtx.makeTranslation(x, altura(x, z) + 0.07, z);
    flores.setMatrixAt(i, mtx);
    flores.setColorAt(i, corFlor.set(coresFlor[i % 4]));
  }
  g.add(flores);

  // Fogueira
  const fogueira = new THREE.Group();
  fogueira.position.set(2.9, 0, -1.3);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU;
    fogueira.add(malha(new THREE.DodecahedronGeometry(0.1, 0), mPedra, Math.cos(a) * 0.42, 0.06, Math.sin(a) * 0.42));
  }
  for (let i = 0; i < 4; i++) {
    const t = malha(cil(0.045, 0.05, 0.6, 6), MAD('#5a3d28'), 0, 0.2, 0);
    t.rotation.set(0, (i / 4) * TAU, 0.95, 'YXZ');
    t.position.set(Math.cos(-(i / 4) * TAU) * 0.12, 0.2, Math.sin(-(i / 4) * TAU) * 0.12);
    fogueira.add(t);
  }
  const fg = fogo();
  fg.grupo.position.y = 0.1;
  fg.grupo.scale.setScalar(1.25);
  fogueira.add(fg.grupo);
  const fumacas = [];
  for (let i = 0; i < 5; i++) {
    const f = new THREE.Mesh(esf(0.14, 8, 6), B('#d9d2cc', { transparent: true, opacity: 0.3, depthWrite: false }));
    fogueira.add(f);
    fumacas.push(f);
  }
  g.add(fogueira);
  const luzFogo = new THREE.PointLight('#ff9a4d', 10, 10, 1.8);
  luzFogo.position.set(2.9, 0.7, -1.3);
  g.add(luzFogo);
  // Tronco para sentar perto do fogo
  const tronco = malha(cil(0.2, 0.2, 1.5, 10), MAD('#6b4a2f', { flatShading: true }), 4.2, 0.2, -1.9);
  tronco.rotation.set(Math.PI / 2, 0, -0.45);
  g.add(tronco);

  const bar = barraca();
  bar.position.set(-5.2, 0, -4.2);
  bar.rotation.y = 0.75;
  g.add(bar);
  // Mochila
  g.add(malha(caixa(0.36, 0.48, 0.24), M('#2a9d8f', { roughness: 1 }), -3.4, 0.24, -4.6));
  g.add(malha(caixa(0.3, 0.16, 0.26), M('#22857a', { roughness: 1 }), -3.4, 0.14, -4.45));

  // ── Caixa térmica (geladeira), arara (guarda-roupa), quadro de pomodoros, luneta e canteiro
  const reg = registro(g);
  const gel = caixaTermica();
  gel.grupo.position.set(-4.35, 0, -0.5);
  gel.grupo.rotation.y = Math.PI / 2;
  g.add(gel.grupo);
  const gr = araraAcampamento();
  gr.grupo.position.set(4.45, 0, 1.3);
  gr.grupo.rotation.y = -Math.PI / 2;
  g.add(gr.grupo);
  const qd = quadroDePe({ moldura: '#5c3f27', suporte: '#6b4a2f', fundo: '#e9d9b6', tinta: '#4a3526', feito: '#c8553d' }, 'troncos');
  qd.grupo.position.set(-4.0, altura(-4.0, -1.85), -1.85);
  qd.grupo.rotation.y = 1.15;
  g.add(qd.grupo);
  const lun = telescopio('#c8553d', [0.3, 2.2, -4]);
  lun.position.set(1.5, 0, -4.35);
  g.add(lun);
  const canteiro = new THREE.Group();
  canteiro.position.set(-2.7, 0, 2.5);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, d = 0.12 + (i % 3) * 0.16, h = 0.16 + (i % 4) * 0.04;
    canteiro.add(malha(cil(0.008, 0.01, h, 5), M('#4f9a55'), Math.cos(a) * d, h / 2, Math.sin(a) * d, false));
    canteiro.add(malha(esf(0.05, 8, 6), M(coresFlor[i % 4]), Math.cos(a) * d, h + 0.02, Math.sin(a) * d));
  }
  g.add(canteiro);

  reg.add({ id: 'geladeira', nome: 'Caixa térmica', pos: [-3.5, -0.5], olhar: [-5, -0.5], gesto: 'pegar', caixa: [1.0, 1.2, 1.5, -4.35, 0.6, -0.5], marca: [-4.35, 1.3, -0.5] });
  reg.add({ id: 'guarda', nome: 'Baú e arara de roupas', pos: [3.6, 1.3], olhar: [5, 1.3], gesto: 'vestir', caixa: [1.0, 1.9, 2.0, 4.5, 0.95, 1.3] });
  reg.add({ id: 'fogueira', nome: 'Assar marshmallow', pos: [2.3, -0.95], olhar: [2.9, -1.3], gesto: 'assar', prop: 'espeto', caixa: [1.1, 1.0, 1.1, 2.9, 0.5, -1.3] });
  reg.add({ id: 'tronco', nome: 'Sentar no tronco', pos: [4.2, -1.9], olhar: [2.9, -1.3], base: 'sentado', hip: 0.47, gesto: 'aquecer', redor: [[0, 0], [0.82, 0.16], [-0.82, 0.16], [1.55, 0.3]], caixa: [1.0, 0.6, 1.7, 4.2, 0.3, -1.9], marca: [4.2, 1.0, -1.9] });
  reg.add({ id: 'barraca', nome: 'Cochilar na barraca', pos: [-4.52, -3.47], rot: 0.75, base: 'chao', gesto: 'dormir', emote: ['z', '#ffffff', 1.3], caixa: [2.6, 1.6, 2.6, -5.2, 0.8, -4.2], marca: [-4.6, 1.8, -3.6] });
  reg.add({ id: 'lago', nome: 'Pescar no lago', pos: [5.9, -6.97], olhar: [11, -13], gesto: 'pescar', prop: 'vara', redor: [[0, 0], [0.82, 0.16], [-0.82, 0.16], [-1.64, 0.2]], caixa: [9, 0.8, 6, 9.5, 0, -11], marca: [6.3, 1.3, -7.4] });
  reg.add({ id: 'flores', nome: 'Colher flores', pos: [-2.28, 2.1], olhar: [-2.7, 2.5], base: 'joelhos', gesto: 'coletar', caixa: [0.9, 0.5, 0.9, -2.7, 0.25, 2.5] });
  reg.add({ id: 'luneta', nome: 'Observar os picos', pos: [1.5, -3.72], olhar: [1.5, -6], gesto: 'espiar', caixa: [0.9, 1.4, 0.9, 1.5, 0.7, -4.35] });
  const dc = instalarCantinho(g, reg, altura, 'montanha', -1.0, -5.4, 0.08, false);
  const yTelao = altura(TELAO[0], TELAO[1]);
  const tl = telao('acampamento', 3.0, altura(TELAO[0] + Math.sin(TELAO[2]) * 2.4, TELAO[1] + Math.cos(TELAO[2]) * 2.4) - yTelao);
  tl.grupo.position.set(TELAO[0], yTelao, TELAO[1]);
  tl.grupo.rotation.y = TELAO[2];
  g.add(tl.grupo);
  reg.alvos.push(tl.tela);
  const ls = lousaDePe('#6b4a2f');
  ls.grupo.position.set(-4.5, altura(-4.5, 1.25), 1.25);
  ls.grupo.rotation.y = 1.5;
  g.add(ls.grupo);
  reg.alvos.push(ls.tela);

  const disco = new THREE.Mesh(esf(8, 20, 14), B('#ffe6b8', { fog: false }));
  disco.position.set(-105, 62, 64);
  g.add(disco);
  const nuvens = [];
  for (let i = 0; i < 8; i++) {
    const nv = nuvem(r);
    const a = r() * TAU;
    nv.position.set(Math.cos(a) * 60, 26 + r() * 12, Math.sin(a) * 60);
    nv.scale.setScalar(1.4 + r() * 1.2);
    g.add(nv);
    nuvens.push(nv);
  }
  const voar = bando(g, r, 3, '#3b3a45', 11);

  g.add(new THREE.HemisphereLight('#cfdcff', '#8aa868', 1.9));
  g.add(sol('#ffe0b8', 3.2, -9, 7, 5.5));

  // Coruja: voa de pouso em pouso (o poleiro, o quadro, a barraca) e de vez em quando desce na mesa de trabalho.
  const POLEIRO = [-1.2, 4.6];
  g.add(malha(cil(0.035, 0.045, 1.0, 8), M('#6b4a30', { roughness: 0.9 }), POLEIRO[0], altura(POLEIRO[0], POLEIRO[1]) + 0.5, POLEIRO[1]));
  { const tr = malha(cil(0.025, 0.025, 0.5, 8), MAD('#7a5533', { roughness: 0.9 }), POLEIRO[0], altura(POLEIRO[0], POLEIRO[1]) + 1.0, POLEIRO[1]); tr.rotation.z = Math.PI / 2; g.add(tr); }
  const coruja = bichoCenario(g, altura, 'coruja', [[POLEIRO[0], POLEIRO[1], 12, 'parado', 1.03], [0.7, 0, 7, 'parado', 0.75], [-4.0, -1.9, 9, 'parado', 2.12], [-4.6, -3.5, 14, 'dormindo', 1.56], [-5.8, 2.5, 5, 'comendo', 0]],
    { vel: 2.0, voa: true, escala: 1.35, rot: Math.PI, brinca: { pos: [-0.5, 4.4], pet: POLEIRO, y: 1.03 } });
  reg.add({ id: 'coruja', nome: 'Brincar com a coruja', pos: [-0.5, 4.4], olhar: POLEIRO, gesto: 'aquecer', emote: ['♥', '#ff8fab', 1.1],
    redor: [[0, 0], [0.75, 0.2], [-0.75, -0.9], [0.2, -1.5]], pai: coruja.grupo, caixa: [0.45, 0.5, 0.45, 0, 0.22, 0], marca: [0, 0.62, 0] });

  return {
    grupo: g,
    pet: coruja,
    neblina: new THREE.Fog('#ffd2a6', 50, 190),
    altura,
    grav: 1,
    piso: alturaDaMalha(geoChao),   // o chão como foi desenhado, em triângulos
    objetos: reg.objetos, alvos: reg.alvos, quadro: qd, descanso: dc, telao: tl, lousa: ls, palco: { pos: [3.7, 3.8] },
    atualizar(t, dt, cam, ctx) {
      tl.animar(t);
      const em = ctx.ativos;
      gel.animar(em.has('geladeira'), dt, t);
      gr.animar(em.has('guarda'), dt, t);
      reg.animar(t, ctx.marcas, em);
      coruja.livre = !em.has('coruja');
      coruja.animar(t, dt, em.has('coruja'), ctx.emotes);
      fg.animar(t);
      luzFogo.intensity = 10 * fg.tremor(t);
      agua.animar(t);
      fumacas.forEach((f, i) => {
        const k = ((t * 0.22 + i / fumacas.length) % 1);
        f.position.set(Math.sin(k * 5 + i) * 0.18 + k * 0.5, 0.6 + k * 2.6, Math.cos(k * 4 + i) * 0.12);
        f.scale.setScalar(0.5 + k * 1.2);
        f.material.opacity = 0.2 * (1 - k) * Math.min(1, k * 6);
      });
      nuvens.forEach((nv, i) => {
        const a = Math.atan2(nv.position.z, nv.position.x) + 0.0002 * (1 + i * 0.2);
        const d = Math.hypot(nv.position.x, nv.position.z);
        nv.position.x = Math.cos(a) * d;
        nv.position.z = Math.sin(a) * d;
      });
      voar(t);
    }
  };
}

// ───────────────────────── Lua ─────────────────────────

function texturaTerra() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const x = c.getContext('2d'), r = rng(5);
  x.fillStyle = '#2b6fd6';
  x.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 26; i++) {
    x.fillStyle = i % 3 ? '#4fa565' : '#7dbb6a';
    x.beginPath();
    x.ellipse(r() * 256, 20 + r() * 88, 8 + r() * 22, 5 + r() * 13, r() * 3, 0, TAU);
    x.fill();
  }
  x.fillStyle = '#f5f8ff';
  x.fillRect(0, 0, 256, 9);
  x.fillRect(0, 120, 256, 8);
  x.globalAlpha = 0.75;
  for (let i = 0; i < 30; i++) {
    x.beginPath();
    x.ellipse(r() * 256, r() * 128, 10 + r() * 24, 2 + r() * 5, 0, 0, TAU);
    x.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function moduloLunar() {
  const g = new THREE.Group();
  const ouro = M('#e8b84a', { metalness: 0.6, roughness: 0.35, flatShading: true }), cinza = M('#d9dde3', { roughness: 0.4, metalness: 0.3, flatShading: true }), escuro = M('#3a3f4b');
  g.add(malha(cil(0.95, 1.05, 0.8, 8), ouro, 0, 1.3, 0), malha(cil(0.55, 0.78, 0.7, 8), cinza, 0, 2.05, 0), malha(cil(0.2, 0.46, 0.5, 12), escuro, 0, 0.68, 0));
  for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    g.add(haste([x * 0.7, 1.05, z * 0.7], [x * 1.5, 0.06, z * 1.5], 0.035, cinza), haste([x * 0.75, 1.55, z * 0.75], [x * 1.2, 0.5, z * 1.2], 0.025, cinza));
    g.add(malha(cil(0.22, 0.26, 0.06, 12), ouro, x * 1.5, 0.03, z * 1.5));
  }
  for (const x of [-0.16, 0.16]) g.add(haste([x, 0.08, 1.5], [x, 1.0, 1.0], 0.02, cinza));
  for (let i = 0; i < 5; i++) g.add(malha(caixa(0.32, 0.025, 0.025), cinza, 0, 0.2 + i * 0.17, 1.44 - i * 0.092));
  g.add(malha(cil(0.2, 0.2, 0.03, 16), B('#8fe9ff'), 0, 2.08, 0.66, false).rotateX(Math.PI / 2 - 0.3));
  const prato = malha(new THREE.SphereGeometry(0.34, 14, 6, 0, TAU, 0, 1.0), M('#f1f3f6', { side: THREE.DoubleSide }), 0.35, 2.75, -0.2);
  prato.rotation.set(Math.PI + 0.7, 0, 0.3);
  g.add(prato, malha(cil(0.015, 0.015, 0.4, 6), escuro, 0.35, 2.55, -0.2));
  const luz = malha(esf(0.06, 8, 6), B('#ff5a4d'), -0.3, 2.47, 0, false);
  g.add(luz);
  return { grupo: g, luz };
}

function jipeLunar() {
  const g = new THREE.Group();
  const casco = M('#f1f3f6', { roughness: 0.4 }), escuro = M('#3a3f4b'), laranja = M('#ff7a3d', { roughness: 0.5 });
  g.add(malha(caixa(1.0, 0.12, 1.6), casco, 0, 0.34, 0.05), malha(caixa(1.04, 0.05, 0.2), laranja, 0, 0.36, 0.78));
  const rodas = [];
  for (const [x, z] of [[0.6, 0.6], [-0.6, 0.6], [0.6, -0.5], [-0.6, -0.5]]) {
    const roda = new THREE.Group();
    roda.position.set(x, 0.24, z);
    roda.add(gira(malha(cil(0.24, 0.24, 0.16, 12), escuro), 0, 0, Math.PI / 2), gira(malha(cil(0.1, 0.1, 0.17, 6), laranja), 0, 0, Math.PI / 2));
    g.add(roda);
    rodas.push(roda);
  }
  g.add(malha(caixa(0.5, 0.16, 0.44), laranja, 0, 0.48, -0.03), malha(caixa(0.5, 0.42, 0.08), laranja, 0, 0.72, -0.29));
  g.add(haste([0, 0.4, 0.55], [0, 0.82, 0.36], 0.02, escuro));
  const volante = malha(new THREE.TorusGeometry(0.12, 0.022, 6, 16), escuro, 0, 0.84, 0.35);
  volante.rotation.x = -0.42;
  g.add(volante);
  // Mastro com uma câmera de dois olhos e painel solar atrás
  g.add(malha(cil(0.02, 0.02, 0.75, 6), escuro, 0.36, 0.77, 0.7), malha(caixa(0.26, 0.13, 0.13), casco, 0.36, 1.19, 0.7));
  for (const x of [0.3, 0.42]) g.add(gira(malha(cil(0.04, 0.04, 0.03, 10), B('#2b3a55'), x, 1.19, 0.775, false), Math.PI / 2));
  g.add(gira(malha(caixa(0.95, 0.03, 0.5), M('#2f55c9', { roughness: 0.25, metalness: 0.5 }), 0, 0.82, -0.72), 0.35), malha(cil(0.02, 0.02, 0.4, 6), escuro, 0, 0.58, -0.66));
  const antena = malha(cil(0.008, 0.008, 0.8, 5), escuro, -0.4, 0.8, -0.3);
  g.add(antena, malha(esf(0.035, 8, 6), B('#7ef0ff'), -0.4, 1.22, -0.3, false));
  return { grupo: g, rodas };
}

function lua() {
  const g = new THREE.Group();
  const r = rng(71);
  g.add(ceu('#04050d', '#0a0e22', '#1a1c27'));

  // Estrelas em duas camadas, uma delas piscando
  const estrelas = [0, 1].map(k => {
    const n = k ? 260 : 620, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const a = r() * TAU, y = -0.12 + r() * 1.1, h = Math.sqrt(Math.max(0, 1 - Math.min(1, y) ** 2));
      pos.set([Math.cos(a) * h * 150, Math.min(1, y) * 150, Math.sin(a) * h * 150], i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const p = new THREE.Points(geo, new THREE.PointsMaterial({ color: k ? '#bcd4ff' : '#ffffff', size: k ? 2.6 : 1.7, sizeAttenuation: false, fog: false, transparent: true, depthWrite: false }));
    p.frustumCulled = false;
    g.add(p);
    return p;
  });

  // Chão: plano perto da mesa, ondulado ao longe
  const altura = (x, z) => {
    const d = Math.hypot(x, z);
    return suave(10.5, 24, d) * (Math.sin(x * 0.16 + 1) * Math.cos(z * 0.13) * 1.3 + Math.sin(x * 0.37) * 0.35 + Math.cos(z * 0.31 + 2) * 0.35) + suave(42, 85, d) * 5;
  };
  const geoChao = new THREE.PlaneGeometry(220, 220, 110, 110);
  geoChao.rotateX(-Math.PI / 2);
  const pc = geoChao.attributes.position;
  for (let i = 0; i < pc.count; i++) pc.setY(i, altura(pc.getX(i), pc.getZ(i)));
  geoChao.computeVertexNormals();
  g.add(malha(geoChao, M('#b4b8c4', { roughness: 1, flatShading: true }), 0, 0, 0, false));

  // Plataforma da mesa, com luzes em volta
  [['#8d95a3', 2.62], ['#cfd4dd', 2.44], ['#aeb5c2', 1.15]].forEach(([cor, raio], i) => {
    const c = malha(new THREE.CircleGeometry(raio, 48), M(cor, { roughness: 0.5, metalness: 0.3 }), 0, 0.008 + i * 0.002, 0, false);
    c.rotation.x = -Math.PI / 2;
    g.add(c);
  });
  const luzes = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    const l = malha(cil(0.05, 0.05, 0.02, 8), B('#7ef0ff'), Math.cos(a) * 2.53, 0.02, Math.sin(a) * 2.53, false);
    g.add(l);
    luzes.push(l);
  }

  // Crateras (a maior serve para pular)
  const mBorda = M('#c4c8d3', { roughness: 1, flatShading: true }), mFundo = M('#989caa', { roughness: 1 });
  const CRATERA = [2.4, -7.2, 2.0];
  for (const [x, z, raio] of [CRATERA, [-2.6, 4.6, 0.9], [5.6, 3.6, 1.2], [-7.2, 2.6, 1.4], [7.6, -6.2, 1.1], [-1.6, -9.4, 0.8], [-9, -2, 1.0], [9, 0.6, 0.9], [0.6, 7.2, 1.3], [-12, -9, 2.4], [13, 7, 2.2], [-6, 10, 1.8]]) {
    const y = altura(x, z);
    const borda = malha(new THREE.TorusGeometry(raio, raio * 0.15, 6, 20), mBorda, x, y, z);
    borda.rotation.x = Math.PI / 2;
    borda.scale.z = 0.45;
    const fundo = malha(new THREE.CircleGeometry(raio * 0.98, 24), mFundo, x, y + 0.012, z, false);
    fundo.rotation.x = -Math.PI / 2;
    g.add(borda, fundo);
  }

  // Pedras soltas, longe dos caminhos
  const mPedra = M('#8f93a3', { flatShading: true, roughness: 1 });
  for (let i = 0; i < 26; i++) {
    const a = r() * TAU, d = 10.5 + r() * 22;
    const x = Math.cos(a) * d, z = Math.sin(a) * d;
    const p = malha(new THREE.DodecahedronGeometry(0.25 + r() * 0.7, 0), mPedra, x, altura(x, z) + 0.1, z);
    p.scale.y = 0.55 + r() * 0.4;
    p.rotation.set(r(), r() * TAU, r());
    g.add(p);
  }
  // Serras no horizonte
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * TAU + r() * 0.3, d = 72 + r() * 24, h = 9 + r() * 12;
    const m = malha(new THREE.ConeGeometry(16 + r() * 12, h, 7, 1), M('#9a9eae', { flatShading: true, roughness: 1 }), Math.cos(a) * d, h / 2 + 3, Math.sin(a) * d, false);
    m.rotation.y = r() * TAU;
    g.add(m);
  }

  // Terra no céu
  const terra = new THREE.Mesh(esf(22, 48, 28), M('#ffffff', { map: texturaTerra(), roughness: 0.75, emissive: '#1d4a8f', emissiveIntensity: 0.55, fog: false }));
  terra.position.set(-58, 54, -118);
  terra.rotation.z = 0.4;
  g.add(terra);
  const halo = new THREE.Mesh(esf(23.8, 32, 20), B('#6fb7ff', { transparent: true, opacity: 0.2, side: THREE.BackSide, depthWrite: false, fog: false }));
  halo.position.copy(terra.position);
  g.add(halo);

  // Satélite passando
  const sat = new THREE.Group();
  sat.add(malha(caixa(0.5, 0.5, 0.8), M('#e8b84a', { metalness: 0.6, roughness: 0.35 }), 0, 0, 0, false));
  for (const x of [-0.95, 0.95]) sat.add(malha(caixa(1.2, 0.04, 0.6), M('#2f55c9', { metalness: 0.5, roughness: 0.3 }), x, 0, 0, false));
  g.add(sat);

  // Módulo lunar, bandeira, pedras, jipe e luneta
  const mod = moduloLunar();
  mod.grupo.position.set(-6.8, 0, -6.2);
  mod.grupo.rotation.y = 0.7;
  g.add(mod.grupo);

  const band = new THREE.Group();
  band.position.set(0.2, 0, -4.6);
  const prata = M('#d9dde3', { metalness: 0.6, roughness: 0.3 });
  band.add(malha(cil(0.02, 0.02, 1.95, 8), prata, 0, 0.975, 0), gira(malha(cil(0.012, 0.012, 0.74, 6), prata, 0.36, 1.9, 0), 0, 0, Math.PI / 2));
  const pano = new THREE.Group();
  pano.position.set(0.02, 1.66, 0);
  pano.add(malha(caixa(0.7, 0.46, 0.012), M('#fff6e6', { roughness: 1 }), 0.36, 0, 0));
  pano.add(gira(malha(cil(0.13, 0.13, 0.02, 20), M('#e5533d'), 0.36, -0.02, 0, false), Math.PI / 2), malha(caixa(0.1, 0.05, 0.022), M('#3f9b4b'), 0.36, 0.12, 0, false));
  band.add(pano);
  g.add(band);

  const pedras = new THREE.Group();
  pedras.position.set(2.0, 0, -4.3);
  [[0, 0, 0.24], [0.34, 0.12, 0.15], [-0.3, 0.16, 0.13], [0.1, -0.3, 0.11]].forEach(([x, z, s], i) => {
    const p = malha(new THREE.DodecahedronGeometry(s, 0), mPedra, x, s * 0.6, z);
    p.rotation.set(i, i * 2, i * 0.7);
    pedras.add(p);
  });
  const cristais = [[0.16, 0.2, '#7ef0ff'], [-0.12, -0.14, '#c8b6ff'], [0.3, -0.12, '#7ef0ff']].map(([x, z, cor], i) => {
    const c = malha(cone(0.05, 0.24, 5), M(cor, { emissive: cor, emissiveIntensity: 0.9, roughness: 0.2 }), x, 0.12, z);
    c.userData.halo = { cor, raio: 0.55, forca: 0.3 };
    c.rotation.set(0.2 - i * 0.2, i, 0.25 * (i - 1));
    pedras.add(c);
    return c;
  });
  g.add(pedras);

  const jipe = jipeLunar();
  jipe.grupo.position.set(3.9, 0, -3.0);
  jipe.grupo.rotation.y = -0.6;
  g.add(jipe.grupo);

  const lun = telescopio('#f1f3f6', [-55.6, 55, -120]);
  lun.position.set(-4.4, 0, -0.2);
  g.add(lun);

  // Máquina de snacks, cápsula de trajes e quadro holográfico
  const reg = registro(g);
  const gel = maquinaSnacks();
  gel.grupo.position.set(-3.9, 0, -2.4);
  gel.grupo.rotation.y = 1.02;
  g.add(gel.grupo);
  const gr = capsulaTrajes();
  gr.grupo.position.set(4.5, 0, -0.5);
  gr.grupo.rotation.y = -Math.PI / 2;
  g.add(gr.grupo);
  const qd = quadroDePe({ moldura: '#5b6472', suporte: '#8d95a3', fundo: '#0e2238', tinta: '#8fe9ff', feito: '#ff7a3d', luz: true }, 'holo');
  qd.grupo.position.set(-4.0, 0, 2.3);
  qd.grupo.rotation.y = 1.75;
  g.add(qd.grupo);

  reg.add({ id: 'geladeira', nome: 'Máquina de snacks', pos: [-3.18, -1.96], olhar: [-3.9, -2.4], gesto: 'pegar', caixa: [1.2, 2.0, 1.2, -3.9, 1.0, -2.4] });
  reg.add({ id: 'guarda', nome: 'Cápsula de trajes', pos: [3.5, -0.5], olhar: [5, -0.5], gesto: 'vestir', caixa: [1.5, 2.3, 1.4, 4.5, 1.15, -0.5] });
  reg.add({ id: 'bandeira', nome: 'Saudar a bandeira', pos: [0.45, -3.8], olhar: [0.45, -6], gesto: 'saudar', caixa: [1.0, 2.0, 0.5, 0.5, 1.0, -4.6] });
  reg.add({ id: 'pedras', nome: 'Coletar pedras lunares', pos: [1.72, -3.72], olhar: [2.0, -4.3], base: 'joelhos', gesto: 'coletar', caixa: [1.0, 0.6, 0.9, 2.0, 0.3, -4.3] });
  reg.add({ id: 'jipe', nome: 'Dirigir o jipe lunar', pos: [3.9, -3.0], rot: -0.6, chegada: [3.28, -3.42], base: 'sentado', hip: 0.62, gesto: 'dirigir', redor: [[0, 0], [0.82, 0.16], [-0.82, 0.16], [-1.64, 0.16]], caixa: [1.5, 1.3, 1.5, 3.9, 0.65, -3.0], marca: [3.9, 1.65, -3.0] });
  reg.add({ id: 'luneta', nome: 'Olhar a Terra pela luneta', pos: [-4.09, 0.46], olhar: [-5.6, -2.7], gesto: 'espiar', caixa: [0.9, 1.5, 0.9, -4.4, 0.75, -0.2] });
  reg.add({ id: 'cratera', nome: 'Pular na cratera', pos: [CRATERA[0], CRATERA[1]], rot: 0, gesto: 'pular', caixa: [3.4, 0.5, 3.4, CRATERA[0], 0.1, CRATERA[1]], marca: [CRATERA[0], 0.9, CRATERA[1]] });
  reg.add({ id: 'modulo', nome: 'Acenar para a Terra', pos: [-5.0, -4.6], olhar: [-10, -15], gesto: 'acenar', caixa: [2.6, 3.0, 2.6, -6.8, 1.5, -6.2], marca: [-6.8, 3.4, -6.2] });
  const dc = instalarCantinho(g, reg, altura, 'lua', -2.6, -6.2, 0.39, false);
  const tl = telao('lua', 3.0);
  tl.grupo.position.set(-6.3, 0, -2.2);
  tl.grupo.rotation.y = 0.95;
  g.add(tl.grupo);
  reg.alvos.push(tl.tela);
  const ls = lousaDePe('#d9dde3');
  ls.grupo.position.set(4.6, 0, 1.3);
  ls.grupo.rotation.y = -1.5;
  g.add(ls.grupo);
  reg.alvos.push(ls.tela);

  g.add(new THREE.HemisphereLight('#b9c6ff', '#4a4d5c', 1.2));
  g.add(sol('#fff7ea', 3.3, 7, 9, 5));
  // Luz azul vinda da Terra no lado da sombra e luz quente junto do módulo: quebram o cinza.
  const luzTerra = new THREE.DirectionalLight('#5f9bff', 0.9);
  luzTerra.position.set(-58, 54, -118);
  g.add(luzTerra);
  const luzModulo = new THREE.PointLight('#ffc27a', 14, 11, 1.7);
  luzModulo.position.set(-5.6, 1.5, -4.9);
  g.add(luzModulo);

  // Laika: passeia de capacete pela superfície e, de vez em quando, sai flutuando para o espaço.
  const laika = bichoCenario(g, altura, 'laika', [[-1.2, 4.6, 6, 'parado'], [1.5, 4.8, 0], [5.8, 2.8, 5, 'comendo'], [2.5, 6.5, 0], [0, 6.2, 10, 'parado', 3.2], [-2.0, 6.5, 0], [-3.4, 4.2, 6, 'parado']],
    { vel: 0.8, vy: 0.7, flutua: true, escala: 1.15, brinca: { pos: [0.3, 4.3], pet: [-0.6, 4.5] } });
  reg.add({ id: 'laika', nome: 'Brincar com a Laika', pos: [0.3, 4.3], olhar: [-0.6, 4.5], base: 'joelhos', gesto: 'carinho', emote: ['♥', '#ff8fab', 1.1],
    redor: [[0, 0], [0.75, -0.55], [-0.75, -0.55], [0, -1.3]], pai: laika.grupo, caixa: [0.5, 0.5, 0.5, 0, 0.25, 0], marca: [0, 0.7, 0] });

  return {
    grupo: g,
    pet: laika,
    neblina: null,
    altura,
    grav: 0.4,
    piso: alturaDaMalha(geoChao),   // o chão como foi desenhado, em triângulos
    objetos: reg.objetos, alvos: reg.alvos, quadro: qd, descanso: dc, telao: tl, lousa: ls, palco: { pos: [3.3, 2.6] },
    atualizar(t, dt, cam, ctx) {
      tl.animar(t);
      const em = ctx.ativos;
      gel.animar(em.has('geladeira'), dt, t);
      gr.animar(em.has('guarda'), dt, t);
      reg.animar(t, ctx.marcas, em);
      laika.livre = !em.has('laika');
      laika.animar(t, dt, em.has('laika'), ctx.emotes);
      estrelas[1].material.opacity = 0.55 + Math.sin(t * 1.7) * 0.4;
      terra.rotation.y = t * 0.02;
      const a = t * 0.05;
      sat.position.set(Math.cos(a) * 34, 24 + Math.sin(a * 2) * 3, Math.sin(a) * 34);
      sat.rotation.set(t * 0.2, -a, 0.4);
      mod.luz.visible = (t % 1.6) < 0.8;
      luzes.forEach((l, i) => l.material.color.setHSL(0.52, 0.9, 0.5 + 0.25 * Math.sin(t * 2 - i * 0.52)));
      pano.rotation.y = Math.sin(t * 0.8) * 0.05;
      cristais.forEach((c, i) => { c.material.emissiveIntensity = 0.7 + Math.sin(t * 2.3 + i * 2) * 0.4; });
      if (em.has('jipe')) {
        jipe.rodas.forEach(w => { w.rotation.x += dt * 5; });
        jipe.grupo.position.y = Math.abs(Math.sin(t * 7)) * 0.012;
      } else jipe.grupo.position.y = 0;
    }
  };
}

// ───────────────────────── Japão ─────────────────────────

function cerejeira(r, casca, rosas) {
  const g = new THREE.Group();
  g.add(gira(malha(cil(0.09, 0.15, 1.3, 7), casca, 0, 0.65, 0), 0, 0, 0.08));
  for (const p of [[-0.55, 1.75, 0.1], [0.5, 1.9, -0.2], [0.05, 2.0, 0.45]]) g.add(haste([0.08, 1.2, 0], p, 0.045, casca));
  const k = Math.floor(r() * 3);
  [[0, 2.45, 0, 0.95], [-0.75, 2.0, 0.15, 0.7], [0.7, 2.15, -0.25, 0.75], [0.1, 2.1, 0.65, 0.62], [-0.15, 2.05, -0.6, 0.6]].forEach(([x, y, z, s], i) => {
    const m = malha(new THREE.IcosahedronGeometry(s, 1), rosas[(i + k) % 3], x, y, z);
    m.scale.y = 0.72;
    g.add(m);
  });
  return g;
}

// Portal vermelho de santuário. Origem no chão, vão de 2,3 m e 3,2 m de altura.
function torii() {
  const g = new THREE.Group();
  const verm = M('#d2372b', { roughness: 0.6 }), preto = M('#26211f', { roughness: 0.7 });
  for (const s of [-1, 1]) {
    g.add(gira(malha(cil(0.11, 0.13, 3.0, 14), verm, s * 1.15, 1.5, 0), 0, 0, s * 0.035));
    g.add(malha(cil(0.17, 0.19, 0.3, 14), preto, s * 1.2, 0.15, 0));
  }
  g.add(malha(caixa(2.9, 0.16, 0.2), verm, 0, 2.3, 0), malha(caixa(0.22, 0.42, 0.14), verm, 0, 2.6, 0), malha(caixa(3.3, 0.2, 0.26), verm, 0, 2.92, 0));
  g.add(malha(caixa(2.2, 0.14, 0.34), preto, 0, 3.09, 0));
  for (const s of [-1, 1]) g.add(gira(malha(caixa(0.95, 0.14, 0.34), preto, s * 1.5, 3.14, 0), 0, 0, s * 0.13));
  return g;
}

function pagode() {
  const g = new THREE.Group();
  const parede = M('#f1e6d2'), verm = M('#b8342a'), telha = M('#3a4a4f', { flatShading: true });
  g.add(malha(caixa(3.4, 0.4, 3.4), M('#9a948a'), 0, 0.2, 0));
  let y = 0.4;
  for (let i = 0; i < 5; i++) {
    const w = 2.4 - i * 0.34, h = 1.0 - i * 0.06;
    g.add(malha(caixa(w, h, w), i % 2 ? parede : verm, 0, y + h / 2, 0));
    g.add(gira(malha(new THREE.ConeGeometry(w * 1.15, 0.55, 4), telha, 0, y + h + 0.27, 0), 0, Math.PI / 4));
    y += h + 0.38;
  }
  g.add(malha(cil(0.04, 0.07, 1.4, 8), M('#e8c35a', { metalness: 0.6, roughness: 0.3 }), 0, y + 0.6, 0));
  return g;
}

function lanternaPedra(luz) {
  const g = new THREE.Group();
  const pedra = M('#a7a59c', { flatShading: true, roughness: 1 });
  g.add(malha(cil(0.24, 0.3, 0.14, 6), pedra, 0, 0.07, 0), malha(cil(0.09, 0.11, 0.62, 6), pedra, 0, 0.45, 0), malha(cil(0.24, 0.14, 0.1, 6), pedra, 0, 0.81, 0));
  g.add(malha(caixa(0.26, 0.24, 0.26), luz, 0, 0.98, 0, false));
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(malha(caixa(0.05, 0.26, 0.05), pedra, x * 0.13, 0.98, z * 0.13));
  g.add(malha(cone(0.36, 0.22, 6), pedra, 0, 1.21, 0), malha(esf(0.06, 8, 6), pedra, 0, 1.35, 0));
  return g;
}

// Ponte em arco, ao longo de Z, com o meio mais alto.
function ponteArco(comp) {
  const g = new THREE.Group();
  const verm = M('#c8372d', { roughness: 0.6 }), mad = MAD('#7a4e31');
  const n = 11, alt = 0.9, y = k => Math.sin(k * Math.PI) * alt;
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n;
    const p = malha(caixa(1.3, 0.07, comp / n + 0.03), mad, 0, y(k) + 0.1, (k - 0.5) * comp);
    p.rotation.x = -Math.atan(Math.cos(k * Math.PI) * Math.PI * alt / comp);
    g.add(p);
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i <= 4; i++) g.add(malha(cil(0.045, 0.045, 0.75, 8), verm, s * 0.62, y(i / 4) + 0.45, (i / 4 - 0.5) * comp));
    for (let i = 0; i < 8; i++) { const a = i / 8, b = (i + 1) / 8; g.add(haste([s * 0.62, y(a) + 0.78, (a - 0.5) * comp], [s * 0.62, y(b) + 0.78, (b - 0.5) * comp], 0.035, verm)); }
  }
  return g;
}

function carpa(cor, cor2) {
  const g = new THREE.Group(), m = M(cor, { roughness: 0.4 });
  const c = malha(esf(0.1, 10, 8), m, 0, 0, 0, false);
  c.scale.set(0.55, 0.45, 1.6);
  const mancha = malha(esf(0.06, 8, 6), M(cor2, { roughness: 0.4 }), 0, 0.022, 0.03, false);
  mancha.scale.set(0.75, 0.5, 1.2);
  const cauda = malha(cone(0.06, 0.14, 6), m, 0, 0, -0.2, false);
  cauda.rotation.x = Math.PI / 2;
  cauda.scale.x = 0.3;
  g.add(c, mancha, cauda);
  g.userData.cauda = cauda;
  return g;
}

// Máquina de bebidas de rua (a geladeira do Japão), com lanterna de papel. Frente para +Z.
function maquinaBebidas() {
  const g = new THREE.Group();
  const verm = M('#d2372b', { roughness: 0.4 }), branco = M('#f5f1e8', { roughness: 0.4 }), preto = M('#26211f');
  g.add(malha(caixa(0.95, 1.85, 0.7), verm, 0, 0.925, 0), malha(caixa(0.99, 0.06, 0.74), preto, 0, 0.03, 0));
  const vitrine = B('#fff6dc');
  g.add(malha(caixa(0.78, 0.82, 0.02), vitrine, 0, 1.3, 0.352, false));
  const latas = ['#e5533d', '#f4d35e', '#2a9d8f', '#4a90d9', '#ffffff', '#ff8fab'].map(c => M(c, { roughness: 0.35 }));
  for (let l = 0; l < 3; l++) {
    g.add(malha(caixa(0.78, 0.02, 0.05), branco, 0, 1.0 + l * 0.27, 0.37, false));
    for (let i = 0; i < 5; i++) g.add(malha(cil(0.045, 0.045, 0.16, 10), latas[(i + l * 2) % 6], -0.3 + i * 0.15, 1.09 + l * 0.27, 0.375, false));
  }
  g.add(malha(caixa(0.3, 0.1, 0.02), preto, 0.2, 0.74, 0.352, false), malha(caixa(0.6, 0.2, 0.03), preto, 0, 0.3, 0.345, false));
  const aba = new THREE.Group();
  aba.position.set(0, 0.4, 0.365);
  aba.add(malha(caixa(0.62, 0.2, 0.025), branco, 0, -0.1, 0));
  g.add(aba);
  g.add(gira(malha(caixa(1.15, 0.05, 0.95), M('#3a4a4f'), 0, 1.93, 0.08), 0.12));
  g.add(gira(malha(cil(0.015, 0.015, 0.3, 5), preto, -0.55, 1.86, 0.3), 0, 0, Math.PI / 2), malha(cil(0.012, 0.012, 0.1, 5), preto, -0.66, 1.81, 0.3, false));
  const lan = new THREE.Group();
  lan.position.set(-0.66, 1.76, 0.3);
  const papel = malha(esf(0.13, 12, 10), acesa('#b83a22', { meia: 0.13, aros: 7, claro: '#ffb347', quente: '#e8351c', emissiveIntensity: 1 }), 0, -0.19, 0, false);
  papel.scale.y = 1.25;
  lan.add(papel, malha(cil(0.07, 0.07, 0.03, 10), preto, 0, -0.03, 0, false), malha(cil(0.07, 0.07, 0.03, 10), preto, 0, -0.35, 0, false));
  g.add(lan);
  let ab = 0;
  return {
    grupo: g,
    animar(aberto, dt, t) {
      ab = mover(ab, aberto ? 1 : 0, dt);
      aba.rotation.x = -ab * 1.3;
      vitrine.color.setHSL(0.12, 0.9, 0.9 + ab * 0.04 + Math.sin(t * 3) * 0.015);
      lan.rotation.z = Math.sin(t * 1.3) * 0.07;
    }
  };
}

// Cômoda de gavetas (tansu) e cabide com um quimono (o guarda-roupa do Japão). Frente para +Z.
function tansuQuimonos() {
  const g = new THREE.Group();
  const mad = MAD('#5a3a28', { roughness: 0.6 }), frente = MAD('#6e4a34', { roughness: 0.6 }), ferro = M('#26211f', { metalness: 0.5, roughness: 0.5 });
  g.add(malha(caixa(1.0, 0.95, 0.5), mad, -0.42, 0.475, -0.05));
  const gavetas = [];
  for (let i = 0; i < 3; i++) {
    const d = new THREE.Group();
    d.position.set(-0.42, 0.18 + i * 0.29, 0.2);
    d.add(malha(caixa(0.9, 0.24, 0.04), frente, 0, 0, 0), malha(caixa(0.2, 0.03, 0.03), ferro, 0, 0, 0.03, false));
    if (i === 2) d.add(malha(caixa(0.84, 0.18, 0.4), mad, 0, -0.01, -0.21, false), malha(caixa(0.7, 0.04, 0.3), M('#f2b5c4', { roughness: 1 }), 0, 0.09, -0.2, false));
    g.add(d);
    gavetas.push(d);
  }
  for (const x of [0.2, 1.02]) g.add(malha(cil(0.028, 0.035, 1.75, 8), ferro, x, 0.875, -0.2), malha(caixa(0.07, 0.05, 0.5), ferro, x, 0.025, -0.2));
  g.add(gira(malha(cil(0.026, 0.026, 1.0, 8), ferro, 0.61, 1.7, -0.2), 0, 0, Math.PI / 2));
  const seda = M('#c8372d', { roughness: 1 });
  g.add(malha(caixa(0.5, 0.95, 0.05), seda, 0.61, 1.12, -0.2), malha(caixa(0.78, 0.36, 0.05), seda, 0.61, 1.5, -0.2));
  g.add(malha(caixa(0.52, 0.14, 0.07), M('#e8c35a', { roughness: 0.6 }), 0.61, 1.2, -0.2), malha(caixa(0.08, 0.5, 0.06), M('#fbf7ef', { roughness: 1 }), 0.61, 1.45, -0.19, false));
  let ab = 0;
  return { grupo: g, animar(aberto, dt) { ab = mover(ab, aberto ? 1 : 0, dt); gavetas[2].position.z = 0.2 + ab * 0.3; } };
}

function japao() {
  const g = new THREE.Group();
  const r = rng(88);
  g.add(ceu('#6fa8dc', '#ffd6de', '#9cc47a', 190));

  const LAGO = { x: 11, z: -13, rx: 9, rz: 5.5 };
  const TELAO = [2.4, -7.4, -0.3];
  // Onde a pessoa fica à beira do lago. O caminho da mesa até lá precisa ficar livre de árvores e pedras.
  const BEIRA = [7.6, -7.6];
  const noCaminho = (x, z) => {
    const k = Math.min(1, Math.max(0, (x * BEIRA[0] + z * BEIRA[1]) / (BEIRA[0] * BEIRA[0] + BEIRA[1] * BEIRA[1])));
    return Math.hypot(x - BEIRA[0] * k, z - BEIRA[1] * k) < 2.2;
  };
  const noLago = (x, z) => Math.hypot((x - LAGO.x) / LAGO.rx, (z - LAGO.z) / LAGO.rz);
  const altura = (x, z) => {
    const d = Math.hypot(x, z);
    let h = suave(5.5, 16, d) * (Math.sin(x * 0.13) * Math.cos(z * 0.11) * 1.2 + Math.sin(x * 0.31 + 1.3) * 0.35 + Math.cos(z * 0.27) * 0.35);
    h += suave(34, 80, d) * 6;
    const l = noLago(x, z);
    if (l < 1.25) h = THREE.MathUtils.lerp(-0.6, h, suave(0.85, 1.25, l));
    return h;
  };
  const geoChao = new THREE.PlaneGeometry(220, 220, 110, 110);
  geoChao.rotateX(-Math.PI / 2);
  const pc = geoChao.attributes.position;
  for (let i = 0; i < pc.count; i++) pc.setY(i, altura(pc.getX(i), pc.getZ(i)));
  geoChao.computeVertexNormals();
  g.add(malha(geoChao, M('#9cc47a', { roughness: 1, flatShading: true }), 0, 0, 0, false));

  // Jardim zen em volta da mesa: cascalho claro com os riscos do ancinho, e um caminho de pedras.
  [['#ddd4bd', 2.75], ['#ece5d3', 2.6]].forEach(([cor, raio], i) => g.add(gira(malha(new THREE.CircleGeometry(raio, 48), M(cor, { roughness: 1 }), 0, 0.012 + i * 0.002, 0, false), -Math.PI / 2)));
  const risco = M('#d3c9ae', { roughness: 1 });
  for (const raio of [1.9, 2.15, 2.4]) g.add(gira(malha(new THREE.RingGeometry(raio, raio + 0.035, 56), risco, 0, 0.017, 0, false), -Math.PI / 2));
  const mPedra = M('#a7a59c', { flatShading: true, roughness: 1 });
  for (let i = 0; i < 7; i++) {
    const z = 3.3 + i * 0.85, x = Math.sin(i * 1.7) * 0.28;
    const p = malha(cil(0.3 + r() * 0.08, 0.33, 0.06, 9), mPedra, x, altura(x, z) + 0.03, z, false);
    p.rotation.y = r() * TAU;
    g.add(p);
  }

  const agua = criarAgua({
    chao: { geo: geoChao, area: [LAGO.x - LAGO.rx * 1.2, LAGO.z - LAGO.rz * 1.2, LAGO.x + LAGO.rx * 1.2, LAGO.z + LAGO.rz * 1.2] }, raso: '#b5e4d8', meio: '#74c3cf', fundo: '#4a97b4',
    borda: `(1.13 - length((p - vec2(${LAGO.x}.0, ${LAGO.z}.0)) / vec2(${LAGO.rx.toFixed(1)}, ${LAGO.rz.toFixed(1)}))) * 0.9`
  });
  const lago = malha(new THREE.CircleGeometry(1, 40), agua.material, LAGO.x, -0.12, LAGO.z, false);
  lago.rotation.x = -Math.PI / 2;
  lago.scale.set(LAGO.rx * 1.15, LAGO.rz * 1.15, 1);
  g.add(lago);
  // Vitórias-régias
  const mFolha = M('#4f9a55', { roughness: 0.8 }), mLotus = M('#f7b7c8', { roughness: 0.7 });
  for (let i = 0; i < 9; i++) {
    const a = r() * TAU, d = 0.25 + r() * 0.5;
    const x = LAGO.x + Math.cos(a) * d * LAGO.rx, z = LAGO.z + Math.sin(a) * d * LAGO.rz;
    g.add(gira(malha(new THREE.CircleGeometry(0.22 + r() * 0.12, 10, 0.4, TAU - 0.8), mFolha, x, -0.1, z, false), -Math.PI / 2, 0, r() * TAU));
    if (i % 3 === 0) g.add(malha(esf(0.07, 8, 6), mLotus, x, -0.06, z, false));
  }
  // Torii dentro d'água e ponte em arco
  const portal = torii();
  portal.position.set(12, -0.45, -11.5);
  portal.rotation.y = -0.8;
  portal.scale.setScalar(1.7);
  g.add(portal);
  const ponte = ponteArco(6.6);
  ponte.position.set(3.2, -0.2, -13);
  g.add(ponte);
  // Carpas
  const carpas = [['#f28b30', '#ffffff'], ['#ffffff', '#e5533d'], ['#e5533d', '#ffffff'], ['#f4d35e', '#f28b30'], ['#ffffff', '#26211f']].map(([a, b], i) => {
    const c = carpa(a, b);
    g.add(c);
    return { c, cx: 7.6 + (i % 2) * 1.3, cz: -9.9 - (i % 3) * 0.7, rx: 0.9 + i * 0.22, rz: 0.5 + i * 0.12, vel: (0.5 + i * 0.09) * (i % 2 ? 1 : -1), fase: i * 1.7 };
  });

  // Monte Fuji, morros e pagode
  const perfil = [[0, 40], [4, 39.6], [7, 36], [13, 26], [22, 14], [34, 5], [50, 0]].map(([x, y]) => new THREE.Vector2(x, y));
  const geoFuji = new THREE.LatheGeometry(perfil, 30);
  const pf = geoFuji.attributes.position, coresFuji = new Float32Array(pf.count * 3);
  const neve = new THREE.Color('#ffffff'), rocha = new THREE.Color('#7d8fb8'), pe = new THREE.Color('#9fb3c9'), cf = new THREE.Color();
  for (let i = 0; i < pf.count; i++) {
    const y = pf.getY(i), a = Math.atan2(pf.getZ(i), pf.getX(i));
    if (y > 27 + Math.sin(a * 7) * 2.5) cf.copy(neve); else cf.copy(pe).lerp(rocha, Math.min(1, y / 22));
    coresFuji[i * 3] = cf.r; coresFuji[i * 3 + 1] = cf.g; coresFuji[i * 3 + 2] = cf.b;
  }
  geoFuji.setAttribute('color', new THREE.BufferAttribute(coresFuji, 3));
  const fuji = new THREE.Mesh(geoFuji, M('#ffffff', { vertexColors: true, roughness: 1, fog: false, side: THREE.DoubleSide }));
  fuji.position.set(-14, 2, -128);
  g.add(fuji);
  const mMorro = M('#7fae7a', { flatShading: true, roughness: 1 });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + r() * 0.3, d = 58 + r() * 18;
    const m = malha(esf(1, 12, 8), mMorro, Math.cos(a) * d, 3, Math.sin(a) * d, false);
    m.scale.set(16 + r() * 10, 6 + r() * 6, 16 + r() * 10);
    // Na direção do Fuji os morros ficam baixos, para não esconder a montanha.
    if (Math.abs(Math.atan2(Math.sin(a - 4.6), Math.cos(a - 4.6))) < 0.75) m.scale.y = 2.2;
    g.add(m);
  }
  const pag = pagode();
  pag.position.set(-13, altura(-13, -19) - 0.1, -19);
  pag.rotation.y = 0.5;
  pag.scale.setScalar(1.5);
  g.add(pag);

  // Cerejeiras
  const casca = M('#4a332a', { flatShading: true }), rosas = ['#f7b7c8', '#f4a3ba', '#fbd0dc'].map(c => M(c, { flatShading: true, roughness: 1 }));
  for (let i = 0; i < 26; i++) {
    const a = r() * TAU, d = 7.8 + r() * 22;
    const x = Math.cos(a) * d, z = Math.sin(a) * d;
    const esc = 1.1 + r() * 0.9, ry = r() * TAU;
    if (noLago(x, z) < 1.35) continue;
    if (noCaminho(x, z) || Math.hypot(x - 3.2, z + 9.8) < 2 || Math.hypot(x + 13, z + 19) < 6 || Math.hypot(x - TELAO[0], z - TELAO[1]) < 3.6) continue;
    const c = cerejeira(r, casca, rosas);
    c.position.set(x, altura(x, z) - 0.1, z);
    c.scale.setScalar(esc);
    c.rotation.y = ry;
    g.add(c);
  }
  // Bambuzal
  const nBambu = 44, dummy = new THREE.Object3D();
  const bambus = new THREE.InstancedMesh(cil(0.05, 0.06, 1, 6), M('#6fa35a', { roughness: 0.6 }), nBambu);
  const folhagem = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.5, 0), M('#86b96a', { flatShading: true, roughness: 1 }), nBambu);
  bambus.castShadow = folhagem.castShadow = true;
  for (let i = 0; i < nBambu; i++) {
    const x = -15 + r() * 7.5, z = 2.5 + r() * 9, h = 4 + r() * 3, y0 = altura(x, z);
    dummy.position.set(x, y0 + h / 2, z); dummy.rotation.set((r() - 0.5) * 0.08, 0, (r() - 0.5) * 0.08); dummy.scale.set(1, h, 1); dummy.updateMatrix();
    bambus.setMatrixAt(i, dummy.matrix);
    dummy.position.set(x, y0 + h - 0.2, z); dummy.rotation.set(0, r() * TAU, 0); dummy.scale.set(1.3, 2.2, 1.3); dummy.updateMatrix();
    folhagem.setMatrixAt(i, dummy.matrix);
  }
  g.add(bambus, folhagem);
  // Pedras com musgo e lanternas de pedra
  for (let i = 0; i < 12; i++) {
    const a = r() * TAU, d = 5.9 + r() * 8;
    const x = Math.cos(a) * d, z = Math.sin(a) * d;
    const p = malha(new THREE.DodecahedronGeometry(0.18 + r() * 0.3, 0), i % 3 ? mPedra : M('#7f9a6a', { flatShading: true, roughness: 1 }), x, altura(x, z) + 0.08, z);
    p.scale.y = 0.6 + r() * 0.3;
    p.rotation.set(r(), r() * TAU, r());
    p.visible = noLago(x, z) > 1.1 && !noCaminho(x, z) && Math.hypot(x - TELAO[0], z - TELAO[1]) > 2.6;
    g.add(p);
  }
  const mLuz = acesa('#a8703a', { forma: 'caixa', meia: 0.13, emissiveIntensity: 1.2, claro: '#ffdc8c', quente: '#f07a28' });
  for (const [x, z] of [[6.2, -1.2], [-6.4, 3.6], [-2.9, -8.0], [2.6, 6.6]]) {
    const l = lanternaPedra(mLuz);
    l.position.set(x, altura(x, z), z);
    g.add(l);
  }
  // Flores no gramado
  const nFlores = 90;
  const flores = new THREE.InstancedMesh(esf(0.055, 6, 5), M('#ffffff', { roughness: 0.8 }), nFlores);
  const mtx = new THREE.Matrix4(), corFlor = new THREE.Color();
  const coresFlor = ['#f7b7c8', '#ffffff', '#f4a3ba', '#ffe08a'];
  for (let i = 0; i < nFlores; i++) {
    const a = r() * TAU, d = 3.0 + r() * 11;
    const x = Math.cos(a) * d, z = Math.sin(a) * d;
    mtx.makeTranslation(x, altura(x, z) + 0.07, z);
    flores.setMatrixAt(i, mtx);
    flores.setColorAt(i, corFlor.set(coresFlor[i % 4]));
  }
  g.add(flores);
  // Pétalas caindo
  const nPetalas = 70;
  const petalas = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.075, 0.05), M('#fbc4d4', { side: THREE.DoubleSide, roughness: 1 }), nPetalas);
  petalas.frustumCulled = false;
  const dadosPetala = [];
  for (let i = 0; i < nPetalas; i++) dadosPetala.push({ x: (r() - 0.5) * 24, z: (r() - 0.5) * 24, vel: 0.05 + r() * 0.05, fase: r(), gira: 1 + r() * 2 });
  g.add(petalas);

  // ── Chá: braseiro com chaleira de ferro e mesinha com as xícaras
  const cha = new THREE.Group();
  cha.position.set(-1.75, 0, 2.8);
  const ferro = M('#2b2622', { roughness: 0.5, metalness: 0.4 });
  cha.add(malha(cil(0.27, 0.22, 0.3, 16), M('#2f3e5c', { roughness: 0.5 }), 0, 0.15, 0), malha(cil(0.23, 0.23, 0.02, 16), M('#cfc8bd', { roughness: 1 }), 0, 0.3, 0, false));
  const brasa = M('#ff7a3d', { emissive: '#ff5a1f', emissiveIntensity: 1.6 });
  for (let i = 0; i < 5; i++) cha.add(malha(new THREE.DodecahedronGeometry(0.04, 0), brasa, Math.cos(i * 1.26) * 0.11, 0.32, Math.sin(i * 1.26) * 0.11, false));
  const chaleira = malha(esf(0.14, 14, 10), ferro, 0, 0.47, 0);
  chaleira.scale.y = 0.8;
  cha.add(chaleira, malha(cil(0.05, 0.06, 0.03, 10), ferro, 0, 0.585, 0, false), malha(new THREE.TorusGeometry(0.11, 0.012, 6, 16, Math.PI), ferro, 0, 0.55, 0, false));
  cha.add(gira(malha(cil(0.018, 0.028, 0.14, 8), ferro, 0.15, 0.5, 0), 0, 0, -1.0));
  cha.add(malha(cil(0.34, 0.34, 0.04, 20), MAD('#5a3a28', { roughness: 0.6 }), -0.5, 0.24, 0.45));
  for (let i = 0; i < 3; i++) cha.add(malha(cil(0.03, 0.03, 0.22, 8), M('#3a2a22'), -0.5 + Math.cos(i * 2.1) * 0.24, 0.11, 0.45 + Math.sin(i * 2.1) * 0.24));
  const louca = M('#f5f1e8', { roughness: 0.35 });
  cha.add(malha(cil(0.045, 0.035, 0.06, 12), louca, -0.6, 0.29, 0.52, false), malha(cil(0.045, 0.035, 0.06, 12), louca, -0.38, 0.29, 0.5, false), malha(esf(0.075, 12, 8), M('#7d9a6a', { roughness: 0.4 }), -0.5, 0.32, 0.34, false));
  const vapores = [];
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Mesh(esf(0.08, 8, 6), B('#ffffff', { transparent: true, opacity: 0.3, depthWrite: false }));
    cha.add(f);
    vapores.push(f);
  }
  g.add(cha);
  const luzBrasa = new THREE.PointLight('#ff9a4d', 5, 8, 1.8);
  luzBrasa.position.set(-1.75, 0.7, 2.8);
  g.add(luzBrasa);
  // Banco de pedra
  const banco = new THREE.Group();
  banco.position.set(1.11, 0, 4.15);
  banco.rotation.y = 0.265;
  banco.add(malha(caixa(1.7, 0.12, 0.46), mPedra, 0, 0.4, 0));
  for (const x of [-0.58, 0.58]) banco.add(malha(caixa(0.3, 0.34, 0.4), mPedra, x, 0.17, 0));
  g.add(banco);
  // Taiko
  const taiko = new THREE.Group();
  taiko.position.set(-3.26, 0, -3.38);
  taiko.rotation.y = 0.77;
  const tambor = new THREE.Group();
  tambor.position.y = 0.92;
  tambor.rotation.x = 0.5;
  const mPele = M('#f3e6d0', { roughness: 0.9 });
  tambor.add(malha(cil(0.46, 0.46, 0.5, 22), M('#8a3b2a', { roughness: 0.5 }), 0, 0, 0), malha(cil(0.48, 0.48, 0.05, 22), mPele, 0, 0.26, 0), malha(cil(0.48, 0.48, 0.05, 22), mPele, 0, -0.26, 0));
  for (let i = 0; i < 10; i++) tambor.add(malha(esf(0.022, 6, 5), ferro, Math.cos(i * 0.628) * 0.47, 0.2, Math.sin(i * 0.628) * 0.47, false));
  taiko.add(tambor);
  const mSup = M('#3a2a22');
  for (const s of [-1, 1]) taiko.add(haste([s * 0.42, 0, 0.42], [s * 0.3, 0.86, -0.2], 0.035, mSup), haste([s * 0.42, 0, -0.42], [s * 0.3, 0.62, 0.22], 0.035, mSup));
  taiko.add(gira(malha(cil(0.03, 0.03, 0.9, 8), mSup, 0, 0.3, 0), 0, 0, Math.PI / 2));
  g.add(taiko);
  // Bonsai numa bancada
  const bonsai = new THREE.Group();
  bonsai.position.set(1.11, 0, -4.15);
  bonsai.rotation.y = 0.26;
  bonsai.add(malha(caixa(0.6, 0.06, 0.42), MAD('#5a3a28', { roughness: 0.6 }), 0, 0.6, 0));
  for (const [x, z] of [[-0.25, -0.16], [0.25, -0.16], [-0.25, 0.16], [0.25, 0.16]]) bonsai.add(malha(caixa(0.05, 0.58, 0.05), mSup, x, 0.29, z));
  bonsai.add(malha(caixa(0.36, 0.09, 0.24), M('#2f3e5c', { roughness: 0.5 }), 0, 0.675, 0), malha(caixa(0.32, 0.02, 0.2), M('#4a3526'), 0, 0.725, 0, false));
  bonsai.add(haste([0, 0.72, 0], [0.08, 0.92, 0.02], 0.03, casca), haste([0.08, 0.92, 0.02], [-0.1, 1.06, 0], 0.022, casca), haste([0.08, 0.92, 0.02], [0.2, 1.0, 0.03], 0.018, casca));
  const mCopa = M('#3f8f55', { flatShading: true, roughness: 1 });
  [[-0.12, 1.1, 0, 0.14], [0.22, 1.03, 0.03, 0.1], [0.02, 1.17, -0.02, 0.09]].forEach(([x, y, z, s]) => { const m = malha(new THREE.IcosahedronGeometry(s, 1), mCopa, x, y, z); m.scale.y = 0.6; bonsai.add(m); });
  g.add(bonsai);
  // Canteiro
  const canteiro = new THREE.Group();
  canteiro.position.set(-3.3, 0, 2.75);
  const mCaule = M('#4f9a55'), mFlor = coresFlor.map(c => M(c));
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, d = 0.12 + (i % 3) * 0.16, h = 0.16 + (i % 4) * 0.04;
    canteiro.add(malha(cil(0.008, 0.01, h, 5), mCaule, Math.cos(a) * d, h / 2, Math.sin(a) * d, false));
    canteiro.add(malha(esf(0.05, 8, 6), mFlor[i % 4], Math.cos(a) * d, h + 0.02, Math.sin(a) * d));
  }
  g.add(canteiro);

  const reg = registro(g);
  const gel = maquinaBebidas();
  gel.grupo.position.set(-4.45, 0, 0.1);
  gel.grupo.rotation.y = Math.PI / 2;
  g.add(gel.grupo);
  const gr = tansuQuimonos();
  gr.grupo.position.set(4.5, 0, 1.3);
  gr.grupo.rotation.y = -Math.PI / 2;
  g.add(gr.grupo);
  const qd = quadroDePe({ moldura: '#3a2a22', suporte: '#d2372b', fundo: '#f6ecd6', tinta: '#3a2a22', feito: '#d2372b' }, 'torii');
  qd.grupo.position.set(-4.0, altura(-4.0, -1.85), -1.85);
  qd.grupo.rotation.y = 1.15;
  g.add(qd.grupo);

  reg.add({ id: 'geladeira', nome: 'Máquina de bebidas', pos: [-3.55, 0.1], olhar: [-5, 0.1], gesto: 'pegar', redor: [[0, 0], [-0.6, 0.7], [0.1, 1.4], [0.75, 0.75]], caixa: [0.9, 2.0, 1.3, -4.45, 1.0, 0.1] });
  reg.add({ id: 'guarda', nome: 'Cômoda e cabide de quimonos', pos: [3.6, 1.3], olhar: [5, 1.3], gesto: 'vestir', caixa: [1.0, 1.9, 2.1, 4.55, 0.95, 1.35] });
  reg.add({ id: 'cha', nome: 'Preparar o chá', pos: [-1.38, 2.2], olhar: [-1.75, 2.8], base: 'joelhos', gesto: 'aquecer', redor: [[0, 0], [0.85, -0.3], [0.9, 0.6], [1.5, 0.1]], caixa: [1.3, 0.9, 1.1, -1.95, 0.45, 2.95] });
  reg.add({ id: 'banco', nome: 'Sentar no banco de pedra', pos: [1.11, 4.15], rot: -2.88, base: 'sentado', hip: 0.47, gesto: 'relaxar', caixa: [1.8, 0.6, 0.7, 1.11, 0.3, 4.15], marca: [1.11, 1.0, 4.15] });
  reg.add({ id: 'taiko', nome: 'Tocar o taiko e dançar', pos: [-2.5, -2.59], olhar: [-3.26, -3.38], gesto: 'dancar', emote: ['♪', '#ffd166', 0.7], redor: [[0, 0], [-0.82, 0.3], [0, 0.9], [-0.8, 1.1]], caixa: [1.2, 1.5, 1.2, -3.26, 0.75, -3.38] });
  reg.add({ id: 'carpas', nome: 'Alimentar as carpas', pos: BEIRA, olhar: [11, -13], base: 'joelhos', gesto: 'coletar', redor: [[0, 0], [-0.82, 0.1], [-1.64, 0.2], [-2.46, 0.3]], caixa: [9, 0.8, 6, 10.6, 0, -11.4], marca: [7.9, 1.2, -8.0] });
  reg.add({ id: 'flores', nome: 'Colher flores', pos: [-2.85, 2.4], olhar: [-3.3, 2.75], base: 'joelhos', gesto: 'coletar', redor: [[0, 0], [-0.8, 0.2], [0.2, 1.0], [-0.5, 0.95]], caixa: [0.9, 0.5, 0.9, -3.3, 0.25, 2.75] });
  reg.add({ id: 'bonsai', nome: 'Regar o bonsai', pos: [0.92, -3.43], olhar: [1.11, -4.15], gesto: 'regar', prop: 'regador', redor: [[0, 0], [-0.82, 0.16], [-0.5, 0.95], [-1.4, 0.8]], caixa: [0.9, 1.4, 0.9, 1.11, 0.7, -4.15] });
  const dc = instalarCantinho(g, reg, altura, 'japao', -1.0, -5.4, 0.08, false);
  const yTelao = altura(TELAO[0], TELAO[1]);
  const tl = telao('acampamento', 3.0, altura(TELAO[0] + Math.sin(TELAO[2]) * 2.4, TELAO[1] + Math.cos(TELAO[2]) * 2.4) - yTelao);
  tl.grupo.position.set(TELAO[0], yTelao, TELAO[1]);
  tl.grupo.rotation.y = TELAO[2];
  g.add(tl.grupo);
  reg.alvos.push(tl.tela);
  const ls = lousaDePe('#3a2a22');
  ls.grupo.position.set(-4.55, altura(-4.55, 1.75), 1.75);
  ls.grupo.rotation.y = 1.5;
  g.add(ls.grupo);
  reg.alvos.push(ls.tela);

  // Sol vermelho baixo, nuvens e garças
  const disco = new THREE.Mesh(esf(10, 24, 16), B('#ff7d6b', { fog: false }));
  disco.position.set(34, 30, -150);
  g.add(disco);
  const nuvens = [];
  for (let i = 0; i < 7; i++) {
    const nv = nuvem(r);
    const a = r() * TAU;
    nv.position.set(Math.cos(a) * 60, 27 + r() * 12, Math.sin(a) * 60);
    nv.scale.setScalar(1.4 + r() * 1.2);
    g.add(nv);
    nuvens.push(nv);
  }

  // Gato do jardim: dá a volta pelo cenário, para aqui e ali, e vem brincar com quem chama.
  const P_BRINCA = [4.0, -2.1], P_NEKO = [4.22, -1.6];
  const neko = bichoCenario(g, altura, 'neko', [[4.22, -1.6, 9, 'parado'], [6.3, -5.3, 7, 'parado'], [7.4, -1.6, 0], [6.0, 2.8, 14, 'dormindo'], [3.0, 6.0, 0], [1.7, 5.6, 6, 'brincando'],
    [-1.3, 5.0, 0], [-3.2, 4.4, 8, 'comendo'], [-5.6, 3.0, 0], [-6.3, -0.6, 14, 'dormindo'], [-5.7, -3.6, 5, 'parado'], [-4.0, -6.6, 0], [-1.0, -7.7, 6, 'parado'], [-0.4, -9.4, 0], [1.4, -9.8, 0], [2.9, -9.3, 0], [5.2, -8.5, 6, 'parado'], [5.7, -6.4, 0]], {
    brinca: { pos: P_BRINCA, pet: P_NEKO }
  });
  {
    const coleira = malha(new THREE.TorusGeometry(0.047, 0.011, 6, 14), M('#d83a3a', { roughness: 0.6 }), 0, 0.153, 0.083, false);
    coleira.rotation.x = 1.15;
    neko.pet.grupo.children[0].add(coleira, malha(esf(0.016, 8, 6), M('#ffd166', { roughness: 0.3, metalness: 0.5 }), 0, 0.118, 0.118, false));
  }
  reg.add({ id: 'neko', nome: 'Brincar com o gato', pos: P_BRINCA, olhar: P_NEKO, base: 'joelhos', gesto: 'carinho', emote: ['♥', '#ff8fab', 1.1],
    redor: [[0, 0], [0.75, -0.5], [-0.75, -0.5], [0, -1.15]], pai: neko.grupo, caixa: [0.5, 0.45, 0.5, 0, 0.22, 0], marca: [0, 0.62, 0] });
  const voar = bando(g, r, 3, '#ffffff', 11);

  g.add(new THREE.HemisphereLight('#ffe4ec', '#8aa868', 1.9));
  g.add(sol('#ffe6d2', 3.0, -8, 8, 6));

  return {
    grupo: g,
    neblina: new THREE.Fog('#ffd6de', 55, 190),
    altura,
    grav: 1,
    piso: alturaDaMalha(geoChao),   // o chão como foi desenhado, em triângulos
    objetos: reg.objetos, alvos: reg.alvos, quadro: qd, descanso: dc, telao: tl, lousa: ls, palco: { pos: [3.7, 3.8] },
    // Bicho do cenário, para os pets da mesa brincarem com ele: onde está e para onde foi chamado.
    pet: neko,
    atualizar(t, dt, cam, ctx) {
      tl.animar(t);
      const em = ctx.ativos;
      neko.livre = !em.has('neko');
      neko.animar(t, dt, em.has('neko'), ctx.emotes);
      gel.animar(em.has('geladeira'), dt, t);
      gr.animar(em.has('guarda'), dt, t);
      reg.animar(t, ctx.marcas, em);
      const pulso = 0.85 + Math.sin(t * 5.3) * 0.08 + Math.sin(t * 11.7) * 0.07;
      brasa.emissiveIntensity = 1.6 * pulso;
      luzBrasa.intensity = 5 * pulso;
      mLuz.emissiveIntensity = 1.2 * (0.9 + Math.sin(t * 2.1) * 0.1);
      tambor.rotation.z = em.has('taiko') ? Math.sin(t * 9) * 0.03 : 0;
      vapores.forEach((f, i) => {
        const k = ((t * 0.3 + i / vapores.length) % 1);
        f.position.set(0.2 + Math.sin(k * 5 + i) * 0.05, 0.6 + k * 0.9, Math.cos(k * 4 + i) * 0.05);
        f.scale.setScalar(0.4 + k * 0.9);
        f.material.opacity = 0.28 * (1 - k) * Math.min(1, k * 6);
      });
      agua.animar(t);
      for (const p of carpas) {
        const a = p.fase + t * p.vel * 0.5;
        p.c.position.set(p.cx + Math.cos(a) * p.rx, -0.13, p.cz + Math.sin(a) * p.rz);
        p.c.rotation.y = Math.atan2(-Math.sin(a) * p.rx * p.vel, Math.cos(a) * p.rz * p.vel);
        p.c.userData.cauda.rotation.y = Math.sin(t * 7 + p.fase) * 0.5;
      }
      dadosPetala.forEach((p, i) => {
        const k = (t * p.vel + p.fase) % 1;
        dummy.position.set(p.x + Math.sin(t * 0.7 + i) * 0.5 + k * 1.2, 5.5 - k * 5.6, p.z + Math.cos(t * 0.5 + i * 1.3) * 0.4);
        dummy.rotation.set(t * p.gira + i, t * 0.6 * p.gira, i);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        petalas.setMatrixAt(i, dummy.matrix);
      });
      petalas.instanceMatrix.needsUpdate = true;
      nuvens.forEach((nv, i) => {
        const a = Math.atan2(nv.position.z, nv.position.x) + 0.0002 * (1 + i * 0.2);
        const d = Math.hypot(nv.position.x, nv.position.z);
        nv.position.x = Math.cos(a) * d;
        nv.position.z = Math.sin(a) * d;
      });
      voar(t);
    }
  };
}

export const CENARIOS = {
  casa: { nome: 'Casa', criar: casa, tema: { tampo: '#8a5a3b', pe: '#6b4630', cadeira: '#74492f' } },
  praia: { nome: 'Praia', criar: praia, tema: { tampo: '#d9b57c', pe: '#b98f58', cadeira: '#f5f1e8', cadeiraLisa: true } },
  montanha: { nome: 'Montanha', criar: montanha, tema: { tampo: '#7a5533', pe: '#5c3f27', cadeira: '#6a4a30' } },
  lua: { nome: 'Lua', criar: lua, tema: { tampo: '#dfe3ea', pe: '#8d95a3', cadeira: '#c5cbd6', madeira: false } },
  // meta: só entra depois de desbloqueado pelas doações de todos (o botão é criado junto com a meta, no app).
  japao: { nome: 'Japão', criar: japao, meta: true, tema: { tampo: '#5a3a28', pe: '#3a2a22', cadeira: '#6e4a34' } }
};

export { sombrasDeContato };
// O que um cenário precisa além das peças: usado pelos cenários de viagem (viagens/).
export const KIT = { registro, quadroDePe, lousaDePe, instalarCantinho, ESTILOS_CANTINHO, telao, ceu, sol, nuvem, bando, rng, telescopio, bichoCenario };
export const PECAS = { M, MAD, acesa, B, malha, caixa, cil, esf, cone, gira, haste, suave, mover, marcador };
