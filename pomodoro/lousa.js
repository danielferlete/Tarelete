// Quadro branco da sala: um só para todos os cenários. Guarda traços de caneta, post-its, textos
// e adesivos no documento "<sala>.lousa"; o mesmo desenho aparece na janela de edição e no
// flipchart 3D do cenário (o app usa `tela` como textura).
// Coordenadas sempre no quadro lógico de 1200 × 800.

const W = 1200, H = 800;
const CANETAS = ['#22252b', '#e5533d', '#2f6fd6', '#2a9d5c', '#8a4fd6'];
const NOMES_CANETA = ['Preta', 'Vermelha', 'Azul', 'Verde', 'Roxa'];
const ESPESSURAS = [4, 8, 16], NOMES_ESP = ['Fina', 'Média', 'Grossa'];
const PAPEIS = ['#ffe873', '#ffb3c7', '#a8dcff', '#b9eeb0'], NOMES_PAPEL = ['Amarelo', 'Rosa', 'Azul', 'Verde'];
const FONTES = [30, 48, 76], NOMES_FONTE = ['P', 'M', 'G'];
const ADESIVOS = ['⭐', '❤️', '✅', '🍅', '🔥', '🎯', '💡', '😄', '👍', '☕', '🌈', '⚡', '🎉', '🚀', '🧠', '📌'];
const POSTIT = 180, FONTE_POSTIT = 24, ADESIVO = 72;
const MAX_ITENS = 300, MAX_BYTES = 180000, MAX_PONTOS = 250, MAX_TEXTO = 120;
const FAMILIA = 'Nunito, ui-rounded, system-ui, "Segoe UI", "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
const FERRAMENTAS = [
  ['caneta', 'Caneta', 'Arraste para desenhar.'],
  ['borracha', 'Borracha', 'Clique ou arraste sobre o que quer apagar.'],
  ['postit', 'Post-it', 'Clique no quadro para colar um post-it e digite. Enter confirma.'],
  ['texto', 'Texto', 'Clique no quadro e digite. Enter confirma.'],
  ['adesivo', 'Adesivo', 'Escolha um adesivo e clique no quadro para colar.'],
  ['mover', 'Mover', 'Arraste post-its, textos e adesivos. Dois cliques num texto para editar.']
];

const lim = (v, a, b) => Math.min(b, Math.max(a, v));
const int = (v, a, b) => lim(Math.round(Number(v) || 0), a, b);
const b36 = n => (n < 36 ? '0' : '') + n.toString(36);
const codificar = pts => pts.map(p => b36(p[0]) + b36(p[1])).join('');
function decodificar(s) {
  const o = [];
  for (let i = 0; i + 4 <= s.length; i += 4) o.push([lim(parseInt(s.slice(i, i + 2), 36), 0, W), lim(parseInt(s.slice(i + 2, i + 4), 36), 0, H)]);
  return o;
}
const novoId = () => Math.random().toString(36).slice(2, 10).padEnd(6, '0');

// Tudo o que vem do documento foi escrito por outras pessoas: validar antes de usar.
function normalizarItem(a) {
  if (!a || typeof a !== 'object') return null;
  const i = String(a.i || ''), u = String(a.u || '').slice(0, 64);
  if (!/^[a-z0-9]{4,16}$/.test(i)) return null;
  if (a.k === 't') {
    const p = String(a.p || '');
    if (!/^[0-9a-z]+$/.test(p) || p.length % 4 || p.length > MAX_PONTOS * 4) return null;
    return { i, u, k: 't', c: int(a.c, 0, 4), w: int(a.w, 0, 2), p };
  }
  const x = int(a.x, 0, W), y = int(a.y, 0, H);
  if (a.k === 'a') return { i, u, k: 'a', x, y, s: int(a.s, 0, ADESIVOS.length - 1) };
  const tx = String(a.tx || '').slice(0, MAX_TEXTO).replace(/[\uD800-\uDBFF]$/, '');
  if (!tx.trim()) return null;
  if (a.k === 'p') return { i, u, k: 'p', x, y, c: int(a.c, 0, 3), tx };
  if (a.k === 'x') return { i, u, k: 'x', x, y, c: int(a.c, 0, 4), s: int(a.s, 0, 2), tx };
  return null;
}
function normalizar(bruto) {
  const l = bruto && Array.isArray(bruto.itens) ? bruto.itens : [], vistos = new Set(), o = [];
  for (const a of l.slice(-MAX_ITENS)) {
    const it = normalizarItem(a);
    if (it && !vistos.has(it.i)) { vistos.add(it.i); o.push(it); }
  }
  return o;
}
// As mudanças são refeitas por cima de cada foto do servidor: precisam dar o mesmo resultado
// se aplicadas duas vezes.
function aplicar(l, op) {
  if (op.tipo === 'add') { if (!l.some(a => a.i === op.item.i)) l.push(Object.assign({}, op.item)); }
  else if (op.tipo === 'del') l = l.filter(a => !op.ids.includes(a.i));
  else {
    const a = l.find(k => k.i === op.i);
    if (a && a.k !== 't') { if (op.tipo === 'mover') { a.x = op.x; a.y = op.y; } else if (a.k !== 'a') a.tx = op.tx; }
  }
  return l;
}

// ── Desenho ──
const medidor = document.createElement('canvas').getContext('2d');
// Quebra o texto em linhas que cabem na largura (respeita as quebras digitadas).
function quebrar(texto, fonte, larg, maxLinhas) {
  medidor.font = fonte;
  const linhas = [];
  for (const par of texto.split('\n')) {
    let atual = '';
    for (const palavra of par.split(' ')) {
      let resto = palavra;
      const tenta = atual ? atual + ' ' + resto : resto;
      if (medidor.measureText(tenta).width <= larg) { atual = tenta; continue; }
      if (atual) { linhas.push(atual); atual = ''; }
      while (medidor.measureText(resto).width > larg && resto.length > 1) {
        let n = resto.length - 1;
        while (n > 1 && medidor.measureText(resto.slice(0, n)).width > larg) n--;
        linhas.push(resto.slice(0, n));
        resto = resto.slice(n);
      }
      atual = resto;
    }
    linhas.push(atual);
  }
  return maxLinhas ? linhas.slice(0, maxLinhas) : linhas;
}
const fonteTexto = s => `800 ${FONTES[s]}px ${FAMILIA}`;
const FONTE_P = `700 ${FONTE_POSTIT}px ${FAMILIA}`;
function linhasDe(it) {
  if (it.k === 'p') return quebrar(it.tx, FONTE_P, POSTIT - 28, 5);
  return quebrar(it.tx, fonteTexto(it.s), Math.max(120, W - it.x - 12), 0);
}
// Caixa que o item ocupa: [x, y, largura, altura].
function caixaDe(it) {
  if (it.k === 'p') return [it.x, it.y, POSTIT, POSTIT];
  if (it.k === 'a') return [it.x - ADESIVO / 2, it.y - ADESIVO / 2, ADESIVO, ADESIVO];
  const l = linhasDe(it);
  medidor.font = fonteTexto(it.s);
  return [it.x, it.y, Math.max(20, ...l.map(k => medidor.measureText(k).width)), l.length * FONTES[it.s] * 1.2];
}
function pintarTraco(ctx, pts, c, w) {
  if (!pts.length) return;
  ctx.strokeStyle = ctx.fillStyle = CANETAS[c];
  ctx.lineWidth = ESPESSURAS[w];
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.beginPath();
  if (pts.length === 1) { ctx.arc(pts[0][0], pts[0][1], ESPESSURAS[w] / 2, 0, 7); ctx.fill(); return; }
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) ctx.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
  const u = pts[pts.length - 1];
  ctx.lineTo(u[0], u[1]);
  ctx.stroke();
}
function pintarItem(ctx, it, pontos) {
  if (it.k === 't') return void pintarTraco(ctx, pontos(it), it.c, it.w);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  if (it.k === 'p') {
    ctx.save();
    ctx.shadowColor = 'rgba(40,30,10,.3)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
    ctx.fillStyle = PAPEIS[it.c];
    ctx.fillRect(it.x, it.y, POSTIT, POSTIT);
    ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,.07)';
    ctx.fillRect(it.x, it.y, POSTIT, 16);
    ctx.fillStyle = '#2b2622';
    ctx.font = FONTE_P;
    linhasDe(it).forEach((l, n) => ctx.fillText(l, it.x + 14, it.y + 26 + n * FONTE_POSTIT * 1.2));
  } else if (it.k === 'x') {
    ctx.fillStyle = CANETAS[it.c];
    ctx.font = fonteTexto(it.s);
    linhasDe(it).forEach((l, n) => ctx.fillText(l, it.x, it.y + FONTES[it.s] * 0.1 + n * FONTES[it.s] * 1.2));
  } else {
    ctx.font = `${ADESIVO * 0.86}px ${FAMILIA}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#000';
    ctx.fillText(ADESIVOS[it.s], it.x, it.y + 3);
  }
}
function pintar(ctx, escala, itens, pontos, oculto) {
  ctx.setTransform(escala, 0, 0, escala, 0, 0);
  ctx.fillStyle = '#fffefa';
  ctx.fillRect(0, 0, W, H);
  for (const it of itens) if (it.i !== oculto) pintarItem(ctx, it, pontos);
}
function distSegmento(px, py, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d2 = dx * dx + dy * dy;
  const t = d2 ? lim(((px - a[0]) * dx + (py - a[1]) * dy) / d2, 0, 1) : 0;
  return Math.hypot(px - a[0] - t * dx, py - a[1] - t * dy);
}

// backend: () => backend atual · meuUid: () => uid · podeUsar: () => bool (logado e com conta)
// aoMudar: o desenho mudou (atualizar a textura) · aoAvisar(codigo): 'cheio' | 'erro' | 'entrar'
export function criarLousa({ modal, backend, meuUid, podeUsar, aoMudar, aoAvisar }) {
  let sala = '', cancelar = null, servidor = [], itens = [], pend = [];
  const cachePontos = new Map();
  const pontos = it => {
    let p = cachePontos.get(it.i);
    if (!p) { p = decodificar(it.p); cachePontos.set(it.i, p); }
    return p;
  };

  // Tela que vira textura no cenário.
  const tela = document.createElement('canvas');
  tela.width = 1024; tela.height = Math.round(1024 * H / W);
  const ctxTela = tela.getContext('2d');

  // ── Janela de edição ──
  const area = modal.querySelector('.lousa-area'), cv = modal.querySelector('canvas'), ctx = cv.getContext('2d');
  const barra = modal.querySelector('.lousa-barra'), dica = modal.querySelector('.lousa-dica');
  const base = document.createElement('canvas'), ctxBase = base.getContext('2d');
  const op = { f: 'caneta', cor: 0, esp: 1, papel: 0, fonte: 1, adesivo: 0 };
  let traco = null, arrasto = null, caixa = null, oculto = '', apagando = false, quadro = 0;
  const aberto = () => !modal.hidden;

  function repintar() {
    pintar(ctxTela, tela.width / W, itens, pontos, '');
    aoMudar();
    if (aberto()) pintarBase();
  }
  function pintarBase() {
    const lista = arrasto && arrasto.moveu ? itens.map(a => (a.i === arrasto.it.i ? Object.assign({}, a, { x: arrasto.x, y: arrasto.y }) : a)) : itens;
    pintar(ctxBase, base.width / W, lista, pontos, oculto);
    redesenhar();
  }
  function redesenhar() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(base, 0, 0);
    if (traco) { ctx.setTransform(cv.width / W, 0, 0, cv.width / W, 0, 0); pintarTraco(ctx, traco, op.cor, op.esp); }
  }
  function ajustar() {
    if (!aberto()) return;
    const larg = Math.round(area.clientWidth * Math.min(2, devicePixelRatio || 1));
    if (!larg || larg === cv.width) return;
    cv.width = base.width = larg;
    cv.height = base.height = Math.round(larg * H / W);
    pintarBase();
    if (caixa) posicionarCaixa();
  }
  if ('ResizeObserver' in self) new ResizeObserver(ajustar).observe(area);
  addEventListener('resize', ajustar);

  // ── Dados ──
  function refazer() {
    itens = pend.reduce((l, o) => aplicar(l, o), servidor.map(a => Object.assign({}, a)));
    repintar();
  }
  function enviar(o) {
    if (!sala || !podeUsar()) { aoAvisar('entrar'); return false; }
    if (o.tipo === 'add' && (itens.length >= MAX_ITENS || JSON.stringify(itens).length + JSON.stringify(o.item).length > MAX_BYTES)) { aoAvisar('cheio'); return false; }
    const s = sala, tirar = () => { pend = pend.filter(x => x !== o); if (s === sala) refazer(); };
    pend.push(o);
    refazer();
    backend().transacao(s + '.lousa', bruto => {
      const l = normalizar(bruto);
      if (o.tipo === 'add' && l.length >= MAX_ITENS) return undefined;
      return { v: 1, itens: aplicar(l, o) };
    }).then(() => setTimeout(tirar, 1500), e => { tirar(); aoAvisar('erro', e); });
    return true;
  }
  const adicionar = item => enviar({ tipo: 'add', item: Object.assign({ i: novoId(), u: meuUid() }, item) });
  function trocarSala(id) {
    if (id === sala) return;
    if (cancelar) cancelar();
    cancelar = null;
    sala = id;
    servidor = []; pend = [];
    cachePontos.clear();
    fecharCaixa(false);
    refazer();
    if (id) cancelar = backend().assinar(id + '.lousa', bruto => { if (sala === id) { servidor = normalizar(bruto); refazer(); } }, e => aoAvisar('erro', e));
  }

  // ── Barra de ferramentas ──
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
  const botao = (cls, txt, titulo, ligado, clique) => {
    const b = el('button', cls, txt);
    b.type = 'button';
    if (titulo) { b.title = titulo; b.setAttribute('aria-label', titulo); }
    if (ligado !== null) b.setAttribute('aria-pressed', String(ligado));
    b.onclick = clique;
    return b;
  };
  function renderBarra() {
    barra.textContent = '';
    const grupo = () => barra.appendChild(el('div', 'lousa-grupo'));
    const g1 = grupo();
    for (const [id, nome] of FERRAMENTAS) g1.append(botao('opcao', nome, '', op.f === id, () => { fecharCaixa(true); op.f = id; renderBarra(); }));
    if (op.f === 'caneta' || op.f === 'texto') {
      const g = grupo();
      CANETAS.forEach((c, n) => { const b = botao('amostra', '', 'Caneta ' + NOMES_CANETA[n].toLowerCase(), op.cor === n, () => { op.cor = n; renderBarra(); }); b.style.background = c; g.append(b); });
      const g2 = grupo();
      if (op.f === 'caneta') NOMES_ESP.forEach((nome, n) => g2.append(botao('opcao', nome, '', op.esp === n, () => { op.esp = n; renderBarra(); })));
      else NOMES_FONTE.forEach((nome, n) => g2.append(botao('opcao', nome, 'Tamanho da letra: ' + ['pequena', 'média', 'grande'][n], op.fonte === n, () => { op.fonte = n; renderBarra(); })));
    } else if (op.f === 'postit') {
      const g = grupo();
      PAPEIS.forEach((c, n) => { const b = botao('amostra', '', 'Post-it ' + NOMES_PAPEL[n].toLowerCase(), op.papel === n, () => { op.papel = n; renderBarra(); }); b.style.background = c; g.append(b); });
    } else if (op.f === 'adesivo') {
      const g = grupo();
      ADESIVOS.forEach((a, n) => g.append(botao('lousa-adesivo', a, '', op.adesivo === n, () => { op.adesivo = n; renderBarra(); })));
    }
    const g3 = grupo();
    g3.classList.add('fim');
    g3.append(
      botao('mini', 'Desfazer', 'Apaga a última coisa que você pôs no quadro', null, desfazer),
      botao('mini', 'Limpar tudo', 'Apaga o quadro inteiro, para todo mundo', null, limparTudo)
    );
    dica.textContent = FERRAMENTAS.find(f => f[0] === op.f)[2];
    cv.dataset.f = op.f;
    if (caixa) estilizarCaixa();
  }
  function desfazer() {
    fecharCaixa(false);
    const eu = meuUid();
    for (let n = itens.length - 1; n >= 0; n--) if (itens[n].u === eu) return void enviar({ tipo: 'del', ids: [itens[n].i] });
  }
  function limparTudo() {
    fecharCaixa(false);
    if (!itens.length || !confirm('Apagar o quadro inteiro? Ele some para todo mundo da sala.')) return;
    enviar({ tipo: 'del', ids: itens.map(a => a.i) });
  }

  // ── Ponteiro ──
  function ponto(e) {
    const r = cv.getBoundingClientRect();
    return [int((e.clientX - r.left) / r.width * W, 0, W - 1), int((e.clientY - r.top) / r.height * H, 0, H - 1)];
  }
  function acertou(it, x, y) {
    if (it.k === 't') {
      const p = pontos(it), folga = ESPESSURAS[it.w] / 2 + 9;
      if (p.length === 1) return Math.hypot(x - p[0][0], y - p[0][1]) <= folga;
      for (let n = 1; n < p.length; n++) if (distSegmento(x, y, p[n - 1], p[n]) <= folga) return true;
      return false;
    }
    const [cx, cy, w, h] = caixaDe(it);
    return x >= cx - 4 && x <= cx + w + 4 && y >= cy - 4 && y <= cy + h + 4;
  }
  // O que está por cima vem primeiro.
  function itemEm(x, y, semTraco) {
    for (let n = itens.length - 1; n >= 0; n--) if (!(semTraco && itens[n].k === 't') && acertou(itens[n], x, y)) return itens[n];
    return null;
  }
  function apagarEm(x, y) {
    const it = itemEm(x, y, false);
    if (it) enviar({ tipo: 'del', ids: [it.i] });
  }
  cv.addEventListener('pointerdown', e => {
    if (e.button) return;
    e.preventDefault();
    if (caixa) return void fecharCaixa(true);
    if (!podeUsar()) return void aoAvisar('entrar');
    const [x, y] = ponto(e);
    if (op.f === 'postit') return void abrirCaixa({ k: 'p', x: lim(x - POSTIT / 2, 0, W - POSTIT), y: lim(y - POSTIT / 2, 0, H - POSTIT), c: op.papel, tx: '' });
    if (op.f === 'texto') return void abrirCaixa({ k: 'x', x: lim(x, 0, W - 140), y: lim(y - FONTES[op.fonte] * 0.6, 0, H - FONTES[op.fonte] * 1.2), c: op.cor, s: op.fonte, tx: '' });
    if (op.f === 'adesivo') return void adicionar({ k: 'a', x, y, s: op.adesivo });
    try { cv.setPointerCapture(e.pointerId); } catch {}
    if (op.f === 'caneta') { traco = [[x, y]]; redesenhar(); }
    else if (op.f === 'borracha') { apagando = true; apagarEm(x, y); }
    else if (op.f === 'mover') {
      const it = itemEm(x, y, true);
      if (it) arrasto = { it, dx: x - it.x, dy: y - it.y, x: it.x, y: it.y, moveu: false };
    }
  });
  cv.addEventListener('pointermove', e => {
    if (!traco && !apagando && !arrasto) return;
    const [x, y] = ponto(e);
    if (traco) {
      const u = traco[traco.length - 1];
      if (Math.hypot(x - u[0], y - u[1]) < 3) return;
      traco.push([x, y]);
      redesenhar();
    } else if (apagando) apagarEm(x, y);
    else {
      const nx = lim(x - arrasto.dx, 0, W - 20), ny = lim(y - arrasto.dy, 0, H - 20);
      if (!arrasto.moveu && Math.hypot(nx - arrasto.x, ny - arrasto.y) < 4) return;
      arrasto.x = nx; arrasto.y = ny; arrasto.moveu = true;
      if (!quadro) quadro = requestAnimationFrame(() => { quadro = 0; pintarBase(); });
    }
  });
  function soltar() {
    if (traco) {
      let pts = traco;
      traco = null;
      // Traço comprido demais: fica com um ponto a cada tantos (e sempre o último).
      if (pts.length > MAX_PONTOS) { const passo = Math.ceil(pts.length / (MAX_PONTOS - 1)), u = pts[pts.length - 1]; pts = pts.filter((_, n) => n % passo === 0); pts.push(u); }
      if (!adicionar({ k: 't', c: op.cor, w: op.esp, p: codificar(pts) })) redesenhar();
    }
    if (arrasto) {
      const a = arrasto;
      arrasto = null;
      if (a.moveu) enviar({ tipo: 'mover', i: a.it.i, x: a.x, y: a.y });
    }
    apagando = false;
  }
  cv.addEventListener('pointerup', soltar);
  cv.addEventListener('pointercancel', () => { traco = null; arrasto = null; apagando = false; pintarBase(); });
  cv.addEventListener('dblclick', e => {
    if (op.f !== 'mover' || !podeUsar()) return;
    const [x, y] = ponto(e), it = itemEm(x, y, true);
    if (it && it.k !== 'a') abrirCaixa(Object.assign({}, it), it.i);
  });

  // ── Caixa de digitação (post-it e texto) ──
  function estilizarCaixa() {
    const c = caixa, k = area.clientWidth / W, s = c.el.style, it = c.it;
    if (!c.id) { if (it.k === 'p') it.c = op.papel; else { it.c = op.cor; it.s = op.fonte; } }
    s.left = it.x * k + 'px';
    s.top = it.y * k + 'px';
    if (it.k === 'p') {
      s.width = s.height = POSTIT * k + 'px';
      s.background = PAPEIS[it.c];
      s.color = '#2b2622';
      s.font = `700 ${FONTE_POSTIT * k}px/1.2 ${FAMILIA}`;
      s.padding = `${26 * k}px ${14 * k}px ${8 * k}px`;
    } else {
      s.width = Math.max(120, W - it.x - 12) * k + 'px';
      s.height = FONTES[it.s] * 1.2 * 3 * k + 'px';
      s.background = 'rgba(255,255,255,.6)';
      s.color = CANETAS[it.c];
      s.font = `800 ${FONTES[it.s] * k}px/1.2 ${FAMILIA}`;
      s.padding = `${FONTES[it.s] * 0.1 * k}px 0 0`;
    }
  }
  const posicionarCaixa = estilizarCaixa;
  function abrirCaixa(it, id = '') {
    fecharCaixa(true);
    const t = el('textarea', 'lousa-caixa' + (it.k === 'p' ? ' postit' : ''));
    t.maxLength = MAX_TEXTO;
    t.value = it.tx;
    t.setAttribute('aria-label', it.k === 'p' ? 'Texto do post-it' : 'Texto');
    caixa = { el: t, it, id };
    oculto = id;
    area.appendChild(t);
    estilizarCaixa();
    if (id) pintarBase();
    t.onkeydown = e => {
      e.stopPropagation();
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); fecharCaixa(true); }
      else if (e.key === 'Escape') fecharCaixa(false);
    };
    t.onblur = () => { if (caixa && caixa.el === t) fecharCaixa(true); };
    t.focus();
  }
  function fecharCaixa(gravar) {
    if (!caixa) return;
    const c = caixa, tx = c.el.value.replace(/\s+$/, '').slice(0, MAX_TEXTO).replace(/[\uD800-\uDBFF]$/, '');
    caixa = null;
    oculto = '';
    c.el.onblur = null;
    c.el.remove();
    if (gravar && tx.trim()) {
      if (c.id) { if (tx !== c.it.tx) enviar({ tipo: 'texto', i: c.id, tx }); }
      else adicionar(Object.assign({}, c.it, { tx }));
    }
    if (aberto()) pintarBase();
  }

  modal.addEventListener('pointerdown', e => { if (e.target === modal) fechar(); });
  modal.querySelector('[data-fechar]').onclick = () => fechar();
  function abrir() {
    if (!podeUsar()) return void aoAvisar('entrar');
    modal.hidden = false;
    renderBarra();
    cv.width = 0;
    ajustar();
  }
  function fechar() {
    if (!aberto()) return;
    fecharCaixa(true);
    traco = null; arrasto = null; apagando = false;
    modal.hidden = true;
  }
  refazer();

  return {
    tela, trocarSala, abrir, fechar,
    get aberto() { return aberto(); },
    get itens() { return itens; },
    depurar: { adicionar, enviar, op }
  };
}
