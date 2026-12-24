// O que as aberturas do México, de Buenos Aires e do Fundo do mar têm em comum: letras, carimbo, corrida, fundo de perto.
import { W, H, TRACO, COR, pi, sen, cos, lim, mix, faixa, sai, passa, acaso, caminho, pinta, elipse, cara, gato, galope, raios, camera, vista } from '../abertura.js?v=75';

export const nova = (w, h) => { const k = document.createElement('canvas'); k.width = w; k.height = h; return k; };
// Desfoque sem filtro (o Safari não tem): encolhe aos poucos e cresce de volta aos poucos.
export function desfocar(img) {
  for (const w of [800, 400, 200, 100, 60, 120, 240, 480, 960]) {
    const k = nova(w, Math.round(w * 9 / 16)), x = k.getContext('2d');
    x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, k.width, k.height); img = k;
  }
  return img;
}
export function degrade(c, y0, y1, cores, x = 0, y = 0, w = W, h = H) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  cores.forEach(([k, cor]) => g.addColorStop(k, cor));
  c.fillStyle = g; c.fillRect(x, y, w, h);
}
// Grito de quadrinho, com letra reta: contorno escuro, fio branco e a cor por dentro.
export function brado(c, txt, x, y, tam, rot, cor, k = 1) {
  if (k <= 0) return;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k);
  c.font = `900 ${tam}px Nunito,system-ui,"Segoe UI",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.lineWidth = tam * 0.34; c.strokeStyle = TRACO; c.strokeText(txt, 0, 0);
  c.lineWidth = tam * 0.17; c.strokeStyle = '#fff'; c.strokeText(txt, 0, 0);
  c.fillStyle = cor; c.fillText(txt, 0, 0); c.restore();
}
// Mantém dentro da tela o que tem `meia` de meia largura (as telas em pé e as 4:3 cortam os lados).
export const lado = (x, meia) => lim(x, 800 - vista / 2 + meia, 800 + vista / 2 - meia);
export const estreita = () => vista < 1300;
// Palavra grande do título: as letras caem uma por vez, cada uma com a sua cor.
export function letreiro(c, txt, x, y, tam, cores, l, a, { traco = TRACO, passo = 0.055, folga = 0 } = {}) {
  const fonte = () => { c.font = `900 ${tam}px Nunito,system-ui,"Segoe UI",sans-serif`; };
  c.save(); fonte();
  const cabe = (vista - 90) / c.measureText(txt).width;
  if (cabe < 1) { tam *= cabe; fonte(); }
  c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  const larg = [...txt].map((_, i) => c.measureText(txt.slice(0, i)).width + i * folga), total = c.measureText(txt).width + (txt.length - 1) * folga;
  for (const camada of [0, 1]) [...txt].forEach((ch, i) => {
    const k = faixa(l, a + i * passo, a + i * passo + 0.26); if (k <= 0 || ch === ' ') return;
    const w = c.measureText(ch).width, e = passa(k);
    c.save(); c.translate(x - total / 2 + larg[i] + w / 2, y - 90 * (1 - e)); c.scale(1, 0.6 + 0.4 * e); c.globalAlpha = Math.min(1, k * 3);
    if (!camada) { c.lineWidth = tam * 0.16; c.strokeStyle = traco; c.strokeText(ch, -w / 2, 0); c.strokeText(ch, -w / 2, tam * 0.045); }
    else { c.fillStyle = cores[i % cores.length]; c.fillText(ch, -w / 2, 0); }
    c.restore();
  });
  c.restore();
  return total;
}
// O Jorge espiando no canto do título, sempre dentro da tela.
export function espia(c, l, a, s, sobre) {
  if (l <= a) return;
  const e = s * (vista < 1300 ? 0.72 : 1);
  cara(c, 800 + vista / 2 - 172 * e, 985 + 40 * (1 - e) - 165 * passa(faixa(l, a, a + 0.32)), e, { olhar: [-0.9, -0.5], boca: 'sorriso', gira: -0.1, palpebra: l > a + 0.66 && l < a + 0.78 ? 1 : 0, sobre });
}
// Frase que aparece da esquerda para a direita.
export function frase(c, txt, x, y, tam, cor, k, traco) {
  if (k <= 0) return;
  c.save(); c.font = `900 ${tam}px Nunito,system-ui,"Segoe UI",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  const w = c.measureText(txt).width + tam;
  c.beginPath(); c.rect(x - w / 2, y - tam, w * k, tam * 2); c.clip();
  if (traco) { c.lineWidth = tam * 0.2; c.strokeStyle = traco; c.strokeText(txt, x, y); }
  c.fillStyle = cor; c.fillText(txt, x, y); c.restore();
}
export function carimbo(c, x, y, q, fundo, pata) {
  if (q <= 0) return;
  c.save(); c.translate(Math.min(x, 800 + vista / 2 - 78), y); c.rotate(-0.12); const e = mix(2.2, 1, sai(q)); c.scale(e, e); c.globalAlpha = q;
  c.beginPath(); c.roundRect(-58, -58, 116, 116, 14); c.fillStyle = fundo; c.fill(); c.fillStyle = pata; elipse(c, 0, 18, 26, 21); c.fill();
  for (const [a, b] of [[-34, -8], [-13, -30], [13, -30], [34, -8]]) { elipse(c, a, b, 10, 13); c.fill(); }
  c.restore();
}
// O Jorge de pertinho, com o pescoço e o peito.
export function deFrente(c, rosto, cy = 480) {
  caminho(c, [[500, 960], [560, cy + 210, 700, cy + 180], [900, cy + 180], [1050, cy + 210, 1110, 960]], true); pinta(c, COR.pelo, 14);
  caminho(c, [[680, 960], [690, cy + 240, 800, cy + 220], [910, cy + 240, 930, 960]], true); pinta(c, COR.claro, 0);
  cara(c, 800, cy, 3.1, rosto);
}
export function fundoDePerto(c, t, claro, borda, risco) {
  const g = c.createRadialGradient(800, 450, 80, 800, 450, 950); g.addColorStop(0, claro); g.addColorStop(1, borda); c.fillStyle = g; c.fillRect(0, 0, W, H);
  raios(c, 800, 450, t, risco, 80, 520);
}
export function brilho(c, x, y, r, a) {
  if (r <= 0) return;
  c.save(); c.translate(x, y); c.rotate(a);
  caminho(c, [[0, -r], [r * 0.1, -r * 0.1, r, 0], [r * 0.1, r * 0.1, 0, r], [-r * 0.1, r * 0.1, -r, 0], [-r * 0.1, -r * 0.1, 0, -r]], true); pinta(c, '#fff', 0); c.restore();
}
// Espia, pula e pousa em cima da mesa (o começo da cena). O tampo fica em y = 660.
export function subirNaMesa(c, t, { pulo, pouso, x = 540, po = '#fff3df', extra = {} }, sentadoEm) {
  if (t < pulo) {
    const s = passa(faixa(t, 0.12, 0.42)) - Math.pow(faixa(t, 0.6, 0.74), 2);
    c.save(); c.beginPath(); c.rect(-200, -200, W + 400, 859); c.clip();
    cara(c, x - 60, 790 - 150 * s, 1, Object.assign({ olhar: [0.8, -0.2], orelha: sen(t * 26) * 0.12 }, extra)); c.restore();
  } else if (t < pouso) {
    const j = faixa(t, pulo, pouso), y = mix(960, 660, j) - 300 * sen(j * pi) * (1 - j * 0.35);
    c.save(); if (j < 0.4) { c.beginPath(); c.rect(-200, -200, W + 400, 859); c.clip(); }
    gato(c, mix(x - 150, x, j), y, 0.92, Object.assign(galope(mix(1.9, 0.6, j)), { gira: mix(-0.75, 0.2, j) }), Object.assign({ olhar: [0.6, 0.4], boca: 'aberta' }, extra)); c.restore();
  } else {
    const a = 1 - passa(faixa(t, pouso, pouso + 0.4)), v = sai(faixa(t, pouso, pouso + 0.5));
    for (const l of [-1, 1]) for (let i = 0; i < 3; i++) { c.globalAlpha = 1 - v; elipse(c, x + 5 + l * (70 + 130 * v + i * 26), 650 - i * 16 * v, 28 + 16 * v - i * 6, 22 + 12 * v - i * 5); pinta(c, po, 4); c.globalAlpha = 1; }
    sentadoEm(a);
  }
}
// Ladrilha uma coisa que passa: vel é a fração da velocidade da corrida.
export function roda(anda, vel, passo, fn, sobra = 500) {
  const d = anda * vel;
  for (let i = Math.floor(d / passo) - 1; i * passo - d < W + sobra; i++) fn(i * passo - d, i);
}
export function linhas(c, t, clara = 'rgba(255,255,255,.55)', escura = 'rgba(43,23,18,.26)') {
  const q = Math.floor(t * 16);
  for (let i = 0; i < 34; i++) { const yy = acaso(i + q * 3) * H, xx = acaso(i * 7 + q) * W, ll = 260 + 700 * acaso(i + q); if (Math.abs(yy - 700) < 170 && i % 3) continue; c.fillStyle = i % 4 ? clara : escura; c.fillRect(xx - ll / 2, yy, ll, 2 + 5 * acaso(i)); }
}
// O Jorge correndo: entra pela esquerda, fica no meio e dispara. Devolve onde ele está.
export function fuga(c, l, po, rosto, antes) {
  const x = l < 1.05 ? mix(-260, 820, passa(faixa(l, 0, 0.42))) : mix(820, 2200, Math.pow(faixa(l, 1.05, 1.4), 2)), f = l * 21, y = 830 - 46 * Math.max(0, sen(f + 0.6));
  c.globalAlpha = 0.28; elipse(c, x, 838, 230, 20); c.fillStyle = TRACO; c.fill(); c.globalAlpha = 1;
  for (let i = 0; i < 9; i++) { const v = (l * 3.2 + i / 9) % 1, r = 16 + 46 * v; c.globalAlpha = 1 - v; elipse(c, x - 230 - v * 420, 822 - v * 60 * acaso(i), r, r * 0.8); pinta(c, po, 5); c.globalAlpha = 1; }
  if (antes) antes(x, y);
  const p = galope(f);
  gato(c, x, y, 1.15, p, Object.assign({ olhar: [1, 0], boca: 'aberta', orelha: 0.75, suor: true }, rosto));
  return { x, y, cx: x + p.cab[0] * 1.15, cy: y + p.cab[1] * 1.15 };
}
export function confete(c, x, y, l, n, cores, forca = 1) {
  for (let i = 0; i < n; i++) {
    const vx = (acaso(i) - 0.5) * 1500 * forca, vy = (380 + 700 * acaso(i + 50)) * forca, px = x + vx * l, py = y - vy * l + 900 * l * l, a = l * 9 * (acaso(i + 9) + 0.3) + i, s = 11 + 12 * acaso(i + 70);
    c.save(); c.translate(px, py); c.rotate(a); c.scale(1, Math.abs(cos(a * 1.7)) * 0.8 + 0.2); c.fillStyle = cores[i % cores.length]; c.fillRect(-s, -s * 0.5, s * 2, s); c.restore();
  }
}
export { W, H, TRACO, COR, pi, sen, cos, lim, mix, faixa, sai, passa, acaso, caminho, pinta, elipse, cara, gato, galope, raios, camera };
