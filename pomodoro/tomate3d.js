// Timer de cozinha em forma de tomate, em 3D: a metade de cima gira e o minuto que para em frente
// ao triângulo é o tempo escolhido. Arrastar para o lado gira o tomate; a roda do mouse e as setas
// do teclado andam de minuto em minuto. Modelo original, feito só com primitivas.
import * as THREE from 'three';

const TAU = Math.PI * 2;
const R = 1, SY = 0.9;               // raio e achatamento do tomate
const CORTE = 0.56 * Math.PI;        // onde a metade de cima encontra a de baixo (ângulo a partir do topo)
const PX_MINUTO = 7;                 // quanto arrastar para andar um minuto

// Sépala: fita pontuda deitada sobre a casca, com a ponta levantando um pouco.
function sepala(az, comp, larg) {
  const N = 14, pos = [], idx = [], v = new THREE.Vector3();
  const lado = new THREE.Vector3(-Math.sin(az), 0, Math.cos(az));
  for (let i = 0; i <= N; i++) {
    const t = i / N, pol = 0.04 + t * comp;
    pontoCasca(pol, az, 1, v);
    v.y += 0.018 + 0.05 * t * t;
    const w = larg * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.08)), 0.8) * (1 - t * 0.35);
    pos.push(v.x + lado.x * w, v.y, v.z + lado.z * w, v.x - lado.x * w, v.y, v.z - lado.z * w);
    if (i < N) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function suave(a, b, x) { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); }

// Ponto da casca num ângulo a partir do topo (pol) e em volta (az), com os gomos do tomate
// (somem perto do corte para as metades casarem) e o afundado onde fica o cabinho.
function pontoCasca(pol, az, escala, v) {
  const k = (1 + 0.026 * Math.cos(az * 5) * Math.sin(pol) * suave(0.08, 0.6, Math.abs(pol - CORTE))) * escala * R;
  return v.set(Math.sin(pol) * Math.cos(az) * k,
    Math.cos(pol) * k * SY - Math.exp(-pol * pol / 0.05) * 0.1 + Math.exp(-Math.pow(Math.PI - pol, 2) / 0.05) * 0.04,
    Math.sin(pol) * Math.sin(az) * k);
}
function casca(t0, t1, escala = 1) {
  const g = new THREE.SphereGeometry(R, 96, 40, 0, TAU, t0, t1 - t0);
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    pontoCasca(Math.acos(Math.max(-1, Math.min(1, v.y / R))), Math.atan2(v.z, v.x), escala, v);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

// Faixa com os minutos: números a cada 5 e risquinhos a cada minuto, em branco sobre fundo transparente.
function texturaMinutos() {
  const c = document.createElement('canvas');
  c.width = 2048; c.height = 160;
  const x = c.getContext('2d');
  x.fillStyle = '#ffffff'; x.strokeStyle = '#ffffff';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = '900 74px Nunito, system-ui, sans-serif';
  for (let m = 0; m < 60; m++) {
    const u = ((0.25 + m / 60) % 1) * c.width;
    if (m % 5 === 0) {
      for (const d of [-c.width, 0, c.width]) x.fillText(String(m), u + d, 64);
      x.fillRect(u - 4, 116, 8, 40);
    } else x.fillRect(u - 3, 128, 6, 26);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// canvas: onde desenhar · o: { aoMudar(min), aoTique(min) }
export function criarTomate(canvas, o = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  r.toneMapping = THREE.NeutralToneMapping;
  const cena = new THREE.Scene();
  cena.add(new THREE.HemisphereLight('#fff6ea', '#7a4a3a', 1.7));
  const sol = new THREE.DirectionalLight('#ffffff', 2.8);
  sol.position.set(2.2, 3.5, 3.2);
  const contra = new THREE.DirectionalLight('#ffd2c4', 1.1);
  contra.position.set(-3, 1.2, -2);
  cena.add(sol, contra);
  const cam = new THREE.PerspectiveCamera(27, 1, 0.1, 30);
  const VISTA = new THREE.Vector3(0, 1.7, 4.3);
  cam.position.copy(VISTA);
  cam.lookAt(0, -0.06, 0);

  const pele = new THREE.MeshPhysicalMaterial({ color: '#d93a2b', roughness: 0.3, clearcoat: 0.85, clearcoatRoughness: 0.18 });
  const verde = new THREE.MeshStandardMaterial({ color: '#4fa646', roughness: 0.55, side: THREE.DoubleSide });
  const verdeEscuro = new THREE.MeshStandardMaterial({ color: '#36803a', roughness: 0.6, side: THREE.DoubleSide });
  const tomate = new THREE.Group();
  cena.add(tomate);
  // Metade de baixo: fica parada, com o vinco do corte e o triângulo que marca o tempo.
  tomate.add(new THREE.Mesh(casca(CORTE, Math.PI), pele));
  const ySeam = Math.cos(CORTE) * R * SY, rSeam = Math.sin(CORTE) * R;
  const vinco = new THREE.Mesh(new THREE.TorusGeometry(rSeam * 1.001, 0.014, 8, 96), new THREE.MeshStandardMaterial({ color: '#6e1a12', roughness: 0.6 }));
  vinco.rotation.x = Math.PI / 2;
  vinco.position.y = ySeam;
  tomate.add(vinco);
  const polM = CORTE + 0.1, marca = new THREE.Mesh(new THREE.CircleGeometry(0.07, 3), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4 }));
  marca.position.set(0, Math.cos(polM) * R * SY, Math.sin(polM) * R * 1.012);
  marca.rotation.set((polM - Math.PI / 2) * 0.8, 0, Math.PI / 2);
  tomate.add(marca);
  // Metade de cima: gira. Leva os números, as folhas e o cabinho.
  const topo = new THREE.Group();
  tomate.add(topo);
  topo.add(new THREE.Mesh(casca(0, CORTE), pele));
  const texMin = texturaMinutos();
  const faixa = new THREE.Mesh(casca(CORTE - 0.24, CORTE - 0.012, 1.004), new THREE.MeshStandardMaterial({ map: texMin, transparent: true, roughness: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  topo.add(faixa);
  const yTopo = R * SY - 0.1;
  // Sépalas: estrela de cinco folhas, uma sobre cada gomo.
  for (let i = 0; i < 5; i++) topo.add(new THREE.Mesh(sepala((i / 5) * TAU, 0.62 + (i % 2) * 0.08, 0.075), i % 2 ? verde : verdeEscuro));
  const base = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 8), verde);
  base.position.y = yTopo + 0.04;
  base.scale.y = 0.5;
  const cabo = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.24, 10), verdeEscuro);
  cabo.position.set(0.02, yTopo + 0.15, 0);
  cabo.rotation.z = -0.25;
  topo.add(base, cabo);
  tomate.rotation.x = 0.08;

  let valor = 0, angulo = 0, alvo = 0, min = 0, max = 120, ligado = false, quadro = 0, balanco = 0;
  const angDe = v => -v * TAU / 60;
  function definir(v, animado = true) {
    valor = Math.max(min, Math.min(max, Math.round(v)));
    alvo = angDe(valor);
    if (!animado) angulo = alvo;
  }
  function mudar(v) {
    const novo = Math.max(min, Math.min(max, Math.round(v)));
    if (novo === valor) return;
    valor = novo;
    alvo = angDe(valor);
    if (o.aoTique) o.aoTique(valor);
    if (o.aoMudar) o.aoMudar(valor);
  }

  // Arrastar gira como na mão: puxar para a esquerda traz os números maiores para o triângulo.
  let arrasto = null;
  canvas.style.touchAction = 'none';
  canvas.addEventListener('pointerdown', e => {
    arrasto = { x: e.clientX, v: valor };
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('girando');
  });
  canvas.addEventListener('pointermove', e => { if (arrasto) mudar(arrasto.v - (e.clientX - arrasto.x) / PX_MINUTO); });
  const soltar = () => { arrasto = null; canvas.classList.remove('girando'); };
  canvas.addEventListener('pointerup', soltar);
  canvas.addEventListener('pointercancel', soltar);
  canvas.addEventListener('wheel', e => { e.preventDefault(); mudar(valor + (e.deltaY < 0 ? 1 : -1)); }, { passive: false });
  canvas.addEventListener('keydown', e => {
    const passo = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5 }[e.key];
    if (passo) { e.preventDefault(); mudar(valor + passo); }
  });

  function medir() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    if (canvas.width !== Math.round(w * r.getPixelRatio()) || canvas.height !== Math.round(h * r.getPixelRatio())) r.setSize(w, h, false);
    cam.aspect = w / h;
    // Num quadro estreito (o painel usa um quadrado) a câmera recua para o tomate caber inteiro.
    cam.position.copy(VISTA).multiplyScalar(Math.max(1, 1.25 / cam.aspect));
    cam.lookAt(0, -0.06, 0);
    cam.updateProjectionMatrix();
  }
  let t0 = performance.now();
  function quadroAnim(t) {
    if (!ligado) return;
    quadro = requestAnimationFrame(quadroAnim);
    const dt = Math.min(0.05, (t - t0) / 1000);
    t0 = t;
    medir();
    angulo += (alvo - angulo) * Math.min(1, dt * 14);
    topo.rotation.y = angulo;
    // Balança devagar para mostrar que é 3D; para enquanto a pessoa gira.
    balanco += dt;
    tomate.rotation.y = arrasto ? tomate.rotation.y * 0.9 : Math.sin(balanco * 0.6) * 0.18;
    r.render(cena, cam);
  }
  return {
    definir,
    limites(a, b) { min = a; max = b; definir(valor, false); },
    get valor() { return valor; },
    ligar() { if (ligado) return; ligado = true; t0 = performance.now(); quadro = requestAnimationFrame(quadroAnim); },
    desligar() { ligado = false; cancelAnimationFrame(quadro); }
  };
}
