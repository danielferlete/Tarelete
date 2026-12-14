// Mesa com 4 assentos e os três cenários (casa, praia, montanha).
// Tudo é gerado por código: nenhuma imagem ou modelo externo.
import * as THREE from 'three';

const TAU = Math.PI * 2;
const M = (cor, o) => new THREE.MeshStandardMaterial(Object.assign({ color: cor, roughness: 0.85, metalness: 0 }, o));
const B = (cor, o) => new THREE.MeshBasicMaterial(Object.assign({ color: cor }, o));
function malha(geo, mat, x = 0, y = 0, z = 0, projeta = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = projeta;
  m.receiveShadow = true;
  return m;
}
const caixa = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cil = (rt, rb, h, s = 16) => new THREE.CylinderGeometry(rt, rb, h, s);
const esf = (r, ws = 16, hs = 12) => new THREE.SphereGeometry(r, ws, hs);
const cone = (r, h, s = 12) => new THREE.ConeGeometry(r, h, s);
const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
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
const RAIO_ASSENTO = 1.3;

export function criarMesa() {
  const grupo = new THREE.Group();
  const mTampo = M('#8a5a3b', { roughness: 0.6 });
  const mPe = M('#6b4630');
  const mCadeira = M('#74492f', { roughness: 0.7 });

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
    const cad = new THREE.Group();
    cad.position.copy(pos);
    cad.rotation.y = Math.atan2(-pos.x, -pos.z); // +Z local aponta para a mesa
    const mAlmofada = M(CORES_ASSENTO[i], { roughness: 0.95 });

    cad.add(malha(caixa(0.46, 0.05, 0.44), mCadeira, 0, 0.46, 0));
    cad.add(malha(caixa(0.4, 0.03, 0.38), mAlmofada, 0, 0.497, 0));
    for (const [x, z] of [[0.19, 0.18], [-0.19, 0.18], [0.19, -0.19], [-0.19, -0.19]]) {
      cad.add(malha(cil(0.022, 0.018, 0.46, 8), mCadeira, x, 0.23, z));
    }
    cad.add(malha(cil(0.022, 0.022, 0.52, 8), mCadeira, 0.19, 0.72, -0.2));
    cad.add(malha(cil(0.022, 0.022, 0.52, 8), mCadeira, -0.19, 0.72, -0.2));
    cad.add(malha(caixa(0.44, 0.2, 0.032), mCadeira, 0, 0.87, -0.2));
    cad.add(malha(caixa(0.44, 0.05, 0.032), mCadeira, 0, 0.66, -0.2));

    // Itens da mesa de quem está sentado: notebook e caneca
    const itens = new THREE.Group();
    itens.visible = false;
    const mNote = M('#d9dde3', { roughness: 0.35, metalness: 0.3 });
    itens.add(malha(caixa(0.3, 0.016, 0.2), mNote, 0, 0.758, 0.56));
    const tampa = new THREE.Group();
    tampa.position.set(0, 0.766, 0.66);
    tampa.rotation.x = 0.28;
    tampa.add(malha(caixa(0.3, 0.2, 0.012), mNote, 0, 0.1, 0));
    const mTela = B('#cfe6ff');
    const tela = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.17), mTela);
    tela.position.set(0, 0.1, -0.0065);
    tela.rotation.y = Math.PI;
    tampa.add(tela);
    itens.add(tampa);
    const caneca = malha(cil(0.042, 0.036, 0.085, 14), M('#fbf4e6', { roughness: 0.4 }), 0.26, 0.7925, 0.44);
    itens.add(caneca);
    cad.add(itens);

    // Marcador flutuante de assento livre
    const marcador = new THREE.Group();
    marcador.position.set(0, 1.3, 0);
    const mMarca = B(CORES_ASSENTO[i]);
    marcador.add(new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 10, 32), mMarca));
    marcador.add(new THREE.Mesh(caixa(0.14, 0.036, 0.03), mMarca));
    marcador.add(new THREE.Mesh(caixa(0.036, 0.14, 0.03), mMarca));
    cad.add(marcador);

    // Volume invisível para o clique
    const alvo = new THREE.Mesh(caixa(0.75, 1.6, 0.8), B('#ffffff', { transparent: true, opacity: 0, depthWrite: false }));
    alvo.position.y = 0.8;
    alvo.userData.assento = i;
    cad.add(alvo);
    alvos.push(alvo);

    const ancora = new THREE.Group();
    cad.add(ancora);
    grupo.add(cad);
    assentos.push({ i, grupo: cad, ancora, marcador, itens, caneca, mTela, angulo: ang, pos, livre: true, escalaMarca: 1 });
  }

  const quatInv = new THREE.Quaternion();
  return {
    grupo, assentos, alvos,
    tema(t) {
      mTampo.color.set(t.tampo);
      mPe.color.set(t.pe);
      mCadeira.color.set(t.cadeira);
    },
    ocupar(i, ocupado) {
      assentos[i].livre = !ocupado;
      assentos[i].itens.visible = ocupado;
    },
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
        a.caneca.visible = opc.fase !== 'pausa';
        a.mTela.color.set(opc.fase === 'pausa' ? '#8fa3b8' : '#cfe6ff');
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
  const cores = ['#ff7a1a', '#ffb02e', '#ffe58a'];
  const chamas = [];
  for (let i = 0; i < 3; i++) {
    const c = new THREE.Mesh(cone(0.2 - i * 0.055, 0.52 - i * 0.1, 7), B(cores[i]));
    c.position.y = 0.26 - i * 0.03;
    g.add(c);
    chamas.push(c);
  }
  return {
    grupo: g,
    animar(t) {
      chamas.forEach((c, i) => {
        const s = 1 + Math.sin(t * (9 + i * 3) + i) * 0.14 + Math.sin(t * (17 + i * 5)) * 0.08;
        c.scale.set(1 + Math.sin(t * (7 + i)) * 0.08, s, 1 + Math.cos(t * (8 + i)) * 0.08);
        c.rotation.y = t * (1 + i);
      });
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

function sofa(largura, corSofa) {
  const g = new THREE.Group();
  const m = M(corSofa, { roughness: 0.95 });
  g.add(malha(caixa(largura, 0.36, 0.9), m, 0, 0.26, 0));
  g.add(malha(caixa(largura, 0.62, 0.24), m, 0, 0.72, -0.33));
  g.add(malha(caixa(0.24, 0.6, 0.9), m, largura / 2 + 0.02, 0.44, 0));
  g.add(malha(caixa(0.24, 0.6, 0.9), m, -largura / 2 - 0.02, 0.44, 0));
  const n = Math.max(1, Math.round(largura / 1.1));
  const lw = (largura - 0.06) / n;
  const mAssento = M(new THREE.Color(corSofa).multiplyScalar(1.15), { roughness: 0.95 });
  for (let i = 0; i < n; i++) g.add(malha(caixa(lw - 0.04, 0.16, 0.66), mAssento, -largura / 2 + 0.03 + lw * (i + 0.5), 0.52, 0.1));
  for (const pe of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(malha(cil(0.035, 0.03, 0.1, 8), M('#4a3526'), pe[0] * (largura / 2 - 0.05), 0.05, pe[1] * 0.36));
  return g;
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

  // Tapete e centro da sala
  const tap = [['#e7d8bd', 2.55], ['#7fa596', 2.32], ['#e7d8bd', 2.18], ['#d9c3a0', 0.95]];
  tap.forEach(([cor, raio], i) => {
    const c = malha(new THREE.CircleGeometry(raio, 48), M(cor, { roughness: 1 }), 0, 0.006 + i * 0.002, 0, false);
    c.rotation.x = -Math.PI / 2;
    g.add(c);
  });
  g.add(malha(cil(0.012, 0.012, 1.15, 6), M('#2b2622'), 0, 3.42, 0, false));
  g.add(malha(new THREE.CylinderGeometry(0.16, 0.46, 0.34, 28, 1, true), M('#f0c46b', { side: THREE.DoubleSide, emissive: '#b97820', emissiveIntensity: 0.55 }), 0, 2.7, 0, false));
  g.add(malha(esf(0.075), B('#fff1cf'), 0, 2.6, 0, false));

  // Gato dormindo no tapete
  const gato = new THREE.Group();
  const mGato = M('#e8964a');
  const corpoGato = malha(esf(0.2, 14, 10), mGato, 0, 0.12, 0);
  corpoGato.scale.set(1.35, 0.62, 1);
  gato.add(corpoGato);
  gato.add(malha(esf(0.115, 12, 10), mGato, 0.22, 0.12, 0.1));
  for (const dz of [0.04, 0.16]) {
    const o = malha(cone(0.04, 0.07, 4), mGato, 0.24, 0.225, dz);
    gato.add(o);
  }
  const rabo = malha(new THREE.TorusGeometry(0.17, 0.03, 6, 14, Math.PI * 1.1), mGato, -0.12, 0.05, 0.08);
  rabo.rotation.x = -Math.PI / 2;
  gato.add(rabo);
  gato.position.set(1.95, 0.012, 0.15);
  gato.rotation.y = 0.9;
  g.add(gato);

  // Pufe
  g.add(malha(cil(0.38, 0.42, 0.36, 20), M('#e9b44c', { roughness: 1 }), -2.25, 0.18, 2.1));
  g.add(malha(cil(0.36, 0.38, 0.03, 20), M('#f2c766', { roughness: 1 }), -2.25, 0.372, 2.1));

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
  const varao = malha(cil(0.025, 0.025, 4.6, 8), M('#4a3526'), 0, 3.38, -4.84, false);
  varao.rotation.z = Math.PI / 2;
  pN.add(varao);
  const sf = sofa(2.5, '#4f8f86');
  sf.position.set(0, 0, -4.3);
  pN.add(sf);
  const almo = [['#e9b44c', -0.85, 0.2], ['#f3e6d0', -0.45, -0.15], ['#d9765c', 0.9, -0.2]];
  for (const [cor, x, rz] of almo) {
    const a = malha(caixa(0.42, 0.42, 0.14), M(cor, { roughness: 1 }), x, 0.82, -4.36);
    a.rotation.set(-0.25, 0, rz);
    pN.add(a);
  }
  const p1 = planta(r, 1.5); p1.position.set(-3.9, 0, -4.2); p1.scale.setScalar(1.25); pN.add(p1);
  const p2 = planta(r, 1.1); p2.position.set(3.4, 0, -4.3); pN.add(p2);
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
  lar.add(malha(caixa(2.1, 0.09, 0.66), M('#6b4630'), 0, 1.5, 0.03));
  lar.add(malha(caixa(1.45, 2.42, 0.4), M('#e6d6bf'), 0, 2.76, -0.07));
  for (const [x, rz] of [[-0.14, 0.2], [0.16, -0.25]]) {
    const tora = malha(cil(0.06, 0.06, 0.6, 8), M('#5a3d28'), x, 0.13, 0.02);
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
    const t = malha(cil(0.06, 0.06, 0.5, 7), M('#6b4a2f'), -4.4 + (i % 2) * 0.13 - 0.06, 0.42 + Math.floor(i / 2) * 0.1, 2.0);
    t.rotation.x = Math.PI / 2 - 0.2;
    pO.add(t);
  }
  const p3 = planta(r, 1.2); p3.position.set(-4.3, 0, -2.3); pO.add(p3);

  // ── Parede leste: estante de livros
  const est = new THREE.Group();
  est.position.set(4.8, 0, -0.4);
  est.rotation.y = -Math.PI / 2;
  const mEst = M('#7a5236');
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
  const p4 = planta(r, 1.3); p4.position.set(4.3, 0, 1.7); pL.add(p4);
  const qL = quadro(0.7, 0.9, '#dfe8e3', [['#4f8f86', 0, -0.1, 0.24], ['#f2a03d', 0.12, 0.22, 0.1]]);
  qL.position.set(4.96, 2.3, 2.6);
  qL.rotation.y = -Math.PI / 2;
  pL.add(qL);

  // ── Parede sul: porta, quadros, abajur
  const porta = new THREE.Group();
  porta.position.set(-2.7, 0, 4.96);
  porta.rotation.y = Math.PI;
  porta.add(malha(caixa(1.2, 2.3, 0.06), M('#fbf6ee'), 0, 1.15, 0, false));
  porta.add(malha(caixa(1.02, 2.14, 0.05), M('#cfa77a'), 0, 1.1, 0.02, false));
  porta.add(malha(esf(0.045, 10, 8), M('#e8c35a', { metalness: 0.6, roughness: 0.3 }), 0.4, 1.05, 0.07, false));
  pS.add(porta);
  const qS1 = quadro(1.2, 0.8, '#f1e2c6', [['#d9765c', -0.3, -0.05, 0.22], ['#4a90d9', 0.25, 0.05, 0.26], ['#f4d35e', 0, 0.2, 0.1]]);
  qS1.position.set(0.5, 2.3, 4.96); qS1.rotation.y = Math.PI; pS.add(qS1);
  const qS2 = quadro(0.5, 0.5, '#e7efe9', [['#58b368', 0, 0, 0.15]]);
  qS2.position.set(1.75, 2.55, 4.96); qS2.rotation.y = Math.PI; pS.add(qS2);
  const ap = new THREE.Group();
  ap.position.set(0.9, 0, 4.66);
  ap.add(malha(caixa(1.6, 0.06, 0.42), M('#7a5236'), 0, 0.82, 0));
  for (const x of [-0.72, 0.72]) for (const z of [-0.15, 0.15]) ap.add(malha(cil(0.025, 0.02, 0.8, 8), M('#7a5236'), x, 0.4, z));
  ap.add(malha(cil(0.07, 0.11, 0.3, 12), M('#f3e6d0', { roughness: 0.4 }), -0.45, 1.0, 0));
  ap.add(malha(caixa(0.36, 0.05, 0.26), M('#e5533d'), 0.35, 0.875, 0));
  ap.add(malha(caixa(0.32, 0.05, 0.24), M('#4a90d9'), 0.37, 0.925, 0));
  pS.add(ap);
  const aba = new THREE.Group();
  aba.position.set(3.9, 0, 4.0);
  aba.add(malha(cil(0.18, 0.2, 0.04, 16), M('#2b2622'), 0, 0.02, 0));
  aba.add(malha(cil(0.02, 0.02, 1.6, 8), M('#2b2622'), 0, 0.82, 0));
  aba.add(malha(new THREE.CylinderGeometry(0.17, 0.3, 0.36, 20, 1, true), M('#ffe2b0', { side: THREE.DoubleSide, emissive: '#ffb866', emissiveIntensity: 0.9 }), 0, 1.75, 0, false));
  pS.add(aba);
  const luzAbajur = new THREE.PointLight('#ffd08a', 7, 8, 1.8);
  luzAbajur.position.set(3.9, 1.7, 4.0);
  pS.add(luzAbajur);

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
    atualizar(t, dt, cam) {
      const p = cam.position;
      pN.visible = p.z > -3.3;
      pS.visible = p.z < 3.3;
      pL.visible = p.x < 3.3;
      pO.visible = p.x > -3.3;
      fg.animar(t);
      luzFogo.intensity = 9 * fg.tremor(t);
      corpoGato.scale.y = 0.62 + Math.sin(t * 1.4) * 0.025;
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
  const mTronco = M('#9b7a52', { flatShading: true });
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
  const areia = malha(geoAreia, M('#f3dfae', { roughness: 1 }), 0, 0, 20, false);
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
  const mar = new THREE.Mesh(geoMar, M('#27b3c2', { roughness: 0.22, metalness: 0.1, flatShading: true, transparent: true, opacity: 0.93 }));
  mar.position.set(0, NIVEL, -51);
  mar.receiveShadow = true;
  g.add(mar);
  const pm = geoMar.attributes.position;
  const baseMar = Float32Array.from(pm.array);
  const espumas = [];
  for (let i = 0; i < 2; i++) {
    const e = new THREE.Mesh(new THREE.PlaneGeometry(220, 0.7), B('#ffffff', { transparent: true, opacity: 0.7, depthWrite: false }));
    e.rotation.x = -Math.PI / 2;
    e.position.y = NIVEL + 0.03 + i * 0.01;
    g.add(e);
    espumas.push(e);
  }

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
  for (const [x, z, cor, rz] of [[-4.4, -3.2, '#ff8fab', 0.12], [-4.95, -3.0, '#2a9d8f', -0.1]]) {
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
  cast.add(malha(cil(0.008, 0.008, 0.22, 5), M('#6b4630'), 0, 1.02, 0, false));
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
  barco.add(malha(cil(0.03, 0.03, 2.2, 6), M('#6b4630'), 0, 1.3, 0, false));
  const vela = new THREE.BufferGeometry();
  vela.setAttribute('position', new THREE.Float32BufferAttribute([0.05, 0.4, 0, 0.05, 2.35, 0, 1.2, 0.4, 0], 3));
  vela.computeVertexNormals();
  barco.add(new THREE.Mesh(vela, M('#ffffff', { side: THREE.DoubleSide })));
  barco.position.set(-18, NIVEL, -38);
  g.add(barco);

  g.add(new THREE.HemisphereLight('#cfeaff', '#f3dfae', 1.55));
  g.add(sol('#fff1d6', 3.0, 5, 9, 6));

  return {
    grupo: g,
    neblina: new THREE.Fog('#c5ecff', 60, 190),
    atualizar(t) {
      for (let i = 0; i < pm.count; i++) {
        const x = baseMar[i * 3], z = baseMar[i * 3 + 2];
        pm.setY(i, Math.sin(x * 0.45 + t * 1.1) * 0.07 + Math.sin(z * 0.7 + t * 0.9) * 0.06);
      }
      pm.needsUpdate = true;
      espumas.forEach((e, i) => {
        const k = Math.sin(t * 0.7 + i * 1.9);
        e.position.z = -8.2 + k * 0.55 - i * 0.5;
        e.material.opacity = 0.35 + (k * 0.5 + 0.5) * 0.45;
      });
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
  g.add(malha(cil(0.09, 0.13, 0.6, 7), M('#6b4a2f', { flatShading: true }), 0, 0.3, 0));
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

  const lago = malha(new THREE.CircleGeometry(1, 40), M('#6fb7d6', { roughness: 0.12, metalness: 0.25 }), LAGO.x, -0.12, LAGO.z, false);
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
    if (Math.hypot(x + 5.2, z + 4.2) < 2.6) continue;
    const p = pinheiro(r);
    p.position.set(x, altura(x, z) - 0.1, z);
    p.scale.setScalar(1.3 + r() * 1.5);
    p.rotation.y = r() * TAU;
    g.add(p);
  }

  // Pedras e flores
  const mPedra = M('#a9a8a4', { flatShading: true, roughness: 1 });
  for (let i = 0; i < 14; i++) {
    const a = r() * TAU, d = 3.4 + r() * 9;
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
    const t = malha(cil(0.045, 0.05, 0.6, 6), M('#5a3d28'), 0, 0.2, 0);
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
  const tronco = malha(cil(0.2, 0.2, 1.5, 10), M('#6b4a2f', { flatShading: true }), 4.2, 0.2, -1.9);
  tronco.rotation.set(Math.PI / 2, 0, 0.9);
  g.add(tronco);

  const bar = barraca();
  bar.position.set(-5.2, 0, -4.2);
  bar.rotation.y = 0.75;
  g.add(bar);
  // Mochila
  g.add(malha(caixa(0.36, 0.48, 0.24), M('#2a9d8f', { roughness: 1 }), -2.7, 0.24, 1.9));
  g.add(malha(caixa(0.3, 0.16, 0.26), M('#22857a', { roughness: 1 }), -2.7, 0.14, 2.05));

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

  return {
    grupo: g,
    neblina: new THREE.Fog('#ffd2a6', 50, 190),
    atualizar(t) {
      fg.animar(t);
      luzFogo.intensity = 10 * fg.tremor(t);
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

export const CENARIOS = {
  casa: { nome: 'Casa', criar: casa, tema: { tampo: '#8a5a3b', pe: '#6b4630', cadeira: '#74492f' } },
  praia: { nome: 'Praia', criar: praia, tema: { tampo: '#d9b57c', pe: '#b98f58', cadeira: '#f5f1e8' } },
  montanha: { nome: 'Montanha', criar: montanha, tema: { tampo: '#7a5533', pe: '#5c3f27', cadeira: '#6a4a30' } }
};
