// Abertura do Fundo do mar: o Jorge afunda com um aquário na cabeça, cobiça uma pérola, quase perde a pata na concha,
// cutuca um polvo, leva tinta e foge nadando com o polvo atrás. Desenho e música feitos aqui.
import { emPe, suave, tubo, estouro, sentado } from '../abertura.js?v=75';
import { W, H, TRACO, pi, sen, cos, lim, mix, faixa, sai, passa, acaso, caminho, pinta, elipse, gato, galope, camera, nova, desfocar, degrade, brado, letreiro, lado, espia, frase, carimbo, deFrente, fundoDePerto, brilho, roda, linhas } from './cena.js?v=75';

const C2 = 2.3, C3 = 3.7, C4 = 5.1, C5 = 7.1, C6 = 8.6, FIM = 10.9;
const POUSO = 1.4, FECHA = 4.4, TINTA = 6.0, CHAO = 690;

// ───────── Bichos e coisas ─────────

function aquario(c) {   // o capacete: um aquário redondo com aro de latão (nas medidas da cabeça)
  elipse(c, 0, -34, 170, 168); c.fillStyle = 'rgba(200,244,255,.20)'; c.fill(); c.lineWidth = 15; c.strokeStyle = TRACO; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#d8f6ff'; c.stroke();
  caminho(c, [[-128, -78], [-108, -146, -48, -172]]); pinta(c, null, 15, 'rgba(255,255,255,.85)'); elipse(c, -140, -42, 7, 11); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill();
  caminho(c, [[132, 20], [112, 74, 72, 100]]); pinta(c, null, 9, 'rgba(255,255,255,.5)');
  caminho(c, [[-112, 100], [0, 146, 112, 100], [122, 126], [0, 176, -122, 126]], true); pinta(c, '#e0a63e', 8);
  for (const [a, b] of [[-84, 126], [-44, 142], [0, 147], [44, 142], [84, 126]]) { elipse(c, a, b, 6, 6); c.fillStyle = '#fff0b8'; c.fill(); }
}
const comAquario = o => Object.assign({ sobre: aquario }, o);
export function bolha(c, x, y, r) {
  elipse(c, x, y, r, r); c.fillStyle = 'rgba(220,250,255,.28)'; c.fill(); c.lineWidth = Math.max(2, r * 0.13); c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke();
  c.beginPath(); c.arc(x, y, r * 0.62, pi * 1.05, pi * 1.5); c.lineCap = 'round'; c.stroke();
}
function bolhas(c, t, n, sem = 0, vel = 130, base = H + 60) {
  for (let i = 0; i < n; i++) { const v = 0.6 + acaso(i + sem), y = base - ((acaso(i * 3 + sem) * 1100 + t * vel * v) % 1100), x = acaso(i * 7 + sem) * W + 22 * sen(t * 2.4 * v + i); bolha(c, x, y, 6 + 18 * acaso(i * 5 + sem)); }
}
function peixe(c, x, y, s, t, cores = ['#ff9a3d', '#fff4dc'], vira = 1) {
  c.save(); c.translate(x, y); c.scale(s * vira, s);
  const r = 16 * sen(t * 14);
  caminho(c, [[-44, 0], [-92, -40 + r, -96, -34 + r], [-78, r * 0.5, -96, 38 + r], [-90, 40 + r, -44, 0]], true); pinta(c, cores[0], 6);
  caminho(c, [[-16, -34], [4, -66, 34, -40], [20, -26]], true); pinta(c, cores[0], 6);
  elipse(c, 0, 0, 62, 40); pinta(c, cores[0], 7); c.save(); elipse(c, 0, 0, 59, 37); c.clip(); c.fillStyle = cores[1]; c.fillRect(-24, -50, 17, 100); c.fillRect(14, -50, 13, 100); c.restore();
  caminho(c, [[-4, 6], [-24, 26 + r * 0.4, -30, 12], [-20, 0, -4, 6]], true); pinta(c, cores[1], 5);
  elipse(c, 39, -8, 12, 13); pinta(c, '#fff', 4); elipse(c, 42, -7, 6, 8); c.fillStyle = '#1a1018'; c.fill(); c.restore();
}
// Concha gigante, de frente. abre: 0 fechada, 1 aberta. brava: 0 a 1
function concha(c, x, y, s, abre, brava = 0, treme = 0) {
  c.save(); c.translate(x + treme, y); c.scale(s, s);
  const leque = (sinal, cor, cor2) => {   // meia concha com gomos; a borda ondulada fica em y = 0
    const borda = () => { c.beginPath(); c.moveTo(-190, 0); for (let i = 0; i < 7; i++) { const a = -190 + i * 380 / 7, b = a + 380 / 7; c.quadraticCurveTo((a + b) / 2, sinal * -30, b, 0); } c.bezierCurveTo(196, sinal * 96, 96, sinal * 142, 0, sinal * 142); c.bezierCurveTo(-96, sinal * 142, -196, sinal * 96, -190, 0); c.closePath(); };
    borda(); pinta(c, cor, 9); c.save(); borda(); c.clip();
    for (let i = 1; i < 7; i++) { const a = -190 + i * 380 / 7; caminho(c, [[a, 0], [a * 0.86, sinal * 80, a * 0.3, sinal * 146]]); pinta(c, null, 8, cor2); }
    c.fillStyle = 'rgba(255,255,255,.26)'; elipse(c, -90, sinal * 40, 26, 44, sinal * 0.5); c.fill(); c.restore(); borda(); pinta(c, null, 9);
  };
  const alt = abre * 168;
  if (abre > 0.04) {   // por dentro: escuro, o manto ondulado e a pérola
    caminho(c, [[-184, -40], [-176, -40 - alt * 0.9], [0, -60 - alt * 1.15, 176, -40 - alt * 0.9], [184, -40]], true); pinta(c, '#5a2450', 8);
    c.beginPath(); c.moveTo(-178, -30); for (let i = 0; i < 9; i++) { const a = -178 + i * 356 / 9; c.quadraticCurveTo(a + 20, -86 - 14 * (i % 2) , a + 356 / 9, -44); } c.lineTo(178, -20); c.lineTo(-178, -20); c.closePath(); pinta(c, '#e07ab8', 6);
    if (abre > 0.3) {
      const g = c.createRadialGradient(0, -98, 10, 0, -98, 150); g.addColorStop(0, 'rgba(255,250,230,.8)'); g.addColorStop(1, 'rgba(255,250,230,0)'); c.fillStyle = g; c.fillRect(-160, -250, 320, 300);
      elipse(c, 0, -98, 46, 46); pinta(c, '#fff3f8', 6); elipse(c, 8, -88, 33, 33); c.fillStyle = 'rgba(214,190,238,.5)'; c.fill(); elipse(c, -15, -115, 12, 9); c.fillStyle = '#fff'; c.fill();
    }
  }
  c.save(); c.translate(0, -142 + 100); leque(1, '#8f6fd8', '#6a4fb4'); c.restore();
  c.save(); c.translate(0, -44 - alt); c.rotate(-0.02 * abre); leque(-1, '#a98af0', '#7d5fcb');
  for (const l of [-1, 1]) {   // olhinhos em cima
    elipse(c, l * 52, -78, 25, 28); pinta(c, '#fff', 6); elipse(c, l * 52 - 9, -72, 10, 14); c.fillStyle = '#1a1018'; c.fill();
    caminho(c, [[l * 84, -112 - 4 * brava], [l * 52, -112 + 6 * brava, l * 24, -110 + 30 * brava]]); pinta(c, null, 13);
  }
  c.restore(); c.restore();
}
function polvo(c, x, y, s, t, o = {}) {   // humor: 0 dormindo, 1 bravo
  const h = o.humor || 0, nada = o.nada || 0;
  c.save(); c.translate(x, y); c.rotate(o.gira || 0); c.scale(s, s);
  for (let i = 0; i < 6; i++) {
    const l = i < 3 ? -1 : 1, k = i % 3, b = sen(t * (3 + 6 * nada) + i * 1.4) * 18;
    const pts = nada ? [[l * (20 + k * 26), 40], [l * (40 + k * 40) - 90, 120 + b, -170 - k * 36, 60 + l * (24 + k * 34) + b * 1.6]] : [[l * (24 + k * 34), 40], [l * (70 + k * 52), 128 + b * 0.4, l * (112 + k * 58), 84 - k * 10 + b]];
    tubo(c, pts, 40 - k * 3, k % 2 ? '#e0567c' : '#f06a8c');
  }
  caminho(c, [[-104, 56], [-138, -30, -128, -130], [-108, -222, 0, -226], [108, -222, 128, -130], [138, -30, 104, 56], [50, 92, 0, 88], [-50, 92, -104, 56]], true); pinta(c, '#ff7b9a', 10);
  c.save(); c.clip(); c.globalAlpha = 0.5; elipse(c, 64, 60, 130, 110); c.fillStyle = '#d8486e'; c.fill(); c.globalAlpha = 1; for (const [a, b, r] of [[-66, -160, 17], [-36, -190, 11], [-88, -120, 9]]) { elipse(c, a, b, r, r); c.fillStyle = '#ffc0cf'; c.fill(); } c.restore();
  if (h < 0.2) for (const l of [-1, 1]) { caminho(c, [[l * 46 - 26, -40], [l * 46, -22, l * 46 + 26, -40]]); pinta(c, null, 9); }
  else for (const l of [-1, 1]) {
    elipse(c, l * 46, -44, 31, 34); pinta(c, '#ffe88a', 7); elipse(c, l * 46 + (o.olha || -8), -40, 13, 17); c.fillStyle = '#1a1018'; c.fill(); elipse(c, l * 46 + (o.olha || -8) - 5, -47, 4, 5); c.fillStyle = '#fff'; c.fill();
    caminho(c, [[l * 86, -92], [l * 50, -88 + 8 * h, l * 14, -62]]); pinta(c, null, 15);
  }
  if (h < 0.2) { elipse(c, 0, 16, 15, 12); pinta(c, '#a83a5a', 6); } else { caminho(c, [[-26, 26], [0, 4, 26, 26]]); pinta(c, null, 9); }
  c.restore();
}

// ───────── Paisagem ─────────

function alga(c, x, y, h, t, cor, larg = 26) {
  const n = 7, pts = [[x, y]];
  for (let i = 1; i <= n; i++) pts.push([x + sen(t * 1.6 + i * 0.7 + x) * i * 5, y - h * i / n]);
  c.beginPath(); c.moveTo(x - larg / 2, y); pts.forEach(([a, b], i) => c.lineTo(a - larg / 2 * (1 - i / n), b)); for (let i = n; i >= 0; i--) c.lineTo(pts[i][0] + larg / 2 * (1 - i / n), pts[i][1]); c.closePath(); pinta(c, cor, 6);
  for (let i = 1; i < n; i++) { const l = i % 2 ? 1 : -1; elipse(c, pts[i][0] + l * 26, pts[i][1] - 8, 30, 11, l * -0.5); pinta(c, cor, 5); }
}
function coral(c, x, y, s, cor, tipo) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (tipo === 0) for (const p of [[[0, 10], [0, -170]], [[0, -40], [-70, -60, -74, -150]], [[0, -70], [66, -80, 70, -190]], [[-60, -90], [-110, -100, -116, -150]], [[62, -120], [110, -130, 112, -170]]]) tubo(c, p, 30, cor, 6);
  else if (tipo === 1) { for (let i = -3; i <= 3; i++) { const a = i * 0.26; caminho(c, [[0, 0], [sen(a) * 110, -cos(a) * 110, sen(a * 1.15) * 190, -cos(a * 1.15) * 190]]); pinta(c, null, 40); } for (let i = -3; i <= 3; i++) { const a = i * 0.26; caminho(c, [[0, 0], [sen(a) * 110, -cos(a) * 110, sen(a * 1.15) * 190, -cos(a * 1.15) * 190]]); pinta(c, null, 27, cor); } }
  else { for (const [a, b, r] of [[-60, -36, 48], [58, -40, 52], [0, -76, 66]]) { elipse(c, a, b, r, r * 0.92); pinta(c, cor, 6); for (let i = 0; i < 4; i++) { caminho(c, [[a - r * 0.6 + i * r * 0.36, b - r * 0.3], [a - r * 0.4 + i * r * 0.3, b, a - r * 0.55 + i * r * 0.36, b + r * 0.35]]); pinta(c, null, 5, 'rgba(255,255,255,.45)'); } } }
  c.restore();
}
function navio(c, x, y, s) {   // naufrágio, só a silhueta ao longe
  c.save(); c.translate(x, y); c.rotate(-0.14); c.scale(s, s); c.fillStyle = '#1d7894';
  caminho(c, [[-300, -150], [-270, -20, -160, 20], [200, 20], [290, -40, 320, -170], [240, -130], [-200, -110], [-230, -180]], true); c.fill();
  c.fillRect(-90, -420, 18, 320); c.fillRect(90, -360, 16, 260); c.save(); c.translate(-80, -330); c.rotate(0.12); c.fillRect(-90, 0, 200, 12); c.restore();
  caminho(c, [[-70, -318], [20, -260, 40, -160], [-60, -190]], true); c.globalAlpha = 0.6; c.fill(); c.globalAlpha = 1; c.fillStyle = '#4fb6c8'; for (const a of [-160, -70, 20, 110]) { elipse(c, a, -58, 15, 15); c.fill(); }
  c.restore();
}
function feixes(c, t, forca = 1) {   // a luz que desce da superfície
  for (let i = 0; i < 7; i++) { const x = 120 + i * 230 + 40 * sen(t * 0.7 + i), w = 40 + 50 * acaso(i); c.globalAlpha = (0.10 + 0.07 * sen(t * 1.3 + i * 2)) * forca; caminho(c, [[x, -20], [x + w, -20], [x + w - 190, 760], [x - 300, 760]], true); c.fillStyle = '#f0ffe8'; c.fill(); } c.globalAlpha = 1;
}
let paisagem = null, desfocada = null;
function preparar() {
  if (paisagem) return;
  paisagem = nova(W, H);
  const c = paisagem.getContext('2d');
  degrade(c, 0, 760, [[0, '#a5f1ea'], [0.22, '#4fcfdc'], [0.62, '#1f8fb8'], [1, '#17688f']]);
  for (let i = 0; i < 9; i++) { elipse(c, 90 + i * 190, 6 + 10 * (i % 2), 130, 18); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill(); }
  for (const [y, cor, a, f] of [[560, '#2a86a6', 46, 0], [628, '#24789a', 34, 2]]) { c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 20) c.lineTo(x, y - a * sen(x * 0.0052 + f) - a * 0.5 * sen(x * 0.016 + f * 2)); c.lineTo(W, H); c.fillStyle = cor; c.fill(); if (!f) navio(c, 1130, 590, 0.86); }
  for (const [x, s, k] of [[330, 0.8, 0], [520, 0.7, 1], [1410, 0.9, 1], [760, 0.5, 2]]) { c.globalAlpha = 0.5; coral(c, x, 660, s, '#3f9fb4', k); c.globalAlpha = 1; }
  desfocada = nova(W, H); const d = desfocada.getContext('2d'); d.drawImage(paisagem, 0, 0); coral(d, 200, 740, 1.3, '#ff7f8f', 0); coral(d, 1420, 740, 1.4, '#ffb04a', 1); desfocada = desfocar(desfocada);
}
function areia(c, y = CHAO, frente = true) {
  c.beginPath(); c.moveTo(-200, 1100); for (let x = -200; x <= W + 200; x += 20) c.lineTo(x, y - 14 * sen(x * 0.007 + 1) - 5 * sen(x * 0.023)); c.lineTo(W + 200, 1100); c.closePath(); pinta(c, '#f0d6a0', 8, '#b8895a');
  for (let i = 0; i < 26; i++) { const x = -160 + acaso(i) * 1900, yy = y + 40 + acaso(i + 30) * 200; caminho(c, [[x, yy], [x + 40, yy - 12, x + 90, yy]]); pinta(c, null, 6, '#d9b67c'); }
  if (!frente) return;
  for (const [x, yy, cor] of [[330, y + 84, '#ff8a4a'], [1240, y + 110, '#ff6f91']]) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * pi * 2 - pi / 2, r = i % 2 ? 17 : 42; c[i ? 'lineTo' : 'moveTo'](x + cos(a) * r, yy + sen(a) * r * 0.62); } c.closePath(); pinta(c, cor, 6); }
}
function nuvemDeAreia(c, x, y, v) { for (const l of [-1, 1]) for (let i = 0; i < 4; i++) { c.globalAlpha = 1 - v; elipse(c, x + l * (60 + 170 * v + i * 26), y - 10 - i * 26 * v, 30 + 30 * v - i * 5, 22 + 22 * v - i * 4); pinta(c, '#fbe9c0', 4, '#b8895a'); } c.globalAlpha = 1; }

// ───────── Os cortes ─────────

function corte1(c, t) {   // afundando devagarinho
  const k = suave(faixa(t, 0, C2));
  c.drawImage(paisagem, -40 * k, -50 * k, W + 80 * k, H + 70 * k); feixes(c, t);
  camera(c, mix(0.94, 1.08, k), mix(800, 790, k), mix(430, 480, k), 0, t, () => {
    for (let i = 0; i < 6; i++) peixe(c, 1700 - t * 190 - i * 96, 210 + 34 * sen(i * 2 + t * 2) + i * 14, 0.42, t + i, i % 2 ? ['#ffd84d', '#fff'] : ['#ff7f9a', '#fff4dc'], -1);
    alga(c, 60, 760, 420, t, '#3fae7a'); alga(c, 150, 770, 300, t, '#2f8f6a'); alga(c, 1500, 770, 440, t, '#3fae7a');
    coral(c, 270, 720, 1.05, '#ff7f8f', 0); coral(c, 1380, 720, 1.05, '#ffb04a', 1); coral(c, 760, 706, 0.5, '#c98af0', 2);
    areia(c);
    concha(c, 1060, CHAO + 26, 0.8, 0.5 * suave(faixa(t, 1.7, 2.1)) + 0.03);
    if (t < POUSO) {
      const j = faixa(t, 0.05, POUSO), y = mix(-260, CHAO, Math.pow(j, 0.9)), x = 540 + 46 * sen(j * 7);
      for (let i = 0; i < 12; i++) bolha(c, x + 60 + 60 * sen(i * 2.3 + t * 3), y - 330 - i * 58 * j, 9 + 14 * acaso(i));
      gato(c, x, y, 0.92, Object.assign(galope(1.2 + sen(t * 6) * 0.5), { gira: 0.16 * sen(t * 5) }), comAquario({ olhar: [0.3, 0.9], boca: 'aberta', pupila: 18, orelha: 0.3 }));
    } else {
      const a = 1 - passa(faixa(t, POUSO, POUSO + 0.5)), v = sai(faixa(t, POUSO, POUSO + 0.8));
      if (v < 1) nuvemDeAreia(c, 545, CHAO, v);
      gato(c, 540, CHAO, 0.92, sentado(t * 0.7, { ey: 1 - 0.2 * a, ex: 1 + 0.12 * a }), comAquario({ olhar: [1.1 * suave(faixa(t, 1.8, 1.98)), 0.2], palpebra: t > 1.6 && t < 1.7 ? 1 : 0 }));
      for (let i = 0; i < 3; i++) bolha(c, 660 + 16 * sen(t * 4 + i * 2), 330 - (t - POUSO) * 240 - i * 54, 10 + i * 5);
    }
  });
  bolhas(c, t, 16);
  if (t < POUSO + 0.6 && t > POUSO) brado(c, 'GLUB!', lado(330, 215), 400, 118, -0.08, '#8fe8f4', passa(faixa(t, POUSO, POUSO + 0.2)));
}
function corte2(c, t) {   // um peixe passa; atrás dele, um brilho
  const l = t - C2, mau = suave(faixa(l, 0.8, 0.98)), px = mix(-300, 1950, faixa(l, 0.0, 0.8));
  fundoDePerto(c, t, '#d8fff4', mau > 0.5 ? '#6a3fb0' : '#2aa3c4', mau > 0.5 ? 'rgba(40,14,80,.5)' : 'rgba(255,255,255,.5)');
  camera(c, mix(0.9, 1.0, sai(faixa(l, 0, 1.4))), 800, 450, 0, t, () => {
    deFrente(c, comAquario({ olhar: [mix(lim((px - 800) / 480, -1.25, 1.25), 1.2, mau), mix(0.3, 0.4, mau)], palpebra: 0.42 * mau, boca: mau > 0.5 ? 'sorriso' : 'neutra', pupila: mix(16, 8, mau), bravo: mau, gira: 0.05 * mau }), 500);
    if (mau > 0) for (const x of [672, 958]) { c.globalAlpha = mau; elipse(c, x, 486, 17, 17); c.fillStyle = '#fff'; c.fill(); c.globalAlpha = 1; }   // a pérola nos olhos
    brilho(c, 1010, 370, 130 * sen(faixa(l, 0.95, 1.32) * pi), l * 1.2);
    for (let i = 0; i < 5; i++) bolha(c, 1290 + 20 * sen(t * 5 + i * 2), 780 - ((l * 420 + i * 170) % 850), 14 + i * 4);
  });
  peixe(c, px, 560 + 26 * sen(l * 9), 2.3, t);
  if (l > 0.95) brado(c, 'PLIM!', lado(320, 245), emPe ? 130 : 180, 140, -0.07, '#fff6c8', passa(faixa(l, 0.95, 1.12)));
}
function corte3(c, t) {   // a pata, a pérola, a concha
  const dep = t - FECHA, bate = Math.pow(faixa(t, FECHA - 0.09, FECHA), 2), chega = suave(faixa(t, C3 + 0.08, FECHA - 0.2)), foge = sai(faixa(t, FECHA - 0.1, FECHA + 0.05)), S = 0.92;
  c.drawImage(desfocada, -60, -80, W + 120, H + 160); feixes(c, t, 0.8);
  camera(c, mix(1.5, 1.62, faixa(t, C3, C4)), 830, 500, dep > 0 ? 40 * Math.max(0, 1 - dep / 0.32) : 0, t, () => {
    areia(c, CHAO, false);
    if (dep > 0 && dep < 0.4) estouro(c, 1070, 610, 300 * sai(faixa(dep, 0, 0.14)), 15, '#ffe27a', Math.floor(t * 12));
    concha(c, 1070, CHAO + 28, 1.02, Math.max(0.0, 1 - bate), suave(faixa(t, 4.15, 4.3)), dep > 0 ? 12 * sen(dep * 60) * Math.max(0, 1 - dep * 3) : 0);
    if (dep > 0) for (let i = 0; i < 12; i++) bolha(c, 1070 + (acaso(i) - 0.5) * (300 + 500 * dep), 560 - dep * (300 + 500 * acaso(i + 5)), 8 + 16 * acaso(i + 9));
    const ax = mix(mix(650, 1000, chega), 742, foge), ay = mix(mix(610, 606, chega), 560, foge);
    gato(c, 560, CHAO, S, sentado(t, { pata: [(ax - 560) / S, (ay - CHAO) / S], jp: [(ax - 560) / S / 2 + 20, Math.min(-120, (ay - CHAO) / S * 0.8)], ex: dep > 0 ? 1 - 0.06 * Math.max(0, 1 - dep * 3) : 1 }),
      comAquario({ olhar: [1.1, dep > 0 ? 0.4 : 0.1], palpebra: dep > -0.05 ? 0 : 0.35, boca: dep > -0.05 ? 'aberta' : 'sorriso', bravo: dep > -0.05 ? 0 : 1, pupila: dep > -0.05 ? 7 : 12, orelha: dep > 0 ? 0.6 : 0 }));
  });
  if (dep > 0) brado(c, 'CLAC!', emPe ? 1000 : 1130, 190, emPe ? 180 : 210, 0.07, '#b58cff', passa(faixa(dep, 0, 0.14)));
  if (dep > 0 && dep < 0.06) { c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(0, 0, W, H); }
}
function olhosNoEscuro(c, x, y, s, cor, dx, fecha) {
  for (const l of [-1, 1]) {
    c.save(); c.translate(x + l * 74 * s, y); c.scale(s, s * Math.max(0.06, 1 - fecha)); elipse(c, 0, 0, 50, 54); c.fillStyle = cor; c.fill(); elipse(c, dx, 4, 19, 34); c.fillStyle = '#0b0712'; c.fill(); elipse(c, dx - 13, -16, 11, 13); c.fillStyle = '#fff'; c.fill(); c.restore();
  }
}
function corte4(c, t) {   // cutuca o polvo que dormia
  const dep = t - TINTA, toque = Math.max(0, sen(faixa(t, 5.25, 5.42) * pi)) + Math.max(0, sen(faixa(t, 5.48, 5.65) * pi)), acorda = suave(faixa(t, 5.68, 5.8)), S = 0.92;
  const ESCURO = TINTA + 0.24;
  if (t < ESCURO) {
    c.drawImage(desfocada, -160, -120, W + 320, H + 240); feixes(c, t, 0.8);
    camera(c, mix(1.55, 1.68, faixa(t, C4, TINTA)), 920, 500, dep > 0 ? 40 : 0, t, () => {
      areia(c, CHAO, false);
      polvo(c, 1130 + 6 * toque, CHAO - 74 - 10 * acorda, 0.92 * (1 + 0.09 * acorda + 0.14 * faixa(t, 5.86, TINTA)), t, { humor: acorda, olha: -14 });
      const px = mix(mix(948, 1008, Math.min(1, toque)), 880, acorda), py = mix(570, 590, acorda);
      gato(c, 720, CHAO, S, sentado(t, { pata: [(px - 720) / S, (py - CHAO) / S], jp: [130, -140] }), comAquario({ olhar: [1.2, acorda ? 0 : 0.2], palpebra: acorda > 0.5 ? 0 : 0.34, boca: acorda > 0.5 ? 'neutra' : 'sorriso', pupila: acorda > 0.5 ? 7 : 12, bravo: acorda > 0.5 ? 0 : 0.8, suor: false }));
      if (!acorda) for (let i = 0; i < 3; i++) { const v = (t * 0.9 + i / 3) % 1; c.globalAlpha = 1 - v; brado(c, 'z', 1230 + 70 * v, 420 - 130 * v, 40 + 26 * v, 0.1, '#fff'); c.globalAlpha = 1; }
      if (dep > 0) for (let i = 0; i < 26; i++) { const a = pi + (acaso(i) - 0.5) * 2.2, r = sai(lim(dep / 0.24)) * (260 + 720 * acaso(i + 8)); elipse(c, 1060 + cos(a) * r, 570 + sen(a) * r * 0.8, 60 + 210 * dep * 4 * acaso(i + 3), 56 + 200 * dep * 4 * acaso(i + 4)); c.fillStyle = i % 3 ? '#1a1030' : '#2c1a4a'; c.fill(); }
    });
    for (const [a, b, x] of [[5.28, 5.46, 1100], [5.5, 5.68, 1220]]) if (t > a && t < b) brado(c, 'toc', x, 200, 92, -0.06, '#fff', passa(faixa(t, a, a + 0.1)));
    if (acorda > 0 && dep < 0) brado(c, '!', emPe ? 1240 : 1330, 210, 170, 0.08, '#ff5a7a', passa(acorda));
    return;
  }
  // Tudo preto. Dois olhos verdes. E mais dois.
  const l = t - ESCURO;
  c.fillStyle = '#120a22'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 16; i++) { const a = i / 16 * pi * 2 + t * 0.4; elipse(c, 800 + cos(a) * (820 + 60 * sen(t * 2 + i)), 450 + sen(a) * 480, 190, 150); c.fillStyle = i % 2 ? '#21143c' : '#1a1030'; c.fill(); }
  if (l < 0.34) brado(c, 'SPLUFT!', 800, 330, emPe ? 190 : 230, -0.04, '#b58cff', passa(lim(l / 0.12 + 0.4)));
  else {
    const pisca = v => (v > 0 && v < 0.1 ? sen(v / 0.1 * pi) : 0);
    olhosNoEscuro(c, 600, 470, 1, '#b6e65a', l > 0.62 ? 22 : 0, Math.max(1 - faixa(l, 0.34, 0.4), pisca(l - 0.5), pisca(l - 0.6)));
    if (l > 0.56) { olhosNoEscuro(c, 1030, 430, 1.1, '#ffe88a', -22, 1 - faixa(l, 0.56, 0.62)); for (const s of [-1, 1]) { caminho(c, [[1030 + s * 130, 356], [1030 + s * 80, 362, 1030 + s * 24, 402]]); pinta(c, null, 17, '#3a2560'); } }
    if (l > 0.66) brado(c, '...', 800, 240, 130, 0, '#fff', passa(faixa(l, 0.66, 0.76)));
  }
}
function baleia(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.rotate(0.03 * sen(t * 2)); c.scale(s, s); c.fillStyle = '#23789c';
  caminho(c, [[-520, -40], [-300, -220, 120, -210], [460, -200, 520, -20], [500, 120, 200, 140], [-120, 160, -400, 30], [-560, 60, -650, 150], [-660, 40, -620, -20], [-690, -80, -700, -180], [-590, -150, -520, -40]], true); c.fill();
  caminho(c, [[500, 30], [380, 150, 160, 141], [330, 60, 500, 30]], true); c.fillStyle = '#5fb4cc'; c.fill();
  caminho(c, [[40, 110], [-30, 250, -130, 250], [-110, 170, -60, 100]], true); c.fillStyle = '#1d6a8c'; c.fill();
  elipse(c, 350, -20, 15, 17); c.fillStyle = '#0f3a50'; c.fill(); caminho(c, [[506, 28], [440, 44, 396, 14]]); pinta(c, null, 9, '#0f3a50'); c.restore();
}
function corte5(c, t) {   // nadando para salvar o pelo
  const l = t - C5, anda = l * 1400;
  degrade(c, 0, 820, [[0, '#8fe9e6'], [0.3, '#3fbcd0'], [1, '#17688f']]); feixes(c, t, 1.2);
  baleia(c, 1180 - l * 260, 300, 0.92, t);
  roda(anda, 0.3, 420, (x, i) => { c.globalAlpha = 0.55; coral(c, x + 180, 760, 1.1, '#2f8fab', ((i % 3) + 3) % 3); c.globalAlpha = 1; });
  areia(c, 770, false);
  roda(anda, 0.62, 340, (x, i) => { const k = ((i % 4) + 4) % 4; if (k === 3) alga(c, x + 150, 830, 560, t, '#2f8f6a', 34); else coral(c, x + 150, 806, 1.15, ['#ff7f8f', '#ffb04a', '#c98af0'][k], k); });
  const x = l < 1.05 ? mix(-300, 850, passa(faixa(l, 0, 0.42))) : mix(850, 2300, Math.pow(faixa(l, 1.05, 1.45), 2)), f = l * 15, y = 640 + 34 * sen(l * 7);
  const xp = l < 1.05 ? mix(-900, 300, passa(faixa(l, 0.12, 0.55))) : mix(300, 1900, Math.pow(faixa(l, 1.1, 1.5), 2));
  polvo(c, xp, 520 + 40 * sen(l * 8 + 1), 0.86, t, { humor: 1, olha: 11, nada: 1, gira: 0.16 });
  for (let i = 0; i < 16; i++) { const v = (l * 2.4 + i / 16) % 1; c.globalAlpha = 1 - v; bolha(c, x - 200 - v * 520, y - 110 + (acaso(i) - 0.5) * 210 - 90 * v, 8 + 22 * acaso(i + 4)); c.globalAlpha = 1; }
  gato(c, x, y, 1.1, Object.assign(galope(f), { gira: -0.08 + 0.05 * sen(f) }), comAquario({ olhar: [l > 0.5 && l < 0.85 ? -1.1 : 1, 0], boca: 'aberta', orelha: 0.7, pupila: 9 }));
  linhas(c, t, 'rgba(255,255,255,.42)', 'rgba(10,60,90,.2)');
  roda(anda, 1.5, 1250, x2 => alga(c, x2 + 760, 960, 640, t, '#1f6f5a', 60));
  for (let i = 0; i < 3; i++) { const a = faixa(l, 0.2 + i * 0.18, 0.32 + i * 0.18); if (a > 0) brado(c, 'GLUB!', x - 250 - i * 270, 300 - (i % 2) * 90, 112 - i * 8, -0.07, i % 2 ? '#fff6c8' : '#8fe8f4', passa(a) * (1 - 0.5 * faixa(l, 1.15, 1.5))); }
  bolhas(c, t, 14, 5, 260);
}
function corte6(c, t) {   // o título
  const l = t - C6;
  degrade(c, 0, H, [[0, '#d8fff0'], [0.35, '#74dfe2'], [1, '#1f8fb8']]); feixes(c, t, 1.9);
  for (let i = 0; i < 7; i++) peixe(c, -100 + l * 330 - i * 110 + 200, 120 + 26 * sen(i * 2 + t * 2) + (i % 3) * 34, 0.4, t + i, [['#ff9a3d', '#fff4dc'], ['#ff7f9a', '#fff'], ['#ffd84d', '#fff']][i % 3]);
  const b = 150 * (1 - sai(faixa(l, 0.05, 0.5)));
  c.save(); c.translate(0, b); alga(c, 70, 900, 430, t, '#3fae7a', 34); alga(c, 170, 910, 270, t, '#2f8f6a'); alga(c, 1545, 900, 520, t, '#3fae7a', 34);
  coral(c, 300, 850, 0.9, '#ff7f8f', 0); coral(c, 480, 852, 0.62, '#ffb04a', 1); coral(c, 1130, 850, 0.6, '#c98af0', 2); areia(c, 826, false); concha(c, 690, 868, 0.42, 0.55 + 0.4 * Math.abs(sen(t * 2.2))); c.restore();
  bolhas(c, t, 26, 9, 210);
  letreiro(c, 'Fundo do mar', 800, 420, 226, ['#ff6f7f', '#ffb02e', '#fff6e0', '#7d5bd0', '#ff8a4a', '#ffffff'], l, 0.12, { traco: '#123f5c', passo: 0.05 });
  frase(c, 'Glub! Bem-vindo ao', 800, 226, 78, '#ffffff', suave(faixa(l, 0.6, 1.0)), '#123f5c');
  frase(c, 'Pode respirar.', 800, 612, 84, '#123f5c', suave(faixa(l, 0.85, 1.35)));
  carimbo(c, 1220, 640, faixa(l, 1.4, 1.55), '#ff6f7f', '#fff6e0');
  espia(c, l, 1.0, 1.0, aquario);
}

// ───────── Música: marimba e harpa em Fá, com véu de fundo e bolhas ─────────
function musica({ koto, marimba, veu, taiko, sopro, sino, madeira, escorrega, bolha, flauta, violao }) {
  veu(0, [53, 60, 64, 69], 2.3, 0.045);
  [89, 84, 81, 77, 76, 72, 69, 65].forEach((m, i) => koto(0.1 + i * 0.15, m, 0.32));   // afundando
  [0.15, 0.42, 0.6, 0.86, 1.02, 1.2].forEach((t, i) => bolha(t, 0.08, 360 + 90 * (i % 3)));
  taiko(POUSO, 0.7, 60); marimba(POUSO, 53, 0.4, 0.9); marimba(POUSO + 0.02, 60, 0.3, 0.8); bolha(POUSO + 0.06, 0.14, 260); bolha(POUSO + 0.17, 0.14, 330);
  marimba(1.72, 72, 0.24); marimba(1.88, 76, 0.24); marimba(2.04, 79, 0.24);
  // o peixe passa: escala de um lado ao outro; depois o brilho
  [65, 67, 69, 72, 74, 77, 79, 81].forEach((m, i) => marimba(C2 + i * 0.1, m, 0.2, 0.25));
  [0, 0.08, 0.16, 0.24].forEach((d, i) => sino(C2 + 0.95 + d, [1397, 1760, 2093, 2794][i], 0.1, 1.2)); veu(C2 + 0.9, [55, 59, 65, 68], 0.55, 0.05);
  // de mansinho até a pérola
  [53, 54, 55, 56, 57].forEach((m, i) => { marimba(3.78 + i * 0.12, m, 0.34, 0.2); marimba(3.78 + i * 0.12, m + 12, 0.16, 0.15); });
  taiko(FECHA, 1, 56); madeira(FECHA, 0.8); madeira(FECHA + 0.05, 0.5); sopro(FECHA, 0.25, 0.45, 'lowpass', 2400, 300); [77, 74, 72, 69, 67, 65].forEach((m, i) => koto(FECHA + 0.1 + i * 0.06, m, 0.34)); [0.12, 0.2, 0.3, 0.42].forEach(d => bolha(FECHA + d, 0.1, 480));
  // o polvo que dormia
  veu(C4, [48, 55, 60], 0.7, 0.05); madeira(5.31, 0.38); marimba(5.33, 72, 0.22, 0.2); madeira(5.54, 0.42); marimba(5.56, 73, 0.22, 0.2);
  marimba(5.72, 49, 0.4, 0.4); marimba(5.72, 55, 0.34, 0.4); taiko(5.72, 0.5, 70); escorrega(5.84, 180, 520, 0.16, 0.12, 'triangle');
  sopro(TINTA, 0.5, 0.6, 'lowpass', 1400, 160); escorrega(TINTA, 420, 70, 0.42, 0.22); taiko(TINTA + 0.05, 1, 50); bolha(TINTA + 0.2, 0.14, 200);
  // no escuro: silêncio, duas piscadas, e mais duas
  marimba(TINTA + 0.6, 79, 0.24, 0.16); marimba(TINTA + 0.74, 79, 0.2, 0.16); marimba(TINTA + 0.84, 79, 0.2, 0.16); marimba(TINTA + 0.82, 54, 0.32, 0.3); marimba(TINTA + 0.92, 48, 0.36, 0.4);
  // a fuga
  const P = 0.0925, mel = [77, 81, 84, 81, 79, 82, 86, 82, 81, 84, 88, 84, 86, 84, 82, 79];
  mel.forEach((m, i) => { const t = C5 + i * P; marimba(t, m, 0.3, 0.22); if (i % 2 === 0) { marimba(t, [53, 58, 57, 60][i >> 2], 0.4, 0.3); taiko(t, i % 4 ? 0.35 : 0.7, i % 4 ? 100 : 72); } else sopro(t, 0.03, 0.1, 'highpass', 6000); if (i % 4 === 3) bolha(t, 0.09, 420 + i * 14); });
  // o título
  taiko(C6, 0.9, 54); sopro(C6, 1.8, 0.12, 'highpass', 3600); veu(C6, [53, 60, 65, 69, 72], 2.4, 0.05); [53, 60, 65, 69, 72, 77, 81, 84].forEach((m, i) => koto(C6 + i * 0.055, m, 0.4));
  marimba(C6 + 0.62, 81, 0.28, 0.4); marimba(C6 + 0.77, 84, 0.28, 0.4); marimba(C6 + 0.92, 86, 0.28, 0.4); marimba(C6 + 1.14, 84, 0.28, 0.5); marimba(C6 + 1.36, 89, 0.32, 0.9); flauta(C6 + 0.62, 69, 1.3, 0.08, 0);
  taiko(C6 + 1.42, 0.55, 74); bolha(C6 + 1.6, 0.12, 300); bolha(C6 + 1.7, 0.12, 380); bolha(C6 + 1.8, 0.12, 470); marimba(C6 + 1.94, 65, 0.34, 0.8); marimba(C6 + 1.94, 77, 0.26, 0.8); violao(C6 + 1.94, 53, 0.45);
}

export default {
  duracao: FIM, titulo: C6, preparar, musica,
  cortes: [[C2, corte1], [C3, corte2], [C4, corte3], [C5, corte4], [C6, corte5], [FIM, corte6]],
  aria: 'Abertura do Fundo do mar: o gato Jorge afunda com um aquário na cabeça, cobiça a pérola de uma concha, acorda um polvo e foge nadando. Bem-vindo ao Fundo do mar.',
  entrar: ['Glub!', 'Mergulhar', 'pt-BR']
};
