// Roupas do personagem: cada modelo de camiseta, parte de baixo e traje completo diz que
// partes do corpo cobre, de que cor, e o que desenhar no tecido (estampas, botões, zíper...).
// As estampas são pintadas num canvas que vira a textura do tronco, das pernas ou da saia.
import * as THREE from 'three';

const TAU = Math.PI * 2;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const misturar = (a, b, k) => {
  const x = rgb(a), y = rgb(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('');
};
const brilho = h => { const [r, g, b] = rgb(h); return (r * 299 + g * 587 + b * 114) / 255000; };

// Paleta que os pincéis recebem: a = cor do tecido, b = cor de apoio, tinta = contraste garantido.
function paleta(a, b, pele) {
  const claro = brilho(a) > 0.6;
  return {
    a, b, pele, branco: '#f7f3ea', preto: '#22252e',
    tinta: claro ? misturar(a, '#1d1b1f', 0.72) : '#f7f3ea',
    sombra: misturar(a, '#000000', 0.28), luz: misturar(a, '#ffffff', 0.35)
  };
}
const papel = (p, c) => (p[0] === '#' ? p : c[p]);

// ───────────────────────── Pincéis ─────────────────────────
// Tronco: canvas 512×256. A frente fica no meio (x = 256), as costas nas duas bordas.
// Alturas úteis: gola 28, ombros 50, peito 112, cintura 178, barra 192.
const CX = 256, GOLA = 28, OMBRO = 50, PEITO = 112, CINTURA = 178, BARRA = 192;

const circ = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const elipse = (g, x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); };
function coracao(g, x, y, t) {
  g.beginPath();
  g.moveTo(x, y + t * 0.95);
  g.bezierCurveTo(x - t * 1.7, y - t * 0.15, x - t * 0.85, y - t * 1.25, x, y - t * 0.35);
  g.bezierCurveTo(x + t * 0.85, y - t * 1.25, x + t * 1.7, y - t * 0.15, x, y + t * 0.95);
  g.closePath();
}
function estrela(g, x, y, R, r, n = 5) {
  g.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = -Math.PI / 2 + i * Math.PI / n, d = i % 2 ? r : R;
    g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  g.closePath();
}
function raio(g, x, y, t) {
  g.beginPath();
  [[0.25, -1], [-0.55, 0.12], [-0.05, 0.12], [-0.3, 1], [0.55, -0.2], [0.05, -0.2]].forEach(([px, py]) => g.lineTo(x + px * t, y + py * t));
  g.closePath();
}
function flor(g, x, y, r, cor, miolo) {
  g.fillStyle = cor;
  for (let i = 0; i < 5; i++) circ(g, x + Math.cos(i * TAU / 5) * r * 0.62, y + Math.sin(i * TAU / 5) * r * 0.62, r * 0.5);
  g.fillStyle = miolo;
  circ(g, x, y, r * 0.36);
}
function tomate(g, x, y, r) {
  g.fillStyle = '#e5533d';
  elipse(g, x, y + r * 0.08, r, r * 0.9);
  g.fillStyle = 'rgba(255,255,255,.55)';
  elipse(g, x - r * 0.4, y - r * 0.3, r * 0.22, r * 0.14);
  g.fillStyle = '#3d9a4d';
  estrela(g, x, y - r * 0.72, r * 0.62, r * 0.2, 5);
  g.fill();
  g.fillRect(x - r * 0.07, y - r * 1.2, r * 0.14, r * 0.45);
}
// Sorteio repetível: as estampas saem iguais em toda tela.
function sorteio(semente) {
  let s = semente;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}
// Fileira de botões descendo pela frente.
function botoes(g, cor, de = GOLA + 16, ate = BARRA - 8, n = 4) {
  g.fillStyle = cor;
  for (let i = 0; i < n; i++) circ(g, CX, de + (ate - de) * (i / (n - 1)), 4.2);
}
function carcela(g, c, ate = BARRA) {
  g.fillStyle = c.sombra;
  g.fillRect(CX - 1.5, GOLA, 3, ate - GOLA);
}
// Decote em V mostrando a pele (ou a camisa de baixo).
function decote(g, cor, larg = 26, fundo = 46) {
  g.fillStyle = cor;
  g.beginPath();
  g.moveTo(CX - larg, 0); g.lineTo(CX, GOLA + fundo); g.lineTo(CX + larg, 0);
  g.closePath();
  g.fill();
}

const P = {
  listrasH(g, c, W, H) { g.fillStyle = c.tinta; const p = H / 10; for (let y = p * 0.3; y < H; y += p) g.fillRect(0, y, W, p * 0.42); },
  listrasFinas(g, c, W, H) { g.fillStyle = c.tinta; g.globalAlpha = 0.8; const p = W / 32; for (let i = 0; i < 32; i++) g.fillRect(i * p + p * 0.35, 0, p * 0.3, H); g.globalAlpha = 1; },
  bolinhas(g, c, W, H) {
    g.fillStyle = c.tinta;
    const p = W / 16, r = p * 0.21;
    for (let l = 0, y = p * 0.4; y < H + r; y += p * 0.82, l++) for (let i = 0; i < 16; i++) circ(g, i * p + (l % 2 ? p / 2 : 0) + p * 0.25, y, r);
  },
  xadrez(g, c, W, H) {
    const p = W / 8;
    g.fillStyle = c.sombra; g.globalAlpha = 0.55;
    for (let i = 0; i < 8; i++) g.fillRect(i * p + p * 0.18, 0, p * 0.36, H);
    for (let y = p * 0.1; y < H; y += p) g.fillRect(0, y, W, p * 0.36);
    g.globalAlpha = 0.5; g.fillStyle = c.branco;
    for (let i = 0; i < 8; i++) g.fillRect(i * p + p * 0.76, 0, p * 0.06, H);
    for (let y = p * 0.68; y < H; y += p) g.fillRect(0, y, W, p * 0.06);
    g.globalAlpha = 1;
  },
  florido(g, c, W, H) {
    const r = sorteio(7), cores = ['#ffffff', '#ffd166', '#ff8fab'];
    const p = W / 8;
    for (let i = 0; i < 8; i++) for (let l = 0; l * p * 0.7 < H; l++) {
      const x = i * p + (l % 2 ? p / 2 : 0) + p * 0.3, y = l * p * 0.7 + p * 0.3;
      g.fillStyle = '#3d9a6d';
      elipse(g, x + p * 0.25, y + p * 0.2, p * 0.16, p * 0.07);
      flor(g, x, y, p * 0.22, cores[Math.floor(r() * 3)], '#f2a03d');
    }
  },
  brilhos(g, c, W, H) {
    const r = sorteio(11);
    for (let i = 0; i < W * H / 260; i++) {
      g.fillStyle = r() > 0.5 ? '#ffffff' : '#ffe9a8';
      g.globalAlpha = 0.5 + r() * 0.5;
      const x = r() * W, y = r() * H, t = 0.8 + r() * 1.6;
      g.fillRect(x - t / 2, y - t * 1.5, t, t * 3);
      g.fillRect(x - t * 1.5, y - t / 2, t * 3, t);
    }
    g.globalAlpha = 1;
  },
  pregas(g, c, W, H) { g.fillStyle = 'rgba(0,0,0,.2)'; const p = W / 24; for (let i = 0; i < 24; i++) g.fillRect(i * p, 0, p * 0.45, H); },
  // Pernas (128×128: frente no meio, laterais em 1/4 e 3/4)
  listraLateral(g, c, W, H) { g.fillStyle = c.branco; g.fillRect(W * 0.25 - W * 0.04, 0, W * 0.08, H); g.fillRect(W * 0.75 - W * 0.04, 0, W * 0.08, H); },
  jeans(g, c, W, H) {
    const d = g.createLinearGradient(0, 0, W, 0);
    d.addColorStop(0.3, 'rgba(255,255,255,0)'); d.addColorStop(0.5, 'rgba(255,255,255,.2)'); d.addColorStop(0.7, 'rgba(255,255,255,0)');
    g.fillStyle = d; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#e8b04a'; g.lineWidth = W / 64; g.setLineDash([W / 22, W / 26]);
    for (const x of [W * 0.25, W * 0.75]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    g.setLineDash([]);
  },
  rasgos(g, c, W, H) {
    P.jeans(g, c, W, H);
    g.fillStyle = c.pele;
    elipse(g, W * 0.5, H * 0.78, W * 0.17, H * 0.085);
    elipse(g, W * 0.45, H * 0.36, W * 0.1, H * 0.045);
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = W / 90;
    for (const y of [0.74, 0.78, 0.82, 0.36]) { g.beginPath(); g.moveTo(W * 0.36, H * y); g.lineTo(W * 0.64, H * y); g.stroke(); }
  },

  // Tronco
  coracao(g, c) {
    g.fillStyle = '#e8473f'; g.strokeStyle = c.branco; g.lineWidth = 6; g.lineJoin = 'round';
    coracao(g, CX, PEITO + 2, 26); g.stroke(); g.fill();
  },
  estrela(g, c) {
    g.fillStyle = '#ffd23f'; g.strokeStyle = c.sombra; g.lineWidth = 6; g.lineJoin = 'round';
    estrela(g, CX, PEITO + 2, 36, 15); g.stroke(); g.fill();
  },
  tomate(g, c) { g.fillStyle = c.branco; circ(g, CX, PEITO + 2, 40); tomate(g, CX, PEITO + 6, 24); },
  arcoiris(g, c) {
    const cores = ['#e5533d', '#f2a03d', '#f4d35e', '#58b368', '#4a90d9', '#8a5fbf'];
    g.lineWidth = 6.5;
    cores.forEach((cor, i) => { g.strokeStyle = cor; g.beginPath(); g.arc(CX, PEITO + 22, 44 - i * 6.2, Math.PI, 0); g.stroke(); });
    g.fillStyle = '#ffffff';
    for (const l of [-1, 1]) { circ(g, CX + l * 30, PEITO + 24, 11); circ(g, CX + l * 42, PEITO + 27, 8); circ(g, CX + l * 19, PEITO + 27, 8); }
  },
  caveira(g, c) {
    g.fillStyle = c.tinta;
    elipse(g, CX, PEITO - 4, 30, 27);
    g.fillRect(CX - 17, PEITO + 12, 34, 20);
    g.fillStyle = c.a;
    elipse(g, CX - 12, PEITO - 3, 8.5, 9.5); elipse(g, CX + 12, PEITO - 3, 8.5, 9.5);
    g.beginPath(); g.moveTo(CX, PEITO + 6); g.lineTo(CX - 4.5, PEITO + 15); g.lineTo(CX + 4.5, PEITO + 15); g.fill();
    for (const x of [-8.5, 0, 8.5]) g.fillRect(CX + x - 1.2, PEITO + 20, 2.4, 12);
  },
  tiedye(g, c, W, H) {
    const cores = [c.a, '#f4d35e', '#ff8fab', '#4a90d9', '#58b368', '#f2a03d', '#b565d9'];
    for (let i = 14; i >= 0; i--) {
      g.fillStyle = cores[i % cores.length];
      g.beginPath();
      const R = 26 + i * 22;
      for (let k = 0; k <= 40; k++) { const a = k / 40 * TAU, d = R + Math.sin(a * 9 + i) * 7; g.lineTo(CX + Math.cos(a) * d, PEITO + Math.sin(a) * d * 0.85); }
      g.fill();
    }
    g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(0, 0, W, H);
  },
  time(g, c, W, H) {
    g.fillStyle = c.branco;
    for (let i = 0; i < 8; i++) g.fillRect(i * 64 + 16, 0, 32, H);
    decote(g, c.sombra, 30, 30); decote(g, c.pele, 22, 20);
    g.fillStyle = c.preto; g.strokeStyle = c.branco; g.lineWidth = 7; g.lineJoin = 'round';
    g.font = '900 56px Nunito, "Arial Black", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.strokeText('10', CX, PEITO + 12); g.fillText('10', CX, PEITO + 12);
    g.fillStyle = c.sombra; g.fillRect(0, BARRA - 6, W, 70);
  },
  // Galo Doido: listras pretas e brancas e, no peito, um galo de crista vermelha e olhos arregalados.
  galo(g, c, W, H) {
    g.fillStyle = '#f7f7f4';
    for (let i = 0; i < 8; i++) g.fillRect(i * 64 + 16, 0, 32, H);
    decote(g, '#f7f7f4', 30, 30); decote(g, c.pele, 22, 20);
    const y = PEITO + 8;
    g.fillStyle = '#f7f7f4'; circ(g, CX, y, 47);
    g.fillStyle = '#17171b'; circ(g, CX, y, 42);
    // Crista
    g.fillStyle = '#e23b2e';
    circ(g, CX - 12, y - 30, 9); circ(g, CX + 1, y - 35, 10.5); circ(g, CX + 14, y - 29, 8.5);
    // Penas do pescoço, eriçadas
    g.fillStyle = '#f7f7f4';
    g.beginPath();
    g.moveTo(CX - 26, y - 4);
    for (const [dx, dy] of [[-33, 14], [-22, 12], [-27, 28], [-14, 22], [-15, 36], [-2, 28], [4, 37], [10, 26], [18, 30], [16, 8]]) g.lineTo(CX + dx, y + dy);
    g.closePath(); g.fill();
    // Cabeça
    elipse(g, CX - 3, y - 6, 23, 22);
    // Barbela
    g.fillStyle = '#e23b2e';
    elipse(g, CX + 13, y + 17, 6, 10);
    // Bico aberto
    g.fillStyle = '#f2a03d';
    g.beginPath(); g.moveTo(CX + 14, y - 8); g.lineTo(CX + 38, y - 3); g.lineTo(CX + 15, y + 2); g.closePath(); g.fill();
    g.fillStyle = '#d9822b';
    g.beginPath(); g.moveTo(CX + 14, y + 3); g.lineTo(CX + 33, y + 9); g.lineTo(CX + 13, y + 11); g.closePath(); g.fill();
    // Olhos arregalados, cada um olhando para um lado
    g.fillStyle = '#17171b'; circ(g, CX - 11, y - 10, 10.5); circ(g, CX + 7, y - 13, 9);
    g.fillStyle = '#ffffff'; circ(g, CX - 11, y - 10, 8.5); circ(g, CX + 7, y - 13, 7);
    g.fillStyle = '#17171b'; circ(g, CX - 14, y - 7, 3.2); circ(g, CX + 9.5, y - 15.5, 2.6);
    // Sobrancelhas bravas
    g.strokeStyle = '#17171b'; g.lineWidth = 3.5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(CX - 22, y - 24); g.lineTo(CX - 5, y - 19); g.moveTo(CX + 1, y - 21); g.lineTo(CX + 14, y - 25); g.stroke();
    g.fillStyle = '#0c0c0f'; g.fillRect(0, BARRA - 6, W, 70);
  },
  sueter(g, c, W, H) {
    g.strokeStyle = c.tinta; g.lineWidth = 5; g.lineJoin = 'miter';
    for (const y of [PEITO - 22, PEITO + 26]) {
      g.beginPath();
      for (let x = 0; x <= W; x += 16) g.lineTo(x, y + (x / 16 % 2 ? -9 : 9));
      g.stroke();
    }
    g.fillStyle = c.tinta;
    for (let x = 16; x < W; x += 32) { g.save(); g.translate(x, PEITO + 2); g.rotate(Math.PI / 4); g.fillRect(-6, -6, 12, 12); g.restore(); }
    g.fillStyle = c.sombra; g.globalAlpha = 0.45;
    for (let x = 0; x < W; x += 8) { g.fillRect(x, BARRA - 22, 3, 90); g.fillRect(x, 0, 3, GOLA + 14); }
    g.globalAlpha = 1;
  },
  polo(g, c) { g.fillStyle = c.luz; g.fillRect(CX - 11, 0, 22, PEITO - 6); botoes(g, c.branco, GOLA + 22, PEITO - 18, 3); },
  camisa(g, c) { carcela(g, c); botoes(g, c.branco); },
  xadrezCamisa(g, c, W, H) { P.xadrez(g, c, W, H); P.camisa(g, c); },
  havaiana(g, c, W, H) {
    const r = sorteio(5), cores = ['#ffffff', '#ffd166', '#ff8fab'];
    for (let i = 0; i < 46; i++) {
      const x = r() * W, y = r() * H;
      g.fillStyle = '#2f8f5b';
      g.save(); g.translate(x + 12, y + 9); g.rotate(r() * 3); elipse(g, 0, 0, 11, 4.5); g.restore();
      flor(g, x, y, 9 + r() * 4, cores[i % 3], '#f2a03d');
    }
    decote(g, c.pele, 18, 22);
    P.camisa(g, c);
  },
  moletom(g, c, W, H) {
    g.strokeStyle = c.sombra; g.lineWidth = 4; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(CX - 52, CINTURA + 4); g.lineTo(CX - 34, PEITO + 34); g.lineTo(CX + 34, PEITO + 34); g.lineTo(CX + 52, CINTURA + 4); g.stroke();
    g.strokeStyle = c.branco; g.lineWidth = 3.5; g.lineCap = 'round';
    for (const l of [-1, 1]) { g.beginPath(); g.moveTo(CX + l * 12, GOLA + 6); g.lineTo(CX + l * 14, PEITO - 14); g.stroke(); }
    g.fillStyle = c.branco; circ(g, CX - 14, PEITO - 12, 3.4); circ(g, CX + 14, PEITO - 12, 3.4);
    g.fillStyle = c.sombra; g.fillRect(0, BARRA - 8, W, 80);
  },
  regata(g, c, W, H) {
    g.fillStyle = c.pele;
    for (const x of [CX - 128, CX + 128]) elipse(g, x, OMBRO - 16, 64, 62);       // cavas
    elipse(g, CX, 0, 44, GOLA + 22);                                            // decote
    elipse(g, 0, 0, 40, GOLA + 8); elipse(g, W, 0, 40, GOLA + 8);               // costas
  },
  alcas(g, c, W, H) {
    g.fillStyle = c.pele;
    g.fillRect(0, 0, W, OMBRO + 22);
    g.fillStyle = c.a;
    for (const x of [CX - 44, CX + 44, 44, W - 44]) g.fillRect(x - 6, 0, 12, OMBRO + 24);
    g.beginPath(); g.moveTo(CX - 60, OMBRO + 22); g.quadraticCurveTo(CX, OMBRO + 40, CX + 60, OMBRO + 22); g.lineTo(CX + 60, OMBRO + 60); g.lineTo(CX - 60, OMBRO + 60); g.fill();
  },
  raglan(g, c, W, H) {
    g.fillStyle = c.b;
    for (const x of [CX - 128, CX + 128]) elipse(g, x, OMBRO - 22, 76, 64);
    g.fillRect(0, 0, W, GOLA + 8);
    g.fillStyle = c.pele; elipse(g, CX, 0, 26, GOLA + 2);
  },
  paleto(g, c, W, H) {
    decote(g, '#f7f3ea', 34, 78);
    g.fillStyle = '#c8372d';
    g.beginPath(); g.moveTo(CX - 7, GOLA + 4); g.lineTo(CX + 7, GOLA + 4); g.lineTo(CX + 10, GOLA + 58); g.lineTo(CX, GOLA + 72); g.lineTo(CX - 10, GOLA + 58); g.fill();
    g.fillStyle = c.sombra;
    for (const l of [-1, 1]) { g.beginPath(); g.moveTo(CX + l * 34, 0); g.lineTo(CX + l * 60, GOLA + 30); g.lineTo(CX + l * 6, GOLA + 96); g.lineTo(CX, GOLA + 78); g.fill(); }
    g.fillRect(CX - 1.5, GOLA + 96, 3, 120);
    g.fillStyle = c.preto; circ(g, CX, PEITO + 36, 4.5); circ(g, CX, PEITO + 58, 4.5);
    g.fillStyle = '#f7f3ea'; g.fillRect(CX + 44, PEITO - 14, 22, 6);
  },
  couro(g, c, W, H) {
    decote(g, '#f7f3ea', 24, 40);
    g.fillStyle = c.sombra;
    for (const l of [-1, 1]) { g.beginPath(); g.moveTo(CX + l * 26, 0); g.lineTo(CX + l * 62, GOLA + 34); g.lineTo(CX + l * 10, GOLA + 62); g.lineTo(CX, GOLA + 40); g.fill(); }
    g.strokeStyle = '#cfd4da'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(CX + 12, GOLA + 58); g.lineTo(CX - 16, BARRA); g.stroke();
    g.lineWidth = 3;
    for (const l of [-1, 1]) { g.beginPath(); g.moveTo(CX + l * 34, PEITO + 44); g.lineTo(CX + l * 62, PEITO + 36); g.stroke(); }
    g.fillStyle = c.sombra; g.fillRect(0, BARRA - 10, W, 80);
    g.fillStyle = '#cfd4da'; g.fillRect(CX - 9, BARRA - 9, 18, 13);
  },

  // Trajes
  jardineira(g, c, W, H) {
    g.fillStyle = c.b;
    g.fillRect(0, CINTURA - 34, W, 140);                         // cós e parte de baixo
    g.fillRect(CX - 46, PEITO - 22, 92, 80);                     // peitilho
    for (const x of [CX - 36, CX + 36]) g.fillRect(x - 8, 0, 16, PEITO);        // alças na frente
    for (const x of [36, W - 36]) g.fillRect(x - 8, 0, 16, CINTURA);            // e nas costas
    g.fillStyle = '#f2c94c';
    circ(g, CX - 36, PEITO - 12, 6); circ(g, CX + 36, PEITO - 12, 6);
    g.strokeStyle = misturar(c.b, '#000000', 0.3); g.lineWidth = 3;
    g.strokeRect(CX - 20, PEITO, 40, 28);
  },
  oficina(g, c, W, H) {
    decote(g, c.pele, 16, 16);
    g.fillStyle = '#cfd4da'; g.fillRect(CX - 2, GOLA + 10, 4, 170);
    g.strokeStyle = c.sombra; g.lineWidth = 3; g.strokeRect(CX + 26, PEITO - 20, 34, 30);
    g.fillStyle = c.sombra; g.fillRect(CX + 26, PEITO - 20, 34, 9);
    g.fillStyle = c.preto; g.fillRect(0, CINTURA - 14, W, 14);
    g.fillStyle = '#f2c94c'; g.fillRect(CX - 12, CINTURA - 17, 24, 20);
    g.fillStyle = '#f7f3ea'; g.fillRect(CX - 62, PEITO - 14, 36, 14);
  },
  agasalho(g, c, W, H) {
    g.fillStyle = c.branco;
    g.fillRect(0, PEITO - 30, W, 9); g.fillRect(0, PEITO - 14, W, 5);
    g.fillStyle = '#cfd4da'; g.fillRect(CX - 2, 0, 4, 256);
    g.fillStyle = c.sombra; g.fillRect(0, BARRA - 8, W, 80);
  },
  pijama(g, c, W, H) { P.listrasFinas(g, c, W, H); decote(g, c.pele, 18, 22); g.fillStyle = c.a; g.fillRect(CX - 9, GOLA + 20, 18, 200); botoes(g, c.branco, GOLA + 34, BARRA - 10, 4); },
  quimono(g, c, W, H) {
    decote(g, c.pele, 30, 54);
    g.strokeStyle = c.sombra; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.moveTo(CX + 34, 0); g.lineTo(CX - 30, CINTURA - 16); g.stroke();
    g.beginPath(); g.moveTo(CX - 34, 0); g.lineTo(CX + 2, GOLA + 56); g.stroke();
    g.fillStyle = c.b; g.fillRect(0, CINTURA - 20, W, 20);
    g.fillRect(CX - 12, CINTURA - 24, 24, 28);
    g.fillRect(CX - 22, CINTURA - 2, 12, 34); g.fillRect(CX + 8, CINTURA - 2, 12, 30);
  },
  marinheiro(g, c, W, H) {
    g.fillStyle = c.b;
    g.beginPath(); g.moveTo(CX - 62, 0); g.lineTo(CX, PEITO + 4); g.lineTo(CX + 62, 0); g.fill();   // gola na frente
    g.fillRect(0, 0, 96, OMBRO + 40); g.fillRect(W - 96, 0, 96, OMBRO + 40);                         // e nas costas
    g.strokeStyle = '#f7f3ea'; g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(CX - 52, 0); g.lineTo(CX, PEITO - 10); g.lineTo(CX + 52, 0); g.stroke();
    g.fillStyle = c.pele; g.beginPath(); g.moveTo(CX - 24, 0); g.lineTo(CX, GOLA + 30); g.lineTo(CX + 24, 0); g.fill();
    g.fillStyle = '#e5533d';
    g.beginPath(); g.moveTo(CX, PEITO + 2); g.lineTo(CX - 20, PEITO + 16); g.lineTo(CX - 16, PEITO - 8); g.fill();
    g.beginPath(); g.moveTo(CX, PEITO + 2); g.lineTo(CX + 20, PEITO + 16); g.lineTo(CX + 16, PEITO - 8); g.fill();
    circ(g, CX, PEITO + 3, 5.5);
    g.fillStyle = c.b; g.fillRect(0, BARRA - 12, W, 5);
  },
  dino(g, c, W, H) {
    g.fillStyle = misturar(c.a, '#fff6c9', 0.72);
    elipse(g, CX, PEITO + 34, 56, 76);
    g.strokeStyle = c.sombra; g.lineWidth = 2.5;
    for (let y = PEITO - 20; y < BARRA + 20; y += 20) { g.beginPath(); g.moveTo(CX - 40, y); g.quadraticCurveTo(CX, y + 9, CX + 40, y); g.stroke(); }
  },
  smoking(g, c, W, H) {
    decote(g, '#f7f3ea', 36, 84);
    g.fillStyle = c.preto; for (const y of [GOLA + 38, GOLA + 54, GOLA + 70]) circ(g, CX, y, 2.6);
    g.fillStyle = misturar(c.a, '#ffffff', 0.16);                 // lapelas de cetim
    for (const l of [-1, 1]) { g.beginPath(); g.moveTo(CX + l * 36, 0); g.lineTo(CX + l * 62, GOLA + 26); g.lineTo(CX + l * 8, GOLA + 104); g.lineTo(CX, GOLA + 86); g.fill(); }
    g.fillStyle = c.b;                                            // gravata-borboleta e faixa
    for (const l of [-1, 1]) { g.beginPath(); g.moveTo(CX, GOLA + 14); g.lineTo(CX + l * 20, GOLA + 2); g.lineTo(CX + l * 20, GOLA + 26); g.fill(); }
    circ(g, CX, GOLA + 14, 5.5);
    g.fillRect(0, CINTURA - 12, W, 16);
    g.fillStyle = c.a; g.fillRect(0, CINTURA - 12, CX - 46, 16); g.fillRect(CX + 46, CINTURA - 12, W, 16);
    g.fillStyle = '#f7f3ea'; g.fillRect(CX + 44, PEITO - 16, 20, 5);
  },
  obras(g, c, W, H) {
    decote(g, c.pele, 16, 16);
    g.fillStyle = c.sombra; g.fillRect(CX - 2, GOLA + 10, 4, 170);
    const faixa = y => { g.fillStyle = '#e3f23c'; g.fillRect(0, y, W, 20); g.fillStyle = '#d9dde3'; g.fillRect(0, y + 6.5, W, 7); };
    faixa(PEITO - 4); faixa(CINTURA - 26);
    for (const x of [CX - 44, CX + 44, 44, W - 44]) { g.fillStyle = '#e3f23c'; g.fillRect(x - 9, 0, 18, PEITO); g.fillStyle = '#d9dde3'; g.fillRect(x - 3, 0, 6, PEITO); }
  },
  faixaPerna(g, c, W, H) { g.fillStyle = '#e3f23c'; g.fillRect(0, H * 0.62, W, H * 0.2); g.fillStyle = '#d9dde3'; g.fillRect(0, H * 0.685, W, H * 0.07); },
  cientista(g, c, W, H) {
    decote(g, c.b, 30, 62);                                       // camisa por baixo do jaleco
    g.fillStyle = misturar(c.b, '#000000', 0.25); g.fillRect(CX - 1.5, GOLA, 3, 60);
    g.fillStyle = c.sombra;
    for (const l of [-1, 1]) { g.beginPath(); g.moveTo(CX + l * 30, 0); g.lineTo(CX + l * 52, GOLA + 24); g.lineTo(CX + l * 6, GOLA + 78); g.lineTo(CX, GOLA + 62); g.fill(); }
    g.fillRect(CX - 1.5, GOLA + 76, 3, 160);
    g.strokeStyle = c.sombra; g.lineWidth = 3; g.strokeRect(CX + 26, PEITO - 14, 34, 30);
    for (const [x, cor] of [[34, '#e5533d'], [43, '#4a90d9'], [52, '#22252e']]) { g.fillStyle = cor; g.fillRect(CX + x - 2.5, PEITO - 26, 5, 16); }
    g.fillStyle = c.preto; circ(g, CX - 12, PEITO + 30, 3.6); circ(g, CX - 12, PEITO + 52, 3.6);
  },
  gala(g, c, W, H) { P.brilhos(g, c, W, H); P.alcas(g, c, W, H); g.fillStyle = c.luz; g.fillRect(0, CINTURA - 8, W, 7); },
  heroi(g, c, W, H) {
    g.fillStyle = '#ffd23f'; circ(g, CX, PEITO, 34);
    g.fillStyle = c.a; raio(g, CX, PEITO, 26); g.fill();
    g.fillStyle = c.b; g.fillRect(0, CINTURA - 14, W, 16);
    g.fillStyle = '#ffd23f'; g.fillRect(CX - 13, CINTURA - 17, 26, 22);
  },
  astronauta(g, c, W, H) {
    g.fillStyle = c.b; g.fillRect(0, CINTURA - 10, W, 12); g.fillRect(0, GOLA + 4, W, 10);
    g.fillStyle = '#3a3f4b'; g.fillRect(CX - 34, PEITO - 24, 68, 44);
    const luzes = ['#e5533d', '#f4d35e', '#58b368', '#4a90d9'];
    luzes.forEach((cor, i) => { g.fillStyle = cor; g.fillRect(CX - 28 + i * 15, PEITO - 17, 10, 10); });
    g.fillStyle = '#9fe8ff'; g.fillRect(CX - 28, PEITO, 56, 12);
    g.fillStyle = c.b; g.fillRect(CX + 50, PEITO - 30, 30, 20);
    g.fillStyle = '#f7f3ea'; estrela(g, CX + 65, PEITO - 20, 7, 3); g.fill();
  }
};
// Centraliza as listras verticais na frente.
P.listrasV = (g, c, W, H) => { g.fillStyle = c.tinta; const p = W / 16; for (let i = 0; i < 16; i++) g.fillRect(i * p + p * 0.3, 0, p * 0.4, H); };

// ───────────────────────── Modelos ─────────────────────────
// Cores: 'a' = cor escolhida para a peça, 'b' = cor de apoio, ou um hexadecimal fixo.
// manga: curta | longa | sem. gola: polo | alta | capuz. extra: peça 3D especial.

const TOPS = {
  top_lisa: {},
  top_listrada: { pintar: P.listrasH },
  top_bolinhas: { pintar: P.bolinhas },
  top_coracao: { pintar: P.coracao },
  top_regata: { manga: 'sem', pintar: P.regata },
  top_polo: { gola: 'polo', pintar: P.polo },
  top_longa: { manga: 'longa' },
  top_raglan: { base: 'branco', manga: 'longa', corManga: 'a', pintar: P.raglan, troca: true },
  top_xadrez: { manga: 'longa', gola: 'polo', pintar: P.xadrezCamisa },
  top_moletom: { manga: 'longa', gola: 'capuz', pintar: P.moletom },
  top_estrela: { pintar: P.estrela },
  top_arcoiris: { pintar: P.arcoiris },
  top_tomate: { pintar: P.tomate },
  top_sueter: { manga: 'longa', gola: 'alta', pintar: P.sueter },
  top_tiedye: { pintar: P.tiedye },
  top_havaiana: { gola: 'polo', pintar: P.havaiana },
  top_time: { pintar: P.time },
  top_galo: { base: '#17171b', pintar: P.galo },
  top_caveira: { pintar: P.caveira },
  top_paleto: { manga: 'longa', gola: 'polo', pintar: P.paleto },
  top_couro: { manga: 'longa', gola: 'polo', pintar: P.couro, liso: true }
};
const BAIXOS = {
  bx_calca: {},
  bx_jeans: { pintar: P.jeans, anel: 'luz' },
  bx_moletom: { pintar: P.listraLateral, anel: 'sombra' },
  bx_listras: { pintar: P.listrasV },
  bx_bermuda: { pernas: 'bermuda' },
  bx_cargo: { pernas: 'bermuda', bolsos: true },
  bx_short: { pernas: 'short' },
  bx_saia: { pernas: 'pele', saia: { comp: 0.18, raio: 0.27 } },
  bx_plissada: { pernas: 'pele', saia: { comp: 0.15, raio: 0.25, pintar: P.pregas } },
  bx_saialonga: { pernas: 'pele', saia: { comp: 0.3, raio: 0.25 } },
  bx_florido: { pernas: 'short', pintar: P.florido },
  bx_xadrez: { pernas: 'pele', saia: { comp: 0.16, raio: 0.26, pintar: P.xadrez } },
  bx_rasgado: { pintar: P.rasgos, soCoxa: true },
  bx_boca: { sino: true },
  bx_tutu: { pernas: 'pele', saia: { comp: 0.13, raio: 0.33, tutu: true } }
};
const TRAJES = {
  tr_vestido: { baixo: { pernas: 'pele', saia: { comp: 0.19, raio: 0.27, cor: 'a' } } },
  tr_bolinhas: { pintar: P.bolinhas, baixo: { pernas: 'pele', saia: { comp: 0.19, raio: 0.28, cor: 'a', pintar: P.bolinhas } } },
  tr_longo: { manga: 'sem', pintar: P.alcas, baixo: { pernas: 'pele', saia: { comp: 0.3, raio: 0.24, cor: 'a' } } },
  tr_jardineira: { pintar: P.jardineira, barra: 'b', baixo: { anel: 'luz' } },
  tr_salopete: { pintar: P.jardineira, barra: 'b', baixo: { pernas: 'pele', saia: { comp: 0.16, raio: 0.26 } } },
  tr_oficina: { manga: 'longa', pintar: P.oficina, baixo: { cor: 'a' } },
  tr_agasalho: { manga: 'longa', gola: 'alta', pintar: P.agasalho, baixo: { cor: 'a', pintar: P.listraLateral, anel: 'sombra' } },
  tr_pijama: { manga: 'longa', pintar: P.pijama, baixo: { cor: 'a', pintar: P.listrasFinas } },
  tr_quimono: { manga: 'longa', larga: true, pintar: P.quimono, baixo: { cor: 'a' } },
  tr_marinheiro: { base: 'branco', pintar: P.marinheiro, troca: true, baixo: { pernas: 'bermuda', cor: 'a' } },
  tr_dino: { manga: 'longa', pintar: P.dino, extra: 'dino', baixo: { cor: 'a' } },
  tr_terno: { manga: 'longa', gola: 'polo', pintar: P.paleto, baixo: { cor: 'a' } },
  tr_obras: { manga: 'longa', pintar: P.obras, baixo: { cor: 'a', pintar: P.faixaPerna } },
  tr_cientista: { base: '#f6f7f4', manga: 'longa', gola: 'polo', pintar: P.cientista, baixo: { cor: 'b', saia: { comp: 0.17, raio: 0.215, cor: '#f6f7f4' } } },
  tr_smoking: { base: '#23232a', manga: 'longa', gola: 'polo', pintar: P.smoking, baixo: { cor: '#23232a' } },
  tr_gala: { manga: 'sem', pintar: P.gala, baixo: { pernas: 'pele', saia: { comp: 0.3, raio: 0.28, cor: 'a', pintar: P.brilhos } } },
  tr_heroi: { manga: 'longa', pintar: P.heroi, extra: 'capa', baixo: { cor: 'a', anel: 'b' } },
  tr_astronauta: { base: '#eef1f5', manga: 'longa', gola: 'alta', pintar: P.astronauta, extra: 'mochila', baixo: { cor: '#eef1f5', anel: 'b' } }
};

function visualTop(s, a, b, pele) {
  // troca: o tecido é branco e a cor escolhida vai nos detalhes.
  const c = paleta(a, b, pele), base = papel(s.base || 'a', c);
  const fixa = !!s.base && s.base[0] === '#';
  const cPintar = s.troca ? Object.assign(paleta(base, a, pele), { b: a }) : fixa ? paleta(base, a, pele) : paleta(base, b, pele);
  return {
    torso: { cor: base, pintar: s.pintar || null, paleta: cPintar, liso: !!s.liso },
    barra: papel(s.barra || s.base || 'a', c),
    manga: s.manga || 'curta', corManga: papel(s.corManga || s.base || 'a', c), larga: !!s.larga,
    gola: s.gola || '', corGola: misturar(papel(s.corManga || s.base || 'a', c), '#ffffff', 0.12),
    extra: s.extra || '', corExtra: b, liso: !!s.liso
  };
}
function visualBaixo(s, cor, apoio, pele) {
  s = s || {};
  const c = paleta(cor, apoio, pele);
  const corSaia = s.saia && s.saia.cor && s.saia.cor[0] === '#' ? s.saia.cor : cor;
  const saia = s.saia ? { comp: s.saia.comp, raio: s.saia.raio, cor: corSaia, pintar: s.saia.pintar || null, tutu: !!s.saia.tutu, paleta: paleta(corSaia, apoio, pele) } : null;
  return {
    pernas: s.pernas || 'calca', corPerna: cor, pintarPerna: s.pintar || null, paletaPerna: c, soCoxa: !!s.soCoxa,
    anel: s.anel ? papel(s.anel, c) : '', sino: !!s.sino, bolsos: !!s.bolsos, saia
  };
}

// O que desenhar para as roupas de um personagem.
export function resolverRoupa(cfg) {
  const a = cfg.camisa, b = cfg.calca, pele = cfg.pele;
  const tr = cfg.traje ? TRAJES[cfg.traje] : null;
  if (tr) {
    const bx = tr.baixo || {}, c = paleta(a, b, pele);
    const corBaixo = papel(bx.cor || (bx.saia && bx.saia.cor && bx.saia.cor[0] !== '#' ? bx.saia.cor : 'b'), c);
    return Object.assign(visualTop(tr, a, b, pele), visualBaixo(bx, corBaixo, corBaixo === a ? b : a, pele));
  }
  return Object.assign(visualTop(TOPS[cfg.top] || TOPS.top_lisa, a, b, pele), visualBaixo(BAIXOS[cfg.baixo], b, a, pele));
}

const TAMANHOS = { torso: [512, 256], perna: [128, 128], saia: [256, 64] };
export function texturaRoupa(tipo, cor, pintar, pal) {
  const [W, H] = TAMANHOS[tipo];
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  g.fillStyle = cor;
  g.fillRect(0, 0, W, H);
  pintar(g, pal, W, H);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.offset.x = 0.5;       // o meio do canvas cai na frente do corpo
  t.anisotropy = 4;
  return t;
}

// ───────────────────────── Tatuagens ─────────────────────────

const TINTA = '#27384f';
const TATUAGENS = {
  tat_estrela(g) { g.fillStyle = TINTA; estrela(g, 32, 32, 20, 8.5); g.fill(); },
  tat_raio(g) { g.fillStyle = TINTA; raio(g, 32, 32, 22); g.fill(); },
  tat_coracao(g) {
    g.fillStyle = '#c8372d'; g.strokeStyle = TINTA; g.lineWidth = 3.5; g.lineJoin = 'round';
    coracao(g, 32, 32, 15); g.fill(); g.stroke();
    g.fillStyle = '#f7f3ea'; g.fillRect(13, 30, 38, 9); g.strokeRect(13, 30, 38, 9);
  },
  tat_tomate(g) { tomate(g, 32, 35, 17); g.strokeStyle = TINTA; g.lineWidth = 3; g.beginPath(); g.ellipse(32, 36.5, 17, 15.5, 0, 0, TAU); g.stroke(); },
  tat_ancora(g) {
    g.strokeStyle = TINTA; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.arc(32, 14, 5, 0, TAU); g.stroke();
    g.beginPath(); g.moveTo(32, 19); g.lineTo(32, 54); g.stroke();
    g.beginPath(); g.moveTo(21, 27); g.lineTo(43, 27); g.stroke();
    g.beginPath(); g.arc(32, 36, 18, 0.15, Math.PI - 0.15); g.stroke();
  },
  tat_lua(g) {
    g.fillStyle = TINTA; circ(g, 28, 34, 18);
    g.globalCompositeOperation = 'destination-out'; circ(g, 36, 28, 15);
    g.globalCompositeOperation = 'source-over';
    estrela(g, 46, 20, 7, 3); g.fill(); estrela(g, 50, 42, 4.5, 2); g.fill(); estrela(g, 38, 50, 3.5, 1.5); g.fill();
  },
  tat_tribal(g) {
    g.fillStyle = TINTA;
    g.fillRect(0, 20, 64, 5); g.fillRect(0, 40, 64, 5);
    for (let x = 0; x < 64; x += 16) { g.beginPath(); g.moveTo(x, 38); g.lineTo(x + 8, 27); g.lineTo(x + 16, 38); g.fill(); }
  },
  tat_rosa(g) {
    g.strokeStyle = '#2f7d4f'; g.lineWidth = 3.5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(32, 34); g.quadraticCurveTo(36, 48, 30, 60); g.stroke();
    g.fillStyle = '#2f7d4f'; g.beginPath(); g.ellipse(41, 47, 8, 3.6, -0.5, 0, TAU); g.fill();
    g.fillStyle = '#d2283a'; circ(g, 32, 22, 16);
    g.strokeStyle = '#7a1420'; g.lineWidth = 2.6;
    g.beginPath(); g.arc(32, 22, 9.5, 0.4, 5); g.stroke();
    g.beginPath(); g.arc(33, 22, 4.2, 2, 7); g.stroke();
  }
};
export const VOLTA_INTEIRA = { tat_tribal: true };   // dá a volta no braço, nos dois
export function desenharTatuagem(id) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  if (TATUAGENS[id]) TATUAGENS[id](cv.getContext('2d'));
  return cv;
}
export function texturaTatuagem(id) {
  const t = new THREE.CanvasTexture(desenharTatuagem(id));
  t.colorSpace = THREE.SRGBColorSpace;
  if (VOLTA_INTEIRA[id]) { t.wrapS = THREE.RepeatWrapping; t.repeat.x = 3; }
  return t;
}
