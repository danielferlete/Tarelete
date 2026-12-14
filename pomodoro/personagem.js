// Personagem low-poly sentado, montado só com primitivas do three.js.
// Origem do grupo = chão, no centro da cadeira; o personagem olha para +Z (a mesa).
import * as THREE from 'three';

export const PELES = ['#ffe3cc', '#f7cba4', '#e3ab7e', '#c98a5a', '#9c623c', '#6d4329'];
export const CORES_CABELO = ['#1f1b1b', '#4b2e1f', '#8b5a2b', '#d6a544', '#b8402a', '#e9e5dd', '#7b61ff', '#ff7eb6', '#27a69a'];
export const CORES_ROUPA = ['#e5533d', '#f2a03d', '#f4d35e', '#58b368', '#2a9d8f', '#4a90d9', '#5b5bd6', '#b565d9', '#ff8fab', '#f5f1e8', '#3a3f4b'];
export const CORES_CALCA = ['#2f3b52', '#4a5568', '#6b4f3a', '#1f1f24', '#c9b28a', '#5a7d5a', '#8a3b3b'];
export const CABELOS = [['curto', 'Curto'], ['longo', 'Longo'], ['coque', 'Coque'], ['rabo', 'Rabo'], ['cacheado', 'Cacheado'], ['espetado', 'Espetado'], ['careca', 'Careca']];
export const ACESSORIOS = [['nenhum', 'Nenhum'], ['oculos', 'Óculos'], ['fones', 'Fones'], ['bone', 'Boné'], ['gorro', 'Gorro'], ['chapeu', 'Chapéu']];

export const PRESETS = [
  { pele: '#f7cba4', cabelo: 'curto', corCabelo: '#4b2e1f', camisa: '#4a90d9', calca: '#2f3b52', acessorio: 'nenhum', barba: false },
  { pele: '#e3ab7e', cabelo: 'longo', corCabelo: '#1f1b1b', camisa: '#e5533d', calca: '#4a5568', acessorio: 'oculos', barba: false },
  { pele: '#9c623c', cabelo: 'cacheado', corCabelo: '#1f1b1b', camisa: '#f4d35e', calca: '#1f1f24', acessorio: 'fones', barba: false },
  { pele: '#ffe3cc', cabelo: 'coque', corCabelo: '#b8402a', camisa: '#58b368', calca: '#c9b28a', acessorio: 'nenhum', barba: false },
  { pele: '#c98a5a', cabelo: 'curto', corCabelo: '#1f1b1b', camisa: '#f5f1e8', calca: '#6b4f3a', acessorio: 'bone', barba: true },
  { pele: '#6d4329', cabelo: 'careca', corCabelo: '#1f1b1b', camisa: '#2a9d8f', calca: '#2f3b52', acessorio: 'oculos', barba: true },
  { pele: '#f7cba4', cabelo: 'rabo', corCabelo: '#d6a544', camisa: '#ff8fab', calca: '#4a5568', acessorio: 'nenhum', barba: false },
  { pele: '#e3ab7e', cabelo: 'espetado', corCabelo: '#7b61ff', camisa: '#3a3f4b', calca: '#1f1f24', acessorio: 'gorro', barba: false }
];

const HEX = /^#[0-9a-f]{6}$/i;
const cor = (v, padrao) => (typeof v === 'string' && HEX.test(v) ? v.toLowerCase() : padrao);
const umDe = (v, lista, padrao) => (lista.some(([id]) => id === v) ? v : padrao);

// Os dados do personagem chegam de outras pessoas pela sala: sempre validar.
export function normalizarChar(c) {
  c = c && typeof c === 'object' ? c : {};
  const p = PRESETS[0];
  return {
    pele: cor(c.pele, p.pele),
    cabelo: umDe(c.cabelo, CABELOS, p.cabelo),
    corCabelo: cor(c.corCabelo, p.corCabelo),
    camisa: cor(c.camisa, p.camisa),
    calca: cor(c.calca, p.calca),
    acessorio: umDe(c.acessorio, ACESSORIOS, 'nenhum'),
    barba: c.barba === true
  };
}

export function charAleatorio() {
  const s = l => l[Math.floor(Math.random() * l.length)];
  return {
    pele: s(PELES), cabelo: s(CABELOS)[0], corCabelo: s(CORES_CABELO), camisa: s(CORES_ROUPA),
    calca: s(CORES_CALCA), acessorio: s(ACESSORIOS)[0], barba: Math.random() < 0.25
  };
}

// Geometrias são compartilhadas entre todos os personagens e nunca descartadas.
const G = {};
const geo = (chave, criar) => G[chave] || (G[chave] = criar());
const R = 0.215; // raio da cabeça
const CHAPEUS = ['bone', 'gorro', 'chapeu'];

// Direções para os cachos: metade de cima da cabeça, sem cobrir o rosto.
const CACHOS = (() => {
  const pts = [];
  const n = 34;
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 1.25;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const a = i * 2.39996;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (z > 0.45 && y < 0.5) continue;
    pts.push([x, y, z]);
  }
  return pts;
})();

const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mistura = (a, b, t) => a + (b - a) * t;
const saltar = x => { const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

export function criarPersonagem(cfgInicial, opcoes = {}) {
  const raiz = new THREE.Group();
  let cfg = normalizarChar(cfgInicial);
  let mats = [];
  let p = null; // partes animadas
  const fase = Math.random() * 20;
  const pose = { incl: 0, cabX: 0, cabY: 0, omD: -0.9, cotD: -0.9, omE: -0.9, cotE: -0.9, abre: 0, giro: 0 };
  let nasceu = performance.now();

  const mat = (c, extra) => {
    const m = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.78, metalness: 0 }, extra));
    mats.push(m);
    return m;
  };
  const malha = (g, m, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(g, m);
    o.position.set(x, y, z);
    o.castShadow = true;
    o.receiveShadow = true;
    return o;
  };

  function braco(lado, mCamisa, mPele) {
    const ombro = new THREE.Group();
    ombro.position.set(lado * 0.205, 0.4, 0);
    ombro.add(malha(geo('bracoSup', () => new THREE.CapsuleGeometry(0.054, 0.12, 5, 10)), mCamisa, 0, -0.09, 0));
    const cotovelo = new THREE.Group();
    cotovelo.position.y = -0.19;
    cotovelo.add(malha(geo('antebraco', () => new THREE.CapsuleGeometry(0.046, 0.12, 5, 10)), mPele, 0, -0.09, 0));
    const mao = malha(geo('mao', () => new THREE.SphereGeometry(0.056, 12, 10)), mPele, 0, -0.2, 0);
    cotovelo.add(mao);
    ombro.add(cotovelo);
    return { ombro, cotovelo, mao };
  }

  function cabelo(grupo, m, comChapeu) {
    const calota = () => {
      const c = malha(geo('calota', () => new THREE.SphereGeometry(R * 1.05, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52)), m);
      c.rotation.x = -0.45;
      grupo.add(c);
    };
    const esfera = (r, x, y, z, sx = 1, sy = 1, sz = 1) => {
      const e = malha(geo('esf12', () => new THREE.SphereGeometry(1, 14, 10)), m, x, y, z);
      e.scale.set(r * sx, r * sy, r * sz);
      grupo.add(e);
      return e;
    };
    switch (cfg.cabelo) {
      case 'curto':
        calota();
        if (!comChapeu) esfera(0.1, 0.03, 0.155, 0.135, 1.55, 0.5, 0.85).rotation.z = -0.18;
        break;
      case 'longo':
        calota();
        esfera(R, 0, -0.11, -0.07, 1.04, 1.3, 0.66);
        esfera(0.07, 0.185, -0.12, 0.03, 0.8, 2.1, 1);
        esfera(0.07, -0.185, -0.12, 0.03, 0.8, 2.1, 1);
        break;
      case 'coque':
        calota();
        if (comChapeu) esfera(0.08, 0, -0.03, -0.235);
        else esfera(0.09, 0, 0.225, -0.085);
        break;
      case 'rabo': {
        calota();
        esfera(0.06, 0, 0.07, -0.225);
        const r = esfera(0.06, 0, -0.07, -0.275, 0.85, 2.3, 0.85);
        r.rotation.x = 0.4;
        break;
      }
      case 'cacheado':
        for (const [x, y, z] of CACHOS) {
          if (comChapeu && y > 0.15) continue;
          esfera(0.082, x * R * 0.92, y * R * 0.92, z * R * 0.92);
        }
        break;
      case 'espetado':
        calota();
        if (!comChapeu) {
          const pontas = [[0, 0.98, 0.1], [0.45, 0.85, 0.15], [-0.45, 0.85, 0.15], [0.3, 0.85, -0.4], [-0.3, 0.85, -0.4], [0, 0.75, 0.6], [0.6, 0.6, -0.2], [-0.6, 0.6, -0.2], [0, 0.7, -0.7]];
          const cima = new THREE.Vector3(0, 1, 0);
          for (const d of pontas) {
            const v = new THREE.Vector3(d[0], d[1], d[2]).normalize();
            const c = malha(geo('ponta', () => new THREE.ConeGeometry(0.06, 0.17, 7)), m, v.x * R * 1.08, v.y * R * 1.08, v.z * R * 1.08);
            c.quaternion.setFromUnitVectors(cima, v);
            grupo.add(c);
          }
        }
        break;
    }
  }

  function acessorio(grupo) {
    const escuro = mat('#22252e', { roughness: 0.45 });
    switch (cfg.acessorio) {
      case 'oculos': {
        const aro = geo('aro', () => new THREE.TorusGeometry(0.047, 0.0075, 8, 22));
        grupo.add(malha(aro, escuro, 0.078, 0.01, 0.206), malha(aro, escuro, -0.078, 0.01, 0.206));
        const ponte = malha(geo('ponte', () => new THREE.CylinderGeometry(0.006, 0.006, 0.065, 6)), escuro, 0, 0.015, 0.21);
        ponte.rotation.z = Math.PI / 2;
        grupo.add(ponte);
        break;
      }
      case 'fones': {
        grupo.add(malha(geo('arco', () => new THREE.TorusGeometry(R * 1.1, 0.017, 8, 24, Math.PI)), escuro));
        const concha = geo('concha', () => new THREE.CylinderGeometry(0.066, 0.066, 0.05, 18));
        const detalhe = mat('#e5533d');
        for (const lado of [1, -1]) {
          const c = malha(concha, escuro, lado * R * 1.07, -0.015, 0);
          c.rotation.z = Math.PI / 2;
          const d = malha(geo('conchaDet', () => new THREE.CylinderGeometry(0.04, 0.04, 0.056, 14)), detalhe, lado * R * 1.07, -0.015, 0);
          d.rotation.z = Math.PI / 2;
          grupo.add(c, d);
        }
        break;
      }
      case 'bone': {
        const m = mat('#e5533d');
        const copa = malha(geo('copaBone', () => new THREE.SphereGeometry(R * 1.1, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.43)), m, 0, 0.012, 0);
        copa.rotation.x = -0.14;
        const aba = malha(geo('aba', () => new THREE.CylinderGeometry(0.135, 0.135, 0.016, 20)), m, 0, 0.085, 0.2);
        aba.scale.z = 1.2;
        aba.rotation.x = 0.14;
        grupo.add(copa, aba, malha(geo('botao', () => new THREE.SphereGeometry(0.02, 8, 6)), m, 0, R * 1.1, -0.03));
        break;
      }
      case 'gorro': {
        const m = mat('#3d7fd9');
        const copa = malha(geo('copaGorro', () => new THREE.SphereGeometry(R * 1.11, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5)), m, 0, 0.03, 0);
        copa.rotation.x = -0.2;
        const barra = malha(geo('barraGorro', () => new THREE.TorusGeometry(R * 1.08, 0.034, 8, 26)), mat('#f5f1e8'), 0, 0.045, 0);
        barra.rotation.x = Math.PI / 2 - 0.2;
        grupo.add(copa, barra, malha(geo('pompom', () => new THREE.SphereGeometry(0.06, 10, 8)), mat('#f5f1e8', { roughness: 1 }), 0, 0.275, -0.05));
        break;
      }
      case 'chapeu': {
        const palha = mat('#e8cf8a', { roughness: 1 });
        const g = new THREE.Group();
        g.add(malha(geo('abaChapeu', () => new THREE.CylinderGeometry(0.37, 0.37, 0.018, 28)), palha, 0, 0.125, 0));
        g.add(malha(geo('copaChapeu', () => new THREE.CylinderGeometry(0.17, 0.205, 0.14, 22)), palha, 0, 0.2, 0));
        const fita = malha(geo('fita', () => new THREE.CylinderGeometry(0.208, 0.21, 0.04, 22)), mat('#c44536'), 0, 0.155, 0);
        g.add(fita);
        g.rotation.x = -0.12;
        grupo.add(g);
        break;
      }
    }
  }

  function montar() {
    raiz.clear();
    mats.forEach(m => m.dispose());
    mats = [];
    const mPele = mat(cfg.pele), mCabelo = mat(cfg.corCabelo, { roughness: 0.9 });
    const mCamisa = mat(cfg.camisa), mCalca = mat(cfg.calca), mSapato = mat('#2a2a33');
    const mOlho = mat('#1c1c22', { roughness: 0.3 });
    const comChapeu = CHAPEUS.includes(cfg.acessorio);

    // Pernas (ficam paradas; some na prévia de busto)
    if (!opcoes.busto) {
      for (const lado of [1, -1]) {
        const coxa = malha(geo('coxa', () => new THREE.CapsuleGeometry(0.078, 0.2, 5, 12)), mCalca, lado * 0.095, 0.545, 0.14);
        coxa.rotation.x = Math.PI / 2;
        const canela = malha(geo('canela', () => new THREE.CapsuleGeometry(0.066, 0.24, 5, 12)), mCalca, lado * 0.095, 0.33, 0.3);
        const sapato = malha(geo('esf12', () => new THREE.SphereGeometry(1, 14, 10)), mSapato, lado * 0.095, 0.085, 0.335);
        sapato.scale.set(0.078, 0.058, 0.118);
        raiz.add(coxa, canela, sapato);
      }
    }

    // Tronco: gira no quadril para inclinar
    const tronco = new THREE.Group();
    tronco.position.set(0, 0.5, -0.02);
    raiz.add(tronco);
    const torso = malha(geo('torso', () => new THREE.CapsuleGeometry(0.155, 0.2, 6, 16)), mCamisa, 0, 0.255, 0);
    torso.scale.set(1.12, 1, 0.92);
    tronco.add(torso);

    const cabeca = new THREE.Group();
    cabeca.position.set(0, 0.665, 0.02);
    tronco.add(cabeca);
    const cranio = malha(geo('cranio', () => new THREE.SphereGeometry(R, 28, 20)), mPele);
    cranio.scale.set(1, 0.96, 0.98);
    cabeca.add(cranio);
    const orelha = geo('orelha', () => new THREE.SphereGeometry(0.042, 10, 8));
    cabeca.add(malha(orelha, mPele, R * 0.97, -0.01, 0), malha(orelha, mPele, -R * 0.97, -0.01, 0));

    const olhos = [];
    for (const lado of [1, -1]) {
      const o = malha(geo('olho', () => new THREE.SphereGeometry(0.024, 12, 10)), mOlho, lado * 0.078, 0.01, 0.196);
      o.scale.set(1, 1.3, 0.55);
      o.castShadow = false;
      const brilho = new THREE.Mesh(geo('brilho', () => new THREE.SphereGeometry(0.0075, 6, 5)), mat('#ffffff', { roughness: 0.2 }));
      brilho.position.set(0.008, 0.008, 0.02);
      o.add(brilho);
      olhos.push(o);
      cabeca.add(o);
      const bochecha = new THREE.Mesh(geo('bochecha', () => new THREE.CircleGeometry(0.03, 14)),
        mat('#ff8f8f', { transparent: true, opacity: 0.5, roughness: 1, depthWrite: false }));
      bochecha.position.set(lado * 0.128, -0.05, 0.168);
      bochecha.rotation.y = lado * 0.62;
      cabeca.add(bochecha);
    }
    const boca = malha(geo('boca', () => new THREE.TorusGeometry(0.027, 0.0065, 6, 14, Math.PI)), mat('#8a3f33'), 0, -0.058, 0.208);
    boca.rotation.z = Math.PI;
    boca.castShadow = false;
    cabeca.add(boca);

    if (cfg.barba) {
      const b = malha(geo('barba', () => new THREE.SphereGeometry(R * 1.035, 22, 10, Math.PI * 0.1, Math.PI * 0.8, Math.PI * 0.6, Math.PI * 0.4)), mCabelo);
      b.scale.set(1, 0.96, 0.98);
      cabeca.add(b);
    }
    cabelo(cabeca, mCabelo, comChapeu);
    acessorio(cabeca);

    const d = braco(1, mCamisa, mPele), e = braco(-1, mCamisa, mPele);
    tronco.add(d.ombro, e.ombro);

    // Caneca na mão direita, só aparece na pausa
    const caneca = new THREE.Group();
    const corpoCaneca = malha(geo('caneca', () => new THREE.CylinderGeometry(0.042, 0.036, 0.085, 14)), mat('#fbf4e6', { roughness: 0.4 }));
    const alca = malha(geo('alca', () => new THREE.TorusGeometry(0.026, 0.008, 6, 12, Math.PI)), mat('#fbf4e6', { roughness: 0.4 }), 0.042, 0, 0);
    alca.rotation.z = -Math.PI / 2;
    caneca.add(corpoCaneca, alca);
    caneca.position.set(0, -0.215, 0.07);
    caneca.rotation.x = 1.75;
    caneca.visible = false;
    d.cotovelo.add(caneca);

    p = { tronco, torso, cabeca, olhos, d, e, caneca };
    aplicarPose();
  }

  function aplicarPose() {
    p.tronco.rotation.x = pose.incl;
    p.cabeca.rotation.set(pose.cabX, pose.cabY, 0);
    p.d.ombro.rotation.set(pose.omD, 0, pose.abre);
    p.e.ombro.rotation.set(pose.omE, 0, -pose.abre);
    p.d.cotovelo.rotation.set(pose.cotD, 0, -pose.giro);
    p.e.cotovelo.rotation.set(pose.cotE, 0, 0.28);
  }

  // modo: 'foco' (digitando), 'pausa' (relaxado, tomando café), 'festa' (comemorando), 'ocioso'
  function atualizar(t, dt, modo) {
    const s = t + fase;
    let a;
    if (modo === 'foco') {
      a = {
        incl: 0.11, cabX: 0.26 + Math.sin(s * 0.7) * 0.02, cabY: Math.sin(s * 0.31) * 0.07,
        omD: -0.95 + Math.sin(s * 13) * 0.04, cotD: -0.92 + Math.sin(s * 13) * 0.06,
        omE: -0.95 + Math.sin(s * 13 + 2.1) * 0.04, cotE: -0.92 + Math.sin(s * 13 + 2.1) * 0.06,
        abre: 0.1, giro: 0.28
      };
    } else if (modo === 'pausa') {
      const c = (s % 8) / 8;
      const gole = suave(0.08, 0.22, c) * (1 - suave(0.38, 0.52, c));
      a = {
        incl: -0.13, cabX: -0.05 - gole * 0.14, cabY: Math.sin(s * 0.45) * 0.38 * (1 - gole),
        omD: mistura(-0.62, -1.5, gole), cotD: mistura(-1.0, -1.55, gole),
        omE: -0.5, cotE: -0.9, abre: mistura(0.1, 0.02, gole), giro: mistura(0.28, 0.75, gole)
      };
    } else if (modo === 'festa') {
      const w = Math.sin(s * 9);
      a = {
        incl: -0.05, cabX: -0.18, cabY: Math.sin(s * 2) * 0.2,
        omD: -2.75 + w * 0.12, cotD: -0.35 - w * 0.25, omE: -2.75 - w * 0.12, cotE: -0.35 + w * 0.25,
        abre: 0.35, giro: 0
      };
    } else {
      a = {
        incl: 0.02, cabX: 0.03, cabY: Math.sin(s * 0.4) * 0.24,
        omD: -0.82, cotD: -1.0, omE: -0.82, cotE: -1.0, abre: 0.1, giro: 0.28
      };
    }
    const k = 1 - Math.exp(-dt * 6);
    for (const c in a) pose[c] += (a[c] - pose[c]) * k;
    aplicarPose();
    p.torso.scale.y = 1 + Math.sin(s * 1.8) * 0.014;
    p.caneca.visible = modo === 'pausa';
    const pisca = (s % 4.3) < 0.13 ? 0.12 : 1;
    for (const o of p.olhos) o.scale.y = 1.3 * pisca;
    const idade = Math.min(1, (performance.now() - nasceu) / 480);
    raiz.scale.setScalar(Math.max(0.001, saltar(idade)));
  }

  montar();

  return {
    grupo: raiz,
    atualizar,
    definir(novo) { cfg = normalizarChar(novo); montar(); },
    descartar() { raiz.clear(); mats.forEach(m => m.dispose()); mats = []; }
  };
}
