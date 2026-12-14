// Pomodoro em grupo: liga a cena 3D, o timer compartilhado, os assentos e o editor de personagem.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  criarPersonagem, normalizarChar, charAleatorio, PRESETS,
  PELES, CORES_CABELO, CORES_ROUPA, CORES_CALCA, CABELOS, ACESSORIOS
} from './personagem.js';
import { criarMesa, CENARIOS, CORES_ASSENTO } from './cenarios.js';
import { criarBackendFirebase, criarBackendLocal } from './sync.js';

const $ = s => document.querySelector(s);
const LS = {
  get(k, padrao) { try { const v = localStorage.getItem(k); return v === null ? padrao : JSON.parse(v); } catch { return padrao; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* armazenamento cheio ou bloqueado */ } }
};

const EXPIRA = 150000;  // assento sem sinal por esse tempo é considerado livre
const BATIDA = 30000;   // intervalo do sinal de presença
const CENAS = Object.keys(CENARIOS);
const lim = (v, a, b, padrao) => { v = Math.round(Number(v)); return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : padrao; };
const clonar = o => JSON.parse(JSON.stringify(o));

const estado = {
  backend: null, usuario: null, salaId: '', sala: null, servidor: null,
  meu: -1,    // assento onde estou, segundo a sala
  quero: -1,  // assento que pedi (o sinal de presença tenta mantê-lo)
  char: normalizarChar(LS.get('pomo-char', PRESETS[0])),
  nome: String(LS.get('pomo-nome', '') || ''),
  som: LS.get('pomo-som', true) !== false,
  avisos: LS.get('pomo-avisos', false) === true
};
const agora = () => (estado.backend ? estado.backend.agora() : Date.now());
const uid = () => (estado.usuario ? estado.usuario.uid : '');

// ───────────────────────── Estado da sala ─────────────────────────

function normalizarCfg(c) {
  c = c || {};
  return { qtd: lim(c.qtd, 1, 12, 4), foco: lim(c.foco, 1, 120, 25), pausa: lim(c.pausa, 1, 60, 5) };
}
function salaNova() {
  const cena = LS.get('pomo-cena', 'casa');
  return {
    v: 1, cena: CENAS.includes(cena) ? cena : 'casa', cfg: normalizarCfg(LS.get('pomo-cfg', null)),
    timer: { status: 'idle', inicio: 0, acum: 0 }, seats: {}
  };
}
function normalizarSala(b) {
  if (!b || typeof b !== 'object') return salaNova();
  const t = b.timer || {};
  const s = {
    v: 1,
    cena: CENAS.includes(b.cena) ? b.cena : 'casa',
    cfg: normalizarCfg(b.cfg),
    timer: {
      status: ['idle', 'running', 'paused'].includes(t.status) ? t.status : 'idle',
      inicio: Number(t.inicio) || 0, acum: Math.max(0, Number(t.acum) || 0)
    },
    seats: {}
  };
  for (let i = 0; i < 4; i++) {
    const o = b.seats && b.seats[i];
    if (o && typeof o.uid === 'string' && o.uid) {
      s.seats[i] = { uid: o.uid, nome: String(o.nome || '').slice(0, 20), char: normalizarChar(o.char), seen: Number(o.seen) || 0 };
    }
  }
  return s;
}
const vivo = (o, t) => (o && o.uid && t - o.seen < EXPIRA ? o : null);
function limpar(s, t) {
  for (const k of Object.keys(s.seats)) if (!vivo(s.seats[k], t)) delete s.seats[k];
}

// Todo mundo calcula a mesma etapa a partir do mesmo instante de início.
function calcular(s, t) {
  const F = s.cfg.foco * 60000, P = s.cfg.pausa * 60000, N = s.cfg.qtd;
  const total = N * F + (N - 1) * P, ciclo = F + P;
  const tm = s.timer;
  if (tm.status === 'idle') return { fase: 'ocioso', indice: 0, restante: F, duracao: F, feitos: 0, pausado: false };
  const e = tm.acum + (tm.status === 'running' ? Math.max(0, t - tm.inicio) : 0);
  if (e >= total) return { fase: 'fim', indice: N, restante: 0, duracao: F, feitos: N, pausado: false };
  const k = Math.floor(e / ciclo), r = e - k * ciclo;
  const pausado = tm.status === 'paused';
  if (r < F) return { fase: 'foco', indice: k, restante: F - r, duracao: F, feitos: k, pausado };
  return { fase: 'pausa', indice: k, restante: ciclo - r, duracao: P, feitos: k + 1, pausado };
}

// ───────────────────────── Cena 3D ─────────────────────────

const canvas = $('#cena');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;

const cena = new THREE.Scene();
cena.background = new THREE.Color('#1c1a22');
const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 600);
camera.position.set(1.2, 2.3, 5.1);
const controles = new OrbitControls(camera, canvas);
controles.target.set(0, 1.05, 0);
controles.enableDamping = true;
controles.dampingFactor = 0.08;
controles.enablePan = false;
controles.minDistance = 3.6;
controles.maxDistance = 6.6;
controles.minPolarAngle = 0.55;
controles.maxPolarAngle = 1.48;
controles.rotateSpeed = 0.6;
controles.zoomSpeed = 0.6;

const mesa = criarMesa();
cena.add(mesa.grupo);

let cenario = null, cenaAtual = null;
function descartar(obj) {
  obj.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
    ms.forEach(m => { if (m.map) m.map.dispose(); m.dispose(); });
  });
}
function trocarCenario(id) {
  if (!CENARIOS[id]) id = 'casa';
  const primeira = !cenario;
  if (cenario) { cena.remove(cenario.grupo); descartar(cenario.grupo); }
  cenario = CENARIOS[id].criar();
  cenaAtual = id;
  cena.add(cenario.grupo);
  cena.fog = cenario.neblina;
  mesa.tema(CENARIOS[id].tema);
  document.querySelectorAll('.cenario').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
  if (!primeira) {
    const veu = $('#veu');
    veu.style.transition = 'none';
    veu.style.opacity = '1';
    void veu.offsetWidth;
    veu.style.transition = 'opacity .7s ease';
    veu.style.opacity = '0';
  }
}

// Câmera gira para mostrar de frente quem acabou de sentar.
let giro = null;
function focarCamera(i) {
  const a = mesa.assentos[i];
  const de = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controles.target));
  let d = Math.atan2(-a.pos.x, -a.pos.z) + 0.5 - de.theta;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  giro = { t: 0, de, para: { radius: 5.4, phi: 1.33, theta: de.theta + d } };
}
controles.addEventListener('start', () => { giro = null; });
function avancarGiro(dt) {
  giro.t = Math.min(1, giro.t + dt / 1.3);
  const k = giro.t * giro.t * (3 - 2 * giro.t);
  const m = c => giro.de[c] + (giro.para[c] - giro.de[c]) * k;
  camera.position.setFromSpherical(new THREE.Spherical(m('radius'), m('phi'), m('theta'))).add(controles.target);
  if (giro.t >= 1) giro = null;
}

// Prévia do personagem no painel
const previa = (() => {
  const cv = $('#previa');
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  r.toneMapping = THREE.NeutralToneMapping;
  const c = new THREE.Scene();
  c.add(new THREE.HemisphereLight('#fff6ea', '#b9a48f', 1.8));
  const d = new THREE.DirectionalLight('#ffffff', 2.2);
  d.position.set(1.5, 2.5, 3);
  c.add(d);
  const cam = new THREE.PerspectiveCamera(27, 1, 0.1, 20);
  cam.position.set(0, 1.16, 2.25);
  cam.lookAt(0, 1.06, 0.03);
  const p = criarPersonagem(estado.char, { busto: true });
  c.add(p.grupo);
  return {
    p,
    dimensionar() {
      const w = cv.clientWidth, h = cv.clientHeight;
      if (!w || !h) return;
      r.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
    },
    desenhar(t, dt) {
      p.grupo.rotation.y = Math.sin(t * 0.7) * 0.45;
      p.atualizar(t, dt, 'ocioso');
      r.render(c, cam);
    }
  };
})();

function redimensionar() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w < h ? 56 : 44;
  // Desce a cena na tela: o topo fica coberto pelo painel do timer.
  camera.setViewOffset(w, h, 0, -Math.round(h * (w <= 1140 ? 0.11 : 0.08)), w, h);
  camera.updateProjectionMatrix();
  previa.dimensionar();
}
addEventListener('resize', redimensionar);

// ───────────────────────── Personagens nos assentos ─────────────────────────

const bonecos = [null, null, null, null];
function sincronizarBoneco(i, o) {
  const b = bonecos[i];
  if (!o) {
    if (b) { mesa.assentos[i].ancora.remove(b.p.grupo); b.p.descartar(); bonecos[i] = null; }
    mesa.ocupar(i, false);
    return;
  }
  const json = JSON.stringify(o.char);
  if (!b || b.uid !== o.uid) {
    if (b) { mesa.assentos[i].ancora.remove(b.p.grupo); b.p.descartar(); }
    const p = criarPersonagem(o.char);
    mesa.assentos[i].ancora.add(p.grupo);
    bonecos[i] = { uid: o.uid, json, p };
  } else if (b.json !== json) {
    b.p.definir(o.char);
    b.json = json;
  }
  mesa.ocupar(i, true);
}

const rotulos = mesa.assentos.map(() => {
  const d = document.createElement('div');
  d.className = 'rotulo';
  d.hidden = true;
  $('#rotulos').appendChild(d);
  return d;
});
const pontoRotulo = mesa.assentos.map(a => a.pos.clone().setY(1.66));
const vProj = new THREE.Vector3();
function posicionarRotulos() {
  const w = innerWidth, h = innerHeight;
  for (let i = 0; i < 4; i++) {
    if (rotulos[i].hidden) continue;
    vProj.copy(pontoRotulo[i]).project(camera);
    const fora = vProj.z > 1;
    rotulos[i].style.visibility = fora ? 'hidden' : 'visible';
    if (!fora) rotulos[i].style.transform = `translate(${((vProj.x * 0.5 + 0.5) * w).toFixed(1)}px,${((-vProj.y * 0.5 + 0.5) * h).toFixed(1)}px) translate(-50%,-100%)`;
  }
}

// ───────────────────────── Sala: leitura e escrita ─────────────────────────

let avisoRegrasVisto = false;
function tratarErro(e) {
  console.error(e);
  const negado = e && (e.code === 'permission-denied' || /insufficient permissions/i.test(e.message || ''));
  if (negado) {
    if (!avisoRegrasVisto) { avisoRegrasVisto = true; $('#aviso-regras').hidden = false; }
  } else {
    toast('Erro de conexão: ' + (e && e.message ? e.message : e));
  }
}

let cfgPendente = null, cfgTimer = 0;
let primeiroSnapshot = true;
function aoSnapshot(bruto) {
  estado.servidor = bruto ? normalizarSala(bruto) : null;
  estado.sala = estado.servidor ? clonar(estado.servidor) : salaNova();
  if (cfgPendente) estado.sala.cfg = Object.assign({}, cfgPendente);
  renderSala();
  if (primeiroSnapshot) {
    primeiroSnapshot = false;
    if (estado.meu >= 0) estado.quero = estado.meu; // recarreguei a página e continuo sentado
  }
}
function restaurar() {
  estado.sala = estado.servidor ? clonar(estado.servidor) : salaNova();
  renderSala();
}

// Aplica a mudança na hora (otimista) e confirma em transação no servidor.
// fn(sala, agora) devolve a sala alterada, ou undefined se a mudança não vale mais.
function mutar(fn, aoRecusar) {
  if (!estado.usuario) return false;
  const local = fn(clonar(estado.sala), agora());
  if (local === undefined) { if (aoRecusar) aoRecusar(); return false; }
  estado.sala = local;
  renderSala();
  estado.backend.transacao(estado.salaId, bruto => fn(normalizarSala(bruto), agora()))
    .then(r => { if (r === undefined) { restaurar(); if (aoRecusar) aoRecusar(); } })
    .catch(e => { tratarErro(e); restaurar(); });
  return true;
}

function sentar(i, depois) {
  if (!estado.usuario) return;
  const eu = uid();
  estado.quero = i;
  const ok = mutar((s, t) => {
    limpar(s, t);
    if (s.seats[i] && s.seats[i].uid !== eu) return undefined;
    for (const k of Object.keys(s.seats)) if (s.seats[k].uid === eu) delete s.seats[k];
    // Mesa vazia com sessão antiga terminada: começa do zero.
    if (!Object.keys(s.seats).length && calcular(s, t).fase === 'fim') s.timer = { status: 'idle', inicio: 0, acum: 0 };
    s.seats[i] = { uid: eu, nome: estado.nome, char: estado.char, seen: t };
    return depois ? depois(s, t) : s;
  }, () => { estado.quero = -1; toast('Esse assento acabou de ser ocupado.'); });
  if (ok) focarCamera(i);
}
function levantar() {
  const eu = uid();
  estado.quero = -1;
  mutar(s => {
    for (const k of Object.keys(s.seats)) if (s.seats[k].uid === eu) delete s.seats[k];
    return s;
  });
}
function sairDoAssento(salaId) {
  const eu = uid();
  if (!eu || !estado.backend) return Promise.resolve();
  return estado.backend.transacao(salaId, bruto => {
    if (!bruto) return undefined;
    const s = normalizarSala(bruto);
    let mudou = false;
    for (const k of Object.keys(s.seats)) if (s.seats[k].uid === eu) { delete s.seats[k]; mudou = true; }
    return mudou ? s : undefined;
  }).catch(() => {});
}

// Sinal de presença: renova meu assento e tira quem sumiu.
function batida() {
  const i = estado.quero, eu = uid();
  if (i < 0 || !eu) return;
  let perdido = false;
  estado.backend.transacao(estado.salaId, bruto => {
    perdido = false;
    const s = normalizarSala(bruto), t = agora();
    limpar(s, t);
    if (s.seats[i] && s.seats[i].uid !== eu) { perdido = true; return undefined; }
    s.seats[i] = { uid: eu, nome: estado.nome, char: estado.char, seen: t };
    return s;
  }).then(() => {
    if (perdido && estado.quero === i) { estado.quero = -1; toast('Seu assento foi ocupado enquanto você estava fora.'); }
  }).catch(tratarErro);
}

const acoes = {
  iniciar: (s, t) => { s.timer = { status: 'running', inicio: t, acum: 0 }; return s; },
  pausar: (s, t) => {
    if (s.timer.status !== 'running') return undefined;
    s.timer = { status: 'paused', inicio: 0, acum: s.timer.acum + Math.max(0, t - s.timer.inicio) };
    return s;
  },
  retomar: (s, t) => {
    if (s.timer.status !== 'paused') return undefined;
    s.timer = { status: 'running', inicio: t, acum: s.timer.acum };
    return s;
  },
  zerar: s => { s.timer = { status: 'idle', inicio: 0, acum: 0 }; return s; },
  pular: (s, t) => {
    const c = calcular(s, t);
    if (c.fase !== 'foco' && c.fase !== 'pausa') return undefined;
    const F = s.cfg.foco * 60000, ciclo = F + s.cfg.pausa * 60000;
    const alvo = c.fase === 'foco' ? c.indice * ciclo + F : (c.indice + 1) * ciclo;
    s.timer = { status: s.timer.status, inicio: t, acum: alvo };
    return s;
  }
};
function precisaSentar() {
  if (estado.meu >= 0) return false;
  toast('Sente à mesa para controlar o timer.');
  return true;
}
function assentoLivre() {
  const t = agora();
  for (let i = 0; i < 4; i++) if (!vivo(estado.sala.seats[i], t)) return i;
  return -1;
}

function definirCfg(campo, v) {
  if (!estado.usuario || estado.sala.timer.status !== 'idle') return;
  cfgPendente = Object.assign({}, cfgPendente || estado.sala.cfg, { [campo]: v });
  estado.sala.cfg = Object.assign({}, cfgPendente);
  LS.set('pomo-cfg', cfgPendente);
  tique();
  clearTimeout(cfgTimer);
  cfgTimer = setTimeout(() => {
    const c = cfgPendente;
    estado.backend.transacao(estado.salaId, bruto => {
      const s = normalizarSala(bruto);
      if (s.timer.status !== 'idle') return undefined;
      s.cfg = Object.assign({}, c);
      return s;
    }).catch(tratarErro).finally(() => { if (cfgPendente === c) cfgPendente = null; });
  }, 400);
}

let cancelarAssinatura = null;
function entrarSala(id) {
  if (cancelarAssinatura) { sairDoAssento(estado.salaId); cancelarAssinatura(); }
  estado.salaId = id;
  estado.servidor = null;
  estado.sala = salaNova();
  estado.quero = -1;
  cfgPendente = null;
  primeiroSnapshot = true;
  ultimaChave = null;
  $('#sala-nome').textContent = id;
  renderSala();
  cancelarAssinatura = estado.backend.assinar(id, aoSnapshot, tratarErro);
}
function idDaHash() {
  const m = /sala=([a-z0-9-]{1,24})/i.exec(location.hash);
  return m ? m[1].toLowerCase() : 'tarelete';
}

// ───────────────────────── Interface ─────────────────────────

let toastTimer = 0;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('visivel');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('visivel'), 3200);
}

// Assentos
const chips = mesa.assentos.map((a, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'assento';
  b.style.setProperty('--cor', CORES_ASSENTO[i]);
  b.innerHTML = '<i></i><b></b>';
  b.onclick = () => cliqueAssento(i);
  $('#assentos').appendChild(b);
  return b;
});
function cliqueAssento(i) {
  if (!estado.usuario) return;
  const o = vivo(estado.sala.seats[i], agora());
  if (!o) sentar(i);
  else if (o.uid === uid()) levantar();
  else toast(`Esse assento é de ${o.nome || 'outra pessoa'}.`);
}

function renderSala() {
  const s = estado.sala, t = agora();
  if (s.cena !== cenaAtual) trocarCenario(s.cena);
  let meu = -1, livres = 0;
  for (let i = 0; i < 4; i++) {
    const o = vivo(s.seats[i], t);
    const sou = !!o && o.uid === uid();
    if (sou) meu = i;
    if (!o) livres++;
    sincronizarBoneco(i, o);
    const chip = chips[i];
    chip.dataset.estado = !o ? 'livre' : sou ? 'meu' : 'outro';
    chip.lastChild.textContent = !o ? 'Livre' : sou ? 'Você · sair' : (o.nome || 'Alguém');
    chip.title = !o ? 'Sentar aqui' : sou ? 'Levantar da mesa' : (o.nome || '');
    chip.disabled = !estado.usuario;
    rotulos[i].hidden = !o;
    rotulos[i].textContent = o ? (o.nome || 'Alguém') : '';
    rotulos[i].classList.toggle('eu', sou);
  }
  estado.meu = meu;
  const dica = $('#dica');
  dica.hidden = !estado.usuario || meu >= 0;
  dica.textContent = livres ? 'Clique numa cadeira para sentar' : 'Mesa cheia — crie uma nova sala';
  tique();
}

// Timer
const elTempo = $('#tempo');
elTempo.innerHTML = '<span></span><span></span><span class="sep">:</span><span></span><span></span>';
const digitos = [...elTempo.querySelectorAll('span:not(.sep)')];
let ultimaChave = null, ultimoTexto = '', modo3d = 'ocioso', fase3d = 'ocioso', festaAte = 0;
const campos = { qtd: $('#cfg-qtd'), foco: $('#cfg-foco'), pausa: $('#cfg-pausa') };

function duracaoTexto(min) {
  const h = Math.floor(min / 60), m = min % 60;
  return h ? `${h}h${m ? String(m).padStart(2, '0') : ''}` : `${m} min`;
}

function tique() {
  const s = estado.sala;
  if (!s) return;
  const c = calcular(s, agora());
  const chave = c.fase + c.indice;
  if (ultimaChave !== null && chave !== ultimaChave && c.fase !== 'ocioso') anunciar(c, s);
  ultimaChave = chave;

  const seg = Math.ceil(c.restante / 1000);
  const texto = String(Math.floor(seg / 60)).padStart(2, '0') + String(seg % 60).padStart(2, '0');
  const rotulo = c.fase === 'ocioso' ? 'Pronto para começar'
    : c.fase === 'foco' ? `Foco ${c.indice + 1} de ${s.cfg.qtd}`
    : c.fase === 'pausa' ? 'Pausa' : 'Sessão concluída';
  const assinatura = [texto, rotulo, c.pausado, c.feitos, s.cfg.qtd, s.cfg.foco, s.cfg.pausa, s.timer.status, !!estado.usuario].join('|');
  if (assinatura !== ultimoTexto) {
    ultimoTexto = assinatura;
    for (let i = 0; i < 4; i++) digitos[i].textContent = texto[i];
    $('#fase').textContent = rotulo + (c.pausado ? ' · em espera' : '');
    $('#painel-timer').dataset.fase = c.fase;
    $('#painel-timer').dataset.status = s.timer.status;
    const pontos = $('#pontos');
    if (pontos.childElementCount !== s.cfg.qtd) {
      pontos.textContent = '';
      for (let i = 0; i < s.cfg.qtd; i++) pontos.appendChild(Object.assign(document.createElement('span'), { className: 'ponto' }));
    }
    [...pontos.children].forEach((p, i) => {
      p.classList.toggle('feito', i < c.feitos);
      p.classList.toggle('atual', c.fase === 'foco' && i === c.indice && !c.pausado);
    });
    const principal = $('#btn-principal');
    principal.textContent = c.fase === 'ocioso' ? 'Iniciar' : c.fase === 'fim' ? 'Nova sessão' : c.pausado ? 'Retomar' : 'Pausar';
    principal.disabled = !estado.usuario;
    $('#btn-pular').disabled = !estado.usuario || (c.fase !== 'foco' && c.fase !== 'pausa');
    $('#btn-reiniciar').disabled = !estado.usuario || c.fase === 'ocioso';
    const travado = !estado.usuario || s.timer.status !== 'idle';
    for (const k in campos) {
      if (document.activeElement !== campos[k]) campos[k].value = s.cfg[k];
      campos[k].disabled = travado;
    }
    document.querySelectorAll('.passo button').forEach(b => { b.disabled = travado; });
    const total = s.cfg.qtd * s.cfg.foco + (s.cfg.qtd - 1) * s.cfg.pausa;
    $('#resumo').textContent = s.timer.status === 'idle' ? `Sessão de ${duracaoTexto(total)} · ajustar` : 'Zere para mudar os tempos';
    $('#resumo').disabled = s.timer.status !== 'idle';
    const emAndamento = c.fase === 'foco' || c.fase === 'pausa';
    document.title = emAndamento ? `${texto.slice(0, 2)}:${texto.slice(2)} · ${c.fase === 'foco' ? 'Foco' : 'Pausa'} — Pomodoro`
      : c.fase === 'fim' ? 'Concluído — Pomodoro' : 'Pomodoro — Tarelete';
  }

  fase3d = c.fase;
  modo3d = c.fase === 'fim' ? (performance.now() < festaAte ? 'festa' : 'ocioso')
    : c.pausado || c.fase === 'ocioso' ? 'ocioso' : c.fase;
  mesa.progresso(c.fase === 'fim' ? 1 : c.fase === 'ocioso' ? 0 : 1 - c.restante / c.duracao, c.fase);
}

// Som e avisos
let audio = null;
addEventListener('pointerdown', () => {
  if (!audio) { try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch { audio = null; } }
  if (audio && audio.state === 'suspended') audio.resume();
});
function tocar(tipo) {
  if (!estado.som || !audio) return;
  const notas = tipo === 'pausa' ? [659.25, 783.99, 1046.5] : tipo === 'foco' ? [783.99, 659.25, 523.25] : [523.25, 659.25, 783.99, 1046.5];
  notas.forEach((f, i) => {
    const o = audio.createOscillator(), g = audio.createGain();
    const t0 = audio.currentTime + i * 0.17;
    o.type = 'sine';
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.2, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.9);
    o.connect(g).connect(audio.destination);
    o.start(t0);
    o.stop(t0 + 1);
  });
}
function anunciar(c, s) {
  tocar(c.fase);
  if (c.fase === 'fim') festaAte = performance.now() + 9000;
  if (estado.avisos && document.hidden && 'Notification' in window && Notification.permission === 'granted') {
    const corpo = c.fase === 'foco' ? `Foco ${c.indice + 1} de ${s.cfg.qtd}: hora de concentrar.`
      : c.fase === 'pausa' ? `Pausa de ${s.cfg.pausa} min.` : 'Sessão concluída!';
    try { new Notification('Pomodoro', { body: corpo, tag: 'pomodoro' }); } catch { /* sem suporte */ }
  }
}

$('#btn-principal').onclick = () => {
  if (!estado.usuario) return;
  const c = calcular(estado.sala, agora());
  if (c.fase === 'ocioso' || c.fase === 'fim') {
    if (estado.meu >= 0) return void mutar(acoes.iniciar);
    const livre = assentoLivre();
    if (livre < 0) return void toast('Mesa cheia — crie uma nova sala.');
    return void sentar(livre, acoes.iniciar);
  }
  if (precisaSentar()) return;
  mutar(c.pausado ? acoes.retomar : acoes.pausar);
};
$('#btn-pular').onclick = () => { if (!precisaSentar()) mutar(acoes.pular); };
$('#btn-reiniciar').onclick = () => { if (!precisaSentar()) mutar(acoes.zerar); };

document.querySelectorAll('.passo').forEach(p => {
  const campo = p.dataset.campo, min = +p.dataset.min, max = +p.dataset.max, salto = +p.dataset.salto;
  const inp = p.querySelector('input');
  const aplicar = v => { v = lim(v, min, max, estado.sala.cfg[campo]); inp.value = v; definirCfg(campo, v); };
  p.querySelectorAll('button').forEach(b => {
    b.onclick = () => {
      const atual = lim(inp.value, min, max, min), d = +b.dataset.d;
      aplicar(salto > 1 ? (d > 0 ? Math.floor(atual / salto) * salto + salto : Math.ceil(atual / salto) * salto - salto) : atual + d);
    };
  });
  inp.onchange = () => aplicar(inp.value);
});

// Os ajustes de tempo recolhem para sobrar mais cena (e somem enquanto o timer roda).
const painelTimer = $('#painel-timer');
painelTimer.dataset.config = innerWidth <= 1140 || innerHeight <= 700 ? 'fechado' : 'aberto';
$('#resumo').onclick = () => {
  const abrir = painelTimer.dataset.config !== 'aberto';
  painelTimer.dataset.config = abrir ? 'aberto' : 'fechado';
  $('#resumo').setAttribute('aria-expanded', String(abrir));
};

function renderLigas() {
  $('#btn-som').setAttribute('aria-pressed', String(estado.som));
  $('#btn-avisos').setAttribute('aria-pressed', String(estado.avisos));
}
$('#btn-som').onclick = () => {
  estado.som = !estado.som;
  LS.set('pomo-som', estado.som);
  renderLigas();
  if (estado.som) tocar('pausa');
};
$('#btn-avisos').onclick = async () => {
  if (!('Notification' in window)) return toast('Este navegador não tem notificações.');
  if (!estado.avisos && Notification.permission !== 'granted') {
    const p = await Notification.requestPermission();
    if (p !== 'granted') return toast('As notificações estão bloqueadas no navegador.');
  }
  estado.avisos = !estado.avisos;
  LS.set('pomo-avisos', estado.avisos);
  renderLigas();
};
renderLigas();

addEventListener('keydown', e => {
  if (e.code !== 'Space' || e.repeat) return;
  const alvo = e.target;
  if (alvo && (alvo.tagName === 'INPUT' || alvo.tagName === 'BUTTON' || alvo.tagName === 'A')) return;
  e.preventDefault();
  $('#btn-principal').click();
});

// Cenários
for (const id of CENAS) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'cenario vidro';
  b.dataset.id = id;
  b.setAttribute('aria-pressed', 'false');
  b.innerHTML = '<i></i>';
  b.appendChild(document.createTextNode(CENARIOS[id].nome));
  b.onclick = () => {
    LS.set('pomo-cena', id);
    if (!estado.usuario) { estado.sala.cena = id; renderSala(); return; }
    mutar(s => { s.cena = id; return s; });
  };
  $('#cenarios').appendChild(b);
}

// Editor de personagem
const editores = [
  ['pele', 'Pele', PELES], ['corCabelo', 'Cor do cabelo', CORES_CABELO],
  ['camisa', 'Roupa', CORES_ROUPA], ['calca', 'Calça', CORES_CALCA]
];
for (const [campo, rotulo, cores] of editores) {
  cores.forEach((c, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'amostra';
    b.style.background = c;
    b.dataset.valor = c;
    b.setAttribute('aria-label', `${rotulo} ${i + 1}`);
    b.onclick = () => mudarChar({ [campo]: c });
    $('#ed-' + campo).appendChild(b);
  });
}
for (const [campo, lista] of [['cabelo', CABELOS], ['acessorio', ACESSORIOS]]) {
  for (const [id, nome] of lista) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'opcao';
    b.dataset.valor = id;
    b.textContent = nome;
    b.onclick = () => mudarChar({ [campo]: id });
    $('#ed-' + campo).appendChild(b);
  }
}
PRESETS.forEach((p, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'preset';
  b.style.setProperty('--pele', p.pele);
  b.style.setProperty('--cab', p.cabelo === 'careca' ? 'transparent' : p.corCabelo);
  b.style.setProperty('--cam', p.camisa);
  b.setAttribute('aria-label', `Personagem pronto ${i + 1}`);
  b.innerHTML = '<i></i>';
  b.onclick = () => mudarChar(p);
  $('#presets').appendChild(b);
});
$('#ed-barba').onclick = () => mudarChar({ barba: !estado.char.barba });
$('#btn-aleatorio').onclick = () => mudarChar(charAleatorio());

function renderEditor() {
  for (const campo of ['pele', 'corCabelo', 'camisa', 'calca', 'cabelo', 'acessorio']) {
    $('#ed-' + campo).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.valor === estado.char[campo])));
  }
  $('#ed-barba').setAttribute('aria-pressed', String(estado.char.barba));
}

let charTimer = 0;
function publicarPerfil() {
  LS.set('pomo-char', estado.char);
  LS.set('pomo-nome', estado.nome);
  const i = estado.meu, eu = uid();
  if (i >= 0 && estado.sala.seats[i] && estado.sala.seats[i].uid === eu) {
    estado.sala.seats[i].char = estado.char;
    estado.sala.seats[i].nome = estado.nome;
    renderSala();
  }
  clearTimeout(charTimer);
  charTimer = setTimeout(() => {
    if (!estado.usuario) return;
    estado.backend.salvarPerfil(eu, { char: estado.char, nome: estado.nome }).catch(() => {});
    if (estado.meu < 0) return;
    const j = estado.meu;
    mutar(s => {
      if (!s.seats[j] || s.seats[j].uid !== eu) return undefined;
      s.seats[j].char = estado.char;
      s.seats[j].nome = estado.nome;
      return s;
    });
  }, 450);
}
function mudarChar(parcial) {
  estado.char = normalizarChar(Object.assign({}, estado.char, parcial));
  previa.p.definir(estado.char);
  renderEditor();
  publicarPerfil();
}
$('#nome').oninput = e => {
  estado.nome = e.target.value.trim().slice(0, 20) || 'Convidado';
  publicarPerfil();
};

const painelChar = $('#painel-char');
function abrirPainelChar(aberto) {
  painelChar.dataset.aberto = String(aberto);
  $('#char-cabecalho').setAttribute('aria-expanded', String(aberto));
  if (aberto) requestAnimationFrame(() => previa.dimensionar());
}
$('#char-cabecalho').onclick = () => abrirPainelChar(painelChar.dataset.aberto !== 'true');
if (innerWidth <= 1140) abrirPainelChar(false);

// Sala: convite e sala nova
$('#btn-convidar').onclick = async () => {
  const link = location.origin + location.pathname + location.search + '#sala=' + estado.salaId;
  try {
    await navigator.clipboard.writeText(link);
    toast('Link da sala copiado. Envie para quem vai sentar com você.');
  } catch {
    prompt('Copie o link da sala:', link);
  }
};
$('#btn-nova-sala').onclick = () => {
  const letras = 'abcdefghjkmnpqrstuvwxyz23456789';
  let id = '';
  for (let i = 0; i < 5; i++) id += letras[Math.floor(Math.random() * letras.length)];
  location.hash = 'sala=' + id;
};
addEventListener('hashchange', () => {
  if (estado.usuario && idDaHash() !== estado.salaId) entrarSala(idDaHash());
});
$('#btn-fechar-aviso').onclick = () => { $('#aviso-regras').hidden = true; };

// Clique nas cadeiras
const raio = new THREE.Raycaster(), ponteiro = new THREE.Vector2();
let sobre = -1, toque = null;
function assentoEm(e) {
  const r = canvas.getBoundingClientRect();
  ponteiro.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  raio.setFromCamera(ponteiro, camera);
  const hit = raio.intersectObjects(mesa.alvos, false)[0];
  return hit ? hit.object.userData.assento : -1;
}
canvas.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  sobre = estado.usuario ? assentoEm(e) : -1;
  canvas.style.cursor = sobre >= 0 && mesa.assentos[sobre].livre ? 'pointer' : 'grab';
});
canvas.addEventListener('pointerleave', () => { sobre = -1; });
canvas.addEventListener('pointerdown', e => { toque = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener('pointerup', e => {
  if (!toque) return;
  const moveu = Math.hypot(e.clientX - toque.x, e.clientY - toque.y);
  toque = null;
  if (moveu > 6 || !estado.usuario) return;
  const i = assentoEm(e);
  if (i < 0) return;
  const o = vivo(estado.sala.seats[i], agora());
  if (!o) sentar(i);
  else if (o.uid !== uid()) toast(`Esse assento é de ${o.nome || 'outra pessoa'}.`);
});

// ───────────────────────── Login ─────────────────────────

const primeiroNome = n => String(n || '').trim().split(/\s+/)[0].slice(0, 20);

async function aoUsuario(u) {
  if (!u) {
    estado.usuario = null;
    if (cancelarAssinatura) { cancelarAssinatura(); cancelarAssinatura = null; }
    estado.servidor = null;
    estado.sala = salaNova();
    estado.quero = -1;
    $('#login').hidden = false;
    $('#usuario').hidden = true;
    ultimoTexto = '';
    renderSala();
    return;
  }
  $('#login').hidden = true;
  let perfil = null;
  try { perfil = await estado.backend.prepararPerfil(u.uid); } catch (e) { tratarErro(e); }
  estado.usuario = u;
  if (perfil && perfil.char) estado.char = normalizarChar(perfil.char);
  estado.nome = (perfil && perfil.nome) || estado.nome || primeiroNome(u.nome) || 'Convidado';
  $('#nome').value = estado.nome;
  $('#usuario-nome').textContent = estado.backend.tipo === 'local' ? 'Modo local' : (u.nome || 'Conectado');
  $('#usuario').hidden = false;
  previa.p.definir(estado.char);
  renderEditor();
  ultimoTexto = '';
  entrarSala(idDaHash());
}

$('#btn-google').onclick = async () => {
  const erro = $('#login-erro');
  erro.hidden = true;
  try {
    await estado.backend.entrar();
  } catch (e) {
    if (e && (e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request')) return;
    erro.textContent = 'Não foi possível entrar: ' + (e && e.message ? e.message : e);
    erro.hidden = false;
  }
};
$('#btn-local').onclick = () => { location.search = '?local'; };
$('#btn-sair').onclick = async () => {
  estado.quero = -1;
  await sairDoAssento(estado.salaId);
  if (estado.backend.tipo === 'local') { location.search = ''; return; }
  estado.backend.sair();
};
addEventListener('pagehide', () => { if (estado.meu >= 0) sairDoAssento(estado.salaId); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { batida(); tique(); } });

// ───────────────────────── Laços ─────────────────────────

const relogio = new THREE.Clock();
function quadro() {
  requestAnimationFrame(quadro);
  const dt = Math.min(relogio.getDelta(), 0.1), t = relogio.elapsedTime;
  if (giro) avancarGiro(dt);
  controles.update();
  if (cenario) cenario.atualizar(t, dt, camera);
  mesa.atualizar(t, dt, camera, { fase: fase3d === 'foco' || fase3d === 'pausa' ? (modo3d === 'ocioso' ? 'espera' : fase3d) : fase3d, marcadores: !!estado.usuario && estado.meu < 0, sobre });
  for (const b of bonecos) if (b) b.p.atualizar(t, dt, modo3d);
  renderer.render(cena, camera);
  posicionarRotulos();
  if (painelChar.dataset.aberto === 'true') previa.desenhar(t, dt);
}

function ligarRelogio() {
  let n = 0;
  const bater = () => { tique(); if (++n % (BATIDA / 500) === 0) batida(); };
  // Worker: o navegador não segura o timer quando a aba fica em segundo plano.
  try {
    const w = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),500)'], { type: 'text/javascript' })));
    w.onmessage = bater;
  } catch {
    setInterval(bater, 500);
  }
}

async function iniciar() {
  estado.sala = salaNova();
  redimensionar();
  renderEditor();
  renderSala();
  requestAnimationFrame(quadro);
  ligarRelogio();
  if (new URLSearchParams(location.search).has('local')) {
    estado.backend = criarBackendLocal();
  } else {
    try {
      estado.backend = await criarBackendFirebase();
    } catch (e) {
      console.error(e);
      $('#login').hidden = false;
      $('#login-erro').textContent = 'Não foi possível carregar o login. Verifique a conexão ou use o modo local.';
      $('#login-erro').hidden = false;
      $('#btn-google').disabled = true;
      return;
    }
  }
  estado.backend.aoMudarUsuario(aoUsuario);
}
iniciar();
