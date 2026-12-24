// Abertura de Buenos Aires: noite na praça. O Jorge sobe na mesa do café, pega uma rosa, pisa no bandoneón, faz um gol
// com a bola que estava ali quieta e foge pelo Caminito com um alfajor na boca. Desenho e música feitos aqui.
import { emPe, suave, estouro, sentado } from '../abertura.js?v=75';
import { W, H, TRACO, pi, sen, cos, lim, mix, faixa, sai, passa, acaso, caminho, pinta, elipse, gato, camera, nova, desfocar, degrade, brado, letreiro, lado, estreita, espia, frase, carimbo, deFrente, fundoDePerto, brilho, subirNaMesa, roda, linhas, fuga, confete } from './cena.js?v=75';

const C2 = 2.3, C3 = 3.7, C4 = 5.1, C5 = 7.0, C6 = 8.5, FIM = 10.8;
const PULO = 0.75, POUSO = 1.3, PISA = 4.35, CHUTE = 6.05;
const CELESTE = '#74b8e8', OURO = '#f2c14a', CASAS = ['#e5533d', '#f6b92b', '#2f8fc4', '#3fae7a', '#e8708f', '#7d5bb8'];

// ───────── Coisas do café ─────────

function rosa(c, x, y, s, a = 0) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
  caminho(c, [[0, 0], [-60, 14, -128, 4]]); pinta(c, null, 15); pinta(c, null, 7, '#3f8a4a');
  for (const [px, r] of [[-58, 0.7], [-86, -0.7]]) { elipse(c, px, 8 + (r > 0 ? 14 : -10), 22, 9, r); pinta(c, '#4fa35a', 5); }
  for (let i = 0; i < 5; i++) { const b = i / 5 * pi * 2 + 0.3; elipse(c, 14 + cos(b) * 19, sen(b) * 19, 21, 18, b); pinta(c, i % 2 ? '#d8283c' : '#e8394c', 5); }
  elipse(c, 14, 0, 18, 17); pinta(c, '#c01e32', 5); caminho(c, [[6, 4], [8, -12, 20, -6], [28, 2, 16, 8]]); pinta(c, null, 4, '#ff8a94');
  c.restore();
}
function bandoneon(c, x, y, k, s = 1) {   // k: 1 aberto, 0 amassado. Em pé, com o fole na vertical
  c.save(); c.translate(x, y); c.scale(s, s);
  const alt = mix(34, 170, k), larg = 210, gordo = 1 + 0.12 * (1 - k), n = 7;
  for (let i = 0; i < n; i++) {   // as dobras do fole
    const y0 = -52 - alt * i / n, y1 = -52 - alt * (i + 1) / n, m = (y0 + y1) / 2, w = larg / 2 * gordo - 10;
    caminho(c, [[-w + 8, y0], [-w - 12, m], [-w + 8, y1], [w - 8, y1], [w + 12, m], [w - 8, y0]], true); pinta(c, i % 2 ? '#c8323c' : '#a8242f', 5);
    caminho(c, [[-w - 2, m], [w + 2, m]]); pinta(c, null, 4, OURO);
  }
  const caixa = (yy, h) => {
    caminho(c, [[-larg / 2, yy], [larg / 2, yy], [larg / 2, yy - h], [-larg / 2, yy - h]], true); pinta(c, '#3a2a30', 7);
    c.strokeStyle = OURO; c.lineWidth = 4; c.strokeRect(-larg / 2 + 12, yy - h + 11, larg - 24, h - 22);
    for (let i = 0; i < 6; i++) { elipse(c, -60 + i * 24, yy - h / 2, 7, 7); pinta(c, '#fff8e8', 3); }
  };
  caixa(0, 52); caixa(-52 - alt, 52);
  c.restore();
}
function mate(c, x, y) {
  caminho(c, [[x + 14, y - 92], [x + 50, y - 176]]); pinta(c, null, 17); pinta(c, null, 8, '#dfe3ea');
  caminho(c, [[x - 44, y - 88], [x - 66, y - 30, x - 26, y], [x + 26, y], [x + 66, y - 30, x + 44, y - 88]], true); pinta(c, '#9a5a32', 7);
  caminho(c, [[x - 46, y - 94], [x + 46, y - 94], [x + 44, y - 74], [x - 44, y - 74]], true); pinta(c, '#dfe3ea', 6);
  elipse(c, x, y - 94, 45, 10); pinta(c, '#6f9a4a', 6); caminho(c, [[x - 34, y - 56], [x - 40, y - 34, x - 26, y - 16]]); pinta(c, null, 8, '#c98a55');
}
export function alfajor(c, x, y, s, a = 0) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
  for (const [yy, h, cor, w] of [[34, 22, '#eec98a', 62], [14, 14, '#c9742e', 56], [0, 20, '#eec98a', 62], [-20, 14, '#c9742e', 56]]) { c.beginPath(); c.roundRect(-w, yy - h, w * 2, h, 8); pinta(c, cor, 6); }
  c.beginPath(); c.roundRect(-64, -62, 128, 30, 13); pinta(c, '#4a2a1a', 6); caminho(c, [[-44, -52], [0, -56, 30, -53]]); pinta(c, null, 6, '#8a5a40');
  c.restore();
}
function bola(c, x, y, r, a) {
  c.save(); c.translate(x, y); c.rotate(a); elipse(c, 0, 0, r, r); pinta(c, '#fff', 7); c.save(); elipse(c, 0, 0, r - 2, r - 2); c.clip();
  const pent = (px, py, q, b) => { c.beginPath(); for (let i = 0; i < 5; i++) c[i ? 'lineTo' : 'moveTo'](px + cos(b + i * pi * 0.4) * q, py + sen(b + i * pi * 0.4) * q); c.closePath(); c.fillStyle = '#2f3440'; c.fill(); };
  pent(0, 0, r * 0.36, -pi / 2);
  for (let i = 0; i < 5; i++) { const b = -pi / 2 + i * pi * 0.4; caminho(c, [[cos(b) * r * 0.36, sen(b) * r * 0.36], [cos(b) * r * 0.72, sen(b) * r * 0.72]]); pinta(c, null, r * 0.07, '#2f3440'); pent(cos(b) * r * 0.98, sen(b) * r * 0.98, r * 0.34, b + pi); }
  c.globalAlpha = 0.16; elipse(c, r * 0.2, r * 0.35, r, r * 0.8); c.fillStyle = '#24304a'; c.fill(); c.restore(); c.restore();
}
export function chapeu(c, x, y, s, a = 0) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
  caminho(c, [[-168, -4], [-110, -34, 0, -34], [110, -34, 168, 10], [120, 34, 20, 22], [-90, 20, -168, -4]], true); pinta(c, '#2c2f3a', 9);
  caminho(c, [[-92, -18], [-88, -90, -66, -116], [-30, -132, 0, -106], [34, -134, 70, -112], [88, -84, 94, -14], [0, 6, -92, -18]], true); pinta(c, '#363a48', 9);
  caminho(c, [[-92, -18], [-91, -48], [0, -26, 92, -46], [94, -14], [0, 6, -92, -18]], true); pinta(c, '#c8323c', 6);
  for (let i = 0; i < 5; i++) { const b = i / 5 * pi * 2; elipse(c, 62 + cos(b) * 12, -28 + sen(b) * 12, 13, 12); pinta(c, '#e8394c', 4); } elipse(c, 62, -28, 9, 9); c.fillStyle = '#a81c2e'; c.fill();
  c.restore();
}
function mesaCafe(c, y = 660) {
  c.fillStyle = '#3b4468'; c.fillRect(-100, y + 130, W + 200, 280);
  for (let j = 0; j < 3; j++) for (let i = -1; i < 12; i++) { const x = i * 160 + (j % 2) * 80, yy = y + 136 + j * 66; c.fillStyle = (i + j) % 2 ? '#5a6690' : '#4a5480'; c.fillRect(x, yy, 154, 60); c.fillStyle = 'rgba(255,214,140,.10)'; c.fillRect(x + 8, yy + 6, 138, 8); }
  for (const x of [470, 1130]) { caminho(c, [[x, y + 40], [x - 18, y + 130, x, y + 176]]); pinta(c, null, 34); pinta(c, null, 20, '#2f3a52'); caminho(c, [[x - 70, y + 196], [x, y + 150, x + 70, y + 196]]); pinta(c, null, 30); pinta(c, null, 16, '#2f3a52'); }
  // toalha xadrez branca e celeste
  const pano = () => caminho(c, [[190, y], [1410, y], [1424, y + 78], [1340, y + 98, 1260, y + 78], [1180, y + 100, 1100, y + 78], [1020, y + 100, 940, y + 78], [860, y + 100, 800, y + 78], [720, y + 100, 640, y + 78], [560, y + 100, 480, y + 78], [400, y + 100, 330, y + 78], [250, y + 98, 176, y + 78]], true);
  pano(); pinta(c, '#fffaf0', 0); c.save(); pano(); c.clip();
  c.fillStyle = 'rgba(80,160,220,.5)'; for (let i = 0; i < 32; i++) c.fillRect(170 + i * 80, y, 40, 110); for (let j = 0; j < 3; j++) c.fillRect(150, y + 8 + j * 50, 1300, 25);
  c.fillStyle = 'rgba(43,23,18,.14)'; c.fillRect(150, y + 58, 1300, 60); c.restore(); pano(); pinta(c, null, 8);
}

// ───────── Paisagem ─────────

function predio(c, x, y, w, h, cor, i) {
  c.fillStyle = cor; c.fillRect(x, y - h, w, h);
  c.fillStyle = 'rgba(255,255,255,.10)'; c.fillRect(x, y - h, w, 12);
  const n = Math.floor(w / 46), m = Math.floor((h - 40) / 62);
  for (let a = 0; a < n; a++) for (let b = 0; b < m; b++) { const luz = acaso(i * 31 + a * 7 + b * 3) > 0.42, px = x + (w - n * 46) / 2 + a * 46 + 11, py = y - h + 30 + b * 62; c.fillStyle = luz ? '#ffd98a' : '#2b3358'; c.beginPath(); c.roundRect(px, py, 24, 36, [10, 10, 0, 0]); c.fill(); if (b % 2) { c.fillStyle = '#1f2747'; c.fillRect(px - 5, py + 34, 34, 5); } }
}
function cupula(c, x, y, r, cor) {
  c.beginPath(); c.arc(x, y, r, pi, 0); c.fillStyle = cor; c.fill(); c.fillRect(x - r - 5, y - 2, r * 2 + 10, 10); c.fillRect(x - 5, y - r - 34, 10, 40); elipse(c, x, y - r - 38, 8, 8); c.fill();
}
function obelisco(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const g = c.createLinearGradient(0, 0, 0, -470); g.addColorStop(0, '#ffe9b8'); g.addColorStop(1, '#f4f0f8');
  caminho(c, [[-38, 0], [-27, -400], [0, -452], [27, -400], [38, 0]], true); pinta(c, g, 7);
  caminho(c, [[6, 0], [6, -440], [27, -400], [38, 0]], true); c.fillStyle = 'rgba(70,80,140,.28)'; c.fill(); caminho(c, [[-27, -400], [27, -400]]); pinta(c, null, 4);
  c.fillStyle = '#2f3440'; c.fillRect(-6, -384, 12, 16); caminho(c, [[-66, 0], [-58, -26], [58, -26], [66, 0]], true); pinta(c, '#e8dcc8', 6);
  c.restore();
}
export function farol(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const g = c.createRadialGradient(0, -372, 10, 0, -372, 190); g.addColorStop(0, 'rgba(255,220,130,.75)'); g.addColorStop(1, 'rgba(255,220,130,0)'); c.fillStyle = g; c.fillRect(-200, -570, 400, 400);
  caminho(c, [[0, 0], [0, -320]]); pinta(c, null, 26); pinta(c, null, 13, '#33506a');
  caminho(c, [[-34, 0], [-20, -44], [20, -44], [34, 0]], true); pinta(c, '#33506a', 6); caminho(c, [[-44, -298], [-20, -284, 0, -300], [20, -284, 44, -298]]); pinta(c, null, 8);
  caminho(c, [[-24, -330], [-38, -404], [38, -404], [24, -330]], true); pinta(c, '#ffe9a0', 6); caminho(c, [[-48, -404], [0, -450], [48, -404]], true); pinta(c, '#33506a', 6); elipse(c, 0, -456, 8, 9); pinta(c, OURO, 4);
  c.restore();
}
function jacaranda(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  caminho(c, [[-24, 0], [-10, -130, -56, -230], [6, -190, 40, -320], [54, -310], [42, -170, 24, -120], [18, -50, 32, 0]], true); pinta(c, '#4a3448', 6);
  const b = [[-120, -300, 86], [-30, -370, 104], [80, -390, 100], [160, -320, 88], [40, -300, 90], [-70, -240, 62], [130, -250, 60]];
  for (const [cor, d, k] of [['#6b4bb0', 12, 1.03], ['#9a72dc', 0, 1], ['#c6a6f4', -20, 0.7]]) { c.beginPath(); for (const [a, e, r] of b) { c.moveTo(a + r * k, e + d); c.arc(a, e + d, r * k, 0, pi * 2); } c.fillStyle = cor; c.fill(); }
  c.restore();
}
function luzinhas(c, x0, x1, y, b, t) {   // varal de lâmpadas
  caminho(c, [[x0, y], [(x0 + x1) / 2, y + b * 2, x1, y]]); pinta(c, null, 5, '#1a2140');
  const n = Math.round((x1 - x0) / 78);
  for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, x = mix(x0, x1, k), yy = y + b * 4 * k * (1 - k) + 14, v = 0.75 + 0.25 * sen(t * 4 + i * 2.1); c.globalAlpha = 0.28 * v; elipse(c, x, yy + 6, 34, 34); c.fillStyle = '#ffd97a'; c.fill(); c.globalAlpha = 1; elipse(c, x, yy + 6, 11, 14); pinta(c, ['#fff0b0', '#ffd35c', '#fff0b0', '#a9d8f8'][i % 4], 4); }
}
function petalasRoxas(c, t, n) {
  for (let i = 0; i < n; i++) { const v = 0.5 + acaso(i), x = ((acaso(i * 2) * 1900 - t * 90 * v) % 1900 + 1900) % 1900 - 150, y = (acaso(i * 3) * 1000 + t * 90 * v) % 1000 - 50, a = t * (1 + v) * 2 + i; c.save(); c.translate(x, y + sen(a) * 14); c.rotate(a); elipse(c, 0, 0, 12, 7 * (0.4 + 0.6 * Math.abs(cos(a)))); c.fillStyle = i % 3 ? '#b894f0' : '#d8c0ff'; c.fill(); c.restore(); }
}

// ───────── Os cortes ─────────

let paisagem = null, desfocada = null;
function preparar() {
  if (paisagem) return;
  paisagem = nova(W, H);
  const c = paisagem.getContext('2d');
  degrade(c, 0, 680, [[0, '#141b45'], [0.42, '#2f3f86'], [0.76, '#8a5f9c'], [1, '#f0a070']]);
  for (let i = 0; i < 90; i++) { elipse(c, acaso(i) * W, acaso(i + 200) * 380, 1.6 + 2 * acaso(i + 7), 1.6 + 2 * acaso(i + 7)); c.fillStyle = `rgba(255,248,220,${0.35 + 0.6 * acaso(i + 4)})`; c.fill(); }
  elipse(c, 1180, 210, 96, 96); c.fillStyle = '#fff4d0'; c.fill(); c.globalAlpha = 0.16; elipse(c, 1180, 210, 150, 150); c.fill(); c.globalAlpha = 1; for (const [a, b, r] of [[1150, 190, 20], [1210, 236, 15], [1204, 174, 10]]) { elipse(c, a, b, r, r); c.fillStyle = '#ecdcae'; c.fill(); }
  [[-10, 190, 330], [170, 150, 250], [312, 170, 380], [470, 130, 230], [900, 150, 260], [1036, 190, 350], [1214, 140, 240], [1342, 170, 390], [1500, 130, 270]].forEach(([x, w, h], i) => predio(c, x, 690, w, h, ['#46508e', '#5a4f8c', '#3d4680', '#6b5790'][i % 4], i));
  cupula(c, 397, 312, 52, '#4f8f94'); cupula(c, 1131, 340, 58, '#4f8f94'); cupula(c, 1427, 300, 50, '#b86a5a');
  obelisco(c, 760, 690, 1.08);
  c.fillStyle = '#39426e'; c.fillRect(0, 660, W, 300);
  farol(c, 250, 740, 1.02); jacaranda(c, 1470, 760, 1.12);
  desfocada = desfocar(paisagem);
}
function nota(c, x, y, s, a, cor, dupla) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
  const des = (g, k) => { c.lineWidth = g; c.strokeStyle = c.fillStyle = k; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(12, 0); c.lineTo(12, -58); if (dupla) { c.lineTo(56, -68); c.lineTo(56, -10); } else c.quadraticCurveTo(34, -46, 34, -26); c.stroke(); for (const [px, py] of dupla ? [[0, 0], [44, -10]] : [[0, 0]]) { elipse(c, px, py, 15, 11, -0.4); c.fill(); if (g > 12) c.stroke(); } };
  des(20, TRACO); des(8, cor); c.restore();
}
function corte1(c, t) {
  const k = suave(faixa(t, 0, C2)), queda = t > POUSO ? Math.max(0, 1 - (t - POUSO) / 0.28) : 0;
  c.drawImage(paisagem, -40 * k, -20 * k, W + 80 * k, H + 45 * k);
  luzinhas(c, -40, 760, 40, 46, t); luzinhas(c, 740, 1660, 40, 54, t); petalasRoxas(c, t, 18);
  camera(c, mix(0.96, 1.1, k), mix(800, 760, k), mix(450, 480, k), 16 * queda, t, () => {
    mesaCafe(c);
    c.save(); c.translate(0, queda * 7); bandoneon(c, 915, 660, 1, 0.92); mate(c, 1130, 660); bola(c, 1296, 606, 54, 0.3); c.restore();
    subirNaMesa(c, t, { pulo: PULO, pouso: POUSO }, a => gato(c, 540, 660, 0.92, sentado(t, { ey: 1 - 0.26 * a, ex: 1 + 0.16 * a }), { olhar: [suave(faixa(t, 1.65, 1.85)), 0.2], palpebra: t > 1.45 && t < 1.55 ? 1 : 0 }));
  });
  if (t < POUSO + 0.4 && t > POUSO) brado(c, 'TOC!', lado(330, 175), 420, 110, -0.08, '#ffd35c', passa(faixa(t, POUSO, POUSO + 0.16)));
}
function corte2(c, t) {   // de perto: uma rosa no canto da boca, e um plano
  const l = t - C2, mau = suave(faixa(l, 0.6, 0.8)), vem = sai(faixa(l, 0.18, 0.5));
  fundoDePerto(c, t, '#ffe6c8', mau > 0.5 ? '#b81f3a' : '#4f7fd0', mau > 0.5 ? 'rgba(60,8,30,.55)' : 'rgba(255,255,255,.5)');
  camera(c, mix(1, 1.13, sai(faixa(l, 0, 1.4))), 800, 450, 0, t, () => {
    deFrente(c, { olhar: [mix(0, 1.2, mau), mix(0.2, 0.3, mau)], palpebra: l > 0.5 && l < 0.6 ? 1 : 0.44 * mau, boca: mau > 0.5 ? 'sorriso' : 'neutra', pupila: mix(16, 8, mau), bravo: mau, gira: 0.05 * mau,
      sobre: k => { if (l > 0.18) rosa(k, mix(330, 74, vem), mix(-60, 66, vem), 0.62, mix(1.4, 0.1, vem)); } });
    brilho(c, 985, 390, 130 * sen(faixa(l, 0.86, 1.22) * pi), l * 1.2);
  });
  if (l > 0.84) brado(c, '¡CHE!', lado(300, 270), emPe ? 150 : 210, 170, -0.08, '#ffe27a', passa(faixa(l, 0.84, 1.0)));
}
function corte3(c, t) {   // a pata no bandoneón
  c.drawImage(desfocada, -60, -80, W + 120, H + 160);
  const dep = t - PISA, bate = Math.pow(faixa(t, PISA - 0.15, PISA), 2), abre = suave(faixa(dep, 0.42, 0.72)), k = lim(1 - 0.94 * bate + 0.8 * abre), S = 0.92;
  camera(c, mix(1.6, 1.7, faixa(t, C3, C4)), 850, 500, dep > 0 ? 46 * Math.max(0, 1 - dep / 0.32) : 0, t, () => {
    mesaCafe(c); mate(c, 1170, 660 - (dep > 0 ? 22 * Math.max(0, sen(dep * 16)) * Math.max(0, 1 - dep * 3) : 0));
    if (dep > 0 && dep < 0.4) estouro(c, 925, 570, 290 * sai(faixa(dep, 0, 0.14)), 15, '#ffe27a', Math.floor(t * 12));
    bandoneon(c, 925, 660, k, 1.02);
    if (dep > 0) for (let i = 0; i < 9; i++) { const v = dep - i * 0.035; if (v > 0) nota(c, 940 + (acaso(i) - 0.3) * 560 * v + 40 * sen(v * 7 + i), 520 - (300 + 260 * acaso(i + 4)) * sai(lim(v / 0.8)), 0.85 + 0.4 * acaso(i + 8), 0.3 * sen(v * 6 + i), [CELESTE, OURO, '#ff8fa8'][i % 3], i % 2); }
    const topo = 660 - 1.02 * (104 + mix(34, 170, k)) - 12, chega = suave(faixa(t, C3 + 0.02, 3.95)), arma = suave(faixa(t, 3.98, 4.18)) * (1 - bate), volta = suave(faixa(dep, 0.4, 0.62));
    const ax = mix(mix(640, 880, chega), 720, volta), ay = mix(mix(600, topo - 60 * arma, chega), 610, volta);
    gato(c, 560, 660, S, sentado(t, { pata: [(ax - 560) / S, (ay - 660) / S], jp: [(ax - 560) / S / 2 + 20, Math.min(-120, (ay - 660) / S * 0.75)] }), { olhar: [1.1, dep > 0 ? 0.6 : 0], palpebra: dep > 0 && dep < 0.45 ? 0.95 : 0.35, boca: 'sorriso', bravo: 1 });
  });
  if (dep > 0) brado(c, '¡FUUUN!', emPe ? 960 : 1130, 190, emPe ? 150 : 185, 0.07, '#ff5a5f', passa(faixa(dep, 0, 0.14)) * (1 + 0.03 * sen(t * 50)));
  if (dep > 0 && dep < 0.06) { c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(0, 0, W, H); }
}
function corte4(c, t) {   // a bola: toca, toca, chuta
  const dep = t - CHUTE, toque = Math.max(0, sen(faixa(t, 5.28, 5.48) * pi)) + Math.max(0, sen(faixa(t, 5.56, 5.76) * pi)), empurra = Math.pow(faixa(t, CHUTE - 0.12, CHUTE + 0.04), 2), S = 0.92;
  c.drawImage(desfocada, -160, -120, W + 320, H + 240);
  if (dep < 0.24) camera(c, 1.7, 1000, 520, 0, t, () => {
    mesaCafe(c);
    const rola = 14 * Math.min(1, toque) + (t > 5.42 ? 14 : 0) + (t > 5.7 ? 16 : 0), v = Math.max(0, dep), bx = 1090 + rola + 900 * v, by = 594 - 620 * v, r = 66 * (1 + 7 * v * v * 4);
    const px = mix(mix(bx - 104, bx - 72, Math.min(1, toque)), 1150, empurra), encara = suave(faixa(t, 5.8, 5.9));
    gato(c, 850, 660, S, sentado(t, { cab: [70, -218], pata: [(px - 850) / S, (mix(580, 540, empurra) - 660) / S], jp: [130, -150] }), { olhar: [mix(1.2, 0, encara), mix(0.4, 0, encara)], palpebra: 0.34, pupila: 12, bravo: 0.8 });
    bola(c, bx, by, r, rola * 0.03 + v * 14);
  });
  else {   // gol: a rede estufa, papel picado celeste, e ele comemora
    const g = dep - 0.24, est = passa(lim(g / 0.22)) * (1 - 0.35 * faixa(g, 0.22, 0.6));
    degrade(c, 0, H, [[0, '#1b2a66'], [0.6, '#2f7d5b'], [0.61, '#2f8a58'], [1, '#1f6a46']]);
    for (let i = 0; i < 12; i++) if (i % 2) { c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(i * 140 - 60, 540, 140, 400); }
    c.save(); c.translate((acaso(Math.floor(t * 24)) - 0.5) * 34 * Math.max(0, 1 - g * 3), 0);
    const puxa = (x, y) => { const d = Math.hypot(x - 1060, (y - 330) * 1.2), k = 90 * est * Math.exp(-d * d / 60000); return [x + (x - 1060) * -0.1 * k / 90 + k * 0.5, y + k * 0.7]; };
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 5;
    for (let x = 250; x <= 1350; x += 55) { c.beginPath(); for (let y = 90; y <= 690; y += 30) { const p = puxa(x, y); c[y > 90 ? 'lineTo' : 'moveTo'](...p); } c.stroke(); }
    for (let y = 90; y <= 690; y += 50) { c.beginPath(); for (let x = 250; x <= 1350; x += 27.5) { const p = puxa(x, y); c[x > 250 ? 'lineTo' : 'moveTo'](...p); } c.stroke(); }
    caminho(c, [[236, 720], [236, 80], [1364, 80], [1364, 720]]); pinta(c, null, 38); pinta(c, null, 24, '#fff');
    bola(c, 1060 + 30 * est, 330 + 60 * est + 420 * Math.pow(Math.max(0, g - 0.24), 2) * 4, 74, g * 5);
    const pula = Math.abs(sen(g * 9)) * 74;
    c.globalAlpha = 0.3; elipse(c, 560, 850, 200 - pula, 20); c.fillStyle = '#0c2a1c'; c.fill(); c.globalAlpha = 1;
    gato(c, 540, 846 - pula, 1.16, sentado(t, { pata: [190, -330 - 20 * sen(g * 18)], jp: [150, -190], f2: [60, -4] }), { olhar: [0.2, -0.3], boca: 'aberta', pupila: 20, gira: 0.07 * sen(g * 18) });
    c.restore();
    confete(c, 420, 560, g, 46, [CELESTE, '#fff', OURO, '#a9d8f8'], 1.05); confete(c, 1240, 560, g, 40, ['#fff', CELESTE, OURO], 1);
    if (g < 0.07) { c.fillStyle = `rgba(255,255,255,${1 - g / 0.07})`; c.fillRect(0, 0, W, H); }
    brado(c, '¡GOOOL!', 800, emPe ? 200 : 210, emPe ? 200 : 230, -0.04, OURO, passa(lim(g / 0.18)) * (1 + 0.02 * sen(t * 44)));
  }
  for (const [a, b, x] of [[5.32, 5.52, 1120], [5.6, 5.8, 1230]]) if (t > a && t < b) brado(c, 'toc', x, 250, 92, -0.06, '#fff', passa(faixa(t, a, a + 0.1)));
}
function caminito(c, x, y, i) {   // casas de chapa pintada, cada pedaço de uma cor, com varanda
  const w = 290, h = 300 + 46 * ((i % 3 + 3) % 3), a = ((i % 6) + 6) % 6, c1 = CASAS[a], c2 = CASAS[(a + 2) % 6], c3 = CASAS[(a + 4) % 6];
  c.fillStyle = c1; c.fillRect(x, y - h, w, h); c.fillStyle = c2; c.fillRect(x, y - 150, w, 150);
  c.fillStyle = 'rgba(43,23,18,.13)'; for (let k = 0; k < w; k += 16) c.fillRect(x + k, y - h, 6, h);
  caminho(c, [[x, y], [x, y - h], [x + w, y - h], [x + w, y]]); pinta(c, null, 6); c.fillStyle = c3; c.fillRect(x - 8, y - h - 14, w + 16, 22); caminho(c, [[x - 8, y - h - 14], [x + w + 8, y - h - 14], [x + w + 8, y - h + 8], [x - 8, y - h + 8]], true); pinta(c, null, 5);
  const jan = (jx, jy, jw, jh, cor) => { c.fillStyle = '#ffe39a'; c.fillRect(jx, jy, jw, jh); caminho(c, [[jx, jy], [jx + jw, jy], [jx + jw, jy + jh], [jx, jy + jh]], true); pinta(c, null, 5); caminho(c, [[jx + jw / 2, jy], [jx + jw / 2, jy + jh]]); pinta(c, null, 4); for (const l of [-24, jw + 2]) { c.fillStyle = cor; c.fillRect(jx + l, jy - 2, 22, jh + 4); caminho(c, [[jx + l, jy - 2], [jx + l + 22, jy - 2], [jx + l + 22, jy + jh + 2], [jx + l, jy + jh + 2]], true); pinta(c, null, 4); } };
  jan(x + 50, y - h + 46, 56, 80, c3); jan(x + 184, y - h + 46, 56, 80, c3);
  c.fillStyle = '#2f3440'; c.fillRect(x + 14, y - 152, w - 28, 8); for (let k = 0; k <= 16; k++) c.fillRect(x + 16 + k * 16, y - 184, 4, 34); c.fillRect(x + 14, y - 188, w - 28, 7);
  c.fillStyle = c3; c.fillRect(x + 44, y - 112, 62, 112); caminho(c, [[x + 44, y], [x + 44, y - 112], [x + 106, y - 112], [x + 106, y]]); pinta(c, null, 5); jan(x + 178, y - 108, 60, 60, c1);
}
function corte5(c, t) {   // o alfajor também estava na mesa
  const l = t - C5, anda = l * 1500;
  degrade(c, 0, 640, [[0, '#141b45'], [0.55, '#54589c'], [1, '#e89a78']]);
  c.drawImage(paisagem, 0, 0, W, 640, -l * 70, -40, W + 180, 700);
  roda(anda, 0.42, 310, (x, i) => caminito(c, x, 664, i));
  c.fillStyle = '#5a6690'; c.fillRect(0, 660, W, 260); c.fillStyle = '#3b4468'; c.fillRect(0, 660, W, 14);
  roda(anda, 1, 170, (x, i) => { for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#6e7aa4' : '#65719c'; c.beginPath(); c.roundRect(x + (j % 2) * 85, 684 + j * 56, 158, 48, 12); c.fill(); } });
  roda(anda, 0.8, 780, (x, i) => { farol(c, x + 420, 712, 1.25); luzinhas(c, x + 420, x + 1200, 178, 50, t); });
  const g = fuga(c, l, '#dfe4f4', { boca: 'neutra', bravo: 0.3, sobre: k => alfajor(k, 6, 74, 0.72, -0.08) });
  for (let i = 0; i < 10; i++) { const v = (l * 4 + i / 10) % 1; c.globalAlpha = 1 - v; elipse(c, g.cx - 30 - v * 460, g.cy + 90 + 150 * v * v + 30 * (acaso(i) - 0.5), 7, 6); pinta(c, '#eec98a', 3); } c.globalAlpha = 1;   // farelos
  linhas(c, t, 'rgba(255,255,255,.4)');
  for (let i = 0; i < 4; i++) { const a = faixa(l, 0.14 + i * 0.16, 0.26 + i * 0.16); if (a > 0) brado(c, ['¡EY!', '¡CHE!', '¡EY!', '¡CHE!'][i], g.x - 340 - i * 200, 500 - (i % 2) * 84, 112 - i * 8, -0.07, i % 2 ? CELESTE : '#ffd35c', passa(a) * (1 - 0.5 * faixa(l, 1.15, 1.5))); }
}
function filete(c, x, y, s, fx, k) {   // o arabesco dourado das placas portenhas
  if (k <= 0) return;
  c.save(); c.translate(x, y); c.scale(s * fx, s);
  c.beginPath(); c.rect(-50, -140, 470 * k, 280); c.clip();
  const traco = p => { caminho(c, p); pinta(c, null, 20, '#101638'); pinta(c, null, 12, OURO); pinta(c, null, 4, '#fff0b8'); };
  traco([[0, 0], [60, -70, 150, -40], [220, -10, 200, 34], [176, 66, 146, 40], [130, 16, 156, 6]]);
  traco([[120, -46], [210, -110, 290, -60], [330, -30, 306, 0], [280, 20, 268, -8]]);
  traco([[190, 30], [260, 70, 330, 30], [360, 10, 384, 26]]);
  for (const [a, b, r] of [[70, -14, 0.6], [240, -44, -0.4], [300, 56, 0.3]]) { elipse(c, a, b, 26, 11, r); pinta(c, '#5fae6a', 5, '#101638'); }
  for (let i = 0; i < 5; i++) { const q = i / 5 * pi * 2; elipse(c, 0 + cos(q) * 20, sen(q) * 20, 20, 18, q); pinta(c, i % 2 ? '#e8394c' : '#ff6a76', 5, '#101638'); } elipse(c, 0, 0, 12, 12); c.fillStyle = OURO; c.fill();
  c.restore();
}
function corte6(c, t) {   // o título
  const l = t - C6;
  degrade(c, 0, H, [[0, '#8cc8ee'], [0.33, '#8cc8ee'], [0.331, '#fdfbf4'], [0.67, '#fdfbf4'], [0.671, '#8cc8ee'], [1, '#6fb4e4']]);
  c.save(); c.translate(800, 440); c.rotate(l * 0.08);   // o sol
  const s = passa(faixa(l, 0, 0.34)); c.scale(s, s);
  for (let i = 0; i < 24; i++) { c.rotate(pi / 12); caminho(c, i % 2 ? [[-18, -300], [16, -350, -8, -392], [-20, -440, 6, -470], [10, -430, 26, -390], [34, -340, 20, -300]] : [[-24, -300], [0, -480], [24, -300]], true); c.fillStyle = '#ffd98a'; c.fill(); }
  elipse(c, 0, 0, 318, 318); c.fillStyle = '#ffe6a8'; c.fill(); c.restore();
  const b = 130 * (1 - sai(faixa(l, 0.05, 0.4)));
  for (const yy of [0 - b, 828 + b]) { c.fillStyle = '#24304a'; c.fillRect(0, yy, W, 72); c.fillStyle = OURO; c.fillRect(0, yy + (yy < 400 ? 62 : 4), W, 6); for (let i = 0; i < 26; i++) { const x = i * 64 + 8; caminho(c, [[x + 26, yy + 18], [x + 44, yy + 33], [x + 26, yy + 48], [x + 8, yy + 33]], true); c.fillStyle = i % 2 ? CELESTE : OURO; c.fill(); } }
  const f = suave(faixa(l, 0.35, 0.95)), fx = emPe ? 0.72 : 1; filete(c, 850, 268, fx, 1, f); filete(c, 750, 268, fx, -1, f);
  letreiro(c, 'Buenos Aires', 800, 450, 220, ['#d8283c', '#24549a', '#d8283c', '#24549a', '#e8961e'], l, 0.12, { traco: '#1c2544', passo: 0.045 });
  frase(c, '¡Bienvenido, che!', 800, 160, 76, '#ffffff', suave(faixa(l, 0.6, 1.0)), '#24304a');
  frase(c, 'Bem-vindo a Buenos Aires', estreita() ? 715 : 740, estreita() ? 650 : 664, estreita() ? 68 : 84, '#24304a', suave(faixa(l, 0.75, 1.35)));
  carimbo(c, emPe ? 1330 : 1440, 316, faixa(l, 1.4, 1.55), '#c8323c', '#fdfbf4');
  petalasRoxas(c, t, 22);
  espia(c, l, 1.0, 1.05, k => chapeu(k, 0, -72, 1.0, -0.08));
}

// ───────── Música: um tango em Lá menor, marcado, com bandoneón, violão e piano de brinquedo ─────────
function musica({ violao, fole, taiko, sopro, sino, madeira, marimba, escorrega }) {
  const am = [57, 60, 64], e7 = [56, 59, 62], dm = [57, 62, 65], bate = (t, ac, baixo, v = 0.09) => { ac.forEach(m => fole(t, m, 0.13, v, true)); violao(t, baixo, 0.5); };
  [57, 60, 64, 69, 72, 76, 81].forEach((m, i) => violao(0.08 + i * 0.1 + (i > 3 ? 0.2 : 0), m, 0.4));
  taiko(POUSO, 0.85, 72); bate(POUSO, am, 45, 0.1);
  fole(1.52, 76, 0.16, 0.12); fole(1.68, 77, 0.12, 0.11); fole(1.8, 76, 0.12, 0.11); fole(1.92, 75, 0.12, 0.11); fole(2.04, 76, 0.24, 0.13);
  bate(C2, am, 45); bate(C2 + 0.3, am, 52, 0.07); fole(C2 + 0.22, 81, 0.34, 0.12); fole(C2 + 0.58, 80, 0.24, 0.12);
  bate(C2 + 0.84, e7, 40, 0.11); taiko(C2 + 0.84, 0.6, 70); sino(C2 + 0.86, 1864, 0.12, 1.2); madeira(C2 + 1.0, 0.25); madeira(C2 + 1.12, 0.25);
  // a escadinha antes da pisada, e o bandoneón esmagado
  [68, 69, 71, 72, 74].forEach((m, i) => fole(3.74 + i * 0.09, m, 0.09, 0.09 + i * 0.008, true));
  taiko(PISA, 1, 56); sopro(PISA, 0.5, 0.35, 'bandpass', 1400, 300); [44, 50, 51, 57, 58, 63, 64, 70].forEach(m => fole(PISA, m, 0.44, 0.075, true)); escorrega(PISA + 0.02, 520, 120, 0.42, 0.09, 'sawtooth');
  [81, 84, 88, 86, 84, 83].forEach((m, i) => marimba(PISA + 0.2 + i * 0.07, m, 0.14, 0.35)); fole(4.82, 64, 0.22, 0.06);
  madeira(5.34, 0.4); violao(5.36, 69, 0.34); madeira(5.62, 0.45); violao(5.64, 70, 0.34); escorrega(5.8, 300, 420, 0.2, 0.05, 'triangle');
  taiko(CHUTE, 1, 62); sopro(CHUTE, 0.24, 0.45, 'bandpass', 700, 2600); escorrega(CHUTE + 0.02, 380, 1300, 0.2, 0.09);
  const G = CHUTE + 0.24;   // gol: a torcida (ruído que cresce e some) e um acorde maior aberto
  sopro(G, 0.72, 0.34, 'bandpass', 900, 1300); sopro(G + 0.05, 0.6, 0.2, 'bandpass', 1900, 1500); taiko(G, 0.9, 70); [57, 61, 64, 69, 73, 76].forEach(m => fole(G, m, 0.6, 0.06)); [[0, 81], [0.12, 81], [0.24, 85], [0.4, 88]].forEach(([d, m]) => marimba(G + d, m, 0.24, 0.35)); [0.12, 0.24, 0.4].forEach(d => taiko(G + d, 0.5, 92));
  // a fuga: marcato em quatro, com a melodia ligeira por cima
  const P = 0.09, mel = [76, 77, 76, 75, 76, 81, 80, 81, 83, 81, 80, 77, 76, 74, 72, 71];
  mel.forEach((m, i) => { const t = C5 + i * P, ac = i < 4 ? am : i < 8 ? dm : i < 12 ? e7 : am; fole(t, m, 0.085, 0.13, true); if (i % 2 === 0) { bate(t, ac, i % 4 ? 52 : i < 4 ? 45 : i < 8 ? 50 : i < 12 ? 40 : 45, 0.06); taiko(t, i % 4 ? 0.4 : 0.7, i % 4 ? 96 : 76); } else sopro(t, 0.03, 0.12, 'highpass', 6000); });
  // o título: a frase larga e o "chan-chan" do fim
  taiko(C6, 1, 55); sopro(C6, 1.4, 0.13, 'highpass', 4200); bate(C6, am, 45, 0.09); [57, 64, 69, 72, 76].forEach((m, i) => violao(C6 + i * 0.03, m, 0.42));
  fole(C6 + 0.2, 81, 0.42, 0.15); fole(C6 + 0.62, 80, 0.14, 0.13); fole(C6 + 0.76, 81, 0.14, 0.13); fole(C6 + 0.9, 83, 0.2, 0.14); fole(C6 + 1.1, 84, 0.5, 0.15); dm.forEach(m => fole(C6 + 0.5, m, 0.55, 0.045)); e7.forEach(m => fole(C6 + 1.1, m, 0.5, 0.05));
  taiko(C6 + 1.42, 0.55, 82); madeira(C6 + 1.42, 0.4);
  [40, 56, 59, 64, 68].forEach(m => fole(C6 + 1.7, m, 0.12, 0.09, true)); violao(C6 + 1.7, 40, 0.6); taiko(C6 + 1.7, 0.7);
  [45, 57, 60, 64, 69].forEach(m => fole(C6 + 1.94, m, 0.16, 0.1, true)); violao(C6 + 1.94, 45, 0.65); violao(C6 + 1.94, 57, 0.5); taiko(C6 + 1.94, 1, 60);
}

export default {
  duracao: FIM, titulo: C6, preparar, musica,
  cortes: [[C2, corte1], [C3, corte2], [C4, corte3], [C5, corte4], [C6, corte5], [FIM, corte6]],
  aria: 'Abertura de Buenos Aires: o gato Jorge sobe na mesa do café, pisa no bandoneón, faz um gol e foge com um alfajor. Bem-vindo a Buenos Aires.',
  entrar: ['¡Che!', 'Entrar em Buenos Aires', 'es']
};
