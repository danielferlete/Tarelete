// Clima da sala, que acompanha o pomodoro: o foco é o cenário como ele é; na pausa curta a luz vira
// fim de tarde e, na pausa longa, anoitece e as luzes se acendem (lareira, lampiões, estrelas,
// vaga-lumes). Mexe nas luzes do cenário, no céu e na neblina, sempre devagar. Todo mundo da sala
// vê o mesmo clima, porque todos seguem a mesma etapa do timer.
import * as THREE from 'three';

const C = c => new THREE.Color(c);
// Por cenário: como ficam a pausa curta e a longa.
//  ceu: topo, horizonte e chão do céu · neblina: cor · hemi: tinta do céu e do chão, força da tinta e
//  intensidade · sol: tinta, força e intensidade · lampadas: intensidade das luzes do cenário (lareira,
//  abajur, braseiro) · teto: luz de teto (spot) · amb: reflexo do ambiente · estrelas, vagalumes: 0 a 1 ·
//  brilho: luz quente sobre a mesa (cor, força).
const CLIMA = {
  casa: {
    pausa: { ceu: ['#33406e', '#ff9a6b', '#24161c'], hemi: ['#ffd2a8', '#6b4a3a', 0.45, 0.75], sol: ['#ffb27a', 0.6, 0.7], lampadas: 1.5, teto: 0.75, amb: 0.8, estrelas: 0.2, vagalumes: 0, brilho: ['#ffb36b', 2] },
    longa: { ceu: ['#04061a', '#141a3c', '#08070c'], hemi: ['#8f9cff', '#2a2030', 0.7, 0.2], sol: ['#8fa4ff', 0.8, 0.22], lampadas: 2.6, teto: 0.5, amb: 0.3, exp: 0.85, estrelas: 1, vagalumes: 0, brilho: ['#ffaa55', 5] }
  },
  praia: {
    pausa: { ceu: ['#3a58a6', '#ffb070', '#f0c08a'], neblina: '#ffbf8c', hemi: ['#ffd0a0', '#e8b47e', 0.55, 0.82], sol: ['#ffa962', 0.75, 0.72], lampadas: 1.2, exp: 0.95, estrelas: 0, vagalumes: 0, brilho: ['#ffb36b', 3] },
    longa: { ceu: ['#050a1e', '#1b2a58', '#18203a'], neblina: '#1b2a58', hemi: ['#a6b6ff', '#3a3346', 0.75, 0.3], sol: ['#9fb6ff', 0.85, 0.2], lampadas: 1.6, amb: 0.32, exp: 0.72, estrelas: 1, vagalumes: 0.5, brilho: ['#ff9d4d', 10] }
  },
  montanha: {
    pausa: { ceu: ['#4a4c8c', '#ff8a5c', '#5a6a48'], neblina: '#ff9d78', hemi: ['#ffc6a0', '#7a7a52', 0.5, 0.78], sol: ['#ff9757', 0.75, 0.6], lampadas: 1.4, exp: 0.92, estrelas: 0.15, vagalumes: 0.2, brilho: ['#ffa65c', 3] },
    longa: { ceu: ['#040715', '#17224a', '#141c12'], neblina: '#17224a', hemi: ['#a9b8ff', '#26301e', 0.75, 0.3], sol: ['#8fa8ff', 0.85, 0.2], lampadas: 2.1, amb: 0.32, exp: 0.66, estrelas: 1, vagalumes: 1, brilho: ['#ff9a4d', 8] }
  },
  lua: {
    pausa: { ceu: ['#05081c', '#1c2c66', '#1a1c27'], hemi: ['#b0d4ff', '#4a4d5c', 0.45, 0.8], sol: ['#7fb2ff', 0.6, 1.25], lampadas: 1.4, exp: 0.92, estrelas: 0.6, vagalumes: 0, brilho: ['#7fe8ff', 3] },
    longa: { ceu: ['#0a0418', '#2e1150', '#140f22'], hemi: ['#c7a8ff', '#3a2a4c', 0.65, 0.42], sol: ['#a98cff', 0.7, 0.55], lampadas: 2.2, amb: 0.4, exp: 0.76, estrelas: 1, vagalumes: 0, brilho: ['#ffb07a', 7] }
  },
  japao: {
    pausa: { ceu: ['#6a5aa8', '#ffb3a0', '#a7a070'], neblina: '#ffc0b0', hemi: ['#ffd0c4', '#9a9a6a', 0.5, 0.8], sol: ['#ffb48a', 0.7, 0.65], lampadas: 1.5, exp: 0.94, estrelas: 0, vagalumes: 0.2, brilho: ['#ff9a6a', 4] },
    longa: { ceu: ['#0b0a24', '#2a2350', '#1a2018'], neblina: '#2a2350', hemi: ['#b9b0ff', '#2a3020', 0.7, 0.3], sol: ['#a0a8ff', 0.8, 0.2], lampadas: 2.3, amb: 0.32, exp: 0.68, estrelas: 1, vagalumes: 1, brilho: ['#ff8a4d', 10] }
  }
};

const sm = k => k * k * (3 - 2 * k);
const lerp = (a, b, k) => a + (b - a) * k;

// Pontinho redondo e macio para estrelas e vaga-lumes.
let texPonto = null;
function ponto() {
  if (texPonto) return texPonto;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,.65)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  texPonto = new THREE.CanvasTexture(c);
  return texPonto;
}

// cena: para o reflexo do ambiente (environmentIntensity) · renderer: exposição geral (escurece à noite).
export function criarClima(cenario, id, cena, renderer) {
  const tabela = CLIMA[id] || CLIMA.casa, g = cenario.grupo;
  const hemis = [], sois = [], lampadas = [], tetos = [];
  // O valor original fica guardado na cena: ao trocar de cenário na pausa longa ele já está escurecido.
  if (cena && cena.userData.ambBase == null) cena.userData.ambBase = cena.environmentIntensity;
  const ambBase = cena ? cena.userData.ambBase : 0;
  if (renderer && renderer.userData == null) renderer.userData = { exp: renderer.toneMappingExposure };
  const expBase = renderer ? renderer.userData.exp : 1;
  let ceu = null;
  g.traverse(o => {
    if (o.isHemisphereLight) hemis.push({ l: o, cor: o.color.clone(), chao: o.groundColor.clone(), i: o.intensity });
    else if (o.isDirectionalLight) sois.push({ l: o, cor: o.color.clone(), i: o.intensity });
    else if (o.isSpotLight) tetos.push({ l: o, base: o.intensity, ultimo: o.intensity });
    else if (o.isPointLight) lampadas.push({ l: o, base: o.intensity, ultimo: o.intensity });
    else if (!ceu && o.isMesh && o.material && o.material.uniforms && o.material.uniforms.topo) ceu = o.material.uniforms;
  });
  const ceuBase = ceu ? [ceu.topo.value.clone(), ceu.hor.value.clone(), ceu.base.value.clone()] : null;
  const neblina = cenario.neblina, neblinaBase = neblina ? neblina.color.clone() : null;
  const raio = ceu ? 140 : 120;

  // Estrelas: um véu de pontos na metade de cima do céu.
  const nE = 520, posE = new Float32Array(nE * 3);
  for (let i = 0; i < nE; i++) {
    const u = Math.random(), v = Math.random() * 0.92 + 0.06, th = u * Math.PI * 2, y = v;
    const r = Math.sqrt(1 - y * y);
    posE[i * 3] = Math.cos(th) * r * raio; posE[i * 3 + 1] = y * raio; posE[i * 3 + 2] = Math.sin(th) * r * raio;
  }
  const geoE = new THREE.BufferGeometry();
  geoE.setAttribute('position', new THREE.BufferAttribute(posE, 3));
  const matE = new THREE.PointsMaterial({ color: '#fff6e0', size: 2.6, sizeAttenuation: false, map: ponto(), transparent: true, opacity: 0, depthWrite: false, fog: false });
  const estrelas = new THREE.Points(geoE, matE);
  estrelas.frustumCulled = false;
  estrelas.renderOrder = -1;
  estrelas.visible = false;
  g.add(estrelas);

  // Vaga-lumes: voam devagar em volta da mesa, cada um piscando no seu ritmo.
  const nV = 44, posV = new Float32Array(nV * 3), corV = new Float32Array(nV * 3), vaga = [];
  for (let i = 0; i < nV; i++) vaga.push({ r: 2.4 + Math.random() * 6, a: Math.random() * 6.3, y: 0.4 + Math.random() * 2.2, v: (0.05 + Math.random() * 0.12) * (Math.random() < 0.5 ? 1 : -1), f: Math.random() * 6.3, p: 0.6 + Math.random() * 1.4 });
  const geoV = new THREE.BufferGeometry();
  geoV.setAttribute('position', new THREE.BufferAttribute(posV, 3));
  geoV.setAttribute('color', new THREE.BufferAttribute(corV, 3));
  const matV = new THREE.PointsMaterial({ size: 0.16, map: ponto(), vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const vagalumes = new THREE.Points(geoV, matV);
  vagalumes.frustumCulled = false;
  vagalumes.visible = false;
  g.add(vagalumes);

  // Brilho quente sobre a mesa: a luz que "acende" quando escurece.
  const brilho = new THREE.PointLight('#ffb36b', 0, 11, 1.6);
  brilho.position.set(0, 2.5, 0);
  g.add(brilho);

  // Parâmetros de cada clima; o foco é o cenário como ele foi feito.
  const foco = {
    ceu: ceuBase ? ceuBase.map(c => c.clone()) : null, neblina: neblinaBase ? neblinaBase.clone() : null,
    hemiCeu: C(tabela.pausa.hemi[0]), hemiChao: C(tabela.pausa.hemi[1]), hemiS: 0, hemiI: 1,
    solCor: C(tabela.pausa.sol[0]), solS: 0, solI: 1, lampadas: 1, teto: 1, amb: 1, exp: 1, estrelas: 0, vagalumes: 0, brilhoCor: C(tabela.pausa.brilho[0]), brilhoI: 0
  };
  const deTabela = m => ({
    ceu: ceuBase ? m.ceu.map(C) : null, neblina: neblinaBase ? C(m.neblina || neblinaBase) : null,
    hemiCeu: C(m.hemi[0]), hemiChao: C(m.hemi[1]), hemiS: m.hemi[2], hemiI: m.hemi[3],
    solCor: C(m.sol[0]), solS: m.sol[1], solI: m.sol[2], lampadas: m.lampadas, teto: m.teto ?? 1, amb: m.amb ?? 0.85, exp: m.exp ?? 1, estrelas: m.estrelas, vagalumes: m.vagalumes, brilhoCor: C(m.brilho[0]), brilhoI: m.brilho[1]
  });
  const MODOS = { foco, pausa: deTabela(tabela.pausa), longa: deTabela(tabela.longa) };
  const copia = p => ({
    ceu: p.ceu && p.ceu.map(c => c.clone()), neblina: p.neblina && p.neblina.clone(), hemiCeu: p.hemiCeu.clone(), hemiChao: p.hemiChao.clone(), hemiS: p.hemiS, hemiI: p.hemiI,
    solCor: p.solCor.clone(), solS: p.solS, solI: p.solI, lampadas: p.lampadas, teto: p.teto, amb: p.amb, exp: p.exp, estrelas: p.estrelas, vagalumes: p.vagalumes, brilhoCor: p.brilhoCor.clone(), brilhoI: p.brilhoI
  });
  let modo = 'foco', de = copia(foco), alvo = foco, k = 1;
  const atual = copia(foco), tmp = new THREE.Color();

  function misturar(q) {
    if (atual.ceu) for (let i = 0; i < 3; i++) atual.ceu[i].copy(de.ceu[i]).lerp(alvo.ceu[i], q);
    if (atual.neblina) atual.neblina.copy(de.neblina).lerp(alvo.neblina, q);
    for (const c of ['hemiCeu', 'hemiChao', 'solCor', 'brilhoCor']) atual[c].copy(de[c]).lerp(alvo[c], q);
    for (const n of ['hemiS', 'hemiI', 'solS', 'solI', 'lampadas', 'teto', 'amb', 'exp', 'estrelas', 'vagalumes', 'brilhoI']) atual[n] = lerp(de[n], alvo[n], q);
  }
  function aplicar(t) {
    const a = atual;
    if (ceu) { ceu.topo.value.copy(a.ceu[0]); ceu.hor.value.copy(a.ceu[1]); ceu.base.value.copy(a.ceu[2]); }
    if (neblina) neblina.color.copy(a.neblina);
    for (const h of hemis) {
      h.l.color.copy(h.cor).lerp(a.hemiCeu, a.hemiS);
      h.l.groundColor.copy(h.chao).lerp(a.hemiChao, a.hemiS);
      h.l.intensity = h.i * a.hemiI;
    }
    for (const s of sois) { s.l.color.copy(s.cor).lerp(a.solCor, a.solS); s.l.intensity = s.i * a.solI; }
    // Luzes que o cenário anima sozinho (o fogo tremendo): o valor dele vira a nova base.
    for (const [lista, mult] of [[lampadas, a.lampadas], [tetos, a.teto]]) {
      for (const p of lista) {
        if (Math.abs(p.l.intensity - p.ultimo) > 1e-6) p.base = p.l.intensity;
        p.l.intensity = p.ultimo = p.base * mult;
      }
    }
    if (cena) cena.environmentIntensity = ambBase * a.amb;
    if (renderer) renderer.toneMappingExposure = expBase * a.exp;
    matE.opacity = a.estrelas;
    estrelas.visible = a.estrelas > 0.01;
    matV.opacity = Math.min(1, a.vagalumes * 1.1);
    vagalumes.visible = a.vagalumes > 0.01;
    if (vagalumes.visible) {
      for (let i = 0; i < nV; i++) {
        const v = vaga[i], ang = v.a + t * v.v;
        posV[i * 3] = Math.cos(ang) * v.r + Math.sin(t * 0.7 + v.f) * 0.3;
        posV[i * 3 + 1] = v.y + Math.sin(t * v.p + v.f) * 0.25;
        posV[i * 3 + 2] = Math.sin(ang) * v.r + Math.cos(t * 0.5 + v.f) * 0.3;
        const luz = Math.max(0, Math.sin(t * v.p * 2.1 + v.f * 3)) ** 3;
        tmp.setRGB(0.75 * luz + 0.05, 1 * luz + 0.06, 0.35 * luz + 0.02);
        corV[i * 3] = tmp.r; corV[i * 3 + 1] = tmp.g; corV[i * 3 + 2] = tmp.b;
      }
      geoV.attributes.position.needsUpdate = true;
      geoV.attributes.color.needsUpdate = true;
    }
    brilho.color.copy(a.brilhoCor);
    brilho.intensity = a.brilhoI * (1 + Math.sin(t * 2.3) * 0.04 + Math.sin(t * 5.1) * 0.03);
  }

  return {
    get modo() { return modo; },
    // modo: 'foco', 'pausa' ou 'longa'. já: sem transição (ao trocar de cenário).
    definir(novo, ja = false) {
      if (!MODOS[novo]) novo = 'foco';
      if (novo === modo && !ja) return;
      modo = novo;
      de = copia(atual);
      alvo = MODOS[novo];
      k = ja ? 1 : 0;
      if (ja) misturar(1);
    },
    atualizar(dt, t) {
      if (k < 1) { k = Math.min(1, k + dt / 4.5); misturar(sm(k)); }
      aplicar(t);
    }
  };
}
