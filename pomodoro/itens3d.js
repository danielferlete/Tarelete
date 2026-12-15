// Modelos 3D dos itens do catálogo (snacks, diversões, plantas, computadores, pets e seus mimos),
// as miniaturas usadas no guarda-roupa e na geladeira, e os "emotes" que flutuam sobre os personagens.
import * as THREE from 'three';
import { ITEM } from './catalogo.js?v=2';
import { criarPersonagem } from './personagem.js?v=2';

const TAU = Math.PI * 2;
const M = (cor, o) => new THREE.MeshStandardMaterial(Object.assign({ color: cor, roughness: 0.7, metalness: 0 }, o));
const L = (cor, o) => new THREE.MeshBasicMaterial(Object.assign({ color: cor }, o));
function malha(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
const caixa = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cil = (rt, rb, h, s = 14) => new THREE.CylinderGeometry(rt, rb, h, s);
const esf = (r, ws = 14, hs = 10) => new THREE.SphereGeometry(r, ws, hs);
const cone = (r, h, s = 10) => new THREE.ConeGeometry(r, h, s);
function bola(mat, rx, ry, rz, x = 0, y = 0, z = 0) {
  const m = malha(esf(1), mat, x, y, z);
  m.scale.set(rx, ry, rz);
  return m;
}
const grupo = (...filhos) => { const g = new THREE.Group(); filhos.forEach(f => g.add(f)); return g; };
const girar = (o, x = 0, y = 0, z = 0) => { o.rotation.set(x, y, z); return o; };

export function descartarObjeto(obj) {
  obj.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
    ms.forEach(m => { if (m.map) m.map.dispose(); m.dispose(); });
  });
}

// ───────────────────────── Peças comuns ─────────────────────────

const prato = (r = 0.07) => malha(cil(r, r * 0.78, 0.01, 22), M('#fbf7ef', { roughness: 0.4 }), 0, 0.005, 0);
function copo(corLiquido, nivel = 0.06) {
  const vidro = new THREE.Mesh(cil(0.033, 0.027, 0.092, 18), M('#dff3ff', { transparent: true, opacity: 0.3, roughness: 0.08, depthWrite: false }));
  vidro.position.y = 0.046;
  vidro.renderOrder = 2;
  return grupo(vidro, malha(cil(0.029, 0.025, nivel, 18), M(corLiquido, { roughness: 0.25 }), 0, 0.006 + nivel / 2, 0));
}
function vaso(cor = '#c8693f', r = 0.042, h = 0.05) {
  return grupo(
    malha(cil(r, r * 0.74, h, 16), M(cor), 0, h / 2, 0),
    malha(cil(r * 1.08, r * 1.08, h * 0.22, 16), M(cor), 0, h * 0.92, 0),
    malha(cil(r * 0.9, r * 0.9, 0.006, 16), M('#4a3526', { roughness: 1 }), 0, h + 0.003, 0)
  );
}
function osso(cor, escala = 1) {
  const m = M(cor, { roughness: 0.55 });
  const g = grupo(girar(malha(cil(0.012, 0.012, 0.08, 8), m, 0, 0.022, 0), 0, 0, Math.PI / 2));
  for (const x of [-0.04, 0.04]) for (const z of [-0.012, 0.012]) g.add(malha(esf(0.018, 10, 8), m, x, 0.022, z));
  g.scale.setScalar(escala);
  return g;
}

// ───────────────────────── Snacks e bebidas ─────────────────────────

const SNACKS = {
  ovo() {
    return grupo(prato(0.06), malha(cil(0.03, 0.02, 0.034, 14), M('#7fb7d9'), 0, 0.027, 0), bola(M('#fff8ea', { roughness: 0.5 }), 0.03, 0.04, 0.03, 0, 0.066, 0));
  },
  iogurte() {
    const colher = grupo(malha(cil(0.004, 0.004, 0.08, 6), M('#cfd4da', { metalness: 0.6, roughness: 0.3 }), 0, 0.04, 0));
    colher.position.set(0.012, 0.05, 0);
    colher.rotation.z = -0.35;
    return grupo(
      malha(cil(0.038, 0.03, 0.07, 16), M('#fdfdfb', { roughness: 0.4 }), 0, 0.035, 0),
      malha(cil(0.0385, 0.035, 0.03, 16), M('#ff8fab'), 0, 0.04, 0),
      malha(cil(0.034, 0.034, 0.006, 16), M('#fff3f6'), 0, 0.071, 0), colher
    );
  },
  barrinha() {
    return grupo(
      malha(caixa(0.07, 0.022, 0.036), M('#5a3a22'), 0.028, 0.012, 0),
      malha(caixa(0.075, 0.026, 0.04), M('#58b368', { roughness: 0.35 }), -0.03, 0.013, 0),
      malha(caixa(0.012, 0.027, 0.041), M('#f4d35e', { roughness: 0.35 }), 0, 0.0135, 0)
    );
  },
  sanduiche() {
    const g = grupo(prato(0.075));
    const fatia = (cor, y, h, r = 0.064) => girar(malha(cil(r, r, h, 3), M(cor), 0, y, 0), 0, 0.5, 0);
    g.add(fatia('#f1ddb0', 0.019, 0.016), fatia('#6fbf5f', 0.031, 0.008, 0.07), fatia('#f2a03d', 0.039, 0.01), fatia('#fff3d6', 0.047, 0.006), fatia('#f1ddb0', 0.058, 0.016));
    return g;
  },
  pipoca() {
    const g = grupo(malha(cil(0.05, 0.036, 0.085, 14), M('#e5533d'), 0, 0.0425, 0), malha(cil(0.0515, 0.045, 0.03, 14), M('#fff6e6'), 0, 0.05, 0));
    const milho = M('#fff3c4', { roughness: 0.9 });
    [[0, 0.098, 0], [0.025, 0.09, 0.012], [-0.024, 0.09, -0.01], [0.004, 0.09, -0.028], [-0.01, 0.092, 0.026], [0.02, 0.105, -0.008], [-0.016, 0.106, 0.008]]
      .forEach(([x, y, z]) => g.add(malha(esf(0.02, 8, 6), milho, x, y, z)));
    return g;
  },
  coxinha() {
    const m = M('#d9902f', { roughness: 0.95 });
    return grupo(prato(0.065), bola(m, 0.042, 0.038, 0.042, 0, 0.046, 0), malha(cone(0.035, 0.07, 14), m, 0, 0.095, 0));
  },
  pizza() {
    const g = grupo(prato(0.085));
    g.add(girar(malha(cil(0.075, 0.075, 0.012, 3), M('#f6c74e'), 0, 0.016, 0), 0, Math.PI / 6, 0));
    g.add(girar(malha(caixa(0.118, 0.018, 0.02), M('#d9a05a'), 0, 0.019, -0.04), 0, 0, 0));
    [[0, 0.02], [-0.022, -0.012], [0.024, -0.01]].forEach(([x, z]) => g.add(malha(cil(0.013, 0.013, 0.005, 10), M('#c8372d'), x, 0.0245, z)));
    return g;
  },
  donut() {
    const g = grupo(prato(0.07));
    g.add(girar(malha(new THREE.TorusGeometry(0.036, 0.021, 10, 22), M('#d9a05a'), 0, 0.031, 0), Math.PI / 2));
    const cob = girar(malha(new THREE.TorusGeometry(0.036, 0.021, 10, 22, TAU), M('#ff8fab', { roughness: 0.35 }), 0, 0.037, 0), Math.PI / 2);
    cob.scale.z = 0.72;
    g.add(cob);
    const cores = ['#ffffff', '#f4d35e', '#4a90d9', '#58b368'];
    for (let i = 0; i < 8; i++) {
      const a = i * 0.83;
      g.add(girar(malha(caixa(0.011, 0.004, 0.004), M(cores[i % 4]), Math.cos(a) * 0.036, 0.054, Math.sin(a) * 0.036), 0, a * 2.1, 0));
    }
    return g;
  },
  batata() {
    const g = grupo(girar(malha(cil(0.045, 0.032, 0.075, 4), M('#e5533d'), 0, 0.0375, 0), 0, Math.PI / 4, 0));
    g.children[0].scale.z = 0.6;
    const m = M('#f6d35b');
    for (let i = 0; i < 9; i++) {
      const x = -0.03 + (i % 5) * 0.015, z = i < 5 ? -0.006 : 0.008;
      g.add(girar(malha(caixa(0.01, 0.07, 0.01), m, x, 0.082 + (i % 3) * 0.008, z), (i % 2 ? 0.1 : -0.1), 0, (x * 6)));
    }
    return g;
  },
  agua: () => copo('#8fd3ff'),
  suco() {
    const g = copo('#ff9f1c', 0.066);
    g.add(girar(malha(cil(0.004, 0.004, 0.12, 6), M('#e5533d'), 0.01, 0.075, 0), 0, 0, -0.22));
    g.add(girar(malha(cil(0.022, 0.022, 0.005, 14), M('#ffb347'), -0.03, 0.094, 0), Math.PI / 2, 0, 0));
    return g;
  },
  cafe() {
    const m = M('#fbf4e6', { roughness: 0.4 });
    const g = grupo(malha(cil(0.042, 0.036, 0.085, 16), m, 0, 0.0425, 0), girar(malha(new THREE.TorusGeometry(0.026, 0.008, 6, 12, Math.PI), m, 0.042, 0.044, 0), 0, 0, -Math.PI / 2),
      malha(cil(0.037, 0.037, 0.004, 16), M('#4a2c1a', { roughness: 0.3 }), 0, 0.082, 0));
    const fumaca = L('#ffffff', { transparent: true, opacity: 0.35, depthWrite: false });
    const f1 = new THREE.Mesh(esf(0.012, 8, 6), fumaca), f2 = new THREE.Mesh(esf(0.009, 8, 6), fumaca);
    g.add(f1, f2);
    g.userData.animar = t => {
      [f1, f2].forEach((f, i) => { const k = (t * 0.5 + i * 0.5) % 1; f.position.set(Math.sin(k * 6 + i) * 0.008, 0.095 + k * 0.07, 0); f.scale.setScalar(0.6 + k); });
    };
    return g;
  },
  energetico() {
    return grupo(
      malha(cil(0.029, 0.029, 0.11, 16), M('#16181d', { roughness: 0.3, metalness: 0.5 }), 0, 0.055, 0),
      malha(cil(0.0295, 0.0295, 0.05, 16), M('#9be22d', { roughness: 0.3, metalness: 0.3, emissive: '#3c6b00', emissiveIntensity: 0.4 }), 0, 0.055, 0),
      malha(cil(0.024, 0.027, 0.006, 16), M('#cfd4da', { metalness: 0.7, roughness: 0.3 }), 0, 0.113, 0)
    );
  },
  cha() {
    const m = M('#bfe3c6', { roughness: 0.4 });
    const g = grupo(malha(cil(0.062, 0.05, 0.008, 20), m, 0, 0.004, 0), malha(cil(0.046, 0.03, 0.05, 16), m, 0, 0.033, 0),
      girar(malha(new THREE.TorusGeometry(0.02, 0.006, 6, 12, Math.PI), m, 0.044, 0.034, 0), 0, 0, -Math.PI / 2),
      malha(cil(0.041, 0.041, 0.004, 16), M('#b5651d', { roughness: 0.3 }), 0, 0.055, 0),
      girar(malha(cil(0.0015, 0.0015, 0.05, 4), M('#ffffff'), -0.04, 0.045, 0.01), 0, 0, 0.5),
      malha(caixa(0.018, 0.022, 0.003), M('#f4d35e'), -0.055, 0.022, 0.01));
    return g;
  }
};

// ───────────────────────── Diversões ─────────────────────────
// Modeladas "em pé": frente virada para -Z (o rosto de quem segura).

function texturaCubo(semente) {
  const c = document.createElement('canvas');
  c.width = c.height = 48;
  const x = c.getContext('2d');
  const cores = ['#e5533d', '#f4d35e', '#58b368', '#4a90d9', '#f2a03d', '#ffffff'];
  x.fillStyle = '#1d1b1f';
  x.fillRect(0, 0, 48, 48);
  for (let i = 0; i < 9; i++) {
    x.fillStyle = cores[(semente * 7 + i * (semente + 2)) % 6];
    x.fillRect(2 + (i % 3) * 15.5, 2 + Math.floor(i / 3) * 15.5, 13, 13);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const DIVERSOES = {
  celular() {
    const tela = L('#bfe6ff');
    const g = grupo(malha(caixa(0.05, 0.095, 0.009), M('#22252e', { roughness: 0.35 })), malha(caixa(0.043, 0.082, 0.002), tela, 0, 0, -0.0055));
    g.userData = { onde: 'mao', pos: [0, 0.03, 0.02], incl: -0.35 };
    return g;
  },
  videogame() {
    const g = grupo(
      malha(caixa(0.19, 0.082, 0.018), M('#7fd1c2', { roughness: 0.5 })),
      malha(caixa(0.1, 0.062, 0.002), L('#2b3a55'), 0, 0, -0.0102),
      malha(caixa(0.03, 0.01, 0.004), M('#2b2622'), -0.07, 0, -0.011), malha(caixa(0.01, 0.03, 0.004), M('#2b2622'), -0.07, 0, -0.011),
      malha(cil(0.008, 0.008, 0.005, 10), M('#ff8fab'), 0.064, 0.012, -0.011), malha(cil(0.008, 0.008, 0.005, 10), M('#f4d35e'), 0.08, -0.008, -0.011)
    );
    g.children.slice(4).forEach(b => { b.rotation.x = Math.PI / 2; });
    const luz = g.children[1].material;
    g.userData = { onde: 'frente', pos: [0, 0.02, 0.02], incl: 0.95, animar: t => luz.color.setHSL((t * 0.15) % 1, 0.55, 0.45) };
    return g;
  },
  cubo() {
    const mats = [0, 1, 2, 3, 4, 5].map(i => M('#ffffff', { map: texturaCubo(i + 1), roughness: 0.45 }));
    const c = malha(caixa(0.075, 0.075, 0.075), mats);
    const g = grupo(c);
    g.userData = { onde: 'frente', pos: [0, 0.03, 0.03], incl: 0.5, animar: t => { c.rotation.y = Math.floor(t * 1.5) * (Math.PI / 2) + Math.min(1, (t * 1.5 % 1) * 3) * (Math.PI / 2); } };
    return g;
  },
  ukulele() {
    const mad = M('#c98a4b', { roughness: 0.55 }), escuro = M('#4a2f1c');
    const g = grupo(
      bola(mad, 0.075, 0.062, 0.026, 0.05, 0, 0), bola(mad, 0.056, 0.048, 0.026, -0.03, 0, 0),
      malha(caixa(0.17, 0.02, 0.012), escuro, -0.15, 0, -0.012), malha(caixa(0.04, 0.032, 0.012), escuro, -0.25, 0, -0.012),
      girar(malha(cil(0.02, 0.02, 0.004, 14), M('#2b1a10'), 0.02, 0, -0.026), Math.PI / 2), malha(caixa(0.012, 0.04, 0.008), escuro, 0.085, 0, -0.027)
    );
    g.userData = { onde: 'frente', pos: [0.02, -0.04, 0.0], incl: 0.15, rolar: 0.18 };
    return g;
  },
  ioio() {
    const m = M('#e5533d', { roughness: 0.35 });
    const disco = grupo(girar(malha(cil(0.03, 0.03, 0.012, 16), m, 0, 0, -0.009), Math.PI / 2), girar(malha(cil(0.03, 0.03, 0.012, 16), m, 0, 0, 0.009), Math.PI / 2),
      girar(malha(cil(0.012, 0.012, 0.012, 10), M('#f4d35e'), 0, 0, -0.016), Math.PI / 2));
    const fio = new THREE.Mesh(cil(0.0015, 0.0015, 1, 4), L('#ffffff'));
    const g = grupo(disco, fio);
    g.userData = {
      onde: 'mao', pos: [0, -0.01, 0.01], incl: 0,
      animar: t => {
        const d = 0.06 + (0.5 - 0.5 * Math.cos(t * 4)) * 0.32;
        disco.position.y = -d;
        disco.rotation.z = t * 14;
        fio.scale.y = d;
        fio.position.y = -d / 2;
      }
    };
    return g;
  },
  trico() {
    const la = M('#ff8fab', { roughness: 1 }), agulha = M('#e8e2d6', { roughness: 0.4 });
    const g = grupo(
      girar(malha(cil(0.004, 0.004, 0.2, 6), agulha, 0.02, 0.02, 0), 0, 0, 0.9), girar(malha(cil(0.004, 0.004, 0.2, 6), agulha, -0.02, 0.02, 0), 0, 0, -0.9),
      malha(caixa(0.12, 0.09, 0.012), la, 0, -0.045, 0), malha(caixa(0.12, 0.012, 0.014), M('#ffd166', { roughness: 1 }), 0, -0.03, 0),
      malha(esf(0.035, 10, 8), la, 0.12, -0.11, 0.02)
    );
    g.userData = { onde: 'frente', pos: [0, 0.03, 0.02], incl: 0.5 };
    return g;
  }
};

export function criarLivro(cor) {
  const capa = M(cor, { roughness: 0.6 }), pag = M('#fffaf0', { roughness: 0.9 });
  const g = new THREE.Group();
  for (const lado of [1, -1]) {
    const metade = grupo(malha(caixa(0.095, 0.14, 0.01), capa, lado * 0.0475, 0, 0.006), malha(caixa(0.088, 0.13, 0.012), pag, lado * 0.046, 0, -0.004));
    metade.rotation.y = lado * 0.28;
    g.add(metade);
  }
  g.userData = { onde: 'frente', pos: [0, 0.05, 0.03], incl: 0.9 };
  return g;
}

// ───────────────────────── Itens da mesa ─────────────────────────
// Plantas: origem no tampo. Computadores: quem usa fica do lado -Z.

const PLANTAS = {
  suculenta() {
    const g = vaso('#f2efe6', 0.04, 0.042);
    const verde = M('#6fbf8f', { roughness: 0.6 });
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU, f = bola(verde, 0.012, 0.007, 0.028, Math.cos(a) * 0.024, 0.052, Math.sin(a) * 0.024);
      f.rotation.set(-0.5, -a + Math.PI / 2, 0, 'YXZ');
      g.add(f);
    }
    g.add(bola(M('#8fd3a8'), 0.014, 0.014, 0.014, 0, 0.06, 0));
    return g;
  },
  cacto() {
    const g = vaso('#c8693f', 0.042, 0.05);
    const verde = M('#4f9a55', { roughness: 0.8, flatShading: true });
    g.add(malha(new THREE.CapsuleGeometry(0.028, 0.07, 4, 8), verde, 0, 0.11, 0));
    g.add(girar(malha(new THREE.CapsuleGeometry(0.014, 0.03, 4, 6), verde, 0.036, 0.11, 0), 0, 0, -0.9), malha(new THREE.CapsuleGeometry(0.013, 0.02, 4, 6), verde, 0.052, 0.135, 0));
    g.add(bola(M('#ff8fab'), 0.014, 0.01, 0.014, 0, 0.178, 0));
    return g;
  },
  bonsai() {
    const g = grupo(malha(caixa(0.13, 0.03, 0.08), M('#5c7a99', { roughness: 0.5 }), 0, 0.015, 0), malha(caixa(0.115, 0.006, 0.066), M('#4a3526', { roughness: 1 }), 0, 0.032, 0));
    const tronco = M('#6b4a2f');
    g.add(girar(malha(cil(0.012, 0.018, 0.08, 7), tronco, -0.01, 0.07, 0), 0, 0, 0.35), girar(malha(cil(0.008, 0.012, 0.07, 7), tronco, 0.01, 0.125, 0), 0, 0, -0.7));
    const folha = M('#3f8f55', { roughness: 0.9, flatShading: true });
    [[0.05, 0.155, 0, 0.045], [-0.035, 0.13, 0.01, 0.036], [0.005, 0.185, -0.01, 0.034]].forEach(([x, y, z, r]) => g.add(bola(folha, r, r * 0.62, r, x, y, z)));
    return g;
  },
  girassol() {
    const g = vaso('#4a90d9', 0.04, 0.048);
    const verde = M('#4f9a55');
    g.add(malha(cil(0.006, 0.007, 0.13, 6), verde, 0, 0.11, 0));
    g.add(girar(bola(verde, 0.03, 0.004, 0.014, 0.028, 0.095, 0), 0, 0, 0.5), girar(bola(verde, 0.03, 0.004, 0.014, -0.028, 0.12, 0), 0, 0, -0.5));
    const flor = new THREE.Group();
    flor.position.set(0, 0.185, -0.01);
    flor.rotation.x = -0.35;
    const petala = M('#ffcf33', { roughness: 0.6 });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      flor.add(girar(bola(petala, 0.011, 0.026, 0.005, Math.cos(a) * 0.04, Math.sin(a) * 0.04, 0), 0, 0, a - Math.PI / 2));
    }
    flor.add(bola(M('#6b3f1d', { roughness: 1 }), 0.027, 0.027, 0.012, 0, 0, -0.003));
    g.add(flor);
    g.userData.animar = t => { flor.rotation.z = Math.sin(t * 1.3) * 0.12; };
    return g;
  },
  carnivora() {
    const g = vaso('#7b6cf0', 0.042, 0.05);
    const verde = M('#58b368');
    g.add(girar(malha(cil(0.007, 0.009, 0.1, 6), verde, 0.01, 0.1, 0), 0, 0, -0.2));
    const cab = new THREE.Group();
    cab.position.set(0.02, 0.155, 0);
    cab.rotation.set(0.2, Math.PI, 0);
    const meia = () => new THREE.SphereGeometry(0.04, 14, 8, 0, TAU, 0, Math.PI / 2);
    const cima = grupo(malha(meia(), verde), malha(cil(0.036, 0.036, 0.004, 14), M('#c8372d'), 0, 0.002, 0));
    const baixo = grupo(girar(malha(meia(), verde), Math.PI), malha(cil(0.036, 0.036, 0.004, 14), M('#c8372d'), 0, -0.002, 0));
    const dente = M('#ffffff');
    for (let i = 0; i < 6; i++) {
      const a = -0.9 + i * 0.36;
      cima.add(girar(malha(cone(0.006, 0.016, 5), dente, Math.sin(a) * 0.034, -0.006, Math.cos(a) * 0.034), Math.PI));
      baixo.add(malha(cone(0.006, 0.016, 5), dente, Math.sin(a + 0.18) * 0.034, 0.006, Math.cos(a + 0.18) * 0.034));
    }
    cab.add(cima, baixo);
    g.add(cab);
    for (const [x, c] of [[-0.02, 0.5], [0.03, -0.6]]) g.add(girar(bola(verde, 0.028, 0.004, 0.012, x, 0.075, 0), 0, 0, c));
    g.userData.animar = t => {
      const abre = 0.12 + Math.max(0, Math.sin(t * 1.7)) * 0.5;
      cima.rotation.x = -abre;
      baixo.rotation.x = abre * 0.5;
      cab.rotation.z = Math.sin(t * 0.8) * 0.15;
    };
    return g;
  }
};

function notebook(corCaixa, corTela, opc = {}) {
  const m = M(corCaixa, { roughness: 0.35, metalness: 0.3 });
  const tela = L(corTela);
  const tampa = grupo(malha(caixa(0.31, 0.21, 0.012), m, 0, 0.105, 0), new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.18), tela));
  tampa.children[1].position.set(0, 0.105, -0.0065);
  tampa.children[1].rotation.y = Math.PI;
  tampa.position.set(0, 0.016, 0.1);
  tampa.rotation.x = 0.28;
  const g = grupo(malha(caixa(0.31, 0.016, 0.21), m, 0, 0.008, 0), malha(caixa(0.26, 0.002, 0.1), M(opc.teclas || '#b9bec6', { roughness: 0.6 }), 0, 0.017, -0.03), tampa);
  g.userData.tela = tela;
  return g;
}

const COMPUTADORES = {
  notebook: () => notebook('#d9dde3', '#cfe6ff'),
  gamer() {
    const g = notebook('#1d1f26', '#7ef0c0', { teclas: '#2b2e38' });
    const rgb = L('#ff3d7f');
    g.add(malha(caixa(0.3, 0.006, 0.006), rgb, 0, 0.004, -0.106), malha(caixa(0.26, 0.003, 0.1), rgb, 0, 0.0165, -0.03));
    g.children[g.children.length - 1].scale.set(1, 0.5, 1);
    g.userData.animar = t => rgb.color.setHSL((t * 0.2) % 1, 0.9, 0.55);
    return g;
  },
  retro() {
    const bege = M('#e6dcc3', { roughness: 0.7 }), tela = L('#8ff0a4');
    const g = grupo(
      malha(caixa(0.24, 0.19, 0.19), bege, 0, 0.135, 0.07), malha(caixa(0.2, 0.15, 0.01), M('#2b2622'), 0, 0.14, -0.027),
      malha(caixa(0.14, 0.03, 0.12), bege, 0, 0.022, 0.07), malha(caixa(0.28, 0.022, 0.1), bege, 0, 0.011, -0.085),
      malha(caixa(0.25, 0.006, 0.075), M('#cfc4a8'), 0, 0.024, -0.085), malha(caixa(0.03, 0.012, 0.004), M('#e5533d'), 0.085, 0.052, -0.026)
    );
    const vidro = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.13), tela);
    vidro.position.set(0, 0.142, -0.0325);
    vidro.rotation.y = Math.PI;
    g.add(vidro);
    g.userData.tela = tela;
    return g;
  },
  maquina() {
    const corpo = M('#2a9d8f', { roughness: 0.45 }), preto = M('#22252e', { roughness: 0.4 });
    const g = grupo(
      malha(caixa(0.27, 0.05, 0.2), corpo, 0, 0.025, 0), malha(caixa(0.27, 0.06, 0.09), corpo, 0, 0.075, 0.055),
      girar(malha(cil(0.022, 0.022, 0.3, 12), preto, 0, 0.115, 0.06), 0, 0, Math.PI / 2),
      girar(malha(caixa(0.19, 0.16, 0.003), M('#fffdf6', { roughness: 0.9 }), 0, 0.2, 0.075), 0.12, 0, 0)
    );
    const tecla = M('#f5f1e8', { roughness: 0.5 });
    for (let l = 0; l < 3; l++) for (let c = 0; c < 9; c++) g.add(malha(cil(0.01, 0.01, 0.008, 8), tecla, -0.108 + c * 0.027 + l * 0.006, 0.054 + l * 0.006, -0.075 + l * 0.03));
    g.userData.tela = null;
    return g;
  }
};

// ───────────────────────── Mimos de pet ─────────────────────────

const MIMOS = {
  bolinha() {
    const g = grupo(malha(esf(0.05, 16, 12), M('#e5533d', { roughness: 0.5 }), 0, 0.05, 0), girar(malha(new THREE.TorusGeometry(0.05, 0.006, 6, 20), M('#ffffff'), 0, 0.05, 0), 0.5, 0.3, 0));
    return g;
  },
  novelo() {
    const la = M('#c8b6ff', { roughness: 1 });
    const g = grupo(malha(esf(0.055, 14, 10), la, 0, 0.055, 0));
    [[0.4, 0, 0], [1.2, 0.8, 0], [0.2, 1.6, 0.9], [1.5, 2.4, 0.3]].forEach(([x, y, z]) => g.add(girar(malha(new THREE.TorusGeometry(0.056, 0.005, 5, 18), M('#b39df2', { roughness: 1 }), 0, 0.055, 0), x, y, z)));
    g.add(girar(malha(cil(0.004, 0.004, 0.1, 5), la, 0.085, 0.006, 0.02), 0, 0.4, Math.PI / 2));
    return g;
  },
  osso: () => osso('#7fc8f0', 1.25),
  racao() {
    const g = grupo(malha(cil(0.075, 0.058, 0.04, 18), M('#e5533d', { roughness: 0.5 }), 0, 0.02, 0), bola(M('#8a5a3b', { roughness: 1 }), 0.062, 0.016, 0.062, 0, 0.04, 0));
    return g;
  },
  peixinho() {
    const prata = M('#8fb8d9', { roughness: 0.35, metalness: 0.3 });
    const g = grupo(prato(0.075), bola(prata, 0.05, 0.018, 0.024, -0.008, 0.026, 0), girar(malha(cone(0.022, 0.032, 4), prata, 0.052, 0.026, 0), 0, 0, Math.PI / 2), malha(esf(0.005, 6, 5), M('#1d1b1f'), -0.04, 0.034, 0.014));
    g.children[2].scale.z = 0.3;
    return g;
  },
  biscoito() {
    const g = grupo(prato(0.065), osso('#d9a05a', 0.62), osso('#c98a4b', 0.62));
    g.children[1].position.set(-0.012, 0.004, 0.012);
    g.children[2].position.set(0.012, 0.016, -0.008);
    g.children[2].rotation.y = 0.9;
    return g;
  }
};

const FABRICAS = Object.assign({}, SNACKS, DIVERSOES, PLANTAS, COMPUTADORES, MIMOS);
const ESCALA = { snack: 1.45, planta: 1.35, brinquedo: 1.15, petisco: 1.1, diversao: 1.25, computador: 1 };

// Cria o modelo de um item do catálogo (ou null se o item não tem modelo próprio).
export function criarItem(id) {
  const it = ITEM[id];
  if (!it || !FABRICAS[id]) return null;
  const g = FABRICAS[id]();
  g.scale.multiplyScalar(ESCALA[it.slot] || 1);
  g.userData.id = id;
  return g;
}

// ───────────────────────── Objetos de cena ─────────────────────────
// O que o personagem segura ao interagir com o cenário. `firme` mantém o objeto nivelado
// com o chão, apontando para onde o personagem olha, por mais que a mão gire.

const PROPS = {
  regador() {
    const m = M('#4ab3c9', { roughness: 0.4 });
    const gotas = [0, 1, 2].map(() => malha(esf(0.012, 6, 5), L('#8fd8ff')));
    const g = grupo(
      malha(cil(0.07, 0.08, 0.13, 14), m, 0, 0.065, 0),
      girar(malha(cil(0.014, 0.02, 0.17, 8), m, 0, 0.11, 0.13), 1.0),
      girar(malha(cil(0.03, 0.016, 0.02, 10), m, 0, 0.157, 0.203), 1.0),
      girar(malha(new THREE.TorusGeometry(0.05, 0.011, 6, 14, Math.PI), m, 0, 0.08, -0.075), 0, Math.PI / 2, -Math.PI / 2),
      ...gotas
    );
    g.userData = {
      onde: 'mao', pos: [0, -0.08, 0.03], firme: 0.42,
      animar: t => gotas.forEach((gt, i) => { const k = (t * 1.3 + i / 3) % 1; gt.position.set((i - 1) * 0.014, 0.15 - k * 0.5, 0.215 + k * 0.05); gt.scale.setScalar(1 - k * 0.5); })
    };
    return g;
  },
  vara() {
    const linha = new THREE.Mesh(cil(0.003, 0.003, 1, 4), L('#ffffff'));
    const boia = grupo(malha(esf(0.035, 10, 8), M('#e5533d', { roughness: 0.4 })), malha(esf(0.03, 10, 8), M('#ffffff', { roughness: 0.4 }), 0, 0.018, 0));
    const ponta = [0, 0.86, 1.25];
    const cabo = malha(cil(0.012, 0.018, 1.55, 6), M('#7a5236', { roughness: 0.6 }), 0, 0.42, 0.62);
    cabo.rotation.x = Math.atan2(ponta[2], ponta[1]);
    const g = grupo(cabo, malha(cil(0.03, 0.03, 0.05, 10), M('#3a3f4b'), 0, 0.06, 0.06), linha, boia);
    g.userData = {
      onde: 'frente', pos: [0, -0.08, 0.02], firme: 0,
      animar: t => {
        const c = 1.62 + Math.sin(t * 2.1) * 0.03;
        linha.scale.y = c;
        linha.position.set(ponta[0], ponta[1] - c / 2, ponta[2]);
        boia.position.set(ponta[0], ponta[1] - c, ponta[2]);
      }
    };
    g.userData.animar(0);
    return g;
  },
  espeto() {
    const g = grupo(
      girar(malha(cil(0.007, 0.009, 0.62, 5), M('#7a5236'), 0, 0, 0.29), Math.PI / 2),
      girar(malha(cil(0.03, 0.03, 0.05, 12), M('#fff8ee', { roughness: 0.9 }), 0, 0, 0.56), Math.PI / 2),
      girar(malha(cil(0.031, 0.031, 0.012, 12), M('#d9a05a', { roughness: 0.9 }), 0, 0, 0.59), Math.PI / 2)
    );
    g.userData = { onde: 'mao', pos: [0, 0, 0.02], firme: 0.2 };
    return g;
  },
  livro() {
    return criarLivro('#4a90d9');
  }
};

export function criarProp(nome) {
  return PROPS[nome] ? PROPS[nome]() : null;
}

// ───────────────────────── Pets ─────────────────────────
// Origem no chão, olhando para +Z. modo: 'parado' | 'andando' | 'dormindo' | 'brincando' | 'comendo'

function quadrupede(o) {
  const g = new THREE.Group(), tudo = new THREE.Group();
  g.add(tudo);
  const m = M(o.cor, { roughness: 0.85 }), m2 = M(o.cor2, { roughness: 0.85 }), escuro = M('#1d1b1f', { roughness: 0.3 });
  const [cx, cy, cz] = o.corpo, r = o.cabeca, yc = o.pernaH + cy * 0.82, fase = Math.random() * 10;
  const corpo = bola(m, cx, cy, cz, 0, yc, 0);
  tudo.add(corpo, bola(m2, cx * 0.82, cy * 0.7, cz * 0.75, 0, yc - cy * 0.32, cz * 0.1));
  const yCab = yc + cy * 0.5 + r * 0.4;
  const cab = new THREE.Group();
  cab.position.set(0, yCab, cz * 0.8);
  tudo.add(cab);
  cab.add(bola(m, r, r * 0.92, r * 0.95));
  const [fx, fy, fz] = o.focinho;
  cab.add(bola(m2, r * fx, r * fy, r * fz, 0, -r * 0.22, r * 0.8));
  cab.add(bola(M(o.nariz || '#3a2a2a', { roughness: 0.4 }), r * 0.13, r * 0.1, r * 0.1, 0, -r * 0.13, r * (0.8 + fz * 0.9)));
  const olhos = [1, -1].map(l => { const e = bola(escuro, r * 0.12, r * 0.16, r * 0.06, l * r * 0.4, r * 0.12, r * 0.86); cab.add(e); return e; });

  const orelhas = [1, -1].map(l => {
    const pv = new THREE.Group();
    if (o.orelha === 'gato') {
      pv.position.set(l * r * 0.55, r * 0.72, 0);
      pv.add(girar(malha(cone(r * 0.34, r * 0.55, 4), m, 0, r * 0.2, 0), 0, Math.PI / 4, 0), girar(malha(cone(r * 0.2, r * 0.34, 4), M('#ffb4b4'), 0, r * 0.17, r * 0.07), 0, Math.PI / 4, 0));
      pv.rotation.z = -l * 0.3;
    } else if (o.orelha === 'cao') {
      pv.position.set(l * r * 0.8, r * 0.55, 0);
      pv.add(bola(M(o.cor3, { roughness: 0.9 }), r * 0.26, r * 0.52, r * 0.16, 0, -r * 0.4, 0));
      pv.rotation.z = l * 0.3;
    } else if (o.orelha === 'coelho') {
      pv.position.set(l * r * 0.38, r * 0.75, -r * 0.1);
      pv.add(bola(m, r * 0.22, r * 0.85, r * 0.13, 0, r * 0.75, 0), bola(M('#ffb4c2'), r * 0.12, r * 0.65, r * 0.05, 0, r * 0.75, r * 0.1));
      pv.rotation.z = -l * 0.14;
    } else {
      pv.position.set(l * r * 0.78, r * 0.62, -r * 0.1);
      pv.add(bola(m, r * 0.52, r * 0.52, r * 0.1), bola(M('#ffb4c2'), r * 0.36, r * 0.36, r * 0.06, 0, 0, r * 0.07));
    }
    cab.add(pv);
    return pv;
  });

  const pernas = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([l, f]) => {
    const pv = new THREE.Group();
    pv.position.set(l * cx * 0.55, o.pernaH, f * cz * 0.55);
    pv.add(malha(cil(o.pernaR, o.pernaR * 0.9, o.pernaH, 8), m, 0, -o.pernaH / 2, 0), bola(m2, o.pernaR * 1.15, o.pernaR * 0.7, o.pernaR * 1.4, 0, -o.pernaH + o.pernaR * 0.5, o.pernaR * 0.3));
    tudo.add(pv);
    return pv;
  });

  const rabo = new THREE.Group();
  rabo.position.set(0, yc + cy * 0.25, -cz * 0.88);
  tudo.add(rabo);
  if (o.rabo === 'gato') {
    let pai = rabo;
    for (let i = 0; i < 4; i++) {
      const seg = new THREE.Group();
      seg.position.y = i ? r * 0.42 : 0;
      seg.rotation.x = i ? 0.35 : -0.9;
      seg.add(malha(new THREE.CapsuleGeometry(r * 0.13, r * 0.36, 3, 8), m, 0, r * 0.2, 0));
      pai.add(seg);
      pai = seg;
    }
  } else if (o.rabo === 'cao') {
    rabo.add(malha(new THREE.CapsuleGeometry(r * 0.13, r * 0.6, 3, 8), m, 0, r * 0.38, 0));
    rabo.rotation.x = -0.7;
  } else if (o.rabo === 'coelho') {
    rabo.add(malha(esf(r * 0.34, 10, 8), m2, 0, -cy * 0.1, 0));
  } else {
    rabo.add(girar(malha(cil(r * 0.07, r * 0.03, r * 2.6, 6), M('#ffb4c2'), 0, -cy * 0.2, -r * 1.2), Math.PI / 2 - 0.15));
  }

  let passo = 0, baixo = 0, cabX = 0;
  return {
    grupo: g,
    atualizar(t, dt, modo, vel = 1) {
      const anda = modo === 'andando', dorme = modo === 'dormindo', come = modo === 'comendo', brinca = modo === 'brincando';
      if (anda) passo += dt * 13 * vel;
      const k = Math.min(1, dt * 7);
      baixo += ((dorme ? 1 : 0) - baixo) * k;
      cabX += ((dorme ? 0.5 : come ? 0.75 + Math.sin(t * 9) * 0.12 : brinca ? 0.25 : 0) - cabX) * k;
      const pulo = anda ? (o.pula ? Math.abs(Math.sin(passo * 0.5)) * 0.08 : Math.abs(Math.sin(passo)) * 0.01) : brinca ? Math.abs(Math.sin(t * 5 + fase)) * 0.05 : 0;
      tudo.position.y = pulo - baixo * o.pernaH * 0.8;
      tudo.rotation.x = brinca ? Math.sin(t * 5 + fase) * 0.14 : 0;
      pernas.forEach((pv, i) => {
        pv.rotation.x = anda ? Math.sin(passo + (i === 0 || i === 3 ? 0 : Math.PI)) * (o.pula ? 0.4 : 0.7) : 0;
        pv.scale.y = 1 - baixo * 0.75;
      });
      cab.rotation.set(cabX, dorme || come ? 0 : Math.sin(t * 0.6 + fase) * 0.4, dorme ? 0.2 : 0);
      cab.position.y = yCab - baixo * cy * 0.45 - (come ? cy * 0.25 : 0);
      const fechado = dorme || ((t + fase) % 3.7) < 0.12;
      olhos.forEach(e => { e.scale.y = r * 0.16 * (fechado ? 0.12 : 1); });
      corpo.scale.y = cy * (1 + Math.sin(t * (dorme ? 1.3 : 2.4) + fase) * 0.03);
      if (o.rabo === 'cao') rabo.rotation.z = dorme ? 0 : Math.sin(t * (brinca || anda ? 16 : 9)) * 0.6;
      else if (o.rabo === 'gato') rabo.rotation.z = Math.sin(t * 1.6 + fase) * (dorme ? 0.05 : 0.3);
      else if (o.rabo === 'rato') rabo.rotation.y = Math.sin(t * 3 + fase) * 0.3;
      if (o.orelha === 'coelho') orelhas.forEach((pv, i) => { pv.rotation.x = Math.sin(t * 2 + i) * 0.08 - baixo * 0.9; });
    }
  };
}

function periquito() {
  const g = new THREE.Group(), tudo = new THREE.Group();
  g.add(tudo);
  const verde = M('#6ccb5f'), amarelo = M('#ffe066'), escuro = M('#1d1b1f', { roughness: 0.3 });
  tudo.add(bola(verde, 0.04, 0.05, 0.045, 0, 0.055, 0), bola(M('#a5e28f'), 0.03, 0.035, 0.03, 0, 0.045, 0.02));
  const cab = grupo(bola(amarelo, 0.033, 0.031, 0.032), girar(malha(cone(0.012, 0.022, 6), M('#f2a03d'), 0, -0.004, 0.036), Math.PI / 2),
    bola(escuro, 0.005, 0.006, 0.003, 0.016, 0.006, 0.027), bola(escuro, 0.005, 0.006, 0.003, -0.016, 0.006, 0.027),
    bola(M('#7ab8ff'), 0.007, 0.005, 0.004, 0.024, -0.008, 0.018), bola(M('#7ab8ff'), 0.007, 0.005, 0.004, -0.024, -0.008, 0.018));
  cab.position.set(0, 0.112, 0.012);
  tudo.add(cab);
  const asas = [1, -1].map(l => {
    const pv = new THREE.Group();
    pv.position.set(l * 0.036, 0.075, 0);
    pv.add(bola(M('#4fae58'), 0.01, 0.036, 0.03, l * 0.004, -0.03, -0.006));
    tudo.add(pv);
    return pv;
  });
  tudo.add(girar(malha(caixa(0.022, 0.005, 0.07), M('#3f8fd9'), 0, 0.025, -0.06), 0.55));
  for (const l of [1, -1]) tudo.add(malha(cil(0.003, 0.003, 0.014, 4), M('#f2a03d'), l * 0.014, 0.006, 0.005));
  const fase = Math.random() * 10;
  return {
    grupo: g, noOmbro: true,
    atualizar(t, dt, modo) {
      const anda = modo === 'andando', dorme = modo === 'dormindo';
      const bate = anda ? Math.abs(Math.sin(t * 28)) * 1.2 : ((t + fase) % 5.5) < 0.5 && !dorme ? Math.abs(Math.sin(t * 30)) * 1.0 : 0;
      asas.forEach((pv, i) => { pv.rotation.z = (i ? -1 : 1) * bate; });
      cab.rotation.set(dorme ? 0.45 : modo === 'comendo' ? 0.5 + Math.sin(t * 10) * 0.2 : 0, dorme ? 0 : Math.sin(t * 0.9 + fase) * 0.5, dorme ? 0 : Math.sin(t * 2.3 + fase) * 0.18);
      tudo.position.y = dorme ? -0.006 : Math.abs(Math.sin(t * (modo === 'brincando' ? 7 : 2.2) + fase)) * (modo === 'brincando' ? 0.02 : 0.004);
    }
  };
}

const PETS = {
  gato: () => quadrupede({ cor: '#e8964a', cor2: '#fff1dc', corpo: [0.078, 0.07, 0.13], cabeca: 0.08, pernaH: 0.06, pernaR: 0.022, focinho: [0.5, 0.34, 0.3], nariz: '#ff8fab', orelha: 'gato', rabo: 'gato' }),
  cachorro: () => quadrupede({ cor: '#d9a05a', cor2: '#f6e6c8', cor3: '#a8702f', corpo: [0.088, 0.082, 0.15], cabeca: 0.09, pernaH: 0.08, pernaR: 0.026, focinho: [0.5, 0.42, 0.52], orelha: 'cao', rabo: 'cao' }),
  rato: () => quadrupede({ cor: '#b9b6bd', cor2: '#f3ecee', corpo: [0.042, 0.04, 0.062], cabeca: 0.042, pernaH: 0.018, pernaR: 0.01, focinho: [0.42, 0.36, 0.5], nariz: '#ff8fab', orelha: 'rato', rabo: 'rato' }),
  coelho: () => quadrupede({ cor: '#f7f3ee', cor2: '#ffffff', corpo: [0.072, 0.076, 0.1], cabeca: 0.07, pernaH: 0.04, pernaR: 0.022, focinho: [0.5, 0.36, 0.3], nariz: '#ff8fab', orelha: 'coelho', rabo: 'coelho', pula: true }),
  periquito
};

export function criarPet(id) {
  if (!PETS[id]) return null;
  const pet = PETS[id]();
  pet.id = id;
  pet.grupo.scale.setScalar(id === 'rato' ? 1.5 : id === 'periquito' ? 1.25 : 1.35);
  return pet;
}

// ───────────────────────── Emotes ─────────────────────────
// Símbolos que sobem e somem: z (dormindo), ♪ (dançando), ♥ (carinho), ✦ (café), ~ (chá)...

export function criarEmotes(pai) {
  const texturas = {}, vivos = [];
  const textura = (ch, cor) => {
    const chave = ch + cor;
    if (!texturas[chave]) {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const x = c.getContext('2d');
      x.font = '900 46px Nunito, "Segoe UI Symbol", system-ui, sans-serif';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.lineWidth = 7;
      x.lineJoin = 'round';
      x.strokeStyle = 'rgba(40,30,25,.55)';
      x.strokeText(ch, 32, 34);
      x.fillStyle = cor;
      x.fillText(ch, 32, 34);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      texturas[chave] = t;
    }
    return texturas[chave];
  };
  return {
    soltar(ch, pos, cor = '#ffffff', tam = 0.2) {
      if (vivos.length > 40) return;
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: textura(ch, cor), transparent: true, depthWrite: false, fog: false }));
      s.position.copy(pos);
      s.position.x += (Math.random() - 0.5) * 0.12;
      s.scale.setScalar(tam);
      s.renderOrder = 5;
      pai.add(s);
      vivos.push({ s, t: 0, vx: (Math.random() - 0.5) * 0.18, tam });
    },
    atualizar(dt) {
      for (let i = vivos.length - 1; i >= 0; i--) {
        const e = vivos[i];
        e.t += dt;
        const k = e.t / 1.7;
        e.s.position.y += dt * 0.34;
        e.s.position.x += e.vx * dt;
        e.s.material.opacity = 1 - k * k;
        e.s.scale.setScalar(e.tam * (0.6 + Math.min(1, k * 4) * 0.4));
        if (k >= 1) { pai.remove(e.s); e.s.material.dispose(); vivos.splice(i, 1); }
      }
    }
  };
}

// ───────────────────────── Miniaturas ─────────────────────────
// Cada item é desenhado uma vez numa imagem de fundo transparente. O CSS transforma a
// imagem em silhueta quando o item ainda está bloqueado.

let estudio = null;
const miniaturas = new Map();
const TAM = 168;

function prepararEstudio() {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  r.setPixelRatio(1);
  r.setSize(TAM, TAM, false);
  r.setClearColor(0x000000, 0);
  r.toneMapping = THREE.NeutralToneMapping;
  const cena = new THREE.Scene();
  cena.add(new THREE.HemisphereLight('#fff6ea', '#b9a48f', 2.0));
  const d = new THREE.DirectionalLight('#ffffff', 2.4);
  d.position.set(1.5, 2.5, 2.5);
  cena.add(d);
  const fundo = new THREE.DirectionalLight('#ffffff', 1.0);
  fundo.position.set(-2, 1, -2.5);
  cena.add(fundo);
  return { r, cena, cam: new THREE.PerspectiveCamera(28, 1, 0.01, 30) };
}

export function miniatura(id) {
  if (miniaturas.has(id)) return miniaturas.get(id);
  const it = ITEM[id];
  let url = '';
  try {
    if (!estudio) estudio = prepararEstudio();
    const { r, cena, cam } = estudio;
    let obj = null, alvo = null, dir = [0.5, 0.5, 1], limpar = null;
    if (it && it.slot === 'acessorio') {
      const p = criarPersonagem({ pele: '#eadbc8', cabelo: 'careca', acessorio: id, camisa: '#d9d2c5', calca: '#b9b0a2' });
      p.atualizar(0, 0, { base: 'pe', gesto: '' });
      p.grupo.scale.setScalar(1);
      obj = p.grupo; alvo = p.cabeca; dir = [0.35, 0.12, 1];
      limpar = () => p.descartar();
    } else if (it && it.slot === 'pet') {
      const pet = criarPet(id);
      pet.atualizar(0, 0.016, 'parado');
      obj = pet.grupo; dir = [0.7, 0.3, 1];
    } else {
      obj = criarItem(id);
      if (it && (it.slot === 'computador' || it.slot === 'diversao')) dir = [-0.5, 0.45, -1];
      if (obj && obj.userData.animar) obj.userData.animar(0.4);
    }
    if (obj) {
      cena.add(obj);
      obj.updateMatrixWorld(true);
      const caixaLim = new THREE.Box3().setFromObject(alvo || obj);
      const centro = caixaLim.getCenter(new THREE.Vector3());
      const raio = caixaLim.getSize(new THREE.Vector3()).length() / 2;
      const dist = (raio / Math.sin((cam.fov / 2) * Math.PI / 180)) * 1.02;
      cam.position.set(...dir).normalize().multiplyScalar(dist).add(centro);
      cam.lookAt(centro);
      r.render(cena, cam);
      url = r.domElement.toDataURL('image/png');
      cena.remove(obj);
      if (limpar) limpar(); else descartarObjeto(obj);
    }
  } catch (e) {
    console.warn('miniatura', id, e);
  }
  miniaturas.set(id, url);
  return url;
}
