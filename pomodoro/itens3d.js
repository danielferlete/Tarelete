// Modelos 3D dos itens do catálogo (snacks, diversões, plantas, computadores, pets e seus mimos),
// as miniaturas usadas no guarda-roupa e na geladeira, e os "emotes" que flutuam sobre os personagens.
import * as THREE from 'three';
import { quadrupede } from './bichos.js?v=75';
import { ITEM } from './catalogo.js?v=75';
import { criarPersonagem } from './personagem.js?v=75';

const TAU = Math.PI * 2;
const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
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
const esf = (r, ws = 18, hs = 12) => new THREE.SphereGeometry(r, ws, hs);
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
    if (o.geometry && !o.geometry.userData.compartilhada) o.geometry.dispose();
    if (o.isSkinnedMesh && o.skeleton) o.skeleton.dispose();
    // Luz que projeta sombra guarda um mapa de sombra na placa de vídeo: sem isto ele ficava para trás a cada troca de cenário.
    if (o.isLight && o.dispose) o.dispose();
    if (o.isInstancedMesh) o.dispose();
    const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
    ms.forEach(m => {
      for (const k of ['map', 'emissiveMap', 'alphaMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'bumpMap']) if (m[k] && m[k].dispose && !m[k].userData.compartilhada) m[k].dispose();
      m.dispose();
    });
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

// Vapor subindo de um prato ou xícara quente (duas bolinhas que sobem e somem).
function vapor(g, y, x = 0, z = 0) {
  const fumaca = L('#ffffff', { transparent: true, opacity: 0.35, depthWrite: false });
  const f1 = new THREE.Mesh(esf(0.012, 8, 6), fumaca), f2 = new THREE.Mesh(esf(0.009, 8, 6), fumaca);
  g.add(f1, f2);
  g.userData.animar = t => {
    [f1, f2].forEach((f, i) => { const k = (t * 0.5 + i * 0.5) % 1; f.position.set(x + Math.sin(k * 6 + i) * 0.008, y + k * 0.07, z); f.scale.setScalar(0.6 + k); });
  };
}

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
  // Casquinha de duas bolas, em pé num suporte, com calda e cereja.
  sorvete() {
    const g = grupo(malha(cil(0.03, 0.036, 0.022, 16), M('#f5f1e8', { roughness: 0.5 }), 0, 0.011, 0));
    g.add(girar(malha(cone(0.03, 0.085, 14), M('#d9a05a', { roughness: 0.9, flatShading: true }), 0, 0.058, 0), Math.PI));
    g.add(malha(cil(0.033, 0.03, 0.008, 14), M('#c98f45', { roughness: 0.9 }), 0, 0.103, 0));
    g.add(bola(M('#ff9fbd', { roughness: 0.6 }), 0.036, 0.032, 0.036, 0, 0.126, 0), bola(M('#fff3d6', { roughness: 0.6 }), 0.03, 0.028, 0.03, 0, 0.166, 0));
    g.add(bola(M('#7a4a2b', { roughness: 0.35 }), 0.022, 0.01, 0.022, 0, 0.186, 0), bola(M('#d92d3a', { roughness: 0.3 }), 0.011, 0.011, 0.011, 0, 0.2, 0));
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
  // Lámen instantâneo da Kin-Tanuki: copo com faixa vermelha e selos dourados, macarrão, ovo, naruto e cebolinha,
  // a tampa de papel meio aberta, o hashi atravessado por cima e o vapor subindo.
  lamen() {
    const g = grupo(malha(cil(0.046, 0.034, 0.095, 22), M('#fbf6ec', { roughness: 0.6 }), 0, 0.0475, 0));
    g.add(malha(cil(0.0466, 0.0428, 0.028, 22), M('#c8372d', { roughness: 0.5 }), 0, 0.066, 0));
    const ouro = M('#e0a526', { roughness: 0.35, metalness: 0.4 });
    for (let i = 0; i < 4; i++) {
      const a = i * TAU / 4 + Math.PI / 4;
      g.add(girar(malha(cil(0.011, 0.011, 0.003, 14), ouro, Math.cos(a) * 0.0452, 0.066, Math.sin(a) * 0.0452), 0, Math.PI - a, Math.PI / 2));
    }
    g.add(malha(new THREE.TorusGeometry(0.044, 0.003, 6, 24), M('#fbf6ec', { roughness: 0.6 }), 0, 0.095, 0));
    g.children[g.children.length - 1].rotation.x = Math.PI / 2;
    g.add(malha(cil(0.042, 0.042, 0.004, 22), M('#e9b96a', { roughness: 0.5 }), 0, 0.093, 0));       // caldo
    const fio = M('#f6dc96', { roughness: 0.55 });
    [[-0.014, -0.012, 0.4], [0.01, 0.014, 1.3], [0.018, -0.016, 2.2], [-0.02, 0.016, 2.9]].forEach(([x, z, r]) => {
      const m = girar(malha(new THREE.TorusGeometry(0.011, 0.0028, 6, 12, Math.PI * 1.6), fio, x, 0.0965, z), Math.PI / 2, 0, r);
      g.add(m);
    });
    g.add(bola(M('#ffffff', { roughness: 0.4 }), 0.015, 0.006, 0.012, 0.016, 0.098, 0.012), bola(M('#f7b52c', { roughness: 0.4 }), 0.008, 0.004, 0.007, 0.016, 0.1025, 0.012));
    const naruto = malha(cil(0.011, 0.011, 0.004, 16), M('#ffffff', { roughness: 0.5 }), -0.016, 0.098, 0.01);
    naruto.rotation.z = 0.25;
    g.add(naruto, girar(malha(new THREE.TorusGeometry(0.005, 0.0016, 5, 12), M('#ff6f9c'), -0.016, 0.1002, 0.01), Math.PI / 2, 0, 0));
    const cebolinha = M('#58b368', { roughness: 0.6 });
    [[0.004, -0.024], [-0.006, -0.02], [0.026, -0.004], [-0.028, -0.006]].forEach(([x, z]) => g.add(malha(cil(0.0035, 0.0035, 0.003, 8), cebolinha, x, 0.0975, z)));
    // A tampa presa na borda de trás, levantada e inclinada para trás, com o sol vermelho virado para a frente.
    g.add(girar(malha(cil(0.047, 0.047, 0.002, 22), M('#fffaf0', { roughness: 0.6 }), 0, 0.138, -0.063), 1.15, 0, 0),
      girar(malha(cil(0.017, 0.017, 0.0022, 18), M('#d6382e', { roughness: 0.45 }), 0, 0.1392, -0.0612), 1.15, 0, 0),
      girar(malha(new THREE.TorusGeometry(0.043, 0.0022, 6, 28), ouro, 0, 0.1392, -0.0612), 1.15 + Math.PI / 2, 0, 0));
    const hashi = M('#b9874f', { roughness: 0.6 });
    g.add(girar(malha(cil(0.0026, 0.0018, 0.15, 6), hashi, 0.006, 0.1, 0.006), 0, 0.12, Math.PI / 2), girar(malha(cil(0.0026, 0.0018, 0.15, 6), hashi, 0.006, 0.1, -0.006), 0, -0.05, Math.PI / 2));
    const fumaca = L('#ffffff', { transparent: true, opacity: 0.35, depthWrite: false });
    const f1 = new THREE.Mesh(esf(0.012, 8, 6), fumaca), f2 = new THREE.Mesh(esf(0.009, 8, 6), fumaca);
    g.add(f1, f2);
    g.userData.animar = tm => {
      [f1, f2].forEach((f, i) => { const k = (tm * 0.45 + i * 0.5) % 1; f.position.set(Math.sin(k * 6 + i) * 0.01 - 0.01, 0.105 + k * 0.07, 0.01); f.scale.setScalar(0.6 + k); });
    };
    return g;
  },
  // Taco gigante da Don Pimentón: casca dobrada em pé num suporte vermelho, recheio transbordando e a bandeirinha.
  tacao() {
    const g = grupo(malha(caixa(0.125, 0.012, 0.06), M('#c8322c', { roughness: 0.5 }), 0, 0.006, 0)), casca = M('#f0b944', { roughness: 0.8, side: THREE.DoubleSide }), ouro = M('#f2c230', { roughness: 0.45 });
    for (const l of [1, -1]) {
      g.add(girar(malha(caixa(0.125, 0.034, 0.005), M('#d8402f', { roughness: 0.5 }), 0, 0.026, l * 0.028), l * 0.2));
      g.add(girar(malha(cil(0.01, 0.01, 0.003, 14), ouro, 0, 0.027, l * 0.0325), Math.PI / 2 + l * 0.2));
      g.add(girar(malha(new THREE.CylinderGeometry(0.068, 0.068, 0.005, 26, 1, false, -Math.PI / 2, Math.PI), casca, 0, 0.082, l * 0.02), Math.PI / 2 + l * 0.24));
    }
    g.add(malha(caixa(0.1, 0.03, 0.024), M('#7a4326', { roughness: 0.95 }), 0, 0.054, 0));
    const verde = M('#78c257', { roughness: 0.8 }), verde2 = M('#4f9f45', { roughness: 0.8 }), tomate = M('#e5433a', { roughness: 0.45 }), queijo = M('#ffd23f', { roughness: 0.6 });
    for (let i = 0; i < 11; i++) g.add(bola(i % 2 ? verde : verde2, 0.014, 0.009, 0.013, -0.055 + i * 0.011, 0.079 + Math.sin(i / 10 * Math.PI) * 0.012, (i % 3 - 1) * 0.011));
    for (let i = 0; i < 6; i++) g.add(girar(malha(caixa(0.011, 0.011, 0.011), tomate, -0.045 + i * 0.018, 0.092 + Math.sin(i / 5 * Math.PI) * 0.01, (i % 2 - 0.5) * 0.018), i, i * 2, 0));
    for (let i = 0; i < 7; i++) g.add(girar(malha(caixa(0.022, 0.003, 0.004), queijo, -0.045 + i * 0.015, 0.1 + Math.sin(i / 6 * Math.PI) * 0.009, (i % 3 - 1) * 0.009), 0, i * 1.3, 0.3 * (i % 2 ? 1 : -1)));
    const pim = girar(malha(new THREE.ConeGeometry(0.008, 0.05, 10), M('#d8261f', { roughness: 0.25 }), 0.036, 0.114, 0.006), 0, 0, -1.9);
    g.add(pim, bola(verde2, 0.007, 0.007, 0.007, 0.013, 0.122, 0.006));
    g.add(malha(cil(0.0014, 0.0014, 0.085, 6), M('#e8d3a8'), -0.028, 0.132, 0), girar(malha(new THREE.ConeGeometry(0.016, 0.036, 3).scale(1, 1, 0.08), M('#1fa8a0', { roughness: 0.7 }), -0.01, 0.16, 0), 0, 0, -Math.PI / 2));
    return g;
  },
  // Alfajor da Doña Pausa: três bolachas com doce de leite, meia cobertura de chocolate, no papel dourado aberto.
  alfajor() {
    const papel = M('#e9b84a', { roughness: 0.3, metalness: 0.4, flatShading: true, side: THREE.DoubleSide }), g = grupo(prato(0.078)), azul = M('#5fa8dc', { roughness: 0.5 });
    const aberto = new THREE.CylinderGeometry(0.068, 0.045, 0.022, 14, 1, true), p = aberto.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { const k = 1 + (i % 2 ? 0.12 : -0.06); p.setXYZ(i, p.getX(i) * k, p.getY(i) + (i % 2 ? 0.004 : -0.003), p.getZ(i) * k); }
    aberto.computeVertexNormals();
    g.add(malha(aberto, papel, 0, 0.02, 0), malha(cil(0.045, 0.045, 0.002, 20), papel, 0, 0.0105, 0));
    const massa = M('#d9a566', { roughness: 0.9 }), doce = M('#b8672a', { roughness: 0.25 }), choco = M('#4a2a1a', { roughness: 0.3 });
    for (const y of [0.019, 0.041, 0.063]) g.add(malha(cil(0.043, 0.043, 0.012, 28), massa, 0, y, 0));
    for (const y of [0.03, 0.052]) { g.add(malha(cil(0.044, 0.044, 0.011, 28), doce, 0, y, 0)); for (let i = 0; i < 5; i++) g.add(bola(doce, 0.007, 0.008, 0.005, Math.sin(i * 1.3 + y * 50) * 0.043, y - 0.003, Math.cos(i * 1.3 + y * 50) * 0.043)); }
    g.add(malha(cil(0.044, 0.0452, 0.008, 28), choco, 0, 0.0725, 0));
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, h = 0.007 + (i * 7 % 5) * 0.003; g.add(bola(choco, 0.0085, h, 0.004, Math.sin(a) * 0.0435, 0.069 - h * 0.5, Math.cos(a) * 0.0435)); }
    // O selo da casa: um sol de glacê com a pausa no meio
    g.add(malha(cil(0.021, 0.021, 0.002, 22), M('#fff4dc', { roughness: 0.6 }), 0, 0.0775, 0));
    for (const s of [-1, 1]) g.add(malha(caixa(0.0055, 0.0024, 0.02), azul, s * 0.0062, 0.0783, 0));
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; g.add(girar(malha(caixa(0.003, 0.002, 0.008), M('#f2c230', { roughness: 0.5 }), Math.sin(a) * 0.029, 0.0775, Math.cos(a) * 0.029), 0, a, 0)); }
    return g;
  },
  // Picolé de polvo da Polvo Norte: cabeça sorridente, oito tentáculos de sabores diferentes, palito e um montinho de gelo.
  polvole() {
    const g = grupo(prato(0.066)), gelo = M('#dff6ff', { roughness: 0.1, transparent: true, opacity: 0.85 });
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.012 + (i % 3) * 0.016; g.add(girar(malha(caixa(0.02, 0.018, 0.02), gelo, Math.cos(a) * r, 0.019, Math.sin(a) * r), i, i * 1.7, i * 0.6)); }
    g.add(malha(caixa(0.013, 0.06, 0.006), M('#e2bd84', { roughness: 0.8 }), 0, 0.045, 0));
    const lilas = M('#9a7be8', { roughness: 0.4 });
    g.add(bola(lilas, 0.036, 0.042, 0.032, 0, 0.138, 0), bola(M('#c3aefa', { roughness: 0.3 }), 0.01, 0.012, 0.004, -0.013, 0.16, 0.0245));
    const sabores = ['#ff7fa8', '#ffb347', '#ffe066', '#8fdc7a', '#5fd0d8', '#6a9cf0', '#b57bee', '#ff8a6b'];
    sabores.forEach((cor, i) => {
      const a = (i + 0.5) / 8 * TAU, x = Math.sin(a), z = Math.cos(a);
      const curva = new THREE.CatmullRomCurve3([[0.02, 0.122], [0.034, 0.1], [0.036, 0.08], [0.046, 0.07], [0.056, 0.077]].map(([r, y]) => new THREE.Vector3(x * r, y, z * r * 0.9)));
      g.add(malha(new THREE.TubeGeometry(curva, 12, 0.0095, 8), M(cor, { roughness: 0.4 })), bola(M(cor, { roughness: 0.4 }), 0.0095, 0.0095, 0.0095, x * 0.056, 0.077, z * 0.0504));
    });
    const olho = M('#1d1b1f', { roughness: 0.2 }), branco = M('#ffffff');
    for (const s of [-1, 1]) g.add(bola(olho, 0.0055, 0.007, 0.004, s * 0.014, 0.137, 0.0305), bola(branco, 0.0019, 0.0022, 0.0015, s * 0.014 - 0.0015, 0.1395, 0.0342), bola(M('#ff9fc4'), 0.005, 0.003, 0.002, s * 0.022, 0.128, 0.0275));
    g.add(girar(malha(new THREE.TorusGeometry(0.0055, 0.0014, 6, 12, Math.PI), olho, 0, 0.129, 0.0325), 0, 0, Math.PI));
    // Gorrinho de esquimó: o Polvo mora no Norte
    g.add(girar(malha(new THREE.TorusGeometry(0.0285, 0.0075, 8, 22), M('#ffffff', { roughness: 1 }), 0, 0.163, 0), Math.PI / 2), malha(new THREE.SphereGeometry(0.027, 18, 9, 0, TAU, 0, Math.PI / 2), M('#e5533d', { roughness: 0.9 }), 0, 0.165, 0), bola(M('#ffffff', { roughness: 1 }), 0.009, 0.009, 0.009, 0, 0.196, 0));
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
  },

  // ── Prateleiras novas ──
  banana() {
    const m = M('#f6d23c', { roughness: 0.55 }), ponta = M('#5a3f1e', { roughness: 0.8 });
    const b = grupo(malha(new THREE.TorusGeometry(0.055, 0.0145, 10, 18, 1.7), m), malha(esf(0.0075, 8, 6), ponta, 0.055, 0, 0),
      girar(malha(cil(0.005, 0.007, 0.016, 6), ponta, Math.cos(1.7) * 0.055 - 0.008, Math.sin(1.7) * 0.055 + 0.002, 0), 0, 0, 1.7));
    b.rotation.set(Math.PI / 2, 0, 0);
    b.position.set(-0.022, 0.0145, -0.03);
    return grupo(b);
  },
  melancia() {
    const g = grupo(prato(0.07)), fatia = new THREE.Group();
    const meia = (r, h, cor) => girar(malha(new THREE.CylinderGeometry(r, r, h, 24, 1, false, -Math.PI / 2, Math.PI), M(cor, { roughness: 0.5 })), Math.PI / 2);
    fatia.add(meia(0.06, 0.024, '#3f9b4b'), meia(0.054, 0.0245, '#eaf5d3'), meia(0.05, 0.025, '#ef4b58'));
    const semente = M('#2a1c18', { roughness: 0.4 });
    for (const [x, y] of [[-0.026, -0.012], [0, -0.022], [0.026, -0.012], [-0.012, -0.034], [0.014, -0.036]]) for (const z of [-0.0128, 0.0128]) fatia.add(bola(semente, 0.003, 0.0045, 0.0015, x, y, z));
    fatia.position.set(0, 0.071, 0);
    fatia.rotation.y = 0.35;
    g.add(fatia);
    return g;
  },
  uvas() {
    const g = grupo(prato(0.07)), roxo = M('#6b3fa0', { roughness: 0.3 }), claro = M('#8a5cc2', { roughness: 0.3 });
    let n = 0;
    for (let camada = 0; camada < 2; camada++) for (let l = 0; l < 4 - camada; l++) for (let i = 0; i < 4 - camada - l; i++) {
      const x = (i - (3 - camada - l) / 2) * 0.021, z = -0.024 + l * 0.019 + camada * 0.009;
      g.add(malha(esf(0.0115, 10, 8), n++ % 3 ? roxo : claro, x, 0.021 + camada * 0.017, z));
    }
    g.add(girar(malha(cil(0.0025, 0.0025, 0.03, 5), M('#6b4a2b'), 0, 0.04, -0.04), 1.0), girar(bola(M('#58a05c'), 0.016, 0.002, 0.012, 0.018, 0.046, -0.045), 0.3, 0.4, 0.2));
    return g;
  },
  brigadeiro() {
    const g = grupo(prato(0.06)), doce = M('#4a2c1a', { roughness: 0.6 }), granulado = M('#2a1810', { roughness: 0.5 }), forminha = M('#ff8fab', { roughness: 0.8 });
    [[-0.022, 0.012, 1], [0.024, 0.006, 0.9], [0, -0.026, 0.95]].forEach(([x, z, k], n) => {
      g.add(malha(cil(0.024 * k, 0.015 * k, 0.014, 12), n === 1 ? M('#fff3d6', { roughness: 0.8 }) : forminha, x, 0.017, z), malha(esf(0.019 * k, 14, 10), doce, x, 0.034, z));
      for (let i = 0; i < 12; i++) {
        const a = i * 2.4 + n, e = 0.25 + (i % 4) * 0.33, r = 0.0192 * k;
        g.add(girar(malha(caixa(0.006, 0.002, 0.002), granulado, x + Math.cos(a) * Math.cos(e) * r, 0.034 + Math.sin(e) * r, z + Math.sin(a) * Math.cos(e) * r), a, e, a * 2));
      }
    });
    return g;
  },
  pudim() {
    const g = grupo(prato(0.075));
    g.add(malha(cil(0.062, 0.062, 0.003, 22), M('#b5651d', { roughness: 0.2 }), 0, 0.0115, 0),
      malha(cil(0.034, 0.05, 0.042, 22), M('#f4cf7c', { roughness: 0.35 }), 0, 0.033, 0),
      malha(cil(0.0345, 0.038, 0.012, 22), M('#a85a1e', { roughness: 0.2 }), 0, 0.0495, 0),
      malha(cil(0.011, 0.011, 0.004, 14), M('#7a3d12', { roughness: 0.25 }), 0, 0.0545, 0));
    return g;
  },
  bolo() {
    const g = grupo(prato(0.075)), massa = M('#e8963c', { roughness: 0.95 }), choco = M('#4a2c1a', { roughness: 0.3 });
    g.add(malha(caixa(0.066, 0.042, 0.046), massa, 0, 0.032, 0), malha(caixa(0.07, 0.011, 0.05), choco, 0, 0.0585, 0));
    for (const [x, h] of [[-0.022, 0.018], [0.004, 0.026], [0.024, 0.014]]) g.add(malha(caixa(0.011, h, 0.004), choco, x, 0.054 - h / 2, 0.0245));
    for (const [x, y] of [[-0.018, 0.03], [0.01, 0.022], [0.022, 0.04], [-0.006, 0.042]]) g.add(malha(caixa(0.005, 0.004, 0.002), M('#f2a03d'), x, y, 0.0232));
    return g;
  },
  paoqueijo() {
    const g = grupo(prato(0.072)), m = M('#ecc96f', { roughness: 0.95 }), tostado = M('#d9a441', { roughness: 0.95 });
    for (const [x, z, k] of [[-0.022, 0.012, 1], [0.024, 0.008, 0.92], [0.002, -0.026, 1.06]]) { g.add(bola(m, 0.025 * k, 0.02 * k, 0.025 * k, x, 0.028, z)); for (let i = 0; i < 4; i++) g.add(bola(tostado, 0.006, 0.002, 0.005, x + Math.cos(i * 1.9 + k * 9) * 0.011, 0.0465 * (0.93 + k * 0.07) - (i % 2) * 0.002, z + Math.sin(i * 1.9 + k * 9) * 0.011)); }
    return g;
  },
  croissant() {
    const g = grupo(prato(0.078)), m = M('#dba052', { roughness: 0.75 }), risco = M('#b97a34', { roughness: 0.75 });
    for (let i = -4; i <= 4; i++) {
      const a = i * 0.27, k = 1 - Math.pow(Math.abs(i) / 4, 1.6) * 0.72, x = Math.sin(a) * 0.05, z = 0.034 - Math.cos(a) * 0.05;
      g.add(girar(bola(i % 2 ? risco : m, 0.011 * k + 0.003, 0.02 * k + 0.004, 0.025 * k + 0.004, x, 0.012 + 0.02 * k, z), 0, -a, 0));
    }
    return g;
  },
  acai() {
    const g = grupo(malha(cil(0.054, 0.032, 0.046, 20), M('#f5f1e8', { roughness: 0.4 }), 0, 0.023, 0), malha(cil(0.05, 0.05, 0.005, 20), M('#4a1e5c', { roughness: 0.35 }), 0, 0.0455, 0));
    const banana = M('#f8e7a0', { roughness: 0.6 }), granola = M('#c99a5b', { roughness: 0.95 });
    for (const [x, z] of [[-0.022, 0.016], [-0.002, 0.028], [0.02, 0.02]]) g.add(malha(cil(0.011, 0.011, 0.005, 12), banana, x, 0.05, z));
    for (let i = 0; i < 11; i++) g.add(malha(esf(0.0045, 6, 5), granola, -0.006 + Math.cos(i * 2.1) * 0.022, 0.05, -0.02 + Math.sin(i * 1.7) * 0.014));
    g.add(girar(malha(cil(0.0035, 0.0035, 0.08, 6), M('#cfd4da', { metalness: 0.6, roughness: 0.3 }), 0.034, 0.068, -0.006), 0, 0, -0.5));
    return g;
  },
  pastel() {
    const g = grupo(girar(malha(caixa(0.12, 0.002, 0.09), M('#ffffff', { roughness: 0.9 }), 0, 0.002, 0), 0, 0.3, 0));
    const m = M('#e6b65c', { roughness: 0.85 }), borda = M('#cf9a3f', { roughness: 0.85 });
    g.add(malha(caixa(0.1, 0.008, 0.058), borda, 0, 0.008, 0), bola(m, 0.044, 0.014, 0.024, 0, 0.014, 0));
    for (let i = 0; i < 6; i++) for (const z of [-0.027, 0.027]) g.add(malha(caixa(0.003, 0.0095, 0.008), m, -0.042 + i * 0.0168, 0.008, z));
    for (const [x, z] of [[-0.02, 0.004], [0.012, -0.006], [0.026, 0.008]]) g.add(bola(borda, 0.005, 0.002, 0.004, x, 0.0275, z));
    return g;
  },
  sushi() {
    const g = grupo(malha(caixa(0.13, 0.008, 0.075), M('#2a2f3a', { roughness: 0.35 }), 0, 0.004, 0));
    const arroz = M('#fbf8f0', { roughness: 0.9 }), salmao = M('#ff8a5c', { roughness: 0.4 }), nori = M('#1f2a22', { roughness: 0.6 });
    for (const x of [-0.04, -0.004]) {
      g.add(bola(arroz, 0.019, 0.011, 0.011, x, 0.018, -0.008), girar(bola(salmao, 0.022, 0.006, 0.012, x, 0.03, -0.008), 0, 0, 0));
      for (const dx of [-0.009, 0, 0.009]) g.add(girar(malha(caixa(0.0018, 0.0125, 0.022), M('#ffd9c4'), x + dx, 0.0305, -0.008), 0, 0.5, 0));
    }
    g.add(malha(cil(0.0135, 0.0135, 0.018, 14), nori, 0.04, 0.017, -0.012), malha(cil(0.0115, 0.0115, 0.0185, 14), arroz, 0.04, 0.0172, -0.012), malha(cil(0.0045, 0.0045, 0.019, 8), salmao, 0.04, 0.0174, -0.012));
    g.add(bola(M('#7ab648', { roughness: 0.8 }), 0.008, 0.006, 0.008, 0.05, 0.013, 0.02));
    const hashi = M('#b9874f', { roughness: 0.6 });
    for (const z of [0.022, 0.03]) g.add(girar(malha(cil(0.0022, 0.0016, 0.11, 6), hashi, -0.01, 0.0105, z), 0, 0, Math.PI / 2));
    return g;
  },
  onigiri() {
    const g = grupo(prato(0.065));
    g.add(girar(malha(cil(0.044, 0.044, 0.03, 3), M('#fbf8f0', { roughness: 0.95 }), 0, 0.033, 0), -Math.PI / 2), malha(caixa(0.034, 0.026, 0.0325), M('#1f2a22', { roughness: 0.6 }), 0, 0.023, 0));
    for (const [x, y] of [[-0.012, 0.045], [0.01, 0.052], [0, 0.064]]) g.add(malha(esf(0.002, 5, 4), M('#2a1c18'), x, y, 0.0152));
    return g;
  },
  taco() {
    const g = grupo(prato(0.075)), casca = M('#f2c14e', { roughness: 0.8, side: THREE.DoubleSide });
    for (const l of [1, -1]) g.add(girar(malha(new THREE.CylinderGeometry(0.048, 0.048, 0.004, 20, 1, false, -Math.PI / 2, Math.PI), casca, 0, 0.064, l * 0.015), Math.PI / 2 + l * 0.3));
    g.add(malha(caixa(0.07, 0.014, 0.014), M('#7a4a2b', { roughness: 0.95 }), 0, 0.03, 0));
    for (let i = 0; i < 6; i++) g.add(bola(M(i % 2 ? '#6fbf5f' : '#8fd06f', { roughness: 0.8 }), 0.011, 0.007, 0.009, -0.03 + i * 0.012, 0.043 + (i % 2) * 0.004, (i % 3 - 1) * 0.004));
    for (const x of [-0.022, 0.002, 0.024]) g.add(malha(caixa(0.008, 0.008, 0.008), M('#e5433a', { roughness: 0.5 }), x, 0.054, 0.002));
    for (const x of [-0.01, 0.014]) g.add(girar(malha(caixa(0.016, 0.003, 0.004), M('#ffd23f'), x, 0.057, -0.003), 0, 0.6, 0.3));
    return g;
  },
  nachos() {
    const g = grupo(prato(0.08)), m = M('#f2b93b', { roughness: 0.85 });
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4, r = 0.012 + (i % 4) * 0.011;
      g.add(girar(malha(cil(0.024, 0.024, 0.003, 3), m, Math.cos(a) * r, 0.016 + (i % 3) * 0.006, Math.sin(a) * r), 0.25 * Math.sin(i * 1.3), a, 0.3 * Math.cos(i * 2.1)));
    }
    g.add(bola(M('#ffcf3f', { roughness: 0.3 }), 0.026, 0.006, 0.022, -0.004, 0.034, 0), bola(M('#ffcf3f', { roughness: 0.3 }), 0.012, 0.004, 0.014, 0.022, 0.03, 0.012));
    g.add(malha(cil(0.02, 0.015, 0.016, 12), M('#fbf7ef', { roughness: 0.4 }), 0.05, 0.018, 0.035), bola(M('#7ab648', { roughness: 0.8 }), 0.017, 0.006, 0.017, 0.05, 0.027, 0.035));
    return g;
  },
  espaguete() {
    const g = grupo(prato(0.08)), fio = M('#f4dc9a', { roughness: 0.6 });
    for (let i = 0; i < 9; i++) {
      const a = i * 0.7, r = 0.036 - i * 0.0026;
      g.add(girar(malha(new THREE.TorusGeometry(r, 0.0042, 6, 18), fio, Math.cos(a * 3) * 0.004, 0.016 + i * 0.0036, Math.sin(a * 2) * 0.004), Math.PI / 2 + Math.sin(a) * 0.12, 0, a));
    }
    g.add(bola(M('#c8372d', { roughness: 0.4 }), 0.026, 0.008, 0.024, 0, 0.05, 0), malha(esf(0.012, 10, 8), M('#7a4a2b', { roughness: 0.9 }), 0.004, 0.06, -0.002),
      girar(bola(M('#3f9b4b', { roughness: 0.6 }), 0.009, 0.0015, 0.006, -0.012, 0.059, 0.008), 0.2, 0.5, 0.3));
    return g;
  },
  lasanha() {
    const g = grupo(prato(0.08)), massa = M('#f2d58a', { roughness: 0.7 }), molho = M('#c8372d', { roughness: 0.5 });
    for (let i = 0; i < 4; i++) g.add(malha(caixa(0.074, 0.006, 0.056), massa, 0, 0.015 + i * 0.012, 0), malha(caixa(0.071, 0.006, 0.053), molho, 0, 0.021 + i * 0.012, 0));
    g.add(malha(caixa(0.076, 0.006, 0.058), M('#f6e3a1', { roughness: 0.45 }), 0, 0.063, 0));
    for (const [x, z, r] of [[-0.02, 0.01, 0.009], [0.016, -0.012, 0.011], [0.022, 0.016, 0.006], [-0.008, -0.016, 0.007]]) g.add(bola(M('#d9963c', { roughness: 0.5 }), r, 0.0015, r, x, 0.0662, z));
    g.add(bola(molho, 0.012, 0.004, 0.01, 0.04, 0.014, 0.02));
    return g;
  },
  sopa() {
    const g = grupo(malha(cil(0.07, 0.055, 0.008, 22), M('#e8ebf0', { roughness: 0.4 }), 0, 0.004, 0), malha(cil(0.056, 0.036, 0.042, 20), M('#fbf7ef', { roughness: 0.4 }), 0, 0.029, 0),
      malha(cil(0.052, 0.052, 0.004, 20), M('#e58b2a', { roughness: 0.3 }), 0, 0.049, 0));
    const cores = ['#f2a03d', '#58a05c', '#f6e3a1', '#58a05c', '#f2a03d', '#e5433a'];
    cores.forEach((c, i) => g.add(girar(malha(caixa(0.008, 0.005, 0.008), M(c), Math.cos(i * 1.9) * 0.026, 0.0515, Math.sin(i * 1.9) * 0.026), 0, i, 0)));
    g.add(girar(malha(cil(0.0035, 0.0035, 0.085, 6), M('#cfd4da', { metalness: 0.6, roughness: 0.3 }), 0.04, 0.07, 0), 0, 0, -0.55));
    vapor(g, 0.06);
    return g;
  },
  caldo() {
    const g = grupo(malha(cil(0.058, 0.04, 0.046, 20), M('#8a4b2a', { roughness: 0.7 }), 0, 0.023, 0), malha(cil(0.06, 0.058, 0.006, 20), M('#6e3a1f', { roughness: 0.7 }), 0, 0.046, 0),
      malha(cil(0.053, 0.053, 0.004, 20), M('#8aa84a', { roughness: 0.35 }), 0, 0.047, 0));
    for (let i = 0; i < 7; i++) g.add(girar(malha(caixa(0.016, 0.0015, 0.003), M('#3f7a3a'), Math.cos(i * 2.3) * 0.028, 0.0495, Math.sin(i * 2.3) * 0.028), 0, i * 1.1, 0));
    g.add(malha(cil(0.012, 0.012, 0.005, 12), M('#a8402f', { roughness: 0.5 }), 0, 0.0505, 0), malha(cil(0.007, 0.007, 0.0055, 10), M('#c8654f', { roughness: 0.5 }), 0, 0.0505, 0));
    vapor(g, 0.058);
    return g;
  },
  cappuccino() {
    const m = M('#fbf4e6', { roughness: 0.4 });
    const g = grupo(malha(cil(0.066, 0.05, 0.008, 22), m, 0, 0.004, 0), malha(cil(0.048, 0.03, 0.052, 18), m, 0, 0.034, 0),
      girar(malha(new THREE.TorusGeometry(0.02, 0.0065, 6, 12, Math.PI), m, 0.046, 0.036, 0), 0, 0, -Math.PI / 2),
      malha(cil(0.044, 0.044, 0.004, 18), M('#f3e3c8', { roughness: 0.7 }), 0, 0.0585, 0));
    const cacau = M('#8a5a36', { roughness: 0.8 });
    for (const l of [1, -1]) g.add(girar(bola(cacau, 0.011, 0.001, 0.015, l * 0.0075, 0.0608, -0.004), 0, -l * 0.5, 0));
    vapor(g, 0.07);
    return g;
  },
  chocolate() {
    const m = M('#c8372d', { roughness: 0.4 });
    const g = grupo(malha(cil(0.042, 0.038, 0.085, 16), m, 0, 0.0425, 0), girar(malha(new THREE.TorusGeometry(0.026, 0.008, 6, 12, Math.PI), m, 0.042, 0.044, 0), 0, 0, -Math.PI / 2),
      malha(cil(0.037, 0.037, 0.004, 16), M('#5a3320', { roughness: 0.3 }), 0, 0.082, 0), malha(cil(0.0425, 0.0425, 0.008, 16), M('#fbf4e6', { roughness: 0.4 }), 0, 0.02, 0));
    for (const [x, z, r] of [[-0.012, 0.006, 0.3], [0.012, -0.004, 1.1], [0, 0.018, 2]]) g.add(girar(malha(cil(0.0085, 0.0085, 0.009, 10), M('#ffffff', { roughness: 0.8 }), x, 0.087, z), 0.3, r, 0.2));
    vapor(g, 0.098);
    return g;
  },
  coco() {
    const g = grupo(malha(cil(0.03, 0.036, 0.012, 16), M('#c99a5b', { roughness: 0.9 }), 0, 0.006, 0), bola(M('#58a05c', { roughness: 0.6 }), 0.05, 0.052, 0.05, 0, 0.058, 0));
    g.add(girar(malha(cil(0.024, 0.024, 0.004, 16), M('#fbf8f0', { roughness: 0.6 }), 0.008, 0.108, 0), 0, 0, -0.18), girar(malha(cil(0.016, 0.016, 0.0045, 14), M('#dff3ff', { roughness: 0.15 }), 0.008, 0.1085, 0), 0, 0, -0.18));
    g.add(girar(malha(cil(0.0038, 0.0038, 0.08, 6), M('#ff6f9c', { roughness: 0.5 }), 0.018, 0.135, 0), 0, 0, -0.3));
    return g;
  },
  vitamina() {
    const g = copo('#ff9fbd', 0.078);
    g.add(malha(cil(0.029, 0.029, 0.006, 18), M('#fff0f5', { roughness: 0.8 }), 0, 0.087, 0), girar(malha(cil(0.004, 0.004, 0.13, 6), M('#58b368'), 0.008, 0.08, 0), 0, 0, -0.2));
    g.add(girar(malha(cone(0.013, 0.024, 10), M('#e5433a', { roughness: 0.45 }), -0.03, 0.096, 0), Math.PI, 0, 0.25), bola(M('#3f9b4b'), 0.011, 0.003, 0.011, -0.033, 0.109, 0));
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

// Carta de tarot deitada: verso roxo para cima, frente clara por baixo (vira girando em z).
const CORES_TAROT = ['#e5533d', '#2a9d8f', '#e0a100'];
function cartaTarot(i) {
  const verso = M('#5b3fa8', { roughness: 0.5 }), frente = M('#fff6df', { roughness: 0.6 }), borda = M('#f1e3bd');
  const c = malha(caixa(0.07, 0.004, 0.11), [borda, borda, verso, frente, borda, borda]);
  c.add(malha(cil(0.016, 0.016, 0.0012, 5), M('#f2c14e', { emissive: '#8a6200', emissiveIntensity: 0.3 }), 0, 0.0024, 0));
  c.add(malha(cil(0.02, 0.02, 0.0012, 16), M(CORES_TAROT[i % 3], { roughness: 0.5 }), 0, -0.0024, 0));
  return c;
}
// Tiragem aberta na mesa: o monte e três cartas que viram uma a uma, de tempos em tempos.
export function criarTarot() {
  const g = new THREE.Group(), monte = malha(caixa(0.07, 0.03, 0.11), [M('#f1e3bd'), M('#f1e3bd'), M('#5b3fa8', { roughness: 0.5 }), M('#5b3fa8'), M('#f1e3bd'), M('#f1e3bd')], 0, 0.016, 0.105);
  monte.rotation.y = Math.PI / 2 + 0.12;
  monte.add(malha(cil(0.016, 0.016, 0.0012, 5), M('#f2c14e', { emissive: '#8a6200', emissiveIntensity: 0.3 }), 0, 0.0158, 0));
  const pano = malha(cil(0.24, 0.24, 0.003, 28), M('#2d2050', { roughness: 0.9 }), 0, 0.002, 0);
  pano.scale.z = 0.78;
  pano.position.z = 0.04;
  const cartas = [0, 1, 2].map(i => { const c = cartaTarot(i); c.position.set((i - 1) * 0.095, 0.007, 0); g.add(c); return c; });
  g.add(pano, monte);
  const CICLO = 11;
  g.userData.animar = t => {
    const u = ((t % CICLO) + CICLO) % CICLO;
    cartas.forEach((c, i) => {
      const abre = Math.min(1, Math.max(0, (u - 0.8 - i * 1.3) / 0.7)), fecha = Math.min(1, Math.max(0, (u - 9.6 - i * 0.2) / 0.6));
      const k = abre - fecha, s = k * k * (3 - 2 * k);
      c.rotation.z = s * Math.PI;
      c.position.y = 0.007 + Math.sin(s * Math.PI) * 0.05;
    });
  };
  g.userData.animar(0);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
  return g;
}

const DIVERSOES = {
  tarot() {
    const g = grupo(malha(caixa(0.055, 0.02, 0.085), [M('#f1e3bd'), M('#f1e3bd'), M('#5b3fa8', { roughness: 0.5 }), M('#5b3fa8'), M('#f1e3bd'), M('#f1e3bd')]));
    g.add(malha(cil(0.014, 0.014, 0.0012, 5), M('#f2c14e', { emissive: '#8a6200', emissiveIntensity: 0.3 }), 0, 0.0106, 0));
    const solta = cartaTarot(0);
    solta.scale.setScalar(0.78);
    solta.position.set(0.02, 0.014, 0.012);
    solta.rotation.set(0, 0.5, Math.PI);
    g.add(solta);
    g.userData = { onde: 'frente', pos: [0, 0.03, 0.03], incl: 0.6 };
    return g;
  },
  celular() {
    // A tela mostra uma rede social que rola a cada deslizada do dedo.
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 256;
    const x = c.getContext('2d');
    const cores = ['#ff8fab', '#7fd1c2', '#f4d35e', '#8fb8ff'];
    for (let i = 0; i < 4; i++) {
      const y = i * 64;
      x.fillStyle = '#f7f9fc'; x.fillRect(0, y, 64, 64);
      x.fillStyle = cores[i]; x.beginPath(); x.arc(9, y + 9, 5, 0, TAU); x.fill();
      x.fillStyle = '#c3cad6'; x.fillRect(18, y + 6, 26, 3); x.fillRect(18, y + 11, 16, 2);
      x.fillStyle = cores[(i + 1) % 4]; x.fillRect(4, y + 18, 56, 32);
      x.fillStyle = '#ffffff'; x.beginPath(); x.arc(22 + i * 6, y + 30, 6, 0, TAU); x.fill();
      x.fillStyle = '#e5533d'; x.beginPath(); x.arc(8, y + 56, 3, 0, TAU); x.fill();
      x.fillStyle = '#c3cad6'; x.fillRect(14, y + 55, 20, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.y = 0.4;
    const tela = new THREE.Mesh(new THREE.PlaneGeometry(0.043, 0.082), L('#ffffff', { map: tex }));
    tela.position.z = -0.0052;
    tela.rotation.y = Math.PI;
    const g = grupo(malha(caixa(0.05, 0.095, 0.009), M('#22252e', { roughness: 0.35 })), tela);
    g.userData = {
      onde: 'mao', pos: [0, 0.03, 0.02], incl: -0.35,
      animar: t => { const n = Math.floor(t / 1.5), k = Math.min(1, Math.max(0, ((t / 1.5) % 1 - 0.08) / 0.42)); tex.offset.y = -(n + k * k * (3 - 2 * k)) * 0.25; }
    };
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
    g.userData = { onde: 'frente', pos: [0, 0.03, 0.02], incl: 0.5, animar: t => { g.children[0].rotation.x = Math.sin(t * 5) * 0.25; g.children[1].rotation.x = Math.sin(t * 5 + 2) * 0.25; } };
    return g;
  },
  bolhas() {
    const rosa = M('#ff8fab', { roughness: 0.4 });
    const bolha = new THREE.Mesh(esf(0.03, 12, 10), M('#dff6ff', { transparent: true, opacity: 0.45, roughness: 0.05, depthWrite: false }));
    bolha.position.set(0, 0.105, -0.012);
    const g = grupo(malha(cil(0.005, 0.005, 0.09, 6), rosa, 0, 0.035, 0), malha(new THREE.TorusGeometry(0.024, 0.005, 6, 16), rosa, 0, 0.1, 0), bolha);
    g.userData = { onde: 'mao', pos: [0, 0.03, 0.02], incl: -0.2, animar: (t, sinal = 0.7) => { bolha.scale.setScalar(Math.max(0.001, sinal)); } };
    return g;
  },
  malabares() {
    const bolas = ['#e5533d', '#f4d35e', '#4a90d9'].map(c => malha(esf(0.03, 12, 10), M(c, { roughness: 0.5 })));
    const g = grupo(...bolas);
    g.userData = {
      onde: 'frente', pos: [0, 0.02, 0.05], incl: 0,
      animar: t => bolas.forEach((b, i) => { const a = t * 3.2 + i * TAU / 3; b.position.set(Math.cos(a) * 0.12, 0.02 + Math.abs(Math.sin(a)) * 0.3, 0); })
    };
    return g;
  },
  bilboque() {
    const mad = M('#c98a4b', { roughness: 0.5 });
    const bolinha = malha(esf(0.022, 12, 10), M('#e5533d', { roughness: 0.4 }));
    const fio = new THREE.Mesh(cil(0.0012, 0.0012, 1, 4), L('#ffffff'));
    const g = grupo(malha(cil(0.008, 0.01, 0.09, 8), mad, 0, 0.02, 0), malha(cil(0.03, 0.014, 0.035, 12), mad, 0, 0.08, 0), bolinha, fio);
    const cima = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3();
    g.userData = {
      onde: 'mao', pos: [0, 0, 0.02], incl: -0.15,
      animar: t => {
        const u = (t % 2.6) / 2.6;
        let x = 0, y = 0.118;
        if (u < 0.1) { y = -0.1; x = Math.sin(t * 5) * 0.012; }
        else if (u < 0.42) { const k = (u - 0.1) / 0.32; y = -0.1 + k * 0.218 + Math.sin(k * Math.PI) * 0.16; x = Math.sin(k * Math.PI) * 0.03; }
        else if (u >= 0.88) { const k = (u - 0.88) / 0.12; y = 0.118 - k * 0.218; x = Math.sin(k * Math.PI) * 0.05; }
        bolinha.position.set(x, y, 0);
        d.set(x, y - 0.065, 0);
        fio.scale.y = Math.max(0.001, d.length());
        fio.position.set(x / 2, 0.065 + (y - 0.065) / 2, 0);
        fio.quaternion.setFromUnitVectors(cima, d.normalize());
      }
    };
    return g;
  },
  camera() {
    const corpo = M('#2b2e38', { roughness: 0.45 });
    const flash = L('#fff7d6', { transparent: true, opacity: 0, depthWrite: false });
    const clarao = new THREE.Mesh(esf(0.1, 10, 8), flash);
    clarao.position.set(0.04, 0.03, 0.06);
    const g = grupo(
      malha(caixa(0.12, 0.075, 0.045), corpo), malha(caixa(0.05, 0.018, 0.04), corpo, -0.02, 0.045, 0),
      girar(malha(cil(0.03, 0.033, 0.045, 16), M('#16181d', { roughness: 0.3 }), 0.012, 0, 0.042), Math.PI / 2),
      girar(malha(cil(0.022, 0.022, 0.004, 16), M('#3f6fb5', { roughness: 0.1, metalness: 0.4 }), 0.012, 0, 0.066), Math.PI / 2),
      malha(caixa(0.024, 0.014, 0.01), M('#f5f1e8'), 0.04, 0.03, 0.024), malha(cil(0.008, 0.008, 0.008, 8), M('#e5533d'), -0.04, 0.042, 0),
      clarao
    );
    const sv = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
    g.userData = {
      onde: 'frente', pos: [0, 0, 0.03], incl: 0, vista: [0.6, 0.35, 1],
      // Sobe até o olho, dispara e desce para conferir a foto (no mesmo compasso do gesto).
      animar: t => {
        const u = (t % 5.2) / 5.2, mira = sv(0.05, 0.2, u) * (1 - sv(0.62, 0.74, u));
        g.position.set(0, mira * 0.36, 0.03 + mira * 0.02);
        g.rotation.x = 0.7 * (1 - mira);
        flash.opacity = sv(0.4, 0.41, u) * (1 - sv(0.44, 0.5, u)) * 0.9;
      }
    };
    return g;
  },
  // Compacta antiga de meio quadro: corpo de couro preto, tampas cromadas e o anel de fotocélula em volta da lente.
  analogica() {
    const cromo = M('#d5d8de', { metalness: 0.75, roughness: 0.28 }), couro = M('#24262c', { roughness: 0.9 });
    const flash = L('#fff7d6', { transparent: true, opacity: 0, depthWrite: false });
    const clarao = new THREE.Mesh(esf(0.02, 10, 8), flash);   // pequeno fora do disparo, para não inflar a miniatura da loja
    clarao.position.set(0, 0.03, 0.06);
    const g = grupo(
      malha(caixa(0.116, 0.04, 0.04), couro), malha(caixa(0.12, 0.017, 0.043), cromo, 0, 0.0285, 0), malha(caixa(0.12, 0.008, 0.043), cromo, 0, -0.024, 0),
      girar(malha(cil(0.029, 0.029, 0.012, 22), cromo, 0.006, -0.002, 0.026), Math.PI / 2),
      girar(malha(new THREE.TorusGeometry(0.0215, 0.0055, 6, 18), M('#9fa4ad', { metalness: 0.5, roughness: 0.6, flatShading: true }), 0.006, -0.002, 0.033), 0, 0, 0),
      girar(malha(cil(0.015, 0.016, 0.022, 18), M('#16181d', { roughness: 0.3 }), 0.006, -0.002, 0.036), Math.PI / 2),
      girar(malha(cil(0.011, 0.011, 0.003, 16), M('#5a4fa8', { roughness: 0.08, metalness: 0.5 }), 0.006, -0.002, 0.048), Math.PI / 2),
      malha(caixa(0.024, 0.011, 0.004), M('#14161b', { roughness: 0.15, metalness: 0.3 }), 0.034, 0.0285, 0.021),
      malha(cil(0.0065, 0.0065, 0.007, 10), cromo, -0.038, 0.04, 0.002), malha(cil(0.01, 0.01, 0.006, 14), cromo, 0.04, 0.039, 0), malha(caixa(0.022, 0.005, 0.016), cromo, -0.004, 0.039, 0),
      clarao
    );
    const sv = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
    g.userData = {
      onde: 'frente', pos: [0, 0, 0.03], incl: 0, vista: [0.6, 0.35, 1],
      // No mesmo compasso do gesto de fotografar: sobe até o olho, dispara e desce.
      animar: t => {
        const u = (t % 5.2) / 5.2, mira = sv(0.05, 0.2, u) * (1 - sv(0.62, 0.74, u));
        g.position.set(0, mira * 0.36, 0.03 + mira * 0.02);
        g.rotation.x = 0.7 * (1 - mira);
        flash.opacity = sv(0.4, 0.41, u) * (1 - sv(0.44, 0.5, u)) * 0.9;
        clarao.scale.setScalar(flash.opacity > 0 ? 5 : 1);
      }
    };
    return g;
  },
  futebol() {
    const b = grupo(malha(esf(0.07, 18, 14), M('#fbfbf7', { roughness: 0.5 })));
    const preto = M('#22252e', { roughness: 0.5 });
    const dirs = [[0, 1, 0], [0, -1, 0], [0.89, 0.45, 0], [0.28, 0.45, 0.85], [-0.72, 0.45, 0.53], [-0.72, 0.45, -0.53], [0.28, 0.45, -0.85], [-0.89, -0.45, 0], [-0.28, -0.45, -0.85], [0.72, -0.45, -0.53], [0.72, -0.45, 0.53], [-0.28, -0.45, 0.85]];
    for (const [x, y, z] of dirs) b.add(bola(preto, 0.023, 0.023, 0.023, x * 0.051, y * 0.051, z * 0.051));
    b.position.y = 0.07;
    const g = grupo(b);
    // Embaixadinhas: a bola toca o pé no auge de cada chute.
    g.userData = { onde: 'chao', pos: [0.085, 0, 0.3], vista: [0.5, 0.4, 1], animar: t => { b.position.y = 0.17 + Math.abs(Math.sin((t * 5.2 - Math.PI / 2) / 2)) * 0.42; b.rotation.x = -t * 4; } };
    return g;
  },
  halteres() {
    const um = () => {
      const ferro = M('#3a3f4b', { roughness: 0.4, metalness: 0.5 }), cor = M('#e5533d', { roughness: 0.5 });
      const h = grupo(girar(malha(cil(0.009, 0.009, 0.12, 8), M('#cfd4da', { metalness: 0.7, roughness: 0.3 })), 0, 0, Math.PI / 2));
      for (const x of [-0.048, 0.048]) h.add(girar(malha(cil(0.034, 0.034, 0.028, 14), ferro, x, 0, 0), 0, 0, Math.PI / 2), girar(malha(cil(0.026, 0.026, 0.012, 14), cor, x * 1.42, 0, 0), 0, 0, Math.PI / 2));
      return h;
    };
    const g = um();
    g.userData = { onde: 'maos', pos: [0, 0, 0.02], incl: 0, par: um(), vista: [0.5, 0.4, 1] };
    return g;
  },

  // ── Instrumentos: tocados em pé. `onde: 'cabeca'` prende o bocal na boca; a música vem de musica.js.
  flauta() {
    const prata = M('#dfe3ea', { roughness: 0.25, metalness: 0.5 }), ouro = M('#f4d35e', { roughness: 0.3, metalness: 0.45 });
    const g = grupo(
      girar(malha(cil(0.0095, 0.0095, 0.36, 10), prata, 0.115, 0, 0), 0, 0, Math.PI / 2),
      girar(malha(cil(0.0115, 0.0115, 0.022, 10), prata, -0.03, 0, 0), 0, 0, Math.PI / 2),
      bola(prata, 0.017, 0.006, 0.012, 0, 0.008, -0.003)
    );
    const chaves = [];
    for (let i = 0; i < 7; i++) { const c = malha(cil(0.0078, 0.0078, 0.005, 8), ouro, 0.075 + i * 0.03, 0.011, 0); chaves.push(c); g.add(c); }
    g.userData = {
      onde: 'cabeca', pos: [0, -0.104, 0.262], rolar: -0.1, vista: [0.15, 0.45, 1],
      animar: t => { chaves.forEach((c, i) => { c.position.y = 0.011 - Math.max(0, Math.sin(t * 9 + i * 1.9)) * 0.004; }); }
    };
    return g;
  },
  trompete() {
    const ouro = M('#f2c14e', { roughness: 0.28, metalness: 0.45, emissive: '#4a3200', emissiveIntensity: 0.45 }), prata = M('#e8ebf0', { roughness: 0.3, metalness: 0.45 });
    const eixoZ = m => girar(m, Math.PI / 2);
    const g = grupo(
      eixoZ(malha(cil(0.006, 0.012, 0.03, 10), prata, 0, 0, 0.015)),            // bocal
      eixoZ(malha(cil(0.0068, 0.0068, 0.2, 8), ouro, 0, 0, 0.13)),              // tubo de cima
      eixoZ(malha(cil(0.054, 0.008, 0.1, 18), ouro, 0, 0, 0.275)),              // campana
      eixoZ(malha(cil(0.0068, 0.0068, 0.15, 8), ouro, 0, -0.036, 0.135)),       // tubo de baixo
      malha(cil(0.0068, 0.0068, 0.043, 8), ouro, 0, -0.018, 0.06), malha(cil(0.0068, 0.0068, 0.043, 8), ouro, 0, -0.018, 0.21)
    );
    const pistoes = [];
    for (let i = 0; i < 3; i++) {
      g.add(malha(cil(0.0098, 0.0098, 0.056, 10), ouro, 0, -0.016, 0.105 + i * 0.027));
      const p = malha(cil(0.0078, 0.0078, 0.014, 8), prata, 0, 0.02, 0.105 + i * 0.027);
      pistoes.push(p);
      g.add(p);
    }
    g.userData = {
      onde: 'cabeca', pos: [0, -0.094, 0.238], incl: -0.12, vista: [1, 0.35, 0.55],
      animar: t => { pistoes.forEach((p, i) => { p.position.y = 0.02 - Math.max(0, Math.sin(t * 7 + i * 2.1)) * 0.008; }); }
    };
    return g;
  },
  sax() {
    const ouro = M('#eab543', { roughness: 0.28, metalness: 0.45, emissive: '#4a3200', emissiveIntensity: 0.45 }), preto = M('#1c1c22', { roughness: 0.4 }), perola = M('#fff6e0', { roughness: 0.3 });
    const g = grupo(
      girar(malha(cil(0.011, 0.007, 0.055, 8), preto, 0, 0.238, 0.004), 1.99),          // boquilha: a ponta de trás fica na boca
      girar(malha(cil(0.015, 0.011, 0.045, 8), ouro, 0, 0.2085, 0.033), 2.93),          // tudel
      girar(malha(cil(0.017, 0.031, 0.29, 12), ouro, 0, 0.045, 0.043), -0.05),          // corpo
      bola(ouro, 0.033, 0.03, 0.058, 0, -0.115, 0.082),                                 // curva
      girar(malha(cil(0.06, 0.028, 0.15, 16), ouro, 0, -0.03, 0.14), 0.31),             // campana
      girar(malha(cil(0.052, 0.052, 0.004, 16), preto, 0, 0.04, 0.162), 0.31)
    );
    const chaves = [];
    for (let i = 0; i < 4; i++) {
      const y = 0.16 - i * 0.035;
      const c = girar(malha(cil(0.0105, 0.0105, 0.006, 8), perola, i % 2 ? 0.006 : -0.006, y, 0.045 - (y - 0.045) * 0.05 + 0.017 + (0.19 - y) * 0.048), Math.PI / 2);
      chaves.push(c);
      g.add(c);
    }
    const z0 = chaves.map(c => c.position.z);
    g.userData = {
      onde: 'frente', pos: [0, 0, 0], incl: 0, vista: [1, 0.25, 0.7],
      animar: t => { chaves.forEach((c, i) => { c.position.z = z0[i] - Math.max(0, Math.sin(t * 8 + i * 2.3)) * 0.004; }); }
    };
    return g;
  },
  bateria() {
    const casco = M('#d8402f', { roughness: 0.35 }), pele = M('#f7f3e8', { roughness: 0.8 }), aro = M('#d9dde3', { roughness: 0.3, metalness: 0.45 });
    const ferro = M('#aeb4bd', { roughness: 0.35, metalness: 0.45 }), latao = M('#e9bd45', { roughness: 0.3, metalness: 0.5, emissive: '#4a3200', emissiveIntensity: 0.4 }), pau = M('#e8c98a', { roughness: 0.6 });
    // Tambor com a pele de cima na origem (y = altura em que a baqueta bate).
    const tambor = (r, h, x, y, z, rx = 0) => {
      const tb = grupo(
        malha(cil(r, r, h, 20), casco, 0, -h / 2, 0), malha(cil(r * 1.04, r * 1.04, 0.014, 20), aro, 0, -0.005, 0),
        malha(cil(r * 0.95, r * 0.95, 0.006, 20), pele, 0, 0.003, 0), malha(cil(r * 1.04, r * 1.04, 0.014, 20), aro, 0, -h + 0.005, 0)
      );
      tb.position.set(x, y, z);
      tb.rotation.x = rx;
      return tb;
    };
    const haste = (x, z, h) => malha(cil(0.008, 0.008, h, 6), ferro, x, h / 2, z);
    const tripe = (x, z) => grupo(...[0.5, 2.6, 4.7].map(a => girar(malha(cil(0.006, 0.006, 0.17, 5), ferro, x + Math.cos(a) * 0.055, 0.05, z + Math.sin(a) * 0.055), Math.sin(a) * 0.75, 0, -Math.cos(a) * 0.75)));
    const bumbo = tambor(0.2, 0.22, 0, 0.21, 0.83, Math.PI / 2);        // deitado, com a pele virada para a plateia
    bumbo.add(malha(cil(0.1, 0.1, 0.004, 20), M('#f4d35e', { roughness: 0.6 }), 0, 0.006, 0));
    const chimbal = malha(cil(0.02, 0.11, 0.016, 18), latao, -0.4, 0.618, 0.52);
    const ataque = grupo(malha(cil(0.025, 0.15, 0.02, 20), latao));
    ataque.position.set(0.39, 0.82, 0.68);
    const g = grupo(
      bumbo, tambor(0.115, 0.07, -0.17, 0.46, 0.4), tambor(0.13, 0.2, 0.2, 0.44, 0.42), tambor(0.095, 0.09, 0, 0.6, 0.67, -0.35),
      haste(-0.17, 0.4, 0.39), tripe(-0.17, 0.4), malha(cil(0.01, 0.01, 0.13, 6), ferro, 0, 0.47, 0.7),
      ...[0.4, 2.5, 4.6].map(a => malha(cil(0.006, 0.006, 0.26, 5), ferro, 0.2 + Math.cos(a) * 0.125, 0.13, 0.42 + Math.sin(a) * 0.125)),
      haste(-0.4, 0.52, 0.61), tripe(-0.4, 0.52), girar(malha(cil(0.02, 0.11, 0.016, 18), latao, -0.4, 0.6, 0.52), Math.PI), chimbal,
      haste(0.39, 0.68, 0.81), tripe(0.39, 0.68), ataque,
      malha(caixa(0.07, 0.02, 0.14), ferro, 0, 0.012, 0.55)
    );
    const baqueta = () => grupo(malha(cil(0.006, 0.008, 0.24, 6), pau, 0, -0.085, 0), bola(pau, 0.01, 0.015, 0.01, 0, -0.21, 0));
    g.scale.setScalar(0.8);          // criarItem aumenta 25%: assim a bateria fica no tamanho do desenho
    g.userData = {
      onde: 'chao', pos: [0, 0, 0], maos: [baqueta(), baqueta()], vista: [0.55, 0.5, 1],
      animar: t => {
        ataque.rotation.set(-0.25 + Math.sin(t * 8.2) * 0.07, 0, Math.cos(t * 8.2) * 0.06);
        chimbal.position.y = 0.618 + Math.max(0, Math.sin(t * 10.9)) * 0.01;
      }
    };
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
    const verde = M('#58b368'), escuro = M('#3f9150');
    // Caule em três gomos: cada um gira um pouco, e a cabeça vai junto.
    const gomos = [];
    let pai = g;
    for (let i = 0; i < 3; i++) {
      const j = new THREE.Group();
      j.position.set(0, i ? 0.034 : 0.05, 0);
      j.add(malha(cil(0.0072, 0.0086, 0.038, 7), i % 2 ? escuro : verde, 0, 0.017, 0), malha(esf(0.0078, 8, 6), verde, 0, 0.034, 0));
      pai.add(j);
      gomos.push(j);
      pai = j;
    }
    const cab = new THREE.Group();
    cab.position.set(0, 0.046, 0);
    const meia = () => new THREE.SphereGeometry(0.04, 14, 8, 0, TAU, 0, Math.PI / 2);
    const boca = new THREE.Group();      // a boca abre para -Z (para quem está sentado à mesa)
    boca.rotation.y = Math.PI;
    const cima = grupo(malha(meia(), verde), malha(cil(0.036, 0.036, 0.004, 14), M('#c8372d'), 0, 0.002, 0));
    const baixo = grupo(girar(malha(meia(), verde), Math.PI), malha(cil(0.036, 0.036, 0.004, 14), M('#c8372d'), 0, -0.002, 0));
    const dente = M('#ffffff');
    for (let i = 0; i < 6; i++) {
      const a = -0.9 + i * 0.36;
      cima.add(girar(malha(cone(0.006, 0.016, 5), dente, Math.sin(a) * 0.034, -0.006, Math.cos(a) * 0.034), Math.PI));
      baixo.add(malha(cone(0.006, 0.016, 5), dente, Math.sin(a + 0.18) * 0.034, 0.006, Math.cos(a + 0.18) * 0.034));
    }
    for (const [x, z] of [[-0.016, 0.004], [0.014, -0.006], [0.002, 0.018], [-0.006, -0.02]]) cima.add(bola(M('#8fd69a'), 0.006, 0.003, 0.006, x * 1.2, 0.036 - Math.hypot(x, z) * 0.35, z * 1.2));
    const lingua = bola(M('#ff6f9c', { roughness: 0.5 }), 0.012, 0.004, 0.02, 0, 0.004, 0.02);
    baixo.add(lingua);
    for (const m of [cima, baixo]) { for (const f of m.children) f.position.z += 0.03; m.position.z = -0.03; }   // a dobradiça fica na nuca
    boca.add(cima, baixo);
    cab.add(boca);
    pai.add(cab);
    const folhas = [[-0.02, 0.5], [0.03, -0.6]].map(([x, c]) => { const f = girar(bola(verde, 0.028, 0.004, 0.012, x, 0.075, 0), 0, 0, c); f.userData.c = c; g.add(f); return f; });
    // A mosca
    const mosca = new THREE.Group(), asa = M('#e8f4ff', { roughness: 0.2, transparent: true, opacity: 0.75 });
    const asas = [-1, 1].map(l => bola(asa, 0.006, 0.001, 0.004, l * 0.006, 0.004, 0));
    mosca.add(malha(esf(0.005, 8, 6), M('#2a2a2a', { roughness: 0.5 })), ...asas);
    g.add(mosca);
    const CICLO = 9, V = new THREE.Vector3();
    g.userData.animar = t => {
      const c = t % CICLO, volta = Math.floor(t / CICLO);
      // 0–5,6 s: a mosca ronda e a planta acompanha · 5,6–6 s: o bote · 6–8 s: mastiga · 8–9 s: arroto e sossego
      const voando = c < 5.75, bote = suave(5.5, 5.75, c) * (1 - suave(5.8, 6.3, c)), mastiga = suave(5.8, 6, c) * (1 - suave(7.8, 8.1, c)), arroto = suave(8.1, 8.25, c) * (1 - suave(8.4, 8.8, c));
      const lado = volta % 2 ? -1 : 1, ang = lado * (c * 1.9 + volta), raio = 0.085 + Math.sin(c * 3.1) * 0.02;
      mosca.visible = voando;
      mosca.position.set(Math.sin(ang) * raio, 0.2 + Math.sin(c * 4.3) * 0.025 - suave(4.6, 5.7, c) * 0.02, -Math.abs(Math.cos(ang)) * raio * 0.9 - 0.02);
      asas.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * Math.sin(t * 70) * 0.9; });
      // Para onde a cabeça olha: a mosca enquanto ela voa; depois, de volta para a frente.
      const olha = voando ? 1 : 1 - suave(5.8, 6.4, c);
      const yaw = Math.atan2(-mosca.position.x, -mosca.position.z) * olha, sobe = (mosca.position.y - 0.19) * 3 * olha;
      const balanco = Math.sin(t * 1.3) * 0.06;
      gomos[0].rotation.set(-0.1 - bote * 0.16, yaw * 0.25, balanco * 0.5 - yaw * 0.12);
      gomos[1].rotation.set(-0.18 - bote * 0.2 + sobe * 0.2, yaw * 0.25, balanco * 0.6);
      gomos[2].rotation.set(0.1 - bote * 0.12 + sobe * 0.2, yaw * 0.2, balanco * 0.4);
      cab.rotation.set(0.25 + sobe * 0.5 + bote * 0.1 + arroto * 0.35, yaw * 0.3, Math.sin(t * 0.8) * 0.1 + Math.sin(t * 9) * 0.05 * mastiga);
      cab.scale.setScalar(1 + bote * 0.12 + arroto * 0.08);
      // Boca: ofegante enquanto espreita, escancarada no bote, mastigando depois.
      const espreita = 0.1 + Math.max(0, Math.sin(t * 1.7)) * 0.22 + suave(4.6, 5.5, c) * 0.35;
      const abre = voando ? espreita + bote * 0.5 : mastiga * (0.06 + Math.abs(Math.sin(t * 9)) * 0.2) + arroto * 0.75 + (1 - mastiga) * (1 - arroto) * 0.08;
      cima.rotation.x = -abre * (c > 5.72 && c < 5.8 ? 0.1 : 1);
      baixo.rotation.x = abre * 0.55;
      lingua.scale.z = 0.02 * (1 + arroto * 0.8);
      folhas.forEach((f, i) => { f.rotation.z = f.userData.c + Math.sin(t * 1.6 + i * 2) * 0.12 + bote * (i ? -0.3 : 0.3); });
    };
    g.userData.animar(0);
    return g;
  },
  samambaia() {
    const g = vaso('#f2efe6', 0.045, 0.05);
    const verde = M('#3f9a5a', { roughness: 0.8 }), claro = M('#6fbf73', { roughness: 0.8 });
    const folhas = [];
    for (let i = 0; i < 11; i++) {
      const pv = new THREE.Group();
      pv.position.y = 0.055;
      pv.rotation.y = (i / 11) * TAU;
      const f = new THREE.Group();
      f.rotation.x = i % 2 ? 0.5 : 1.05;       // arqueia para fora
      for (let k = 0; k < 5; k++) f.add(girar(bola(k % 2 ? claro : verde, 0.02 - k * 0.002, 0.014, 0.004, 0, 0.022 + k * 0.024, k * k * 0.004), 0.25 * k, 0, 0));
      pv.add(f);
      g.add(pv);
      folhas.push(f);
    }
    g.userData.animar = t => folhas.forEach((f, i) => { f.rotation.z = Math.sin(t * 1.1 + i) * 0.05; });
    return g;
  },
  orquidea() {
    const g = vaso('#fbf7ef', 0.036, 0.05);
    g.add(girar(malha(cil(0.004, 0.005, 0.2, 6), M('#4f9a55'), 0.012, 0.15, 0), 0, 0, -0.12));
    for (const [x, c] of [[-0.03, 0.9], [0.03, -0.9]]) g.add(girar(bola(M('#3f8f55'), 0.012, 0.05, 0.022, x, 0.07, 0), 0, 0, c));
    const petala = M('#ff8fc7', { roughness: 0.5 }), miolo = M('#ffe066');
    const flores = [[0.03, 0.2, 0.01], [0.02, 0.165, 0.012], [0.036, 0.235, 0.004]].map(([x, y, z], n) => {
      const fl = new THREE.Group();
      fl.position.set(x, y, z);
      for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; fl.add(girar(bola(petala, 0.009, 0.017, 0.004, Math.cos(a) * 0.016, Math.sin(a) * 0.016, 0), 0, 0, a - Math.PI / 2)); }
      fl.add(bola(miolo, 0.007, 0.007, 0.006, 0, 0, 0.003));
      fl.rotation.y = (n - 1) * 0.5;
      g.add(fl);
      return fl;
    });
    g.userData.animar = t => flores.forEach((fl, i) => { fl.rotation.z = Math.sin(t * 1.2 + i) * 0.08; });
    return g;
  },
  costela() {
    const g = vaso('#3a3f4b', 0.046, 0.055);
    const verde = M('#2f8f5b', { roughness: 0.6 }), talo = M('#3f9a5a');
    const ramos = [[0, 0.2, 0.62], [1.9, 0.17, 0.75], [3.6, 0.22, 0.5], [5.0, 0.15, 0.85]].map(([a, h, incl]) => {
      const pv = new THREE.Group();
      pv.position.y = 0.055;
      pv.rotation.y = a;
      const br = new THREE.Group();
      br.rotation.x = incl;
      br.add(malha(cil(0.004, 0.005, h, 5), talo, 0, h / 2, 0));
      const fl = grupo(girar(bola(verde, 0.04, 0.05, 0.004, -0.012, 0.03, 0), 0, 0, 0.3), girar(bola(verde, 0.04, 0.05, 0.004, 0.012, 0.03, 0), 0, 0, -0.3));
      fl.position.y = h;
      fl.rotation.x = 0.6;
      br.add(fl);
      pv.add(br);
      g.add(pv);
      return br;
    });
    g.userData.animar = t => ramos.forEach((b, i) => { b.rotation.z = Math.sin(t * 0.9 + i * 1.7) * 0.05; });
    return g;
  },
  bambu() {
    const vidro = new THREE.Mesh(cil(0.04, 0.035, 0.07, 16), M('#dff3ff', { transparent: true, opacity: 0.35, roughness: 0.08, depthWrite: false }));
    vidro.position.y = 0.035;
    vidro.renderOrder = 2;
    const g = grupo(vidro, malha(cil(0.036, 0.032, 0.02, 16), M('#d9d2c5', { roughness: 1 }), 0, 0.012, 0));
    const verde = M('#7fbf4f', { roughness: 0.5 }), no = M('#5a9a3a'), folha = M('#4f9a55');
    [[-0.014, 0.2, 0.004], [0.012, 0.15, -0.008], [0.002, 0.25, 0.012]].forEach(([x, h, z], n) => {
      g.add(malha(cil(0.009, 0.009, h, 8), verde, x, h / 2 + 0.01, z));
      for (let y = 0.05; y < h; y += 0.045) g.add(malha(cil(0.0105, 0.0105, 0.005, 8), no, x, y + 0.01, z));
      for (const l of [1, -1]) g.add(girar(bola(folha, 0.006, 0.035, 0.012, x + l * 0.018, h + 0.02, z), 0, n, -l * 0.6));
    });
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
  // Teclas em relevo, para dar para ver onde os dedos batem.
  const tecla = M(opc.tecla || '#7f8794', { roughness: 0.5 }), teclas = new THREE.InstancedMesh(caixa(0.0185, 0.003, 0.0185), tecla, 44), mt = new THREE.Matrix4();
  for (let l = 0; l < 4; l++) for (let c = 0; c < 11; c++) teclas.setMatrixAt(l * 11 + c, mt.makeTranslation(-0.115 + c * 0.023 + (l % 2) * 0.004, 0.0185, -0.066 + l * 0.024));
  teclas.castShadow = false;
  g.add(teclas);
  g.userData.tela = tela;
  g.userData.teclado = { x: 0, y: 0.018, z: -0.03, w: 0.24, d: 0.08 };
  return g;
}

// Folha de papel com as linhas do texto e as que já foram grifadas (de 0 a 1 cada uma).
const LINHAS_PAPEL = 9, GRIFADAS = [1, 3, 4, 6], FOLHA = [0.17, 0.23];
const zLinha = i => 0.085 - i * 0.0205;
function folhaEscrita() {
  const g = grupo(malha(caixa(FOLHA[0], 0.0016, FOLHA[1]), M('#fffdf6', { roughness: 0.9 })));
  const tinta = M('#5b6170', { roughness: 0.9 }), marca = M('#ffe14d', { roughness: 0.6, emissive: '#b89600', emissiveIntensity: 0.35 });
  const larg = [0.13, 0.12, 0.135, 0.1, 0.13, 0.125, 0.09, 0.13, 0.06];
  for (let i = 0; i < LINHAS_PAPEL; i++) g.add(malha(caixa(larg[i], 0.0006, 0.0045), tinta, 0.07 - larg[i] / 2 - 0.004, 0.0011, zLinha(i)));
  // Quem lê fica do lado -Z: a linha começa no +X (a esquerda de quem lê) e o grifo cresce para o -X.
  const grifos = GRIFADAS.map(i => {
    const eixo = new THREE.Group();
    eixo.position.set(0.068, 0.00125, zLinha(i));
    eixo.add(malha(caixa(larg[i] + 0.004, 0.0005, 0.013), marca, -(larg[i] + 0.004) / 2, 0, 0));
    eixo.scale.x = 0.0001;
    eixo.userData.larg = larg[i] + 0.004;
    g.add(eixo);
    return eixo;
  });
  g.userData.grifar = ks => grifos.forEach((e, i) => { const k = Math.max(0.0001, Math.min(1, ks[i] || 0)); e.scale.x = k; e.visible = k > 0.001; });
  g.userData.grifos = grifos;
  return g;
}
// Ritmo de quem trabalha no papel (segundos): grifa quatro linhas, levanta a folha para ler e pega a próxima.
export const PAPEL = { linha: 3.6, ir: 0.7, risco: 2.2, grifar: 14.4, ler0: 15.2, ler1: 23.2, ciclo: 24 };

const COMPUTADORES = {
  // Papel e caneta: uma pilha de folhas, um porta-lápis e um bloquinho. Em vez de tela, o trabalho é ler e grifar.
  papel() {
    const g = new THREE.Group(), pilha = new THREE.Group();
    pilha.position.set(0, 0, -0.01);
    pilha.rotation.y = 0.05;
    for (let i = 0; i < 4; i++) pilha.add(girar(malha(caixa(FOLHA[0], 0.003, FOLHA[1]), M(i % 2 ? '#f4efe2' : '#fffaf0', { roughness: 0.9 }), (i % 2 ? 0.004 : -0.003), 0.0015 + i * 0.003, (i - 1) * 0.002), 0, (i - 1.5) * 0.02, 0));
    const folha = folhaEscrita();
    folha.position.y = 0.0128;
    pilha.add(folha);
    g.add(pilha);
    // Porta-lápis
    const copoM = M('#3d7fd9', { roughness: 0.5 });
    g.add(malha(cil(0.026, 0.023, 0.06, 14), copoM, -0.125, 0.03, 0.1));
    [['#e5533d', -0.01, 0.2], ['#58b368', 0.01, -0.15], ['#f2a03d', 0, 0.05]].forEach(([cor, dx, rz], i) => g.add(girar(malha(cil(0.0042, 0.0042, 0.09, 6), M(cor), -0.125 + dx, 0.07, 0.1 + (i - 1) * 0.008), 0.1 * (i - 1), 0, rz)));
    // Bloquinho de recados e um clipe
    g.add(girar(malha(caixa(0.05, 0.012, 0.05), M('#ffd23f', { roughness: 0.8 }), 0.135, 0.006, 0.095), 0, 0.3, 0), girar(malha(caixa(0.05, 0.0015, 0.05), M('#ff8fab', { roughness: 0.8 }), 0.135, 0.0128, 0.095), 0, 0.42, 0));
    g.userData.tela = null;
    const ks = [0, 0, 0, 0], alvo = { d: new THREE.Vector3(), e: new THREE.Vector3() };
    // c: segundos dentro do ciclo. lado: +1 se a mão que grifa está do lado +X do papel.
    g.userData.trabalho = (c, lado, lendo) => {
      const n = Math.min(GRIFADAS.length - 1, Math.floor(c / PAPEL.linha)), u = c - n * PAPEL.linha;
      const k = c >= PAPEL.grifar ? 1 : Math.min(1, Math.max(0, (u - PAPEL.ir) / PAPEL.risco));
      for (let i = 0; i < ks.length; i++) ks[i] = i < n || c >= PAPEL.grifar ? 1 : i === n ? k : 0;
      folha.userData.grifar(ks);
      folha.visible = !lendo;
      const e = folha.userData.grifos[n], noPapel = c < PAPEL.grifar && u > PAPEL.ir - 0.12 && u < PAPEL.ir + PAPEL.risco + 0.1;
      alvo.d.set(e.position.x - e.userData.larg * k, folha.position.y + (noPapel ? 0.004 : 0.04), e.position.z);
      pilha.localToWorld(alvo.d);
      g.worldToLocal(alvo.d);
      alvo.e.set(-lado * 0.105, 0.03, -0.085 + Math.sin(c * 0.4) * 0.004);
      return alvo;
    };
    return g;
  },
  notebook: () => notebook('#d9dde3', '#cfe6ff'),
  gamer() {
    const g = notebook('#1d1f26', '#7ef0c0', { teclas: '#2b2e38', tecla: '#454a59' });
    const rgb = L('#ff3d7f');
    g.userData.teclado = { x: 0, y: 0.019, z: -0.03, w: 0.24, d: 0.08 };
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
    g.userData.teclado = { x: 0, y: 0.028, z: -0.085, w: 0.23, d: 0.06 };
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
    g.userData.teclado = { x: 0, y: 0.064, z: -0.045, w: 0.23, d: 0.05, sobe: 0.2 };   // as fileiras sobem para o fundo
    return g;
  },
  desktop() {
    const preto = M('#22252e', { roughness: 0.4 }), tela = L('#bfe0ff');
    const g = grupo(
      malha(caixa(0.35, 0.21, 0.016), preto, 0, 0.175, 0.13), malha(caixa(0.03, 0.08, 0.02), preto, 0, 0.045, 0.14), malha(caixa(0.14, 0.01, 0.09), preto, 0, 0.005, 0.14),
      malha(caixa(0.27, 0.012, 0.09), M('#e8eaee', { roughness: 0.5 }), -0.02, 0.006, -0.05), malha(caixa(0.25, 0.003, 0.07), M('#b9bec6', { roughness: 0.6 }), -0.02, 0.013, -0.05),
      bola(M('#e8eaee', { roughness: 0.4 }), 0.02, 0.012, 0.03, 0.16, 0.008, -0.05)
    );
    const vidro = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.18), tela);
    vidro.position.set(0, 0.175, 0.1215);
    vidro.rotation.y = Math.PI;
    g.add(vidro);
    g.userData.tela = tela;
    g.userData.teclado = { x: -0.02, y: 0.016, z: -0.05, w: 0.23, d: 0.055 };
    return g;
  },
  holo() {
    const tela = L('#5ff0e6', { transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false });
    const painel = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.2), tela);
    painel.position.set(0, 0.2, 0.1);
    painel.rotation.y = Math.PI;
    painel.renderOrder = 3;
    const teclado = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.09), L('#8ff5ee', { transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false }));
    teclado.position.set(0, 0.03, -0.05);
    teclado.rotation.x = -Math.PI / 2;
    const anel = malha(new THREE.TorusGeometry(0.05, 0.006, 6, 20), L('#5ff0e6'), 0, 0.022, 0.1);
    anel.rotation.x = Math.PI / 2;
    const g = grupo(malha(cil(0.07, 0.08, 0.02, 20), M('#2b2e38', { roughness: 0.3, metalness: 0.6 }), 0, 0.01, 0.1), anel, painel, teclado);
    for (let i = 0; i < 3; i++) {
      const l = new THREE.Mesh(new THREE.PlaneGeometry(0.2 - i * 0.05, 0.012), L('#eaffff', { transparent: true, opacity: 0.8, depthWrite: false }));
      l.position.set(-0.04 + i * 0.02, 0.25 - i * 0.04, 0.097);
      l.rotation.y = Math.PI;
      g.add(l);
    }
    g.userData.tela = tela;
    g.userData.teclado = { x: 0, y: 0.034, z: -0.05, w: 0.24, d: 0.07 };
    g.userData.animar = t => { painel.position.y = 0.2 + Math.sin(t * 1.6) * 0.006; anel.scale.setScalar(1 + Math.sin(t * 3) * 0.08); };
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
  if (g.userData.par) g.userData.par.scale.copy(g.scale);   // o segundo, para a outra mão
  g.userData.id = id;
  return g;
}

// ───────────────────────── Objetos de cena ─────────────────────────
// O que o personagem segura ao interagir com o cenário. `firme` mantém o objeto nivelado
// com o chão, apontando para onde o personagem olha, por mais que a mão gire.

const PROPS = {
  // Marca-texto: ponta para baixo, saindo da mão fechada. `ponta` é onde ele risca, medido no antebraço.
  marcatexto() {
    const g = grupo(malha(cil(0.0105, 0.0105, 0.075, 10), M('#ffd23f', { roughness: 0.4 }), 0, -0.005, 0), malha(cil(0.0112, 0.0112, 0.022, 10), M('#2b2e38', { roughness: 0.5 }), 0, 0.042, 0),
      malha(cil(0.0075, 0.0095, 0.014, 8), M('#2b2e38', { roughness: 0.5 }), 0, -0.049, 0), malha(caixa(0.009, 0.01, 0.005), M('#ffe14d', { emissive: '#b89600', emissiveIntensity: 0.4 }), 0, -0.06, 0));
    g.userData = { onde: 'mao', pos: [0, -0.022, 0.03], incl: 0.25, ponta: [0, -0.244, 0.034] };
    return g;
  },
  // A folha que saiu da pilha para ser lida, já com as linhas grifadas.
  folha() {
    const f = folhaEscrita();
    f.userData.grifar([1, 1, 1, 1]);
    f.rotation.x = -Math.PI / 2;     // em pé, com o texto virado para quem segura
    const g = grupo(f);
    g.userData = { onde: 'frente', pos: [0, 0.07, 0.03], incl: 0.75 };
    return g;
  },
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
  },
  // Fone de ouvido: para ouvir música no celular (e dançar).
  fone() {
    const preto = M('#23252d', { roughness: 0.45 }), cor = M('#e5533d', { roughness: 0.4 });
    const g = grupo(new THREE.Mesh(new THREE.TorusGeometry(0.288, 0.016, 6, 22, Math.PI), preto));
    for (const lado of [1, -1]) {
      g.add(girar(malha(cil(0.076, 0.076, 0.05, 16), preto, lado * 0.285, -0.015, 0), 0, 0, Math.PI / 2));
      g.add(girar(malha(cil(0.05, 0.05, 0.012, 16), cor, lado * 0.314, -0.015, 0), 0, 0, Math.PI / 2));
    }
    g.userData = { onde: 'cabeca', pos: [0, 0, 0] };
    return g;
  },
  pincel() {
    const g = grupo(malha(cil(0.006, 0.008, 0.16, 6), M('#c98a4b'), 0, 0.06, 0), malha(cil(0.009, 0.007, 0.02, 6), M('#cfd4da', { metalness: 0.6 }), 0, 0.15, 0), malha(cone(0.01, 0.035, 6), M('#e5533d'), 0, 0.177, 0));
    g.userData = { onde: 'mao', pos: [0, 0, 0.02], incl: -1.2 };
    return g;
  },
  hotdog() {
    const g = grupo(bola(M('#e8b96a', { roughness: 0.9 }), 0.03, 0.022, 0.075), bola(M('#b5482e', { roughness: 0.5 }), 0.016, 0.016, 0.085, 0, 0.016, 0));
    const mostarda = M('#f4d35e');
    for (let i = 0; i < 5; i++) g.add(bola(mostarda, 0.006, 0.005, 0.01, i % 2 ? 0.006 : -0.006, 0.031, -0.05 + i * 0.025));
    g.userData = { onde: 'mao', pos: [0, -0.02, 0.03], firme: 0 };
    return g;
  },
  // Cafezinho do carrinho de coffee break, com um fio de vapor.
  cafezinho() {
    const branco = M('#fbf7ef', { roughness: 0.35 });
    const g = grupo(malha(cil(0.032, 0.025, 0.055, 16), branco, 0, 0.0275, 0), malha(cil(0.029, 0.029, 0.004, 16), M('#5a3420', { roughness: 0.2 }), 0, 0.052, 0));
    const asa = girar(malha(new THREE.TorusGeometry(0.015, 0.005, 6, 12), branco, 0.033, 0.03, 0), 0, 0, 0);
    g.add(asa);
    const vapor = new THREE.Mesh(esf(0.012, 8, 6), L('#ffffff', { transparent: true, opacity: 0.3, depthWrite: false }));
    g.add(vapor);
    g.userData = {
      onde: 'mao', pos: [0, -0.035, 0.035], firme: 0,
      animar(t) { const k = (t * 0.6) % 1; vapor.position.set(Math.sin(k * 6) * 0.006, 0.065 + k * 0.07, 0); vapor.scale.setScalar(0.7 + k * 1.3); vapor.material.opacity = 0.35 * (1 - k); }
    };
    return g;
  },
  // Taco: tortilha dobrada com carne, alface e tomate.
  taco() {
    const casca = new THREE.Mesh(esf(1, 16, 8), M('#f0c56a', { roughness: 0.85, side: THREE.DoubleSide }));
    casca.geometry.dispose();
    casca.geometry = new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
    casca.scale.set(0.024, 0.056, 0.058);
    casca.castShadow = true;
    const g = grupo(casca, bola(M('#7a3f22', { roughness: 0.9 }), 0.016, 0.012, 0.05, 0, -0.006, 0), bola(M('#7cc35a', { roughness: 0.9 }), 0.019, 0.008, 0.046, 0, 0.002, 0));
    const tomate = M('#e5533d', { roughness: 0.5 });
    for (let i = 0; i < 4; i++) g.add(bola(tomate, 0.0065, 0.0055, 0.0065, (i % 2 ? 1 : -1) * 0.006, 0.007, -0.03 + i * 0.02));
    g.scale.setScalar(1.3);
    g.userData = { onde: 'mao', pos: [0, 0.012, 0.05], firme: 0 };
    return g;
  },
  // ── Estação de treino. O cabo sai da mão para a frente; `incl` deita a ferramenta na direção do antebraço.
  machado() {
    const g = grupo(
      girar(malha(cil(0.013, 0.017, 0.56, 8), M('#b98a52', { roughness: 0.8 }), 0, 0, 0.2), Math.PI / 2),
      malha(caixa(0.03, 0.15, 0.1), M('#aeb4bd', { roughness: 0.3, metalness: 0.7 }), 0, -0.045, 0.44),
      malha(caixa(0.034, 0.06, 0.11), M('#e5533d', { roughness: 0.5 }), 0, 0.01, 0.44)
    );
    g.userData = { onde: 'mao', pos: [0, 0, 0.02], incl: 1.15 };
    return g;
  },
  bokken() {
    const g = grupo(
      girar(malha(cil(0.011, 0.016, 0.66, 8), M('#8a5a3c', { roughness: 0.7 }), 0, 0, 0.4), Math.PI / 2),
      girar(malha(cil(0.018, 0.018, 0.22, 8), M('#5b3a26', { roughness: 0.8 }), 0, 0, -0.02), Math.PI / 2),
      girar(malha(cil(0.03, 0.03, 0.012, 12), M('#2b2622'), 0, 0, 0.085), Math.PI / 2)
    );
    g.userData = { onde: 'mao', pos: [0, 0, 0.02], incl: 1.0 };
    return g;
  },
  // Máscara de oxigênio da câmara hiperbárica, com o tubo descendo.
  mascara() {
    const copo = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10, 0, TAU, 0, Math.PI / 2), M('#bfeaff', { roughness: 0.2, transparent: true, opacity: 0.6, side: THREE.DoubleSide }));
    copo.rotation.x = Math.PI / 2;
    const g = grupo(copo, girar(malha(cil(0.02, 0.02, 0.03, 10), M('#2f80c2'), 0, 0, 0.078), Math.PI / 2), girar(malha(cil(0.01, 0.01, 0.22, 6), M('#8fd0f5', { roughness: 0.4 }), 0, -0.1, 0.07), 0.25));
    g.userData = { onde: 'cabeca', pos: [0, -0.085, 0.2] };
    return g;
  },
  // Saquinho listrado de pipoca, transbordando.
  pipoca() {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 16;
    const x = c.getContext('2d');
    for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#fbf7ef' : '#d8372d'; x.fillRect(i * 8, 0, 8, 16); }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const saco = malha(cil(0.036, 0.027, 0.085, 16), M('#ffffff', { map: tex, roughness: 0.8 }), 0, 0.0425, 0);
    const g = grupo(saco, malha(cil(0.034, 0.034, 0.006, 16), M('#fff1c2'), 0, 0.084, 0));
    const milho = [M('#fff6dc', { roughness: 0.9 }), M('#ffe49a', { roughness: 0.9 })];
    const geo = new THREE.IcosahedronGeometry(0.011, 0);
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4, r = i < 5 ? 0.012 : 0.026;
      g.add(girar(malha(geo, milho[i % 2], Math.cos(a) * r, 0.092 + (i < 5 ? 0.014 : 0) + (i % 3) * 0.003, Math.sin(a) * r), i, i * 2, 0));
    }
    g.userData = { onde: 'mao', pos: [0, -0.04, 0.035], firme: 0 };
    return g;
  }
};

export function criarProp(nome) {
  return PROPS[nome] ? PROPS[nome]() : null;
}

// ───────────────────────── Pets ─────────────────────────
// Origem no chão, olhando para +Z. modo: 'parado' | 'andando' | 'dormindo' | 'brincando' | 'comendo'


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
    grupo: g, noOmbro: true, boca: new THREE.Vector3(0, 0.105, 0.05),
    atualizar(t, dt, modo) {
      const anda = modo === 'andando', dorme = modo === 'dormindo';
      const bate = anda ? Math.abs(Math.sin(t * 28)) * 1.2 : ((t + fase) % 5.5) < 0.5 && !dorme ? Math.abs(Math.sin(t * 30)) * 1.0 : 0;
      asas.forEach((pv, i) => { pv.rotation.z = (i ? -1 : 1) * bate; });
      cab.rotation.set(dorme ? 0.45 : modo === 'comendo' ? 0.5 + Math.sin(t * 10) * 0.2 : 0, dorme ? 0 : Math.sin(t * 0.9 + fase) * 0.5, dorme ? 0 : Math.sin(t * 2.3 + fase) * 0.18);
      tudo.position.y = dorme ? -0.006 : Math.abs(Math.sin(t * (modo === 'brincando' ? 7 : 2.2) + fase)) * (modo === 'brincando' ? 0.02 : 0.004);
    }
  };
}

// Galinha branca: anda nas duas patas balançando a cabeça, cisca quando come e bate as asas ao brincar.
function galinha() {
  const g = new THREE.Group(), tudo = new THREE.Group();
  g.add(tudo);
  const pena = { roughness: 0.95 }, branco = M('#fbf8f1', pena), creme = M('#efe6d6', pena), vermelho = M('#e5433a', { roughness: 0.6 }), laranja = M('#f2a03d', { roughness: 0.6 }), escuro = M('#1d1b1f', { roughness: 0.3 });
  const yc = 0.115;
  const tronco = bola(branco, 0.07, 0.066, 0.092, 0, yc, 0);
  tudo.add(tronco, bola(branco, 0.05, 0.05, 0.05, 0, yc + 0.03, 0.06));
  // Rabo de penas, levantado
  const rabo = new THREE.Group();
  rabo.position.set(0, yc + 0.03, -0.075);
  for (const [x, a] of [[0, -0.95], [0.022, -0.8], [-0.022, -0.8]]) rabo.add(girar(bola(x ? creme : branco, 0.022, 0.06, 0.012, x, 0.04, -0.012), a, 0, -x * 9));
  tudo.add(rabo);
  const asas = [1, -1].map(l => {
    const pv = new THREE.Group();
    pv.position.set(l * 0.062, yc + 0.03, 0);
    pv.add(bola(creme, 0.016, 0.042, 0.062, l * 0.006, -0.03, -0.012));
    tudo.add(pv);
    return pv;
  });
  const yCab = yc + 0.105;
  const cab = new THREE.Group();
  cab.position.set(0, yCab, 0.085);
  cab.add(bola(branco, 0.04, 0.042, 0.04), bola(branco, 0.03, 0.045, 0.03, 0, -0.04, -0.008));
  cab.add(girar(malha(cone(0.014, 0.03, 6), laranja, 0, -0.004, 0.046), Math.PI / 2));
  for (const [z, h] of [[0.018, 0.016], [0, 0.021], [-0.018, 0.016]]) cab.add(bola(vermelho, 0.008, h, 0.013, 0, 0.042, z));   // crista
  cab.add(bola(vermelho, 0.008, 0.016, 0.008, 0, -0.03, 0.034));   // barbela
  const olhos = [1, -1].map(l => { const e = bola(escuro, 0.005, 0.007, 0.005, l * 0.034, 0.008, 0.02); cab.add(e); return e; });
  tudo.add(cab);
  const pernas = [1, -1].map(l => {
    const pv = new THREE.Group();
    pv.position.set(l * 0.028, 0.06, 0.005);
    pv.add(malha(cil(0.006, 0.006, 0.06, 6), laranja, 0, -0.03, 0), bola(laranja, 0.016, 0.005, 0.022, 0, -0.057, 0.01));
    tudo.add(pv);
    return pv;
  });
  const fase = Math.random() * 10;
  let passo = 0, baixo = 0, cabX = 0;
  return {
    grupo: g,
    boca: new THREE.Vector3(0, yCab - 0.004, 0.15),
    atualizar(t, dt, modo, vel = 1) {
      const anda = modo === 'andando', dorme = modo === 'dormindo', come = modo === 'comendo', brinca = modo === 'brincando';
      if (anda) passo += dt * 13 * vel;
      const k = Math.min(1, dt * 7);
      baixo += ((dorme ? 1 : 0) - baixo) * k;
      // Comendo, bica o chão em golpes rápidos.
      cabX += ((dorme ? 0.5 : come ? (Math.sin(t * 11) > 0 ? 1.25 : 0.5) : 0) - cabX) * Math.min(1, dt * 14);
      tudo.position.y = (anda ? Math.abs(Math.sin(passo)) * 0.012 : brinca ? Math.abs(Math.sin(t * 6 + fase)) * 0.05 : 0) - baixo * 0.05;
      pernas.forEach((pv, i) => { pv.rotation.x = anda ? Math.sin(passo + i * Math.PI) * 0.75 : 0; pv.scale.y = 1 - baixo * 0.8; });
      // A cabeça vai e vem a cada passo; parada, olha de lado em trancos.
      const tranco = Math.round(Math.sin(t * 0.7 + fase) * 2) * 0.3;
      cab.rotation.set(cabX, dorme || come ? 0 : tranco, 0);
      cab.position.set(0, yCab - baixo * 0.03 - (come ? 0.045 : 0), 0.085 + (anda ? Math.sin(passo * 2) * 0.014 : 0) + (come ? 0.012 : 0));
      const bate = brinca ? Math.abs(Math.sin(t * 22)) * 1.1 : ((t + fase) % 6.5) < 0.45 && !dorme ? Math.abs(Math.sin(t * 26)) * 0.9 : 0;
      asas.forEach((pv, i) => { pv.rotation.z = (i ? -1 : 1) * bate; });
      const fechado = dorme || ((t + fase) % 3.3) < 0.12;
      olhos.forEach(e => { e.scale.y = fechado ? 0.001 : 0.007; });
      tronco.scale.y = 0.066 * (1 + Math.sin(t * (dorme ? 1.3 : 2.4) + fase) * 0.03);
      rabo.rotation.x = Math.sin(t * 2 + fase) * 0.06;
    }
  };
}

const GATO = { corpo: [0.078, 0.07, 0.13], cabeca: 0.08, pernaH: 0.06, pernaR: 0.022, focinho: [0.5, 0.34, 0.3], nariz: '#ff8fab', orelha: 'gato', rabo: 'gato' };
const CAO = { corpo: [0.088, 0.082, 0.15], cabeca: 0.09, pernaH: 0.08, pernaR: 0.026, focinho: [0.5, 0.42, 0.52], orelha: 'cao', rabo: 'cao' };
const bicho = (base, o) => () => quadrupede(Object.assign({}, base, o));
// ───────── Bichos dos cenários (não se compram) ─────────
// Coruja da montanha: voa de asas abertas e pousa de asas fechadas.
function coruja() {
  const g = new THREE.Group(), tudo = new THREE.Group();
  g.add(tudo);
  const pena = { roughness: 0.95 }, marrom = M('#8a6442', pena), claro = M('#e9d6b4', pena), escuro = M('#4f3826', pena), preto = M('#1d1b1f', { roughness: 0.3 }), bico = M('#f2a03d', { roughness: 0.5 });
  tudo.add(bola(marrom, 0.062, 0.078, 0.058, 0, 0.095, 0), bola(claro, 0.046, 0.058, 0.03, 0, 0.085, 0.034));
  for (let i = 0; i < 3; i++) tudo.add(bola(escuro, 0.03 - i * 0.004, 0.004, 0.006, 0, 0.11 - i * 0.026, 0.062 - i * 0.003));
  const cab = new THREE.Group();
  cab.position.set(0, 0.185, 0.006);
  cab.add(bola(marrom, 0.06, 0.052, 0.054));
  const olhos = [1, -1].map(l => {
    cab.add(bola(claro, 0.03, 0.03, 0.012, l * 0.026, 0.004, 0.044), bola(M('#f2c14e', { roughness: 0.4 }), 0.019, 0.019, 0.008, l * 0.026, 0.004, 0.052));
    const p = bola(preto, 0.011, 0.011, 0.006, l * 0.026, 0.004, 0.057);
    cab.add(p, girar(malha(cone(0.014, 0.034, 4), escuro, l * 0.04, 0.052, 0), 0, 0, -l * 0.35));
    return p;
  });
  cab.add(girar(malha(cone(0.01, 0.022, 4), bico, 0, -0.012, 0.056), 2.2));
  tudo.add(cab);
  const asas = [1, -1].map(l => {
    const pv = new THREE.Group();
    pv.position.set(l * 0.054, 0.135, -0.004);
    const pena1 = bola(escuro, 0.012, 0.075, 0.046, 0, -0.07, 0), pena2 = bola(marrom, 0.009, 0.05, 0.034, 0, -0.15, -0.004);
    pv.add(pena1, pena2);
    tudo.add(pv);
    return pv;
  });
  tudo.add(girar(bola(escuro, 0.03, 0.006, 0.04, 0, 0.03, -0.05), -0.5));
  for (const l of [1, -1]) tudo.add(malha(cil(0.008, 0.01, 0.02, 5), bico, l * 0.024, 0.01, 0.01));
  const fase = Math.random() * 10;
  let abre = 0;
  return {
    grupo: g, boca: new THREE.Vector3(0, 0.17, 0.07),
    atualizar(t, dt, modo) {
      const voa = modo === 'voando', dorme = modo === 'dormindo', brinca = modo === 'brincando', anda = modo === 'andando';
      abre += ((voa ? 1 : brinca ? 0.45 : 0) - abre) * Math.min(1, dt * 7);
      const bate = voa ? Math.sin(t * 13) * 0.55 : brinca ? Math.sin(t * 16) * 0.3 : 0;
      asas.forEach((pv, i) => { pv.rotation.z = (i ? -1 : 1) * (abre * 1.45 + bate * abre); pv.scale.setScalar(1 + abre * 0.5); });
      tudo.rotation.x = voa ? 0.75 * abre : 0;
      cab.rotation.set(dorme ? 0.35 : voa ? -0.6 * abre : modo === 'comendo' ? 0.45 + Math.sin(t * 9) * 0.15 : 0, dorme || voa ? 0 : Math.sin(t * 0.55 + fase) * 1.1, 0);
      const pisca = dorme || ((t + fase) % 4.2) < 0.14;
      olhos.forEach(p => { p.scale.y = pisca ? 0.0015 : 0.011; });
      tudo.position.y = voa ? Math.sin(t * 13) * 0.012 : anda || brinca ? Math.abs(Math.sin(t * (brinca ? 8 : 10) + fase)) * 0.03 : Math.sin(t * 1.6 + fase) * 0.002;
    }
  };
}

// Caranguejo da praia: anda de lado, mexendo as patas, e estala as pinças quando brinca.
function caranguejo() {
  const g = new THREE.Group(), tudo = new THREE.Group();
  g.add(tudo);
  const casca = M('#e2553b', { roughness: 0.5 }), claro = M('#f39a6b', { roughness: 0.6 }), preto = M('#1d1b1f', { roughness: 0.3 }), branco = M('#ffffff', { roughness: 0.4 });
  tudo.add(bola(casca, 0.085, 0.038, 0.06, 0, 0.062, 0), bola(claro, 0.07, 0.024, 0.05, 0, 0.05, 0.004));
  const olhos = [1, -1].map(l => {
    const o = grupo(malha(cil(0.005, 0.005, 0.034, 5), casca, 0, 0.017, 0), bola(branco, 0.013, 0.013, 0.013, 0, 0.04, 0), bola(preto, 0.007, 0.007, 0.005, 0, 0.041, 0.01));
    o.position.set(l * 0.028, 0.088, 0.036);
    tudo.add(o);
    return o;
  });
  const patas = [];
  for (const l of [1, -1]) for (let i = 0; i < 3; i++) {
    const pv = new THREE.Group();
    pv.position.set(l * 0.066, 0.058, 0.022 - i * 0.03);
    pv.add(girar(malha(cil(0.007, 0.005, 0.06, 5), casca, l * 0.024, -0.008, 0), 0, 0, l * 1.0), girar(malha(cil(0.005, 0.003, 0.05, 5), claro, l * 0.058, -0.036, 0), 0, 0, l * 0.25));
    tudo.add(pv);
    patas.push({ pv, l, i });
  }
  const pincas = [1, -1].map(l => {
    const braco = new THREE.Group();
    braco.position.set(l * 0.066, 0.064, 0.044);
    braco.add(girar(malha(cil(0.009, 0.008, 0.05, 6), casca, l * 0.014, 0.004, 0.022), 1.1, 0, -l * 0.5));
    const mao = new THREE.Group();
    mao.position.set(l * 0.03, 0.012, 0.048);
    const cima = bola(casca, 0.02, 0.011, 0.03, 0, 0.008, 0.018), baixo = bola(claro, 0.015, 0.007, 0.024, 0, -0.008, 0.016);
    mao.add(bola(casca, 0.022, 0.02, 0.022), cima, baixo);
    braco.add(mao);
    tudo.add(braco);
    return { braco, cima, l };
  });
  const fase = Math.random() * 10;
  let passo = 0;
  return {
    grupo: g, boca: new THREE.Vector3(0, 0.07, 0.08),
    atualizar(t, dt, modo, vel = 1) {
      const anda = modo === 'andando', dorme = modo === 'dormindo', brinca = modo === 'brincando';
      if (anda) passo += dt * 16 * vel;
      patas.forEach(({ pv, l, i }) => { pv.rotation.z = anda ? Math.sin(passo + i * 2.1 + (l > 0 ? 0 : 1.6)) * 0.4 * l : 0; });
      const estala = brinca ? Math.abs(Math.sin(t * 9)) : modo === 'comendo' ? Math.abs(Math.sin(t * 5)) * 0.6 : ((t + fase) % 6) < 0.6 ? Math.abs(Math.sin(t * 12)) * 0.7 : 0;
      pincas.forEach(({ braco, cima, l }) => { braco.rotation.x = brinca ? -0.9 + Math.sin(t * 4 + l) * 0.15 : dorme ? 0.3 : -0.15; cima.rotation.x = -estala * 0.6; });
      olhos.forEach((o, i) => { o.rotation.z = dorme ? (i ? 1 : -1) * 0.5 : Math.sin(t * 1.3 + fase + i) * 0.12; o.scale.y = dorme ? 0.6 : 1; });
      tudo.position.y = dorme ? -0.018 : brinca ? Math.abs(Math.sin(t * 7 + fase)) * 0.02 : anda ? Math.abs(Math.sin(passo)) * 0.006 : 0;
    }
  };
}

// Laika, a cadela da lua: branca, de cabeça castanha com uma faixa clara, orelhas escuras e capacete de vidro.
function laika() {
  const p = quadrupede(Object.assign({}, CAO, { cor: '#f6f2ea', cor2: '#ffffff', cor3: '#3a2a22', corCabeca: '#9a6a44', testa: '#fbf7f0', mascara: '#fbf7f0', corFocinho: '#fbf7f0', orelha: 'pontuda', rabo: 'enrolado', focinho: [0.46, 0.38, 0.5] }));
  // Capacete de vidro preso à cabeça e mochila de oxigênio nas costas: vão junto quando ela se mexe.
  p.grupo.updateMatrixWorld(true);
  const naCabeca = (m, x, y, z) => { m.position.set(x, y, z).sub(p.cabeca.getWorldPosition(new THREE.Vector3())); p.cabeca.add(m); return m; };
  const noTronco = (m, x, y, z) => { m.position.set(x, y, z).sub(p.tronco.getWorldPosition(new THREE.Vector3())); p.tronco.add(m); return m; };
  const vidro = new THREE.Mesh(esf(0.135, 20, 14), new THREE.MeshStandardMaterial({ color: '#cfeaff', transparent: true, opacity: 0.22, roughness: 0.08, metalness: 0.1, depthWrite: false }));
  vidro.renderOrder = 2;
  naCabeca(vidro, 0, 0.232, 0.132);
  const anel = malha(new THREE.TorusGeometry(0.082, 0.014, 8, 20), M('#d9dde3', { roughness: 0.35, metalness: 0.6 }));
  anel.rotation.x = 1.05;
  naCabeca(anel, 0, 0.158, 0.1);
  noTronco(malha(caixa(0.07, 0.045, 0.1), M('#e8ebf0', { roughness: 0.5 })), 0, 0.245, -0.02);
  noTronco(malha(caixa(0.074, 0.012, 0.03), M('#e5533d')), 0, 0.27, -0.02);
  return p;
}

const PETS = {
  gato: bicho(GATO, { cor: '#e8964a', cor2: '#fff1dc', listras: '#c9742f', corOlho: '#7fae4a' }),
  frajola: bicho(GATO, { cor: '#1d1b1f', cor2: '#ffffff', peito: '#ffffff', testa: '#ffffff', corOlho: '#e8c84a' }),
  // Jorge: tigrado castanho-acinzentado de listras escuras, focinho e peito brancos, olhos verdes.
  jorge: bicho(GATO, { cor: '#857763', cor2: '#f6efe4', peito: '#f6efe4', listras: '#2a2420', corOlho: '#9bbf5a', nariz: '#c9785e' }),
  cachorro: bicho(CAO, { cor: '#d9a05a', cor2: '#f6e6c8', cor3: '#a8702f' }),
  pug: bicho(CAO, { cor: '#e6c9a0', cor2: '#f3e2c4', cor3: '#3a2f2a', corFocinho: '#3a2f2a', corPata: '#e6c9a0', corpo: [0.085, 0.078, 0.12], cabeca: 0.095, pernaH: 0.055, focinho: [0.56, 0.4, 0.26], orelhaTam: 0.7, rabo: 'enrolado' }),
  salsicha: bicho(CAO, { cor: '#8a5230', cor2: '#b9783f', cor3: '#6b3d22', corpo: [0.07, 0.066, 0.2], cabeca: 0.076, pernaH: 0.038, pernaR: 0.022, focinho: [0.42, 0.36, 0.72], orelhaTam: 1.25 }),
  dalmata: bicho(CAO, { cor: '#fbfbf7', cor2: '#ffffff', cor3: '#22252e', manchas: '#22252e' }),
  husky: bicho(CAO, { cor: '#f4f4f2', cor2: '#ffffff', cor3: '#5d6673', corCabeca: '#6f7885', costas: '#6f7885', mascara: '#f7f7f5', testa: '#f7f7f5', corOlho: '#6fc3ea', orelha: 'pontuda', rabo: 'enrolado', corRabo: '#6f7885', focinho: [0.46, 0.4, 0.56] }),
  rato: () => quadrupede({ cor: '#b9b6bd', cor2: '#f3ecee', corpo: [0.042, 0.04, 0.062], cabeca: 0.042, pernaH: 0.018, pernaR: 0.01, focinho: [0.42, 0.36, 0.5], nariz: '#ff8fab', orelha: 'rato', rabo: 'rato' }),
  coelho: () => quadrupede({ cor: '#f7f3ee', cor2: '#ffffff', corpo: [0.072, 0.076, 0.1], cabeca: 0.07, pernaH: 0.04, pernaR: 0.022, focinho: [0.5, 0.36, 0.3], nariz: '#ff8fab', orelha: 'coelho', rabo: 'coelho', pula: true }),
  periquito,
  galinha,
  // Gato do cenário do Japão (não se compra): branco de manchas laranja, como os gatos da sorte.
  coruja, caranguejo, laika,
  neko: bicho(GATO, { cor: '#fbf7f0', cor2: '#ffffff', manchas: '#e8964a', corOlho: '#e8c84a', testa: '#e8964a' })
};

export const BICHOS = { PETS, PROPS, quadrupede, CAO, GATO };   // para os bichos dos cenários de viagem
export function criarPet(id) {
  if (!PETS[id]) return null;
  const pet = PETS[id]();
  pet.id = id;
  pet.grupo.scale.setScalar(id === 'rato' ? 1.5 : id === 'periquito' ? 1.25 : 1.35);
  // Área de clique generosa e invisível: os pets são pequenos demais para acertar de primeira.
  const raio = pet.noOmbro ? 0.1 : id === 'rato' ? 0.13 : 0.2;
  const alvo = new THREE.Mesh(esf(1, 8, 6), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  alvo.scale.setScalar(raio);
  alvo.position.y = raio * 0.75;
  pet.grupo.add(alvo);
  pet.alvo = alvo;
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
  let moeda = null;
  const texMoeda = () => {
    if (moeda) return moeda;
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d');
    x.fillStyle = '#b8791a'; x.beginPath(); x.arc(32, 32, 29, 0, 7); x.fill();
    x.fillStyle = '#ffd166'; x.beginPath(); x.arc(32, 32, 25, 0, 7); x.fill();
    x.fillStyle = '#ffe9a8'; x.beginPath(); x.arc(27, 26, 13, 0, 7); x.fill();
    x.fillStyle = '#f2b93b'; x.beginPath(); x.arc(32, 32, 15, 0, 7); x.fill();
    moeda = new THREE.CanvasTexture(c);
    moeda.colorSpace = THREE.SRGBColorSpace;
    return moeda;
  };
  const texTexto = txt => {
    const chave = 'txt' + txt;
    if (!texturas[chave]) {
      const c = document.createElement('canvas');
      c.width = 192; c.height = 64;
      const x = c.getContext('2d');
      x.font = '900 48px Nunito, system-ui, sans-serif';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.lineWidth = 8;
      x.lineJoin = 'round';
      x.strokeStyle = 'rgba(60,35,10,.75)';
      x.strokeText(txt, 96, 34);
      x.fillStyle = '#ffd166';
      x.fillText(txt, 96, 34);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      texturas[chave] = t;
    }
    return texturas[chave];
  };
  const sprite = (map, pos) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, depthTest: false, fog: false }));
    s.position.copy(pos);
    s.renderOrder = 6;
    pai.add(s);
    return s;
  };
  return {
    // Moedas ganhas: um punhado salta da cabeça e cai, com o valor subindo no meio.
    moedas(pos, texto) {
      for (let i = 0; i < 8; i++) {
        const a = Math.random() * Math.PI * 2, r = 0.3 + Math.random() * 0.5;
        vivos.push({ s: sprite(texMoeda(), pos), t: -i * 0.07, vx: Math.cos(a) * r, vz: Math.sin(a) * r, vy: 1.7 + Math.random() * 0.9, tam: 0.19, vida: 1.25, gira: Math.random() * 6 });
      }
      vivos.push({ s: sprite(texTexto(texto), pos), t: 0, vx: 0, tam: 0.42, larg: 3, vida: 2.4 });
    },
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
        e.s.visible = e.t >= 0;
        if (e.t < 0) continue;
        const k = e.t / (e.vida || 1.7);
        if (e.vy !== undefined) {      // moeda: salta, gira e cai
          e.vy -= 4.4 * dt;
          e.s.position.x += e.vx * dt; e.s.position.y += e.vy * dt; e.s.position.z += e.vz * dt;
          e.s.material.opacity = 1 - k * k * k;
          e.s.scale.set(e.tam * (0.25 + Math.abs(Math.cos(e.t * 9 + e.gira)) * 0.75), e.tam, 1);
          if (k >= 1) { pai.remove(e.s); e.s.material.dispose(); vivos.splice(i, 1); }
          continue;
        }
        e.s.position.y += dt * 0.34;
        e.s.position.x += e.vx * dt;
        e.s.material.opacity = 1 - k * k;
        const f = e.tam * (0.6 + Math.min(1, k * 4) * 0.4);
        e.s.scale.set(f * (e.larg || 1), f, 1);
        if (k >= 1) { pai.remove(e.s); e.s.material.dispose(); vivos.splice(i, 1); }
      }
    }
  };
}

// ───────────────────────── Miniaturas e retratos ─────────────────────────
// Cada item é desenhado uma vez numa imagem de fundo transparente. O CSS transforma a
// imagem em silhueta quando o item ainda está bloqueado. Cabelos, olhos, barbas e roupas
// são fotografados já vestidos no personagem (retratos).

let estudio = null;
const miniaturas = new Map();
const retratos = new Map();
const TAM = 168;
const MANEQUIM = { pele: '#eadbc8', cabelo: 'careca', camisa: '#d9d2c5', calca: '#b9b0a2' };
const QUADRO_SLOT = { acessorio: 'cabeca', tatuagem: 'braco', pulso: 'pulso', top: 'tronco', baixo: 'pernas', traje: 'corpo' };
// Enquadramentos por parte do corpo: deslocamento a partir da cabeça [x, y], raio e direção da câmera.
const QUADROS = {
  tronco: [0, -0.42, 0.33, [0.3, 0.12, 1]],
  pernas: [0, -0.74, 0.36, [0.3, 0.18, 1]],
  braco: [0.25, -0.52, 0.17, [1, 0.12, 0.9]],
  pulso: [-0.25, -0.57, 0.15, [-1, 0.15, 0.9]]
};
const V3 = new THREE.Vector3();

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

function fotografar(obj, centro, raio, dir) {
  const { r, cena, cam } = estudio;
  cena.add(obj);
  obj.updateMatrixWorld(true);
  const dist = (raio / Math.sin((cam.fov / 2) * Math.PI / 180)) * 1.02;
  cam.position.set(dir[0], dir[1], dir[2]).normalize().multiplyScalar(dist).add(centro);
  cam.lookAt(centro);
  r.render(cena, cam);
  const url = r.domElement.toDataURL('image/png');
  cena.remove(obj);
  return url;
}

// Retrato de um personagem. quadro: 'avulsa' (só a cabeça, sem corpo) | 'cabeca' | 'rosto' | 'tronco' | 'pernas' | 'corpo' | 'braco' | 'pulso'
// soCache: devolve '' se a imagem ainda não foi feita (quem chama põe na fila).
export function fotoChar(cfg, quadro = 'cabeca', soCache = false) {
  const chave = quadro + JSON.stringify(cfg);
  if (retratos.has(chave)) return retratos.get(chave);
  if (soCache) return '';
  let url = '';
  try {
    if (!estudio) estudio = prepararEstudio();
    const p = criarPersonagem(cfg, { pronto: true });
    p.atualizar(0, 0, { base: 'pe', gesto: '' });
    p.grupo.updateMatrixWorld(true);
    const c = new THREE.Vector3(), cx = new THREE.Box3();
    let raio, dir;
    if (quadro === 'avulsa') {
      // Só a cabeça, sem o corpo: para escolher cabelo e barba. Cabelo comprido entra quase todo.
      const daCabeca = new Set();
      p.cabeca.traverse(o => daCabeca.add(o));
      p.grupo.traverse(o => { if ((o.isMesh || o.isSprite || o.isLine) && !daCabeca.has(o)) o.visible = false; });
      cx.setFromObject(p.cabeca);
      const cr = new THREE.Box3().setFromObject(p.cabeca.children[0]), alto = cr.max.y - cr.min.y;
      cx.min.y = Math.max(cx.min.y, cr.min.y - alto * 0.55);
      cx.min.z = Math.max(cx.min.z, cr.min.z - alto * 0.12);
      cx.getCenter(c);
      cx.getSize(V3);
      raio = Math.max(V3.x, V3.y) / 2 * 1.16; dir = [0.35, 0.1, 1];
    }
    else if (quadro === 'cabeca') {
      // Cabelo comprido e rabo não podem afastar o retrato: corta a caixa pouco abaixo do queixo e atrás da nuca.
      cx.setFromObject(p.cabeca);
      const cr = new THREE.Box3().setFromObject(p.cabeca.children[0]), alto = cr.max.y - cr.min.y;
      cx.min.y = Math.max(cx.min.y, cr.min.y - alto * 0.06);
      cx.min.z = Math.max(cx.min.z, cr.min.z - alto * 0.12);
      cx.getCenter(c); raio = cx.getSize(V3).length() / 2; dir = [0.35, 0.12, 1];
    }
    else if (quadro === 'rosto') { p.cabeca.getWorldPosition(c); c.y -= 0.035; c.z += 0.1; raio = 0.19; dir = [0.22, 0.03, 1]; }
    else if (quadro === 'corpo') { cx.setFromObject(p.grupo); cx.getCenter(c); raio = cx.getSize(V3).length() / 2 * 0.86; dir = [0.3, 0.1, 1]; }
    else {
      const q = QUADROS[quadro] || QUADROS.tronco;
      p.cabeca.getWorldPosition(c);
      c.set(q[0], c.y + q[1], 0.02);
      raio = q[2];
      dir = q[3];
    }
    url = fotografar(p.grupo, c, raio, dir);
    p.descartar();
  } catch (e) {
    console.warn('retrato', quadro, e);
  }
  if (retratos.size > 700) retratos.delete(retratos.keys().next().value);
  retratos.set(chave, url);
  return url;
}

// base: o personagem em quem mostrar acessórios e roupas (sem ele, um manequim neutro).
export function miniatura(id, base, soCache = false) {
  const it = ITEM[id];
  if (it && QUADRO_SLOT[it.slot]) {
    const ch = Object.assign({}, base || MANEQUIM, { [it.slot]: id });
    if (it.slot === 'top' || it.slot === 'baixo') ch.traje = '';
    if (it.slot === 'tatuagem' || it.slot === 'pulso') { ch.traje = ''; ch.top = 'top_lisa'; }
    return fotoChar(ch, QUADRO_SLOT[it.slot], soCache);
  }
  if (miniaturas.has(id)) return miniaturas.get(id);
  if (soCache) return '';
  let url = '';
  try {
    if (!estudio) estudio = prepararEstudio();
    let obj = null, dir = [0.5, 0.5, 1];
    if (it && it.slot === 'pet') {
      const pet = criarPet(id);
      pet.alvo.removeFromParent();
      pet.atualizar(0, 0.016, 'parado');
      obj = pet.grupo;
      dir = [0.7, 0.3, 1];
    } else {
      obj = criarItem(id);
      if (it && (it.slot === 'computador' || it.slot === 'diversao')) dir = [-0.5, 0.45, -1];
      if (obj && obj.userData.vista) dir = obj.userData.vista;
      if (obj && obj.userData.animar) obj.userData.animar(0.4);
    }
    if (obj) {
      obj.updateMatrixWorld(true);
      const caixaLim = new THREE.Box3().setFromObject(obj);
      url = fotografar(obj, caixaLim.getCenter(new THREE.Vector3()), caixaLim.getSize(V3).length() / 2, dir);
      descartarObjeto(obj);
      if (obj.userData.par) descartarObjeto(obj.userData.par);
    }
  } catch (e) {
    console.warn('miniatura', id, e);
  }
  miniaturas.set(id, url);
  return url;
}

// Foto de um objeto qualquer (os emojis de humor e de reação). criar() devolve o objeto;
// centro e raio dizem o que enquadrar. A foto fica guardada pela chave.
// Gueixa no estilo dos personagens, para o painel do cenário Japão: quimono vermelho, coque com
// enfeites (kanzashi) e um leque aberto na mão. Devolve a imagem pronta (PNG com fundo transparente).
const FIGURINO_GUEIXA = { pele: '#fbeee6', cabelo: 'coque', corCabelo: '#1b1718', olhos: 'cilios', corOlhos: '#3a2a1c', maquiagem: 'blush', camisa: '#c8372d', calca: '#f3d9a4', traje: 'tr_quimono', acessorio: 'nenhum' };
let urlGueixa = '';
export function fotoGueixa() {
  if (urlGueixa) return urlGueixa;
  try {
    if (!estudio) estudio = prepararEstudio();
    const p = criarPersonagem(FIGURINO_GUEIXA, { pronto: true });
    const R = 0.25, ouro = M('#e8b84a', { metalness: 0.5, roughness: 0.35 }), rosa = M('#f6a5b8', { roughness: 0.6 }), verm = M('#c8372d', { roughness: 0.6 });
    // Kanzashi: dois palitos dourados cruzando o coque, flores de um lado e pingentes do outro.
    const enfeite = new THREE.Group();
    enfeite.position.set(0, 1.05 * R, -0.4 * R);
    for (const rz of [1.15, -1.15]) { const pal = malha(cil(0.008, 0.008, 1.25 * R, 8), ouro); pal.rotation.z = rz; enfeite.add(pal, malha(esf(0.018, 10, 8), verm, Math.sin(-rz) * 0.63 * R, Math.cos(rz) * 0.63 * R, 0)); }
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; enfeite.add(malha(esf(0.026, 10, 8), rosa, 0.4 * R + Math.cos(a) * 0.028, 0.12 * R + Math.sin(a) * 0.028, 0.1 * R)); }
    enfeite.add(malha(esf(0.016, 8, 6), ouro, 0.4 * R, 0.12 * R, 0.1 * R + 0.02));
    for (let i = 0; i < 3; i++) enfeite.add(malha(esf(0.014, 8, 6), i % 2 ? rosa : verm, -0.42 * R, -0.05 * R - i * 0.034, 0.08 * R));
    p.cabeca.add(enfeite);
    // Leque aberto: meia-lua vermelha com borda dourada e varetas.
    const leque = new THREE.Group();
    const folha = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24, 0.35, Math.PI - 0.7), new THREE.MeshStandardMaterial({ color: '#d6453a', roughness: 0.7, side: THREE.DoubleSide }));
    const borda = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.214, 24, 1, 0.35, Math.PI - 0.7), new THREE.MeshStandardMaterial({ color: '#e8b84a', roughness: 0.4, metalness: 0.4, side: THREE.DoubleSide }));
    const sol = new THREE.Mesh(new THREE.CircleGeometry(0.05, 20), new THREE.MeshStandardMaterial({ color: '#fff3df', roughness: 0.7, side: THREE.DoubleSide }));
    sol.position.set(0, 0.115, 0.002);
    leque.add(folha, borda, sol);
    for (let i = 0; i < 6; i++) { const a = 0.35 + (Math.PI - 0.7) * i / 5; const v = malha(cil(0.004, 0.004, 0.2, 6), M('#3a2a22'), Math.cos(a) * 0.1, Math.sin(a) * 0.1, -0.003); v.rotation.z = a - Math.PI / 2; leque.add(v); }
    leque.position.set(0, -0.02, 0.03);
    leque.rotation.set(Math.PI, 0, 0);
    p.maoD.add(leque);
    p.atualizar(0.6, 0, { base: 'pe', gesto: 'acenar' });
    p.grupo.rotation.y = -0.25;
    p.grupo.updateMatrixWorld(true);
    const cx = new THREE.Box3().setFromObject(p.grupo), c = cx.getCenter(new THREE.Vector3()), raio = cx.getSize(new THREE.Vector3()).length() / 2 * 0.68;
    const { r } = estudio;
    r.setSize(460, 460, false);
    urlGueixa = fotografar(p.grupo, c, raio, [0.18, 0.12, 1]);
    r.setSize(TAM, TAM, false);
    descartarObjeto(leque);
    descartarObjeto(enfeite);
    p.descartar();
  } catch (e) {
    console.warn('gueixa', e);
  }
  return urlGueixa;
}

// As outras três figuras dos painéis de doação: a mariachi (México), a dançarina de tango (Buenos Aires) e a sereia
// (Fundo do mar). Cada uma tem o figurino, a pose e os enfeites que só ela usa. enfeitar(p) devolve o que descartar depois.
const FIGURAS = {
  mexico: {
    char: { pele: '#d9a27a', cabelo: 'trancas', corCabelo: '#1f1512', olhos: 'cilios', corOlhos: '#3a2a1c', maquiagem: 'batom', camisa: '#c2352f', calca: '#2b2622', traje: 'tr_smoking', acessorio: 'sombrero' },
    pose: { base: 'pe', gesto: 'acenar' }, giro: -0.25, folga: 0.64,
    enfeitar(p) {
      const saiu = [], cores = ['#1fb5a8', '#f2c230', '#e23a7a'];
      for (const [mao, c] of [[p.maoD, 0], [p.maoE, 2]]) {   // maracas
        const m = new THREE.Group();
        m.add(malha(cil(0.013, 0.015, 0.12, 10), M('#8a5a3b')), bola(M(cores[c], { roughness: 0.45 }), 0.062, 0.076, 0.062, 0, 0.12, 0));
        for (const [y, k] of [[0.1, 1.0], [0.12, 1.06], [0.14, 1.0]]) m.add(girar(malha(new THREE.TorusGeometry(0.0595 * k, 0.006, 6, 24), M(cores[1]), 0, y, 0), Math.PI / 2));
        m.position.set(0, -0.03, 0.03);
        m.rotation.set(mao === p.maoD ? Math.PI : 0.9, 0, mao === p.maoD ? 1.0 : 0);
        mao.add(m);
        saiu.push(m);
      }
      const flor = new THREE.Group();   // flor na trança
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; flor.add(bola(M('#ff8a3d', { roughness: 0.7 }), 0.024, 0.024, 0.012, Math.cos(a) * 0.026, Math.sin(a) * 0.026, 0)); }
      flor.add(bola(M('#ffd84d'), 0.018, 0.018, 0.014, 0, 0, 0.006));
      flor.position.set(-0.225, -0.03, 0.16);
      flor.rotation.y = -0.9;
      p.cabeca.add(flor);
      return saiu.concat(flor);
    }
  },
  buenosaires: {
    char: { pele: '#f0c4a0', cabelo: 'coque', corCabelo: '#2a1613', olhos: 'cilios', corOlhos: '#4a6a3a', maquiagem: 'batom', camisa: '#c8242f', calca: '#c8242f', traje: 'tr_gala', acessorio: 'nenhum' },
    pose: { base: 'pe', gesto: 'tango' }, giro: 0.35, folga: 0.68,
    enfeitar(p) {
      const rosa = (s, cor = '#e2303c') => { const g = new THREE.Group(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.add(bola(M(cor, { roughness: 0.6 }), 0.03 * s, 0.03 * s, 0.018 * s, Math.cos(a) * 0.028 * s, Math.sin(a) * 0.028 * s, 0)); } g.add(bola(M('#a81c2a', { roughness: 0.6 }), 0.022 * s, 0.022 * s, 0.018 * s, 0, 0, 0.012 * s)); return g; };
      const flor = rosa(1.25), folha = M('#3f8a4a');
      flor.position.set(0.17, 0.155, 0.17); flor.rotation.y = 0.6;
      for (const r of [0.6, -0.9]) { const f = bola(folha, 0.045, 0.018, 0.008, Math.cos(r) * 0.06, Math.sin(r) * 0.06, -0.01); f.rotation.z = r; flor.add(f); }
      p.cabeca.add(flor);
      const mao = rosa(0.95);   // a rosa de cabo comprido na mão esticada
      mao.add(girar(malha(cil(0.006, 0.006, 0.2, 7), folha, 0, 0, -0.1), Math.PI / 2));
      mao.position.set(0.02, -0.05, 0.04); mao.rotation.set(-0.5, 0.35, 0);
      p.maoE.add(mao);
      return [flor, mao];
    }
  },
  fundodomar: {
    char: { pele: '#f7cba4', cabelo: 'longo', corCabelo: '#ff7f6b', olhos: 'brilho', corOlhos: '#1f9f98', maquiagem: 'blush', camisa: '#8f6fe0', calca: '#22a79c', top: 'top_regata', baixo: 'bx_calca', acessorio: 'nenhum' },
    pose: { base: 'pe', gesto: 'acenar' }, giro: -0.28, folga: 0.76,
    enfeitar(p) {
      // Cauda no lugar das pernas: um tubo de escamas que afina, faz a curva e termina em duas nadadeiras.
      const corpo = p.coxas[0].parent, cauda = new THREE.Group(), n = 26, voltas = 18;
      p.coxas.forEach(c => { c.visible = false; });
      const curva = new THREE.CatmullRomCurve3([[0, 0.05, 0], [0, -0.06, 0.012], [-0.01, -0.17, 0.03], [0.02, -0.27, 0.01], [0.1, -0.325, -0.02], [0.2, -0.3, -0.03]].map(v => new THREE.Vector3(...v)));
      const tubo = new THREE.TubeGeometry(curva, n, 1, voltas, false), pos = tubo.attributes.position, cores = new Float32Array(pos.count * 3), c = new THREE.Vector3(), v = new THREE.Vector3(), A = new THREE.Color('#1f9f98'), B = new THREE.Color('#7ff0d0'), C = new THREE.Color();
      for (let i = 0; i <= n; i++) {
        curva.getPoint(i / n, c);
        const k = i / n, r = 0.128 * (1 - k * k * 0.35) * (1 - k * 0.68) + 0.012;
        for (let j = 0; j <= voltas; j++) { const q = i * (voltas + 1) + j; v.fromBufferAttribute(pos, q).sub(c).multiplyScalar(r); v.z *= 0.86; v.add(c); pos.setXYZ(q, v.x, v.y, v.z); C.lerpColors(A, B, (i + j) % 2 ? 0.55 : 0.08 + k * 0.3); C.toArray(cores, q * 3); }
      }
      tubo.setAttribute('color', new THREE.BufferAttribute(cores, 3));
      tubo.computeVertexNormals();
      const m = new THREE.Mesh(tubo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35 }));
      cauda.add(m);
      for (const s of [-1, 1]) { const f = bola(M('#5fe0c4', { roughness: 0.4 }), 0.105, 0.045, 0.014, 0.255 + (s < 0 ? 0.02 : -0.005), -0.27 + s * 0.062, -0.03); f.rotation.z = s * 0.72; cauda.add(f); }
      cauda.add(girar(malha(new THREE.TorusGeometry(0.118, 0.014, 8, 26), M('#f5c04a', { roughness: 0.35, metalness: 0.4 }), 0, 0.045, 0), Math.PI / 2));
      cauda.children[cauda.children.length - 1].scale.y = 0.88;
      corpo.add(cauda);
      // Tiara de conchas com uma estrela-do-mar, e a pérola na mão
      const tiara = new THREE.Group();
      for (let i = -3; i <= 3; i++) { const a = i * 0.36, q = bola(M(i % 2 ? '#fff0e0' : '#ffb3c8', { roughness: 0.4 }), 0.034, 0.038, 0.018, Math.sin(a) * 0.235, 0.17 - Math.abs(i) * 0.016, Math.cos(a) * 0.235 - 0.03); q.rotation.y = a; tiara.add(q); }
      const est = new THREE.Group();
      for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + Math.PI / 2, q = bola(M('#ffd23f', { roughness: 0.5 }), 0.036, 0.015, 0.012, Math.cos(a) * 0.025, Math.sin(a) * 0.025, 0); q.rotation.z = a; est.add(q); }
      est.position.set(0.0, 0.215, 0.225); est.rotation.x = -0.4;
      tiara.add(est);
      p.cabeca.add(tiara);
      const perola = grupo(bola(M('#fff4fb', { roughness: 0.12, metalness: 0.15 }), 0.05, 0.05, 0.05, 0, -0.065, 0.03));
      p.maoE.add(perola);
      return [cauda, tiara, perola];
    }
  }
};
const urlsFigura = {};
export function fotoFigura(id) {
  if (id === 'japao') return fotoGueixa();
  const f = FIGURAS[id];
  if (!f || urlsFigura[id] !== undefined) return urlsFigura[id] || '';
  urlsFigura[id] = '';
  try {
    if (!estudio) estudio = prepararEstudio();
    const p = criarPersonagem(f.char, { pronto: true });
    p.atualizar(0.6, 0, f.pose);
    const saiu = f.enfeitar(p), { r } = estudio;
    p.grupo.rotation.y = f.giro;
    p.grupo.updateMatrixWorld(true);
    const cx = new THREE.Box3();
    p.grupo.traverseVisible(o => { if (o.isMesh) cx.expandByObject(o); });
    r.setSize(460, 460, false);
    urlsFigura[id] = fotografar(p.grupo, cx.getCenter(new THREE.Vector3()), cx.getSize(new THREE.Vector3()).length() / 2 * f.folga, [0.18, 0.12, 1]);
    r.setSize(TAM, TAM, false);
    saiu.forEach(descartarObjeto);
    p.descartar();
  } catch (e) { console.warn('figura', id, e); }
  return urlsFigura[id];
}

export function fotoDe(chave, criar, centro, raio, soCache = false) {
  chave = 'livre:' + chave;
  if (miniaturas.has(chave)) return miniaturas.get(chave);
  if (soCache) return '';
  let url = '';
  try {
    if (!estudio) estudio = prepararEstudio();
    const o = criar();
    url = fotografar(o, new THREE.Vector3(centro[0], centro[1], centro[2]), raio, [0.13, 0.1, 1]);
    descartarObjeto(o);
  } catch (e) {
    console.error(e);
  }
  miniaturas.set(chave, url);
  return url;
}

// Preenche as imagens aos poucos, sem travar a tela: fazer() devolve o endereço da imagem.
const fila = [];
let rodando = false;
function processarFila() {
  const t0 = performance.now();
  while (fila.length && performance.now() - t0 < 12) {
    const [img, fazer] = fila.shift();
    if (!img.isConnected) continue;
    const url = fazer();
    if (url) img.src = url;
  }
  if (fila.length) setTimeout(processarFila, 16);
  else rodando = false;
}
export function fotoNaFila(img, fazer) {
  fila.push([img, fazer]);
  if (!rodando) { rodando = true; setTimeout(processarFila, 0); }
}
