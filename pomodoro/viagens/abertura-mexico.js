// Abertura do México: o Jorge sobe na mesa da festa, acha a piñata, estoura a piñata, confunde a pimenta com um doce,
// cospe fogo e sai correndo pelo deserto. Desenho e música feitos aqui, como na abertura do Japão.
import { emPe, suave, tubo, estouro, sentado } from '../abertura.js?v=75';
import { W, H, TRACO, pi, sen, cos, lim, mix, faixa, sai, passa, acaso, caminho, pinta, elipse, gato, camera, nova, desfocar, degrade, brado, letreiro, lado, estreita, espia, frase, carimbo, deFrente, fundoDePerto, brilho, subirNaMesa, roda, linhas, fuga, confete } from './cena.js?v=75';

const C2 = 2.3, C3 = 3.7, C4 = 5.1, C5 = 7.0, C6 = 8.5, FIM = 10.8;
const PULO = 0.75, POUSO = 1.3, BATE = 4.4, FOGO = 6.15;
const CORES = ['#e8407f', '#12a99f', '#f6a81c', '#7d4bb0', '#e5533d', '#3f9b4b'];

// ───────── Coisas da festa ─────────

function papelPicado(c, x0, x1, y, barriga, t, tam = 1, sem = 0) {
  const n = Math.max(2, Math.round((x1 - x0) / (112 * tam))), yy = k => y + barriga * 4 * k * (1 - k);
  caminho(c, [[x0, y], [(x0 + x1) / 2, y + barriga * 2, x1, y]]); pinta(c, null, 5);
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n, x = mix(x0, x1, k), w = 47 * tam, h = 82 * tam;
    c.save(); c.translate(x, yy(k)); c.rotate(0.05 * sen(t * 3 + i * 1.3 + sem) + (k - 0.5) * -0.2 * barriga / 60); c.transform(1, 0, 0.1 * sen(t * 4 + i), 1, 0, 0);
    c.beginPath(); c.moveTo(-w, 0); c.lineTo(w, 0); c.lineTo(w, h * 0.82);
    for (let j = 5; j >= 0; j--) { c.lineTo(-w + w * 2 * (j + 0.5) / 6, h * 1.02); c.lineTo(-w + w * 2 * j / 6, h * 0.82); }
    c.closePath();
    // recortes: flor no meio, losangos nos cantos
    const losango = (a, b, r) => { c.moveTo(a, b - r); c.lineTo(a + r * 0.8, b); c.lineTo(a, b + r); c.lineTo(a - r * 0.8, b); c.closePath(); };
    for (let j = 0; j < 6; j++) { const a = j / 6 * pi * 2; losango(cos(a) * 15 * tam, h * 0.42 + sen(a) * 15 * tam, 7 * tam); }
    for (const s of [-1, 1]) { losango(s * 34 * tam, h * 0.17, 8 * tam); losango(s * 34 * tam, h * 0.67, 8 * tam); }
    c.fillStyle = CORES[(i + sem) % CORES.length]; c.fill('evenodd'); c.restore();
  }
}
function pinata(c, x, y, corda, ang, s = 1) {   // estrela de seis pontas pendurada; (x, y) é onde a corda está presa
  c.save(); c.translate(x, y); c.rotate(ang);
  caminho(c, [[0, 0], [0, corda - 60 * s]]); pinta(c, null, 13); pinta(c, null, 6, '#e8d3a8');
  c.translate(0, corda); c.scale(s, s); c.rotate(-ang * 0.4);
  for (let i = 0; i < 6; i++) {
    c.save(); c.rotate(i / 6 * pi * 2 + pi / 6);
    for (const k of [-1, 0, 1]) { caminho(c, [[k * 5, -168], [k * 18 + 12 * sen(ang * 9 + i + k), -200, k * 14, -232]]); pinta(c, null, 9, CORES[(i + k + 6) % 6]); }
    caminho(c, [[-42, -58], [0, -178], [42, -58]], true); pinta(c, CORES[i], 8);
    c.save(); caminho(c, [[-42, -58], [0, -178], [42, -58]], true); c.clip(); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(-60, -100, 120, 9); c.fillRect(-60, -134, 120, 9); c.restore();
    c.restore();
  }
  elipse(c, 0, 0, 76, 76); pinta(c, '#ffcf4a', 9);
  c.save(); elipse(c, 0, 0, 76, 76); c.clip();
  ['#e8407f', '#fff4dc', '#12a99f'].forEach((cor, i) => { c.beginPath(); for (let j = 0; j <= 16; j++) { const px = -90 + j * 11.5, py = -34 + i * 32; c[j ? 'lineTo' : 'moveTo'](px, py + (j % 2 ? 9 : 0)); } c.lineTo(94, 100); c.lineTo(-90, 100); c.closePath(); c.fillStyle = cor; c.globalAlpha = 0.92; c.fill(); });
  c.restore(); elipse(c, 0, 0, 76, 76); pinta(c, null, 9);
  c.restore();
}
function doce(c, x, y, s, a, tipo) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
  const cor = CORES[tipo % CORES.length];
  if (tipo % 3 === 2) { c.fillStyle = TRACO; c.fillRect(-4, 0, 8, 46); c.fillStyle = '#fff4dc'; c.fillRect(-2, 0, 4, 44); elipse(c, 0, -8, 22, 22); pinta(c, cor, 5); c.beginPath(); for (let i = 0; i < 26; i++) { const r = i * 0.68, b = i * 0.55; c[i ? 'lineTo' : 'moveTo'](cos(b) * r, -8 + sen(b) * r); } pinta(c, null, 4, '#fff'); }
  else { for (const l of [-1, 1]) { caminho(c, [[l * 18, 0], [l * 42, -17], [l * 36, 0], [l * 42, 17]], true); pinta(c, cor, 5); } elipse(c, 0, 0, 24, 17); pinta(c, cor, 5); caminho(c, [[-8, -13], [0, 0, -8, 13]]); pinta(c, null, 5, '#fff'); caminho(c, [[8, -13], [16, 0, 8, 13]]); pinta(c, null, 5, '#fff'); }
  c.restore();
}
function pimenta(c, x, y, s, a) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
  caminho(c, [[-46, -14], [-34, -30, -16, -24], [34, -20, 66, 22], [16, 24, -26, 14], [-48, 6, -46, -14]], true); pinta(c, '#d8261f', 6);
  caminho(c, [[-26, -13], [8, -12, 32, 4]]); pinta(c, null, 6, '#ff8a70');
  caminho(c, [[-36, -24], [-56, -28, -52, -4], [-44, 0, -34, -4], [-28, -14, -36, -24]], true); pinta(c, '#4f9f45', 5);
  caminho(c, [[-52, -16], [-66, -22, -66, -38]]); pinta(c, null, 13); pinta(c, null, 6, '#4f9f45');
  c.restore();
}
export function sombrero(c, x, y, s, a = 0, cor = '#d63a34') {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
  caminho(c, [[-205, -26], [-226, -52, -190, -54], [-120, -22, 0, -22], [120, -22, 190, -54], [226, -52, 205, -26], [140, 36, 0, 38], [-140, 36, -205, -26]], true); pinta(c, cor, 10);
  c.save(); c.clip(); c.strokeStyle = '#ffcf4a'; c.lineWidth = 12; caminho(c, [[-226, -34], [-140, 22, 0, 24], [140, 22, 226, -34]]); c.stroke();
  for (let i = -5; i <= 5; i++) { elipse(c, i * 34, 6 - i * i * 1.25, 7, 7); c.fillStyle = '#fff4dc'; c.fill(); } c.restore();
  caminho(c, [[-84, -14], [-72, -96, -36, -132], [0, -152, 36, -132], [72, -96, 84, -14], [0, 12, -84, -14]], true); pinta(c, cor, 10);
  caminho(c, [[-84, -16], [-81, -38], [0, -14, 81, -38], [84, -16], [0, 12, -84, -16]], true); pinta(c, '#12a99f', 6);
  for (const [px, py] of [[-34, -78], [0, -92], [34, -78]]) { caminho(c, [[px, py - 14], [px + 10, py], [px, py + 14], [px - 10, py]], true); c.fillStyle = '#ffcf4a'; c.fill(); }
  c.restore();
}
function mesaFesta(c, y = 660) {
  c.fillStyle = '#b8643c'; c.fillRect(-100, y + 150, W + 200, 260);
  for (let j = 0; j < 3; j++) for (let i = -1; i < 14; i++) { c.fillStyle = (i + j) % 2 ? '#cc7a4c' : '#a9562f'; c.fillRect(i * 130 + (j % 2) * 65, y + 156 + j * 62, 124, 56); }
  for (const x of [250, 1290]) { caminho(c, [[x, y + 40], [x + 60, y + 40], [x + 54, y + 200], [x + 6, y + 200]], true); pinta(c, '#7a4326'); }
  caminho(c, [[180, y], [1420, y], [1430, y + 20], [1420, y + 44], [180, y + 44], [170, y + 20]], true); pinta(c, '#a8602f');
  // sarape listrado, com a franja
  const listras = ['#e8407f', '#f6a81c', '#fff1d0', '#12a99f', '#7d4bb0', '#e5533d', '#ffcf4a', '#2b62b8', '#fff1d0', '#3f9b4b'];
  c.save(); caminho(c, [[340, y - 2], [1260, y - 2], [1266, y + 112], [334, y + 112]], true); c.clip();
  for (let i = 0; i * 46 < 940; i++) { c.fillStyle = listras[i % listras.length]; c.fillRect(330 + i * 46, y - 4, 40, 124); c.fillStyle = i % 2 ? '#8a2b52' : '#2b2440'; c.fillRect(370 + i * 46, y - 4, 6, 124); }
  c.fillStyle = 'rgba(43,23,18,.18)'; c.fillRect(330, y + 24, 940, 100); c.restore();
  caminho(c, [[340, y - 2], [1260, y - 2], [1266, y + 112], [334, y + 112]], true); pinta(c, null, 7);
  for (let i = 0; i < 38; i++) { caminho(c, [[343 + i * 24.8, y + 115], [343 + i * 24.8 + (i % 2 ? 3 : -3), y + 138]]); pinta(c, null, 6, '#fff1d0'); }
}
function molcajete(c, x, y) {
  for (const l of [-1, 1]) { caminho(c, [[x + l * 58, y - 30], [x + l * 66, y], [x + l * 40, y], [x + l * 34, y - 26]], true); pinta(c, '#4c4a50', 6); }
  caminho(c, [[x - 92, y - 92], [x - 86, y - 18, x, y - 16], [x + 86, y - 18, x + 92, y - 92]], true); pinta(c, '#6a676e', 7);
  elipse(c, x, y - 92, 92, 18); pinta(c, '#5cb04e', 6); elipse(c, x - 18, y - 94, 40, 7); c.fillStyle = '#8fd46f'; c.fill();
  for (const [a, b] of [[30, -96], [-52, -90], [54, -89]]) { elipse(c, x + a, y + b, 8, 5); c.fillStyle = '#e5533d'; c.fill(); }
}

// ───────── Paisagem ─────────

function ceu(c) {
  degrade(c, 0, 660, [[0, '#0e8fb0'], [0.45, '#4cc7c0'], [0.8, '#ffe08a'], [1, '#ffc35c']]);
  c.save(); c.translate(1130, 300);
  for (let i = 0; i < 16; i++) { c.rotate(pi / 8); caminho(c, [[-20, -168], [0, -232], [20, -168]], true); c.fillStyle = '#ffd35c'; c.fill(); }
  c.restore(); elipse(c, 1130, 300, 150, 150); c.fillStyle = '#fff0b0'; c.fill(); c.globalAlpha = 0.3; elipse(c, 1130, 300, 260, 260); c.fill(); c.globalAlpha = 1;
  for (const [x, y, s] of [[300, 220, 1], [1420, 180, 0.8], [760, 170, 0.62]]) for (const [cor, d] of [['#d8efe2', 12], ['#fffaf0', 0]]) {
    c.save(); c.translate(x, y + d); c.scale(s, s); c.beginPath();
    for (const [a, b, r] of [[-130, 8, 34], [-80, -12, 52], [-10, -34, 66], [62, -14, 54], [122, 8, 36]]) { c.moveTo(a + r, b); c.arc(a, b, r, 0, pi * 2); }
    c.rect(-150, 6, 292, 36); c.fillStyle = cor; c.fill(); c.restore();
  }
}
function vulcao(c) {
  for (const [a, b, r] of [[646, 236, 34], [690, 196, 46], [748, 158, 58], [826, 130, 50]]) { elipse(c, a, b, r, r * 0.8); c.fillStyle = 'rgba(255,250,240,.75)'; c.fill(); }
  caminho(c, [[180, 650], [430, 500, 590, 270], [636, 256, 690, 272], [860, 510, 1080, 650]], true); pinta(c, '#7a63a8', 0);
  caminho(c, [[690, 272], [860, 510, 1080, 650], [760, 650], [700, 460, 640, 268]], true); pinta(c, '#5d4a90', 0);
  caminho(c, [[590, 270], [636, 256, 690, 272], [742, 352], [706, 336], [684, 384], [648, 344], [612, 390], [586, 342], [540, 344]], true); pinta(c, '#fff8ee', 0);
}
function piramide(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (let i = 0; i < 6; i++) { const w = 250 - i * 36, b = -i * 44; caminho(c, [[-w, b], [-w + 20, b - 44], [w - 20, b - 44], [w, b]], true); pinta(c, i % 2 ? '#d98a4e' : '#e59a5c', 6); c.fillStyle = 'rgba(120,50,30,.28)'; caminho(c, [[w * 0.2, b], [w * 0.2, b - 44], [w - 20, b - 44], [w, b]], true); c.fill(); }
  caminho(c, [[-52, 0], [-36, -264], [36, -264], [52, 0]], true); pinta(c, '#ffd9a0', 6);
  for (let i = 1; i < 17; i++) { const w = mix(50, 36, i / 17); caminho(c, [[-w, -i * 15.6], [w, -i * 15.6]]); pinta(c, null, 3.5, '#b8683a'); }
  c.fillStyle = '#d98a4e'; c.fillRect(-52, -326, 104, 62); caminho(c, [[-52, -264], [-52, -326], [52, -326], [52, -264]], true); pinta(c, null, 6); caminho(c, [[-64, -326], [64, -326], [54, -350], [-54, -350]], true); pinta(c, '#c2452f', 6); c.fillStyle = '#5a2616'; c.fillRect(-15, -310, 30, 46);
  c.restore();
}
function cacto(c, x, y, s, flor = true) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const verde = '#3f9b5a', claro = '#7fcf84';
  tubo(c, [[0, -112], [-86, -110, -84, -196]], 44, verde); tubo(c, [[0, -80], [84, -78, 84, -166]], 40, verde); tubo(c, [[0, 6], [0, -270]], 66, verde);
  c.fillStyle = verde; c.fillRect(-32, -126, 62, 60);
  for (const [a, b, d, e] of [[-14, -10, -14, -268], [12, -10, 12, -268], [-86, -150, -84, -196], [84, -124, 84, -166]]) { caminho(c, [[a, b], [d, e]]); pinta(c, null, 5, claro); }
  if (flor) for (const [a, b] of [[0, -308], [-84, -222]]) { for (const k of [-0.7, 0, 0.7]) { elipse(c, a + sen(k) * 16, b - cos(k) * 6, 9, 17, k); pinta(c, '#ff6fa0', 4); } }
  c.restore();
}
function casinha(c, x, y, i) {   // fachada colonial: cor forte, janela com grade e porta
  const w = 270, h = 250 + 40 * (i % 3), cor = ['#e8407f', '#2b8fc4', '#f6a81c', '#e5633d', '#7d4bb0', '#3fae7a'][((i % 6) + 6) % 6];
  c.fillStyle = cor; c.fillRect(x, y - h, w, h); c.fillStyle = 'rgba(43,23,18,.14)'; c.fillRect(x, y - 46, w, 46);
  caminho(c, [[x, y], [x, y - h], [x + w, y - h], [x + w, y]]); pinta(c, null, 6); c.fillStyle = '#fff1d0'; c.fillRect(x - 6, y - h - 16, w + 12, 24); caminho(c, [[x - 6, y - h - 16], [x + w + 6, y - h - 16], [x + w + 6, y - h + 8], [x - 6, y - h + 8]], true); pinta(c, null, 5);
  caminho(c, [[x + 36, y], [x + 36, y - 130], [x + 36, y - 168, x + 74, y - 168], [x + 112, y - 168, x + 112, y - 130], [x + 112, y]], true); pinta(c, '#6b3a22', 6); elipse(c, x + 100, y - 74, 5, 5); c.fillStyle = '#ffcf4a'; c.fill();
  c.fillStyle = '#fff1d0'; c.fillRect(x + 150, y - 178, 84, 92); c.fillStyle = '#35506e'; c.fillRect(x + 158, y - 170, 68, 76);
  for (let k = 0; k < 5; k++) { c.fillStyle = '#fff1d0'; c.fillRect(x + 164 + k * 13, y - 170, 4, 76); }
  for (let k = 0; k < 5; k++) { elipse(c, x + 156 + k * 18, y - 84, 11, 9); c.fillStyle = k % 2 ? '#ff6fa0' : '#5cb04e'; c.fill(); }
}

// ───────── Os cortes ─────────

let paisagem = null, desfocada = null;
function preparar() {
  if (paisagem) return;
  paisagem = nova(W, H);
  const c = paisagem.getContext('2d');
  ceu(c); vulcao(c);
  c.fillStyle = '#d7a45a'; c.fillRect(0, 630, W, 300); c.beginPath(); c.moveTo(0, 660); for (let x = 0; x <= W; x += 20) c.lineTo(x, 622 - 16 * sen(x * 0.006 + 1)); c.lineTo(W, 720); c.lineTo(0, 720); c.fillStyle = '#e5b468'; c.fill();
  piramide(c, 1280, 662, 0.95);
  cacto(c, 226, 690, 1.05); cacto(c, 90, 700, 0.7, false); cacto(c, 1546, 716, 0.86);
  desfocada = desfocar(paisagem);
}
const balanco = t => 0.24 * sen(t * 3.1 + 0.4);

function corte1(c, t) {
  const k = suave(faixa(t, 0, C2)), queda = t > POUSO ? Math.max(0, 1 - (t - POUSO) / 0.28) : 0;
  c.drawImage(paisagem, -40 * k, -20 * k, W + 80 * k, H + 45 * k);
  papelPicado(c, -30, 820, 18, 62, t, 1, 0); papelPicado(c, 800, 1640, 26, 52, t, 1, 3);
  camera(c, mix(0.96, 1.1, k), mix(800, 760, k), mix(450, 480, k), 16 * queda, t, () => {
    pinata(c, 985, -120, 470, balanco(t), 0.92);
    mesaFesta(c);
    c.save(); c.translate(0, queda * 7); molcajete(c, 1130, 660); pimenta(c, 1290, 636, 0.8, 0.1); c.restore();
    subirNaMesa(c, t, { pulo: PULO, pouso: POUSO }, a => gato(c, 540, 660, 0.92, sentado(t, { ey: 1 - 0.26 * a, ex: 1 + 0.16 * a }), { olhar: [suave(faixa(t, 1.65, 1.85)), -0.8 * suave(faixa(t, 1.65, 1.85))], palpebra: t > 1.45 && t < 1.55 ? 1 : 0 }));
  });
  if (t < POUSO + 0.4 && t > POUSO) brado(c, '¡TAC!', lado(330, 190), 420, 110, -0.08, '#ffd35c', passa(faixa(t, POUSO, POUSO + 0.16)));
}
function corte2(c, t) {   // de perto: os olhos vão e vêm com a piñata
  const l = t - C2, mau = suave(faixa(l, 0.75, 0.92)), a = 0.62 * sen(l * 6.2 + 0.5) * (1 - mau) + 0.34 * mau;
  fundoDePerto(c, t, '#fff0b8', mau > 0.5 ? '#e8407f' : '#f6a83c', mau > 0.5 ? 'rgba(110,16,70,.5)' : 'rgba(255,255,255,.6)');
  camera(c, mix(1, 1.13, sai(faixa(l, 0, 1.4))), 800, 450, 0, t, () => {
    deFrente(c, { olhar: [mix(lim(a * 2.2, -1.2, 1.2), 1.1, mau), -0.7], palpebra: 0.4 * mau, boca: mau > 0.5 ? 'sorriso' : 'neutra', pupila: mix(17, 8, mau), bravo: mau, gira: a * 0.07 }, 540);
    brilho(c, 985, 450, 130 * sen(faixa(l, 0.95, 1.3) * pi), l * 1.2);
  });
  pinata(c, 800, -520, 640, -a, 0.95);
  if (l > 0.95) brado(c, '¡MIRA!', lado(1230, 270), emPe ? 760 : 720, 130, 0.07, '#ffe27a', passa(faixa(l, 0.95, 1.12)));
}
function corte3(c, t) {   // a patada na piñata
  c.drawImage(desfocada, -60, -80, W + 120, H + 160);
  const dep = t - BATE, arma = suave(faixa(t, C3 + 0.05, BATE - 0.16)), golpe = Math.pow(faixa(t, BATE - 0.14, BATE), 2), volta = suave(faixa(dep, 0.3, 0.55));
  camera(c, mix(1.5, 1.6, faixa(t, C3, C4)), 830, 470, dep > 0 ? 46 * Math.max(0, 1 - dep / 0.32) : 0, t, () => {
    mesaFesta(c); molcajete(c, 1130, 660);
    const px = 925, py = 350;
    if (dep < 0) pinata(c, 925, -420, 770, 0.05 * sen(t * 9) * (1 - golpe), 0.92);
    else {
      if (dep < 0.42) estouro(c, px, py, 330 * sai(faixa(dep, 0, 0.14)), 15, '#ffe27a', Math.floor(t * 12));
      caminho(c, [[925, -420], [925 + 30 * sen(dep * 14), 60, 925 + 60 * sen(dep * 12), 200]]); pinta(c, null, 13); pinta(c, null, 6, '#e8d3a8');
      for (let i = 0; i < 6; i++) {   // as pontas da estrela voam
        const b = i / 6 * pi * 2 + pi / 6, x = px + cos(b) * (90 + 760 * dep), y = py + sen(b) * (90 + 560 * dep) + 900 * dep * dep;
        c.save(); c.translate(x, y); c.rotate(b + pi / 2 + dep * 7 * (i % 2 ? 1 : -1)); caminho(c, [[-40, 46], [0, -74], [40, 46]], true); pinta(c, CORES[i], 7); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(-26, 6, 52, 8); c.restore();
      }
      for (let i = 0; i < 34; i++) {   // chuva de doces, que quica na mesa
        const vx = (acaso(i) - 0.5) * 1100, vy = 260 + 560 * acaso(i + 40), cai = 1650; let x = px + vx * dep, y = py - vy * dep + cai * dep * dep; const chao = 640 + 10 * acaso(i + 3);
        if (y > chao && x > 200 && x < 1400) { const td = (vy + Math.sqrt(vy * vy + 4 * cai * (chao - py))) / (2 * cai), r = dep - td; y = chao - 34 * Math.abs(sen(r * 11)) * Math.exp(-r * 5); x = px + vx * (td + r * 0.3); }
        doce(c, x, y, 0.62 + 0.3 * acaso(i + 9), i + dep * 9 * (acaso(i + 5) - 0.5), i);
      }
    }
    const alvo = [mix(mix(mix(650, 752, arma), px - 40, golpe), 700, volta), mix(mix(mix(600, 330, arma), py + 40, golpe), 560, volta)];
    gato(c, 560, 660, 0.92, sentado(t, { pata: [(alvo[0] - 560) / 0.92, (alvo[1] - 660) / 0.92], jp: [(alvo[0] - 560) / 1.84 + 20, Math.min(-120, (alvo[1] - 660) / 1.6)] }), { olhar: [1, dep > 0 ? -0.2 : -0.9], palpebra: dep > 0 ? 0 : 0.3, boca: dep > 0 ? 'aberta' : 'sorriso', bravo: dep > 0 ? 0 : 1, pupila: dep > 0 ? 19 : 10 });
  });
  if (dep > 0) brado(c, '¡PUM!', emPe ? 1010 : 1200, 200, emPe ? 170 : 210, 0.07, '#ff5a8a', passa(faixa(dep, 0, 0.14)));
  if (dep > 0 && dep < 0.06) { c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(0, 0, W, H); }
}
function fogo(c, x, y, L, t, s = 1) {
  if (L <= 0) return;
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(-0.06 + 0.04 * sen(t * 31));
  for (const [cor, k, traco] of [['#e5332a', 1, 8], ['#ff8a2a', 0.76, 0], ['#ffd84d', 0.52, 0], ['#fffbe0', 0.28, 0]]) {
    const l = L * k, env = u => (u < 0.6 ? 0.12 + u * 1.3 : 0.9 * (1 - u) / 0.4 + 0.06), a = 118 * k, pts = [[0, -14 * k]];
    for (let i = 1; i <= 4; i++) { const u = i / 4.4, o = 26 * sen(t * 38 + i * 2.1 + k * 3); pts.push([l * (u - 0.14), -a * env(u) * 1.35 + o * env(u), l * u + 16, -a * env(u) + (i % 2 ? 26 : 4) * k * env(u)]); }
    pts.push([l * 1.0, -a * 0.14, l * (1.08 + 0.08 * sen(t * 47)), -10 * k]);
    for (let i = 4; i >= 1; i--) { const u = i / 4.4, o = 26 * sen(t * 34 + i * 1.7 + k); pts.push([l * (u + 0.08), a * env(u) * 1.2 + o * env(u), l * u - 14, a * env(u) * 0.9 - (i % 2 ? 24 : 0) * k * env(u)]); }
    pts.push([l * 0.1, 16 * k, 0, 14 * k]);
    caminho(c, pts, true); pinta(c, cor, traco);
  }
  c.restore();
}
function vapor(c, x, y, lado, t, k) {   // sai das orelhas
  for (let i = 0; i < 4; i++) { const v = (t * 2.2 + i / 4) % 1; c.globalAlpha = (1 - v) * k; elipse(c, x + lado * (20 + 120 * v), y - 70 * v - 12 * sen(i * 3), 12 + 26 * v, 10 + 20 * v); pinta(c, '#fff', 4); }
  c.globalAlpha = 1;
}
function corte4(c, t) {   // "este aqui é de morango?"
  const pega = suave(faixa(t, 5.2, 5.42)), leva = suave(faixa(t, 5.46, 5.7)), solta = suave(faixa(t, 5.74, 5.86)), dep = t - FOGO, arde = lim(dep / 0.18), vem = suave(faixa(t, 5.95, FOGO));
  c.drawImage(desfocada, -160, -120, W + 320, H + 240);
  camera(c, mix(1.7, 1.62, arde), 930, 510, dep > 0 ? 26 * Math.max(0.25, 1 - dep) : 0, t, () => {
    mesaFesta(c);
    [[470, 0], [560, 5], [880, 3], [975, 1], [1130, 2], [1205, 4], [1290, 0], [1360, 5]].forEach(([x, i]) => doce(c, x, 640 + (i % 3) * 4, 0.8, i * 1.7, i));
    const X = 700, S = 0.92, bx = X + 57, by = 508, ax = 1050, ay = 628;
    const mx = mix(mix(mix(X + 100, ax - 30, pega), bx + 34, leva), X + 110, solta), my = mix(mix(mix(610, ay - 12, pega), by + 22, leva), 620, solta);
    if (pega < 1) pimenta(c, ax, ay, 0.92, 0);
    const mastiga = t > 5.72 && t < 6.0 ? sen((t - 5.72) * 60) : 0;
    gato(c, X, 660, S, sentado(t, { cab: [62, -232 - 8 * arde + 3 * mastiga], pata: [(mx - X) / S, (my - 660) / S], jp: [(mx - X) / S / 2 + 40, Math.min(-110, (my - 660) / S * 0.7)] }),
      { olhar: [leva > 0.5 ? 0 : 1.1, leva > 0.5 ? 0 : 0.7], palpebra: t > 5.72 && t < 5.98 ? 1 : dep > 0 ? 0 : 0.1, pupila: dep > 0 ? 6 : 16, boca: leva > 0.3 && t < 5.72 ? 'aberta' : dep > 0 ? 'aberta' : 'sorriso', rubor: vem, orelha: 0.6 * vem, suor: t > 6.0 && dep < 0.1, gira: dep > 0 ? -0.1 : 0 });
    if (pega >= 1 && t < 5.73) pimenta(c, mix(ax, bx + 46, leva), mix(ay, by - 2, leva), 0.92 * (1 - 0.35 * faixa(t, 5.66, 5.73)), mix(0, pi * 0.94, leva));
    if (vem > 0.2) for (const l of [-1, 1]) vapor(c, bx + l * 72, 372, l, t, lim(vem * 1.3));
    if (dep > 0) fogo(c, bx + 6, by - 8, 620 * sai(lim(dep / 0.22)), t);
  });
  if (dep > 0) { c.fillStyle = `rgba(255,120,30,${0.16 + 0.05 * sen(t * 40)})`; c.fillRect(0, 0, W, H); }
  if (t > 5.76 && t < 5.98) brado(c, 'nhac', emPe ? 1040 : 1090, 250, 84, 0.05, '#fff', passa(faixa(t, 5.76, 5.86)));
  if (dep > 0.04) brado(c, '¡PICAAA!', emPe ? 870 : 1060, 160, emPe ? 160 : 180, -0.05, '#ff5a2a', passa(faixa(dep, 0.04, 0.2)));
}
function corte5(c, t) {   // atrás de um copo d'água
  const l = t - C5, anda = l * 1500;
  degrade(c, 0, 640, [[0, '#0e8fb0'], [0.55, '#5fcfc4'], [1, '#ffe08a']]);
  c.drawImage(paisagem, 0, 0, W, 634, -l * 70, -30, W + 180, 680);
  c.fillStyle = '#d7a45a'; c.fillRect(0, 610, W, 60);
  roda(anda, 0.35, 330, (x, i) => { if (((i % 4) + 4) % 4 === 3) cacto(c, x + 140, 650, 0.9); else casinha(c, x + 20, 650, i); });
  c.fillStyle = '#e8bd72'; c.fillRect(0, 660, W, 260); c.fillStyle = '#c98f45'; c.fillRect(0, 660, W, 14);
  roda(anda, 1, 190, (x, i) => { caminho(c, [[x, 700 + 60 * acaso(i)], [x + 120, 700 + 60 * acaso(i)]]); pinta(c, null, 8, '#cf9c50'); });
  roda(anda, 0.7, 900, x => papelPicado(c, x, x + 900, 70, 74, t, 1.25, 1));
  roda(anda, 0.8, 1020, (x, i) => cacto(c, x + 560, 712, 1.5, i % 2 === 0));
  const g = fuga(c, l, '#ffeec8', { rubor: 0.8, pupila: 7 });
  fogo(c, g.cx + 14, g.cy + 74, 430 + 60 * sen(t * 26), t, 0.92);
  linhas(c, t);
  for (let i = 0; i < 4; i++) { const a = faixa(l, 0.14 + i * 0.16, 0.26 + i * 0.16); if (a > 0) brado(c, '¡AY!', g.x - 330 - i * 190, 520 - (i % 2) * 84, 118 - i * 8, -0.07, i % 2 ? '#ff7fa8' : '#ffd35c', passa(a) * (1 - 0.5 * faixa(l, 1.15, 1.5))); }
}
function corte6(c, t) {   // o título
  const l = t - C6;
  c.fillStyle = '#fff1d0'; c.fillRect(0, 0, W, H);
  c.save(); c.translate(800, 420); c.rotate(l * 0.05);
  for (let i = 0; i < 24; i++) { c.rotate(pi / 12); caminho(c, [[0, 0], [-92, -1200], [92, -1200]], true); c.fillStyle = i % 2 ? '#ffd98a' : '#fff1d0'; c.globalAlpha = 0.85 * sai(faixa(l, 0, 0.3)); c.fill(); } c.restore(); c.globalAlpha = 1;
  const d = 160 * (1 - sai(faixa(l, 0, 0.4)));
  papelPicado(c, -40, 560, 8 - d, 46, t, 1.15, 0); papelPicado(c, 540, 1080, 8 - d, 40, t, 1.15, 2); papelPicado(c, 1060, 1660, 8 - d, 46, t, 1.15, 5);
  // sarape no rodapé
  const y = 836 + 90 * (1 - sai(faixa(l, 0.05, 0.45))), lis = ['#e8407f', '#f6a81c', '#fff1d0', '#12a99f', '#7d4bb0', '#e5533d'];
  lis.forEach((cor, i) => { c.fillStyle = cor; c.fillRect(0, y + i * 15, W, 15); });
  c.beginPath(); for (let i = 0; i <= 64; i++) c[i ? 'lineTo' : 'moveTo'](i * 25, y - (i % 2 ? 16 : 0)); c.lineTo(W, y + 4); c.lineTo(0, y + 4); c.fillStyle = '#e8407f'; c.fill();
  frase(c, '¡Bienvenidos!', 800, 232, 84, '#0f8f88', suave(faixa(l, 0.6, 1.0)));
  const w = letreiro(c, 'México', 800, 440, 280, ['#e8407f', '#12a99f', '#f6a81c', '#7d4bb0', '#e5533d', '#3f9b4b'], l, 0.12);
  const s = faixa(l, 0.95, 1.2);   // o sombrero cai na última letra
  if (s > 0) sombrero(c, 800 + w / 2 - 74, mix(-60, 372, s * s) - 22 * Math.max(0, sen(faixa(l, 1.2, 1.38) * pi)), 0.62, 0.16);
  frase(c, 'Bem-vindo ao México', estreita() ? 730 : 750, 664, estreita() ? 78 : 88, '#4a2018', suave(faixa(l, 0.75, 1.35)));
  carimbo(c, 1370, 540, faixa(l, 1.4, 1.55), '#d63a34', '#fff1d0');
  confete(c, 300, 760, l - 0.3 > 0 ? l - 0.3 : 0, l > 0.3 ? 30 : 0, CORES, 0.9);
  espia(c, l, 1.0, 1.15, k => sombrero(k, 0, -72, 0.86, 0.04, '#12a99f'));
}

// ───────── Música: um huapango curtinho em Sol, com violões, trompetes em terças e chocalho ─────────
function musica({ violao, acorde, trompete, taiko, sopro, sino, madeira, marimba, escorrega, chocalho }) {
  const G = [43, 50, 55, 59, 62, 67], D = [50, 57, 60, 66, 69], C = [48, 55, 60, 64, 67], dupla = (t, m, dur, v = 0.13) => { trompete(t, m, dur, v); trompete(t, m - (m % 12 === 2 || m % 12 === 9 ? 3 : 4), dur, v * 0.7); };
  [55, 59, 62, 67, 71, 74, 79].forEach((m, i) => violao(0.08 + i * 0.1 + (i > 3 ? 0.2 : 0), m, 0.42));
  taiko(POUSO, 0.9, 74); acorde(POUSO, G, 0.36); chocalho(POUSO, 0.2);
  dupla(1.5, 74, 0.13); dupla(1.65, 76, 0.13); dupla(1.8, 78, 0.13); dupla(1.95, 79, 0.34);
  // os olhos na piñata: um compasso de balanço
  [0, 0.17, 0.34, 0.51, 0.68].forEach((d, i) => { (i % 3 ? acorde(C2 + d, [62, 66, 69], 0.2, 0.006) : violao(C2 + d, 50, 0.5)); chocalho(C2 + d, i % 3 ? 0.07 : 0.13); });
  sino(C2 + 0.95, 1760, 0.12, 1.2); acorde(C2 + 0.95, [54, 60, 63, 69], 0.26, 0.05);
  [3.78, 3.92, 4.04, 4.14, 4.22, 4.29, 4.35].forEach((t, i) => taiko(t, 0.24 + i * 0.07, 96));
  taiko(BATE, 1, 58); sopro(BATE, 0.3, 0.55, 'lowpass', 3000, 300); acorde(BATE, G, 0.4, 0.004); dupla(BATE + 0.02, 79, 0.4, 0.16);
  [91, 88, 86, 83, 79, 86, 83, 81, 79, 76, 74, 71].forEach((m, i) => marimba(BATE + 0.12 + i * 0.05, m, 0.17, 0.3));   // os doces na mesa
  violao(5.2, 57, 0.4); violao(5.34, 58, 0.4); violao(5.48, 59, 0.4); violao(5.62, 60, 0.42);
  for (let i = 0; i < 4; i++) madeira(5.75 + i * 0.065, 0.3);
  escorrega(5.96, 260, 1500, FOGO - 5.96, 0.1, 'triangle');
  taiko(FOGO, 1, 60); sopro(FOGO, 0.8, 0.5, 'bandpass', 900, 260); dupla(FOGO, 82, 0.3, 0.15); dupla(FOGO + 0.3, 81, 0.13, 0.14); dupla(FOGO + 0.44, 78, 0.36, 0.15); acorde(FOGO, D, 0.36, 0.008); acorde(FOGO + 0.44, D, 0.3, 0.008);
  // a corrida, em 6/8
  const P = 0.09, mel = [79, 78, 79, 81, 79, 76, 74, 76, 78, 79, 81, 83, 84, 83, 81, 79];
  mel.forEach((m, i) => { const t = C5 + i * P, a = i % 6; if (a === 0) { taiko(t, 0.75); violao(t, i < 6 ? 43 : i < 12 ? 50 : 48, 0.55); } else if (a === 2 || a === 4) acorde(t, i < 6 ? [59, 62, 67] : i < 12 ? [57, 60, 66] : [60, 64, 67], 0.24, 0.004); if (a === 3) taiko(t, 0.35, 104); chocalho(t, i % 3 ? 0.06 : 0.13); trompete(t, m, i === 15 ? 0.14 : 0.085, 0.11); });
  // o título
  taiko(C6, 1, 56); sopro(C6, 1.2, 0.14, 'highpass', 4600); acorde(C6, G, 0.4, 0.02);
  [0.12, 0.175, 0.23, 0.285, 0.34, 0.395].forEach((d, i) => marimba(C6 + d + 0.2, [67, 71, 74, 79, 83, 86][i], 0.22, 0.4));
  dupla(C6 + 0.66, 74, 0.14, 0.14); dupla(C6 + 0.82, 74, 0.09, 0.13); dupla(C6 + 0.94, 76, 0.14, 0.14); dupla(C6 + 1.1, 78, 0.14, 0.14); dupla(C6 + 1.26, 79, 0.62, 0.17); acorde(C6 + 0.66, D, 0.28); acorde(C6 + 1.26, G, 0.4, 0.012);
  taiko(C6 + 1.26, 0.8); taiko(C6 + 1.46, 0.6, 80); madeira(C6 + 1.46, 0.45);
  acorde(C6 + 1.76, D, 0.34, 0.006); taiko(C6 + 1.76, 0.6); acorde(C6 + 1.94, G, 0.44, 0.006); taiko(C6 + 1.94, 0.95, 62); chocalho(C6 + 1.94, 0.24);
}

export default {
  duracao: FIM, titulo: C6, preparar, musica,
  cortes: [[C2, corte1], [C3, corte2], [C4, corte3], [C5, corte4], [C6, corte5], [FIM, corte6]],
  aria: 'Abertura do México: o gato Jorge sobe na mesa da festa, estoura a piñata, morde uma pimenta, cospe fogo e sai correndo. Bem-vindo ao México.',
  entrar: ['¡Hola!', 'Entrar no México', 'es']
};
