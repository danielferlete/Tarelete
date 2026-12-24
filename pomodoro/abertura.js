// Aberturas: uma cena de desenho de 10 segundos na primeira vez que a pessoa entra num cenário de meta.
// Aqui estão o Jorge, as ferramentas de desenho e de som, a tela e a cena do Japão; as dos outros cenários ficam em
// viagens/abertura-*.js. No Japão:
// O Jorge (o gato da loja) sobe na mesa, fecha o notebook, derruba o copo e sai correndo pelo cenário.
// Tudo é desenhado aqui, em canvas, e a música é original, tocada pelo sintetizador do navegador
// (koto, shakuhachi e taikô): não há vídeo, imagem nem áudio de fora.

const DURACAO = 10.4;
export const W = 1600, H = 900, TRACO = '#2b1712';
export const COR = { pelo: '#8f7f68', sombra: '#6b5c4a', listra: '#372c24', claro: '#fbf4e8', claroS: '#ddcfbf', rosa: '#e79a8d', nariz: '#cf7565' };
// Cortes da cena (segundos)
const C1 = 0, C2 = 2.3, C3 = 3.7, C4 = 5.1, C5 = 6.9, C6 = 8.3;
const PULO = 0.75, POUSO = 1.3, FECHA = 4.35, TOMBA = 6.1;

const pi = Math.PI, sen = Math.sin, cos = Math.cos;
const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mix = (a, b, k) => a + (b - a) * k;
const faixa = (t, a, b) => lim((t - a) / (b - a));
const suave = k => k * k * (3 - 2 * k);
const sai = k => 1 - Math.pow(1 - k, 3);
const passa = k => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };   // passa um pouco e volta
const acaso = n => { const x = sen(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

function caminho(c, pts, fecha) {   // pts: [x,y] ou [cx,cy,x,y] ou [c1x,c1y,c2x,c2y,x,y]
  c.beginPath();
  pts.forEach((p, i) => { if (!i) c.moveTo(p[0], p[1]); else if (p.length === 2) c.lineTo(p[0], p[1]); else if (p.length === 4) c.quadraticCurveTo(...p); else c.bezierCurveTo(...p); });
  if (fecha) c.closePath();
}
function pinta(c, cor, traco = 7, corT = TRACO) {
  if (cor) { c.fillStyle = cor; c.fill(); }
  if (traco) { c.lineWidth = traco; c.strokeStyle = corT; c.lineJoin = c.lineCap = 'round'; c.stroke(); }
}
// Tubo: um traço grosso com contorno. Serve de perna, corpo e rabo.
function tubo(c, pts, larg, cor, traco = 7) {
  caminho(c, pts);
  c.lineCap = c.lineJoin = 'round';
  c.lineWidth = larg + traco * 2; c.strokeStyle = TRACO; c.stroke();
  c.lineWidth = larg; c.strokeStyle = cor; c.stroke();
}
const elipse = (c, x, y, a, b, r = 0) => { c.beginPath(); c.ellipse(x, y, Math.abs(a), Math.abs(b), r, 0, pi * 2); };

// ───────── Jorge ─────────

function olho(c, lado, o) {
  const x = lado * 45, fecha = o.palpebra || 0, dx = o.olhar[0] * 7, dy = o.olhar[1] * 5;
  if (fecha > 0.93) { caminho(c, [[x - 26, 6], [x, 22, x + 26, 6]]); pinta(c, null, 8); return; }
  c.save();
  caminho(c, [[x - 29, 8], [x - 24, -30, x + 4 * lado, -34], [x + 30, -30, x + 29, 4], [x + 24, 36, x, 36], [x - 25, 36, x - 29, 8]], true);
  c.save();
  c.clip();
  const g = c.createLinearGradient(0, -34, 0, 38);
  g.addColorStop(0, '#2f5a2a'); g.addColorStop(0.45, '#6fae3f'); g.addColorStop(1, '#e3f58c');
  c.fillStyle = g; c.fillRect(x - 34, -40, 68, 82);
  elipse(c, x + dx, dy + 4, o.pupila || 13, 25); c.fillStyle = '#141015'; c.fill();
  c.globalAlpha = 0.5; elipse(c, x + dx * 0.6, 27, 17, 8); c.fillStyle = '#fbffd0'; c.fill(); c.globalAlpha = 1;
  elipse(c, x + dx - 9, dy - 11, 9.5, 11.5); c.fillStyle = '#fff'; c.fill();
  elipse(c, x + dx + 9, dy + 15, 4.5, 5); c.fill();
  c.fillStyle = 'rgba(20,16,20,.35)'; c.fillRect(x - 34, -40, 68, 14 + 70 * fecha);
  if (fecha > 0.02) { c.fillStyle = COR.pelo; c.fillRect(x - 36, -44, 72, 8 + 74 * fecha); }
  c.restore();
  pinta(c, null, 4);
  const y = -34 + 70 * fecha;   // pálpebra de cima, grossa, com o risquinho do canto
  caminho(c, [[x - lado * 28, y + mix(17, 13, o.bravo)], [x - lado * 16, y - mix(9, 4, o.bravo), x + lado * 4, y - mix(5, 1, o.bravo)], [x + lado * 24, y - mix(1, 2, o.bravo), x + lado * 38, y + mix(12, -7, o.bravo)]]);
  pinta(c, null, 9);
  c.restore();
}
function cara(c, x, y, s, o = {}) {
  o = Object.assign({ olhar: [0, 0], palpebra: 0, boca: 'neutra', gira: 0, orelha: 0, bravo: 0 }, o);
  c.save();
  c.translate(x, y); c.rotate(o.gira); c.scale(s, s);
  for (const l of [-1, 1]) {
    c.save(); c.scale(l, 1); c.translate(58, -62); c.rotate(o.orelha * 0.5); c.translate(-58, 62);
    caminho(c, [[22, -84], [44, -132, 82, -160], [102, -110, 98, -34]], true); pinta(c, COR.pelo);
    caminho(c, [[46, -84], [58, -116, 77, -134], [88, -100, 84, -58]], true); pinta(c, COR.rosa, 0);
    caminho(c, [[46, -80], [62, -96], [60, -76], [76, -88], [72, -64]], false); pinta(c, COR.claro, 3);
    c.restore();
  }
  const cabeca = () => caminho(c, [[-104, -8], [-104, -98, 0, -100], [104, -98, 104, -8], [108, 10, 122, 22], [112, 28, 104, 30], [108, 44, 114, 52], [98, 58, 84, 58], [48, 96, 0, 96], [-48, 96, -84, 58], [-98, 58, -114, 52], [-108, 44, -104, 30], [-112, 28, -122, 22], [-108, 10, -104, -8]], true);
  cabeca(); pinta(c, COR.pelo, 14);
  c.save(); cabeca(); c.clip();
  c.fillStyle = COR.pelo; c.fillRect(-140, -120, 280, 240);
  // sombra de cel: uma meia-lua de cor chapada
  caminho(c, [[-130, 0], [-70, 70, 0, 74], [80, 74, 130, -30], [140, 120], [-140, 120]], true); pinta(c, COR.sombra, 0);
  // focinho e queixo brancos, com a faixa que sobe entre os olhos
  caminho(c, [[-8, -46], [0, -58, 8, -46], [12, -6, 52, 26], [74, 60, 40, 110], [-40, 110], [-74, 60, -52, 26], [-12, -6, -8, -46]], true); pinta(c, COR.claro, 0);
  caminho(c, [[-60, 78], [0, 62, 60, 78], [40, 112], [-40, 112]], true); pinta(c, COR.claroS, 0);
  // o "M" da testa e os riscos da bochecha
  c.strokeStyle = COR.listra; c.lineCap = 'round';
  for (const [a, b, d, e, g] of [[0, -100, 0, -70, 13], [-24, -100, -20, -66, 11], [24, -100, 20, -66, 11], [-50, -92, -40, -62, 10], [50, -92, 40, -62, 10], [-112, 0, -84, 6, 11], [112, 0, 84, 6, 11], [-108, 30, -80, 28, 10], [108, 30, 80, 28, 10]]) {
    c.lineWidth = g; c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke();
  }
  c.globalAlpha = 0.45; for (const l of [-1, 1]) { elipse(c, l * 72, 42, 15, 8); c.fillStyle = COR.rosa; c.fill(); } c.globalAlpha = 1;
  if (o.rubor) { c.globalAlpha = 0.62 * o.rubor; c.fillStyle = '#e8321f'; c.fillRect(-140, -120, 280, 240); c.globalAlpha = 1; }   // pimenta
  c.restore();
  olho(c, -1, o); olho(c, 1, o);
  caminho(c, [[-11, 33], [0, 28, 11, 33], [7, 45, 0, 46], [-7, 45, -11, 33]], true); pinta(c, COR.nariz, 4);
  if (o.boca === 'aberta') { caminho(c, [[-26, 54], [0, 60, 26, 54], [22, 90, 0, 90], [-22, 90, -26, 54]], true); pinta(c, '#a83a37', 5); caminho(c, [[-15, 57], [-11, 67], [-6, 59]], true); pinta(c, '#fff', 0); caminho(c, [[15, 57], [11, 67], [6, 59]], true); pinta(c, '#fff', 0); elipse(c, 0, 83, 12, 6); c.fillStyle = COR.rosa; c.fill(); }
  else {
    const a = o.boca === 'sorriso' ? 30 : 20, b = o.boca === 'sorriso' ? 66 : 62;
    caminho(c, [[0, 46], [0, 54]]); pinta(c, null, 5);
    caminho(c, [[-a, o.boca === 'sorriso' ? 48 : 56], [-a * 0.55, b, 0, 54], [a * 0.55, b, a, o.boca === 'sorriso' ? 44 : 56]]); pinta(c, null, 5);
    if (o.boca === 'sorriso') { caminho(c, [[12, 58], [16, 69], [21, 55]], true); pinta(c, '#fff', 3); }
  }
  for (const l of [-1, 1]) for (const [a, b] of [[36, 24], [44, 44], [50, 62]]) { caminho(c, [[l * 58, a], [l * 110, a - 6, l * 158, b - 14]]); pinta(c, null, 5, 'rgba(43,23,18,.4)'); pinta(c, null, 2.6, '#fffaf0'); }
  if (o.sobre) o.sobre(c);   // chapéu, capacete ou o que estiver na boca, nas medidas da cabeça
  if (o.suor) { caminho(c, [[104, -92], [128, -62, 112, -52], [94, -52, 104, -92]], true); pinta(c, '#bfe6ff', 4); }
  c.restore();
}
function listrasNoTubo(c, a, m, b, larg, n, de = 0.15, ate = 0.9) {
  for (let i = 0; i < n; i++) {
    const k = mix(de, ate, i / (n - 1)), u = 1 - k;
    const x = u * u * a[0] + 2 * u * k * m[0] + k * k * b[0], y = u * u * a[1] + 2 * u * k * m[1] + k * k * b[1];
    let tx = 2 * u * (m[0] - a[0]) + 2 * k * (b[0] - m[0]), ty = 2 * u * (m[1] - a[1]) + 2 * k * (b[1] - m[1]);
    const L = Math.hypot(tx, ty) || 1; tx /= L; ty /= L;
    const nx = ty, ny = -tx, r = larg / 2;   // para cima (quem anda para a direita)
    caminho(c, [[x + nx * r, y + ny * r], [x + nx * r * 0.4 + tx * 10, y + ny * r * 0.4 + ty * 10, x - nx * r * 0.12, y - ny * r * 0.12]]);
    pinta(c, null, 13 - i % 2 * 3, COR.listra);
  }
}
function perna(c, de, joelho, pe, escura, larg = 40) {
  tubo(c, [de, [joelho[0], joelho[1], pe[0], pe[1] - 16]], larg, escura ? COR.sombra : COR.pelo);
  caminho(c, [[pe[0] - 23, pe[1]], [pe[0] - 26, pe[1] - 32, pe[0] + 4, pe[1] - 33], [pe[0] + 36, pe[1] - 30, pe[0] + 33, pe[1]]], true); pinta(c, escura ? COR.claroS : COR.claro);
  if (!escura) { caminho(c, [[pe[0] + 11, pe[1] - 14], [pe[0] + 11, pe[1] - 4]]); pinta(c, null, 4); caminho(c, [[pe[0] + 22, pe[1] - 13], [pe[0] + 22, pe[1] - 4]]); pinta(c, null, 4); }
}
function rabo(c, pts) {
  tubo(c, pts, 34, COR.pelo);
  caminho(c, pts); c.lineCap = 'butt'; c.setLineDash([12, 24]); c.lineWidth = 34; c.strokeStyle = COR.listra; c.stroke(); c.setLineDash([]);
}
// Corpo de lado, virado para a direita. p: H (quadril), S (ombro), M (meio do lombo), pés, cabeça e rabo.
function gato(c, x, y, s, p, rosto) {
  c.save();
  c.translate(x, y); c.rotate(p.gira || 0); c.scale(s * (p.ex || 1), s * (p.ey || 1));
  rabo(c, p.rabo);
  perna(c, [p.H[0] + 16, p.H[1]], p.j3, p.t2, true); perna(c, [p.S[0] + 18, p.S[1] + 18], p.j1, p.f2, true);
  tubo(c, [p.H, [...p.M, ...p.S]], 128, COR.pelo);
  c.save(); c.globalAlpha = 1;
  caminho(c, [[p.H[0], p.H[1] + 40], [p.M[0], p.M[1] + 46, p.S[0], p.S[1] + 42]]); c.lineCap = 'round'; c.lineWidth = 44; c.strokeStyle = COR.sombra; c.stroke();
  caminho(c, [[p.H[0] + 30, p.H[1] + 48], [p.M[0], p.M[1] + 54, p.S[0], p.S[1] + 48]]); c.lineWidth = 28; c.strokeStyle = COR.claroS; c.stroke();
  c.restore();
  listrasNoTubo(c, p.H, p.M, p.S, 128, 6);
  elipse(c, p.S[0] + 26, p.S[1] + 10, 42, 48, -0.3); pinta(c, COR.claro, 0);   // peito
  if (p.coxa) { elipse(c, p.coxa[0], p.coxa[1], 62, 58); pinta(c, COR.pelo); caminho(c, [[p.coxa[0] - 34, p.coxa[1] - 18], [p.coxa[0] - 10, p.coxa[1] - 34, p.coxa[0] + 16, p.coxa[1] - 26]]); pinta(c, null, 11, COR.listra); }
  perna(c, p.H, p.j4, p.t1, false);
  if (p.pata) tubo(c, [[p.S[0] + 10, p.S[1] + 16], [p.jp[0], p.jp[1], p.pata[0], p.pata[1]]], 40, COR.pelo);
  else perna(c, [p.S[0] + 4, p.S[1] + 20], p.j2, p.f1, false);
  cara(c, p.cab[0], p.cab[1], p.cs || 0.95, rosto);
  if (p.pata) { elipse(c, p.pata[0], p.pata[1], 27, 24, 0.2); pinta(c, COR.claro); for (const k of [-0.5, 0.15]) { caminho(c, [[p.pata[0] + 16, p.pata[1] + k * 18], [p.pata[0] + 26, p.pata[1] + k * 20]]); pinta(c, null, 4); } }
  c.restore();
}
function sentado(t, extra) {
  const r = sen(t * 3.2) * 18;
  return Object.assign({ H: [-62, -66], M: [-34, -140], S: [30, -132], coxa: [-46, -56], t1: [6, 0], t2: [30, -4], f1: [66, 0], f2: [92, -4], j1: [66, -60], j2: [54, -56], j3: [10, -20], j4: [-6, -10],
    cab: [62, -232], rabo: [[-104, -30], [-190, -20, -196 + r * 0.4, -110], [-200 + r, -170, -150 + r * 1.6, -190]] }, extra);
}
function galope(f) {   // f: fase em radianos
  const b = sen(f), q = cos(f);
  return { H: [-100 - 20 * b, -112 + 10 * q], M: [-10, -150 - 34 * Math.max(0, -b) + 26 * Math.max(0, b)], S: [84 + 22 * b, -122 - 10 * q],
    f1: [112 + 150 * b, -14 - 70 * Math.max(0, q)], f2: [84 + 132 * b, -34 - 60 * Math.max(0, q)], t1: [-92 - 158 * b, -10 - 62 * Math.max(0, -q)], t2: [-66 - 134 * b, -32 - 52 * Math.max(0, -q)],
    j1: [110 + 60 * b, -64], j2: [104 + 70 * b, -60], j3: [-90 - 40 * b, -54], j4: [-100 - 56 * b, -50],
    cab: [172 + 20 * b, -208 - 12 * q], rabo: [[-150 - 20 * b, -130], [-230, -190 - 26 * q, -300, -150 + 30 * b], [-340, -130 + 40 * b, -380, -170 + 46 * q]], gira: -0.05 * q };
}

// ───────── Objetos ─────────

function notebook(c, x, y, ang) {   // ang: abertura da tampa em radianos (0 = fechado, dobradiça à esquerda)
  c.save(); c.translate(x, y);
  if (ang > 0.25) { c.save(); c.globalAlpha = 0.35 * lim(ang); caminho(c, [[10, -20], [210 * cos(ang) + 10, -210 * sen(ang) - 20], [330, -120], [250, -14]], true); pinta(c, '#bfeaff', 0); c.restore(); }
  caminho(c, [[0, -18], [240, -18], [250, -4], [244, 0], [0, 0], [-6, -8]], true); pinta(c, '#aeb6c2');
  c.fillStyle = '#5b6270'; c.fillRect(34, -22, 170, 6);
  c.translate(6, -20); c.rotate(-ang);
  caminho(c, [[0, -14], [226, -14], [236, -7], [226, 0], [0, 0]], true); pinta(c, '#d5dbe4');
  if (ang > 0.2) { c.fillStyle = '#7fd0ff'; c.fillRect(16, 0, 200, 6); }
  elipse(c, 116, -16, 13, 4); c.fillStyle = '#e5533d'; c.fill();
  c.restore();
}
function copo(c, x, y, ang, agua, s = 1) {   // tomba para a direita, apoiado na quina
  c.save(); c.translate(x + 42 * s, y); c.rotate(ang); c.scale(s, s); c.translate(-42, 0);
  const corpo = () => caminho(c, [[-52, -150], [52, -150], [42, -6], [38, 0], [-38, 0], [-42, -6]], true);
  corpo(); c.save(); c.clip();
  c.fillStyle = 'rgba(235,248,255,.42)'; c.fillRect(-60, -160, 120, 170);
  if (agua > 0) { c.save(); c.translate(0, -118 * agua); c.rotate(-ang * 0.9); c.fillStyle = '#69bdf0'; c.fillRect(-300, 0, 600, 400); c.fillStyle = '#d8f2ff'; c.fillRect(-300, 0, 600, 9); c.restore(); }
  c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(-36, -136, 11, 104); c.fillRect(-20, -136, 5, 70);
  c.restore(); corpo(); pinta(c, null, 7); elipse(c, 0, -150, 52, 9); pinta(c, 'rgba(255,255,255,.4)', 5);
  c.restore();
}
function estouro(c, x, y, r, n, cor, sem = 1) {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = i / n * pi, q = i % 2 ? r * 0.52 : r * (0.82 + 0.4 * acaso(i + sem)); c[i ? 'lineTo' : 'moveTo'](x + cos(a) * q, y + sen(a) * q); }
  c.closePath(); pinta(c, cor, 7);
}
function grito(c, txt, x, y, tam, rot, cor, k = 1) {
  if (k <= 0) return;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k);
  c.font = `400 ${tam}px "Reggae One","Yu Gothic","Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.lineWidth = tam * 0.3; c.strokeStyle = TRACO; c.strokeText(txt, 0, 0);
  c.lineWidth = tam * 0.17; c.strokeStyle = '#fff'; c.strokeText(txt, 0, 0);
  c.fillStyle = cor; c.fillText(txt, 0, 0); c.restore();
}
function raios(c, x, y, t, cor, n = 70, dentro = 380) {
  const q = Math.floor(t * 14);
  c.fillStyle = cor;
  for (let i = 0; i < n; i++) {
    const a = (i + acaso(i + q * 7)) / n * pi * 2, l = 0.004 + 0.02 * acaso(i * 3 + q), r = dentro * (0.85 + 0.6 * acaso(i * 5 + q));
    c.beginPath(); c.moveTo(x + cos(a) * r, y + sen(a) * r * 0.75); c.lineTo(x + cos(a - l) * 1400, y + sen(a - l) * 1400); c.lineTo(x + cos(a + l) * 1400, y + sen(a + l) * 1400); c.fill();
  }
}
function petalas(c, t, n, vento = 90, sem = 0) {
  for (let i = 0; i < n; i++) {
    const v = 0.5 + acaso(i + sem), x = ((acaso(i * 2 + sem) * 1900 - t * vento * v) % 1900 + 1900) % 1900 - 150, y = (acaso(i * 3 + sem) * 1000 + t * 95 * v) % 1000 - 50, a = t * (1 + v) * 2 + i, s = 9 + 11 * acaso(i * 5 + sem);
    c.save(); c.translate(x, y + sen(a) * 14); c.rotate(a); c.scale(s / 10, s / 10 * (0.4 + 0.6 * Math.abs(cos(a * 0.8))));
    caminho(c, [[0, -10], [11, -6, 5, 10], [0, 6], [-5, 10], [-11, -6, 0, -10]], true); c.fillStyle = i % 3 ? '#ffc2d4' : '#ff9dba'; c.fill(); c.restore();
  }
}

// ───────── Paisagem ─────────

function ceu(c) {
  const g = c.createLinearGradient(0, 0, 0, 700);
  g.addColorStop(0, '#4b3f86'); g.addColorStop(0.4, '#c9668f'); g.addColorStop(0.72, '#ff9f73'); g.addColorStop(1, '#ffe0a0');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  elipse(c, 1090, 330, 170, 170); c.fillStyle = '#fff0c4'; c.fill(); c.globalAlpha = 0.25; elipse(c, 1090, 330, 235, 235); c.fill(); c.globalAlpha = 1;
  // nuvens chapadas, em duas cores
  for (const [x, y, s] of [[260, 190, 1.2], [1350, 160, 0.9], [760, 110, 0.7], [1210, 420, 0.8]]) for (const [cor, d] of [['#f7a08c', 12], ['#ffd9bd', 0]]) {
    c.save(); c.translate(x, y + d); c.scale(s, s); c.beginPath();
    for (const [a, b, r] of [[-130, 8, 34], [-80, -12, 52], [-10, -34, 66], [62, -14, 54], [122, 8, 36]]) { c.moveTo(a + r, b); c.arc(a, b, r, 0, pi * 2); }
    c.rect(-150, 6, 292, 36); c.fillStyle = cor; c.fill(); c.restore();
  }
}
function fuji(c) {
  caminho(c, [[170, 640], [430, 480, 610, 220], [650, 205, 700, 210], [742, 205, 780, 222], [960, 480, 1230, 640]], true); pinta(c, '#6d6bb0', 0);
  caminho(c, [[700, 210], [742, 205, 780, 222], [960, 480, 1230, 640], [860, 640], [760, 420, 700, 210]], true); pinta(c, '#565596', 0);
  caminho(c, [[610, 220], [650, 205, 700, 210], [742, 205, 780, 222], [812, 274, 852, 330], [806, 312], [790, 356], [748, 316], [716, 372], [676, 314], [634, 354], [612, 308], [538, 336], [580, 274, 610, 220]], true); pinta(c, '#fff6f0', 0);
  for (const [y, cor, a, f] of [[560, '#8d5f94', 34, 0], [610, '#6a4a7c', 30, 2]]) { c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 20) c.lineTo(x, y - a * sen(x * 0.0062 + f) - a * 0.6 * sen(x * 0.017 + f * 2)); c.lineTo(W, H); c.fillStyle = cor; c.fill(); }
}
function torii(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const v = '#d8402c', e = '#a82a1e';
  for (const l of [-1, 1]) { caminho(c, [[l * 118 - 17, 0], [l * 104 - 15, -300], [l * 104 + 15, -300], [l * 118 + 17, 0]], true); pinta(c, v, 6); c.fillStyle = e; c.fillRect(l * 108 + 3, -290, 10, 280); c.fillStyle = '#2b1712'; c.fillRect(l * 118 - 21, -30, 42, 30); }
  caminho(c, [[-150, -232], [150, -232], [150, -208], [-150, -208]], true); pinta(c, v, 6);
  caminho(c, [[-14, -292], [14, -292], [14, -230], [-14, -230]], true); pinta(c, '#f4d9a0', 5);
  caminho(c, [[-186, -346], [0, -316, 186, -346], [180, -296], [0, -286, -180, -296]], true); pinta(c, v, 6);
  caminho(c, [[-200, -366], [0, -332, 200, -366], [192, -338], [0, -312, -192, -338]], true); pinta(c, '#2b1712', 4);
  c.restore();
}
function pagode(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (let i = 0; i < 4; i++) {
    const w = 150 - i * 24, b = -i * 92;
    c.fillStyle = '#7a3a35'; c.fillRect(-w * 0.55, b - 64, w * 1.1, 66); c.fillStyle = '#ffd98a'; c.fillRect(-w * 0.32, b - 48, w * 0.24, 38); c.fillRect(w * 0.08, b - 48, w * 0.24, 38);
    caminho(c, [[-w - 20, b - 62], [-w * 0.6, b - 74, -w * 0.5, b - 104], [w * 0.5, b - 104], [w * 0.6, b - 74, w + 20, b - 62]], true); pinta(c, '#3b2b4a', 5);
  }
  c.fillStyle = '#3b2b4a'; c.fillRect(-5, -452, 10, 84); c.restore();
}
function cerejeira(c, x, y, s, flip = 1) {
  c.save(); c.translate(x, y); c.scale(s * flip, s);
  caminho(c, [[-26, 0], [-10, -140, -50, -230], [10, -190, 40, -330], [52, -320], [44, -180, 26, -130], [20, -60, 34, 0]], true); pinta(c, '#5a3432', 6);
  const bolas = [[-120, -300, 86], [-30, -370, 104], [80, -390, 100], [160, -320, 88], [40, -300, 90], [-70, -240, 62], [130, -250, 60]];
  for (const [cor, d, k] of [['#d9688f', 12, 1.03], ['#ff9fbc', 0, 1], ['#ffd0de', -20, 0.7]]) { c.beginPath(); for (const [a, b, r] of bolas) { c.moveTo(a + r * k, b + d); c.arc(a, b + d, r * k, 0, pi * 2); } c.fillStyle = cor; c.fill(); }
  c.restore();
}
function mesaBaixa(c, y = 660) {
  c.fillStyle = '#54382f'; c.fillRect(0, y + 150, W, 200);
  for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#5f4136' : '#4a3029'; c.fillRect(i * 190 - 30, y + 150, 184, 200); }
  for (const x of [300, 1240]) { caminho(c, [[x, y + 40], [x + 60, y + 40], [x + 50, y + 190], [x + 10, y + 190]], true); pinta(c, '#7d3527'); }
  caminho(c, [[200, y], [1400, y], [1410, y + 22], [1400, y + 50], [200, y + 50], [190, y + 22]], true); pinta(c, '#b5533a');
  c.fillStyle = '#d77a55'; c.fillRect(204, y + 4, 1192, 10); c.fillStyle = '#8f3d2b'; c.fillRect(204, y + 34, 1192, 13);
}

// ───────── Os cortes ─────────

let paisagem = null, desfocada = null;
function preparar() {
  if (paisagem) return;
  const nova = (w, h) => { const k = document.createElement('canvas'); k.width = w; k.height = h; return k; };
  paisagem = nova(W, H);
  const c = paisagem.getContext('2d');
  ceu(c); fuji(c); pagode(c, 1330, 640, 0.62);
  c.fillStyle = '#4e3a63'; c.fillRect(0, 634, W, 300);
  torii(c, 330, 690, 0.86);
  cerejeira(c, 1480, 760, 1.25, -1);
  // Desfoque sem filtro (o Safari não tem): encolhe aos poucos e cresce de volta aos poucos.
  desfocada = paisagem;
  for (const w of [800, 400, 200, 100, 60, 120, 240, 480, 960]) {
    const k = nova(w, Math.round(w * 9 / 16)), x = k.getContext('2d');
    x.imageSmoothingQuality = 'high'; x.drawImage(desfocada, 0, 0, k.width, k.height); desfocada = k;
  }
}
function camera(c, z, x, y, treme, t, fn) {
  c.save();
  const q = Math.floor(t * 24);
  c.translate(W / 2 + (acaso(q) - 0.5) * treme, H / 2 + (acaso(q + 9) - 0.5) * treme); c.scale(z, z); c.translate(-x, -y); fn(); c.restore();
}

function corte1(c, t) {
  const k = suave(faixa(t, 0, C2)), queda = t > POUSO ? Math.max(0, 1 - (t - POUSO) / 0.28) : 0;
  c.drawImage(paisagem, -40 * k, -20 * k, W + 80 * k, H + 45 * k);
  petalas(c, t, 26);
  camera(c, mix(0.96, 1.1, k), mix(800, 760, k), mix(450, 480, k), 16 * queda, t, () => {
    mesaBaixa(c);
    c.save(); c.translate(0, queda * 7);
    notebook(c, 800, 660, 1.92);
    copo(c, 1200, 660, queda * 0.05 * sen(t * 50), 0.72, 0.86);
    c.restore();
    if (t < PULO) {   // espia por trás da mesa: as orelhas e os olhos
      const s = passa(faixa(t, 0.12, 0.42)) - suave(faixa(t, 0.6, 0.74));
      c.save(); c.beginPath(); c.rect(0, 0, W, 659); c.clip();
      cara(c, 480, 790 - 150 * s, 1, { olhar: [0.8, -0.2], orelha: sen(t * 26) * 0.12 }); c.restore();
    } else if (t < POUSO) {   // o pulo
      const j = faixa(t, PULO, POUSO), y = mix(960, 660, j) - 300 * sen(j * pi) * (1 - j * 0.35), p = galope(mix(1.9, 0.6, j));
      c.save(); if (j < 0.4) { c.beginPath(); c.rect(0, 0, W, 659); c.clip(); }
      gato(c, mix(390, 540, j), y, 0.92, Object.assign(p, { gira: mix(-0.75, 0.2, j) }), { olhar: [0.6, 0.4], boca: 'aberta' }); c.restore();
    } else {
      const a = 1 - passa(faixa(t, POUSO, POUSO + 0.4)), v = sai(faixa(t, POUSO, POUSO + 0.5));
      for (const l of [-1, 1]) for (let i = 0; i < 3; i++) { c.globalAlpha = 1 - v; elipse(c, 545 + l * (70 + 130 * v + i * 26), 650 - i * 16 * v, 28 + 16 * v - i * 6, 22 + 12 * v - i * 5); pinta(c, '#fff3df', 4); c.globalAlpha = 1; }
      gato(c, 540, 660, 0.92, sentado(t, { ey: 1 - 0.26 * a, ex: 1 + 0.16 * a }), { olhar: [suave(faixa(t, 1.65, 1.85)), 0.2], palpebra: t > 1.45 && t < 1.55 ? 1 : 0 });
    }
  });
  if (t < POUSO + 0.35 && t > POUSO) grito(c, 'トンッ', 330, 420, 110, -0.16, '#ffd35c', passa(faixa(t, POUSO, POUSO + 0.16)));
}
function corte2(c, t) {   // de perto: ele viu o notebook
  const l = t - C2, k = faixa(t, C2, C3), mau = suave(faixa(l, 0.55, 0.75));
  const g = c.createRadialGradient(800, 450, 80, 800, 450, 950); g.addColorStop(0, '#ffe9b8'); g.addColorStop(1, mau > 0.5 ? '#e2573f' : '#f2a25a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  raios(c, 800, 450, t, mau > 0.5 ? 'rgba(120,20,30,.55)' : 'rgba(255,255,255,.6)', 80, 520);
  camera(c, mix(1, 1.13, sai(k)), 800, 450, 0, t, () => {
    caminho(c, [[500, 960], [560, 690, 700, 660], [900, 660], [1050, 690, 1110, 960]], true); pinta(c, COR.pelo, 14);
    caminho(c, [[680, 960], [690, 720, 800, 700], [910, 720, 930, 960]], true); pinta(c, COR.claro, 0);
    cara(c, 800, 480, 3.1, { olhar: [mix(0, 1.25, suave(faixa(l, 0.28, 0.42))), mix(0, 0.35, mau)], palpebra: l > 0.14 && l < 0.22 ? 1 : 0.42 * mau, boca: mau > 0.5 ? 'sorriso' : 'neutra', pupila: mix(16, 8, mau), bravo: mau, gira: 0.05 * mau });
    const b = faixa(l, 0.78, 1.15);
    if (b > 0 && b < 1) { const r = 130 * sen(b * pi); c.save(); c.translate(985, 390); c.rotate(b * 1.2); caminho(c, [[0, -r], [r * 0.1, -r * 0.1, r, 0], [r * 0.1, r * 0.1, 0, r], [-r * 0.1, r * 0.1, -r, 0], [-r * 0.1, -r * 0.1, 0, -r]], true); pinta(c, '#fff', 0); c.restore(); }
  });
  if (l > 0.78) grito(c, 'ニヤリ', emPe ? 1200 : 1290, emPe ? 120 : 210, 120, 0.12, '#fff3c4', passa(faixa(l, 0.78, 0.95)));
}
function corte3(c, t) {   // a pata na tampa
  c.drawImage(desfocada, -60, -80, W + 120, H + 160);
  const bate = faixa(t, FECHA - 0.16, FECHA), dep = t - FECHA, ang = 1.92 - 0.24 * suave(faixa(t, 3.95, 4.15)) - (1.68) * bate * bate;
  camera(c, mix(1.75, 1.85, faixa(t, C3, C4)), 850, 540, dep > 0 ? 46 * Math.max(0, 1 - dep / 0.32) : 0, t, () => {
    mesaBaixa(c);
    copo(c, 1200, 660 - (dep > 0 ? 22 * Math.max(0, sen(dep * 16)) * Math.max(0, 1 - dep * 3) : 0), 0, 0.72, 0.86);
    if (dep > 0 && dep < 0.4) estouro(c, 920, 640, 260 * sai(faixa(dep, 0, 0.14)), 15, '#ffe27a', Math.floor(t * 12));
    notebook(c, 800, 660, Math.max(0, ang));
    const px = 806 + 200 * cos(Math.max(0, ang)) - 4, py = 640 - 205 * sen(Math.max(0, ang)) - 18, chega = suave(faixa(t, C3 + 0.02, 3.95));
    const volta = suave(faixa(t, FECHA + 0.35, FECHA + 0.6)), alvo = [(mix(mix(640, px, chega), 700, volta) - 560) / 0.92, (mix(mix(600, py, chega), 610, volta) - 660) / 0.92];
    gato(c, 560, 660, 0.92, sentado(t, { pata: alvo, jp: [(alvo[0] + 40) / 2, Math.min(-120, alvo[1] * 0.6)] }), { olhar: [1.1, dep > 0 ? 0.7 : -0.1], palpebra: dep > 0.4 ? 0.95 : 0.35, boca: 'sorriso', bravo: 1 });
  });
  if (dep > 0) grito(c, 'パタンッ!', emPe ? 1000 : 1130, 210, emPe ? 140 : 170, 0.1, '#ff6a4d', passa(faixa(dep, 0, 0.14)));
  if (dep > 0 && dep < 0.06) { c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(0, 0, W, H); }
}
function corte4(c, t) {   // o copo: cutuca, cutuca, derruba
  const cai = faixa(t, TOMBA, TOMBA + 0.3), dep = t - TOMBA, toque = Math.max(0, sen(faixa(t, 5.3, 5.52) * pi)) + Math.max(0, sen(faixa(t, 5.6, 5.82) * pi)), empurra = suave(faixa(t, 5.95, TOMBA + 0.06));
  c.drawImage(desfocada, -160, -120, W + 320, H + 240);
  camera(c, 1.7, 1000, 520, dep > 0.2 ? 30 * Math.max(0, 1 - (dep - 0.2) / 0.3) : 0, t, () => {
    mesaBaixa(c);
    const dx = 10 * Math.min(1, toque) + (t > 5.45 ? 10 : 0) + (t > 5.75 ? 12 : 0), cx = 1110 + dx;
    const px = mix(mix(cx - 74, cx - 48, Math.min(1, toque)), cx - 6, empurra) + 0, py = 560;
    const ang = 0.1 * toque + 1.57 * cai * cai;
    if (dep > 0.12) {   // a água
      const j = dep - 0.12, l = sai(lim(j / 0.5));
      caminho(c, [[cx + 60, 652], [cx + 150 * l, 652 - 150 * sen(lim(j / 0.7) * pi), cx + 60 + 330 * l, 640 + 8 * l], [cx + 70 + 350 * l, 668, cx + 40 + 260 * l, 668], [cx - 30 - 60 * l, 672, cx - 20 - 90 * l, 660]], true); pinta(c, '#7cc8f5', 6);
      caminho(c, [[cx + 60, 654], [cx + 200 * l, 650, cx + 40 + 280 * l, 656]]); pinta(c, null, 8, '#e4f7ff');
      for (let i = 0; i < 26; i++) { const vx = 90 + 560 * acaso(i), vy = 300 + 620 * acaso(i + 40), x = cx + 50 + vx * j, y = 620 - vy * j + 1500 * j * j, r = 6 + 15 * acaso(i + 80); if (y < 700) { elipse(c, x, y, r * 0.8, r, 0); pinta(c, i % 4 ? '#8fd4f8' : '#e4f7ff', 4); } }
    }
    copo(c, cx, 660, ang, 0.72 * (1 - 0.9 * faixa(dep, 0.1, 0.5)), 0.95);
    const s = sentado(t, { cab: [70, -218], pata: [(px - 850) / 0.92, (py - 660) / 0.92], jp: [130, -150] });
    // Encara a câmera enquanto empurra: a cara de quem sabe o que está fazendo.
    const encara = suave(faixa(t, 5.84, 5.92));
    gato(c, 850, 660, 0.92, s, { olhar: [mix(1.2, 0, encara), mix(0.4, 0, encara)], palpebra: dep > 0.3 ? 0 : 0.34, pupila: dep > 0.3 ? 19 : 12, boca: dep > 0.3 ? 'aberta' : 'neutra', suor: dep > 0.35, orelha: dep > 0.3 ? 0.5 : 0, bravo: dep > 0.3 ? 0 : 0.8 });
  });
  for (const [a, b, x] of [[5.38, 5.58, 1160], [5.68, 5.9, 1240]]) if (t > a && t < b) grito(c, 'ツン', x, 250, 110, -0.1, '#fff', passa(faixa(t, a, a + 0.1)));
  if (dep > 0.14) grito(c, 'バシャーッ!', emPe ? 980 : 1130, 170, emPe ? 125 : 160, -0.08, '#58b9f2', passa(faixa(dep, 0.14, 0.3)));
}
function corte5(c, t) {   // fugindo pelo cenário
  const l = t - C5, anda = l * 1500, g = c.createLinearGradient(0, 0, 0, 640);
  g.addColorStop(0, '#4b3f86'); g.addColorStop(0.55, '#e07f86'); g.addColorStop(1, '#ffd79a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.drawImage(paisagem, 0, 0, W, 634, -l * 70, -30, W + 180, 680);
  const roda = (vel, passo, fn) => { const d = anda * vel; for (let i = Math.floor(d / passo) - 1; i * passo - d < W + 500; i++) fn(i * passo - d, i); };
  c.fillStyle = '#6a7f4e'; c.fillRect(0, 610, W, 60);
  roda(0.35, 560, (x, i) => (i % 2 ? pagode(c, x + 200, 640, 0.75) : cerejeira(c, x + 240, 650, 0.8)));
  c.fillStyle = '#d9c39b'; c.fillRect(0, 660, W, 260); c.fillStyle = '#c2a87c'; c.fillRect(0, 660, W, 16);
  roda(1, 190, (x, i) => { caminho(c, [[x, 700 + 60 * acaso(i)], [x + 120, 700 + 60 * acaso(i)]]); pinta(c, null, 8, '#b89a6b'); });
  roda(0.8, 760, (x, i) => torii(c, x + 420, 690, 1.25));
  roda(0.8, 760, (x, i) => {   // lanternas penduradas entre um portal e outro
    caminho(c, [[x + 560, 280], [x + 800, 360, x + 1040, 280]]); pinta(c, null, 5);
    for (const [a, b] of [[640, 322], [800, 344], [960, 322]]) { elipse(c, x + a, b + 34, 30, 36); pinta(c, '#ff6a4d', 6); caminho(c, [[x + a - 26, b + 24], [x + a + 26, b + 24]]); pinta(c, null, 4); caminho(c, [[x + a - 27, b + 42], [x + a + 27, b + 42]]); pinta(c, null, 4); }
  });
  const x = l < 1.05 ? mix(-260, 820, passa(faixa(l, 0, 0.42))) : mix(820, 2200, Math.pow(faixa(l, 1.05, 1.4), 2)), f = l * 21, y = 830 - 46 * Math.max(0, sen(f * 1 + 0.6));
  c.globalAlpha = 0.28; elipse(c, x, 838, 230, 20); c.fillStyle = '#2b1712'; c.fill(); c.globalAlpha = 1;
  for (let i = 0; i < 9; i++) { const v = (l * 3.2 + i / 9) % 1, r = 16 + 46 * v; c.globalAlpha = 1 - v; elipse(c, x - 230 - v * 420, 822 - v * 60 * acaso(i), r, r * 0.8); pinta(c, '#fff3df', 5); c.globalAlpha = 1; }
  gato(c, x, y, 1.15, galope(f), { olhar: [1, 0], boca: 'aberta', palpebra: 0, orelha: 0.75, suor: true });
  const q = Math.floor(t * 16);   // linhas de velocidade
  for (let i = 0; i < 34; i++) { const yy = acaso(i + q * 3) * H, xx = acaso(i * 7 + q) * W, ll = 260 + 700 * acaso(i + q); if (Math.abs(yy - 700) < 170 && i % 3) continue; c.fillStyle = i % 4 ? 'rgba(255,255,255,.6)' : 'rgba(43,23,18,.3)'; c.fillRect(xx - ll / 2, yy, ll, 2 + 5 * acaso(i)); }
  for (let i = 0; i < 6; i++) { const a = faixa(l, 0.12 + i * 0.12, 0.22 + i * 0.12); if (a > 0) grito(c, 'ダ', x - 330 - i * 118, 560 - (i % 2) * 70 - i * 10, 128 - i * 7, -0.14, '#ffd35c', passa(a) * (1 - 0.5 * faixa(l, 1.1, 1.4))); }
  petalas(c, t, 34, 1300, 5);
}
function corte6(c, t) {   // o título
  const l = t - C6;
  c.fillStyle = '#f8eeda'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 240; i++) { c.globalAlpha = 0.1 + 0.12 * acaso(i); caminho(c, [[acaso(i) * W, acaso(i + 300) * H], [acaso(i) * W + 60 * (acaso(i + 9) - 0.5), acaso(i + 300) * H + 40 * (acaso(i + 5) - 0.5)]]); pinta(c, null, 1.6, i % 2 ? '#a88452' : '#fff'); } c.globalAlpha = 1;
  // ondas do rodapé (seigaiha)
  for (let j = 0; j < 3; j++) for (let i = -1; i < 14; i++) { const x = i * 130 + (j % 2) * 65, y = 862 + j * 42 + 90 * (1 - sai(faixa(l, 0.05, 0.5))); for (const [r, cor] of [[76, '#27497a'], [60, '#f8eeda'], [46, '#27497a'], [31, '#f8eeda'], [17, '#27497a']]) { c.beginPath(); c.arc(x, y, r, 0, pi * 2); c.fillStyle = cor; c.fill(); } }
  const s = passa(faixa(l, 0, 0.32));   // o sol, com a borda do pincel
  c.save(); c.translate(800, 322); c.scale(s * 0.9, s * 0.9); c.beginPath();
  for (let i = 0; i <= 90; i++) { const a = i / 90 * pi * 2, r = 292 + 7 * sen(a * 7) + 9 * acaso(i % 90); c[i ? 'lineTo' : 'moveTo'](cos(a) * r, sen(a) * r); }
  c.fillStyle = '#d3301f'; c.fill();
  c.globalAlpha = 0.16; for (let i = 0; i < 26; i++) { const y = -270 + i * 21, w = Math.sqrt(Math.max(0, 285 * 285 - y * y)); c.fillStyle = i % 2 ? '#fff' : '#7a0f0a'; c.fillRect(-w + 40 * acaso(i), y, (2 * w - 60) * (0.4 + 0.6 * acaso(i + 3)), 3 + 4 * acaso(i)); } c.globalAlpha = 1; c.restore();
  petalas(c, t, 30, 120, 20);
  const pincel = (txt, x, y, tam, cor, a, b, vert) => {   // aparece como quem pinta: revelado de um lado ao outro
    const k = suave(faixa(l, a, b)); if (k <= 0) return;
    c.save(); c.font = /[a-z]/.test(txt) ? `900 ${tam}px Nunito,system-ui,"Segoe UI",sans-serif` : `400 ${tam}px "Yuji Boku","Yu Mincho","Hiragino Mincho ProN",serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const w = vert ? tam * 1.4 : c.measureText(txt).width + tam, h = vert ? tam * txt.length * 1.05 + tam : tam * 1.8;
    c.beginPath(); if (vert) c.rect(x - w / 2, y - tam, w, h * k); else c.rect(x - w / 2, y - h / 2, w * k, h); c.clip();
    c.fillStyle = cor; c.lineJoin = 'round';
    if (vert) [...txt].forEach((ch, i) => { c.lineWidth = tam * 0.035; c.strokeStyle = cor; c.strokeText(ch, x, y + i * tam * 1.05); c.fillText(ch, x, y + i * tam * 1.05); }); else { if (cor === '#fff6e4') { c.lineWidth = tam * 0.05; c.strokeStyle = '#8d160d'; c.strokeText(txt, x, y); } c.fillText(txt, x, y); }
    c.restore();
  };
  pincel('日本', 800, 330, 280, '#fff6e4', 0.22, 0.75);
  pincel('ようこそ', 400, 170, 100, '#2b1712', 0.55, 1.0, true);
  pincel('Bem-vindo ao Japão', 800, 690, 94, '#2b1712', 0.7, 1.35);
  const q = faixa(l, 1.35, 1.5);   // carimbo da pata
  if (q > 0) { c.save(); c.translate(1196, 510); c.rotate(-0.12); const e = mix(2.2, 1, sai(q)); c.scale(e, e); c.globalAlpha = q; c.beginPath(); c.roundRect(-58, -58, 116, 116, 14); c.fillStyle = '#c62a1c'; c.fill(); c.fillStyle = '#f8eeda'; elipse(c, 0, 18, 26, 21); c.fill(); for (const [a, b] of [[-34, -8], [-13, -30], [13, -30], [34, -8]]) { elipse(c, a, b, 10, 13); c.fill(); } c.restore(); }
  const u = passa(faixa(l, 0.95, 1.25));   // e o Jorge espiando
  if (l > 0.95) cara(c, emPe ? 1240 : 1450, (emPe ? 1010 : 985) - 150 * u, emPe ? 0.75 : 1.2, { olhar: [-0.9, -0.5], boca: 'sorriso', gira: -0.12, palpebra: l > 1.62 && l < 1.74 ? 1 : 0 });
}

export let emPe = false;   // tela em pé: a cena vira uma faixa de cinema
export let vista = W;      // quanto da largura da cena cabe na tela
// Um roteiro: { duracao, titulo (segundo em que entra o letreiro final), cortes: [[até, desenha(c, t)], …], preparar(),
//   musica(banda), aria, entrar: [palavra grande, texto do botão, idioma], letras: [[família do Google Fonts, texto], …] se usar outra além da Nunito }
export function desenhar(cv, t, r = JAPAO) {
  if (r.preparar) r.preparar();
  const c = cv.getContext('2d'), w = cv.width, h = cv.height;
  emPe = w / h < 1.3;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = '#120b0a'; c.fillRect(0, 0, w, h);
  // Deitada, cobre a tela; em pé, vira uma faixa de cinema com o centro da cena.
  const e = emPe ? Math.min(w / 1180, h / H) : Math.max(w / W, h / H);
  vista = Math.min(W, w / e);
  c.translate(w / 2, h / 2); c.scale(e, e); c.translate(-W / 2, -H / 2);
  c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip();
  (r.cortes.find(([ate]) => t < ate) || r.cortes[r.cortes.length - 1])[1](c, t);
  for (const [k] of r.cortes) { const d = t - k; if (d >= 0 && d < 0.09) { c.fillStyle = `rgba(255,255,255,${0.8 * (1 - d / 0.09)})`; c.fillRect(0, 0, W, H); } }
  if (t < 0.25) { c.fillStyle = `rgba(18,11,10,${1 - t / 0.25})`; c.fillRect(0, 0, W, H); }
  c.restore();
}

// ───────── Música ─────────
// Cada roteiro compõe a sua com estes instrumentos. de: começa a partir deste segundo da cena.
function tocar(r, ctx, destino, t0, de = 0) {
  t0 -= de;
  const sr = ctx.sampleRate, hz = m => 440 * Math.pow(2, (m - 69) / 12), cordas = {};
  const mestre = ctx.createGain(); mestre.gain.value = 0.62;
  const teto = ctx.createDynamicsCompressor(); teto.threshold.value = -9; teto.ratio.value = 12; teto.attack.value = 0.002; teto.release.value = 0.12;
  mestre.connect(teto).connect(destino);
  // Sala: um eco curto dá profundidade ao koto e à flauta.
  const eco = ctx.createConvolver(), n = Math.round(sr * 1.8), ir = ctx.createBuffer(2, n, sr);
  for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2) * 0.5; }
  eco.buffer = ir; const gEco = ctx.createGain(); gEco.gain.value = 0.32; eco.connect(gEco).connect(mestre);
  const ruido = ctx.createBuffer(1, sr, sr), dr = ruido.getChannelData(0); for (let i = 0; i < sr; i++) dr[i] = Math.random() * 2 - 1;
  // Koto: corda dedilhada (Karplus-Strong)
  function koto(t, m, v = 0.5) {
    if (t < de) return;
    if (!cordas[m]) {
      const N = Math.round(sr / hz(m)), len = Math.round(sr * 1.7), b = ctx.createBuffer(1, len, sr), d = b.getChannelData(0);
      let ant = 0; for (let i = 0; i < N; i++) { const x = Math.random() * 2 - 1; ant = ant * 0.35 + x * 0.65; d[i] = ant; }
      for (let i = N; i < len; i++) d[i] = 0.9965 * (0.62 * d[i - N] + 0.38 * d[i - N + (i > N ? -1 : 0)]);
      for (let i = 0; i < 1200; i++) d[len - 1 - i] *= i / 1200;
      cordas[m] = b;
    }
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = cordas[m]; g.gain.value = v;
    s.playbackRate.value = hz(m) * (Math.round(sr / hz(m)) + 0.38) / sr;   // afina: a corda tem um número inteiro de amostras
    s.connect(g); g.connect(mestre); g.connect(eco); s.start(t0 + t);
  }
  // Shakuhachi: sopro com ar e a nota que escorrega até o lugar
  function flauta(t, m, dur, v = 0.2, escorrega = -1) {
    if (t < de) return;
    const f = hz(m), o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), vib = ctx.createOscillator(), gv = ctx.createGain(), a = t0 + t;
    o.type = 'sine'; o2.type = 'triangle';
    for (const [x, k] of [[o, 1], [o2, 2]]) { x.frequency.setValueAtTime(f * k * Math.pow(2, escorrega / 12), a); x.frequency.exponentialRampToValueAtTime(f * k, a + 0.14); }
    vib.frequency.value = 5.2; gv.gain.setValueAtTime(0, a); gv.gain.linearRampToValueAtTime(f * 0.013, a + dur * 0.8); vib.connect(gv); gv.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, a); g.gain.linearRampToValueAtTime(v, a + 0.09); g.gain.setValueAtTime(v, a + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0005, a + dur);
    const g2 = ctx.createGain(); g2.gain.value = 0.14; o.connect(g); o2.connect(g2).connect(g);
    const s = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), gs = ctx.createGain(); s.buffer = ruido; s.loop = true; bp.type = 'bandpass'; bp.frequency.value = f * 2.1; bp.Q.value = 1.6; gs.gain.value = 0.2;
    s.connect(bp).connect(gs).connect(g); g.connect(mestre); g.connect(eco);
    for (const x of [o, o2, vib, s]) { x.start(a); x.stop(a + dur + 0.05); }
  }
  function taiko(t, v = 0.8, f = 78) {
    if (t < de) return;
    const o = ctx.createOscillator(), g = ctx.createGain(), a = t0 + t; o.frequency.setValueAtTime(f * 2.1, a); o.frequency.exponentialRampToValueAtTime(f, a + 0.07);
    g.gain.setValueAtTime(v, a); g.gain.exponentialRampToValueAtTime(0.0006, a + 0.55); o.connect(g); g.connect(mestre); g.connect(eco); o.start(a); o.stop(a + 0.6);
    sopro(t, 0.05, v * 0.35, 'lowpass', 900);
  }
  function sopro(t, dur, v, tipo, f, ate) {
    if (t < de) return;
    const s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain(), a = t0 + t; s.buffer = ruido; q.type = tipo; q.frequency.setValueAtTime(f, a); if (ate) q.frequency.exponentialRampToValueAtTime(ate, a + dur);
    g.gain.setValueAtTime(v, a); g.gain.exponentialRampToValueAtTime(0.0006, a + dur); s.connect(q).connect(g); g.connect(mestre); g.connect(eco); s.start(a, Math.random() * 0.3, dur + 0.05);
  }
  function sino(t, f, v, dur = 1.1) { if (t < de) return; for (const [k, w] of [[1, 1], [2.76, 0.5], [5.4, 0.25]]) { const o = ctx.createOscillator(), g = ctx.createGain(), a = t0 + t; o.frequency.value = f * k; g.gain.setValueAtTime(v * w, a); g.gain.exponentialRampToValueAtTime(0.0004, a + dur / k); o.connect(g); g.connect(mestre); g.connect(eco); o.start(a); o.stop(a + dur); } }
  const madeira = (t, v = 0.3) => { sopro(t, 0.05, v, 'bandpass', 1500); sino(t, 1050, v * 0.25, 0.09); };

  // Violão: a mesma corda, com menos brilho e mais curta. acorde(t, notas, v, sobe): a mão que varre as cordas.
  const violao = (t, m, v = 0.4) => koto(t, m, v);
  const acorde = (t, notas, v = 0.3, passo = 0.012) => notas.forEach((m, i) => koto(t + i * passo, m, v));
  // Trompete: serra filtrada que abre no ataque, com um vibrato no fim da nota.
  function trompete(t, m, dur, v = 0.14) {
    if (t < de) return;
    const f = hz(m), a = t0 + t, g = ctx.createGain(), q = ctx.createBiquadFilter(), vib = ctx.createOscillator(), gv = ctx.createGain();
    q.type = 'lowpass'; q.Q.value = 1.2; q.frequency.setValueAtTime(f * 1.5, a); q.frequency.linearRampToValueAtTime(f * 5.5, a + 0.05); q.frequency.linearRampToValueAtTime(f * 3.2, a + dur);
    vib.frequency.value = 5.8; gv.gain.setValueAtTime(0, a); gv.gain.setValueAtTime(0, a + dur * 0.35); gv.gain.linearRampToValueAtTime(f * 0.011, a + dur * 0.8); vib.connect(gv);
    g.gain.setValueAtTime(0.0001, a); g.gain.linearRampToValueAtTime(v, a + 0.025); g.gain.linearRampToValueAtTime(v * 0.72, a + Math.min(0.12, dur * 0.5)); g.gain.setValueAtTime(v * 0.72, a + dur * 0.75); g.gain.exponentialRampToValueAtTime(0.0005, a + dur);
    for (const [k, w] of [[1, 1], [1.004, 0.6]]) { const o = ctx.createOscillator(), w1 = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = f * k; gv.connect(o.frequency); w1.gain.value = w; o.connect(w1).connect(q); o.start(a); o.stop(a + dur + 0.05); }
    q.connect(g); g.connect(mestre); g.connect(eco); vib.start(a); vib.stop(a + dur + 0.05);
  }
  // Fole (bandoneón): duas palhetas um pouquinho desafinadas, com o ar entrando devagar ou de golpe.
  function fole(t, m, dur, v = 0.1, golpe = false) {
    if (t < de) return;
    const f = hz(m), a = t0 + t, g = ctx.createGain(), q = ctx.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = Math.min(5200, f * 7); q.Q.value = 0.7;
    g.gain.setValueAtTime(0.0001, a); g.gain.linearRampToValueAtTime(v, a + (golpe ? 0.012 : 0.07)); g.gain.linearRampToValueAtTime(v * (golpe ? 0.4 : 0.9), a + dur * 0.8); g.gain.exponentialRampToValueAtTime(0.0005, a + dur);
    for (const [tipo, k, w] of [['sawtooth', 1.003, 0.55], ['square', 0.997, 0.4], ['square', 2.004, 0.16]]) { const o = ctx.createOscillator(), w1 = ctx.createGain(); o.type = tipo; o.frequency.value = f * k; w1.gain.value = w; o.connect(w1).connect(q); o.start(a); o.stop(a + dur + 0.04); }
    q.connect(g); g.connect(mestre); g.connect(eco);
  }
  // Marimba: senoide curta com o quarto harmônico no toque da baqueta.
  function marimba(t, m, v = 0.3, dur = 0.5) {
    if (t < de) return;
    const f = hz(m), a = t0 + t;
    for (const [k, w, d] of [[1, 1, dur], [3.93, 0.28, dur * 0.3], [9.2, 0.08, 0.05]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f * k; g.gain.setValueAtTime(0.0001, a); g.gain.linearRampToValueAtTime(v * w, a + 0.004); g.gain.exponentialRampToValueAtTime(0.0004, a + d); o.connect(g); g.connect(mestre); g.connect(eco); o.start(a); o.stop(a + d + 0.02); }
  }
  // Véu: acorde longo e macio, de fundo.
  function veu(t, notas, dur, v = 0.05) {
    if (t < de) return;
    const a = t0 + t, g = ctx.createGain(), q = ctx.createBiquadFilter(); q.type = 'lowpass'; q.frequency.setValueAtTime(500, a); q.frequency.linearRampToValueAtTime(1700, a + dur * 0.5); q.frequency.linearRampToValueAtTime(500, a + dur);
    g.gain.setValueAtTime(0.0001, a); g.gain.linearRampToValueAtTime(v, a + Math.min(0.5, dur * 0.3)); g.gain.setValueAtTime(v, a + dur * 0.65); g.gain.linearRampToValueAtTime(0.0001, a + dur);
    for (const m of notas) for (const k of [0.997, 1.003]) { const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = hz(m) * k; o.connect(q); o.start(a); o.stop(a + dur + 0.03); }
    q.connect(g); g.connect(mestre); g.connect(eco);
  }
  // Tom que escorrega: bolha (sobe), mola, uivo, tombo.
  function escorrega(t, f1, f2, dur, v = 0.16, tipo = 'sine') {
    if (t < de) return;
    const o = ctx.createOscillator(), g = ctx.createGain(), a = t0 + t; o.type = tipo; o.frequency.setValueAtTime(f1, a); o.frequency.exponentialRampToValueAtTime(f2, a + dur);
    g.gain.setValueAtTime(0.0001, a); g.gain.linearRampToValueAtTime(v, a + 0.012); g.gain.exponentialRampToValueAtTime(0.0005, a + dur); o.connect(g); g.connect(mestre); g.connect(eco); o.start(a); o.stop(a + dur + 0.03);
  }
  const bolha = (t, v = 0.12, f = 420) => escorrega(t, f, f * 2.6, 0.09, v);
  const chocalho = (t, v = 0.12) => sopro(t, 0.055, v, 'highpass', 5200);

  r.musica({ koto, violao, acorde, flauta, taiko, sopro, sino, madeira, trompete, fole, marimba, veu, escorrega, bolha, chocalho });
  const fim = r.duracao;
  mestre.gain.setValueAtTime(0.62, t0 + fim - 0.4); mestre.gain.linearRampToValueAtTime(0.0001, t0 + fim + 0.5);
  return () => { const a = ctx.currentTime; mestre.gain.cancelScheduledValues(a); mestre.gain.setValueAtTime(mestre.gain.value, a); mestre.gain.linearRampToValueAtTime(0, a + 0.2); setTimeout(() => teto.disconnect(), 400); };
}
// Japão: escala in-sen/hirajoshi em Ré, composta para os cortes da cena: mistério, a batida da tampa, o copo,
// a corrida com o taikô e a frase final do título.
function musicaJapao({ koto, flauta, taiko, sopro, sino, madeira }) {
  // Ré menor japonês: Ré Mi♭ Sol Lá Si♭
  [[0.05, 62], [0.05, 50], [0.3, 69], [0.55, 70], [0.8, 74], [0.92, 75], [1.04, 79], [1.16, 81]].forEach(([t, m]) => koto(t, m, 0.5));   // sobe junto com o pulo
  taiko(POUSO, 0.9); koto(POUSO, 50, 0.6); koto(POUSO + 0.02, 57, 0.5);
  flauta(1.5, 81, 0.95, 0.17, -2);
  koto(1.75, 70, 0.35); koto(2.02, 69, 0.35);
  taiko(C2, 0.55, 62); koto(C2, 63, 0.45); koto(C2 + 0.28, 62, 0.45); madeira(C2 + 0.56); madeira(C2 + 0.7, 0.36); sino(C2 + 0.8, 1864, 0.13, 1.3); koto(C2 + 0.8, 87, 0.35); koto(C2 + 0.88, 86, 0.3);
  [3.72, 3.92, 4.08, 4.18, 4.26].forEach((t, i) => taiko(t, 0.28 + i * 0.07, 92));   // o rufo antes da tampa
  taiko(FECHA, 1, 60); madeira(FECHA, 0.75); sopro(FECHA, 0.18, 0.5, 'lowpass', 2600, 300);
  koto(4.72, 74, 0.4); koto(4.86, 75, 0.4); koto(5.0, 74, 0.4);
  madeira(5.38, 0.4); koto(5.4, 81, 0.32); madeira(5.68, 0.45); koto(5.7, 82, 0.32); flauta(5.9, 75, 0.35, 0.13, 1);
  sopro(TOMBA + 0.12, 0.75, 0.6, 'bandpass', 3800, 700); sino(TOMBA + 0.2, 2350, 0.1, 0.6); taiko(TOMBA + 0.22, 0.8);
  [86, 82, 81, 79, 75, 74, 70, 69].forEach((m, i) => koto(TOMBA + 0.16 + i * 0.055, m, 0.38));   // cascata do copo
  // A corrida: koto em semicolcheias e taikô galopando
  const P = 0.0875, corrida = [62, 69, 74, 69, 75, 74, 69, 67, 62, 69, 75, 79, 81, 79, 75, 74];
  corrida.forEach((m, i) => { koto(C5 + i * P, m, i % 4 ? 0.36 : 0.52); if (i % 4 === 0) taiko(C5 + i * P, 0.75); if (i % 4 === 3 || i % 4 === 2) taiko(C5 + i * P, 0.32, 104); if (i % 2) sopro(C5 + i * P, 0.03, 0.12, 'highpass', 6000); });
  flauta(C5 + 0.02, 81, 0.62, 0.15); flauta(C5 + 0.7, 82, 0.32, 0.15); flauta(C5 + 1.04, 86, 0.36, 0.16);
  // O título
  taiko(C6, 1, 55); sopro(C6, 1.6, 0.16, 'highpass', 4200); sino(C6, 233, 0.22, 2); [50, 57, 62, 69, 74].forEach((m, i) => koto(C6 + i * 0.03, m, 0.5));
  flauta(C6 + 0.22, 74, 0.42, 0.19); flauta(C6 + 0.64, 75, 0.22, 0.17, 0); flauta(C6 + 0.86, 74, 0.2, 0.17, 0); flauta(C6 + 1.06, 69, 1.0, 0.2, 1);
  [[0.7, 67], [0.85, 70], [1.0, 74], [1.35, 81], [1.48, 86]].forEach(([t, m]) => koto(C6 + t, m, 0.4));
  taiko(C6 + 1.42, 0.7, 70); madeira(C6 + 1.42, 0.5); koto(C6 + 1.75, 62, 0.4); koto(C6 + 1.78, 50, 0.45);
}
export const JAPAO = {
  duracao: DURACAO, titulo: C6, preparar, musica: musicaJapao,
  cortes: [[C2, corte1], [C3, corte2], [C4, corte3], [C5, corte4], [C6, corte5], [DURACAO, corte6]],
  aria: 'Abertura do Japão: o gato Jorge sobe na mesa, fecha o notebook, derruba o copo e sai correndo. Bem-vindo ao Japão.',
  entrar: ['日本', 'Entrar no Japão', 'ja'],
  letras: [['Yuji Boku', '日本ようこそ'], ['Reggae One', 'トンッニヤリパタバシャーツダ!']]
};
export { tocar as tocarMusica };
// As ferramentas para as aberturas dos outros cenários.
export { pi, sen, cos, lim, mix, faixa, suave, sai, passa, acaso, caminho, pinta, tubo, elipse, cara, gato, perna, sentado, galope, estouro, raios, camera };

// ───────── A tela ─────────

const CSS = `
#abertura{position:fixed;inset:0;z-index:200;background:#120b0a;opacity:1;transition:opacity .55s ease}
#abertura.sai{opacity:0;pointer-events:none}
#abertura canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#abertura button{position:absolute;border:0;cursor:pointer;font:900 15px Nunito,system-ui,sans-serif}
#abertura .pular{right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));padding:9px 16px;border-radius:9px;background:rgba(18,11,10,.62);color:#fff6e4}
#abertura .pular:hover{background:rgba(18,11,10,.85)}
#abertura .comecar{inset:0;margin:auto;width:min(330px,84vw);height:190px;border-radius:14px;background:#f8eeda;color:#2b1712;font-size:17px;box-shadow:0 5px 0 #b98f5c,0 18px 40px rgba(0,0,0,.5)}
#abertura .comecar b{display:block;margin-bottom:8px;font:400 62px "Yuji Boku","Yu Mincho",serif;color:#c62a1c}
#abertura .comecar b:not([lang=ja]){font:900 44px Nunito,system-ui,sans-serif;margin-bottom:10px}
#abertura button:focus-visible{outline:3px solid #ffd35c;outline-offset:3px}`;
let aberta = false;

// pegarCtx(): AudioContext da página (ou null). som: tocar a música? aoFim(): chamado uma vez, quando a cena termina ou é pulada.
export async function abrirAbertura(r, { pegarCtx, som = true, aoFim }) {
  if (aberta) return;
  aberta = true;
  if (!document.getElementById('abertura-css')) {
    const st = document.head.appendChild(document.createElement('style')); st.id = 'abertura-css'; st.textContent = CSS;
  }
  // Letras que só esta cena usa (as outras cenas escrevem com a Nunito, que a página já tem).
  for (const [f, txt] of r.letras || []) {
    const id = 'letra-' + f.replace(' ', '-');
    if (document.getElementById(id)) continue;
    const l = document.head.appendChild(document.createElement('link')); l.id = id; l.rel = 'stylesheet';
    l.href = `https://fonts.googleapis.com/css2?family=${f.replace(' ', '+')}&text=${encodeURIComponent(txt)}&display=block`;
  }
  // Quem pede menos movimento no sistema vê só o título, sem correria nem clarões.
  const calma = matchMedia('(prefers-reduced-motion:reduce)').matches ? r.titulo : 0;
  const foco = document.activeElement, atras = [...document.body.children].filter(e => !e.inert), tela = document.createElement('div'), cv = document.createElement('canvas'), pular = document.createElement('button');
  tela.id = 'abertura'; tela.setAttribute('role', 'dialog'); tela.setAttribute('aria-modal', 'true');
  tela.setAttribute('aria-label', r.aria);
  pular.className = 'pular'; pular.type = 'button'; pular.textContent = 'Pular';
  tela.append(cv, pular); document.body.appendChild(tela); for (const e of atras) e.inert = true;
  pular.focus({ preventScroll: true });
  let parar = null, raf = 0, vigia = 0, acabou = false, inicio = 0;
  const medir = () => { const k = Math.min(devicePixelRatio || 1, 2, 1920 / innerWidth); cv.width = Math.round(innerWidth * k); cv.height = Math.round(innerHeight * k); };
  const tecla = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fim(); } };
  function fim() {
    if (acabou) return;
    acabou = true;
    cancelAnimationFrame(raf); clearTimeout(vigia); removeEventListener('resize', medir); removeEventListener('keydown', tecla, true);
    if (parar) parar();
    for (const e of atras) e.inert = false;
    tela.classList.add('sai');
    setTimeout(() => { tela.remove(); aberta = false; const a = document.activeElement; if (foco && foco.focus && (!a || a === document.body)) foco.focus({ preventScroll: true }); }, 600);
    if (aoFim) aoFim();
  }
  pular.onclick = fim;
  addEventListener('resize', medir); addEventListener('keydown', tecla, true); medir();
  // As letras precisam estar prontas; sem rede, a cena segue com as do sistema.
  const letras = new Promise(r => setTimeout(r, 120)).then(() => Promise.all([document.fonts.load('900 40px Nunito', r.entrar[1]), ...(r.letras || []).map(([f, txt]) => document.fonts.load(`40px "${f}"`, txt))])).catch(() => {});
  await Promise.race([letras, new Promise(r => setTimeout(r, 1800))]);
  let ctx = pegarCtx();
  if (som && !(ctx && ctx.state === 'running') && !acabou) {
    // O navegador só libera som depois de um clique na página (quem recarrega já no cenário ainda não clicou).
    const b = document.createElement('button'); b.className = 'comecar'; b.type = 'button'; const palavra = document.createElement('b'); [palavra.textContent, , palavra.lang] = r.entrar; b.append(palavra, r.entrar[1]);
    tela.appendChild(b); b.focus({ preventScroll: true });
    await new Promise(r => { b.onclick = r; const v = setInterval(() => { if (acabou) { clearInterval(v); r(); } }, 200); });
    b.remove(); ctx = pegarCtx();
    if (ctx && ctx.state !== 'running') await Promise.race([ctx.resume().catch(() => {}), new Promise(r => setTimeout(r, 500))]);
  }
  if (acabou) return;
  if (som && ctx && ctx.state === 'running') { try { parar = tocar(r, ctx, ctx.destination, ctx.currentTime + 0.06, calma); } catch (e) { console.warn('abertura', e); } }
  inicio = performance.now() + 60;
  vigia = setTimeout(fim, (r.duracao - calma) * 1000 + 100);   // aba escondida não desenha: a cena acaba mesmo assim
  const quadro = () => { if (acabou) return; desenhar(cv, lim(calma + (performance.now() - inicio) / 1000, 0, r.duracao), r); raf = requestAnimationFrame(quadro); };
  quadro();
}
