// Pomodoro em grupo: cena 3D, timer compartilhado, conta com moedas e itens,
// atividades do intervalo (guarda-roupa, geladeira, leitor, cenário), tarefas e chat.
import * as THREE from 'three';
import './leve.js?v=70';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  criarPersonagem, normalizarChar, charAleatorio, PRESETS,
  PELES, CORES_CABELO, CORES_ROUPA, CORES_CALCA, CORES_OLHOS, CORES_ACESSORIO, ACESSORIO_COR, CABELOS, OLHOS, BARBAS, MAQUIAGENS, MARCAS
} from './personagem.js?v=70';
import { criarMesa, CENARIOS, CORES_ASSENTO } from './cenarios.js?v=70';
import { criarBoneco } from './boneco.js?v=70';
import { criarEmotes, criarPet, criarItem, miniatura, fotoChar, fotoDe, fotoGueixa, fotoNaFila, descartarObjeto } from './itens3d.js?v=70';
import {
  ITENS, ITEM, LIVROS, LIVRO, MS_POR_MOEDA, MS_LIVRO, PRATELEIRAS_SNACK, CATEGORIAS_LIVRO, catLivro, ehBebida, EFEITOS,
  EQ_PADRAO, TOTAL_RECOMPENSAS, doSlot, normalizarEq, petsDe, possui, precoDe, raridade
} from './catalogo.js?v=70';
import { ATRACOES, atracaoDaVez, criarAtracao } from './atracoes.js?v=70';
import { criarMusica } from './musica.js?v=70';
import { criarTelao, lerLink } from './telao.js?v=70';
import { criarLousa } from './lousa.js?v=70';
import { HUMORES, HUMOR, REACOES, REACAO, criarEmoji, criarReacao, criarHumores, criarReacoes, PREMIO } from './emojis.js?v=70';
import { criarBackendFirebase, criarBackendLocal } from './sync.js?v=70';
import { criarVoz } from './voz.js?v=70';
import { criarTomate } from './tomate3d.js?v=70';
import { ehNatal, enfeitarNatal } from './natal.js?v=70';
import { montarTreino, TREINO } from './treino.js?v=70';
import { criarRelogio, ESTILOS, CSS_RELOGIO, estiloValido } from './relogio.js?v=70';
import { criarRadio, ESTACOES, SONS as SONS_RADIO, nomeDe } from './radio.js?v=70';
import { criarClima } from './clima.js?v=70';
import { criarMapa, encaixarAtracao } from './navegacao.js?v=70';
import { abrirJapao } from './abertura.js?v=70';

const $ = s => document.querySelector(s);
const LS = {
  get(k, padrao) { try { const v = localStorage.getItem(k); return v === null ? padrao : JSON.parse(v); } catch { return padrao; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* armazenamento cheio ou bloqueado */ } }
};
// Cria um elemento: el('button', 'classe', 'texto', { atributos })
function el(tag, classe, texto, attrs) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto != null) e.textContent = texto;
  if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (tag === 'button' && !(attrs && attrs.type)) e.type = 'button';
  return e;
}

const EXPIRA = 300000;  // assento sem sinal por esse tempo (5 min) é considerado livre, e a pessoa sai da sessão
const BATIDA = 30000;   // intervalo do sinal de presença
const CENAS = Object.keys(CENARIOS);
const MSG_FOCO = 'Durante o pomodoro é hora de focar. Isso volta no intervalo.';
const lim = (v, a, b, padrao) => { v = Math.round(Number(v)); return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : padrao; };
const clonar = o => JSON.parse(JSON.stringify(o));
const idCurto = () => Math.random().toString(36).slice(2, 10);
const humorValido = h => (typeof h === 'string' && Object.hasOwn(HUMOR, h) ? h : '');
const normalizarRe = r => (r && typeof r === 'object' && typeof r.k === 'string' && (Object.hasOwn(REACAO, r.k) || r.k === 'feito') && Number(r.t) > 0 ? { k: r.k, t: Number(r.t) } : null);
// Vídeo do telão: código do YouTube, quando começou (relógio da sala), de que segundo partiu e quem pôs.
function normalizarVideo(v) {
  if (!v || typeof v !== 'object' || !/^[\w-]{11}$/.test(String(v.id || ''))) return null;
  return { id: String(v.id), t: Number(v.t) || 0, ini: Math.min(86400, Math.max(0, Math.floor(Number(v.ini) || 0))), u: String(v.u || '').slice(0, 64), n: String(v.n || '').slice(0, 20).replace(MEIO_EMOJI, '') };
}

// Reações às mensagens do chat.
const RE_CHAT = { amei: ['❤️', 'Amei'], joia: ['👍', 'Joia'], triste: ['😢', 'Triste'], feliz: ['😄', 'Feliz'], fogo: ['🔥', 'Fogo'], foco: ['🎯', 'Foco'], maos: ['🙌', 'Mãos para cima'] };
const normalizarReChat = r => (Array.isArray(r) ? r : []).slice(0, 12)
  .map(a => ({ u: String((a && a.u) || '').slice(0, 64), n: String((a && a.n) || '').slice(0, 20).replace(MEIO_EMOJI, ''), k: String((a && a.k) || '') }))
  .filter((a, i, l) => a.u && Object.hasOwn(RE_CHAT, a.k) && l.findIndex(b => b.u === a.u) === i);

const estado = {
  backend: null, usuario: null, salaId: '', sala: null, servidor: null,
  meu: -1,      // assento onde estou, segundo a sala
  quero: -1,    // assento que pedi (o sinal de presença tenta mantê-lo)
  conta: null,  // minha conta (personagem, moedas, inventário); null até carregar
  at: null,     // o que meu personagem está fazendo: { k, v, t }
  ef: null,     // efeito de bebida: { t: 'acelerado' | 'zen', a: já valeu num pomodoro? }
  re: null,     // minha última reação: { k, t }
  som: LS.get('pomo-som', true) !== false,
  somChat: LS.get('pomo-som-chat', true) !== false,
  avisos: LS.get('pomo-avisos', false) === true
};
const agora = () => (estado.backend ? estado.backend.agora() : Date.now());
const uid = () => (estado.usuario ? estado.usuario.uid : '');

// ───────────────────────── Conta: personagem, moedas e inventário ─────────────────────────

const hojeTexto = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const natural = v => Math.max(0, Math.floor(Number(v) || 0));
const MEIO_EMOJI = /[\uD800-\uDBFF]$/;   // metade de um emoji que sobra quando o corte cai no meio dele
// Tetos dos números da conta: valores acima disso só aparecem em conta adulterada.
const DIA_MS = 86400000, TETO_FOCO = 20 * 365 * DIA_MS, TETO_CONTAGEM = 1000000, TETO_MOEDAS = 10000000;
const ate = (v, teto) => Math.min(teto, Math.max(0, Number(v) || 0));
// Conquistas: cada uma dá moedas uma única vez. p(conta, extra) devolve [quanto já tem, quanto precisa].
const HORA = 3600000;
const CONQUISTAS = [
  ['primeiro', 'Primeiro pomodoro', 'Conclua um pomodoro.', 10, c => [c.pomos, 1]],
  ['pomos10', 'Dez pomodoros', 'Conclua 10 pomodoros.', 20, c => [c.pomos, 10]],
  ['pomos50', 'Cinquenta pomodoros', 'Conclua 50 pomodoros.', 200, c => [c.pomos, 50]],
  ['pomos100', 'Cem pomodoros', 'Conclua 100 pomodoros.', 500, c => [c.pomos, 100]],
  ['foco1h', 'Uma hora de foco', 'Some 1 hora de foco.', 10, c => [Math.floor(c.focoMs / HORA * 10) / 10, 1]],
  ['foco10h', 'Dez horas de foco', 'Some 10 horas de foco.', 60, c => [Math.floor(c.focoMs / HORA * 10) / 10, 10]],
  ['foco50h', 'Cinquenta horas de foco', 'Some 50 horas de foco.', 200, c => [Math.floor(c.focoMs / HORA * 10) / 10, 50]],
  ['seq3', 'Três dias seguidos', 'Foque 3 dias seguidos.', 15, (c, x) => [x.seq, 3]],
  ['seq7', 'Uma semana seguida', 'Foque 7 dias seguidos.', 40, (c, x) => [x.seq, 7]],
  ['seq30', 'Trinta dias seguidos', 'Foque 30 dias seguidos.', 200, (c, x) => [x.seq, 30]],
  ['meta', 'Meta do dia', 'Bata a sua meta diária de foco.', 10, (c, x) => [x.hojeMs >= c.meta * 60000 ? 1 : 0, 1]],
  ['tarefas10', 'Dez tarefas feitas', 'Conclua 10 tarefas.', 20, c => [c.feitas, 10]],
  ['leitor', 'Leitor', 'Leia um livro até o fim.', 30, c => [Object.keys(c.livros).filter(k => LIVRO[k] && c.livros[k] >= MS_LIVRO).length, 1]],
  // A última: todas as outras concluídas. Paga uma vez só, mesmo que entrem conquistas novas depois.
  ['todas', 'Lenda da Pomotopia', 'Conclua todas as outras conquistas.', 1000, c => [CONQUISTAS.filter(q => q.id !== 'todas' && c.conq[q.id]).length, CONQUISTAS.length - 1]]
].map(([id, nome, desc, moedas, p]) => ({ id, nome, desc, moedas, p }));
const META_PADRAO = 120, META_MIN = 15, META_MAX = 600, META_PASSO = 15;
const metaValida = v => Math.min(META_MAX, Math.max(META_MIN, Math.round((Number(v) || META_PADRAO) / META_PASSO) * META_PASSO));

// Peças do personagem que precisam estar no inventário (as grátis sempre estão).
const SLOTS_CHAR = ['acessorio', 'tatuagem', 'pulso', 'top', 'baixo', 'traje'];
const ID_FUTURO = /^[a-z][a-z0-9_]{1,23}$/;   // cara de id do catálogo
// Número desta versão: o ?v= do endereço deste arquivo. Cada gravação na sala e na conta leva o maior número que já
// passou por ali; quem ficou com a página antiga aberta vê que existe uma mais nova e ganha o aviso para recarregar
// (a página antiga não conhece o que foi lançado depois e, ao gravar, apagaria isso dos outros).
const VERSAO = natural(new URL(import.meta.url).searchParams.get('v'));
let versaoNova = false;
function conferirVersao(v) {
  if (versaoNova || !VERSAO || natural(v) <= VERSAO) return;
  versaoNova = true;
  $('#aviso-versao').hidden = false;
}
$('#versao-atualizar').onclick = () => {
  const ir = () => location.reload();
  setTimeout(ir, 1500);                       // não fica esperando a gravação para sempre
  Promise.resolve(descarregar()).then(ir, ir);   // antes, grava o foco e a leitura que ainda não foram para a conta
};
const VAZIO_CHAR = { acessorio: 'nenhum', tatuagem: '', pulso: '', top: 'top_lisa', baixo: 'bx_calca', traje: '' };
function limparChar(char, inv) {
  for (const s of SLOTS_CHAR) if (char[s] && char[s] !== VAZIO_CHAR[s] && !possui(inv, char[s])) char[s] = VAZIO_CHAR[s];
  return char;
}

function normalizarConta(b) {
  b = b && typeof b === 'object' ? b : {};
  const inv = {}, livros = {};
  // Fica guardado também o que esta versão ainda não conhece (item ou livro lançado depois): quem deixou a página antiga
  // aberta em outro aparelho regrava a conta inteira, e apagaria a compra e a leitura feitas na versão nova.
  if (b.inv && typeof b.inv === 'object') for (const k of Object.keys(b.inv).slice(0, 800)) if (b.inv[k] === true && (ITEM[k] || LIVRO[k] || ID_FUTURO.test(k))) inv[k] = true;
  if (b.livros && typeof b.livros === 'object') for (const k of Object.keys(b.livros).slice(0, 400)) if (LIVRO[k] || ID_FUTURO.test(k)) livros[k] = Math.min(MS_LIVRO, Math.max(0, Number(b.livros[k]) || 0));
  const char = b.char ? normalizarChar(b.char) : null;
  if (char) limparChar(char, inv);
  const eq = normalizarEq(b.eq);
  for (const s of Object.keys(eq)) if (eq[s] && !possui(inv, eq[s])) eq[s] = EQ_PADRAO[s];
  Object.assign(eq, normalizarEq(eq));   // pets sem buraco na lista
  const h = b.hoje && typeof b.hoje === 'object' ? b.hoje : {};
  // Foco de cada dia (ms), para o gráfico da semana: guardam-se os 182 dias mais recentes (26 semanas).
  const dias = {};
  if (b.dias && typeof b.dias === 'object') for (const k of Object.keys(b.dias).filter(k => /^\d{4}-\d{2}-\d{2}$/.test(k)).sort().slice(-182)) { const v = ate(b.dias[k], DIA_MS); if (v) dias[k] = v; }
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(h.d || '')) && Number(h.ms) > 0 && !dias[h.d]) dias[h.d] = ate(h.ms, DIA_MS);   // contas de antes do gráfico
  const pets = {};   // nome que a pessoa deu a cada pet
  if (b.pets && typeof b.pets === 'object') for (const k of Object.keys(b.pets)) { const n = String(b.pets[k] || '').trim().slice(0, 14).replace(MEIO_EMOJI, ''); if (n && ITEM[k] && ITEM[k].slot === 'pet') pets[k] = n; }
  return {
    v: 2, ver: natural(b.ver), criado: Number(b.criado) || 0, nome: String(b.nome || '').slice(0, 20).replace(MEIO_EMOJI, ''), char, inv, eq,
    focoMs: ate(b.focoMs, TETO_FOCO), pomos: ate(natural(b.pomos), TETO_CONTAGEM), gasto: ate(natural(b.gasto), TETO_MOEDAS), bonus: ate(natural(b.bonus), TETO_MOEDAS),
    livros, pets, dias,
    humor: humorValido(b.humor),
    japaoVisto: !!b.japaoVisto,                                // já assistiu à abertura do Japão
    treino: !!b.treino,                                        // faz o pomodoro na estação de treino em vez da mesa
    tarefas: (Array.isArray(b.tarefas) ? b.tarefas : []).slice(0, 40)
      .map(t => ({ id: String((t && t.id) || '').slice(0, 12), txt: String((t && t.txt) || '').slice(0, 80).replace(MEIO_EMOJI, ''), ok: !!(t && t.ok), p: !!(t && t.p), n: Math.min(999, natural(t && t.n)) }))
      .filter(t => t.id && t.txt),
    feitas: ate(natural(b.feitas), TETO_CONTAGEM),                                 // tarefas concluídas desde sempre
    conq: Object.fromEntries(CONQUISTAS.filter(q => b.conq && b.conq[q.id]).map(q => [q.id, 1])),   // conquistas já premiadas
    tf: String(b.tf || '').slice(0, 12),                       // id da tarefa em foco
    meta: b.meta === undefined ? META_PADRAO : metaValida(b.meta),   // meta diária de foco, em minutos
    hoje: { d: String(h.d || ''), p: ate(natural(h.p), 1000), ms: ate(h.ms, DIA_MS) },
    login: loginValido(b.login)   // presente do dia: a segunda-feira da semana e os dias já resgatados nela
  };
}

// Foco, pomodoros e leitura ainda não gravados na conta (vão em lotes).
const pend = { ms: 0, pomos: 0, livros: {} };
const BONUS_FOCO = 5, BONUS_SESSAO = 10;   // moedas extras por foco concluído e por sessão completa
const moedasDe = c => Math.floor(c.focoMs / MS_POR_MOEDA) + c.bonus - c.gasto;
const moedas = () => (estado.conta ? Math.floor((estado.conta.focoMs + pend.ms) / MS_POR_MOEDA) + estado.conta.bonus - estado.conta.gasto : 0);
const tem = id => !!estado.conta && possui(estado.conta.inv, id);
const lidoMs = id => (estado.conta ? Math.min(MS_LIVRO, (estado.conta.livros[id] || 0) + (pend.livros[id] || 0)) : 0);
// Humores e reações de prêmio só valem depois de ler o livro deles até o fim.
const liberado = x => !!x && (!x.livro || lidoMs(x.livro) >= MS_LIVRO);
const lidoPct = id => Math.floor((lidoMs(id) / MS_LIVRO) * 100);

let contaBruta = null, contaPend = 0, contaFila = Promise.resolve(), cancelarConta = null, criando = false;
function aplicarConta() {
  const primeira = !estado.conta;
  estado.conta = normalizarConta(contaBruta);
  if (!estado.conta.nome) estado.conta.nome = primeiroNome(estado.usuario && estado.usuario.nome) || 'Convidado';
  // O personagem foi criado em outro aparelho enquanto esta tela ainda pedia a criação.
  if (criando && estado.conta.char) { criando = false; modalGuarda.hidden = true; }
  renderConta();
  if (primeira) {
    if (!estado.conta.char) abrirCriacao();
    renderSala();
  }
}
function aoConta(bruto) {
  contaBruta = bruto;
  conferirVersao(bruto && bruto.ver);
  if (contaPend === 0 || !estado.conta) aplicarConta();
  tentarVoltar();
}
// Aplica a mudança na hora e grava em transação. fn(conta) altera a conta recebida.
function mutarConta(fn) {
  if (!estado.usuario || !estado.conta) return Promise.resolve(false);
  fn(estado.conta);
  renderConta();
  const id = 'u-' + uid();
  contaPend++;
  const p = contaFila.then(() => estado.backend.transacao(id, bruto => { const c = normalizarConta(bruto); fn(c); c.ver = Math.max(c.ver, VERSAO); return c; }))
    .then(() => true, e => { tratarErro(e); return false; })
    .then(ok => { contaPend--; if (!ok && contaPend === 0) aplicarConta(); return ok; });
  contaFila = p;
  return p;
}
function descarregar() {
  if (!estado.conta || (!pend.ms && !pend.pomos && !Object.keys(pend.livros).length)) return Promise.resolve();
  const lote = { ms: pend.ms, pomos: pend.pomos, livros: pend.livros }, dia = hojeTexto();
  pend.ms = 0; pend.pomos = 0; pend.livros = {};
  return mutarConta(c => {
    c.focoMs += lote.ms;
    c.pomos += lote.pomos;
    c.bonus += lote.pomos * BONUS_FOCO;
    if (c.hoje.d !== dia) c.hoje = { d: dia, p: 0, ms: 0 };
    c.hoje.ms += lote.ms;
    if (lote.ms) c.dias[dia] = (c.dias[dia] || 0) + lote.ms;
    c.hoje.p += lote.pomos;
    for (const k in lote.livros) c.livros[k] = Math.min(MS_LIVRO, (c.livros[k] || 0) + lote.livros[k]);
  }).then(ok => {
    if (ok) return;
    pend.ms += lote.ms; pend.pomos += lote.pomos;
    for (const k in lote.livros) pend.livros[k] = (pend.livros[k] || 0) + lote.livros[k];
  });
}

// ── Promoções do dia: oito coisas do guarda-roupa, da geladeira e da estante, duas em cada desconto (20, 30, 40 e 50%).
// O sorteio segue o calendário (igual para todo mundo) e só repete um item depois de passar por todos.
const PROMO_DESCONTOS = [20, 20, 30, 30, 40, 40, 50, 50], PROMO_N = PROMO_DESCONTOS.length;
const COMPRAVEIS = ITENS.filter(i => !i.gratis && !i.brinde).map(i => i.id).concat(LIVROS.filter(l => !l.gratis).map(l => l.id));
// Desconto de hoje (em %) para um item ou livro, ou 0.
const descontoHoje = id => promosDeHoje()[id] || 0;
let promoDia = '', promoMapa = {};
function promosDeHoje() {
  const hoje = hojeTexto();
  if (promoDia === hoje) return promoMapa;
  const d = new Date(), dia = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  const porRodada = Math.floor(COMPRAVEIS.length / PROMO_N), rodada = Math.floor(dia / porRodada), vez = dia % porRodada;
  let s = (rodada * 2654435761 + 12345) >>> 0;
  const sorte = () => { s = (s + 0x6d2b79f5) >>> 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const ids = COMPRAVEIS.slice();
  for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(sorte() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
  promoDia = hoje;
  promoMapa = Object.fromEntries(ids.slice(vez * PROMO_N, vez * PROMO_N + PROMO_N).map((id, i) => [id, PROMO_DESCONTOS[i]]));
  return promoMapa;
}
function precoHoje(id) {
  const cheio = precoDe(id), desc = promosDeHoje()[id];
  return desc ? Math.round(cheio * (100 - desc) / 100) : cheio;
}
function renderPromos() {
  const grade = $('#promo-grade'), c = estado.conta;
  grade.textContent = '';
  if (!c) return;
  for (const [id, desc] of Object.entries(promosDeHoje()).sort((a, b) => a[1] - b[1])) {
    const it = ITEM[id] || LIVRO[id], nome = it.nome || it.titulo, meu = possui(c.inv, id), preco = precoHoje(id);
    const b = el('button', 'item promo-item');
    b.type = 'button';
    b.dataset.estado = meu ? 'tenho' : 'bloqueado';
    let img;
    if (LIVRO[id]) { img = el('span', 'capa'); img.style.setProperty('--cor', it.cor); }
    else { img = new Image(); img.alt = ''; porFoto(img, so => miniatura(id, c.char, so)); }
    const linha = el('small');
    if (meu) linha.textContent = 'Já é seu';
    else linha.append(el('s', '', String(precoDe(id))), el('i', 'moeda'), String(preco));
    b.append(el('span', 'promo-selo', `-${desc}%`), img, el('b', '', nome), linha);
    b.disabled = meu;
    b.setAttribute('aria-label', `${nome}, ${desc}% de desconto` + (meu ? ', já é seu' : `, por ${preco} moedas`));
    b.onclick = async () => {
      if (moedas() < preco) { toast(`Faltam ${preco - moedas()} moedas para ${nome}.`); return; }
      if (b.dataset.certeza !== '1') { b.dataset.certeza = '1'; linha.textContent = 'Toque de novo para comprar'; return; }
      if (await comprar(id, nome)) renderPromos();
    };
    grade.appendChild(b);
  }
}
function abrirPromos(abre) {
  $('#modal-promo').hidden = !abre;
  if (abre) renderPromos();
}
$('#btn-promo').onclick = () => abrirPromos(true);
$('#promo-ok').onclick = () => abrirPromos(false);
$('#modal-promo').onclick = e => { if (e.target === e.currentTarget) abrirPromos(false); };

// ── Presente do dia: 20 moedas por dia de visita, até 5 dias na semana (segunda a domingo).
// O quinto dia da mesma semana vale mais 50. Semana nova, barra zerada.
const PRESENTE_DIA = 20, PRESENTE_SEMANA = 50, PRESENTE_DIAS = 5;
const DATA_OK = /^\d{4}-\d{2}-\d{2}$/;
function loginValido(l) {
  if (!l || typeof l !== 'object' || !DATA_OK.test(String(l.s || ''))) return { s: '', d: [] };
  const d = [...new Set((Array.isArray(l.d) ? l.d : []).map(String).filter(x => DATA_OK.test(x) && x >= l.s))].sort().slice(0, PRESENTE_DIAS);
  return { s: l.s, d };
}
const diasDaSemana = c => (c && c.login.s === chaveDia(segundaDe(0)) ? c.login.d : []);
const temPresente = () => { const c = estado.conta, d = diasDaSemana(c); return !!c && !!c.char && d.length < PRESENTE_DIAS && !d.includes(hojeTexto()); };
// Presente especial: num dia marcado, quem entra ganha um item que não está à venda (fica na conta para sempre).
// Aparece na mesma janela do presente do dia, depois das moedas.
// Cada um traz os seus textos; `usar` é o que o segundo botão faz depois de recebido (some quando devolve false em `podeUsar`).
const PRESENTES_ESPECIAIS = [
  {
    dias: ['2026-12-19'], item: 'lamen', receber: 'Receber o lámen', titulo: 'Presente da Kin-Tanuki Lámen!', tituloJa: 'Lámen Kin-Tanuki na sua máquina de snacks',
    texto: 'Quem abriu a Pomotopia hoje ganha um lámen instantâneo. Ele não está à venda: é seu para sempre.',
    textoJa: 'Abra a máquina de snacks e pegue: seu personagem leva o lámen para a mesa, e ele fica lá até você comer.',
    aviso: 'Lámen Kin-Tanuki: já está na sua máquina de snacks!', botao: 'Ir à máquina', usar: () => botoesDoca.geladeira.click()
  },
  {
    dias: ['2026-12-22'], item: 'noel', receber: 'Receber o gorro', titulo: 'Presente de Natal da Pomotopia!', tituloJa: 'O gorro do Papai Noel é seu',
    texto: 'Quem abriu a Pomotopia hoje ganha o gorro do Papai Noel, de graça. Ele não está à venda: é seu para sempre.',
    textoJa: 'Ele fica guardado em Acessórios, no guarda-roupa: é só vestir quando quiser. Ho, ho, foco!',
    aviso: 'Gorro do Papai Noel: já está no seu guarda-roupa!', botao: 'Vestir agora',
    podeUsar: c => c.char.acessorio !== 'noel',
    usar: () => { mudarChar({ acessorio: 'noel' }); toast('Gorro na cabeça. Feliz Natal!'); }
  }
];
const especialDeHoje = () => PRESENTES_ESPECIAIS.find(p => p.dias.includes(hojeTexto()) && ITEM[p.item]) || null;
const temEspecial = () => { const c = estado.conta, e = especialDeHoje(); return !!c && !!c.char && !!e && !possui(c.inv, e.item); };
function receberEspecial() {
  const e = especialDeHoje();
  if (!e || !temEspecial()) return;
  mutarConta(c => { c.inv[e.item] = true; });
  tocar('moeda');
  toast(e.aviso);
  renderPresente();
}
function renderPresente() {
  const c = estado.conta;
  $('#btn-presente').hidden = $('#btn-promo').hidden = !estado.usuario || !c || !c.char;
  if (!c) return;
  const pode = temPresente(), d = diasDaSemana(c), n = d.length;
  $('#presente-ponto').hidden = !pode && !temEspecial();
  if ($('#modal-presente').hidden) return;
  // Depois das moedas: o presente especial do dia e, no fim de semana, o aviso da doação em dobro do Japão.
  const esp = especialDeHoje(), caixaEsp = $('#presente-especial');
  caixaEsp.hidden = pode || !esp;
  if (esp && !pode) {
    const ja = possui(c.inv, esp.item), img = $('#especial-img');
    if (img.dataset.item !== esp.item) { img.dataset.item = esp.item; porFoto(img, so => miniatura(esp.item, c.char, so)); }
    $('#especial-titulo').textContent = ja ? esp.tituloJa : esp.titulo;
    $('#especial-texto').textContent = ja ? esp.textoJa : esp.texto;
    $('#especial-receber').textContent = esp.receber;
    $('#especial-receber').hidden = ja;
    $('#especial-usar').textContent = esp.botao;
    $('#especial-usar').hidden = !ja || (!!esp.podeUsar && !esp.podeUsar(c));
  }
  $('#presente-japao').hidden = pode || !fimDeSemana() || faltaNa('japao') <= 0;
  const barra = $('#presente-barra');
  barra.textContent = '';
  for (let i = 0; i < PRESENTE_DIAS; i++) {
    const p = el('li', i < n ? 'feito' : i === n && pode ? 'hoje' : '');
    p.append(el('i', '', i < n ? '✓' : String(i + 1)), el('small', '', i === PRESENTE_DIAS - 1 ? `+${PRESENTE_DIA + PRESENTE_SEMANA}` : `+${PRESENTE_DIA}`));
    barra.appendChild(p);
  }
  const quinto = n === PRESENTE_DIAS - 1;
  $('#presente-texto').textContent = pode
    ? (quinto ? `Quinto dia da semana! Hoje são ${PRESENTE_DIA} moedas e mais ${PRESENTE_SEMANA} de bônus.` : `Dia ${n + 1} de ${PRESENTE_DIAS} nesta semana. Entre em ${PRESENTE_DIAS} dias, de segunda a domingo, e ganhe mais ${PRESENTE_SEMANA} moedas.`)
    : n >= PRESENTE_DIAS ? 'Semana completa! Na segunda-feira a barra recomeça.'
      : `Presente de hoje resgatado. Volte amanhã: ${n} de ${PRESENTE_DIAS} dias nesta semana.`;
  $('#presente-resgatar').hidden = !pode;
  $('#presente-resgatar').textContent = `Resgatar +${PRESENTE_DIA + (quinto ? PRESENTE_SEMANA : 0)} moedas`;
  $('#presente-ok').classList.toggle('principal', !pode && !temEspecial());
}
function abrirPresente(abre) {
  $('#modal-presente').hidden = !abre;
  if (abre) { renderPresente(); (temPresente() ? $('#presente-resgatar') : temEspecial() ? $('#especial-receber') : $('#presente-ok')).focus(); }
}
function resgatarPresente() {
  if (!temPresente()) return;
  const quinto = diasDaSemana(estado.conta).length === PRESENTE_DIAS - 1, total = PRESENTE_DIA + (quinto ? PRESENTE_SEMANA : 0);
  mutarConta(c => {
    const s = chaveDia(segundaDe(0)), hoje = hojeTexto();
    if (c.login.s !== s) c.login = { s, d: [] };
    if (c.login.d.includes(hoje) || c.login.d.length >= PRESENTE_DIAS) return;
    c.login.d.push(hoje);
    c.bonus += PRESENTE_DIA + (c.login.d.length === PRESENTE_DIAS ? PRESENTE_SEMANA : 0);
  });
  tocar('moeda');
  toast(`Presente do dia: +${total} moedas`);
  festejarMoedas(total, 300);
  renderPresente();
  if (temEspecial()) $('#especial-receber').focus();
}
// Abertura do Japão: 10 segundos de anime na primeira vez que a pessoa entra no cenário.
// Com ?abertura no endereço ela passa de novo, para rever.
let naAbertura = false, rever = new URLSearchParams(location.search).has('abertura');
const aberturaVista = new Set();   // nesta página, por pessoa: se a gravação na conta falhar, não repete sem parar
function conferirAbertura() {
  const c = estado.conta;
  if (naAbertura || document.hidden || !salaCarregada || !estado.sala || !estado.usuario || !c || !c.char) return;
  if (!rever && (estado.sala.cena !== 'japao' || cenaAtual !== 'japao' || c.japaoVisto || aberturaVista.has(uid()))) return;
  if (document.querySelector('.fundo-modal:not([hidden])')) return;
  const deVerdade = !rever || estado.sala.cena === 'japao', quem = uid();
  rever = false;
  naAbertura = true;
  // Rádio e telão se calam durante a cena e voltam como estavam.
  const vol = radio.volume, t = telao.info, calou = !t.mudo && !t.seguro && !!t.video;
  radio.volume = 0;
  if (calou) telao.silenciar(true);
  abrirJapao({
    pegarCtx: () => audio, som: estado.som,
    aoFim() {
      naAbertura = false;
      darFolga();
      radio.volume = vol;
      if (calou) telao.silenciar(false);
      if (!deVerdade) return;
      aberturaVista.add(quem);
      if (estado.usuario && uid() === quem) mutarConta(x => { x.japaoVisto = true; });
    }
  });
}
// Abre sozinho na primeira visita do dia, e também quando o dia vira com a página aberta.
function conferirPresente() {
  const moedasHoje = temPresente(), especial = temEspecial();
  if (!moedasHoje && !especial) return;
  const hoje = hojeTexto(), quem = estado.usuario ? estado.usuario.id || estado.usuario.uid || '' : '';
  const chave = 'pomo-presente-' + quem, chaveEsp = 'pomo-especial-' + quem;
  // O presente especial tem o seu próprio "já vi hoje": quem resgatou as moedas antes dele chegar também é avisado.
  const novo = (moedasHoje && LS.get(chave, '') !== hoje) || (especial && LS.get(chaveEsp, '') !== hoje);
  if (!novo || document.querySelector('.fundo-modal:not([hidden])')) return;
  if (moedasHoje) LS.set(chave, hoje);
  if (especial) LS.set(chaveEsp, hoje);
  abrirPresente(true);
}
$('#btn-presente').onclick = () => abrirPresente(true);
$('#presente-ok').onclick = () => abrirPresente(false);
$('#presente-resgatar').onclick = resgatarPresente;
$('#especial-receber').onclick = receberEspecial;
$('#especial-usar').onclick = () => { const e = especialDeHoje(); abrirPresente(false); if (e) e.usar(); };
$('#presente-ver-japao').onclick = () => { abrirPresente(false); abrirMeta('japao'); };
$('#modal-presente').onclick = e => { if (e.target === e.currentTarget) abrirPresente(false); };

let comprando = false;
async function comprar(id, nome) {
  const preco = precoHoje(id);
  if (comprando || !estado.conta) return false;
  comprando = true;
  await descarregar();
  let ok = false, novo;
  const tx = contaFila.then(() => estado.backend.transacao('u-' + uid(), bruto => {
    const c = normalizarConta(bruto);
    ok = false;
    if (possui(c.inv, id)) { ok = true; return undefined; }
    if (moedasDe(c) < preco) return undefined;
    c.gasto += preco;
    c.inv[id] = true;
    ok = true;
    return c;
  }));
  contaFila = tx.catch(() => {});
  try { novo = await tx; } catch (e) { tratarErro(e); ok = false; }
  comprando = false;
  if (!ok) { toast('Moedas insuficientes: cada minuto de foco vale 1 moeda.'); return false; }
  if (novo) { contaBruta = novo; if (contaPend === 0) aplicarConta(); else { estado.conta.inv[id] = true; estado.conta.gasto += preco; renderConta(); } }
  tocar('moeda');
  toast(`Desbloqueado: ${nome}`);
  return true;
}

// ───────────────────────── Estado da sala ─────────────────────────

function normalizarCfg(c) {
  c = c || {};
  return { qtd: lim(c.qtd, 1, 12, 4), foco: lim(c.foco, 1, 120, 25), pausa: lim(c.pausa, 1, 60, 5), longa: lim(c.longa, 1, 90, 15), cada: lim(c.cada, 1, 12, 2) };
}
// A pausa depois do foco i é a longa? A cada `cada` pomodoros; a sessão sempre termina num pomodoro.
const pausaLonga = (cfg, i) => i < cfg.qtd - 1 && (i + 1) % cfg.cada === 0;
// Pré-definidos: uma sessão do Clássico são 4 pomodoros de 25; do Estendido, 2 de 50. A pessoa escolhe
// quantas sessões quer, e a pausa longa vem depois de cada sessão (menos da última).
const PREDEF = {
  classico: { por: 4, foco: 25, pausa: 5, longa: 30 },
  estendido: { por: 2, foco: 50, pausa: 10, longa: 30 }
};
const cfgPredef = (id, n) => { const m = PREDEF[id]; return { qtd: m.por * n, foco: m.foco, pausa: m.pausa, longa: m.longa, cada: m.por }; };
function salaNova() {
  const cena = LS.get('pomo-cena', 'casa');
  return {
    v: 2, ver: 0, rev: 0, cena: CENAS.includes(cena) ? cena : 'casa', cfg: normalizarCfg(LS.get('pomo-cfg', null)),
    timer: { status: 'idle', inicio: 0, acum: 0, seed: 0 }, seats: {}, fora: {}, chat: [], video: null
  };
}
// Tudo o que vem da sala foi escrito por outras pessoas: validar antes de usar.
const AT_K = /^[a-z]{1,20}$/, AT_V = /^[a-z0-9]{0,20}$/;
function normalizarAt(a) {
  if (!a || typeof a !== 'object' || typeof a.k !== 'string' || !AT_K.test(a.k)) return null;
  const at = { k: a.k, v: typeof a.v === 'string' && AT_V.test(a.v) ? a.v : '', t: Number(a.t) || 0 };
  if (typeof a.s === 'string' && /^[0-3]$/.test(a.s)) at.s = a.s;
  if (typeof a.d === 'string' && /^[0-3]$/.test(a.d)) at.d = a.d;   // brincando com o pet de quem está nesse assento   // atividade de mesa feita no sofá: em qual lugar
  return at;
}
const normalizarEf = e => (e && (e.t === 'acelerado' || e.t === 'zen') ? { t: e.t, a: e.a === true } : null);
// Quem foi tirado da mesa por alguém, e quando: { uid: hora }. Vale por 10 minutos.
function normalizarFora(f) {
  const o = {};
  if (f && typeof f === 'object') for (const k of Object.keys(f).slice(0, 12)) { const t = Number(f[k]) || 0; if (k && k.length <= 64 && t > 0) o[k] = t; }
  return o;
}
function normalizarSala(b) {
  if (!b || typeof b !== 'object') return salaNova();
  const t = b.timer || {};
  const s = {
    v: 2,
    ver: natural(b.ver),
    rev: Math.max(0, Math.floor(Number(b.rev) || 0)),
    cena: CENAS.includes(b.cena) ? b.cena : 'casa',
    cfg: normalizarCfg(b.cfg),
    timer: {
      status: ['idle', 'running', 'paused'].includes(t.status) ? t.status : 'idle',
      inicio: Number(t.inicio) || 0, acum: Math.max(0, Number(t.acum) || 0), seed: Math.max(0, Math.floor(Number(t.seed) || 0))
    },
    seats: {},
    fora: normalizarFora(b.fora),
    chat: (Array.isArray(b.chat) ? b.chat : []).slice(-25)
      .map(m => ({ i: String((m && m.i) || '').slice(0, 16), u: String((m && m.u) || '').slice(0, 64), n: String((m && m.n) || '').slice(0, 20).replace(MEIO_EMOJI, ''), x: String((m && m.x) || '').slice(0, 140).replace(MEIO_EMOJI, ''), t: Number(m && m.t) || 0, r: normalizarReChat(m && m.r) }))
      .filter(m => m.i && m.u && m.x),
    video: normalizarVideo(b.video)
  };
  for (let i = 0; i < 4; i++) {
    const o = b.seats && b.seats[i];
    if (o && typeof o.uid === 'string' && o.uid) {
      s.seats[i] = {
        uid: o.uid, nome: String(o.nome || '').slice(0, 20).replace(MEIO_EMOJI, ''), char: normalizarChar(o.char), eq: normalizarEq(o.eq),
        at: normalizarAt(o.at), ef: normalizarEf(o.ef), hu: humorValido(o.hu), re: normalizarRe(o.re), dg: Math.max(0, Number(o.dg) || 0), pn: String(o.pn || '').slice(0, 14).replace(MEIO_EMOJI, ''), tf: String(o.tf || '').slice(0, 80).replace(MEIO_EMOJI, ''), fh: Math.min(1440, natural(o.fh)), fs: Math.min(10080, natural(o.fs)), seen: Number(o.seen) || 0
      };
    }
  }
  return s;
}
const vivo = (o, t) => (o && o.uid && t - o.seen < EXPIRA ? o : null);
function limpar(s, t) {
  for (const k of Object.keys(s.seats)) if (!vivo(s.seats[k], t)) delete s.seats[k];
  for (const k of Object.keys(s.fora)) if (t - s.fora[k] > 600000) delete s.fora[k];
}

// Etapas da sessão: os focos com uma pausa entre eles. A cada `cada` pomodoros a pausa é a longa
// (n conta as pausas longas, para sortear a atração de cada uma).
let etapasChave = '', etapasMemo = null;
function etapas(cfg) {
  const chave = [cfg.qtd, cfg.foco, cfg.pausa, cfg.longa, cfg.cada].join('|');
  if (chave === etapasChave) return etapasMemo;
  const F = cfg.foco * 60000, lista = [];
  let ini = 0, longas = 0;
  for (let i = 0; i < cfg.qtd; i++) {
    lista.push({ fase: 'foco', indice: i, ini, dur: F, longa: false, n: -1 });
    ini += F;
    if (i < cfg.qtd - 1) {
      const longa = pausaLonga(cfg, i);
      const dur = (longa ? cfg.longa : cfg.pausa) * 60000;
      lista.push({ fase: 'pausa', indice: i, ini, dur, longa, n: longa ? longas++ : -1 });
      ini += dur;
    }
  }
  etapasChave = chave;
  return (etapasMemo = { lista, total: ini });
}
const decorrido = (tm, t) => tm.acum + (tm.status === 'running' ? Math.max(0, t - tm.inicio) : 0);
// Todo mundo calcula a mesma etapa a partir do mesmo instante de início.
function calcular(s, t) {
  const F = s.cfg.foco * 60000, N = s.cfg.qtd, tm = s.timer;
  if (tm.status === 'idle') return { fase: 'ocioso', indice: 0, restante: F, duracao: F, feitos: 0, pausado: false, longa: false, n: -1 };
  const e = decorrido(tm, t), { lista, total } = etapas(s.cfg);
  if (e >= total) return { fase: 'fim', indice: N, restante: 0, duracao: F, feitos: N, pausado: false, longa: false, n: -1 };
  const et = lista.find(x => e < x.ini + x.dur);
  return {
    fase: et.fase, indice: et.indice, restante: et.ini + et.dur - e, duracao: et.dur,
    feitos: et.fase === 'foco' ? et.indice : et.indice + 1, pausado: tm.status === 'paused', longa: et.longa, n: et.n
  };
}
// Quanto tempo de foco a sessão já teve (as pausas não contam).
function focoTotal(s, t) {
  const tm = s.timer;
  if (tm.status === 'idle') return 0;
  const { lista, total } = etapas(s.cfg), e = Math.min(total, decorrido(tm, t));
  let soma = 0;
  for (const x of lista) if (x.fase === 'foco') soma += Math.max(0, Math.min(x.dur, e - x.ini));
  return soma;
}

// ───────────────────────── Cena 3D ─────────────────────────

const canvas = $('#cena');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.autoUpdate = false;   // as sombras são refeitas a cada poucos quadros (ver desenharCena)
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;
// Do mais perto para o mais longe: o que fica escondido atrás de outra coisa nem chega a ser pintado.
// (O padrão do Three agrupa por material, mas aqui quase todo objeto tem o seu.) Empate segue o material, como antes.
renderer.setOpaqueSort((a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || a.z - b.z || a.material.id - b.material.id || a.id - b.id);

const cena = new THREE.Scene();
cena.background = new THREE.Color('#1c1a22');
// Reflexo de ambiente: uma sala clara genérica, fraca, só para vidro, metal e telas terem o que refletir.
function criarAmbiente() {
  const pmrem = new THREE.PMREMGenerator(renderer), sala = new RoomEnvironment();
  cena.environment = pmrem.fromScene(sala, 0.04).texture;
  sala.dispose();
  pmrem.dispose();
}
criarAmbiente();
cena.environmentIntensity = 0.3;
// O navegador pode tomar a placa de vídeo de volta (muitas abas, computador voltando do descanso). O Three reenvia
// formas e texturas sozinho; o reflexo do ambiente e as sombras foram desenhados na placa e precisam ser refeitos.
canvas.addEventListener('webglcontextrestored', () => {
  criarAmbiente();
  cena.traverse(o => { if (o.isLight && o.castShadow && o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; } });
  renderer.shadowMap.needsUpdate = true;
  darFolga();
});
// ── Qualidade que se ajusta ao aparelho ──
// Nível 0 é o visual completo. Se a cena ficar abaixo de ~38 quadros por segundo por dois períodos seguidos,
// desce um nível (até 3) e fica nele até a página ser recarregada: 1 = menos resolução e sombras mais espaçadas;
// 2 = resolução 1; 3 = mapa de sombra menor e sombras ainda mais espaçadas. Nunca sobe sozinho, para não ficar oscilando.
const NIVEIS = [{ dpr: 2, sombra: 2 }, { dpr: 1.25, sombra: 3 }, { dpr: 1, sombra: 3 }, { dpr: 1, sombra: 4, sombraPequena: true }];
let nivel = Math.min(3, Math.max(0, Number(sessionStorage.getItem('pomo-nivel')) || 0)), nQuadro = 0;
const medidor = { soma: 0, n: 0, ruins: 0, ultimo: 0, folga: performance.now() + 6000 };
const darFolga = (ms = 4000) => { medidor.folga = performance.now() + ms; medidor.soma = 0; medidor.n = 0; };
function aplicarNivel() {
  const q = NIVEIS[nivel];
  renderer.setPixelRatio(Math.min(devicePixelRatio, q.dpr));
  const lado = q.sombraPequena ? 1024 : 2048;
  cena.traverse(o => {
    if (!o.isLight || !o.castShadow || o.shadow.mapSize.x === lado) return;
    o.shadow.mapSize.set(lado, lado);
    if (o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; }
  });
  renderer.shadowMap.needsUpdate = true;
}
function definirNivel(n) {
  nivel = Math.min(3, Math.max(0, n));
  sessionStorage.setItem('pomo-nivel', String(nivel));
  aplicarNivel();
  redimensionar();
  darFolga();
}
function medirQuadro() {
  const t = performance.now(), dt = t - medidor.ultimo;
  medidor.ultimo = t;
  if (nivel >= 3 || document.hidden || !document.hasFocus() || t < medidor.folga || dt > 1000) { medidor.soma = 0; medidor.n = 0; return; }
  medidor.soma += dt;
  medidor.n++;
  if (medidor.soma < 3000) return;   // um período = 3 segundos de cena visível
  const fps = 1000 * medidor.n / medidor.soma;
  medidor.soma = 0; medidor.n = 0;
  medidor.ruins = fps < 38 ? medidor.ruins + 1 : 0;
  if (medidor.ruins >= 2) { medidor.ruins = 0; definirNivel(nivel + 1); }
}
function desenharCena(forcarSombra) {
  const q = NIVEIS[nivel];
  if (forcarSombra || nQuadro % q.sombra === 0) renderer.shadowMap.needsUpdate = true;
  nQuadro++;
  renderer.render(cena, camera);
}
const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 600);
camera.position.set(1.5, 2.7, 6.2);
const CENTRO = new THREE.Vector3(0, 1.0, 0);
const controles = new OrbitControls(camera, canvas);
controles.target.copy(CENTRO);
controles.enableDamping = true;
controles.dampingFactor = 0.08;
controles.enablePan = false;
controles.minDistance = 3.4;
controles.maxDistance = 12;
controles.minPolarAngle = 0.5;
controles.maxPolarAngle = 1.5;
controles.rotateSpeed = 0.6;
controles.zoomSpeed = 0.7;

const mesa = criarMesa();
cena.add(mesa.grupo);
const emotes = criarEmotes(cena);
const humores = criarHumores(cena), reacoes = criarReacoes(cena);
// Telão: o vídeo do YouTube que a sala está passando. O volume é de cada um.
// Quadro branco da sala: o mesmo desenho em todos os cenários.
let texLousa = null;
const lousa = criarLousa({
  modal: $('#modal-lousa'), backend: () => estado.backend, meuUid: () => uid(),
  podeUsar: () => !!estado.usuario && !!estado.conta && !!estado.conta.char,
  aoMudar: () => { if (texLousa) texLousa.needsUpdate = true; },
  aoAvisar: (c, e) => {
    if (c === 'cheio') toast('O quadro está cheio. Apague alguma coisa para continuar.');
    else if (c === 'entrar') toast('Entre na sala para usar o quadro.');
    else tratarErro(e);
  }
});
texLousa = new THREE.CanvasTexture(lousa.tela);
texLousa.colorSpace = THREE.SRGBColorSpace;
texLousa.anisotropy = 4;
function anexarLousa() {
  if (!cenario || !cenario.lousa) return;
  const m = cenario.lousa.tela.material;
  m.map = m.emissiveMap = texLousa;
  m.needsUpdate = true;
  texLousa.needsUpdate = true;
}

const telao = criarTelao({
  camada: $('#camada-telao'), camera, agora,
  volume: lim(LS.get('pomo-telao-vol', 60), 0, 100, 60), mudo: LS.get('pomo-telao-mudo', false) === true,
  aoMudar: () => renderMenuTelao(), aoFim: v => encerrarVideo(v), aoErro: (v, codigo) => aoErroVideo(v, codigo)
});

// Vídeo aberto na frente do cenário: fecha no botão, no fundo escuro ou com Esc.
$('#telao-fechar').onclick = () => telao.frente(false);
$('#camada-telao').addEventListener('click', e => { if (e.target.tagName !== 'IFRAME') telao.frente(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && telao.info.frente) telao.frente(false); });
let avisoAnuncio = 0, emAnuncio = false;

let cenario = null, cenaAtual = null, clima = null, modoClima = 'foco';   // clima: luz do foco, da pausa curta e da longa
let atracao = null;   // profissional do intervalo longo que está em cena
const atracaoAtiva = () => !!atracao && !atracao.saindo;
const bonecos = [null, null, null, null];   // { uid, b }
const meuBoneco = () => (estado.meu >= 0 && bonecos[estado.meu] ? bonecos[estado.meu].b : null);

function trocarCenario(id) {
  if (!CENARIOS[id]) id = 'casa';
  const primeira = !cenario;
  if (atracao) { atracao.descartar(); atracao = null; }
  telao.anexar(null);
  cinema = false;
  if (cenario) { cena.remove(cenario.grupo); descartarObjeto(cenario.grupo); }
  cenario = CENARIOS[id].criar();
  if (ehNatal()) enfeitarNatal(cenario, id);
  montarTreino(cenario, id);
  // Depois de tudo no lugar: o mapa de por onde dá para passar, para as pessoas, os pets e o bicho do cenário.
  cenario.mapa = criarMapa(cenario);
  if (cenario.pet) cenario.pet.usarMapa(cenario.mapa);
  cenaAtual = id;
  clima = criarClima(cenario, id, cena, renderer);
  clima.definir(modoClima, true);
  cena.add(cenario.grupo);
  cena.fog = cenario.neblina;
  aplicarNivel();
  darFolga();
  telao.anexar(cenario.telao);
  anexarLousa();
  renderMenuTelao();
  mesa.tema(CENARIOS[id].tema);
  for (const o of bonecos) if (o) o.b.reiniciar();
  document.querySelectorAll('.cenario').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
  $('#cen-atual').textContent = CENARIOS[id] ? CENARIOS[id].nome : '';
  fecharMenuPasseio();
  fecharMenuPet();
  fecharMenuDiv();
  // O objeto em que eu estava ficou no cenário antigo.
  if (estado.at && !['ler', 'comer', 'treino'].includes(estado.at.k)) queueMicrotask(() => { pedido = ''; definirAt(null); });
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
let giro = null, cinema = false;   // cinema: a câmera está na frente do telão
function focarCamera(i) {
  const a = mesa.assentos[i];
  const de = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controles.target));
  let d = Math.atan2(-a.pos.x, -a.pos.z) + 0.5 - de.theta;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  giro = { t: 0, de, para: { radius: Math.max(de.radius, 6.2), phi: 1.3, theta: de.theta + d } };
}
controles.addEventListener('start', () => { giro = null; });
// Volta à visão geral: a mesa no centro, a sala toda em volta e, se estou sentado, meu personagem de frente.
function recentralizar() {
  cinema = false;
  const de = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controles.target));
  const a = estado.meu >= 0 ? mesa.assentos[estado.meu].pos : null;
  let d = (a ? Math.atan2(-a.x, -a.z) + 0.5 : 0.24) - de.theta;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  giro = { t: 0, de, para: { radius: 7, phi: 1.25, theta: de.theta + d } };
  renderMenuTelao();
}
$('#btn-centralizar').onclick = recentralizar;
function avancarGiro(dt) {
  giro.t = Math.min(1, giro.t + dt / 1.3);
  const k = giro.t * giro.t * (3 - 2 * giro.t);
  const m = c => giro.de[c] + (giro.para[c] - giro.de[c]) * k;
  camera.position.setFromSpherical(new THREE.Spherical(m('radius'), m('phi'), m('theta'))).add(controles.target);
  if (giro.t >= 1) giro = null;
}
// Objeto do mesmo lado da câmera ficaria colado na lente: ela dá a volta até vê-lo de frente.
function enquadrar(pos) {
  if (Math.hypot(pos[0], pos[1]) < 1.6) return;
  const de = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controles.target));
  let d = Math.atan2(-pos[0], -pos[1]) - de.theta;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  if (Math.abs(d) < 1.2) return;
  giro = { t: 0, de, para: { radius: Math.max(de.radius, 6.6), phi: Math.min(de.phi, 1.22), theta: de.theta + d - Math.sign(d) * 0.8 } };
}
// Quando meu personagem sai da mesa, a câmera desliza um pouco na direção dele.
const vDesejo = new THREE.Vector3(), vDelta = new THREE.Vector3();
let enquadrado = null;
function seguirCamera(dt) {
  const b = meuBoneco();
  vDesejo.copy(CENTRO);
  if (!b || (!b.emMovimento && b.onde === 'assento')) {
    // De volta à mesa: se a câmera ficou nas costas do personagem, dá a volta.
    if (enquadrado && b && estado.meu >= 0) {
      const a = mesa.assentos[estado.meu].pos;
      enquadrar([a.x * 3, a.z * 3]);
    }
    enquadrado = null;
  }
  if (b && !b.voltas && (b.emMovimento || b.onde !== 'assento')) {
    const a = b.alvo;
    const chave = a[0].toFixed(1) + ',' + a[1].toFixed(1);
    if (chave !== enquadrado) { enquadrado = chave; enquadrar(a); }
    vDesejo.x = (a[0] + b.x) * 0.22;
    vDesejo.z = (a[1] + b.z) * 0.22;
  }
  if (cinema && cenario && cenario.telao) cenario.telao.tela.getWorldPosition(vDesejo);
  vDelta.copy(vDesejo).sub(controles.target).multiplyScalar(Math.min(1, dt * 2));
  controles.target.add(vDelta);
  camera.position.add(vDelta);
}

function redimensionar() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w < h ? 58 : 44;
  // Em tela estreita o timer fica numa faixa no topo: a cena desce um pouco. Na larga ele fica na lateral.
  if (w <= 1140) camera.setViewOffset(w, h, 0, -Math.round(h * 0.06), w, h);
  else camera.clearViewOffset();
  camera.updateProjectionMatrix();
  previa.dimensionar();
  telao.redimensionar(w, h);
}
addEventListener('resize', redimensionar);

// ───────────────────────── Personagens nos assentos ─────────────────────────

function sincronizarBoneco(i, o) {
  let atual = bonecos[i];
  if (!o || (atual && atual.uid !== o.uid)) {
    if (atual) { atual.b.descartar(); bonecos[i] = atual = null; }
    if (!o) { mesa.ocupar(i, false); return; }
  }
  if (!atual) {
    const b = criarBoneco({
      pai: cena, mesa, assento: i, emotes, agora, etapaTreino: () => etapasDoTreino()[i], modelo: () => modeloDe(i), petDe: j => (bonecos[j] ? bonecos[j].b.petInfo : null), visitaPet: () => visitaAoPet(i), encontroPet: k => encontroDe(i, k), vez: () => vezNoObjeto(i), cenario: () => cenario, atracao: () => (atracaoAtiva() ? atracao : null), char: o.char, eq: o.eq,
      aoChegar: onde => { if (o.uid === uid()) aoChegar(onde); },
      aoComer: id => { if (o.uid === uid()) aoComer(id); }
    });
    atual = bonecos[i] = { uid: o.uid, b };
  }
  atual.b.definir({ char: o.char, eq: o.eq, at: o.at, efeito: o.ef ? o.ef.t : '' });
  mesa.ocupar(i, true);
}

// Quatro lugares em cada objeto do cenário: quem chega primeiro fica no ponto principal e os
// outros pegam, na ordem de chegada, o primeiro lugar vago. O lugar não muda enquanto a ação durar.
const vezes = new Map();   // assento → { k, t, n }
function vezNoObjeto(i) {
  const seats = estado.sala ? estado.sala.seats : {}, eu = seats[i];
  if (!eu || !eu.at) return 0;
  const k = eu.at.k;
  const mesmos = [0, 1, 2, 3].filter(j => seats[j] && seats[j].at && seats[j].at.k === k).sort((a, b) => (seats[a].at.t - seats[b].at.t) || a - b);
  const usadas = new Set();
  for (const j of mesmos) { const r = vezes.get(j); if (r && r.k === k && r.t === seats[j].at.t) usadas.add(r.n); }
  for (const j of mesmos) {
    const r = vezes.get(j);
    if (r && r.k === k && r.t === seats[j].at.t) continue;
    let n = 0;
    while (usadas.has(n) && n < 3) n++;
    usadas.add(n);
    vezes.set(j, { k, t: seats[j].at.t, n });
  }
  return vezes.get(i).n;
}

// Quem está posando para o fotógrafo do assento i (-1 se ninguém). Vários pedidos: um de cada vez, por ordem.
function modeloDe(i) {
  const seats = estado.sala ? estado.sala.seats : {};
  let j = -1;
  for (let k = 0; k < 4; k++) {
    const o = seats[k];
    if (k !== i && o && o.at && o.at.k === 'foto' && o.at.v === String(i) && (j < 0 || o.at.t < seats[j].at.t)) j = k;
  }
  return j;
}

const rotulos = [], baloes = [], pontinhos = [];
for (let i = 0; i < 4; i++) {
  const r = el('div', 'rotulo'), b = el('div', 'balao'), d = el('div', 'balao digitando');
  d.append(el('i'), el('i'), el('i'));
  d.setAttribute('aria-label', 'Digitando');
  r.hidden = b.hidden = d.hidden = true;
  $('#rotulos').append(r, b, d);
  rotulos.push(r);
  pontinhos.push(d);
  baloes.push({ el: b, timer: 0 });
}
const vProj = new THREE.Vector3();
function posicionarRotulos() {
  const w = innerWidth, h = innerHeight;
  for (let i = 0; i < 4; i++) {
    const o = bonecos[i];
    if (!o) continue;
    o.b.topo(vProj).project(camera);
    const fora = vProj.z > 1;
    const x = ((vProj.x * 0.5 + 0.5) * w).toFixed(1), y = ((-vProj.y * 0.5 + 0.5) * h).toFixed(1);
    rotulos[i].style.visibility = baloes[i].el.style.visibility = pontinhos[i].style.visibility = fora ? 'hidden' : 'visible';
    if (fora) continue;
    const tr = `translate(${x}px,${y}px) translate(-50%,-100%)`;
    if (rotulos[i].dataset.tr !== tr) { rotulos[i].dataset.tr = tr; rotulos[i].style.transform = tr; }
    if (!baloes[i].el.hidden || !pontinhos[i].hidden) {
      // Com o humor à mostra, o balão sobe para não cobrir o emoji.
      const base = rotulos[i].classList.contains('com-tarefa') ? 49 : 34;
      let sobe = base;
      if (humores.de(i)) { o.b.topo(vProj).y += 0.72; vProj.project(camera); sobe = Math.max(base, y - (-vProj.y * 0.5 + 0.5) * h + 4); }
      baloes[i].el.style.transform = pontinhos[i].style.transform = `translate(${x}px,${y}px) translate(-50%,-100%) translateY(${(-sobe).toFixed(1)}px)`;
    }
  }
}
// Três pontinhos em cima de quem está escrevendo no chat (somem quando a mensagem chega).
const DIGITANDO = 7000;
function renderDigitando() {
  const t = agora(), s = estado.sala;
  for (let i = 0; i < 4; i++) {
    const o = s && vivo(s.seats[i], t);
    pontinhos[i].hidden = !(o && bonecos[i] && o.dg && t - o.dg < DIGITANDO && t >= o.dg - 5000 && baloes[i].el.hidden);
  }
}
// Avisa a mesa que estou digitando: uma gravação no começo e outra a cada 4 s enquanto durar.
function avisarDigitando(sim) {
  if (estado.meu < 0) { estado.dg = 0; return; }
  const t = agora();
  if (sim ? t - (estado.dg || 0) < 4000 : !estado.dg) return;
  estado.dg = sim ? t : 0;
  publicarAssento(true);
}
function mostrarBalao(i, texto) {
  const b = baloes[i];
  b.el.textContent = texto;
  b.el.hidden = false;
  pontinhos[i].hidden = true;
  clearTimeout(b.timer);
  b.timer = setTimeout(() => { b.el.hidden = true; }, 4500 + texto.length * 55);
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
let primeiroSnapshot = true, salaCarregada = false;
// Toda gravação na sala passa por aqui: `rev` sobe a cada escrita e diz quais mudanças uma foto já contém.
function gravarSala(salaId, fn) {
  return estado.backend.transacao(salaId, bruto => {
    const r = fn(bruto);
    if (r !== undefined) {
      r.rev = Math.max(0, Math.floor(Number(bruto && bruto.rev) || 0)) + 1;
      r.ver = Math.max(natural(bruto && bruto.ver), VERSAO);
    }
    return r;
  });
}

// Mudanças minhas ainda não confirmadas. São reaplicadas por cima de cada foto que chega do servidor,
// para a tela não voltar atrás por um instante (o que dispararia som e troca de fase à toa).
let pendentes = [];
function rebasear() {
  let s = estado.servidor ? clonar(estado.servidor) : salaNova();
  const rev = estado.servidor ? estado.servidor.rev : -1;
  pendentes = pendentes.filter(p => !(p.rev && rev >= p.rev));
  for (const p of pendentes) {
    const r = p.fn(clonar(s), p.t);
    if (r !== undefined) s = r;
  }
  if (cfgPendente) s.cfg = Object.assign({}, cfgPendente);
  estado.sala = s;
}

// Toda gravação na sala regrava a sala inteira. Quem ficou com a página antiga aberta não conhece o que foi lançado
// depois (o gorro de Natal, um lanche, um humor) e grava o assento dos outros sem isso. Se o meu assento chegou
// diferente da minha conta, devolvo o que é meu na hora, sem esperar o próximo sinal de presença.
let consertos = [], consertoTimer = 0;
function conferirAssento() {
  const c = estado.conta, eu = uid(), i = estado.meu, o = i >= 0 && estado.sala ? estado.sala.seats[i] : null;
  if (!c || !c.char || !eu || !o || o.uid !== eu) return;
  const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  if (igual(o.char, normalizarChar(c.char)) && igual(o.eq, normalizarEq(c.eq)) && o.hu === humorValido(c.humor)) return;
  // No máximo um conserto a cada 2 s e vinte em dois minutos; além disso, fica para o sinal de presença.
  const t = Date.now();
  consertos = consertos.filter(x => t - x < 120000);
  if (consertos.length >= 20) return;
  const espera = consertos.length ? 2000 - (t - consertos[consertos.length - 1]) : 0;
  clearTimeout(consertoTimer);
  if (espera > 0) { consertoTimer = setTimeout(conferirAssento, espera); return; }
  consertos.push(t);
  publicarAssento(true);
}

function aoSnapshot(bruto) {
  conferirVersao(bruto && bruto.ver);
  estado.servidor = bruto ? normalizarSala(bruto) : null;
  rebasear();
  conferirAssento();
  salaCarregada = true;
  renderSala();
  anunciarSala();
  if (primeiroSnapshot) {
    primeiroSnapshot = false;
    if (estado.meu >= 0) {
      // Continuo sentado (outra aba ou volta rápida): retoma o que estava fazendo.
      const o = estado.sala.seats[estado.meu];
      estado.quero = estado.meu;
      sentouEm = ultimoSinal = agora();
      estado.at = o.at;
      estado.ef = o.ef;
      estado.re = o.re;
      renderDoca();
    }
  }
  tentarVoltar();
}

function restaurar() {
  rebasear();
  renderSala();
}

// Aplica a mudança na hora (otimista) e confirma em transação no servidor.
// fn(sala, agora) devolve a sala alterada, ou undefined se a mudança não vale mais.
// Precisa dar o mesmo resultado se for aplicada duas vezes (ela é refeita sobre as fotos que chegam).
function mutar(fn, aoRecusar) {
  if (!estado.usuario) return false;
  const t0 = agora();
  const local = fn(clonar(estado.sala), t0);
  if (local === undefined) { if (aoRecusar) aoRecusar(); return false; }
  const p = { fn, t: t0, rev: 0 }, sala = estado.salaId;
  const tirar = () => { pendentes = pendentes.filter(x => x !== p); };
  pendentes.push(p);
  estado.sala = local;
  gravarSala(sala, bruto => fn(normalizarSala(bruto), agora()))
    .then(r => {
      if (sala !== estado.salaId) return;
      if (r === undefined) { tirar(); restaurar(); if (aoRecusar) aoRecusar(); return; }
      p.rev = r.rev;
      if (estado.servidor && estado.servidor.rev >= p.rev) restaurar();
    })
    .catch(e => { tirar(); tratarErro(e); if (sala === estado.salaId) restaurar(); });
  renderSala();
  return true;
}

// Recarregar a página não é sair da mesa: o assento fica anotado na aba e é retomado ao voltar.
function anotarVolta() {
  try {
    if (estado.meu >= 0) sessionStorage.setItem('pomo-volta', JSON.stringify({ sala: estado.salaId, i: estado.meu, ef: estado.ef, t: Date.now() }));
  } catch { /* sem armazenamento */ }
}
let voltaTentada = false;
function tentarVoltar() {
  // Uma vez só, quando a página abre: depois disso a anotação é a da próxima saída.
  if (voltaTentada || !salaCarregada || !estado.conta || !estado.conta.char) return;
  voltaTentada = true;
  let v = null;
  try { v = JSON.parse(sessionStorage.getItem('pomo-volta')); sessionStorage.removeItem('pomo-volta'); } catch { /* sem armazenamento */ }
  if (!v || v.sala !== estado.salaId || !(Date.now() - v.t < 600000) || estado.meu >= 0 || estado.quero >= 0) return;
  const i = Number(v.i);
  if (!(i >= 0 && i < 4) || vivo(estado.sala.seats[i], agora())) return;
  estado.ef = normalizarEf(v.ef);
  sentar(i);
}

const meuAssento = t => ({ uid: uid(), nome: estado.conta.nome, char: estado.conta.char, eq: estado.conta.eq, at: estado.at, ef: estado.ef, hu: estado.conta.humor, re: estado.re, dg: estado.dg || 0, pn: estado.conta.pets[estado.conta.eq.pet] || '', tf: tarefaEmFoco() ? tarefaEmFoco().txt : '', fh: Math.floor(focoHojeMs() / 60000), fs: Math.floor(focoSemanaMs() / 60000), seen: t });
function focoHojeMs() { return estado.conta ? (estado.conta.dias[hojeTexto()] || 0) + pend.ms : 0; }
function focoSemanaMs() {
  if (!estado.conta) return 0;
  const seg = segundaDe(0);
  let ms = pend.ms;
  for (let i = 0; i < 7; i++) { const d = new Date(seg); d.setDate(seg.getDate() + i); ms += estado.conta.dias[chaveDia(d)] || 0; }
  return ms;
}
function tarefaEmFoco() { const c = estado.conta; return (c && c.tf && c.tarefas.find(a => a.id === c.tf && !a.ok)) || null; }
let dicaObjetosVista = false;
function sentar(i, depois) {
  if (!estado.usuario) return;
  if (!estado.conta) return void toast('Carregando sua conta…');
  if (!estado.conta.char) return void abrirCriacao();
  const eu = uid();
  estado.quero = i;
  sentouEm = ultimoSinal = agora();
  estado.at = null;
  const ok = mutar((s, t) => {
    limpar(s, t);
    if (s.seats[i] && s.seats[i].uid !== eu) return undefined;
    for (const k of Object.keys(s.seats)) if (s.seats[k].uid === eu) delete s.seats[k];
    // Mesa vazia com sessão antiga terminada: começa do zero.
    if (!Object.keys(s.seats).length && calcular(s, t).fase === 'fim') s.timer = { status: 'idle', inicio: 0, acum: 0, seed: 0 };
    s.seats[i] = meuAssento(t);
    const r = depois ? depois(s, t) : s;
    return r === undefined ? s : r;
  }, () => { estado.quero = -1; toast('Esse assento acabou de ser ocupado.'); });
  if (!ok) return;
  focarCamera(i);
  if (!dicaObjetosVista && podeBrincar()) { dicaObjetosVista = true; toast('Antes de começar e nos intervalos, clique nos objetos do cenário.'); }
}
// Saí da mesa sem ter pedido: alguém me tirou, ou fiquei tempo demais sem conexão.
let sentouEm = 0, ultimoSinal = 0;
function sairSemPedir(msg) {
  querVoz = false;
  if (voz) voz.sair();
  estado.quero = -1;
  estado.at = null;
  pedido = '';
  descarregar();
  toast(msg);
  renderDoca();
  largarSala(estado.salaId, estado.sala);
}
// Qualquer pessoa da sala pode tirar alguém da mesa (quem ficou com a aba aberta e saiu, por exemplo).
function removerPessoa(alvo) {
  if (alvo === uid()) return void levantar();
  mutar((s, t) => {
    let tinha = false;
    for (const k of Object.keys(s.seats)) if (s.seats[k].uid === alvo) { delete s.seats[k]; tinha = true; }
    if (!tinha) return s.fora[alvo] ? s : undefined;
    s.fora[alvo] = t;
    return s;
  });
}
function levantar() {
  const eu = uid();
  querVoz = false;
  if (voz) voz.sair();
  estado.quero = -1;
  estado.at = null;
  pedido = '';
  descarregar();
  mutar(s => {
    for (const k of Object.keys(s.seats)) if (s.seats[k].uid === eu) delete s.seats[k];
    return s;
  });
  largarSala(estado.salaId, estado.sala);
}
function sairDoAssento(salaId) {
  const eu = uid();
  if (!eu || !estado.backend) return Promise.resolve();
  let sem = null;
  return gravarSala(salaId, bruto => {
    sem = null;
    if (!bruto) return undefined;
    const s = normalizarSala(bruto);
    let mudou = false;
    for (const k of Object.keys(s.seats)) if (s.seats[k].uid === eu) { delete s.seats[k]; mudou = true; }
    if (mudou) sem = s;
    return mudou ? s : undefined;
  }).then(() => { if (sem) largarSala(salaId, sem); }).catch(() => {});
}

// Sinal de presença: renova meu assento e tira quem sumiu.
function batida() {
  const i = estado.quero, eu = uid();
  if (i < 0 || !eu || !estado.conta || !estado.conta.char) return;
  let perdido = '';
  gravarSala(estado.salaId, bruto => {
    perdido = '';
    const s = normalizarSala(bruto), t = agora();
    limpar(s, t);
    if (s.seats[i] && s.seats[i].uid !== eu) { perdido = 'ocupado'; return undefined; }
    if (!s.seats[i] && s.fora[eu] > sentouEm) { perdido = 'tirado'; return undefined; }
    // Mais de 5 minutos sem dar sinal (sem conexão, computador dormindo): saiu da sessão.
    if (!s.seats[i] && t - ultimoSinal > EXPIRA) { perdido = 'tempo'; return undefined; }
    s.seats[i] = meuAssento(t);
    return s;
  }).then(() => {
    if (!perdido) { ultimoSinal = agora(); return; }
    if (estado.quero !== i) return;
    if (perdido === 'ocupado') { estado.quero = -1; toast('Seu assento foi ocupado enquanto você estava fora.'); }
    else sairSemPedir(perdido === 'tirado' ? MSG_TIRADO : 'Você ficou mais de 5 minutos sem conexão e saiu da mesa. Sente de novo para voltar.');
  }).catch(tratarErro);
}

// Leva para o meu assento o que mudou na conta (nome, personagem, itens) e a atividade atual.
let assentoTimer = 0;
function publicarAssento(jaVai) {
  const enviar = () => {
    const i = estado.meu, eu = uid();
    if (i < 0 || !estado.conta || !estado.conta.char) return;
    mutar((s, t) => {
      if (!s.seats[i] || s.seats[i].uid !== eu) return undefined;
      s.seats[i] = meuAssento(t);
      return s;
    });
  };
  clearTimeout(assentoTimer);
  if (jaVai) enviar(); else assentoTimer = setTimeout(enviar, 350);
}
// Atividades de mesa que também valem sentado no sofá do cantinho.
const ehDeMesa = at => !!at && (at.k === 'ler' || at.k === 'comer' || at.k === 'tarot' || (at.k === 'div' && !!ITEM[estado.conta.eq.diversao] && !!ITEM[estado.conta.eq.diversao].naMesa));
// Em qual lugar do cantinho estou sentado ('' = não estou lá).
const minhaVaga = () => { const a = estado.at; return !a ? '' : a.k === 'descanso' ? a.v : a.s || ''; };
function definirAt(at) {
  // Quem está no sofá e começa a ler, lanchar ou abrir o tarot continua no sofá.
  const vaga = minhaVaga();
  if (at && vaga && !at.s && ehDeMesa(at) && cenario && cenario.descanso) at.s = vaga;
  estado.at = at;
  ultimaAcao = agora();
  publicarAssento(true);
  renderDoca();
}
// Fora do foco, quem fica 5 minutos sem escolher nada troca de atividade sozinho: vai a um objeto
// do cenário, senta no cantinho ou volta para a mesa. Ler, lanchar, tarot e janelas abertas não
// são interrompidos.
const VARIAR = 300000;
let ultimaAcao = 0;
let leituraGuardada = '';   // livro que eu lia quando o foco começou
function variarSozinho() {
  const t = agora(), at = estado.at;
  const ocupado = estado.meu < 0 || !podeBrincar() || !cenario || !estado.conta || !estado.conta.char
    || (at && ['ler', 'comer', 'tarot', 'foto', 'geladeira', 'guarda', 'atracao', 'treino'].includes(at.k))
    || (at && at.k === 'div' && !!ITEM[estado.conta.eq.diversao] && !!ITEM[estado.conta.eq.diversao].passeia)
    || !!document.querySelector('.fundo-modal:not([hidden])');
  if (ocupado || !ultimaAcao || t < ultimaAcao) { ultimaAcao = t; return; }
  if (t - ultimaAcao < VARIAR) return;
  const ids = Object.keys(cenario.objetos).filter(id => id !== 'geladeira' && id !== 'guarda' && id !== 'treino' && !(at && at.k === id));
  if (at) ids.push('');   // de vez em quando, de volta para a mesa
  const id = ids[Math.floor(Math.random() * ids.length)];
  pedido = '';
  fecharTudo();
  definirAt(!id ? null : { k: id, v: id === 'descanso' ? vagaLivre() : '', t });
}

const acoes = {
  iniciar: (s, t) => {
    const f = calcular(s, t).fase;
    if (f !== 'ocioso' && f !== 'fim') return undefined;
    // seed: sorteia a ordem das atrações das pausas longas desta sessão.
    s.timer = { status: 'running', inicio: t, acum: 0, seed: (Math.floor(t) % 1000000007) || 1 };
    return s;
  },
  pausar: (s, t) => {
    if (s.timer.status !== 'running') return undefined;
    s.timer = { status: 'paused', inicio: 0, acum: s.timer.acum + Math.max(0, t - s.timer.inicio), seed: s.timer.seed };
    return s;
  },
  retomar: (s, t) => {
    if (s.timer.status !== 'paused') return undefined;
    s.timer = { status: 'running', inicio: t, acum: s.timer.acum, seed: s.timer.seed };
    return s;
  },
  zerar: s => { s.timer = { status: 'idle', inicio: 0, acum: 0, seed: 0 }; return s; },
  pular: (s, t) => {
    const c = calcular(s, t);
    if (c.fase !== 'foco' && c.fase !== 'pausa') return undefined;
    const { lista, total } = etapas(s.cfg);
    const i = lista.findIndex(x => x.fase === c.fase && x.indice === c.indice);
    s.timer = { status: s.timer.status, inicio: t, acum: i + 1 < lista.length ? lista[i + 1].ini : total, seed: s.timer.seed };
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
  cfgPendente = Object.assign({}, cfgPendente || estado.sala.cfg, typeof campo === 'object' ? campo : { [campo]: v });
  estado.sala.cfg = Object.assign({}, cfgPendente);
  LS.set('pomo-cfg', cfgPendente);
  tique();
  clearTimeout(cfgTimer);
  cfgTimer = setTimeout(() => {
    const c = cfgPendente;
    gravarSala(estado.salaId, bruto => {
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
  LS.set('pomo-sala', id);      // na próxima visita sem link, a pessoa volta para cá
  estado.servidor = null;
  pendentes = [];
  estado.sala = salaNova();
  estado.quero = -1;
  estado.at = null;
  cfgPendente = null;
  primeiroSnapshot = true;
  salaCarregada = false;
  ultimaChave = null;
  chatVisto = null;
  videoVisto = null;
  quadro.feitos = null;
  $('#sala-nome').textContent = id;
  if (voz) voz.trocarSala(id);
  lousa.trocarSala(id);
  estado.dg = 0;
  renderSala();
  cancelarAssinatura = estado.backend.assinar(id, aoSnapshot, tratarErro);
}
// Nomes de sala começados por "u-" são reservados para as contas.
function idDaHash() {
  const m = /sala=([a-z0-9-]{1,24})/i.exec(location.hash);
  // Sem sala no link (o aplicativo instalado abre assim): a última em que a pessoa esteve.
  const ultima = String(LS.get('pomo-sala', '') || '');
  const id = m ? m[1].toLowerCase() : /^[a-z0-9-]{1,24}$/.test(ultima) ? ultima : 'tarelete';
  return id.startsWith('u-') ? 'sala-' + id.slice(2) : id;
}

// ───────────────────────── Interface ─────────────────────────

let toastTimer = 0;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  // Com um menu da barra aberto, o aviso desce para cima da barra em vez de cobrir os botões do menu.
  const menu = document.querySelector('.menu:not([hidden])');
  t.style.bottom = menu ? Math.max(8, innerHeight - $('#doca').getBoundingClientRect().bottom + 5) + 'px' : '';
  t.classList.add('visivel');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('visivel'), 3400);
}

// Assentos
const chips = mesa.assentos.map((a, i) => {
  const b = el('button', 'assento abre');
  b.style.setProperty('--cor', CORES_ASSENTO[i]);
  b.append(el('i'), el('b'), el('span', 'rot'));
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

const MSG_TIRADO = 'Alguém tirou você da mesa. Se quiser voltar, é só sentar de novo.';
function renderSala() {
  const s = estado.sala, t = agora();
  if (!s) return;
  if (estado.quero >= 0 && estado.usuario && s.fora[uid()] > sentouEm) sairSemPedir(MSG_TIRADO);
  if (s.cena !== cenaAtual) trocarCenario(s.cena);
  let meu = -1, livres = 0;
  for (let i = 0; i < 4; i++) {
    const o = vivo(s.seats[i], t);
    const sou = !!o && o.uid === uid();
    if (sou) meu = i;
    if (!o) livres++;
    const jaEstava = !!o && !!bonecos[i] && bonecos[i].uid === o.uid;
    sincronizarBoneco(i, o);
    humores.definir(i, o ? o.hu : '');
    if (bonecos[i]) bonecos[i].b.definirHumor(o ? o.hu : '');
    if (o && o.re && o.re.t > (reVisto.get(o.uid) || 0)) {
      reVisto.set(o.uid, o.re.t);
      if (jaEstava && t - o.re.t < 8000) { if (o.re.k === 'feito') reacoes.soltarUm('feito', bonecos[i].b.topo(vProj)); else reacoes.soltar(o.re.k, bonecos[i].b.topo(vProj)); }
    }
    const chip = chips[i];
    chip.dataset.estado = !o ? 'livre' : sou ? 'meu' : 'outro';
    chip.children[1].textContent = !o ? '' : sou ? 'Você' : (o.nome || 'Alguém');
    chip.children[2].textContent = !o ? 'Sentar aqui' : sou ? 'Levantar' : '';
    chip.title = !o ? 'Sentar aqui' : sou ? 'Levantar da mesa' : (o.nome || '');
    chip.setAttribute('aria-label', chip.title || 'Lugar ocupado');
    chip.disabled = !estado.usuario;
    rotulos[i].hidden = !o;
    if (!o) baloes[i].el.hidden = pontinhos[i].hidden = true;
    const rotuloNome = o ? (o.nome || 'Alguém') : '', rotuloChave = rotuloNome + '\n' + (o ? o.tf : '');
    if (rotulos[i].dataset.c !== rotuloChave) {
      rotulos[i].dataset.c = rotuloChave;
      rotulos[i].textContent = rotuloNome;
      if (o && o.tf) rotulos[i].appendChild(el('small', '', o.tf));   // no que a pessoa está focando
      rotulos[i].classList.toggle('com-tarefa', !!(o && o.tf));
    }
    rotulos[i].classList.toggle('eu', sou);
  }
  estado.meu = meu;
  telao.definir(estado.usuario ? s.video : null);
  if (salaCarregada) {
    const chave = s.video ? s.video.id + ':' + s.video.t : '';
    if (videoVisto !== null && chave !== videoVisto && s.video && s.video.u !== uid()) toast(`${s.video.n || 'Alguém'} colocou um vídeo ${nomeTelao() === 'TV' ? 'na TV' : 'no telão'}.`);
    videoVisto = chave;
  }
  const pronto = !!estado.usuario && !!estado.conta && !!estado.conta.char;
  const dica = $('#dica');
  dica.hidden = !pronto || meu >= 0;
  dica.textContent = livres ? 'Clique numa cadeira para sentar' : 'Mesa cheia — crie uma nova sala';
  renderChat();
  renderDoca();
  renderPessoas();
  tique();
}

// Timer
const elTempo = $('#tempo');
// O relógio tem estilos (números, trilha, placas, visor, ampulheta, tomate, fatia): escolha de cada pessoa,
// vale para o timer e para o mini timer.
document.head.appendChild(el('style')).textContent = CSS_RELOGIO;
let estiloRelogio = estiloValido(LS.get('pomo-relogio', 'numeros'));
const relTimer = criarRelogio(elTempo, estiloRelogio);
// O que o relógio precisa saber da etapa. cent: centena dos minutos (só com 100 min ou mais).
const dadosRelogio = (c, cent, texto) => ({
  cent, texto, restante: c.restante, longa: c.longa, fase: c.fase,
  prog: c.fase === 'fim' ? 1 : c.fase === 'ocioso' ? 0 : 1 - c.restante / c.duracao,
  roda: (c.fase === 'foco' || c.fase === 'pausa') && !c.pausado
});
let ultimaChave = null, ultimoTexto = '', faseAtual = 'ocioso', pausadoAtual = false, ultimoTic = '';
const campos = { qtd: $('#cfg-qtd'), foco: $('#cfg-foco'), pausa: $('#cfg-pausa'), longa: $('#cfg-longa'), cada: $('#cfg-cada') };
const podeBrincar = () => faseAtual !== 'foco';

const hhmm = ms => { const d = new Date(ms); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
function duracaoTexto(min) {
  const h = Math.floor(min / 60), m = min % 60;
  return h ? `${h}h${m ? String(m).padStart(2, '0') : ''}` : `${m} min`;
}

// Moedas: 1 por minuto de foco sentado à mesa. Um pulo de etapa não rende nada,
// porque o crédito nunca passa do tempo que realmente correu no relógio.
let credito = { foco: null, t: 0, sala: '', feitos: 0, acumulado: 0 }, tUltimoTique = 0, tUltimaDescarga = 0;
// Resumo da sessão: guarda como a conta estava quando a sessão começou (ou quando a pessoa entrou nela)
// e, no fim, mostra a diferença. Fica no sessionStorage para sobreviver a um recarregamento.
let sessao = null;
const fotoDaConta = () => ({ ms: estado.conta.focoMs + pend.ms, pomos: estado.conta.pomos + pend.pomos, feitas: estado.conta.feitas, bonus: estado.conta.bonus + pend.pomos * BONUS_FOCO });
// Moedas saltando sobre a cabeça do meu personagem.
function festejarMoedas(n, atraso = 0) {
  setTimeout(() => { const b = meuBoneco(); if (b) b.ganharMoedas(n); }, atraso);
}
function conferirSessao(s, c) {
  if (!estado.conta || estado.meu < 0 || !s.timer.seed) return;
  const chave = estado.salaId + ':' + s.timer.seed;
  const guardar = () => { try { sessionStorage.setItem('pomo-sessao', JSON.stringify(sessao)); } catch (e) { /* sem armazenamento */ } };
  if (!sessao || sessao.chave !== chave) {
    let salvo = null;
    try { salvo = JSON.parse(sessionStorage.getItem('pomo-sessao') || 'null'); } catch (e) { /* ilegível */ }
    // Quem chega com a sessão já terminada não participou: não há o que resumir.
    sessao = salvo && salvo.chave === chave ? salvo : Object.assign({ chave, visto: c.fase === 'fim' }, fotoDaConta());
    guardar();
  }
  if (c.fase !== 'fim' || sessao.visto) return;
  sessao.visto = true;
  guardar();
  const agoraC = fotoDaConta(), ms = Math.max(0, agoraC.ms - sessao.ms), pomos = Math.max(0, agoraC.pomos - sessao.pomos);
  if (ms < 60000 && !pomos) return;   // sessão pulada até o fim
  // Sessão completa: todos os pomodoros dela feitos, sem pular nenhum.
  const completa = pomos > 0 && pomos >= c.feitos;
  if (completa) { mutarConta(k => { k.bonus += BONUS_SESSAO; }); festejarMoedas(BONUS_SESSAO, 1400); }
  mostrarResumo({ ms, pomos, feitas: Math.max(0, agoraC.feitas - sessao.feitas),
    moedas: Math.max(0, Math.floor(agoraC.ms / MS_POR_MOEDA) - Math.floor(sessao.ms / MS_POR_MOEDA) + agoraC.bonus - sessao.bonus) + (completa ? BONUS_SESSAO : 0) });
}
function mostrarResumo(r) {
  const dl = $('#resumo-dados'), c = estado.conta, seq = sequenciaDias(c);
  dl.textContent = '';
  for (const [k, v] of [['Tempo focado', tempoLongo(Math.round(r.ms / 60000) * 60000)], ['Pomodoros', String(r.pomos)], ['Tarefas feitas', String(r.feitas)], ['Moedas ganhas', '+' + r.moedas]]) dl.append(el('dt', '', k), el('dd', '', v));
  const hoje = focoHojeMs(), meta = c.meta * 60000;
  $('#resumo-extra').textContent = (hoje >= meta ? `Meta do dia batida (${tempoLongo(hoje)}).` : `Hoje: ${tempoLongo(hoje)} de ${tempoLongo(meta)}.`)
    + (seq.n > 1 ? ` Sequência: ${seq.n} dias seguidos.` : '');
  $('#modal-resumo').hidden = false;
  $('#resumo-ok').focus();
}
$('#resumo-ok').onclick = () => { $('#modal-resumo').hidden = true; };
$('#resumo-livro').onclick = () => { $('#modal-resumo').hidden = true; abrirLivroStats(true); };
$('#modal-resumo').onclick = e => { if (e.target === e.currentTarget) e.currentTarget.hidden = true; };
function creditar(s, c, t) {
  const sentado = (estado.quero >= 0 || estado.meu >= 0) && !!estado.conta;
  const total = focoTotal(s, t);
  if (!sentado || credito.foco === null || credito.sala !== estado.salaId) {
    credito = { foco: sentado ? total : null, t, sala: estado.salaId, feitos: c.feitos, acumulado: 0 };
    return;
  }
  const ganho = Math.max(0, Math.min(total - credito.foco, t - credito.t + 1000));
  if (total < credito.foco) credito.acumulado = 0;
  credito.foco = total;
  credito.t = t;
  if (ganho > 0) { pend.ms += ganho; credito.acumulado += ganho; conferirMeta(); }
  // Pomodoro concluído só conta para quem ficou nele quase inteiro.
  const F = s.cfg.foco * 60000;
  for (let i = credito.feitos; i < c.feitos; i++) {
    if (credito.acumulado >= F * 0.9) { pend.pomos++; festejarMoedas(BONUS_FOCO); credito.acumulado = Math.max(0, credito.acumulado - F); contarPomoNaTarefa(); }
    else credito.acumulado = 0;
  }
  credito.feitos = c.feitos;
}
// A leitura só anda com a pausa correndo: parado, em foco, em espera ou com a sessão concluída, não conta.
function contarLeitura(c, t) {
  const at = estado.at, b = meuBoneco();
  if (!at || at.k !== 'ler' || !LIVRO[at.v] || c.fase !== 'pausa' || c.pausado || !b || (b.onde !== 'assento' && b.onde !== 'descanso') || !tUltimoTique) return;
  const antes = lidoMs(at.v);
  if (antes >= MS_LIVRO) return;
  pend.livros[at.v] = (pend.livros[at.v] || 0) + Math.max(0, Math.min(t - tUltimoTique, 60000));
  if (lidoMs(at.v) >= MS_LIVRO) { tocar('moeda'); descarregar(); if (PREMIO[at.v]) mostrarPremio(at.v); else toast(`Você terminou “${LIVRO[at.v].titulo}”.`); }
}

// Quadro de pomodoros: quando um termina, alguém da mesa vai lá marcar.
const quadro = { feitos: null, mostrado: 0 };
function conferirQuadro(s, c) {
  if (!salaCarregada || !cenario) return;
  if (quadro.feitos === null || c.feitos < quadro.feitos) { quadro.feitos = quadro.mostrado = c.feitos; }
  else if (c.feitos > quadro.feitos) {
    const valor = quadro.feitos = c.feitos;
    const ocupados = [0, 1, 2, 3].filter(i => bonecos[i]);
    const marcar = () => { quadro.mostrado = Math.max(quadro.mostrado, valor); tocar('marca'); };
    if (ocupados.length && c.fase !== 'foco') bonecos[ocupados[(valor - 1) % ocupados.length]].b.marcarQuadro(marcar);
    else marcar();
  }
  cenario.quadro.definir(Math.min(quadro.mostrado, c.feitos), s.cfg.qtd);
}

function tique() {
  renderDigitando();
  variarSozinho();
  conferirRetrato();
  conferirVisitaPet();
  const s = estado.sala;
  if (!s) return;
  const t = agora();
  limparChat(t);
  const c = calcular(s, t);
  const chave = c.fase + c.indice;
  if (ultimaChave !== null && chave !== ultimaChave && c.fase !== 'ocioso') anunciar(c, s);
  ultimaChave = chave;
  // Últimos 10 segundos da etapa: tique-taque.
  const segTic = Math.ceil(c.restante / 1000);
  if ((c.fase === 'foco' || c.fase === 'pausa') && !c.pausado && salaCarregada && segTic >= 1 && segTic <= 10) {
    if (chave + segTic !== ultimoTic) { ultimoTic = chave + segTic; tocar(segTic % 2 ? 'tac' : 'tic'); }
  }
  conferirAtracao(s, c);
  // Clima do cenário: fim de tarde na pausa curta, noite com as luzes acesas na longa.
  modoClima = c.fase === 'pausa' ? (c.longa ? 'longa' : 'pausa') : 'foco';
  if (clima) clima.definir(modoClima);

  // Regras do pomodoro: nada de passeio, lanche ou guarda-roupa enquanto o foco roda.
  const mudouFase = faseAtual !== c.fase;
  faseAtual = c.fase;
  pausadoAtual = c.pausado;
  if (mudouFase) {
    if (c.fase === 'foco') {
      // Quem estava lendo quando o foco começou volta ao mesmo livro no intervalo seguinte.
      leituraGuardada = estado.at && estado.at.k === 'ler' ? estado.at.v : '';
      // Quem escolheu a estação de treino faz o foco lá; os outros voltam para a mesa.
      if (querTreino()) { pedido = ''; fecharTudo(); if (!estado.at || estado.at.k !== 'treino') definirAt(atTreino(0, t)); }
      else encerrarAtividades();
    } else {
      descarregar();
      if (c.fase === 'pausa' && leituraGuardada && estado.meu >= 0 && !estado.at && LIVRO[leituraGuardada] && tem(leituraGuardada)) definirAt({ k: 'ler', v: leituraGuardada, t });
    }
    renderDoca();
  }
  // Entrou (ou recarregou a página) no meio do foco: o treino continua de onde a pessoa escolheu.
  if (c.fase === 'foco' && !estado.at && querTreino() && salaCarregada) definirAt(atTreino(0, t));
  if (estado.meu >= 0 && estado.ef) {
    if (c.fase === 'foco' && !estado.ef.a) { estado.ef = { t: estado.ef.t, a: true }; publicarAssento(true); }
    else if (c.fase !== 'foco' && estado.ef.a) { estado.ef = null; publicarAssento(true); }
  }
  creditar(s, c, t);
  conferirSessao(s, c);
  conferirAbertura();
  if (!naAbertura) conferirPresente();
  contarLeitura(c, t);
  tUltimoTique = t;
  if (t - tUltimaDescarga > 60000) { tUltimaDescarga = t; descarregar(); }
  conferirQuadro(s, c);
  for (const o of bonecos) if (o) o.b.definirFase(c.fase, c.pausado);

  const seg = Math.ceil(c.restante / 1000);
  const minutos = String(Math.floor(seg / 60)).padStart(2, '0'), texto = minutos.slice(-2) + String(seg % 60).padStart(2, '0'), cent = minutos.slice(0, -2);
  renderMini(s, c, cent, texto);
  const rotulo = c.fase === 'ocioso' ? 'Pronto para começar'
    : c.fase === 'foco' ? `Foco ${c.indice + 1} de ${s.cfg.qtd}`
    : c.fase === 'pausa' ? (c.longa ? 'Pausa longa · com atração' : 'Pausa') : 'Sessão concluída';
  // Horários no relógio: agora, quando acaba a etapa e quando acaba a sessão (parado: se começasse já).
  const plano = etapas(s.cfg), corrido = s.timer.status === 'idle' ? 0 : Math.min(plano.total, decorrido(s.timer, t));
  const hAgora = hhmm(t), hEtapa = c.fase === 'fim' ? '' : hhmm(t + c.restante);
  const hSessao = hhmm(c.fase === 'fim' ? s.timer.inicio + plano.total - s.timer.acum : t + plano.total - corrido);
  // Na pausa longa, um aviso dourado chama para a atração do cenário.
  let chip = '', chipEstado = '';
  if (c.fase === 'pausa' && c.longa) {
    const naAtracao = !!estado.at && estado.at.k === 'atracao';
    chip = naAtracao ? 'Aproveite a atração da pausa longa!' : atracaoAtiva() ? 'Pausa longa: ' + ATRACOES[atracao.id].nome.toLowerCase() : 'Pausa longa: tem atração no cenário';
    chipEstado = naAtracao || !atracaoAtiva() ? 'vendo' : 'agora';
  }
  const assinatura = [cent, texto, rotulo, c.pausado, c.feitos, s.cfg.qtd, s.cfg.foco, s.cfg.pausa, s.cfg.longa, s.cfg.cada, s.timer.status, !!estado.usuario, hAgora, hEtapa, hSessao, chip, chipEstado].join('|');
  if (assinatura !== ultimoTexto) {
    ultimoTexto = assinatura;
    relTimer.render(dadosRelogio(c, cent, texto));
    elTempo.classList.toggle('longo', !!cent);
    $('#fase').textContent = rotulo + (c.pausado ? ' · em espera' : '');
    $('#hora-agora').textContent = hAgora;
    $('#hora-etapa').textContent = hEtapa;
    $('#hora-etapa').parentNode.hidden = !hEtapa;
    $('#rotulo-etapa').textContent = c.fase === 'pausa' ? 'Pausa até' : 'Foco até';
    $('#hora-sessao').textContent = hSessao;
    $('#rotulo-sessao').textContent = c.fase === 'fim' ? 'Terminou às' : 'Sessão até';
    $('#horas').title = c.fase === 'ocioso' ? 'Se a sessão começar agora' : c.pausado ? 'Se o timer for retomado agora' : '';
    const chipLonga = $('#chip-longa');
    chipLonga.hidden = !chip;
    chipLonga.textContent = chip;
    chipLonga.dataset.estado = chipEstado;
    chipLonga.disabled = !estado.usuario || chipEstado !== 'agora';
    $('#painel-timer').dataset.fase = c.fase;
    $('#painel-timer').dataset.status = s.timer.status;
    const pontos = $('#pontos');
    if (pontos.childElementCount !== s.cfg.qtd) {
      pontos.textContent = '';
      for (let i = 0; i < s.cfg.qtd; i++) pontos.appendChild(el('span', 'ponto'));
    }
    [...pontos.children].forEach((p, i) => {
      p.classList.toggle('feito', i < c.feitos);
      p.classList.toggle('longa', pausaLonga(s.cfg, i));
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
    const total = Math.round(etapas(s.cfg).total / 60000);
    $('#resumo').textContent = s.timer.status === 'idle' ? `Sessão de ${duracaoTexto(total)}` : 'Zere para mudar os tempos';
    $('#btn-ajustar').disabled = !estado.usuario;
    $('#cfg-resumo').textContent = `${s.cfg.qtd} × ${s.cfg.foco} min`;
    $('#cfg-resumo2').textContent = s.cfg.qtd < 2 ? '' : `· ${s.cfg.pausa}` + (s.cfg.cada < s.cfg.qtd ? ` · ★${s.cfg.longa}` : '');
    renderMontar(s, t, travado);
    const emAndamento = c.fase === 'foco' || c.fase === 'pausa';
    document.title = emAndamento ? `${cent}${texto.slice(0, 2)}:${texto.slice(2)} · ${c.fase === 'foco' ? 'Foco' : c.longa ? 'Pausa longa' : 'Pausa'} — Pomotopia`
      : c.fase === 'fim' ? 'Concluído — Pomotopia' : 'Pomotopia';
    seloApp(emAndamento ? Math.max(1, Math.ceil(c.restante / 60000)) : 0);
  }
  if (Math.floor(pend.ms / MS_POR_MOEDA) !== moedasPendVistas) { moedasPendVistas = Math.floor(pend.ms / MS_POR_MOEDA); renderConta(); }
  mesa.progresso(c.fase === 'fim' ? 1 : c.fase === 'ocioso' ? 0 : 1 - c.restante / c.duracao, c.fase);
}
let moedasPendVistas = 0;
// Selo no ícone do aplicativo instalado (barra de tarefas do Windows, Dock do Mac): os minutos que faltam
// da etapa. Só aparece no Pomotopia instalado; numa aba comum o navegador ignora.
let seloVisto = -1;
function seloApp(n) {
  if (n === seloVisto || !('setAppBadge' in navigator)) return;
  seloVisto = n;
  (n > 0 ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {});
}

// ── Mini timer: janelinha que fica por cima de tudo (Chrome e Edge do computador), mesmo com o
// Pomotopia minimizado. Só o tempo, o botão de pausar e a tarefa em foco.
let mini = null;
const CSS_MINI = `
html,body{margin:0;height:100%;background:#fffaf3}
body{font-family:Nunito,ui-rounded,system-ui,"Segoe UI",sans-serif;color:#2b2622;overflow:hidden;user-select:none;-webkit-font-smoothing:antialiased}
/* --u: a unidade da janela (cresce com ela). Deitada, o relógio fica à esquerda e o resto à direita; em pé, um embaixo do outro. */
main{--u:1px;--cor:#8a7f76;position:fixed;inset:0;display:grid;box-sizing:border-box;gap:calc(var(--u)*5);padding:10vh 10vw}
main[data-fase=foco]{--cor:#e5533d}
main[data-fase=pausa]{--cor:#3d9a6d}
main[data-longa]{--cor:#c98a00}
main.deitada{grid-template-columns:auto minmax(0,1fr);gap:calc(var(--u)*11)}
main.deitada button{width:calc(var(--u)*20);height:calc(var(--u)*20)}
main.deitada .tarefa{-webkit-line-clamp:1}
main.deitada .linha{justify-content:space-between}
main.empe{grid-template-rows:minmax(0,1fr) auto}
.palco{display:grid;place-items:center;min-width:0;min-height:0}
.tempo{white-space:nowrap;line-height:1;font-weight:900;font-variant-numeric:tabular-nums;font-size:20px}
main.espera .tempo{opacity:.5}
/* Os desenhos (ampulheta, tomate, fatia) ocupam a altura toda. */
.tempo.rel .gr{height:1.5em;width:1.5em}
.tempo.rel-ampulheta .gr{width:1.06em}
.tempo.rel-placas .dgs{margin:0 -.04em}
main.torre .tempo.rel{flex-direction:column;gap:.1em}
main.torre .tempo.rel .gr{height:2.5em;width:2.5em}
main.torre .tempo.rel-ampulheta .gr{width:1.76em}
/* Trilha: aqui o contorno que se apaga é o da própria janela. */
.volta{display:none;position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
main[data-estilo=trilha] .volta{display:block}
.volta path{fill:none;stroke-linecap:round;stroke:rgba(0,0,0,.09)}
.volta path+path{stroke:var(--cor);transition:stroke-dasharray 1s linear}
main .tempo.rel-trilha .dgs{padding:0}
main .tempo.rel-trilha .dgs::before{display:none}
/* Visor: a janela inteira vira a tela da calculadora. */
main[data-estilo=visor]{background:#1e2522;color:#dfe9e2}
main .tempo.rel-visor .dgs{background:none;box-shadow:none;padding:0 0 .22em}
main .tempo.rel-visor .dgs::after{left:0;right:0;bottom:0;height:.12em}
.lado{display:flex;flex-direction:column;justify-content:center;gap:calc(var(--u)*3);min-width:0;overflow:hidden}
.linha{display:flex;align-items:center;gap:calc(var(--u)*5);min-width:0}
.pontos{display:flex;flex-wrap:wrap;align-items:center;gap:calc(var(--u)*3);min-width:0}
.ponto{position:relative;flex:none;width:calc(var(--u)*7);height:calc(var(--u)*7);border-radius:50%;border:calc(var(--u)*1.6) solid #e5533d;box-sizing:border-box}
.ponto.feito{background:#e5533d}
.ponto.longa{margin-right:calc(var(--u)*8)}
.ponto.longa::after{content:"★";position:absolute;left:calc(var(--u)*6);top:calc(var(--u)*-3);font-size:calc(var(--u)*9);line-height:1;color:#e0a100}
.ponto.atual{animation:pulso 1.4s ease-in-out infinite}
@keyframes pulso{50%{background:rgba(229,83,61,.45);transform:scale(1.25)}}
button{flex:none;width:calc(var(--u)*24);height:calc(var(--u)*24);border:0;border-radius:50%;background:var(--cor);color:#fff;display:grid;place-items:center;cursor:pointer;padding:0}
button svg{width:52%;height:52%}
button:hover{filter:brightness(1.08)}
button:focus-visible{outline:2px solid currentColor;outline-offset:1px}
button:disabled{opacity:.4;cursor:default}
button[hidden]{display:none}
.tarefa{min-width:0;font-size:calc(var(--u)*10.5);line-height:1.15;font-weight:800;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere}
.tarefa i{font-style:normal;color:var(--cor)}
.tarefa.vazia{opacity:.62;font-weight:700}
main.empe .lado{flex-direction:row;align-items:center;justify-content:flex-start;gap:calc(var(--u)*7)}
main.empe .linha{flex:none;max-width:60%}
@media (prefers-reduced-motion:reduce){.ponto.atual{animation:none}.volta path{transition:none}}`;
// Sempre no menor tamanho: pede menos do que o navegador aceita e ele ajusta para o mínimo dele (uns 240 px de largura).
const MINI_W = 160, MINI_H = 40;
const ICONE_PAUSAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1.4" fill="currentColor"/><rect x="14" y="4" width="5" height="16" rx="1.4" fill="currentColor"/></svg>';
const ICONE_TOCAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 4.5v15l12-7.5z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
function montarMini(win) {
  const d = win.document, fonte = d.createElement('link'), st = d.createElement('style');
  d.title = 'Pomotopia';
  fonte.rel = 'stylesheet';
  fonte.href = 'https://fonts.googleapis.com/css2?family=Nunito:wght@700;800;900&display=swap';
  st.textContent = CSS_MINI + CSS_RELOGIO;
  d.head.append(fonte, st);
  d.body.innerHTML = '<main data-fase="ocioso"><svg class="volta" aria-hidden="true"><path/><path/></svg><div class="palco"><b class="tempo" role="timer"></b></div><div class="lado"><div class="linha"><button type="button"></button><div class="pontos"></div></div><div class="tarefa"><i aria-hidden="true">◎ </i><span></span></div></div></main>';
  const m = d.querySelector('main');
  mini = { win, m, pontos: m.querySelector('.pontos'), tempo: m.querySelector('.tempo'), botao: m.querySelector('button'), tarefa: m.querySelector('.tarefa'), visto: '', medida: '' };
  mini.rel = criarRelogio(mini.tempo, estiloRelogio);
  mini.botao.onclick = () => $('#btn-principal').click();
  // Borda livre de 10% em volta (no CSS). Na menor janela o número tem uns 12 pt; se a pessoa puxar a borda, tudo cresce junto.
  mini.encaixar = () => {
    if (!mini || mini.win !== win) return;   // a janela já fechou
    const w = win.innerWidth, h = win.innerHeight, palco = m.querySelector('.palco');
    if (!w || !h) return;
    const prop = w / h, deitada = prop >= 2.1;
    m.className = (m.classList.contains('espera') ? 'espera ' : '') + (deitada ? 'deitada' : 'empe') + (prop < 1.25 ? ' torre' : '');
    m.dataset.estilo = estiloRelogio;
    m.style.setProperty('--u', (deitada ? Math.min(h / 52, w / 240) : Math.max(0.8, Math.min(w / 210, h / 125))) + 'px');
    const cs = win.getComputedStyle(m), px = parseFloat(cs.paddingLeft) * 2, py = parseFloat(cs.paddingTop) * 2;
    mini.tempo.style.fontSize = '100px';
    const tw = mini.tempo.offsetWidth, th = mini.tempo.offsetHeight;
    const u = parseFloat(m.style.getPropertyValue('--u')), larg = (w - px) * (deitada ? 0.6 : 1), alt = deitada ? h - py : palco.clientHeight;
    if (tw && th) mini.tempo.style.fontSize = Math.max(8, Math.min(larg / tw * 100, alt / th * 100, u * (deitada ? 16 : 24))) + 'px';
    // Contorno da janela, começando no alto e no meio, no sentido do relógio.
    const g = 3.2 * u, o = g / 2 + 1.2 * u, r = Math.min(14, h / 4), [a, b, x, y] = [o, o, w - o, h - o], svg = m.querySelector('.volta');
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    for (const c of svg.children) {
      c.setAttribute('d', `M${w / 2} ${b}H${x - r}A${r} ${r} 0 0 1 ${x} ${b + r}V${y - r}A${r} ${r} 0 0 1 ${x - r} ${y}H${a + r}A${r} ${r} 0 0 1 ${a} ${y - r}V${b + r}A${r} ${r} 0 0 1 ${a + r} ${b}Z`);
      c.setAttribute('pathLength', '1');
      c.setAttribute('stroke-width', g);
    }
  };
  win.addEventListener('resize', mini.encaixar);
  mini.encaixar();
  win.requestAnimationFrame(() => { if (mini && mini.win === win) mini.encaixar(); });
  if (d.fonts) d.fonts.ready.then(() => { if (mini && mini.win === win) mini.encaixar(); });
  win.addEventListener('pagehide', () => { if (mini && mini.win === win) mini = null; marcarMini(); });
  marcarMini();
  tique();
}
function renderMini(s, c, cent, texto) {
  if (!mini) return;
  const roda = (c.fase === 'foco' || c.fase === 'pausa') && !c.pausado, tf = tarefaEmFoco();
  const fase = c.fase === 'foco' ? `Foco ${c.indice + 1} de ${s.cfg.qtd}` : c.fase === 'pausa' ? (c.longa ? 'Pausa longa' : 'Pausa') : c.fase === 'fim' ? 'Sessão concluída' : 'Pronto para começar';
  const tempo = `${cent}${texto.slice(0, 2)}:${texto.slice(2)}`;
  const chave = [c.fase, fase, c.pausado, tempo, tf ? tf.txt : '', !!estado.usuario, s.cfg.qtd, s.cfg.cada, c.feitos, c.indice].join('|');
  if (chave === mini.visto) return;
  mini.visto = chave;
  const acao = roda ? 'Pausar' : c.fase === 'ocioso' ? 'Iniciar' : 'Retomar';
  mini.m.dataset.fase = c.fase;
  mini.m.toggleAttribute('data-longa', c.fase === 'pausa' && !!c.longa);
  mini.m.classList.toggle('espera', !!c.pausado);
  mini.m.title = fase + (c.pausado ? ' · em espera' : '');
  // Bolinhas dos pomodoros, como no painel do timer: cheias as feitas, estrela onde vem a pausa longa.
  const p = mini.pontos;
  while (p.childElementCount < s.cfg.qtd) p.appendChild(mini.win.document.createElement('span')).className = 'ponto';
  while (p.childElementCount > s.cfg.qtd) p.lastChild.remove();
  [...p.children].forEach((b, i) => {
    b.className = 'ponto' + (i < c.feitos ? ' feito' : '') + (pausaLonga(s.cfg, i) ? ' longa' : '') + (c.fase === 'foco' && i === c.indice && !c.pausado ? ' atual' : '');
  });
  const dados = dadosRelogio(c, cent, texto);
  mini.rel.render(dados);
  mini.m.querySelector('.volta path+path').setAttribute('stroke-dasharray', dados.prog >= 1 ? '0 2' : `${(1 - dados.prog).toFixed(4)} 2`);
  // Mudou o desenho ou o número de algarismos: mede de novo.
  const medida = estiloRelogio + cent.length;
  if (medida !== mini.medida) { mini.medida = medida; mini.encaixar(); }
  mini.tempo.setAttribute('aria-label', `${fase}: ${tempo}`);
  mini.botao.hidden = c.fase === 'fim';
  mini.botao.disabled = !estado.usuario;
  mini.botao.innerHTML = roda ? ICONE_PAUSAR : ICONE_TOCAR;
  mini.botao.setAttribute('aria-label', acao);
  mini.botao.title = acao;
  mini.tarefa.classList.toggle('vazia', !tf);
  mini.tarefa.lastChild.textContent = tf ? tf.txt : 'Sem tarefa em foco';
}
function marcarMini() { $('#btn-mini').setAttribute('aria-pressed', String(!!mini)); }
// preferInitialWindowPlacement: sem isso o Chrome reabre no tamanho em que a pessoa deixou a janela da última vez.
async function abrirMini() {
  if (mini) return void mini.win.close();
  try { montarMini(await documentPictureInPicture.requestWindow({ width: MINI_W, height: MINI_H, preferInitialWindowPlacement: true })); }
  catch (e) { console.error(e); toast('Não deu para abrir o mini timer neste navegador.'); }
}
$('#btn-mini').hidden = !('documentPictureInPicture' in window) || !matchMedia('(pointer: fine)').matches;
$('#btn-mini').onclick = abrirMini;

// Som e avisos
let audio = null;
addEventListener('pointerdown', () => {
  if (!audio) { try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch { audio = null; } }
  if (audio && audio.state === 'suspended') audio.resume();
});
const SONS = {
  pausa: [[659.25, 783.99, 1046.5], 0.17, 0.9, 0.2], foco: [[783.99, 659.25, 523.25], 0.17, 0.9, 0.2], fim: [[523.25, 659.25, 783.99, 1046.5], 0.17, 0.9, 0.2],
  msg: [[880, 1174.66], 0.09, 0.28, 0.13], moeda: [[987.77, 1318.51], 0.08, 0.4, 0.14], marca: [[1318.51], 0.1, 0.22, 0.1],
  tic: [[1250], 0, 0.07, 0.2, 'triangle'], tac: [[900], 0, 0.07, 0.2, 'triangle'], giro: [[2300], 0, 0.03, 0.07, 'square'],
  atracao: [[523.25, 659.25, 783.99, 1046.5, 1318.51], 0.11, 0.5, 0.16]
};
// Música dos instrumentos: baixinha de longe, mais alta conforme a câmera chega perto de quem toca.
const musica = criarMusica(() => audio), vMusica = new THREE.Vector3(), volumes = {};
function volumesMusica() {
  for (const k in volumes) volumes[k] = 0;
  if (!estado.som || document.hidden || naAbertura) return volumes;
  for (const o of bonecos) {
    const id = o && o.b.tocando;
    if (!id) continue;
    const d = camera.position.distanceTo(vMusica.set(o.b.x, 0.9, o.b.z));
    const perto = 1 - Math.min(1, Math.max(0, (d - 3.6) / 6.4));      // 1 com a câmera colada, 0 de longe
    const v = id === 'fone' ? 0.45 * perto * perto * perto : 0.07 + 0.93 * perto * perto;
    volumes[id] = Math.max(volumes[id] || 0, v);
  }
  return volumes;
}
// O som do chat tem botão próprio, então não depende do botão Som (independente = true).
function tocar(tipo, independente) {
  if ((!estado.som && !independente) || !audio || !SONS[tipo]) return;
  const [notas, passo, dur, vol, onda] = SONS[tipo];
  notas.forEach((f, i) => {
    const o = audio.createOscillator(), g = audio.createGain();
    const t0 = audio.currentTime + i * passo;
    o.type = onda || 'sine';
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g).connect(audio.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.1);
  });
}
function anunciar(c, s) {
  tocar(c.fase);
  if (estado.avisos && document.hidden && 'Notification' in window && Notification.permission === 'granted') {
    const corpo = c.fase === 'foco' ? `Foco ${c.indice + 1} de ${s.cfg.qtd}: hora de concentrar.`
      : c.fase === 'pausa' ? (c.longa ? `Pausa longa de ${s.cfg.longa} min: tem atração no cenário.` : `Pausa de ${s.cfg.pausa} min.`) : 'Sessão concluída!';
    try { new Notification('Pomotopia', { body: corpo, tag: 'pomodoro' }); } catch { /* sem suporte */ }
  }
}

$('#btn-principal').onclick = () => {
  if (!estado.usuario) return;
  const c = calcular(estado.sala, agora());
  if (c.fase === 'ocioso' || c.fase === 'fim') {
    // Um tempo recém-ajustado ainda espera 0,4 s para ser gravado: vai junto com o início,
    // senão a gravação chegaria com o timer já rodando e seria descartada.
    const cfg = cfgPendente ? Object.assign({}, cfgPendente) : null;
    const iniciar = cfg ? (s, t) => { if (s.timer.status === 'idle') s.cfg = Object.assign({}, cfg); return acoes.iniciar(s, t); } : acoes.iniciar;
    if (estado.meu >= 0) return void mutar(iniciar);
    const livre = assentoLivre();
    if (livre < 0) return void toast('Mesa cheia — crie uma nova sala.');
    return void sentar(livre, iniciar);
  }
  if (precisaSentar()) return;
  mutar(c.pausado ? acoes.retomar : acoes.pausar);
};
$('#btn-pular').onclick = () => {
  if (precisaSentar()) return;
  // Pula só a etapa que estava na tela: dois cliques (ou duas pessoas) não pulam duas.
  const c0 = calcular(estado.sala, agora()), chave = c0.fase + c0.indice;
  mutar((s, t) => { const c = calcular(s, t); return c.fase + c.indice === chave ? acoes.pular(s, t) : undefined; });
};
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

// ── Montar a sessão: painel flutuante com o tomate de girar, os tempos e os pré-definidos.
// `var`: o tique pode chamar renderMontar antes de o módulo chegar aqui.
var montar = { tomate: null, campo: 'foco' };
var LIMITE_TEMPO = { foco: [1, 120], pausa: [1, 60], longa: [1, 90] };
var ROTULO_TEMPO = { foco: 'min de pomodoro', pausa: 'min de pausa curta', longa: 'min de pausa longa' };
var painelMontar = $('#painel-montar');
// Quantas sessões cada pré-definido tem marcado (fica salvo).
var sessoesPredef = Object.assign({ classico: 2, estendido: 2 }, LS.get('pomo-sessoes', null) || {});
const MAX_SESSOES = id => Math.floor(12 / PREDEF[id].por);
// O tomate ajusta o tempo da linha escolhida (pomodoro, pausa curta ou pausa longa).
function escolherTempo(campo, animado = true) {
  montar.campo = campo;
  painelMontar.querySelectorAll('.passo.tempo').forEach(p => p.classList.toggle('ativo', p.dataset.campo === campo));
  if (montar.tomate) { montar.tomate.limites(...LIMITE_TEMPO[campo]); montar.tomate.definir(estado.sala.cfg[campo], animado); }
  renderMontar(estado.sala, agora(), estado.sala.timer.status !== 'idle');
}
function mudarTempo(v) {
  const [a, b] = LIMITE_TEMPO[montar.campo];
  v = Math.max(a, Math.min(b, Math.round(v)));
  if (v !== estado.sala.cfg[montar.campo]) definirCfg(montar.campo, v);
}
function abrirMontar(abrir) {
  abrir = !!abrir && !!estado.usuario && estado.sala.timer.status === 'idle';
  if (painelMontar.hidden === !abrir) return;
  painelMontar.hidden = !abrir;
  $('#btn-ajustar').setAttribute('aria-expanded', String(abrir));
  if (!abrir) { if (montar.tomate) montar.tomate.desligar(); return; }
  if (!montar.tomate) montar.tomate = criarTomate($('#tomate'), { aoMudar: mudarTempo, aoTique: () => tocar('giro') });
  escolherTempo(montar.campo, false);
  montar.tomate.ligar();
}
function renderMontar(s, t, travado) {
  if (painelMontar.hidden) return;
  if (travado) return void abrirMontar(false);
  const cfg = s.cfg;
  // Bolinhas da sessão, com a estrela onde vem a pausa longa.
  const pts = $('#montar-pontos');
  while (pts.childElementCount < cfg.qtd) pts.appendChild(el('span', 'ponto'));
  while (pts.childElementCount > cfg.qtd) pts.lastChild.remove();
  [...pts.children].forEach((p, i) => p.classList.toggle('longa', pausaLonga(cfg, i)));
  $('#tomate-num').textContent = cfg[montar.campo];
  $('#tomate-rot').textContent = ROTULO_TEMPO[montar.campo];
  if (montar.tomate && montar.tomate.valor !== cfg[montar.campo]) montar.tomate.definir(cfg[montar.campo]);
  painelMontar.querySelectorAll('.predef').forEach(d => {
    const id = d.dataset.modelo, m = PREDEF[id];
    const igual = cfg.foco === m.foco && cfg.pausa === m.pausa && cfg.longa === m.longa && cfg.cada === m.por && cfg.qtd % m.por === 0;
    if (igual) sessoesPredef[id] = cfg.qtd / m.por;
    const n = sessoesPredef[id];
    d.querySelector('.predef-escolher').setAttribute('aria-pressed', String(igual));
    d.querySelector('.n').textContent = n;
    d.querySelector('small').textContent = `${m.por} × ${m.foco} min por sessão · pausa ${m.pausa} · longa de ${m.longa} entre as sessões`;
    d.querySelector('[data-d="-1"]').disabled = n <= 1;
    d.querySelector('[data-d="1"]').disabled = n >= MAX_SESSOES(id);
  });
  const total = etapas(cfg).total;
  $('#montar-total').textContent = `Sessão de ${duracaoTexto(Math.round(total / 60000))} · termina às ${hhmm(t + total)} se começar agora`;
}
$('#btn-ajustar').onclick = () => abrirMontar(painelMontar.hidden);
$('#montar-fechar').onclick = () => { abrirMontar(false); $('#btn-ajustar').focus(); };
painelMontar.querySelectorAll('.passo.tempo').forEach(p => p.addEventListener('pointerdown', () => { if (montar.campo !== p.dataset.campo) escolherTempo(p.dataset.campo); }));
painelMontar.querySelectorAll('.passo.tempo input').forEach(i => i.addEventListener('focus', () => { const c = i.closest('.passo').dataset.campo; if (montar.campo !== c) escolherTempo(c); }));
painelMontar.querySelectorAll('.predef').forEach(d => {
  const id = d.dataset.modelo;
  const aplicar = () => { LS.set('pomo-sessoes', sessoesPredef); definirCfg(cfgPredef(id, sessoesPredef[id])); };
  d.querySelector('.predef-escolher').onclick = aplicar;
  d.querySelectorAll('.sessoes button').forEach(b => {
    b.onclick = () => { sessoesPredef[id] = Math.max(1, Math.min(MAX_SESSOES(id), sessoesPredef[id] + +b.dataset.d)); aplicar(); };
  });
});
document.addEventListener('pointerdown', e => { if (!painelMontar.hidden && !e.target.closest('#painel-montar,#btn-ajustar')) abrirMontar(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !painelMontar.hidden) { abrirMontar(false); $('#btn-ajustar').focus(); } });

// ── Estilo do relógio: um menu com uma amostra de cada.
var menuRelogio = $('#menu-relogio');
for (const e of ESTILOS) {
  const b = el('button', 'op-relogio'), amostra = el('span', 'amostra');
  b.type = 'button';
  b.dataset.estilo = e.id;
  b.append(amostra, el('span', '', e.nome));
  criarRelogio(amostra, e.id).render({ cent: '', texto: '2500', prog: 0.35, restante: 25 * 60000, roda: false, fase: 'foco', longa: false });
  b.onclick = () => escolherRelogio(e.id);
  menuRelogio.appendChild(b);
}
function marcarRelogio() { menuRelogio.querySelectorAll('.op-relogio').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.estilo === estiloRelogio))); }
function escolherRelogio(id) {
  estiloRelogio = estiloValido(id);
  LS.set('pomo-relogio', estiloRelogio);
  relTimer.trocar(estiloRelogio);
  if (mini) { mini.rel.trocar(estiloRelogio); mini.visto = ''; mini.encaixar(); }
  ultimoTexto = '';
  marcarRelogio();
  tique();
}
function abrirRelogio(abrir, ancora = $('#btn-relogio')) {
  menuRelogio.hidden = !abrir;
  $('#btn-relogio').setAttribute('aria-expanded', String(abrir));
  if (!abrir) return;
  marcarRelogio();
  const r = ancora.getBoundingClientRect(), w = menuRelogio.offsetWidth, h = menuRelogio.offsetHeight;
  menuRelogio.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px';
  menuRelogio.style.top = Math.max(8, Math.min(innerHeight - h - 8, r.bottom + 6)) + 'px';
}
$('#btn-relogio').onclick = () => abrirRelogio(menuRelogio.hidden);
elTempo.title = 'Trocar o estilo do relógio';
elTempo.onclick = () => abrirRelogio(menuRelogio.hidden, elTempo);
document.addEventListener('pointerdown', e => { if (!menuRelogio.hidden && !e.target.closest('#menu-relogio,#btn-relogio,#tempo')) abrirRelogio(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !menuRelogio.hidden) { abrirRelogio(false); $('#btn-relogio').focus(); } });

// Aviso da pausa longa: leva até a atração que está em cena.
$('#chip-longa').onclick = () => { if ($('#chip-longa').dataset.estado === 'agora') usarAtracao(); };

const painelTimer = $('#painel-timer');
// ── Em tela estreita o timer fica no alto e tarefas, chat e menus sobem de baixo. Para nunca se
// sobreporem: a altura deles é limitada pelo fim do timer (--timer-fim) e, se nem assim couber,
// quem a pessoa acabou de abrir fica e o outro recolhe.
const BASE_PAINEL = () => (innerWidth <= 520 ? 238 : innerWidth <= 860 ? 188 : 142);
const espacoLivre = () => innerHeight - painelTimer.getBoundingClientRect().bottom - BASE_PAINEL();
let timerFim = 0;
function medirTimer() {
  const fim = Math.round(painelTimer.getBoundingClientRect().bottom);
  document.documentElement.style.setProperty('--timer-fim', fim + 'px');
  if (innerWidth <= 1140 && fim > timerFim + 4 && espacoLivre() < 170) {
    for (const p of document.querySelectorAll('.painel[data-aberto=true]')) p.querySelector('.cabecalho').click();
    for (const m of document.querySelectorAll('.menu:not([hidden])')) m.hidden = true;
  }
  timerFim = fim;
}
new ResizeObserver(medirTimer).observe(painelTimer);
addEventListener('resize', medirTimer);
// Vai abrir algo embaixo: em tela estreita o painel de montar a sessão sai da frente.
function abrirEspaco() {
  if (innerWidth <= 1140) abrirMontar(false);
}

function renderLigas() {
  $('#btn-som').setAttribute('aria-pressed', String(estado.som));
  $('#btn-avisos').setAttribute('aria-pressed', String(estado.avisos));
  $('#btn-som-chat').setAttribute('aria-checked', String(estado.somChat));
  $('#btn-som-chat .chave-estado').textContent = estado.somChat ? 'Ligado' : 'Desligado';
}
// O som de mensagem nova tem liga-desliga próprio; ligado por padrão.
$('#btn-som-chat').onclick = () => {
  estado.somChat = !estado.somChat;
  LS.set('pomo-som-chat', estado.somChat);
  renderLigas();
  if (estado.somChat) tocar('msg', true);
};
$('#btn-som').onclick = () => {
  estado.som = !estado.som;
  LS.set('pomo-som', estado.som);
  renderLigas();
  if (estado.som) tocar('pausa');
};
function avisosLigados() {
  estado.avisos = true;
  LS.set('pomo-avisos', true);
  renderLigas();
  $('#aviso-notif').hidden = true;
  toast('Avisos ligados: o navegador avisa quando a etapa mudar.');
  try { new Notification('Pomotopia', { body: 'Avisos ligados. Você será avisado quando o foco ou a pausa terminar.', tag: 'pomodoro' }); } catch { /* sem suporte */ }
}
// A pergunta "permitir notificações?" é do navegador e só aparece se o site ainda não foi bloqueado.
async function pedirAvisos() {
  let p = Notification.permission;
  if (p === 'default') {
    toast('O navegador vai perguntar: escolha “Permitir”.');
    try { p = await Notification.requestPermission(); } catch { p = Notification.permission; }
  }
  if (p === 'granted') return void avisosLigados();
  // Bloqueado (ou a pergunta foi escondida): só dá para liberar pela barra de endereço.
  $('#notif-estado').textContent = p === 'denied'
    ? 'O navegador está bloqueando as notificações deste site, por isso ele não mostra mais a pergunta.'
    : 'O navegador não mostrou a pergunta (ou ela foi fechada sem resposta).';
  $('#aviso-notif').hidden = false;
}
$('#btn-avisos').onclick = () => {
  if (!('Notification' in window)) return void toast('Este navegador não tem notificações.');
  if (estado.avisos) {
    estado.avisos = false;
    LS.set('pomo-avisos', false);
    renderLigas();
    return;
  }
  pedirAvisos();
};
$('#btn-notif-tentar').onclick = () => pedirAvisos();
$('#btn-notif-fechar').onclick = () => { $('#aviso-notif').hidden = true; };
renderLigas();

addEventListener('keydown', e => {
  if (e.code === 'Escape') { fecharTudo(); abrirSalas(false); abrirNova(false); lousa.fechar(); $('#modal-resumo').hidden = true; fecharMeta(); return; }
  if (e.code !== 'Space' || e.repeat) return;
  const alvo = e.target;
  if (alvo && (alvo.tagName === 'INPUT' || alvo.tagName === 'BUTTON' || alvo.tagName === 'A')) return;
  if (document.querySelector('.fundo-modal:not([hidden])')) return;
  e.preventDefault();
  $('#btn-principal').click();
});

// Cenários
function escolherCena(id) {
  LS.set('pomo-cena', id);
  if (!estado.usuario) { estado.sala.cena = id; renderSala(); return; }
  mutar(s => { s.cena = id; return s; });
}
for (const id of CENAS) {
  if (CENARIOS[id].meta) continue;   // os de meta coletiva ganham o botão mais abaixo, com cadeado
  const b = el('button', 'cenario vidro', null, { 'aria-pressed': 'false', title: 'Cenário: ' + CENARIOS[id].nome });
  b.dataset.id = id;
  b.append(el('i'), document.createTextNode(CENARIOS[id].nome));
  b.onclick = () => escolherCena(id);
  $('#cen-lista').appendChild(b);
}

// ───────────────────────── Cenários por meta coletiva ─────────────────────────
// Um cenário novo começa bloqueado e é liberado com doações de moedas de todo mundo, de qualquer sala.
// As doações ficam num documento comum: { v, metas: { japao: { d: { uid: { n, v } }, l: [{ u, n, v, t }] } } }
//   d = total doado por pessoa; l = cada contribuição, da mais antiga para a mais nova.
const METAS = { japao: { nome: 'Japão', custo: 3000 } };
const DOC_METAS = 'comum.metas';   // tem ponto no nome: nunca coincide com uma sala
const MAX_DOADORES = 300, MAX_CONTRIB = 60;
const CORES_PIZZA = ['#c8372d', '#24385b', '#5f8a4e', '#c98a1b', '#8a4a7d', '#2f8f8a', '#6b5d50'];
// Fim de semana turbinado: no sábado e no domingo cada moeda doada vale por duas. A parte que dobra
// é "paga" por uma patrocinadora inventada e entra na pizza como uma fatia dela.
const PATRO = { id: 'patrocinio', nome: 'Kin-Tanuki Lámen', cor: '#e0a526' };
const fimDeSemana = (t = agora()) => { const d = new Date(t).getDay(); return d === 0 || d === 6; };
const multDoacao = t => (fimDeSemana(t) ? 2 : 1);
// O máximo que alguém precisa doar para fechar a meta (no fim de semana, metade do que falta).
const maxDoavel = (id, t) => Math.ceil(faltaNa(id) / multDoacao(t));
function normalizarMetas(b) {
  const metas = {};
  for (const id of Object.keys(METAS)) {
    const m = (b && b.metas && b.metas[id]) || {}, d = {};
    if (m.d && typeof m.d === 'object') for (const u of Object.keys(m.d).slice(0, MAX_DOADORES)) {
      const v = ate(natural(m.d[u] && m.d[u].v), METAS[id].custo);
      if (u.length <= 64 && v > 0) d[u] = { n: String((m.d[u] && m.d[u].n) || 'Alguém').slice(0, 20).replace(MEIO_EMOJI, ''), v };
    }
    const l = (Array.isArray(m.l) ? m.l : []).slice(-MAX_CONTRIB)
      .map(c => ({ u: String((c && c.u) || '').slice(0, 64), n: String((c && c.n) || 'Alguém').slice(0, 20).replace(MEIO_EMOJI, ''), v: ate(natural(c && c.v), METAS[id].custo), t: Number(c && c.t) || 0 }))
      .filter(c => c.v > 0);
    metas[id] = { d, l };
  }
  return { v: 1, metas };
}
let metasDoc = normalizarMetas(null), cancelarMetas = null, metaAberta = '', doando = false, metasLidas = false;
const doadoNa = id => Math.min(METAS[id].custo, Object.values(metasDoc.metas[id].d).reduce((s, p) => s + p.v, 0));
const faltaNa = id => METAS[id].custo - doadoNa(id);
function assinarMetas(u) {
  if (cancelarMetas) { cancelarMetas(); cancelarMetas = null; }
  metasLidas = false;
  if (!u) { metasDoc = normalizarMetas(null); renderMetas(); return; }
  cancelarMetas = estado.backend.assinar(DOC_METAS, b => {
    // Só avisa da meta batida quem estava vendo quando ela bateu, não quem acabou de entrar.
    const antes = metasLidas ? Object.keys(METAS).filter(id => faltaNa(id) > 0) : [];
    metasLidas = true;
    metasDoc = normalizarMetas(b);
    renderMetas();
    for (const id of antes) if (faltaNa(id) <= 0) { tocar('moeda'); toast(`Meta batida: o cenário ${METAS[id].nome} foi desbloqueado por todos!`); }
  }, tratarErro);
}
function renderMetas() {
  for (const id of Object.keys(METAS)) {
    const b = document.querySelector(`.cenario[data-id="${id}"]`), falta = faltaNa(id);
    if (!b) continue;
    b.classList.toggle('bloqueado', falta > 0);
    b.title = falta > 0 ? `Cenário ${METAS[id].nome}: bloqueado, faltam ${falta} moedas${fimDeSemana() ? ' · hoje cada moeda doada vale por duas' : ''}` : `Cenário ${METAS[id].nome}: desbloqueado`;
  }
  const id = metaAberta;
  if (!id || $('#modal-doa').hidden) return;
  const meta = METAS[id], m = metasDoc.metas[id], doado = doadoNa(id), falta = meta.custo - doado;
  $('#doa-falta').textContent = falta > 0 ? `Faltam ${falta} moedas` : 'Meta batida!';
  $('#doa-sub').textContent = falta > 0 ? `${doado} de ${meta.custo} moedas doadas` : 'Cenário liberado para todos. Obrigado a quem doou!';
  $('#doa-estado').textContent = falta > 0 ? 'Cenário bloqueado · meta de todos' : 'Cenário desbloqueado por todos';
  const fds = fimDeSemana(), patro = $('#doa-patro');
  patro.hidden = falta <= 0;
  patro.classList.toggle('ativo', fds);
  $('#patro-titulo').textContent = fds ? 'Fim de semana em dobro!' : 'Sábado e domingo em dobro';
  $('#patro-texto').textContent = fds
    ? 'Cada moeda que você doar vale por duas. Patrocínio da Kin-Tanuki Lámen, o único lámen instantâneo que fica pronto em 25 minutos.'
    : 'No fim de semana, a Kin-Tanuki Lámen dobra cada moeda doada para o Japão.';
  // Pizza: uma fatia por pessoa, do tamanho do que ela doou em relação à meta; o que falta fica em cinza.
  let fatias = Object.entries(m.d).filter(([u]) => u !== PATRO.id).map(([u, p]) => ({ n: p.n + (u === uid() ? ' (você)' : ''), v: p.v })).sort((a, b) => b.v - a.v);
  const limite = m.d[PATRO.id] ? 6 : 7;
  if (fatias.length > limite) fatias = fatias.slice(0, limite - 1).concat({ n: 'Outras pessoas', v: fatias.slice(limite - 1).reduce((s, f) => s + f.v, 0) });
  fatias.forEach((f, i) => { f.cor = CORES_PIZZA[i % CORES_PIZZA.length]; });
  if (m.d[PATRO.id]) fatias.push({ n: PATRO.nome, v: m.d[PATRO.id].v, cor: PATRO.cor });
  if (falta > 0) fatias.push({ n: 'Falta', v: falta, cor: '#d9d2c4', falta: true });
  const pct = v => (Math.round(v / meta.custo * 1000) / 10).toLocaleString('pt-BR') + '%';
  const NS = 'http://www.w3.org/2000/svg', svg = $('#doa-pizza'), leg = $('#doa-legenda');
  const no = (tag, attrs, txt) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (txt != null) e.textContent = txt; return e; };
  svg.textContent = '';
  leg.textContent = '';
  let a0 = -Math.PI / 2;
  for (const f of fatias) {
    const fr = f.v / meta.custo, a1 = a0 + fr * Math.PI * 2, meio = (a0 + a1) / 2;
    const forma = fr >= 0.9999 ? no('circle', { r: 100 }) : no('path', { d: `M0 0L${(Math.cos(a0) * 100).toFixed(2)} ${(Math.sin(a0) * 100).toFixed(2)}A100 100 0 ${fr > 0.5 ? 1 : 0} 1 ${(Math.cos(a1) * 100).toFixed(2)} ${(Math.sin(a1) * 100).toFixed(2)}Z` });
    forma.setAttribute('fill', f.cor);
    forma.setAttribute('stroke', '#f7f0e1');
    forma.setAttribute('stroke-width', '2');
    forma.append(no('title', {}, `${f.n}: ${pct(f.v)}`));
    svg.append(forma);
    if (fr >= 0.1) {   // fatia grande o bastante para levar o nome e o percentual dentro
      const rx = fr >= 0.9999 ? 0 : Math.cos(meio) * 60, ry = fr >= 0.9999 ? 0 : Math.sin(meio) * 60, cor = f.falta ? '#5d5348' : '#fff';
      const nome = f.n.length > 11 ? f.n.slice(0, 10).replace(MEIO_EMOJI, '') + '…' : f.n;
      svg.append(no('text', { x: rx.toFixed(1), y: (ry - 3).toFixed(1), fill: cor, class: 'pz-nome' }, nome), no('text', { x: rx.toFixed(1), y: (ry + 14).toFixed(1), fill: cor, class: 'pz-pct' }, pct(f.v)));
    }
    const li = el('li', f.falta ? 'falta' : '');
    const cor = el('i');
    cor.style.background = f.cor;
    li.append(cor, el('span', '', f.n), el('b', '', pct(f.v)));
    leg.append(li);
    a0 = a1;
  }
  svg.setAttribute('aria-label', 'Doações para o cenário: ' + fatias.map(f => `${f.n} ${pct(f.v)}`).join(', '));
  if (!$('#doa-gueixa').getAttribute('src')) { const u = fotoGueixa(); if (u) $('#doa-gueixa').src = u; }
  const pode = !!estado.usuario && !!estado.conta && falta > 0, saldo = moedas();
  $('#doa-doar').hidden = falta <= 0;
  $('#doa-saldo').textContent = !estado.usuario ? 'Entre na sua conta para doar.' : `Você tem ${saldo} moedas.`;
  const campo = $('#doa-valor-doar'), teto = Math.min(saldo, maxDoavel(id));
  campo.max = String(Math.max(1, teto));
  campo.disabled = !pode || doando;
  $('#doa-enviar').disabled = !pode || doando || saldo < 1;
  document.querySelectorAll('#doa-fichas button').forEach(bt => { bt.disabled = !pode || doando || Number(bt.dataset.v) > teto; });
}
function abrirMeta(id) {
  metaAberta = id;
  $('#modal-doa').hidden = false;
  $('#doa-valor-doar').value = '';
  cancelarConfirmacao();
  renderMetas();
  $('#doa-fechar').focus();
}
function fecharMeta() { $('#modal-doa').hidden = true; metaAberta = ''; }
// Doa moedas para a meta: primeiro registra no documento comum (só o que ainda falta), depois desconta da conta.
async function doar(id, valor) {
  valor = natural(valor);
  if (doando || !estado.usuario || !estado.conta || !METAS[id]) return false;
  if (valor < 1) { toast('Escolha quantas moedas doar.'); return false; }
  doando = true;
  renderMetas();
  await descarregar();
  let aceito = 0;
  try {
    if (valor > moedas()) { toast('Moedas insuficientes: cada minuto de foco vale 1 moeda.'); return false; }
    const meuUid = uid(), meuNome = estado.conta.nome || 'Convidado', t = agora(), mult = multDoacao(t);
    let bonus = 0;
    const novo = await estado.backend.transacao(DOC_METAS, bruto => {
      const doc = normalizarMetas(bruto), m = doc.metas[id];
      const falta = METAS[id].custo - Math.min(METAS[id].custo, Object.values(m.d).reduce((s, p) => s + p.v, 0));
      aceito = Math.min(valor, Math.ceil(falta / mult));
      bonus = 0;
      if (aceito < 1) return undefined;
      bonus = Math.min(aceito * (mult - 1), falta - aceito);
      m.d[meuUid] = { n: meuNome, v: ((m.d[meuUid] && m.d[meuUid].v) || 0) + aceito };
      m.l = m.l.concat({ u: meuUid, n: meuNome, v: aceito, t });
      if (bonus > 0) {
        m.d[PATRO.id] = { n: PATRO.nome, v: ((m.d[PATRO.id] && m.d[PATRO.id].v) || 0) + bonus };
        m.l = m.l.concat({ u: PATRO.id, n: PATRO.nome, v: bonus, t });
      }
      m.l = m.l.slice(-MAX_CONTRIB);
      return doc;
    });
    if (aceito < 1) { toast('Essa meta já foi batida. Obrigado!'); return false; }
    if (novo) metasDoc = normalizarMetas(novo);
    await mutarConta(c => { c.gasto += aceito; });
    tocar('moeda');
    toast(bonus > 0 ? `Você doou ${aceito} moedas e a Kin-Tanuki ${bonus < aceito ? 'completou' : 'dobrou'}: ${aceito + bonus} para o cenário ${METAS[id].nome}!`
      : aceito < valor ? `Você doou ${aceito} moedas: era o que faltava!` : `Você doou ${aceito} moedas para o cenário ${METAS[id].nome}. Obrigado!`);
    $('#doa-valor-doar').value = '';
    return true;
  } catch (e) { tratarErro(e); return false; }
  finally { doando = false; renderMetas(); }
}
for (const id of Object.keys(METAS)) {
  const b = el('button', 'cenario vidro bloqueado', null, { type: 'button', 'aria-haspopup': 'dialog' });
  b.dataset.id = id;
  b.append(el('i'), document.createTextNode(METAS[id].nome));
  // Bloqueado: abre o painel de doações. Desbloqueado: entra no cenário (e, já estando nele, mostra quem doou).
  b.onclick = () => { if (faltaNa(id) > 0 || !CENARIOS[id] || estado.sala.cena === id) abrirMeta(id); else escolherCena(id); };
  $('#cen-lista').appendChild(b);
}
$('#doa-fechar').onclick = fecharMeta;
$('#modal-doa').addEventListener('click', e => { if (e.target === e.currentTarget) fecharMeta(); });
// Doar tem dois passos: escolher o valor (botão pronto ou digitado) e confirmar. Nada sai da conta antes do Confirmar.
let valorADoar = 0;
function pedirConfirmacao(v) {
  v = natural(v);
  if (!metaAberta || !estado.conta || faltaNa(metaAberta) < 1) return;
  if (v < 1) { toast('Escolha quantas moedas doar.'); return; }
  if (v > moedas()) { toast('Moedas insuficientes: cada minuto de foco vale 1 moeda.'); return; }
  valorADoar = Math.min(v, maxDoavel(metaAberta));
  const chega = Math.min(valorADoar * multDoacao(), faltaNa(metaAberta));
  $('#doa-confirma-texto').textContent = chega > valorADoar
    ? `Doar ${valorADoar} moedas? Com o patrocínio, o cenário ${METAS[metaAberta].nome} recebe ${chega}.`
    : `Doar ${valorADoar} moedas para o cenário ${METAS[metaAberta].nome}?`;
  $('#doa-escolha').hidden = true;
  $('#doa-confirma').hidden = false;
  $('#doa-confirmar').focus();
}
function cancelarConfirmacao() { valorADoar = 0; $('#doa-confirma').hidden = true; $('#doa-escolha').hidden = false; }
document.querySelectorAll('#doa-fichas button').forEach(bt => { bt.onclick = () => pedirConfirmacao(Number(bt.dataset.v)); });
$('#doa-doar').addEventListener('submit', e => { e.preventDefault(); if ($('#doa-confirma').hidden) pedirConfirmacao($('#doa-valor-doar').value); });
$('#doa-cancelar').onclick = cancelarConfirmacao;
$('#doa-confirmar').onclick = async () => { const v = valorADoar; if (v < 1 || doando) return; $('#doa-confirmar').disabled = true; await doar(metaAberta, v); $('#doa-confirmar').disabled = false; cancelarConfirmacao(); };
renderMetas();

// ───────────────────────── Atividades do intervalo ─────────────────────────

const doca = $('#doca'), menuPasseio = $('#menu-passeio'), menuPet = $('#menu-pet'), menuDiv = $('#menu-div');
// Botão de ícone: o nome fica guardado (aparece ao passar o mouse e para leitores de tela).
function nomear(b, texto) {
  const r = b.querySelector('.rot');
  if (r) r.textContent = texto; else b.textContent = texto;
  b.setAttribute('aria-label', texto);
}
const botoesDoca = Object.fromEntries([...doca.querySelectorAll('.acao')].map(b => [b.dataset.acao, b]));
let pedido = '', pedidoTimer = 0;   // janela (guarda-roupa ou geladeira) que abre quando o personagem chegar lá

function renderDoca() {
  const pronto = !!estado.usuario && !!estado.conta && !!estado.conta.char;
  doca.hidden = !pronto;
  $('#painel-tarefas').hidden = $('#painel-chat').hidden = !pronto;
  if (!pronto) return;
  const sentado = estado.meu >= 0, livre = podeBrincar(), at = estado.at, eq = estado.conta.eq;
  botoesDoca.pet.hidden = false;   // sempre: é por aqui que se compram os pets e se brinca com o pet do cenário
  if (eq.diversao !== 'celular' && diversoesMinhas().length < 2) fecharMenuDiv();
  for (const k of ['guarda', 'geladeira', 'ler', 'div', 'pet', 'passear', 'voz']) {
    const bloqueado = !livre || (!sentado && k !== 'guarda' && k !== 'pet');
    botoesDoca[k].style.opacity = bloqueado ? '.45' : '';
    botoesDoca[k].title = !livre ? MSG_FOCO : !sentado && k !== 'guarda' && k !== 'pet' ? 'Sente à mesa primeiro' : '';
  }
  botoesDoca.ler.setAttribute('aria-pressed', String(!!at && at.k === 'ler'));
  botoesDoca.div.setAttribute('aria-pressed', String(!!at && at.k === 'div'));
  botoesDoca.pet.setAttribute('aria-pressed', String(!!at && at.k === 'pet'));
  if (ITEM[eq.diversao]) botoesDoca.div.title = (botoesDoca.div.title ? botoesDoca.div.title + ' · ' : '') + ITEM[eq.diversao].nome;
  botoesDoca.voltar.hidden = !(sentado && at && (!!at.s || !['ler', 'comer'].includes(at.k)));
  // Alguém abriu o tarot na mesa: quem está na pausa pode pedir uma consulta.
  const cartomante = sentado && livre ? quemLeTarot() : -1;
  botoesDoca.tarot.hidden = cartomante < 0;
  if (cartomante >= 0) botoesDoca.tarot.textContent = 'Consultar tarot · ' + (estado.sala.seats[cartomante].nome || 'colega');
  botoesDoca.tarot.setAttribute('aria-pressed', String(!!at && at.k === 'tarot'));
  // Alguém está passeando com a câmera analógica: dá para pedir um retrato.
  const fotografo = sentado && livre ? quemFotografa() : -1;
  botoesDoca.foto.hidden = fotografo < 0;
  if (fotografo >= 0) botoesDoca.foto.textContent = 'Posar para foto · ' + (estado.sala.seats[fotografo].nome || 'colega');
  botoesDoca.foto.setAttribute('aria-pressed', String(!!at && at.k === 'foto'));
  avisarConsultas();
  conferirVoz();
  botoesDoca.humor.classList.toggle('ligado', !!estado.conta.humor);
  botoesDoca.reagir.style.opacity = sentado ? '' : '.45';
  botoesDoca.reagir.title = sentado ? '' : 'Sente à mesa primeiro';
  if (!sentado) fecharMenuReagir();
  renderMenuTelao();
}
// ── Voz nos intervalos (áudio direto entre os navegadores; ver voz.js)
let voz = null, querVoz = false, semAssento = 0;
const MSG_VOZ = {
  suporte: 'Este navegador não tem chamada de voz.',
  permissao: 'Libere o microfone para este site no navegador e tente de novo.',
  microfone: 'Nenhum microfone encontrado.',
  sala: 'Entre numa sala primeiro.',
  erro: 'Não foi possível abrir o microfone.'
};
const noAssento = u => { for (let i = 0; i < 4; i++) { const o = estado.sala && estado.sala.seats[i]; if (o && o.uid === u) return o; } return null; };
let avisoRede = 0;
function iniciarVoz(falso) {
  voz = criarVoz({
    backend: estado.backend, meuUid: uid, valido: u => !!vivo(noAssento(u), agora()), aoMudar: renderVoz, falso,
    aoAvisar: () => {
      if (Date.now() - avisoRede < 60000) return;
      avisoRede = Date.now();
      toast('A voz não ligou com alguém: a rede de um dos dois bloqueia a conexão direta.');
    }
  });
}
async function ligarVoz(auto) {
  const r = await voz.entrar();
  if (r === '') toast(auto ? 'Intervalo: sua voz está ligada de novo.' : 'Voz ligada. Ela fecha sozinha quando o foco começar.');
  else if (r !== 'cancelado') { querVoz = false; toast(MSG_VOZ[r] || MSG_VOZ.erro); }
  renderVoz();
}
function alternarVoz() {
  if (!voz) return;
  if (voz.ativo || voz.entrando || querVoz) { querVoz = false; voz.sair(); toast('Você saiu da voz.'); return; }
  querVoz = true;
  ligarVoz(false);
}
// A voz só fica aberta com a pessoa sentada e fora do foco; no intervalo seguinte ela volta sozinha.
function conferirVoz() {
  if (!voz) return;
  // O foco fecha a voz na hora. Já o assento pode "piscar" numa oscilação da rede: só fecha se
  // a pessoa continuar sem assento por alguns segundos (levantar da mesa fecha direto).
  const sentado = estado.meu >= 0 || estado.quero >= 0;
  if (sentado) semAssento = 0;
  else if (!semAssento) { semAssento = Date.now(); setTimeout(conferirVoz, 6200); }
  const pode = podeBrincar() && (sentado || Date.now() - semAssento < 6000);
  if (!pode && (voz.ativo || voz.entrando)) {
    voz.sair();
    if (sentado) toast('Foco: a voz fechou e volta no intervalo.');
  } else if (pode && sentado && querVoz && !voz.ativo && !voz.entrando) ligarVoz(true);
  else voz.conferir();
  renderVoz();
}
function renderVoz() {
  if (!voz) return;
  const b = botoesDoca.voz, mic = botoesDoca.mic, gente = voz.pessoas(), outros = gente.filter(g => !g.eu).length;
  b.hidden = !voz.suporte;
  b.setAttribute('aria-pressed', String(voz.ativo));
  nomear(b, voz.entrando ? 'Entrando na voz…' : voz.ativo ? 'Sair da voz' : outros ? `Voz (${outros} na conversa)` : 'Voz');
  const cont = b.querySelector('.cont');
  cont.hidden = !outros;
  cont.textContent = String(outros);
  mic.hidden = !voz.ativo;
  mic.classList.toggle('mudo', voz.mudo);
  nomear(mic, voz.mudo ? 'Microfone mudo' : 'Microfone aberto');
  // Quem está na voz ganha uma bolinha no nome; quem está falando, um contorno verde.
  for (let i = 0; i < 4; i++) {
    const o = estado.sala && estado.sala.seats[i], g = o && gente.find(x => x.uid === o.uid), r = rotulos[i];
    r.classList.toggle('voz', !!g && (g.eu || g.estado !== 'falhou'));
    r.classList.toggle('voz-falhou', !!g && g.estado === 'falhou');
    r.classList.toggle('voz-ligando', !!g && g.estado === 'ligando');
    r.classList.toggle('falando', !!g && g.falando);
  }
}
function permitido(precisaAssento = true) {
  if (!estado.usuario || !estado.conta || !estado.conta.char) return false;
  if (!podeBrincar()) { toast(MSG_FOCO); return false; }
  if (precisaAssento && estado.meu < 0) { toast('Sente à mesa primeiro.'); return false; }
  return true;
}
function fecharMenuPasseio() {
  menuPasseio.hidden = true;
  botoesDoca.passear.setAttribute('aria-expanded', 'false');
}
function fecharMenuPet() {
  menuPet.hidden = true;
  botoesDoca.pet.setAttribute('aria-expanded', 'false');
}
// Diversões que a pessoa já tem (o celular é de graça).
const diversoesMinhas = () => doSlot('diversao').filter(it => tem(it.id));
function fecharMenuDiv() {
  menuDiv.hidden = true;
  botoesDoca.div.setAttribute('aria-expanded', 'false');
}
function abrirMenuPasseio() {
  fecharMenuPet();
  fecharMenuDiv();
  menuPasseio.textContent = '';
  // A atração do intervalo longo vem primeiro: só fica até a pausa acabar.
  if (atracaoAtiva()) {
    const b = el('button', 'destaque', ATRACOES[atracao.id].nome, { 'aria-pressed': String(!!estado.at && estado.at.k === 'atracao') });
    b.onclick = () => { fecharMenuPasseio(); usarAtracao(); };
    menuPasseio.appendChild(b);
  }
  for (const id of Object.keys(cenario.objetos)) {
    if (id === 'geladeira' || id === 'guarda') continue;
    const b = el('button', '', cenario.objetos[id].nome, { 'aria-pressed': String(!!estado.at && estado.at.k === id) });
    b.onclick = () => { fecharMenuPasseio(); usarObjeto(id); };
    menuPasseio.appendChild(b);
  }
  menuPasseio.hidden = false;
  botoesDoca.passear.setAttribute('aria-expanded', 'true');
}

// O personagem anda até o móvel e só então a janela abre.
function pedirJanela(qual) {
  const b = meuBoneco();
  if (!b) return void (qual === 'guarda' ? abrirGuarda() : toast('Sente à mesa primeiro.'));
  if (b.onde === qual) return void (qual === 'guarda' ? abrirGuarda() : abrirGeladeira());
  pedido = qual;
  definirAt({ k: qual, v: '', t: agora() });
  toast(qual === 'guarda' ? `Indo até: ${cenario.objetos.guarda.nome.toLowerCase()}…` : `Indo até: ${cenario.objetos.geladeira.nome.toLowerCase()}…`);
  clearTimeout(pedidoTimer);
  // A janela abre com o personagem ainda a caminho: no máximo 1,5 s depois do clique.
  pedidoTimer = setTimeout(() => aoChegar(qual), 1500);
}
function aoChegar(onde) {
  if (onde === pedido && estado.at && estado.at.k === onde) {
    pedido = '';
    clearTimeout(pedidoTimer);
    if (onde === 'guarda') abrirGuarda(); else abrirGeladeira();
  }
  // Voltou da geladeira com o snack: ele já está na mesa.
  if (onde === 'assento' && estado.at && estado.at.k === 'geladeira') definirAt(null);
}

// Cantinho de descanso: dois lugares no sofá, a poltrona e o pufe. Cada clique sorteia um dos vagos.
function vagaLivre() {
  const ocupadas = new Set();
  for (let i = 0; i < 4; i++) {
    const o = estado.sala.seats[i];
    if (!o || i === estado.meu || !o.at) continue;
    const emPe = o.at.k === 'div' && ITEM[o.eq.diversao] && ITEM[o.eq.diversao].emPe;
    if (o.at.s) ocupadas.add(o.at.s);
    else if (o.at.k === 'descanso' || (o.at.k === 'div' && !emPe)) ocupadas.add(o.at.v);
  }
  const at = estado.at;
  if (at && at.s && !ocupadas.has(at.s)) return at.s;
  if (at && (at.k === 'descanso' || at.k === 'div') && /^[0-3]$/.test(at.v) && !ocupadas.has(at.v)) return at.v;   // já estou sentado lá
  const vagas = ['0', '1', '2', '3'].filter(v => !ocupadas.has(v));
  return vagas.length ? vagas[Math.floor(Math.random() * vagas.length)] : String(Math.max(0, estado.meu));
}
// Estação de treino: a outra forma de fazer o pomodoro. Um clique nela troca a mesa pelo treino e a escolha
// fica guardada na conta; para voltar, clica-se na mesa. Vale no foco e nos intervalos.
// Cada pessoa começa sempre no primeiro exercício e segue a ordem; at.v guarda em qual começou e at.t quando.
// Em que exercício cada assento está agora: por ordem de chegada, quem encontra o seu ocupado passa para o próximo livre.
function etapasDoTreino(t = agora()) {
  const tr = cenario && cenario.treino, seats = estado.sala ? estado.sala.seats : {}, r = [-1, -1, -1, -1];
  if (!tr) return r;
  const n = tr.etapas, usadas = new Set();
  const gente = [0, 1, 2, 3].filter(k => bonecos[k] && seats[k] && seats[k].at && seats[k].at.k === 'treino').sort((a, b) => (seats[a].at.t - seats[b].at.t) || a - b);
  for (const k of gente) {
    const at = seats[k].at, voltas = tr.rodizio ? Math.max(0, Math.floor((t - at.t) / (TREINO.duracao * 1000))) : 0;
    let e = TREINO.fixa !== null ? TREINO.fixa % n : (natural(at.v) + voltas) % n;
    for (let v = 0; v < n && usadas.has(e); v++) e = (e + 1) % n;
    usadas.add(e);
    r[k] = e;
  }
  return r;
}
// Primeiro exercício livre a partir de `de`, sem contar o meu próprio lugar.
function exercicioLivre(de) {
  const n = cenario.treino.etapas, et = etapasDoTreino(), ocupados = new Set(et.filter((e, k) => e >= 0 && k !== estado.meu));
  for (let v = 0; v < n; v++) { const e = (de + v) % n; if (!ocupados.has(e)) return e; }
  return de % n;
}
const atTreino = (de, t = agora()) => ({ k: 'treino', v: String(exercicioLivre(de)), t });
function usarTreino() {
  if (!estado.usuario || !estado.conta || !estado.conta.char) return;
  if (estado.meu < 0) return void toast('Sente à mesa primeiro.');
  if (!cenario || !cenario.treino) return;
  pedido = '';
  fecharTudo();
  if (estado.at && estado.at.k === 'treino') {
    // Já está lá: cada clique leva ao exercício seguinte (pulando os ocupados). No foco o rodízio segue sozinho.
    if (!podeBrincar()) return void toast('No foco o rodízio segue sozinho. No intervalo, clique para trocar de exercício.');
    const atual = etapasDoTreino()[estado.meu], prox = exercicioLivre((atual < 0 ? 0 : atual) + 1);
    if (prox !== atual) definirAt({ k: 'treino', v: String(prox), t: agora() });
    return;
  }
  if (!estado.conta.treino) mutarConta(c => { c.treino = true; });
  definirAt(atTreino(0));
  toast(`${cenario.treino.nome}: seus pomodoros agora são aqui. Para voltar, clique na mesa.`);
}
function voltarParaMesa() {
  if (!estado.conta || estado.meu < 0) return;
  pedido = '';
  fecharTudo();
  if (estado.conta.treino) mutarConta(c => { c.treino = false; });
  if (estado.at) definirAt(null);
  toast('De volta à mesa: seus pomodoros voltam a ser sentados.');
}
const noTreino = () => !!estado.at && estado.at.k === 'treino' && estado.meu >= 0;
// No modo treino (lá agora, ou com ele escolhido para o próximo foco) a mesa vira o caminho de volta.
const modoTreino = () => noTreino() || querTreino();
const querTreino = () => !!estado.conta && estado.conta.treino && estado.meu >= 0 && !!cenario && !!cenario.treino;
function usarObjeto(id) {
  if (id === 'treino') return void usarTreino();
  if (!permitido()) return;
  if (id === 'geladeira' || id === 'guarda') return void pedirJanela(id);
  pedido = '';
  if (id === 'descanso') return void definirAt(estado.at && estado.at.k === 'descanso' ? null : { k: 'descanso', v: vagaLivre(), t: agora() });
  definirAt(estado.at && estado.at.k === id ? null : { k: id, v: '', t: agora() });
}
// Diversão: sentado no cantinho de descanso (ou em pé no tapete, com a bola e os halteres).
// modo 'm' (só o celular): em vez de rolar a tela, põe o fone e dança.
function usarDiversao(modo = '') {
  pedido = '';
  const at = estado.at, fone = modo === 'm' && estado.conta.eq.diversao === 'celular';
  if (at && at.k === 'div' && (at.v === 'm') === fone) return void fimDaAtividade();
  const it = ITEM[estado.conta.eq.diversao], naMesa = !!it && !!it.naMesa;
  definirAt({ k: 'div', v: fone ? 'm' : naMesa ? '' : vagaLivre(), t: agora() });
  if (it && it.id === 'tarot') return void abrirTarot('');
  if (it && it.passeia) return void toast(`${it.nome}: você sai fotografando o cenário. Quem estiver na pausa pode pedir um retrato.`);
  if (it && it.musica) toast(estado.som ? `${it.nome}: chegue perto com o zoom para ouvir melhor.` : `${it.nome}: ligue o Som para ouvir a música.`);
  else if (fone) toast(estado.som ? 'De fone: bem de perto dá para ouvir o que vaza.' : 'Dançando de fone.');
}
// O celular tem dois usos: rolar a tela (sentado) ou ouvir música de fone (dançando).
function abrirMenuDiv() {
  fecharMenuPasseio();
  fecharMenuPet();
  menuDiv.textContent = '';
  const at = estado.at, noDiv = !!at && at.k === 'div', atual = estado.conta.eq.diversao;
  const minhas = diversoesMinhas();
  menuDiv.appendChild(el('b', 'menu-titulo', minhas.length > 1 ? 'Diversão' : 'Celular'));
  // Com mais de uma diversão desbloqueada, escolhe-se aqui mesmo; o celular tem dois usos.
  for (const it of minhas) {
    const usos = it.id === 'celular' ? [[minhas.length > 1 ? 'Celular: rolar a tela' : 'Rolar a tela', ''], [minhas.length > 1 ? 'Celular: música de fone e dançar' : 'Ouvir música de fone e dançar', 'm']] : [[it.nome, '']];
    for (const [rotulo, modo] of usos) {
      const ligado = noDiv && atual === it.id && (it.id !== 'celular' || (at.v === 'm') === (modo === 'm'));
      const b = el('button', '', rotulo, { 'aria-pressed': String(ligado) });
      b.onclick = () => {
        fecharMenuDiv();
        if (!permitido()) return;
        if (!ligado) {
          // Trocar de diversão no meio de outra: começa a nova em vez de só parar a antiga.
          if (atual !== it.id) mudarEq('diversao', it.id);
          if (estado.at && estado.at.k === 'div') estado.at = minhaVaga() && !ITEM[it.id].naMesa ? { k: 'descanso', v: minhaVaga(), t: agora() } : null;
        }
        usarDiversao(modo);
      };
      menuDiv.appendChild(b);
    }
  }
  const mais = el('button', 'menu-link', minhas.length > 1 ? 'Mais diversões no guarda-roupa…' : 'Outras diversões no guarda-roupa…');
  mais.onclick = () => { fecharMenuDiv(); abaGuarda = 'diversao'; pedirJanela('guarda'); };
  menuDiv.appendChild(mais);
  menuDiv.hidden = false;
  botoesDoca.div.setAttribute('aria-expanded', 'true');
}

// ── Atração do intervalo longo
function usarAtracao() {
  if (!permitido() || !atracaoAtiva()) return;
  pedido = '';
  definirAt(estado.at && estado.at.k === 'atracao' ? null : { k: 'atracao', v: atracao.id, t: agora() });
}
// Chega quando a pausa longa começa e vai embora quando ela termina. Quem vem é sorteado pela
// semente da sessão: todos na sala veem o mesmo, e ninguém se repete até todos terem vindo.
function conferirAtracao(s, c) {
  if (!cenario) return;
  const id = salaCarregada && c.fase === 'pausa' && c.longa && cenario.palco ? atracaoDaVez(s.timer.seed, c.n) : '';
  if (atracaoAtiva() && atracao.id !== id) {
    atracao.saindo = true;
    atracao.sair();
    if (estado.at && estado.at.k === 'atracao') definirAt(null);
  }
  if (!atracao && id) {
    atracao = encaixarAtracao(cenario, c => criarAtracao(id, c, cena));
    atracao.grupo.scale.setScalar(1);
    cenario.mapa.visita(atracao.grupo);   // ela também ocupa lugar
    atracao.grupo.scale.setScalar(0.001);
    toast(ATRACOES[id].aviso + ' Clique na atração ou use Passear.');
    tocar('atracao');
  }
}

// ── Pet: clique nele (ou no botão Pet) para brincar e escolher o brinquedo e a comida
function brincarPet(v) {
  if (!permitido()) return;
  pedido = '';
  definirAt(estado.at && estado.at.k === 'pet' && estado.at.v === v && !estado.at.d ? null : { k: 'pet', v, t: agora() });
}
// Quem está fazendo carinho no pet do assento i: a posição da primeira visita que já chegou perto.
function visitaAoPet(i) {
  const seats = estado.sala ? estado.sala.seats : {};
  for (let j = 0; j < 4; j++) {
    const s = seats[j];
    if (j !== i && s && s.at && s.at.k === 'pet' && s.at.d === String(i) && bonecos[j]) return bonecos[j].b.pos;
  }
  return null;
}
// Assentos dos colegas que têm pet.
const petsDosOutros = () => [0, 1, 2, 3].filter(j => j !== estado.meu && estado.sala.seats[j] && ITEM[estado.sala.seats[j].eq.pet]);
// Nome do pet de um assento: o que o dono deu ou, sem isso, o do catálogo.
const nomePet = o => (o && ITEM[o.eq.pet] ? o.pn || ITEM[o.eq.pet].nome : '');
// Carinho no pet de outra pessoa: qualquer um da mesa pode, todos em volta do bicho.
function visitarPet(j) {
  const o = estado.sala.seats[j];
  if (!o || !ITEM[o.eq.pet] || !permitido()) return;
  pedido = '';
  fecharTudo();
  const a = estado.at;
  definirAt(a && a.k === 'pet' && a.d === String(j) ? null : { k: 'pet', v: 'carinho', d: String(j), t: agora() });
}
function conferirVisitaPet() {
  const a = estado.at;
  if (!a || a.k !== 'pet' || !a.d || estado.meu < 0) return;
  const o = estado.sala.seats[Number(a.d)];
  if (!o || !ITEM[o.eq.pet]) definirAt(null);
}
function abrirMenuPet() {
  const eq = estado.conta.eq, it = ITEM[eq.pet], outros = petsDosOutros();
  fecharMenuPasseio();
  fecharMenuDiv();
  menuPet.textContent = '';
  // Pets dos colegas: qualquer um da mesa pode fazer carinho.
  const colegas = () => {
    if (!outros.length) return;
    menuPet.appendChild(el(it ? 'span' : 'b', it ? 'menu-rotulo' : 'menu-titulo', 'Pets dos colegas'));
    for (const j of outros) {
      const dono = estado.sala.seats[j], a = estado.at;
      const b = el('button', '', `Fazer carinho em ${nomePet(dono)} · ${dono.nome || 'colega'}`, { 'aria-pressed': String(!!a && a.k === 'pet' && a.d === String(j)) });
      b.onclick = () => { fecharMenuPet(); visitarPet(j); };
      menuPet.appendChild(b);
    }
  };
  // Pet do cenário (o gato da casa, a coruja…): o personagem vai até ele.
  const doCenario = () => {
    const id = ['gato', 'caranguejo', 'coruja', 'laika', 'neko'].find(k => cenario && cenario.objetos[k]);
    if (!id) return;
    menuPet.appendChild(el('span', 'menu-rotulo', 'Pet deste cenário'));
    const b = el('button', '', cenario.objetos[id].nome, { 'aria-pressed': String(!!estado.at && estado.at.k === id) });
    b.onclick = () => { fecharMenuPet(); usarObjeto(id); };
    menuPet.appendChild(b);
  };
  const loja = () => {
    const b = el('button', 'menu-link', it ? 'Trocar de pet e comprar pets, brinquedos e comidas…' : 'Adotar um pet: ver os pets, brinquedos e comidas…');
    b.onclick = abrirPets;
    menuPet.appendChild(b);
  };
  if (!it) {
    menuPet.appendChild(el('b', 'menu-titulo', 'Pets'));
    menuPet.appendChild(el('span', 'nota', 'Você ainda não tem um pet.'));
    loja();
    colegas();
    doCenario();
    menuPet.hidden = false;
    botoesDoca.pet.setAttribute('aria-expanded', 'true');
    return;
  }
  const meuNome = estado.conta.pets[eq.pet] || '';
  menuPet.appendChild(el('b', 'menu-titulo', meuNome ? `${meuNome} · ${it.nome.toLowerCase()}` : it.nome));
  // Nome do pet: aparece para todo mundo da mesa.
  const fNome = el('form', 'entrada'), iNome = el('input', '', null, { type: 'text', maxlength: '14', placeholder: 'Dê um nome ao seu pet', 'aria-label': 'Nome do pet', autocomplete: 'off' });
  const bNome = el('button', 'mini', 'Salvar', { type: 'submit' });
  iNome.value = meuNome;
  fNome.append(iNome, bNome);
  fNome.onsubmit = e => {
    e.preventDefault();
    const n = iNome.value.trim().slice(0, 14).replace(MEIO_EMOJI, ''), pet = eq.pet;
    mutarConta(c => { if (n) c.pets[pet] = n; else delete c.pets[pet]; });
    publicarAssento(true);
    toast(n ? `Seu pet agora se chama ${n}.` : 'Seu pet ficou sem nome.');
    abrirMenuPet();
  };
  menuPet.appendChild(fNome);
  const acao = (rotulo, v) => {
    const b = el('button', '', rotulo, { 'aria-pressed': String(!!estado.at && estado.at.k === 'pet' && estado.at.v === v && !estado.at.d) });
    b.onclick = () => { fecharMenuPet(); brincarPet(v); };
    menuPet.appendChild(b);
  };
  const noChao = eq.pet !== 'periquito';
  acao('Fazer carinho', 'carinho');
  acao('Correr pelo cenário com ele', 'correr');
  if (noChao) {
    acao('Jogar para ele buscar: ' + (ITEM[eq.brinquedo] || ITEM.bolinha).nome.toLowerCase(), 'buscar');
    acao('Dar comida: ' + (ITEM[eq.petisco] || ITEM.racao).nome.toLowerCase(), 'comer');
    for (const [slot, titulo, vazio] of [['brinquedo', 'Brinquedo que fica com ele', 'Nenhum'], ['petisco', 'Comida que fica com ele', 'Nenhuma']]) {
      menuPet.appendChild(el('span', 'menu-rotulo', titulo));
      const linha = el('div', 'menu-chips');
      const chip = (nome, id) => {
        const b = el('button', 'opcao', nome, { 'aria-pressed': String(eq[slot] === id) });
        b.onclick = () => { mudarEq(slot, id); abrirMenuPet(); };
        linha.appendChild(b);
      };
      chip(vazio, '');
      for (const i of doSlot(slot).filter(i => tem(i.id))) chip(i.nome, i.id);
      menuPet.appendChild(linha);
    }
  }
  colegas();
  doCenario();
  loja();
  menuPet.hidden = false;
  botoesDoca.pet.setAttribute('aria-expanded', 'true');
}

// ── Lanche: fica na mesa o tempo todo, como a planta. Ao clicar nele o personagem dá uma mordida (ou gole) e o
// efeito da bebida passa a valer; ele só sai da mesa quando a pessoa escolhe outro na geladeira.
function comerSnack() {
  if (!permitido()) return;
  const id = estado.conta.eq.snack;
  if (!ITEM[id] || (estado.at && estado.at.k === 'comer')) return;
  pedido = '';
  definirAt({ k: 'comer', v: id, t: agora() });
}
function aoComer(id) {
  if (!estado.at || estado.at.k !== 'comer') return;
  const it = ITEM[id];
  if (it && it.efeito) {
    estado.ef = { t: it.efeito, a: false };
    toast(`${it.nome}: ${EFEITOS[it.efeito].toLowerCase()} no próximo pomodoro.`);
  }
  fimDaAtividade();
}

// Acabou a atividade de mesa: quem estava no sofá continua sentado lá.
function fimDaAtividade() {
  const s = estado.at && estado.at.s;
  definirAt(s && podeBrincar() ? { k: 'descanso', v: s, t: agora() } : null);
}
function encerrarAtividades() {
  pedido = '';
  fecharTudo();
  if (estado.at) definirAt(null);
}
function fecharTudo() {
  fecharMenuPasseio();
  fecharMenuPet();
  fecharMenuDiv();
  fecharMenuTelao();
  fecharMenuHumor();
  fecharMenuReagir();
  $('#painel-conta').hidden = true;
  $('#painel-livro').hidden = true;
  abrirPessoas(false);
  $('#btn-conta').setAttribute('aria-expanded', 'false');
  if (!criando) fecharGuarda();
  fecharGeladeira();
  $('#modal-leitor').hidden = true;
  $('#aviso-notif').hidden = true;
}

doca.addEventListener('click', () => abrirEspaco(300), true);
doca.addEventListener('click', e => {
  const b = e.target.closest('.acao');
  if (!b) return;
  const acao = b.dataset.acao;
  if (acao !== 'passear') fecharMenuPasseio();
  if (acao !== 'pet') fecharMenuPet();
  if (acao !== 'div') fecharMenuDiv();
  if (acao !== 'telao') fecharMenuTelao();
  if (acao !== 'radio') fecharMenuRadio();
  if (acao !== 'humor') fecharMenuHumor();
  if (acao !== 'reagir') fecharMenuReagir();
  // Telão, humor e reações valem a qualquer hora, também durante o foco.
  if (acao === 'telao') return void (menuTelao.hidden ? abrirMenuTelao() : fecharMenuTelao());
  if (acao === 'radio') return void (menuRadio.hidden ? abrirMenuRadio() : fecharMenuRadio());
  if (acao === 'lousa') return void lousa.abrir();
  if (acao === 'humor') return void (menuHumor.hidden ? abrirMenuHumor() : fecharMenuHumor());
  if (acao === 'reagir') {
    if (estado.meu < 0) return void toast('Sente à mesa para reagir.');
    return void (menuReagir.hidden ? abrirMenuReagir() : fecharMenuReagir());
  }
  if (acao === 'voltar') {
    pedido = '';
    const a = estado.at;
    if (a && a.s) { estado.at = null; return void definirAt({ k: a.k, v: a.v, t: a.t }); }   // continua lendo/lanchando, agora na mesa
    return void definirAt(null);
  }
  if (acao === 'guarda') { if (permitido(false)) { if (abaGuarda === 'pets') abaGuarda = 'aparencia'; pedirJanela('guarda'); } return; }
  if (acao === 'pet' && estado.meu < 0) { if (permitido(false)) abrirPets(); return; }     // em pé: só a loja
  if (!permitido()) return;
  if (acao === 'geladeira') pedirJanela('geladeira');
  else if (acao === 'ler') abrirLeitor();
  else if (acao === 'tarot') consultarTarot();
  else if (acao === 'foto') posarParaFoto();
  else if (acao === 'voz') alternarVoz();
  else if (acao === 'mic') { if (voz) voz.alternarMudo(); }
  else if (acao === 'div') { if (estado.conta.eq.diversao !== 'celular' && diversoesMinhas().length < 2) usarDiversao(); else if (menuDiv.hidden) abrirMenuDiv(); else fecharMenuDiv(); }
  else if (acao === 'pet') { if (menuPet.hidden) abrirMenuPet(); else fecharMenuPet(); }
  else if (acao === 'passear') { if (menuPasseio.hidden) abrirMenuPasseio(); else fecharMenuPasseio(); }
});
document.querySelectorAll('.fundo-modal').forEach(f => f.addEventListener('pointerdown', e => {
  if (e.target !== f) return;
  if (f.id === 'modal-guarda') { if (!criando) fecharGuarda(); }
  else if (f.id === 'modal-geladeira') fecharGeladeira();
  else if (f.id === 'modal-leitor' || f.id === 'aviso-notif') f.hidden = true;
}));
$('#modal-guarda [data-fechar]').onclick = () => fecharGuarda();
$('#modal-geladeira [data-fechar]').onclick = () => fecharGeladeira();
$('#modal-leitor [data-fechar]').onclick = () => { $('#modal-leitor').hidden = true; };

// ── Cartões de item: usados no guarda-roupa e na geladeira
const PIXEL = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const RARIDADES = ['Comum', 'Incomum', 'Raro', 'Épico', 'Lendário'];
// Põe a miniatura na imagem: na hora se já estiver pronta, senão entra na fila (sem travar a tela).
function porFoto(img, fazer) {
  const pronta = fazer(true);
  if (pronta) { img.src = pronta; return; }
  img.src = PIXEL;
  fotoNaFila(img, () => fazer(false));
}
// base: o manequim em quem mostrar roupas e acessórios (a pele e as cores de quem escolhe).
function cartaoItem(it, equipado, atual, base) {
  const meuItem = tem(it.id), preco = precoHoje(it.id), precoCheio = precoDe(it.id);
  const b = el('button', 'item', null, { 'aria-current': String(atual === it.id) });
  b.dataset.id = it.id;
  b.dataset.estado = equipado ? 'equipado' : meuItem ? 'tenho' : 'bloqueado';
  const img = new Image();
  img.alt = '';
  porFoto(img, so => miniatura(it.id, base, so));
  b.append(img, el('b', '', it.nome));
  if (!meuItem) {
    const p = el('small'), desc = descontoHoje(it.id);
    p.dataset.r = String(RARIDADES.indexOf(raridade(precoCheio)));
    if (desc) { p.appendChild(el('s', '', String(precoCheio))); b.appendChild(el('span', 'promo-selo', `-${desc}%`)); }
    p.append(el('i', 'moeda'), String(preco));
    b.appendChild(p);
  }
  b.setAttribute('aria-label', it.nome + (equipado ? ' (em uso)' : meuItem ? '' : ` — bloqueado, ${preco} moedas`));
  return b;
}
function cartaoVazio(nome, equipado) {
  const b = el('button', 'item');
  b.dataset.id = '';
  b.dataset.estado = equipado ? 'equipado' : 'tenho';
  b.append(el('span', 'vago', '—'), el('b', '', nome));
  return b;
}
// Painel com a descrição do item e, se estiver bloqueado, o botão de compra.
function mostrarDetalhe(caixa, it, opc) {
  caixa.textContent = '';
  if (!it) { caixa.hidden = true; return; }
  caixa.hidden = false;
  const meuItem = tem(it.id), preco = precoHoje(it.id), precoCheio = precoDe(it.id);
  caixa.dataset.estado = meuItem ? 'tenho' : 'bloqueado';
  const img = new Image();
  img.alt = '';
  porFoto(img, so => miniatura(it.id, opc.base, so));
  caixa.appendChild(img);
  const txt = el('div');
  txt.append(el('b', '', it.nome || it.titulo), el('p', '', it.desc || (it.autor ? 'de ' + it.autor : '')));
  if (it.efeito) txt.appendChild(el('span', 'efeito', 'Efeito no próximo pomodoro: ' + EFEITOS[it.efeito].toLowerCase()));
  if (!meuItem && descontoHoje(it.id)) txt.appendChild(el('span', 'promo-linha', `Promoção de hoje: ${descontoHoje(it.id)}% de desconto (de ${precoCheio} por ${preco})`));
  if (!meuItem && preco) { const r = el('span', 'rar', raridade(precoCheio)); r.dataset.r = String(RARIDADES.indexOf(raridade(precoCheio))); txt.appendChild(r); }
  caixa.appendChild(txt);
  if (meuItem) {
    if (opc.acao) { const b = el('button', 'botao principal', opc.acao); b.onclick = opc.aoUsar; caixa.appendChild(b); }
    return;
  }
  const falta = preco - moedas();
  const b = el('button', 'botao principal');
  if (falta > 0) { b.textContent = `Faltam ${falta} moedas`; b.disabled = true; b.title = `Mais ${falta} min de foco`; }
  else {
    b.append('Desbloquear · ', el('i', 'moeda'), ' ' + preco);
    b.onclick = async () => { b.disabled = true; if (await comprar(it.id, it.nome || it.titulo)) opc.aoComprar(); else b.disabled = false; };
  }
  caixa.appendChild(b);
}

// ───────────────────────── Guarda-roupa ─────────────────────────

const modalGuarda = $('#modal-guarda');
const ABAS = [['aparencia', 'Aparência'], ['rosto', 'Rosto'], ['roupas', 'Roupas'], ['acessorio', 'Acessórios'], ['diversao', 'Diversão'], ['mesa', 'Mesa']];
let abaGuarda = 'aparencia', itemGuarda = '', rascunho = null;
const charAtual = () => (criando ? rascunho : estado.conta.char);
// Manequim das miniaturas: a pele e as cores de quem está escolhendo, sem cabelo nem enfeites.
function manequim() {
  const ch = charAtual();
  return { pele: ch.pele, cabelo: 'careca', camisa: ch.camisa, calca: ch.calca, corAcessorio: ch.corAcessorio };
}

// Prévia de corpo inteiro: arraste para girar.
const previa = (() => {
  const cv = $('#previa');
  let r = null, c = null, cam = null, p = null, pet = null, item = null, par = null, maos = [], giro = 0.3, arrasto = null, chave = '', balanco = 1;
  const base = new THREE.Group();
  function preparar() {
    r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.toneMapping = THREE.NeutralToneMapping;
    c = new THREE.Scene();
    c.add(base);
    c.add(new THREE.HemisphereLight('#fff6ea', '#b9a48f', 1.9));
    const d = new THREE.DirectionalLight('#ffffff', 2.2);
    d.position.set(1.5, 2.5, 3);
    c.add(d);
    const sombra = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), new THREE.MeshBasicMaterial({ color: '#7a5a3a', transparent: true, opacity: 0.16 }));
    sombra.rotation.x = -Math.PI / 2;
    sombra.position.y = 0.002;
    c.add(sombra);
    cam = new THREE.PerspectiveCamera(28, 1, 0.1, 30);
    cam.position.set(0, 0.84, 3.35);
    cam.lookAt(0, 0.66, 0);
  }
  cv.addEventListener('pointerdown', e => { arrasto = e.clientX; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (arrasto === null) return; giro += (e.clientX - arrasto) * 0.012; arrasto = e.clientX; });
  cv.addEventListener('pointerup', () => { arrasto = null; });
  cv.addEventListener('pointercancel', () => { arrasto = null; });
  return {
    dimensionar() {
      if (!r) return;
      const w = cv.clientWidth, h = cv.clientHeight;
      if (!w || !h) return;
      r.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
    },
    // Mostra o personagem com o pet e, na aba Diversão, usando o item escolhido.
    definir(char, eq, aba) {
      if (!r) preparar();
      if (!p) { p = criarPersonagem(char); base.add(p.grupo); } else p.definir(char);
      const nova = eq.pet + '|' + (aba === 'diversao' ? eq.diversao : '');
      if (nova === chave) return;
      chave = nova;
      if (pet) { pet.grupo.removeFromParent(); descartarObjeto(pet.grupo); pet = null; }
      for (const o of [item, par, ...maos]) if (o) { o.removeFromParent(); descartarObjeto(o); }
      item = par = null;
      maos = [];
      pet = eq.pet ? criarPet(eq.pet) : null;
      if (pet) { if (pet.noOmbro) p.ombroPet.add(pet.grupo); else { pet.grupo.position.set(0.36, 0, 0.16); pet.grupo.rotation.y = -0.4; base.add(pet.grupo); } }
      item = aba === 'diversao' ? criarItem(eq.diversao) : null;
      if (item) {
        const u = item.userData;
        (u.onde === 'frente' ? p.frente : u.onde === 'chao' ? p.chao : u.onde === 'cabeca' ? p.cabeca : p.maoD).add(item);
        if (u.pos) item.position.set(u.pos[0], u.pos[1], u.pos[2]);
        item.rotation.set(u.incl || 0, 0, u.rolar || 0);
        if (u.par) { par = u.par; p.maoE.add(par); par.position.copy(item.position); par.rotation.copy(item.rotation); }
        if (u.maos) { maos = u.maos; p.maoD.add(maos[0]); p.maoE.add(maos[1]); }
      }
    },
    desenhar(t, dt) {
      if (!r || !p) return;
      // Balança de leve para mostrar os lados; arrastar gira à vontade.
      balanco += ((arrasto === null ? 1 : 0) - balanco) * Math.min(1, dt * 3);
      base.rotation.y = giro + Math.sin(t * 0.7) * 0.42 * balanco;
      p.atualizar(t, dt, { base: 'pe', gesto: item ? item.userData.id : 'emPe' });
      if (pet) pet.atualizar(t, dt, 'parado', 0);
      if (item && item.userData.animar) item.userData.animar(p.tempo, p.sinal);
      // Enquadra pela altura do personagem (dos mais baixos aos mais altos, com chapéu).
      const h = Math.max(1, p.altura || 1.3);
      cam.position.set(0, h * 0.6, 1.5 + h * 1.5);
      cam.lookAt(0, h * 0.5, 0);
      r.render(c, cam);
    }
  };
})();

function mudarChar(parcial) {
  if (criando) { rascunho = normalizarChar(Object.assign({}, rascunho, parcial)); renderGuarda(); return; }
  mutarConta(c => { c.char = normalizarChar(Object.assign({}, c.char, parcial)); });
  publicarAssento();
  renderGuarda();
}
function mudarEq(slot, id) {
  if (slot === 'pet') {
    // Até três pets: tocar num já escolhido tira; o primeiro da lista é o principal (o das brincadeiras).
    const atual = petsDe(estado.conta.eq), lista = !id ? [] : atual.includes(id) ? atual.filter(p => p !== id) : atual.concat(id);
    if (lista.length > 3) { toast('Dá para levar até três pets. Toque em um dos escolhidos para tirar.'); return; }
    mutarConta(c => { c.eq.pet = lista[0] || ''; c.eq.pet2 = lista[1] || ''; c.eq.pet3 = lista[2] || ''; });
  } else mutarConta(c => { c.eq[slot] = id; });
  publicarAssento();
  renderDoca();
}
function usarItem(it) {
  if (!SLOTS_CHAR.includes(it.slot)) return void mudarEq(it.slot, it.id);
  const m = { [it.slot]: it.id };
  if (it.slot === 'top' || it.slot === 'baixo') m.traje = '';   // camiseta ou calça no lugar do traje inteiro
  mudarChar(m);
}

function campo(titulo) {
  const c = el('div', 'campo'), g = el('div', 'grade');
  c.append(el('span', '', titulo), g);
  return [c, g];
}
function gradeItens(corpo, titulo, slot, opcional) {
  const itens = doSlot(slot).filter(i => !i.brinde || tem(i.id)), ch = charAtual(), eq = estado.conta.eq, doChar = SLOTS_CHAR.includes(slot);
  const usado = doChar ? ch[slot] : eq[slot], base = manequim(), varios = slot === 'pet' ? petsDe(eq) : null;
  if (titulo) corpo.appendChild(el('div', 'linha-titulo')).appendChild(el('span', '', titulo));
  const g = el('div', 'itens');
  g.style.marginTop = titulo ? '6px' : '';
  if (opcional) {
    const v = cartaoVazio(opcional, !usado);
    v.onclick = () => { itemGuarda = ''; if (doChar) mudarChar({ [slot]: '' }); else mudarEq(slot, ''); renderGuarda(); };
    g.appendChild(v);
  }
  for (const it of itens) {
    const b = cartaoItem(it, varios ? varios.includes(it.id) : usado === it.id, itemGuarda, base);
    b.onclick = () => {
      itemGuarda = it.id;
      if (tem(it.id)) usarItem(it);
      renderGuarda();
    };
    g.appendChild(b);
  }
  corpo.appendChild(g);
}
function renderGuarda() {
  if (modalGuarda.hidden || !estado.conta) return;
  const ch = charAtual(), corpo = $('#guarda-corpo');
  const rolagem = corpo.scrollTop;
  $('#guarda-abas').querySelectorAll('.aba').forEach(b => b.setAttribute('aria-selected', String(b.dataset.aba === abaGuarda)));
  corpo.textContent = '';
  const cores = (titulo, chave, lista, atual = ch[chave]) => {
    const [c, g] = campo(titulo);
    lista.forEach((cor, i) => {
      const b = el('button', 'amostra', null, { 'aria-label': `${titulo} ${i + 1}`, 'aria-pressed': String(atual === cor) });
      b.style.background = cor;
      b.onclick = () => mudarChar({ [chave]: cor });
      g.appendChild(b);
    });
    corpo.appendChild(c);
  };
  // Opções com retrato: cada botão mostra o rosto (ou a cabeça) já com aquela escolha.
  const fotos = (titulo, chave, lista, molde, quadro) => {
    const [c, g] = campo(titulo);
    g.className = 'fotos';
    for (const [id, nome] of lista) {
      const b = el('button', 'foto', null, { 'aria-pressed': String(ch[chave] === id), title: nome });
      const img = new Image(), cfg = Object.assign({}, molde, { [chave]: id });
      img.alt = '';
      porFoto(img, so => fotoChar(cfg, quadro, so));
      b.append(img, el('span', '', nome));
      b.onclick = () => mudarChar({ [chave]: id });
      g.appendChild(b);
    }
    corpo.appendChild(c);
  };
  const rosto = { pele: ch.pele, cabelo: 'careca', olhos: ch.olhos, corOlhos: ch.corOlhos, camisa: ch.camisa };
  if (abaGuarda === 'aparencia') {
    const topo = el('div', 'linha-titulo');
    const sortear = el('button', 'mini', 'Sortear');
    sortear.onclick = () => mudarChar(charAleatorio(id => tem(id)));
    topo.append(el('span', '', 'Escolha rápida'), sortear);
    const prontos = el('div', 'fotos');
    prontos.style.marginTop = '6px';
    PRESETS.forEach((p, i) => {
      const pronto = limparChar(normalizarChar(p), estado.conta.inv);
      const b = el('button', 'foto', null, { 'aria-label': `Personagem pronto ${i + 1}` });
      const img = new Image();
      img.alt = '';
      porFoto(img, so => fotoChar(pronto, 'avulsa', so));
      b.appendChild(img);
      b.onclick = () => mudarChar(pronto);
      prontos.appendChild(b);
    });
    corpo.append(topo, prontos);

    // Réguas: corpo (musculoso ← regular → gordo) e altura (alto em cima, baixo embaixo).
    const [cc, cg] = campo('Corpo e altura');
    cg.className = 'reguas';
    const regua = (chave, rotulo) => {
      const inp = el('input', '', null, { type: 'range', min: '-1', max: '1', step: '0.05', 'aria-label': rotulo });
      inp.value = String(ch[chave]);
      // Enquanto arrasta, só a prévia muda; ao soltar, grava.
      inp.oninput = () => previa.definir(normalizarChar(Object.assign({}, charAtual(), { [chave]: Number(inp.value) })), estado.conta.eq, abaGuarda);
      inp.onchange = () => mudarChar({ [chave]: Number(inp.value) });
      return inp;
    };
    const horizontal = el('div', 'regua'), pontas = el('div', 'pontas');
    pontas.append(el('span', '', 'Musculoso'), el('span', '', 'Regular'), el('span', '', 'Gordo'));
    horizontal.append(el('b', '', 'Tipo de corpo'), regua('corpo', 'Tipo de corpo: de musculoso a gordo'), pontas);
    const vertical = el('div', 'regua vertical');
    vertical.append(el('span', '', 'Alto'), regua('altura', 'Altura: de baixo a alto'), el('span', '', 'Baixo'));
    cg.append(horizontal, vertical);
    corpo.appendChild(cc);

    cores('Pele', 'pele', PELES);
    fotos('Cabelo', 'cabelo', CABELOS, { pele: ch.pele, corCabelo: ch.corCabelo, olhos: ch.olhos, corOlhos: ch.corOlhos }, 'avulsa');
    cores('Cor do cabelo', 'corCabelo', CORES_CABELO);
  } else if (abaGuarda === 'rosto') {
    fotos('Olhos', 'olhos', OLHOS, rosto, 'rosto');
    cores('Cor dos olhos', 'corOlhos', CORES_OLHOS);
    fotos('Barba, bigode e costeletas', 'barba', BARBAS, Object.assign({}, rosto, { cabelo: ch.cabelo, corCabelo: ch.corCabelo }), 'avulsa');
    fotos('Maquiagem', 'maquiagem', MAQUIAGENS, rosto, 'rosto');
    fotos('Sardas e pintas', 'marca', MARCAS, rosto, 'rosto');
  } else if (abaGuarda === 'roupas') {
    cores('Cor principal', 'camisa', CORES_ROUPA);
    cores('Cor secundária', 'calca', CORES_CALCA);
    gradeItens(corpo, 'Camisetas e blusas', 'top');
    gradeItens(corpo, 'Calças, bermudas e saias', 'baixo');
    gradeItens(corpo, 'Trajes completos', 'traje', 'Sem traje');
  } else if (abaGuarda === 'acessorio') {
    gradeItens(corpo, 'Cabeça e rosto', 'acessorio');
    // Boné, gorro e chapéus: a cor vale para todos eles (o padrão é a cor de fábrica de cada um).
    const pinta = ACESSORIO_COR[ch.acessorio];
    if (pinta) cores(pinta[1], 'corAcessorio', CORES_ACESSORIO, ch.corAcessorio || pinta[0]);
    gradeItens(corpo, 'Relógios e pulseiras', 'pulso', 'Nada no pulso');
    gradeItens(corpo, 'Tatuagens', 'tatuagem', 'Sem tatuagem');
  } else if (abaGuarda === 'pets') {
    corpo.appendChild(el('p', 'vazio', 'Escolha até três pets para levar com você. Na mesa, o botão Pet tem o carinho, a corrida, o brinquedo e a comida.')).style.marginBottom = '10px';
    gradeItens(corpo, 'Companhia (até 3 pets)', 'pet', 'Sem pet');
    gradeItens(corpo, 'Brinquedos', 'brinquedo', 'Nenhum');
    gradeItens(corpo, 'Comidinhas', 'petisco', 'Nenhuma');
  } else if (abaGuarda === 'diversao') {
    corpo.appendChild(el('p', 'vazio', 'O que seu personagem usa quando você clica em Diversão, antes de começar e nos intervalos: sentado no cantinho de descanso ou, com a bola e os halteres, em pé.')).style.marginBottom = '10px';
    gradeItens(corpo, '', 'diversao');
  } else {
    gradeItens(corpo, 'Plantas', 'planta', 'Sem planta');
    gradeItens(corpo, 'Computadores', 'computador');
  }
  corpo.scrollTop = rolagem;
  const it = ITEM[itemGuarda];
  mostrarDetalhe($('#guarda-detalhe'), it && !(tem(it.id) && !it.desc) ? it : null, { base: manequim(), aoComprar: () => { usarItem(it); renderGuarda(); } });
  previa.definir(ch, estado.conta.eq, abaGuarda);
  if (document.activeElement !== $('#nome')) $('#nome').value = estado.conta.nome;
}
for (const [id, nome] of ABAS) {
  const b = el('button', 'aba', nome, { role: 'tab' });
  b.dataset.aba = id;
  b.onclick = () => { abaGuarda = id; itemGuarda = ''; $('#guarda-corpo').scrollTop = 0; renderGuarda(); };
  $('#guarda-abas').appendChild(b);
}
function abrirGuarda() {
  if (!estado.conta) return;
  const pets = !criando && abaGuarda === 'pets';      // a loja de pets usa a mesma janela, sem as abas
  modalGuarda.dataset.modo = criando ? 'criar' : pets ? 'pets' : 'editar';
  $('#guarda-titulo').textContent = criando ? 'Crie seu personagem' : pets ? 'Pets' : (cenario && cenario.objetos.guarda ? cenario.objetos.guarda.nome : 'Guarda-roupa');
  $('#btn-criar').hidden = !criando;
  itemGuarda = '';
  modalGuarda.hidden = false;
  renderGuarda();
  requestAnimationFrame(() => previa.dimensionar());
}
// Loja e escolha de pets, brinquedos e comidas: abre na hora, sem ir até o guarda-roupa.
function abrirPets() {
  if (!estado.conta || criando) return;
  fecharMenuPet();
  abaGuarda = 'pets';
  abrirGuarda();
}
function fecharGuarda() {
  if (modalGuarda.hidden) return;
  modalGuarda.hidden = true;
  if (abaGuarda === 'pets') abaGuarda = 'aparencia';
  if (estado.at && estado.at.k === 'guarda') { pedido = ''; definirAt(null); }
}
// Primeiro login: montar o personagem é obrigatório (mesmo com um pomodoro rodando).
// O guarda-roupa já aparece inteiro, com tudo o que dá para desbloquear depois.
function abrirCriacao() {
  if (criando) return;
  criando = true;
  rascunho = normalizarChar(charAleatorio(id => tem(id)));
  abaGuarda = 'aparencia';
  abrirGuarda();
}
$('#btn-criar').onclick = () => {
  const ch = rascunho, nome = $('#nome').value.trim().slice(0, 20).replace(MEIO_EMOJI, '') || estado.conta.nome || 'Convidado';
  criando = false;
  mutarConta(c => { c.char = ch; c.nome = nome; if (!c.criado) c.criado = agora(); });
  modalGuarda.hidden = true;
  renderSala();
  toast('Personagem criado. Clique numa cadeira para sentar.');
};
let nomeTimer = 0;
$('#nome').oninput = e => {
  const nome = e.target.value.trim().slice(0, 20).replace(MEIO_EMOJI, '') || 'Convidado';
  if (criando) { estado.conta.nome = nome; return; }
  clearTimeout(nomeTimer);
  nomeTimer = setTimeout(() => { mutarConta(c => { c.nome = nome; }); publicarAssento(); }, 400);
};

// ───────────────────────── Geladeira ─────────────────────────

const modalGeladeira = $('#modal-geladeira');
let itemGeladeira = '';
function pegarSnack(id) {
  const it = ITEM[id];
  mutarConta(c => { c.eq.snack = id; });
  modalGeladeira.hidden = true;
  if (estado.meu >= 0 && id) definirAt({ k: 'geladeira', v: id, t: agora() });
  else definirAt(null);
  if (it) toast(`${it.nome} vai para a mesa: clique nele para ${ehBebida(it) ? 'beber' : 'comer'}.`);
}
// A máquina: cada prateleira tem uma letra e cada mola um número. Os lanches de uma prateleira dividem a largura toda.
const MOLA = '<svg class="mq-mola" viewBox="0 0 62 28" aria-hidden="true"><path d="M4 26C4 6 24 6 24 26M20 26C20 4 42 4 42 26M38 26C38 6 58 6 58 26"/></svg>';
let codigoMaquina = '', codigos = {};   // codigos: { A1: id }
const prateleiras = () => PRATELEIRAS_SNACK.map(([nome, cats]) => ({ nome, itens: cats.flatMap(c => doSlot('snack').filter(i => i.cat === c && (!i.brinde || tem(i.id)))) }));
function etiquetaPreco(it) {
  if (tem(it.id)) return el('span', 'meu', it.gratis ? 'grátis' : 'seu');
  const s = el('span', descontoHoje(it.id) ? 'oferta' : '');
  s.append(el('i', 'moeda'), String(precoHoje(it.id)));
  return s;
}
function renderGeladeira() {
  if (modalGeladeira.hidden || !estado.conta) return;
  const corpo = $('#geladeira-corpo'), usado = estado.conta.eq.snack, filas = prateleiras(), col = Math.max(...filas.map(f => f.itens.length)), rolagem = corpo.scrollTop;
  const focada = document.activeElement && corpo.contains(document.activeElement) ? document.activeElement.dataset.id : '';
  corpo.textContent = '';
  codigos = {};
  filas.forEach((fila, f) => {
    const letra = String.fromCharCode(65 + f), p = el('div', 'mq-prat', null, { role: 'group', 'aria-label': fila.nome });
    const placa = el('small', 'mq-cat', null, { 'aria-hidden': 'true' });
    placa.append(el('b', '', letra), fila.nome);
    p.appendChild(placa);
    fila.itens.forEach((it, i) => {
      const cod = letra + (i + 1), b = el('button', 'mq-slot', null, { type: 'button', 'aria-pressed': String(itemGeladeira === it.id) });
      codigos[cod] = it.id;
      b.dataset.id = it.id;
      b.dataset.usado = String(usado === it.id);
      const area = el('span', 'foto-lanche');
      // A mola cheia: dois iguais atrás e um na frente, que é o que cai.
      for (const cls of ['fundo-lanche', 'fundo-lanche dir', 'frente-lanche']) { const img = new Image(); img.alt = ''; img.className = cls; porFoto(img, so => miniatura(it.id, undefined, so)); area.appendChild(img); }
      area.insertAdjacentHTML('beforeend', MOLA);
      const tira = el('span', 'mq-tira');
      tira.append(el('b', 'mq-cod', cod), etiquetaPreco(it));   // o que se digita no teclado, ao lado do preço
      b.append(area, tira);
      b.title = `${cod} · ${it.nome}`;
      b.setAttribute('aria-label', `${cod}, ${it.nome}` + (usado === it.id ? ' (na mesa)' : tem(it.id) ? '' : `, ${precoHoje(it.id)} moedas`));
      b.onclick = () => escolherLanche(it.id);
      b.ondblclick = () => { if (tem(it.id)) entregarLanche(); };
      p.appendChild(b);
    });
    corpo.appendChild(p);
  });
  corpo.scrollTop = rolagem;
  if (focada) { const b = corpo.querySelector(`[data-id="${focada}"]`); if (b) b.focus({ preventScroll: true }); }
  // Teclado com as letras das prateleiras e os números das molas.
  const teclas = $('#mq-teclas'), letras = [...new Set(Object.keys(codigos).map(c => c[0]))];
  if (teclas.dataset.tem !== letras.join('') + col) {
    teclas.dataset.tem = letras.join('') + col;
    teclas.textContent = '';
    for (const k of [...letras, ...Array.from({ length: col }, (_, i) => String(i + 1)), 'C']) {
      const b = teclas.appendChild(el('button', /\d/.test(k) ? 'num' : '', k, { type: 'button' }));
      b.onclick = () => teclarMaquina(k);
    }
    const c = teclas.lastChild;
    c.className = 'limpa';
    c.textContent = '×';
    c.setAttribute('aria-label', 'Limpar');
    c.onclick = () => teclarMaquina('');
  }
  $('#mq-tirar').hidden = !usado;
  renderVisor();
}
function renderVisor(aviso) {
  const visor = $('#mq-visor'), acao = $('#mq-acao'), it = ITEM[itemGeladeira];
  visor.textContent = '';
  if (!it) {
    visor.append(Object.assign(el('div', 'cod'), { textContent: codigoMaquina ? codigoMaquina + '_' : '_ _' }), el('b', '', aviso || 'Escolha um lanche'),
      el('p', '', aviso ? 'Confira a letra e o número na etiqueta.' : 'Clique nele ou digite o código. Seu personagem leva para a mesa; depois, clique no lanche para comer ou beber.'));
    acao.hidden = true;
    return;
  }
  const meu = tem(it.id), preco = precoHoje(it.id), cod = el('div', 'cod'), desc = descontoHoje(it.id);
  cod.append(Object.keys(codigos).find(c => codigos[c] === it.id) || '', etiquetaPreco(it));
  visor.append(cod, el('b', '', it.nome), el('p', '', it.desc || ''));
  if (it.efeito) visor.appendChild(el('p', 'ef', 'Efeito no próximo pomodoro: ' + EFEITOS[it.efeito].toLowerCase()));
  if (!meu && desc) visor.appendChild(el('p', 'ef', `Hoje com ${desc}% de desconto (era ${precoDe(it.id)})`));
  acao.hidden = false;
  acao.textContent = '';
  acao.disabled = false;
  if (meu) acao.textContent = 'Pegar';
  else if (preco > moedas()) { acao.textContent = `Faltam ${preco - moedas()} moedas`; acao.disabled = true; acao.title = `Mais ${preco - moedas()} min de foco`; }
  else acao.append('Comprar ', el('i', 'moeda'), String(preco));
}
function escolherLanche(id) {
  itemGeladeira = id;
  codigoMaquina = '';
  for (const b of document.querySelectorAll('.mq-slot')) b.setAttribute('aria-pressed', String(b.dataset.id === id));
  renderVisor();
}
function teclarMaquina(k) {
  tocar('marca');
  itemGeladeira = '';
  codigoMaquina = !k ? '' : /\d/.test(k) ? (codigoMaquina ? codigoMaquina[0] + k : '') : k;
  if (codigoMaquina.length === 2) {
    const id = codigos[codigoMaquina];
    if (id) {
      escolherLanche(id);
      const b = document.querySelector(`.mq-slot[data-id="${id}"]`);
      if (b) b.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      return;
    }
    codigoMaquina = '';
    escolherLanche('');
    return void renderVisor('Vazio');
  }
  for (const b of document.querySelectorAll('.mq-slot')) b.setAttribute('aria-pressed', 'false');
  renderVisor();
}
// A mola gira, o lanche cai na gaveta e o personagem leva para a mesa.
async function entregarLanche() {
  const it = ITEM[itemGeladeira], maq = modalGeladeira.querySelector('.maquina');
  if (!it || maq.dataset.ocupada === 'true') return;
  maq.dataset.ocupada = 'true';
  try {
    if (!tem(it.id) && !(await comprar(it.id, it.nome))) return;
    const slot = document.querySelector(`.mq-slot[data-id="${it.id}"]`), saida = $('#mq-saida');
    if (slot && !modalGeladeira.hidden && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
      slot.scrollIntoView({ block: 'nearest' });
      const foto = slot.querySelector('.frente-lanche'), a = foto.getBoundingClientRect(), m = maq.getBoundingClientRect(), g = saida.getBoundingClientRect();
      const img = new Image();
      img.src = foto.src; img.alt = ''; img.className = 'mq-caindo';
      Object.assign(img.style, { left: a.left - m.left + 'px', top: a.top - m.top + 'px', width: a.width + 'px', height: a.height + 'px' });
      slot.classList.add('girando');
      tocar('giro');
      foto.style.visibility = 'hidden';
      maq.appendChild(img);
      const dy = g.top + g.height / 2 - (a.top + a.height / 2), dx = (g.left + g.width / 2 - (a.left + a.width / 2)) * 0.35;
      const anim = img.animate([
        { transform: 'none', easing: 'ease-in-out' },
        { transform: 'translateY(4px) scale(1.18)', offset: 0.45, easing: 'cubic-bezier(.5,0,.9,.6)' },
        { transform: `translate(${dx}px,${dy}px) rotate(70deg) scale(.8)`, offset: 0.8, easing: 'ease-out' },
        { transform: `translate(${dx}px,${dy - 14}px) rotate(82deg) scale(.8)`, offset: 0.89, easing: 'ease-in' },
        { transform: `translate(${dx}px,${dy}px) rotate(90deg) scale(.8)` }
      ], { duration: 1500, fill: 'forwards' });
      setTimeout(() => { saida.classList.add('aberta'); }, 1050);
      setTimeout(() => tocar('tac'), 1200);
      // Aba escondida não anima: o relógio garante a entrega.
      await Promise.race([anim.finished.catch(() => {}), new Promise(r => setTimeout(r, 1900))]);
      await new Promise(r => setTimeout(r, 350));
      img.remove();
      foto.style.visibility = '';
      slot.classList.remove('girando');
      saida.classList.remove('aberta');
    }
    if (!modalGeladeira.hidden) pegarSnack(it.id);
  } finally { maq.dataset.ocupada = 'false'; }
}
$('#mq-acao').onclick = () => entregarLanche();
$('#mq-tirar').onclick = () => pegarSnack('');
addEventListener('keydown', e => {
  if (modalGeladeira.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toUpperCase();
  if (/^[A-Z1-9]$/.test(k) && [...$('#mq-teclas').children].some(b => b.textContent === k)) teclarMaquina(k);
  else if (e.key === 'Backspace') teclarMaquina('');
});
function abrirGeladeira() {
  if (!estado.conta) return;
  $('#geladeira-titulo').textContent = 'Máquina de snacks';
  itemGeladeira = codigoMaquina = '';
  modalGeladeira.hidden = false;
  renderGeladeira();
}
function fecharGeladeira() {
  if (modalGeladeira.hidden) return;
  modalGeladeira.hidden = true;
  if (estado.at && estado.at.k === 'geladeira' && !estado.at.v) { pedido = ''; definirAt(null); }
}

// ───────────────────────── Leitor ─────────────────────────

const modalLeitor = $('#modal-leitor');
let livroVisto = '', livroSobre = '';   // escolhido com um clique · debaixo do mouse
const livroLendo = () => (estado.at && estado.at.k === 'ler' ? estado.at.v : '');
function lerLivro(id) {
  modalLeitor.hidden = true;
  pedido = '';
  if (id) definirAt({ k: 'ler', v: id, t: agora() }); else fimDaAtividade();
}
const CADEADO = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2.8 4.6V3.2a2.2 2.2 0 0 1 4.4 0v1.4" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="1.6" y="4.4" width="6.8" height="5" rx="1" fill="currentColor"/></svg>';
// Largura de cada livro na prateleira: títulos compridos pedem lombadas mais grossas.
const naLombada = l => l.titulo.split(/[:(]/)[0].trim();
const grossura = l => (naLombada(l).length > 34 ? 1.35 : naLombada(l).length > 20 ? 1.1 : 0.9);
// Assuntos em ordem, um atrás do outro, até encher a prateleira. Assunto grande continua na de baixo.
function estantes(cabe) {
  const filas = [[]];
  let usado = 0, resta = LIVROS.reduce((s, l) => s + grossura(l), 0);
  for (const [cat, nome] of CATEGORIAS_LIVRO) {
    let g = null;
    // Entre um assunto e outro, passa para a de baixo se esta já tem a sua parte: assim nenhuma sobra meio vazia.
    const total = usado + resta;
    if (usado && usado >= total / Math.ceil(total / cabe) * 0.95) { filas.push([]); usado = 0; }
    for (const l of LIVROS.filter(x => catLivro(x) === cat)) {
      const w = grossura(l);
      if (usado + w > cabe) { filas.push([]); usado = 0; g = null; }
      if (!g) filas[filas.length - 1].push(g = { nome, livros: [], larg: 0 });
      g.livros.push(l);
      g.larg += w;
      usado += w;
      resta -= w;
    }
  }
  return filas;
}
// Capa clara pede letra escura.
const capaClara = cor => { const v = parseInt(cor.slice(1), 16); return (v >> 16) * 0.3 + (v >> 8 & 255) * 0.59 + (v & 255) * 0.11 > 158; };
function lombada(l, i, lendo) {
  const meu = tem(l.id), pct = lidoPct(l.id), curto = naLombada(l), n = curto.length, desc = meu ? 0 : descontoHoje(l.id);
  const b = el('button', 'tomo', null, { type: 'button', 'aria-pressed': String(livroVisto === l.id) }), pe = el('i');
  b.dataset.id = l.id;
  b.dataset.estado = !meu ? 'bloqueado' : pct >= 100 ? 'lido' : 'tenho';
  b.dataset.lendo = String(lendo === l.id);
  b.style.setProperty('--cor', l.cor);
  b.dataset.clara = String(capaClara(l.cor));
  b.style.setProperty('--larg', grossura(l));
  b.style.setProperty('--alt', (n > 24 ? 95 : 84) + (i * 7) % 6 + '%');
  b.style.setProperty('--letrinha', n > 34 ? '11px' : n > 20 ? '12px' : '14px');
  if (!meu) pe.innerHTML = CADEADO; else pe.textContent = pct >= 100 ? '★' : pct + '%';
  b.append(el('b', '', curto), pe);
  if (desc) b.appendChild(el('em', '', `-${desc}%`));
  b.setAttribute('aria-label', `${l.titulo}, ${l.autor}, ` + (!meu ? `${precoHoje(l.id)} moedas` : pct >= 100 ? 'lido' : `${pct}% lido`));
  b.onclick = () => escolherLivro(l.id);
  b.ondblclick = () => { if (tem(l.id) && livroLendo() !== l.id) lerLivro(l.id); };
  b.onpointerenter = e => { if (e.pointerType === 'mouse') { livroSobre = l.id; fichaDoLivro(); } };
  return b;
}
function renderLeitor() {
  if (modalLeitor.hidden || !estado.conta) return;
  const corpo = $('#leitor-corpo'), lendo = livroLendo(), rolagem = corpo.scrollTop;
  const focado = corpo.contains(document.activeElement) ? document.activeElement.dataset.id : '';
  corpo.textContent = '';
  let i = 0;
  for (const fila of estantes(matchMedia('(max-width:700px)').matches ? 7 : 14.3)) {
    const prat = el('div', 'est-prat'), larg = fila.reduce((s, g) => s + g.larg, 0);
    for (const g of fila) {
      const grupo = el('div', 'est-grupo', null, { role: 'group', 'aria-label': g.nome }), linha = el('div', 'est-livros');
      grupo.style.flex = `${g.larg / larg} 1 0`;
      // Três ou mais do mesmo assunto: os últimos ficam deitados, empilhados.
      const emPe = g.livros.length >= 3 ? g.livros.slice(0, -3) : g.livros, deitados = g.livros.slice(emPe.length);
      for (const l of emPe) linha.appendChild(lombada(l, i++, lendo));
      if (deitados.length) {
        const pilha = el('div', 'est-pilha');
        pilha.style.setProperty('--larg', deitados.reduce((s, l) => s + grossura(l), 0));
        deitados.forEach((l, k) => { const b = lombada(l, i++, lendo); b.style.setProperty('--comp', [90, 96, 100][k] + '%'); pilha.appendChild(b); });
        linha.appendChild(pilha);
      }
      grupo.append(linha, el('small', 'est-placa', g.nome, { 'aria-hidden': 'true' }));
      prat.appendChild(grupo);
    }
    corpo.appendChild(prat);
  }
  corpo.scrollTop = rolagem;
  if (focado) { const b = corpo.querySelector(`[data-id="${focado}"]`); if (b) b.focus({ preventScroll: true }); }
  fichaDoLivro();
}
function escolherLivro(id) {
  livroVisto = id;
  for (const b of document.querySelectorAll('.tomo')) b.setAttribute('aria-pressed', String(b.dataset.id === id));
  fichaDoLivro();
}
// Ficha embaixo da estante: título, resumo, preço e o humor (ou a reação) que o livro libera.
function fichaDoLivro() {
  const caixa = $('#leitor-detalhe'), l = LIVRO[livroSobre || livroVisto];
  caixa.textContent = '';
  if (!l) {
    caixa.appendChild(el('p', 'vazio', 'Passe o mouse nos livros para ver do que se trata e clique em um para escolher. A leitura só avança durante as pausas: cada livro leva uns 40 minutos de pausa.'));
    return;
  }
  const meu = tem(l.id), pct = lidoPct(l.id), preco = precoHoje(l.id), desc = descontoHoje(l.id), pr = PREMIO[l.id], lendo = livroLendo() === l.id;
  const capa = el('span', 'capa'), txt = el('div'), lado = el('div', 'ficha-lado'), b = el('button', 'botao principal', null, { type: 'button' });
  capa.style.setProperty('--cor', l.cor);
  txt.append(el('b', '', l.titulo), el('small', '', l.autor), el('p', '', l.desc || ''));
  if (pr) txt.appendChild(el('small', 'premio-livro', `${pct >= 100 ? '★ Liberou' : '★ Ao terminar, libera'} ${pr.tipo === 'humor' ? 'o humor' : 'a reação'} ${pr.nome}`));
  if (meu) {
    const barra = el('div', 'barra'), cheio = el('i');
    cheio.style.width = pct + '%';
    barra.appendChild(cheio);
    txt.appendChild(barra);
    lado.appendChild(el('span', 'ficha-preco', pct >= 100 ? 'Lido' : pct + '%'));
    b.textContent = lendo ? 'Parar de ler' : pct >= 100 ? 'Ler de novo' : 'Ler';
    b.onclick = () => lerLivro(lendo ? '' : l.id);
  } else {
    const p = el('span', 'ficha-preco');
    if (desc) p.append(el('em', 'promo-tag', `-${desc}%`), el('s', '', String(precoDe(l.id))));
    p.append(el('i', 'moeda'), String(preco));
    lado.appendChild(p);
    const falta = preco - moedas();
    if (falta > 0) { b.textContent = `Faltam ${falta} moedas`; b.disabled = true; b.title = `Mais ${falta} min de foco`; }
    else {
      b.textContent = 'Desbloquear';
      b.onclick = async () => { b.disabled = true; livroVisto = l.id; if (await comprar(l.id, l.titulo)) renderLeitor(); else b.disabled = false; };
    }
  }
  lado.appendChild(b);
  caixa.append(capa, txt, lado);
}
// Fora da estante vale o livro clicado; sem nenhum clicado, fica o último apontado.
$('#leitor-corpo').onpointerleave = () => { if (livroVisto && livroSobre) { livroSobre = ''; fichaDoLivro(); } };
matchMedia('(max-width:700px)').addEventListener('change', () => renderLeitor());
function abrirLeitor() {
  livroVisto = livroLendo();
  livroSobre = '';
  modalLeitor.hidden = false;
  renderLeitor();
}

// ───────────────────────── Conta e estatísticas ─────────────────────────

function tempoLongo(ms) {
  const min = Math.floor(ms / 60000), h = Math.floor(min / 60);
  return h ? `${h}h ${String(min % 60).padStart(2, '0')}min` : `${min} min`;
}
// Livro de estatísticas: foco de hoje e de uma semana do calendário (segunda a domingo), em barras.
const DIAS_SEMANA = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'], MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const chaveDia = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
let livroChave = '', livroVolta = 0;   // livroVolta: quantas semanas para trás está o gráfico
// Segunda-feira da semana que está "volta" semanas antes da atual.
function segundaDe(volta) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - (d.getDay() + 6) % 7 - volta * 7);
  return d;
}
// Até onde dá para voltar: a semana do dia mais antigo guardado.
function livroLimite() {
  const antigo = Object.keys(estado.conta.dias).sort()[0];
  if (!antigo) return 0;
  const [a, m, d] = antigo.split('-').map(Number);
  return Math.max(0, Math.round((segundaDe(0) - new Date(a, m - 1, d, 12)) / 86400000 / 7 + 0.4999));
}
// Sequência: dias seguidos com pelo menos 5 min de foco. Cada semana (segunda a domingo) perdoa um dia
// em branco, e o dia de hoje só quebra a sequência depois que acabar.
const MIN_DIA = 5 * 60000;
function sequenciaDias(c) {
  const hoje = hojeTexto(), vale = k => (c.dias[k] || 0) + (k === hoje ? pend.ms : 0) >= MIN_DIA;
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  const feitoHoje = vale(hoje);
  if (!feitoHoje) d.setDate(d.getDate() - 1);
  let n = 0, semFolga = '', folgaAgora = false;
  const estaSemana = chaveDia(segundaDe(0));
  for (let i = 0, espera = false; i < 182; i++) {
    const k = chaveDia(d);
    if (vale(k)) { n++; if (espera && semFolga === estaSemana) folgaAgora = true; espera = false; }
    else {
      const seg = new Date(d);
      seg.setDate(seg.getDate() - (seg.getDay() + 6) % 7);
      const sem = chaveDia(seg);
      if (sem === semFolga) break;   // a folga dessa semana já foi usada
      semFolga = sem;
      espera = true;
    }
    d.setDate(d.getDate() - 1);
  }
  return { n, feitoHoje, folgaAgora: n > 0 && folgaAgora };
}
let conqOcupado = false;
const extraConq = c => ({ seq: sequenciaDias(c).n, hojeMs: c.dias[hojeTexto()] || 0 });
function conferirConquistas() {
  const c = estado.conta;
  if (!c || !c.char || conqOcupado) return;
  const x = extraConq(c), novas = CONQUISTAS.filter(q => { if (c.conq[q.id]) return false; const [tem, precisa] = q.p(c, x); return tem >= precisa; });
  if (!novas.length) return;
  conqOcupado = true;
  const total = novas.reduce((s, q) => s + q.moedas, 0);
  festejarMoedas(total);
  toast(novas.length === 1 ? `Conquista: ${novas[0].nome}! +${total} moedas` : `${novas.length} conquistas novas! +${total} moedas`);
  tocar('marca');
  livroChaveConq = '';
  mutarConta(k => { for (const q of novas) if (!k.conq[q.id]) { k.conq[q.id] = 1; k.bonus += q.moedas; } }).then(() => { conqOcupado = false; });
}
let livroChaveConq = '', livroAba = 'foco';
function renderConquistas() {
  const c = estado.conta, x = extraConq(c), feitas = CONQUISTAS.filter(q => c.conq[q.id]).length;
  $('#aba-conq-n').textContent = `${feitas}/${CONQUISTAS.length}`;
  const dados = CONQUISTAS.map(q => { const [tem, precisa] = q.p(c, x); return { q, ok: !!c.conq[q.id], tem: Math.min(tem, precisa), precisa }; });
  const chave = dados.map(d => d.q.id + d.ok + d.tem).join('|');
  if (chave === livroChaveConq) return;
  livroChaveConq = chave;
  const ul = $('#livro-conq');
  ul.textContent = '';
  for (const d of dados) {
    const li = el('li', d.ok ? 'ok' : ''), txt = el('span'), barra = el('i');
    barra.style.width = Math.round(d.tem / d.precisa * 100) + '%';
    txt.append(el('b', '', d.q.nome), el('small', '', d.ok ? d.q.desc : `${d.q.desc} ${String(d.tem).replace('.', ',')}/${d.precisa}`), el('u', '', null));
    txt.lastChild.appendChild(barra);
    li.append(el('em', '', d.ok ? '✓' : '★'), txt, el('strong', '', `+${d.q.moedas}`));
    ul.appendChild(li);
  }
}
function abaLivro(qual) {
  livroAba = qual;
  $('#aba-foco').setAttribute('aria-pressed', String(qual === 'foco'));
  $('#aba-conq').setAttribute('aria-pressed', String(qual === 'conq'));
  $('#livro-foco').hidden = qual !== 'foco';
  $('#livro-conq').hidden = qual !== 'conq';
  livroChave = '';
  renderLivroStats();
}
// Aviso único quando o foco do dia alcança a meta (só se a pessoa viu o dia abaixo dela nesta visita).
let metaAbaixo = false;
function conferirMeta() {
  const c = estado.conta;
  if (!c) return;
  const bateu = (c.dias[hojeTexto()] || 0) + pend.ms >= c.meta * 60000;
  if (bateu && metaAbaixo) { toast(`Meta do dia batida: ${tempoLongo(c.meta * 60000)} de foco!`); tocar('marca'); }
  metaAbaixo = !bateu;
}
function mudarMeta(d) {
  if (!estado.conta) return;
  livroChave = '';
  mutarConta(c => { c.meta = metaValida(c.meta + d * META_PASSO); });
  metaAbaixo = false;
  conferirMeta();
  renderLivroStats();
}
function renderLivroStats() {
  const p = $('#painel-livro'), c = estado.conta;
  $('#btn-livro').hidden = !estado.usuario || !c;
  if (c) conferirConquistas();
  if (p.hidden || !c) return;
  renderConquistas();
  if (livroAba !== 'foco') return;
  const dia = hojeTexto(), limite = livroLimite(), dados = [];
  livroVolta = Math.min(livroVolta, limite);
  const seg = segundaDe(livroVolta);
  for (let i = 0; i < 7; i++) {
    const d = new Date(seg);
    d.setDate(seg.getDate() + i);
    const k = chaveDia(d);
    dados.push({ k, d, nome: DIAS_SEMANA[i], ms: (c.dias[k] || 0) + (k === dia ? pend.ms : 0), hoje: k === dia, futuro: k > dia });
  }
  const semana = dados.reduce((s, d) => s + d.ms, 0), dom = dados[6].d;
  const msHoje = (c.dias[dia] || 0) + pend.ms, msMeta = c.meta * 60000, seq = sequenciaDias(c);
  $('#livro-hoje').textContent = tempoLongo(msHoje);
  $('#livro-seq-n').textContent = seq.n === 1 ? '1 dia seguido' : `${seq.n} dias seguidos`;
  $('#livro-seq').dataset.estado = seq.n ? (seq.feitoHoje ? 'acesa' : 'espera') : 'apagada';
  $('#livro-seq-dica').textContent = !seq.n ? 'Foque 5 min hoje para começar uma sequência.'
    : !seq.feitoHoje ? 'Foque 5 min hoje para não perder.'
    : seq.folgaAgora ? 'A folga desta semana já foi usada.' : 'Um dia de folga por semana não quebra.';
  $('#meta-valor').textContent = tempoLongo(msMeta);
  $('#meta-menos').disabled = c.meta <= META_MIN;
  $('#meta-mais').disabled = c.meta >= META_MAX;
  $('#meta-barra').style.width = Math.min(100, msHoje / msMeta * 100).toFixed(1) + '%';
  $('#livro-meta').dataset.batida = String(msHoje >= msMeta);
  $('#meta-texto').textContent = msHoje >= msMeta ? `Meta batida! ${tempoLongo(msHoje)} de foco hoje.` : `${tempoLongo(msHoje)} de ${tempoLongo(msMeta)} · faltam ${tempoLongo(Math.ceil((msMeta - msHoje) / 60000) * 60000)}`;
  $('#livro-semana').textContent = tempoLongo(semana);
  $('#livro-semana-rotulo').textContent = livroVolta === 0 ? 'Esta semana' : livroVolta === 1 ? 'Semana passada' : 'Na semana';
  $('#livro-periodo').textContent = seg.getMonth() === dom.getMonth() ? `${seg.getDate()} a ${dom.getDate()} de ${MESES[dom.getMonth()]}` : `${seg.getDate()} de ${MESES[seg.getMonth()]} a ${dom.getDate()} de ${MESES[dom.getMonth()]}`;
  $('#livro-antes').disabled = livroVolta >= limite;
  $('#livro-depois').disabled = livroVolta <= 0;
  // Só redesenha as barras quando algum minuto muda, para a animação não recomeçar a cada segundo.
  const chave = dados.map(d => d.k + Math.floor(d.ms / 60000)).join('|') + '|' + c.meta;
  if (chave === livroChave) return;
  livroChave = chave;
  const g = $('#livro-barras'), teto = Math.max(...dados.map(d => d.ms), msMeta, 60000);
  g.textContent = '';
  // Linha tracejada na altura da meta diária.
  const linhaMeta = el('div', 'linha-meta', null, { title: 'Meta diária: ' + tempoLongo(msMeta) });
  linhaMeta.style.bottom = Math.round(msMeta / teto * 96) + 'px';
  g.appendChild(linhaMeta);
  for (const d of dados) {
    const col = el('div', 'col' + (d.hoje ? ' hoje' : '') + (d.futuro ? ' futuro' : '') + (d.ms >= msMeta ? ' meta' : ''), null, { title: `${d.nome}, dia ${d.d.getDate()}: ${tempoLongo(d.ms)}` });
    const min = Math.floor(d.ms / 60000);
    col.append(el('small', '', d.ms ? (min >= 60 ? `${Math.floor(min / 60)}h${String(min % 60).padStart(2, '0')}` : `${min}m`) : ''), el('i'), el('span', '', d.nome));
    col.children[1].style.height = (d.ms ? Math.max(4, Math.round(d.ms / teto * 96)) : 0) + 'px';   // a área das barras tem 96 px
    g.appendChild(col);
  }
  const v = $('#livro-vazio');
  v.hidden = semana > 0;
  v.textContent = livroVolta === 0 ? 'Termine um pomodoro para a primeira barra subir.' : 'Nenhum foco registrado nessa semana.';
}
function abrirLivroStats(abre) {
  $('#painel-livro').hidden = !abre;
  $('#btn-livro').setAttribute('aria-expanded', String(abre));
  if (abre) { livroChave = livroChaveConq = ''; livroVolta = 0; $('#painel-conta').hidden = true; $('#btn-conta').setAttribute('aria-expanded', 'false'); abrirPessoas(false); renderLivroStats(); }
}
function renderStats() {
  renderLivroStats();
  const p = $('#painel-conta'), c = estado.conta;
  if (p.hidden || !c) return;
  const dia = hojeTexto(), hoje = c.hoje.d === dia ? c.hoje : { p: 0, ms: 0 };
  const lidos = LIVROS.filter(l => lidoMs(l.id) >= MS_LIVRO).length;
  const login = estado.usuario.usuario;
  $('#conta-nome').textContent = (login ? (c.nome && c.nome !== login ? `${c.nome} · @${login}` : '@' + login) : estado.usuario.nome || c.nome) + (estado.backend.tipo === 'local' ? ' · modo local' : '');
  const dl = $('#conta-stats');
  dl.textContent = '';
  const linhas = [
    ['Moedas', String(moedas())],
    ['Pomodoros concluídos', String(c.pomos + pend.pomos)],
    ['Tempo de foco', tempoLongo(c.focoMs + pend.ms)],
    ['Hoje', `${hoje.p + pend.pomos} pomodoro${hoje.p + pend.pomos === 1 ? '' : 's'} · ${tempoLongo(hoje.ms + pend.ms)}`],
    ['Recompensas', `${Object.keys(c.inv).filter(k => (ITEM[k] || LIVRO[k]) && !(ITEM[k] && ITEM[k].brinde)).length} de ${TOTAL_RECOMPENSAS}`],
    ['Livros lidos', `${lidos} de ${LIVROS.length}`]
  ];
  for (const [k, v] of linhas) dl.append(el('dt', '', k), el('dd', '', v));
}
function renderConta() {
  const c = estado.conta;
  $('#btn-conta').hidden = !estado.usuario || !c;
  if (metaAberta) renderMetas();
  if (!c) { renderPresente(); return; }
  renderPresente();
  if (!$('#modal-promo').hidden) renderPromos();
  const m = String(moedas());
  $('#moedas').textContent = m;
  document.querySelectorAll('[data-moedas]').forEach(e => { e.textContent = m; });
  $('#usuario-nome').textContent = c.nome;
  renderStats();
  renderTarefas();
  renderGuarda();
  renderGeladeira();
  renderLeitor();
}
$('#btn-livro').onclick = () => abrirLivroStats($('#painel-livro').hidden);
$('#aba-foco').onclick = () => abaLivro('foco');
$('#aba-conq').onclick = () => abaLivro('conq');
$('#meta-menos').onclick = () => mudarMeta(-1);
$('#meta-mais').onclick = () => mudarMeta(1);
$('#livro-antes').onclick = () => { livroVolta++; renderLivroStats(); };
$('#livro-depois').onclick = () => { livroVolta = Math.max(0, livroVolta - 1); renderLivroStats(); };
$('#btn-conta').onclick = () => {
  const p = $('#painel-conta');
  p.hidden = !p.hidden;
  if (!p.hidden) abrirLivroStats(false);
  $('#btn-conta').setAttribute('aria-expanded', String(!p.hidden));
  renderStats();
};
addEventListener('pointerdown', e => {
  if (!$('#painel-livro').hidden && !e.target.closest('#painel-livro,#btn-livro')) abrirLivroStats(false);
  if (!$('#painel-conta').hidden && !e.target.closest('#painel-conta,#btn-conta')) { $('#painel-conta').hidden = true; $('#btn-conta').setAttribute('aria-expanded', 'false'); }
  if (!menuPasseio.hidden && !e.target.closest('#menu-passeio,#doca')) fecharMenuPasseio();
  if (!menuPet.hidden && !e.target.closest('#menu-pet,#doca')) fecharMenuPet();
  if (!menuDiv.hidden && !e.target.closest('#menu-div,#doca')) fecharMenuDiv();
  if (!menuTelao.hidden && !e.target.closest('#menu-telao,#doca')) fecharMenuTelao();
  if (!menuRadio.hidden && !e.target.closest('#menu-radio,#doca')) fecharMenuRadio();
  if (!menuHumor.hidden && !e.target.closest('#menu-humor,#doca')) fecharMenuHumor();
  if (!menuReagir.hidden && !e.target.closest('#menu-reagir,#doca')) fecharMenuReagir();
});
// Instalar como aplicativo: o navegador avisa quando dá (Chrome, Edge); no iPhone é pelo menu Compartilhar.
let pedidoInstalar = null;
const jaInstalado = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const ehIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const btnInstalar = $('#btn-instalar');
btnInstalar.hidden = jaInstalado() || !ehIOS;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); pedidoInstalar = e; btnInstalar.hidden = jaInstalado(); });
addEventListener('appinstalled', () => { pedidoInstalar = null; btnInstalar.hidden = true; toast('Pomotopia instalada!'); });
btnInstalar.onclick = () => {
  if (!pedidoInstalar) return void toast('No iPhone ou iPad: toque em Compartilhar e depois em “Adicionar à Tela de Início”.');
  pedidoInstalar.prompt();
  pedidoInstalar.userChoice.then(() => { pedidoInstalar = null; btnInstalar.hidden = true; }, () => {});
};
$('#btn-moedas-teste').onclick = () => mutarConta(c => { c.bonus += 100; });

// ───────────────────────── Tarefas ─────────────────────────

const BONUS_TAREFA = 5;   // moedas por tarefa concluída (uma vez por tarefa)
let tarefasVistas = '';
// O pomodoro que acabou de ser concluído entra na conta da tarefa em foco.
function contarPomoNaTarefa() {
  if (!tarefaEmFoco()) return;
  mutarConta(c => { const a = c.tarefas.find(x => x.id === c.tf); if (a && !a.ok) a.n = Math.min(999, (a.n || 0) + 1); });
}
function focarTarefa(id) {
  if (!estado.conta) return;
  mutarConta(c => { c.tf = c.tf === id ? '' : id; });
  publicarAssento(true);
}
// Ordem das tarefas: arrastar pela alça (mouse ou dedo) ou, com a alça em foco, setas para cima e para baixo.
let arrastandoTarefa = false;
function reordenarTarefas(ids, focar) {
  mutarConta(k => {
    const pos = new Map(ids.map((id, i) => [id, i]));
    k.tarefas.sort((a, b) => (pos.has(a.id) ? pos.get(a.id) : 999) - (pos.has(b.id) ? pos.get(b.id) : 999));
  });
  if (focar) { const li = [...$('#tarefas-lista').children].find(x => x.dataset.id === focar); if (li) li.querySelector('.pega').focus(); }
}
function alcaDeTarefa(li, t) {
  const pega = el('button', 'pega', '⠿', { type: 'button', 'aria-label': 'Mover a tarefa: ' + t.txt + '. Arraste, ou use as setas para cima e para baixo.', title: 'Arraste para mudar a ordem' });
  const ul = $('#tarefas-lista'), ordem = () => [...ul.children].map(x => x.dataset.id);
  pega.onpointerdown = e => {
    if (e.button > 0) return;
    e.preventDefault();
    arrastandoTarefa = true;
    li.classList.add('arrastando');
    const antes = ordem().join();
    // Os eventos são ouvidos na janela: a linha muda de lugar na lista durante o arrasto, e isso soltaria uma captura na alça.
    const mover = m => {
      if (m.pointerId !== e.pointerId) return;
      // Rola a lista quando o dedo chega na borda e troca de lugar com a linha que estiver embaixo do ponteiro.
      const caixa = ul.getBoundingClientRect();
      if (m.clientY < caixa.top + 18) ul.scrollTop -= 10; else if (m.clientY > caixa.bottom - 18) ul.scrollTop += 10;
      for (const outro of ul.children) {
        if (outro === li) continue;
        const r = outro.getBoundingClientRect();
        if (m.clientY < r.top || m.clientY > r.bottom) continue;
        const depois = !!(li.compareDocumentPosition(outro) & Node.DOCUMENT_POSITION_FOLLOWING);
        if (depois ? m.clientY > r.top + r.height * 0.35 : m.clientY < r.bottom - r.height * 0.35) ul.insertBefore(li, depois ? outro.nextSibling : outro);
        break;
      }
    };
    const soltar = m => {
      if (m.pointerId !== e.pointerId) return;
      removeEventListener('pointermove', mover); removeEventListener('pointerup', soltar); removeEventListener('pointercancel', soltar);
      li.classList.remove('arrastando');
      arrastandoTarefa = false;
      if (ordem().join() !== antes) reordenarTarefas(ordem()); else renderTarefas();
    };
    addEventListener('pointermove', mover); addEventListener('pointerup', soltar); addEventListener('pointercancel', soltar);
  };
  pega.onkeydown = e => {
    const d = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
    if (!d) return;
    e.preventDefault();
    const ids = ordem(), i = ids.indexOf(t.id), j = i + d;
    if (j < 0 || j >= ids.length) return;
    ids.splice(i, 1); ids.splice(j, 0, t.id);
    reordenarTarefas(ids, t.id);
  };
  return pega;
}
function renderTarefas() {
  const c = estado.conta;
  if (!c || arrastandoTarefa) return;
  const assinatura = JSON.stringify(c.tarefas) + c.tf + (estado.meu >= 0);
  if (assinatura === tarefasVistas) return;
  tarefasVistas = assinatura;
  const emFoco = tarefaEmFoco(), linha = $('#tarefa-foco'), abertas = c.tarefas.some(a => !a.ok);
  linha.hidden = !emFoco && !abertas;
  linha.classList.toggle('vazia', !emFoco);
  linha.lastChild.textContent = emFoco ? emFoco.txt : 'Escolher a tarefa do foco';
  linha.title = emFoco ? 'Tarefa em foco (os colegas veem embaixo do seu nome). Clique para trocar.' : 'Escolha em qual tarefa você vai focar';
  const ul = $('#tarefas-lista');
  ul.textContent = '';
  let feitas = 0;
  for (const t of c.tarefas) {
    if (t.ok) feitas++;
    const li = el('li', t.ok ? 'feita' : ''), rot = el('label'), cx = el('input', '', null, { type: 'checkbox' });
    cx.checked = t.ok;
    cx.onchange = () => {
      if (cx.checked && !t.p) toast(`Tarefa concluída: +${BONUS_TAREFA} moedas!`);
      // Todo mundo vê um check subir em cima de quem concluiu.
      if (cx.checked && estado.meu >= 0) { estado.re = { k: 'feito', t: agora() }; publicarAssento(true); }
      mutarConta(k => {
        const a = k.tarefas.find(x => x.id === t.id);
        if (!a) return;
        a.ok = cx.checked;
        if (a.ok && !a.p) { a.p = true; k.bonus += BONUS_TAREFA; k.feitas = (k.feitas || 0) + 1; }
        if (a.ok && k.tf === a.id) k.tf = '';
      });
      publicarAssento();
    };
    rot.append(cx, el('span', '', t.txt));
    if (t.n) rot.appendChild(el('small', 'pomos', String(t.n), { title: `${t.n} pomodoro${t.n === 1 ? '' : 's'} nesta tarefa` }));
    const naMira = !t.ok && c.tf === t.id;
    li.classList.toggle('em-foco', naMira);
    const alvo = el('button', 'alvo', '◎', { 'aria-label': (naMira ? 'Tirar do foco: ' : 'Focar nesta tarefa: ') + t.txt, 'aria-pressed': String(naMira), title: naMira ? 'Tirar do foco' : 'Focar nesta tarefa: ela aparece no timer e embaixo do seu nome' });
    alvo.hidden = t.ok;
    alvo.onclick = () => focarTarefa(t.id);
    const x = el('button', 'x', '×', { 'aria-label': 'Remover tarefa: ' + t.txt });
    x.onclick = () => { mutarConta(k => { k.tarefas = k.tarefas.filter(a => a.id !== t.id); if (k.tf === t.id) k.tf = ''; }); publicarAssento(); };
    li.dataset.id = t.id;
    li.append(alcaDeTarefa(li, t), rot, alvo, x);
    ul.appendChild(li);
  }
  $('#tarefas-vazio').hidden = c.tarefas.length > 0;
  $('#tarefas-conta').textContent = c.tarefas.length ? `${feitas}/${c.tarefas.length}` : '';
  $('#tarefas-limpar').hidden = !feitas;
}
$('#tarefas-form').onsubmit = e => {
  e.preventDefault();
  const inp = $('#tarefa-nova'), txt = inp.value.trim().slice(0, 80).replace(MEIO_EMOJI, '');
  if (!txt || !estado.conta) return;
  if (estado.conta.tarefas.length >= 40) return void toast('A lista comporta até 40 tarefas. Limpe as concluídas.');
  inp.value = '';
  const nova = { id: idCurto(), txt, ok: false };
  mutarConta(c => { if (c.tarefas.length < 40 && !c.tarefas.some(a => a.id === nova.id)) c.tarefas.push(Object.assign({}, nova)); });
};
$('#tarefas-limpar').onclick = () => mutarConta(c => { c.tarefas = c.tarefas.filter(a => !a.ok); });
// A linha do timer leva até a lista, para escolher ou trocar a tarefa em foco.
$('#tarefa-foco').onclick = () => {
  if ($('#painel-tarefas').dataset.aberto !== 'true') $('#tarefas-cabecalho').click();
  const b = $('#tarefas-lista .alvo:not([hidden])');
  if (b) b.focus();
};

// ───────────────────────── Chat ─────────────────────────

const painelChat = $('#painel-chat');
let chatVisto = null, chatAssinatura = '', chatNovas = 0, chatEscolha = '';
function renderSelo() {
  $('#chat-novas').hidden = !chatNovas;
  $('#chat-novas').textContent = String(chatNovas);
}
function novaMensagem(m) {
  if (agora() - m.t > 20000) return;
  for (let i = 0; i < 4; i++) {
    const o = estado.sala.seats[i];
    if (o && o.uid === m.u && bonecos[i]) mostrarBalao(i, m.x);
  }
  if (m.u === uid()) return;
  if (estado.somChat) tocar('msg', true);
  if (painelChat.dataset.aberto !== 'true') { chatNovas++; renderSelo(); }
}
// Cada mensagem expira 30 minutos depois de enviada.
const corteChat = t => t - 1800000;
let chatFaxina = 0;
function limparChat(t) {
  const corte = corteChat(t), s = estado.sala;
  if (!s.chat.some(m => m.t < corte)) return;
  renderChat();   // some da tela na hora; no documento da sala, uma faxina por minuto no máximo
  if (!salaCarregada || !estado.usuario || Math.abs(t - chatFaxina) < 60000) return;
  chatFaxina = t;
  mutar((k, agoraK) => { const c = corteChat(agoraK); k.chat = k.chat.filter(m => m.t >= c); return k; });
}
function renderChat() {
  const lista = $('#chat-lista'), corte = corteChat(agora());
  const s = { chat: estado.sala.chat.filter(m => m.t >= corte) };
  const eu = uid();
  const assinatura = chatEscolha + '|' + s.chat.map(m => m.i + ':' + m.r.map(r => r.u + r.k).join('+')).join(',');
  if (assinatura !== chatAssinatura) {
    const noFim = lista.scrollHeight - lista.scrollTop - lista.clientHeight < 40;
    const ids = s.chat.map(m => m.i).join(','), mudouLista = ids !== lista.dataset.ids;
    lista.dataset.ids = ids;
    chatAssinatura = assinatura;
    lista.textContent = '';
    for (const m of s.chat) {
      const linha = el('div', 'msg' + (m.u === eu ? ' minha' : ''));
      const corpo = el('div', 'msg-corpo');
      corpo.append(el('b', '', m.n || 'Alguém'), m.x);
      const mais = el('button', 'msg-reagir', '☺');
      mais.type = 'button';
      mais.title = 'Reagir';
      mais.setAttribute('aria-label', 'Reagir à mensagem de ' + (m.n || 'alguém'));
      mais.setAttribute('aria-expanded', String(chatEscolha === m.i));
      mais.onclick = () => { chatEscolha = chatEscolha === m.i ? '' : m.i; renderChat(); };
      linha.append(corpo, mais);
      if (chatEscolha === m.i) {
        const opcoes = el('div', 'msg-opcoes');
        for (const k of Object.keys(RE_CHAT)) {
          const b = el('button', '', RE_CHAT[k][0]);
          b.type = 'button';
          b.title = RE_CHAT[k][1];
          b.setAttribute('aria-label', RE_CHAT[k][1]);
          b.onclick = () => reagirMsg(m.i, k);
          opcoes.appendChild(b);
        }
        linha.appendChild(opcoes);
      }
      // Uma etiqueta por reação, com o nome de quem reagiu.
      const res = el('div', 'msg-res');
      for (const k of Object.keys(RE_CHAT)) {
        const quem = m.r.filter(r => r.k === k);
        if (!quem.length) continue;
        const nomes = quem.map(r => (r.u === eu ? 'Você' : r.n || 'Alguém'));
        const b = el('button', 're-chip' + (quem.some(r => r.u === eu) ? ' minha' : ''));
        b.type = 'button';
        b.append(el('span', '', RE_CHAT[k][0]), nomes.slice(0, 3).join(', ') + (nomes.length > 3 ? ' +' + (nomes.length - 3) : ''));
        b.title = RE_CHAT[k][1] + ': ' + nomes.join(', ');
        b.onclick = () => reagirMsg(m.i, k);
        res.appendChild(b);
      }
      if (res.firstChild) linha.appendChild(res);
      lista.appendChild(linha);
    }
    if (mudouLista || noFim) lista.scrollTop = lista.scrollHeight;
    $('#chat-vazio').hidden = s.chat.length > 0;
  }
  if (!salaCarregada) return;
  if (chatVisto === null) { chatVisto = new Set(s.chat.map(m => m.i)); return; }
  for (const m of s.chat) if (!chatVisto.has(m.i)) { chatVisto.add(m.i); novaMensagem(m); }
}
// Uma reação por pessoa em cada mensagem: clicar na mesma tira, clicar em outra troca.
function reagirMsg(id, k) {
  if (!estado.usuario || !estado.conta) return;
  const eu = uid(), n = estado.conta.nome, m0 = estado.sala.chat.find(m => m.i === id);
  if (!m0) return;
  const por = !m0.r.some(r => r.u === eu && r.k === k);
  chatEscolha = '';
  mutar(s => {
    const m = s.chat.find(x => x.i === id);
    if (!m) return undefined;
    m.r = m.r.filter(r => r.u !== eu);
    if (por && m.r.length < 12) m.r.push({ u: eu, n, k });
    return s;
  });
  renderChat();
}
$('#chat-texto').addEventListener('input', e => avisarDigitando(!!e.target.value.trim()));
$('#chat-texto').addEventListener('blur', () => avisarDigitando(false));
$('#chat-form').onsubmit = e => {
  e.preventDefault();
  const inp = $('#chat-texto'), x = inp.value.trim().slice(0, 140).replace(MEIO_EMOJI, '');
  if (!x || !estado.usuario || !estado.conta) return;
  inp.value = '';
  const m = { i: idCurto(), u: uid(), n: estado.conta.nome, x, r: [] }, eu = uid();
  estado.dg = 0;
  mutar((s, t) => {
    // A mensagem já leva embora os pontinhos de "digitando" do meu assento.
    for (const k of Object.keys(s.seats)) if (s.seats[k].uid === eu) s.seats[k].dg = 0;
    if (s.chat.some(k => k.i === m.i)) return s;
    s.chat.push(Object.assign({ t }, m));
    s.chat = s.chat.filter(k => k.t >= corteChat(t)).slice(-25);
    return s;
  });
};
// Tarefas e chat recolhem; em telas estreitas começam fechados.
for (const p of document.querySelectorAll('.painel')) {
  const cab = p.querySelector('.cabecalho');
  const abrir = aberto => {
    if (aberto) abrirEspaco(260);
    p.dataset.aberto = String(aberto);
    cab.setAttribute('aria-expanded', String(aberto));
    if (p === painelChat && aberto) { chatNovas = 0; renderSelo(); const l = $('#chat-lista'); l.scrollTop = l.scrollHeight; }
    // No celular não cabem os dois abertos lado a lado: abrir um recolhe o outro.
    if (aberto && innerWidth <= 680) for (const o of document.querySelectorAll('.painel')) if (o !== p && o.dataset.aberto === 'true') o.querySelector('.cabecalho').click();
  };
  cab.onclick = () => abrir(p.dataset.aberto !== 'true');
  if (innerWidth <= 1140) abrir(false);
}

// Pessoas da sala: quem está à mesa, com a opção de tirar alguém.
const painelPessoas = $('#painel-pessoas'), btnPessoas = $('#btn-pessoas');
function renderPessoas() {
  const s = estado.sala, t = agora(), eu = uid();
  const gente = [];
  for (let i = 0; i < 4; i++) { const o = s && vivo(s.seats[i], t); if (o) gente.push([i, o]); }
  $('#pessoas-n').textContent = String(gente.length);
  if (painelPessoas.hidden) return;
  // Foco de cada pessoa em minutos; o meu vem da conta, na hora, e o dos colegas do que eles publicam.
  const foco = o => (o.uid === eu ? Math.floor((rankSemana ? focoSemanaMs() : focoHojeMs()) / 60000) : rankSemana ? o.fs : o.fh);
  const chave = gente.map(([i, o]) => i + o.uid + o.nome + (t - o.seen > 75000 ? '!' : '') + foco(o)).join('|') + '|' + eu + rankSemana;
  if (chave === painelPessoas.dataset.chave) return;
  painelPessoas.dataset.chave = chave;
  const lista = $('#pessoas-lista');
  lista.textContent = '';
  for (const [i, o] of gente) {
    const li = el('li'), sou = o.uid === eu, ponto = el('i');
    ponto.style.background = CORES_ASSENTO[i];
    const nome = el('span', '', (o.nome || 'Alguém') + (sou ? ' (você)' : ''));
    if (t - o.seen > 75000) nome.append(el('small', '', 'sem sinal'));
    const b = el('button', 'mini', sou ? 'Sair da mesa' : 'Remover');
    b.type = 'button';
    b.onclick = () => { if (sou || confirm(`Tirar ${o.nome || 'essa pessoa'} da mesa?`)) removerPessoa(o.uid); };
    li.append(ponto, nome, b);
    lista.appendChild(li);
  }
  $('#pessoas-vazio').hidden = gente.length > 0;
  const rank = $('#pessoas-rank'), ordem = gente.slice().sort((a, b) => foco(b[1]) - foco(a[1])), teto = Math.max(1, ...ordem.map(g => foco(g[1])));
  $('#rank-caixa').hidden = !gente.length;
  $('#rank-hoje').setAttribute('aria-pressed', String(!rankSemana));
  $('#rank-semana').setAttribute('aria-pressed', String(rankSemana));
  rank.textContent = '';
  ordem.forEach(([i, o], n) => {
    const li = el('li', o.uid === eu ? 'eu' : ''), barra = el('i'), min = foco(o);
    barra.style.width = Math.round(min / teto * 100) + '%';
    barra.style.background = CORES_ASSENTO[i];
    li.append(el('b', '', `${n + 1}º`), el('span', '', o.nome || 'Alguém'), el('em', '', tempoLongo(min * 60000)), barra);
    rank.appendChild(li);
  });
}
let rankSemana = false;
$('#rank-hoje').onclick = () => { rankSemana = false; renderPessoas(); };
$('#rank-semana').onclick = () => { rankSemana = true; renderPessoas(); };
function abrirPessoas(abre) {
  painelPessoas.hidden = !abre;
  btnPessoas.setAttribute('aria-expanded', String(abre));
  painelPessoas.dataset.chave = '';
  if (abre) renderPessoas();
}
btnPessoas.onclick = () => abrirPessoas(painelPessoas.hidden);
document.addEventListener('pointerdown', e => { if (!painelPessoas.hidden && !e.target.closest('#painel-pessoas,#btn-pessoas')) abrirPessoas(false); });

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
// Salas ativas: a lista das salas com gente à mesa (tocar numa leva até ela).
const painelSalas = $('#painel-salas'), btnSalas = $('#btn-salas');
function abrirSalas(abre) {
  painelSalas.hidden = !abre;
  btnSalas.setAttribute('aria-expanded', String(abre));
  assinarSalas(abre);
  if (abre) renderSalasLista();
}
function irParaSala(id) {
  abrirSalas(false);
  abrirNova(false);
  if (id === estado.salaId) { toast('Você já está nessa sala.'); return; }
  location.hash = 'sala=' + id;
  toast('Entrando na sala ' + id + '…');
}

// ── Salas em curso ──
// Um documento comum lista as salas com gente sentada à mesa: nome, quem está lá e em que fase.
// Quem anota é uma pessoa por sala (a do primeiro assento com sinal recente), quando algo muda e a cada
// 3 minutos; quem sai da mesa tira o próprio nome na hora. Sala sem anotação há 6 minutos some da lista.
// O documento só é lido com o painel aberto, para não gastar leituras à toa.
const DOC_SALAS = 'comum.salas';   // tem ponto no nome: nunca coincide com uma sala
const SALA_VALE = 360000, SALA_RENOVA = 180000;
const FASES_SALA = ['foco', 'pausa', 'ocioso', 'fim'];
function normalizarSalas(b) {
  const salas = {}, fonte = b && b.salas && typeof b.salas === 'object' ? b.salas : {};
  for (const [id, e] of Object.entries(fonte)) {
    if (!/^[a-z0-9-]{1,24}$/.test(id) || !e || typeof e !== 'object') continue;
    const nomes = (Array.isArray(e.nomes) ? e.nomes : []).slice(0, 4).map(x => String(x || '').slice(0, 20).replace(MEIO_EMOJI, '') || 'Alguém');
    if (!nomes.length) continue;
    salas[id] = { nomes, f: FASES_SALA.includes(e.f) ? e.f : 'ocioso', p: !!e.p, fim: Number(e.fim) || 0, ts: Number(e.ts) || 0 };
  }
  return { v: 1, salas };
}
// Resumo de uma sala para a lista (null = ninguém na mesa).
function resumoDaSala(s, t, semMim) {
  const eu = uid(), nomes = [];
  for (let i = 0; i < 4; i++) {
    const o = vivo(s.seats[i], t);
    if (o && !(semMim && o.uid === eu)) nomes.push((o.nome || 'Alguém').slice(0, 20).replace(MEIO_EMOJI, ''));
  }
  if (!nomes.length) return null;
  const c = calcular(s, t), corre = (c.fase === 'foco' || c.fase === 'pausa') && !c.pausado;
  return { r: { nomes, f: c.fase, p: c.pausado, fim: corre ? Math.round(t + c.restante) : 0, ts: Math.round(t) }, chave: nomes.join('|') + c.fase + c.pausado + c.indice };
}
let anunciada = { id: '', chave: '', ts: 0 }, anunciando = false;
function gravarResumo(id, r, chave) {
  if (!estado.backend || !estado.usuario) return;
  anunciando = true;
  anunciada = { id, chave, ts: agora() };
  estado.backend.transacao(DOC_SALAS, bruto => {
    const d = normalizarSalas(bruto), t = agora();
    for (const k of Object.keys(d.salas)) if (t - d.salas[k].ts > SALA_VALE) delete d.salas[k];
    if (r) d.salas[id] = r;
    else if (d.salas[id]) delete d.salas[id];
    else return undefined;
    return d;
  }).catch(e => { anunciada.ts = 0; console.warn(e); }).finally(() => { anunciando = false; });
}
// Chamado a cada 5 s e a cada foto da sala: anota a minha sala se eu for quem anota por ela.
function anunciarSala() {
  const s = estado.sala, t = agora(), eu = uid(), i = estado.quero;
  if (!eu || !s || !salaCarregada || anunciando || i < 0) return;
  const meu = vivo(s.seats[i], t);
  if (!meu || meu.uid !== eu) return;
  for (let k = 0; k < i; k++) { const o = vivo(s.seats[k], t); if (o && t - o.seen < 75000) return; }
  const res = resumoDaSala(s, t);
  if (!res) return;
  if (anunciada.id === estado.salaId && anunciada.chave === res.chave && t - anunciada.ts < SALA_RENOVA) return;
  gravarResumo(estado.salaId, res.r, res.chave);
}
// Saí da mesa: a lista já fica sem o meu nome (ou sem a sala, se eu era o último).
function largarSala(id, s) {
  if (!s || !estado.usuario) return;
  const res = resumoDaSala(s, agora(), true);
  gravarResumo(id, res ? res.r : null, '');
}
let salasDoc = normalizarSalas(null), cancelarSalas = null, salasLidas = false;
function assinarSalas(liga) {
  if (cancelarSalas) { cancelarSalas(); cancelarSalas = null; }
  salasLidas = false;
  $('#salas-lista').dataset.chave = '';
  if (!liga || !estado.backend || !estado.usuario) return;
  cancelarSalas = estado.backend.assinar(DOC_SALAS, b => { salasDoc = normalizarSalas(b); salasLidas = true; renderSalasLista(); }, tratarErro);
}
function textoFaseSala(e, t) {
  if (e.f === 'foco' || e.f === 'pausa') {
    if (e.p) return e.f === 'foco' ? 'Foco pausado' : 'Pausa com o relógio parado';
    const min = Math.ceil((e.fim - t) / 60000), nome = e.f === 'foco' ? 'Em foco' : 'Na pausa';
    return min > 0 ? `${nome}, faltam ${min} min` : nome;
  }
  return e.f === 'fim' ? 'Sessão encerrada' : 'Ainda não começou';
}
function renderSalasLista() {
  if (painelSalas.hidden) return;
  const lista = $('#salas-lista'), t = agora();
  const salas = Object.entries(salasDoc.salas).filter(([, e]) => t - e.ts < SALA_VALE)
    .sort((a, b) => (b[0] === estado.salaId) - (a[0] === estado.salaId) || b[1].nomes.length - a[1].nomes.length || a[0].localeCompare(b[0]));
  const chave = salasLidas + '|' + estado.salaId + '|' + salas.map(([id, e]) => id + e.nomes.join(',') + textoFaseSala(e, t)).join('|');
  $('#salas-carregando').hidden = salasLidas;
  $('#salas-vazio').hidden = !salasLidas || salas.length > 0;
  if (chave === lista.dataset.chave) return;
  lista.dataset.chave = chave;
  lista.textContent = '';
  if (!salasLidas) return;
  for (const [id, e] of salas) {
    const aqui = id === estado.salaId, n = e.nomes.length, fase = textoFaseSala(e, t);
    const b = el('button', 'sala-item' + (aqui ? ' aqui' : '')), topo = el('span', 'sala-topo'), ponto = el('i', 'sala-ponto');
    b.type = 'button';
    ponto.dataset.f = e.p ? 'pausado' : e.f;
    const qtd = el('span', 'sala-n', String(n)), icone = $('#btn-pessoas svg');
    if (icone) qtd.prepend(icone.cloneNode(true));
    topo.append(ponto, el('b', '', id));
    if (aqui) topo.append(el('em', '', 'você está aqui'));
    topo.append(qtd);
    b.append(topo, el('span', 'sala-gente', e.nomes.join(', ')), el('small', 'sala-fase', fase));
    b.setAttribute('aria-label', `Sala ${id}${aqui ? ' (você está aqui)' : ''}: ${n} ${n === 1 ? 'pessoa' : 'pessoas'}, ${e.nomes.join(', ')}. ${fase}.`);
    b.onclick = () => irParaSala(id);
    const li = el('li');
    li.append(b);
    lista.append(li);
  }
}
btnSalas.onclick = () => abrirSalas(painelSalas.hidden);
document.addEventListener('pointerdown', e => { if (!painelSalas.hidden && !e.target.closest('#painel-salas,#btn-salas')) abrirSalas(false); });
// Nova sala: o nome vira o código do link ("Estudos da Tarde" → estudos-da-tarde). Nome que já existe
// leva para a sala que existe; colar um link de convite também funciona.
const painelNova = $('#painel-nova'), btnNova = $('#btn-nova');
function codigoDaSala(txt) {
  const link = /sala=([a-z0-9-]+)/i.exec(txt);
  const id = (link ? link[1] : txt).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+/, '').slice(0, 24).replace(/-+$/, '');
  return id.startsWith('u-') ? ('sala-' + id.slice(2)).slice(0, 24) : id;   // "u-" é das contas
}
function mostrarCodigoNova() {
  const txt = $('#nova-nome').value.trim(), id = codigoDaSala(txt);
  $('#nova-erro').hidden = true;
  $('#nova-codigo').hidden = !id || id === txt;
  $('#nova-codigo-v').textContent = id;
}
function abrirNova(abre) {
  painelNova.hidden = !abre;
  btnNova.setAttribute('aria-expanded', String(abre));
  if (!abre) return;
  $('#nova-nome').value = '';
  mostrarCodigoNova();
  // No celular o teclado cobriria o painel: lá o campo só ganha foco quando a pessoa toca nele.
  if (matchMedia('(pointer: fine)').matches) $('#nova-nome').focus();
}
const NOMES_SALA = ['foco', 'cafe', 'caju', 'ipe', 'tatu', 'arara', 'bambu', 'lua', 'mare', 'pitanga', 'cometa', 'jabuti', 'tucano', 'manga', 'farol'];
$('#nova-sortear').onclick = () => {
  const letras = 'abcdefghjkmnpqrstuvwxyz23456789';
  let fim = '';
  for (let i = 0; i < 3; i++) fim += letras[Math.floor(Math.random() * letras.length)];
  $('#nova-nome').value = NOMES_SALA[Math.floor(Math.random() * NOMES_SALA.length)] + '-' + fim;
  mostrarCodigoNova();
};
$('#nova-nome').oninput = mostrarCodigoNova;
$('#form-nova').onsubmit = e => {
  e.preventDefault();
  const id = codigoDaSala($('#nova-nome').value.trim());
  if (!id) {
    const erro = $('#nova-erro');
    erro.textContent = 'Dê um nome para a sala, com letras ou números.';
    erro.hidden = false;
    $('#nova-nome').focus();
    return;
  }
  irParaSala(id);
};
btnNova.onclick = () => abrirNova(painelNova.hidden);
document.addEventListener('pointerdown', e => { if (!painelNova.hidden && !e.target.closest('#painel-nova,#btn-nova')) abrirNova(false); });
addEventListener('hashchange', () => {
  if (estado.usuario && idDaHash() !== estado.salaId) entrarSala(idDaHash());
});
$('#btn-fechar-aviso').onclick = () => { $('#aviso-regras').hidden = true; };

// ───────────────────────── Telão, humor e reações ─────────────────────────

const menuTelao = $('#menu-telao'), menuHumor = $('#menu-humor'), menuReagir = $('#menu-reagir');
const reVisto = new Map();   // uid → hora da última reação já mostrada
let videoVisto = null, avisoSemSom = false, ultimaReacao = 0;
const topoDe = (i, v) => (bonecos[i] ? bonecos[i].b.topo(v) : null);
const nomeTelao = () => (cenario && cenario.telao ? cenario.telao.nome : 'Telão');
// Códigos de erro do player do YouTube: 2 = link inválido; 100 = não existe ou é privado;
// 101 e 150 = o dono não deixa passar fora do YouTube (vídeo inexistente também cai aqui).
const SEM_VIDEO = 'Esse vídeo não pode passar aqui: é privado, não existe ou o dono só deixa ver no YouTube. Tente outro.';
const ERROS_VIDEO = { 2: 'Esse link não é de um vídeo válido.', 100: SEM_VIDEO, 101: SEM_VIDEO, 150: SEM_VIDEO };

// Põe o vídeo para a sala toda. O horário de início fica na sala: cada navegador calcula em que ponto está.
function passarVideo(texto) {
  const v = lerLink(texto);
  if (!v) { toast('Cole o link de um vídeo do YouTube.'); return false; }
  if (estado.meu < 0) { toast('Sente à mesa para passar um vídeo.'); return false; }
  const video = { id: v.id, t: agora(), ini: v.ini, u: uid(), n: estado.conta.nome };
  if (!mutar(s => { s.video = Object.assign({}, video); return s; })) return false;
  olharTelao();
  return true;
}
// A câmera dá a volta na mesa até a tela aparecer ao fundo.
function olharTelao() {
  if (cinema || !cenario || !cenario.telao) return;
  const p = cenario.telao.tela.getWorldPosition(new THREE.Vector3());
  const de = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controles.target));
  let d = Math.atan2(-p.x, -p.z) - de.theta;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  giro = { t: 0, de, para: { radius: Math.max(de.radius, 7.5), phi: Math.min(de.phi, 1.3), theta: de.theta + d } };
}
function pararVideo() {
  if (estado.meu < 0) return void toast('Sente à mesa para parar o vídeo.');
  mutar(s => { if (!s.video) return undefined; s.video = null; return s; });
}
// O vídeo acabou (ou não pôde ser passado): a tela fica livre de novo.
function encerrarVideo(v) {
  mutar(s => { if (!s.video || s.video.id !== v.id || s.video.t !== v.t) return undefined; s.video = null; return s; });
}
function aoErroVideo(v, codigo) {
  const meu = estado.sala.video && estado.sala.video.id === v.id && estado.sala.video.u === uid();
  if (!meu || !ERROS_VIDEO[codigo]) return;
  toast(ERROS_VIDEO[codigo]);
  encerrarVideo(v);
}

// A câmera vai até a frente da tela (e volta para a mesa).
function verTelao(on) {
  cinema = !!on && !!cenario && !!cenario.telao;
  const de = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controles.target));
  if (cinema) {
    const tela = cenario.telao.tela, n = new THREE.Vector3(0, 0, 1);
    tela.updateWorldMatrix(true, false);
    n.transformDirection(tela.matrixWorld);
    let d = Math.atan2(n.x, n.z) - de.theta;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    giro = { t: 0, de, para: { radius: 4.6, phi: 1.42, theta: de.theta + d } };
  } else {
    giro = { t: 0, de, para: { radius: 6.6, phi: 1.2, theta: de.theta } };
  }
  renderMenuTelao();
}

const telaoUI = (() => {
  const titulo = el('b', 'menu-titulo'), status = el('div', 'nota'), form = el('form', 'entrada');
  const campo = el('input', '', null, { type: 'text', inputmode: 'url', placeholder: 'Cole o link do YouTube', 'aria-label': 'Link do vídeo no YouTube', autocomplete: 'off', spellcheck: 'false' });
  form.append(campo, el('button', 'cheio', 'Passar', { type: 'submit' }));
  const destravar = el('button', 'destaque'), perto = el('button', '', '', { 'aria-pressed': 'false' }), parar = el('button', '', 'Parar o vídeo');
  const abrir = el('button', '', 'Abrir o vídeo (pular anúncio)');
  const som = el('div', 'linha-som'), vol = el('input', '', null, { type: 'range', min: '0', max: '100', step: '1', 'aria-label': 'Volume do vídeo' });
  const mudo = el('button', '', 'Mudo', { 'aria-pressed': 'false' });
  som.append(el('span', '', 'Volume'), vol, mudo);
  menuTelao.append(titulo, status, form, destravar, abrir, perto, parar, som, el('div', 'nota', 'O volume e o mudo valem só para você.'));
  form.onsubmit = e => { e.preventDefault(); if (passarVideo(campo.value)) campo.value = ''; };
  destravar.onclick = () => telao.retomar();   // um clique da pessoa é o que o navegador pede para soltar o som
  perto.onclick = () => verTelao(!cinema);
  abrir.onclick = () => { fecharMenuTelao(); telao.frente(true); };
  parar.onclick = pararVideo;
  vol.oninput = () => {
    const v = Number(vol.value);
    telao.volume(v);
    LS.set('pomo-telao-vol', v);
    if (v > 0 && telao.info.mudo) { telao.silenciar(false); LS.set('pomo-telao-mudo', false); }
  };
  mudo.onclick = () => { const m = !telao.info.mudo; telao.silenciar(m); LS.set('pomo-telao-mudo', m); };
  return { titulo, status, destravar, abrir, perto, parar, vol, mudo };
})();
function renderMenuTelao() {
  const i = telao.info, v = estado.sala ? estado.sala.video : null, nome = nomeTelao(), u = telaoUI;
  nomear(botoesDoca.telao, nome);
  botoesDoca.telao.classList.toggle('ligado', !!v);
  if (!i.seguro) avisoSemSom = false;
  else if (!avisoSemSom && !i.mudo) { avisoSemSom = true; toast(`O vídeo começou sem som. Abra “${nome}” para ligar.`); }
  $('#telao-fechar').hidden = !i.frente;
  // Anúncio: o som é cortado sozinho; avisa uma vez (no máximo a cada 5 min) que dá para abrir e pular.
  if (i.anuncio && !emAnuncio && !i.frente && Date.now() - avisoAnuncio > 300000) { avisoAnuncio = Date.now(); toast(`Anúncio do YouTube: som cortado. Abra “${nome}” se quiser pular.`); }
  emAnuncio = i.anuncio;
  u.abrir.hidden = !v || i.estado === 'erro' || i.estado === 'fim';
  u.abrir.classList.toggle('destaque', !!i.anuncio);
  u.titulo.textContent = nome;
  u.status.textContent = !v ? 'Cole o link de um vídeo do YouTube: ele passa aqui para a sala toda.'
    : i.estado === 'erro' ? (ERROS_VIDEO[i.erro] || 'Não deu para passar esse vídeo neste navegador.')
      : i.estado === 'fim' ? 'O vídeo acabou.'
        : i.anuncio ? 'Parece que o YouTube está passando um anúncio. O som está cortado e volta sozinho quando o vídeo voltar.'
          : (i.titulo ? 'Passando: ' + i.titulo : 'Carregando o vídeo…') + (v.n ? ` · quem pôs: ${v.n}` : '');
  u.destravar.hidden = !v || !((i.seguro && !i.mudo) || i.estado === 'pausado');
  u.destravar.textContent = i.seguro ? 'Ligar o som do vídeo' : 'Continuar o vídeo';
  u.parar.hidden = !v;
  u.perto.setAttribute('aria-pressed', String(cinema));
  u.perto.textContent = cinema ? 'Voltar a olhar a mesa' : nome === 'TV' ? 'Ver a TV de perto' : 'Ver o telão de perto';
  u.vol.value = String(i.volume);
  u.mudo.setAttribute('aria-pressed', String(i.mudo));
}
function fecharMenuTelao() {
  menuTelao.hidden = true;
  botoesDoca.telao.setAttribute('aria-expanded', 'false');
}
function abrirMenuTelao() {
  if (!estado.conta || !estado.conta.char) return;
  fecharMenuPasseio();
  fecharMenuPet();
  fecharMenuDiv();
  fecharMenuHumor();
  fecharMenuReagir();
  fecharMenuRadio();
  renderMenuTelao();
  menuTelao.hidden = false;
  botoesDoca.telao.setAttribute('aria-expanded', 'true');
}

// ── Rádio: só para quem escolheu (não vai para a sala). Estações ao vivo e sons gerados aqui.
var menuRadio = $('#menu-radio');
const radioCfg = Object.assign({ id: '', vol: 0.6 }, LS.get('pomo-radio', null) || {});
const radio = criarRadio(() => audio, msg => { toast(msg); renderMenuRadio(); marcarRadio(); });
radio.volume = Math.max(0, Math.min(1, Number(radioCfg.vol) || 0.6));
function salvarRadio() { LS.set('pomo-radio', { id: radioCfg.id, vol: radio.volume }); }
function marcarRadio() { botoesDoca.radio.classList.toggle('ligado', !!radio.atual); }
function tocarRadio(id) {
  if (radio.atual === id) radio.parar();
  else if (radio.tocar(id)) radioCfg.id = id;
  salvarRadio();
  marcarRadio();
  renderMenuRadio();
}
function renderMenuRadio() {
  if (menuRadio.hidden) return;
  const atual = radio.atual, ultimo = atual || radioCfg.id;
  menuRadio.textContent = '';
  menuRadio.appendChild(el('div', 'menu-titulo', 'Rádio'));
  const agora = el('div', 'radio-agora' + (atual ? ' tocando' : ''));
  const ondas = el('span', 'ondas-radio');
  ondas.append(el('i'), el('i'), el('i'));
  const info = el('div');
  info.append(el('b', '', atual ? nomeDe(atual) : ultimo ? nomeDe(ultimo) : 'Nada tocando'), el('small', '', atual ? (radio.carregando ? 'Conectando…' : 'Tocando só para você') : 'Só você ouve: não vai para a sala'));
  const botao = el('button', '', atual ? 'Parar' : 'Tocar');
  botao.type = 'button';
  botao.disabled = !atual && !ultimo;
  botao.onclick = () => tocarRadio(atual || ultimo);
  agora.append(ondas, info, botao);
  menuRadio.appendChild(agora);
  const vol = el('label', 'radio-vol');
  const range = el('input', '', null, { type: 'range', min: '0', max: '100', 'aria-label': 'Volume do rádio' });
  range.value = Math.round(radio.volume * 100);
  range.oninput = () => { radio.volume = range.value / 100; };
  range.onchange = salvarRadio;
  vol.append(el('span', '', 'Volume'), range);
  menuRadio.appendChild(vol);
  const item = e => {
    const b = el('button', 'estacao');
    b.type = 'button';
    b.setAttribute('aria-pressed', String(atual === e.id));
    b.append(el('b', '', e.nome), el('small', '', e.desc));
    b.onclick = () => tocarRadio(e.id);
    return b;
  };
  let grupo = '';
  for (const e of ESTACOES) {
    if (e.grupo !== grupo) { grupo = e.grupo; menuRadio.appendChild(el('div', 'menu-rotulo', `Ao vivo · ${grupo}`)); }
    menuRadio.appendChild(item(e));
  }
  menuRadio.appendChild(el('div', 'menu-rotulo', 'Sons gerados aqui'));
  for (const e of SONS_RADIO) menuRadio.appendChild(item(e));
}
function fecharMenuRadio() {
  menuRadio.hidden = true;
  botoesDoca.radio.setAttribute('aria-expanded', 'false');
}
function abrirMenuRadio() {
  menuRadio.hidden = false;
  botoesDoca.radio.setAttribute('aria-expanded', 'true');
  renderMenuRadio();
}
// "Conectando…" vira "Tocando" quando a estação começa.
setInterval(() => { if (!menuRadio.hidden && radio.atual) { const s = menuRadio.querySelector('.radio-agora small'); if (s) s.textContent = radio.carregando ? 'Conectando…' : 'Tocando só para você'; } }, 700);

// Humor: fica na conta e aparece como um emoji em cima do personagem até a pessoa tirar.
function definirHumor(id) {
  id = humorValido(id);
  if (!estado.conta || estado.conta.humor === id || (id && !liberado(HUMOR[id]))) return;
  mutarConta(c => { c.humor = id; });
  publicarAssento(true);
  renderDoca();
}
// Botão com a foto do emoji 3D.
function botaoEmoji(chave, nome, criar, centro, raio) {
  const b = el('button', '', null, { title: nome }), img = new Image();
  img.alt = '';
  porFoto(img, so => fotoDe(chave, criar, centro, raio, so));
  b.append(img, el('span', '', nome));
  return b;
}
function fecharMenuHumor() {
  menuHumor.hidden = true;
  botoesDoca.humor.setAttribute('aria-expanded', 'false');
}
function abrirMenuHumor() {
  fecharMenuPasseio();
  fecharMenuPet();
  fecharMenuDiv();
  fecharMenuTelao();
  fecharMenuReagir();
  const atual = estado.conta.humor, grade = el('div', 'grade-emoji');
  menuHumor.textContent = '';
  menuHumor.appendChild(el('b', 'menu-titulo', 'Como você está?'));
  for (const h of HUMORES.filter(liberado)) {
    const b = botaoEmoji('humor-' + h.id, h.nome, () => criarEmoji(h.id), [0.3, 0.42, 0], 1.72);
    b.setAttribute('aria-pressed', String(atual === h.id));
    b.onclick = () => { definirHumor(atual === h.id ? '' : h.id); fecharMenuHumor(); };
    grade.appendChild(b);
  }
  menuHumor.appendChild(grade);
  if (atual) {
    const tirar = el('button', 'destaque', 'Tirar o humor');
    tirar.onclick = () => { definirHumor(''); fecharMenuHumor(); };
    menuHumor.appendChild(tirar);
  }
  if (!HUMORES.every(liberado)) menuHumor.appendChild(el('div', 'nota-livro', 'Termine um livro para desbloquear mais.'));
  menuHumor.appendChild(el('div', 'nota', estado.meu < 0 ? 'Aparece em cima do seu personagem quando você sentar.' : 'Fica em cima do seu personagem até você tirar.'));
  menuHumor.hidden = false;
  botoesDoca.humor.setAttribute('aria-expanded', 'true');
}

// Reação: uma rajada de emojis que sobe de cima do personagem, para todos verem.
function reagir(id) {
  if (!Object.hasOwn(REACAO, id) || !liberado(REACAO[id])) return;
  if (estado.meu < 0) return void toast('Sente à mesa para reagir.');
  const t = performance.now();
  if (t - ultimaReacao < 700) return;
  ultimaReacao = t;
  estado.re = { k: id, t: agora() };
  publicarAssento(true);
}
function fecharMenuReagir() {
  menuReagir.hidden = true;
  botoesDoca.reagir.setAttribute('aria-expanded', 'false');
}
function abrirMenuReagir() {
  fecharMenuPasseio();
  fecharMenuPet();
  fecharMenuDiv();
  fecharMenuTelao();
  fecharMenuHumor();
  const minhas = REACOES.filter(liberado), grade = el('div', 'grade-emoji');
  menuReagir.textContent = '';
  for (const r of minhas) {
    const b = botaoEmoji('reacao-' + r.id, r.nome, () => criarReacao(r.id), [0, 0, 0], 1.45);
    b.onclick = () => reagir(r.id);
    grade.appendChild(b);
  }
  menuReagir.append(grade);
  menuReagir.dataset.linhas = minhas.length > 10 ? '2' : '1';
  if (minhas.length < REACOES.length) menuReagir.appendChild(el('div', 'nota-livro', 'Termine um livro para desbloquear mais.'));
  menuReagir.hidden = false;
  botoesDoca.reagir.setAttribute('aria-expanded', 'true');
}

// Tela de recompensa: aparece quando a leitura de um livro chega a 100%.
const modalPremio = $('#modal-premio');
let premioAberto = null;
function mostrarPremio(livro) {
  const pr = PREMIO[livro], l = LIVRO[livro];
  if (!pr || !l) return;
  premioAberto = pr;
  const humor = pr.tipo === 'humor', img = $('#premio-img');
  img.removeAttribute('src');
  if (humor) porFoto(img, so => fotoDe('humor-' + pr.id, () => criarEmoji(pr.id), [0.3, 0.42, 0], 1.72, so));
  else porFoto(img, so => fotoDe('reacao-' + pr.id, () => criarReacao(pr.id), [0, 0, 0], 1.45, so));
  $('#premio-texto').textContent = `Você terminou de ler “${l.titulo}” e ganhou ${humor ? 'um novo humor' : 'uma nova reação'}:`;
  $('#premio-nome').textContent = pr.nome;
  $('#premio-onde').textContent = humor ? 'Ele já está no botão Humor.' : 'Ela já está no botão Reagir.';
  modalPremio.hidden = false;
  $('#premio-usar').focus();
}
function fecharPremio() { modalPremio.hidden = true; premioAberto = null; }
$('#premio-ok').onclick = fecharPremio;
$('#premio-usar').onclick = () => {
  const pr = premioAberto;
  fecharPremio();
  if (!pr) return;
  if (pr.tipo === 'humor') definirHumor(pr.id); else reagir(pr.id);
};
modalPremio.onclick = e => { if (e.target === modalPremio) fecharPremio(); };

// ───────────────────────── Tarot ─────────────────────────
// Baralho próprio, com o tema da casa. Cada tiragem abre três cartas: passado, presente e futuro.
const CARTAS_TAROT = [
  ['O Prazo', '⌛', 'Ele sempre chega. Comece pela parte que você está evitando.'],
  ['A Pausa', '☾', 'Descansar também é trabalho. Levante, respire e volte inteiro.'],
  ['O Café', '☕', 'Energia emprestada: use agora, mas pague com água e sono.'],
  ['A Reunião', '✉', 'Nem tudo precisa de plateia. Resolva por escrito o que couber em três linhas.'],
  ['O Foco', '◎', 'Uma coisa de cada vez. A aba que você fechar hoje agradece amanhã.'],
  ['A Distração', '❋', 'Algo brilhante vai chamar você. Anote e deixe para o intervalo.'],
  ['O Recomeço', '☀', 'Um dia ruim não apaga a semana. O próximo pomodoro começa do zero.'],
  ['A Lista', '✎', 'O que está na cabeça pesa mais do que o que está no papel. Escreva.'],
  ['O Colega', '♥', 'Alguém por perto pode destravar em cinco minutos o que você carrega há dias.'],
  ['A Preguiça', '☁', 'Ela não é inimiga: está avisando que a tarefa está grande demais. Corte ao meio.'],
  ['O Troféu', '♛', 'Uma vitória vem aí. Pequena, mas sua: comemore antes de emendar a próxima.'],
  ['O Imprevisto', '⚡', 'O plano vai mudar. Deixe uma folga na agenda e ele vira só um detalhe.'],
  ['A Estrela', '★', 'Você está melhor do que acha. Olhe o que já entregou este mês.'],
  ['O Não', '✋', 'Um pedido vai chegar. Dizer não a ele é dizer sim ao que importa.'],
  ['A Música', '♪', 'O ritmo certo faz a tarefa andar sozinha. Escolha a trilha e vá.'],
  ['O Fim de Expediente', '⚑', 'Fechar o computador também é uma entrega. Hoje, pare na hora.']
];
const POSICOES_TAROT = ['Passado', 'Presente', 'Futuro'];
const modalTarot = $('#modal-tarot');
// Assento de outra pessoa que está com o tarot aberto na mesa (-1 se ninguém).
function quemLeTarot() {
  for (let i = 0; i < 4; i++) {
    const o = estado.sala.seats[i];
    if (i !== estado.meu && o && o.at && o.at.k === 'div' && o.eq && o.eq.diversao === 'tarot') return i;
  }
  return -1;
}
function tirarCartas() {
  const baralho = CARTAS_TAROT.slice(), mesaT = $('#tarot-cartas');
  mesaT.textContent = '';
  POSICOES_TAROT.forEach((posicao, i) => {
    const [nome, simbolo, texto] = baralho.splice(Math.floor(Math.random() * baralho.length), 1)[0];
    const c = el('button', 'carta-tarot', null, { type: 'button', 'aria-label': `${posicao}: carta fechada. Clique para virar.` });
    const dentro = el('span', 'carta-dentro'), verso = el('span', 'carta-verso', '✦'), frente = el('span', 'carta-frente');
    frente.append(el('small', '', posicao), el('i', '', simbolo), el('b', '', nome), el('span', 'carta-texto', texto));
    dentro.append(verso, frente);
    c.appendChild(dentro);
    const virar = () => { if (c.dataset.aberta) return; c.dataset.aberta = '1'; c.setAttribute('aria-label', `${posicao}: ${nome}. ${texto}`); tocar('msg'); };
    c.onclick = virar;
    setTimeout(() => { if (!modalTarot.hidden && c.isConnected) virar(); }, 900 + i * 1100);
    mesaT.appendChild(c);
  });
}
function abrirTarot(cartomante) {
  $('#tarot-titulo').textContent = cartomante ? `Consulta com ${cartomante}` : 'Sua tiragem de tarot';
  $('#tarot-sub').textContent = cartomante ? `${cartomante} abriu três cartas para você.` : 'Três cartas abertas na sua mesa de trabalho. Quem estiver na pausa pode pedir uma consulta.';
  tirarCartas();
  modalTarot.hidden = false;
}
function fecharTarot() {
  modalTarot.hidden = true;
  if (estado.at && estado.at.k === 'tarot') fimDaAtividade();   // a consulta acaba; quem abriu o baralho continua com ele na mesa
}
function consultarTarot() {
  const i = quemLeTarot();
  if (i < 0) return void toast('Ninguém está com o tarot aberto agora.');
  definirAt({ k: 'tarot', v: String(i), t: agora() });
  abrirTarot(estado.sala.seats[i].nome || 'colega');
}
// ── Câmera analógica: retrato de quem pedir
const T_RETRATO = 15000;
// Assento de outra pessoa que está fotografando o cenário (-1 se ninguém).
function quemFotografa() {
  for (let i = 0; i < 4; i++) {
    const o = estado.sala.seats[i];
    if (i !== estado.meu && o && o.at && o.at.k === 'div' && o.eq && ITEM[o.eq.diversao] && ITEM[o.eq.diversao].passeia) return i;
  }
  return -1;
}
function posarParaFoto() {
  if (!permitido()) return;
  if (estado.at && estado.at.k === 'foto') return void definirAt(null);
  const i = quemFotografa();
  if (i < 0) return void toast('Ninguém está com a câmera agora.');
  pedido = '';
  definirAt({ k: 'foto', v: String(i), t: agora() });
  toast(`Faça uma pose: ${estado.sala.seats[i].nome || 'o fotógrafo'} vem tirar o seu retrato.`);
}
// O retrato dura alguns segundos e termina sozinho; se o fotógrafo guardar a câmera, também.
let vezRetrato = 0;   // quando chegou a minha vez de ser fotografado
function conferirRetrato() {
  const at = estado.at;
  if (!at || at.k !== 'foto' || estado.meu < 0) { vezRetrato = 0; return; }
  const f = estado.sala.seats[Number(at.v)];
  const ainda = !!f && !!f.at && f.at.k === 'div' && !!ITEM[f.eq.diversao] && !!ITEM[f.eq.diversao].passeia;
  if (!ainda) { definirAt(null); return void toast('O fotógrafo guardou a câmera.'); }
  // Com mais de uma pessoa posando, o fotógrafo atende uma por vez: o tempo só corre na minha vez.
  if (modeloDe(Number(at.v)) !== estado.meu) { vezRetrato = 0; return; }
  if (!vezRetrato) vezRetrato = agora();
  if (agora() - vezRetrato > T_RETRATO) { vezRetrato = 0; definirAt(null); tocar('marca'); toast(`Retrato feito por ${f.nome || 'colega'}!`); }
}
// Avisa quem está com o baralho quando alguém pede uma consulta.
const consultasVistas = new Set();
function avisarConsultas() {
  const meuAt = estado.at;
  for (let i = 0; i < 4; i++) {
    const o = estado.sala.seats[i];
    if (i === estado.meu || !o || !o.at || (o.at.k !== 'tarot' && o.at.k !== 'foto')) continue;
    const chave = o.uid + ':' + o.at.t;
    if (consultasVistas.has(chave)) continue;
    consultasVistas.add(chave);
    if (o.at.k === 'foto') { if (o.at.v === String(estado.meu) && meuAt && meuAt.k === 'div' && agora() - o.at.t < 20000) toast(`${o.nome || 'Alguém'} pediu um retrato.`); continue; }
    if (o.at.v === String(estado.meu) && meuAt && meuAt.k === 'div' && estado.conta.eq.diversao === 'tarot' && agora() - o.at.t < 20000) toast(`${o.nome || 'Alguém'} pediu uma consulta ao seu tarot.`);
  }
}
$('#tarot-fechar').onclick = $('#tarot-x').onclick = fecharTarot;
$('#tarot-outra').onclick = tirarCartas;
modalTarot.addEventListener('pointerdown', e => { if (e.target === modalTarot) fecharTarot(); });

// Modo foto: esconde a interface inteira, deixa só a cena 3D e um disparador. Funciona a qualquer momento.
const fotoBarra = $('#foto-barra'), fotoPrevia = $('#foto-previa');
function modoFoto(ligar) {
  document.body.classList.toggle('modo-foto', ligar);
  fotoBarra.hidden = !ligar;
  fotoPrevia.hidden = true;
}
function tirarFoto() {
  // O desenho some do canvas depois do quadro: desenha e copia na mesma hora.
  desenharCena(true);
  const url = canvas.toDataURL('image/jpeg', 0.92), d = new Date(), n = v => String(v).padStart(2, '0');
  $('#foto-img').src = url;
  $('#foto-salvar').href = url;
  $('#foto-salvar').download = `pomotopia-${d.getFullYear()}-${n(d.getMonth() + 1)}-${n(d.getDate())}-${n(d.getHours())}${n(d.getMinutes())}${n(d.getSeconds())}.jpg`;
  const flash = el('div');
  flash.id = 'flash';
  flash.onanimationend = () => flash.remove();
  document.body.appendChild(flash);
  setTimeout(() => flash.remove(), 600);
  fotoBarra.hidden = true;
  fotoPrevia.hidden = false;
}
$('#btn-foto').onclick = () => modoFoto(true);
$('#foto-sair').onclick = $('#foto-fechar').onclick = () => modoFoto(false);
$('#foto-tirar').onclick = tirarFoto;
$('#foto-outra').onclick = () => { fotoPrevia.hidden = true; fotoBarra.hidden = false; };
addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('modo-foto')) modoFoto(false); });

// ───────────────────────── Clique nas cadeiras e nos objetos ─────────────────────────

const raio = new THREE.Raycaster(), ponteiro = new THREE.Vector2(), dicaObjeto = $('#dica-objeto');
let sobre = -1, toque = null;
function aparece(o) {
  for (let p = o; p; p = p.parent) if (!p.visible) return false;
  return true;
}
function alvoEm(e) {
  const r = canvas.getBoundingClientRect();
  ponteiro.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  raio.setFromCamera(ponteiro, camera);
  // Já sentado, as cadeiras deixam de ser alvo (troca-se de lugar pela barra de baixo):
  // assim elas não ficam na frente dos objetos do cenário.
  const sentado = estado.meu >= 0, b = meuBoneco();
  const alvos = (sentado ? [] : mesa.alvos).concat(cenario ? cenario.alvos : []);
  if (modoTreino()) alvos.push(mesa.alvoMesa, ...mesa.alvos);   // do treino, volta-se clicando na mesa (ou numa cadeira)
  if (sentado && b) {
    for (const o of bonecos) if (o) alvos.push(...o.b.alvosPets);   // o meu pet e os dos outros
    if (b.alvoSnack) alvos.push(b.alvoSnack);
  }
  if (sentado && atracaoAtiva()) alvos.push(atracao.alvo);
  const hits = raio.intersectObjects(alvos, false).filter(h => aparece(h.object));
  // O pet e o lanche são pequenos e podem estar dentro da área de outro objeto: têm prioridade.
  const hit = hits.find(h => h.object.userData.pet !== undefined || h.object.userData.snack) || hits[0];
  if (!hit) return null;
  const u = hit.object.userData;
  if (u.pet !== undefined) return { pet: u.pet };   // assento do dono
  if (u.snack) return { snack: true };
  if (u.atracao) return { atracao: true };
  if (u.telao) return { telao: true };
  if (u.lousa) return { lousa: true };
  if (modoTreino() && (u.mesa || u.assento !== undefined)) return { mesa: true };
  return u.objeto ? { objeto: u.objeto } : { assento: u.assento };
}
function dicaDe(a) {
  if (!a || !estado.conta) return '';
  if (a.telao) return cenario.telao.nome + (estado.sala.video ? ': vídeo e volume' : ': passar um vídeo do YouTube');
  if (a.lousa) return 'Quadro branco: desenhar, colar post-its e deixar recados';
  if (a.mesa) return 'Voltar a fazer o pomodoro na mesa';
  if (estado.meu < 0) return '';
  const eq = estado.conta.eq;
  if (a.pet !== undefined) {
    const dono = estado.sala.seats[a.pet];
    if (!dono || !ITEM[dono.eq.pet]) return '';
    return a.pet === estado.meu ? 'Brincar com ' + nomePet(dono) : `Fazer carinho em ${nomePet(dono)}, pet de ${dono.nome || 'colega'}`;
  }
  if (a.snack) return ITEM[eq.snack] ? (ehBebida(ITEM[eq.snack]) ? 'Beber: ' : 'Comer: ') + ITEM[eq.snack].nome.toLowerCase() : '';
  if (a.atracao) return atracaoAtiva() ? ATRACOES[atracao.id].nome : '';
  if (a.objeto === 'treino' && cenario.treino) return cenario.treino.nome + (!noTreino() ? ': fazer o pomodoro aqui' : podeBrincar() ? ': ir para o próximo exercício' : ' · troca de exercício no intervalo');
  return a.objeto && cenario.objetos[a.objeto] ? cenario.objetos[a.objeto].nome : '';
}
canvas.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  const a = estado.usuario && estado.conta ? alvoEm(e) : null;
  sobre = a && a.assento !== undefined ? a.assento : -1;
  const txt = dicaDe(a);
  dicaObjeto.hidden = !txt;
  if (txt) {
    dicaObjeto.textContent = txt + (podeBrincar() || a.telao || a.lousa || a.mesa || a.objeto === 'treino' ? '' : ' · no intervalo');
    dicaObjeto.style.transform = `translate(${e.clientX + 14}px,${e.clientY + 18}px)`;
  }
  canvas.style.cursor = (sobre >= 0 && mesa.assentos[sobre].livre) || txt ? 'pointer' : 'grab';
});
canvas.addEventListener('pointerleave', () => { sobre = -1; dicaObjeto.hidden = true; });
canvas.addEventListener('pointerdown', e => { toque = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener('pointerup', e => {
  if (!toque) return;
  const moveu = Math.hypot(e.clientX - toque.x, e.clientY - toque.y);
  toque = null;
  if (moveu > 6 || !estado.usuario) return;
  const a = alvoEm(e);
  if (!a) return;
  if (a.pet !== undefined) { if (a.pet !== estado.meu) visitarPet(a.pet); else if (permitido()) abrirMenuPet(); return; }
  if (a.snack) return void comerSnack();
  if (a.atracao) return void usarAtracao();
  if (a.telao) return void abrirMenuTelao();
  if (a.lousa) return void lousa.abrir();
  if (a.mesa) return void voltarParaMesa();
  if (a.objeto) return void usarObjeto(a.objeto);
  const o = vivo(estado.sala.seats[a.assento], agora());
  if (!o) sentar(a.assento);
  else if (o.uid !== uid()) toast(`Esse assento é de ${o.nome || 'outra pessoa'}.`);
});

// ───────────────────────── Login ─────────────────────────

function primeiroNome(n) { return String(n || '').trim().split(/\s+/)[0].slice(0, 20).replace(MEIO_EMOJI, ''); }

async function aoUsuario(u) {
  if (cancelarConta) { cancelarConta(); cancelarConta = null; }
  assinarMetas(u);
  if (!u) {
    querVoz = false;
    if (voz) voz.trocarSala('');
    lousa.trocarSala('');
    lousa.fechar();
    estado.usuario = null;
    if (cancelarAssinatura) { cancelarAssinatura(); cancelarAssinatura = null; }
    estado.servidor = null;
    pendentes = [];
    estado.sala = salaNova();
    estado.quero = -1;
    estado.conta = null;
    estado.at = estado.ef = estado.re = null;
    contaBruta = null;
    criando = false;
    salaCarregada = false;
    for (const m of document.querySelectorAll('.fundo-modal')) m.hidden = m.id !== 'login';
    if (!formLogin.isConnected) $('#login .cartao').insertBefore(formLogin, $('#login-erro'));
    campoSenha.value = '';
    $('#login-erro').hidden = true;
    $('#painel-conta').hidden = true; $('#painel-livro').hidden = true;
    ultimoTexto = '';
    renderConta();
    renderSala();
    return;
  }
  $('#login').hidden = true;
  if (formLogin.isConnected) formLogin.remove();
  estado.usuario = u;
  try { await estado.backend.acertarRelogio(u.uid); } catch (e) { tratarErro(e); }
  $('#btn-moedas-teste').hidden = estado.backend.tipo !== 'local';
  ultimoTexto = '';
  cancelarConta = estado.backend.assinar('u-' + u.uid, aoConta, tratarErro);
  entrarSala(idDaHash());
}

// ── Ícone 3D da tela de entrada: o tomate-timer da Pomotopia, girando devagar.
const modalLogin = $('#login');
const marcaTomate = $('#marca-tomate'), ctxMarca = marcaTomate.getContext('2d');
const iconeLogin = (() => {
  const cv = $('#icone-login');
  let r = null, c = null, cam = null, tomate = null, falhou = false;
  function preparar() {
    r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.toneMapping = THREE.NeutralToneMapping;
    r.setSize(cv.clientWidth || 150, cv.clientHeight || 120, false);
    c = new THREE.Scene();
    c.add(new THREE.HemisphereLight('#fff6ea', '#c9a58a', 2.1));
    const sol = new THREE.DirectionalLight('#ffffff', 2.4);
    sol.position.set(1.6, 2.6, 3);
    c.add(sol);
    cam = new THREE.PerspectiveCamera(30, (cv.clientWidth || 150) / (cv.clientHeight || 120), 0.1, 20);
    cam.position.set(0, 0.75, 3.5);
    cam.lookAt(0, 0.04, 0);
    const M = (cor, o) => new THREE.MeshStandardMaterial(Object.assign({ color: cor, roughness: 0.45 }, o));
    const malha = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };
    tomate = new THREE.Group();
    const corpo = malha(new THREE.SphereGeometry(0.62, 40, 28), M('#e5402e', { roughness: 0.32 }));
    corpo.scale.y = 0.86;
    tomate.add(corpo);
    // Faixa do timer, com os tracinhos dos minutos, e o ponteiro em cima.
    tomate.add(malha(new THREE.CylinderGeometry(0.628, 0.628, 0.13, 48, 1, true), M('#fff7ea', { roughness: 0.6 })));
    const tinta = M('#3a2a22', { roughness: 0.7 });
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2, grande = i % 2 === 0;
      const traco = malha(new THREE.BoxGeometry(0.014, grande ? 0.075 : 0.04, 0.012), tinta, Math.sin(a) * 0.632, grande ? 0 : -0.016, Math.cos(a) * 0.632);
      traco.rotation.y = a;
      tomate.add(traco);
    }
    const ponteiro = malha(new THREE.ConeGeometry(0.045, 0.09, 3), M('#fff7ea', { roughness: 0.6 }), 0, 0.125, 0.585);
    ponteiro.rotation.x = Math.PI;
    tomate.add(ponteiro);
    // Cabinho e folhas.
    const verde = M('#3f9b4b', { roughness: 0.6 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const f = malha(new THREE.ConeGeometry(0.11, 0.42, 5), verde, Math.cos(a) * 0.17, 0.5, Math.sin(a) * 0.17);
      f.rotation.set(0, -a, -Math.PI / 2 + 0.38, 'YXZ');
      f.scale.z = 0.4;
      tomate.add(f);
    }
    tomate.add(malha(new THREE.CylinderGeometry(0.04, 0.055, 0.2, 8), verde, 0, 0.6, 0));
    c.add(tomate);
    const sombra = malha(new THREE.CircleGeometry(0.5, 32), new THREE.MeshBasicMaterial({ color: '#7a5a3a', transparent: true, opacity: 0.16 }), 0, -0.62, 0);
    sombra.rotation.x = -Math.PI / 2;
    c.add(sombra);
  }
  return {
    desenhar(t) {
      if (falhou) return;
      if (!r) { try { preparar(); } catch (e) { falhou = true; cv.hidden = true; return; } }
      tomate.rotation.set(0.08, t * 0.7, 0.1);
      tomate.position.y = Math.sin(t * 1.7) * 0.035;
      r.render(c, cam);
    },
    // Copia o quadro recém-desenhado para outro canvas (a marca do topo), na mesma hora, antes de o desenho sumir.
    copiarPara(ctx, w, h) {
      if (falhou || !r) return;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(cv, 0, 0, w, h);
    }
  };
})();

// ── Entrada por nome de usuário e senha
// É um <form> de verdade, com os campos marcados (autocomplete) para o navegador ou o gerenciador
// de senhas oferecer para salvar e preencher sozinho da próxima vez. O nome é único: quem decide
// é a nuvem, que recusa criar uma conta com um nome que já existe.
const formLogin = $('#form-login'), campoUsuario = $('#login-usuario'), campoSenha = $('#login-senha');
let modoLogin = 'entrar';
const ERROS_LOGIN = {
  'auth/email-already-in-use': 'Esse nome de usuário já existe. Escolha outro — ou, se ele for seu, use a aba Entrar.',
  'auth/invalid-credential': 'Usuário ou senha incorretos. Se ainda não tem conta, use a aba Criar conta.',
  'auth/invalid-login-credentials': 'Usuário ou senha incorretos. Se ainda não tem conta, use a aba Criar conta.',
  'auth/wrong-password': 'Usuário ou senha incorretos.',
  'auth/user-not-found': 'Esse usuário não existe. Use a aba Criar conta.',
  'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.',
  'auth/invalid-email': 'Nome de usuário inválido.',
  'auth/too-many-requests': 'Muitas tentativas seguidas. Espere um pouco e tente de novo.',
  'auth/network-request-failed': 'Sem conexão com a internet. Tente de novo.',
  'auth/operation-not-allowed': 'A entrada por usuário e senha ainda não foi ligada no Firebase (Authentication → Método de login → E-mail/senha).'
};
function definirModoLogin(m) {
  modoLogin = m;
  const criar = m === 'criar';
  $('#aba-entrar').setAttribute('aria-selected', String(!criar));
  $('#aba-criar').setAttribute('aria-selected', String(criar));
  campoSenha.autocomplete = criar ? 'new-password' : 'current-password';
  $('#btn-entrar').textContent = criar ? 'Criar conta' : 'Entrar';
  $('#login-erro').hidden = true;
}
$('#aba-entrar').onclick = () => definirModoLogin('entrar');
$('#aba-criar').onclick = () => definirModoLogin('criar');
$('#login-mostrar').onchange = e => { campoSenha.type = e.target.checked ? 'text' : 'password'; };
// Minúsculas e sem acento: "João" e "joao" são o mesmo usuário.
const limparUsuario = v => v.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
formLogin.addEventListener('submit', async e => {
  e.preventDefault();
  const erro = $('#login-erro'), botao = $('#btn-entrar');
  const falha = msg => { erro.textContent = msg; erro.hidden = false; };
  const usuario = limparUsuario(campoUsuario.value), senha = campoSenha.value;
  erro.hidden = true;
  if (!/^(?=.{3,20}$)[a-z0-9]+(?:[._-][a-z0-9]+)*$/.test(usuario)) return void falha('O nome de usuário tem de 3 a 20 caracteres, sem espaços: letras e números, e no meio pode ter ponto, traço ou _.');
  if (senha.length < 6) return void falha('A senha precisa ter pelo menos 6 caracteres.');
  if (!estado.backend || !estado.backend.entrarComSenha) return void falha('O login ainda está carregando. Tente de novo em instantes.');
  campoUsuario.value = usuario;
  botao.disabled = true;
  try {
    if (modoLogin === 'criar') await estado.backend.criarConta(usuario, senha);
    else await estado.backend.entrarComSenha(usuario, senha);
    // Onde o navegador tem essa API (Chrome, Edge...), pede para guardar o usuário e a senha.
    // Nos demais, o próprio envio do formulário faz o navegador oferecer.
    try {
      if (window.PasswordCredential && navigator.credentials) navigator.credentials.store(new PasswordCredential({ id: usuario, password: senha, name: usuario })).catch(() => {});
    } catch { /* quem decide é o navegador */ }
    try { history.replaceState(history.state, '', location.href); } catch { /* idem */ }
  } catch (err) {
    falha(ERROS_LOGIN[err && err.code] || 'Não foi possível entrar: ' + (err && err.message ? err.message : err));
    if (err && err.code === 'auth/email-already-in-use') { campoUsuario.focus(); campoUsuario.select(); }
  } finally {
    botao.disabled = false;
  }
});

$('#btn-sair').onclick = async () => {
  estado.quero = -1;
  querVoz = false;
  if (voz) await voz.sair();
  await descarregar();
  await sairDoAssento(estado.salaId);
  if (estado.backend.tipo === 'local' && !estado.backend.comLogin) { location.search = ''; return; }
  estado.backend.sair();
};
addEventListener('pagehide', () => { if (voz) voz.sair(); anotarVolta(); descarregar(); if (estado.meu >= 0) sairDoAssento(estado.salaId); });
document.addEventListener('visibilitychange', () => {
  darFolga(3000);
  if (document.hidden) descarregar();
  else { batida(); tique(); }
});

// ───────────────────────── Laços ─────────────────────────

const relogio = new THREE.Clock(), ativos = new Set(), participantes = [], treinando = [], passantes = [];
let tCena = 0;
// Avança a cena (câmera, cenário, personagens) em dt segundos.
// ── Encontro de pets: de tempos em tempos, dois bichos à toa se juntam para brincar.
// Vale para os pets de dois jogadores e para o bicho do cenário. A escolha segue o relógio,
// então todo mundo na sala vê o mesmo par.
const ENC_JANELA = 40, ENC_DURA = 18, ENC_RAIO = 2.55;
let encontro = null, tEncEmote = 0;
const encontroDe = (i, k) => (encontro ? encontro[i + ':' + (k || 0)] || null : null);
function planejarEncontros(dt) {
  const seg = Date.now() / 1000, n = Math.floor(seg / ENC_JANELA), bicho = cenario && cenario.pet;
  let chamado = null;
  encontro = null;
  if (seg - n * ENC_JANELA < ENC_DURA) {
    const livres = [];
    bonecos.forEach((o, i) => { if (o) for (const k of o.b.petsLivres) livres.push([i, k]); });
    const total = livres.length + (bicho && bicho.livre ? 1 : 0);
    if (total >= 2) {
      const ia = n % total, ib = (ia + 1 + (n * 7) % (total - 1)) % total;
      const a = livres[Math.min(ia, ib)], b = Math.max(ia, ib) < livres.length ? livres[Math.max(ia, ib)] : null;
      const pa = bonecos[a[0]].b.posPetDe(a[1]), na = bonecos[a[0]].b.ninhoDe(a[1]), ca = a.join(':');
      let juntos = false, meio;
      if (b) {
        const pb = bonecos[b[0]].b.posPetDe(b[1]), nb = bonecos[b[0]].b.ninhoDe(b[1]);
        const aa = Math.atan2(na[1], na[0]);
        let d = Math.atan2(nb[1], nb[0]) - aa;
        if (d > Math.PI) d -= Math.PI * 2; else if (d <= -Math.PI) d += Math.PI * 2;
        const m = aa + d / 2, s = Math.sign(d) * 0.09;
        const ta = [Math.cos(m - s) * ENC_RAIO, Math.sin(m - s) * ENC_RAIO], tb = [Math.cos(m + s) * ENC_RAIO, Math.sin(m + s) * ENC_RAIO];
        juntos = Math.hypot(pa[0] - pb[0], pa[1] - pb[1]) < 0.7;
        encontro = { [ca]: { alvo: ta, olhar: tb, brinca: juntos }, [b.join(':')]: { alvo: tb, olhar: ta, brinca: juntos } };
        meio = [(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2];
      } else {
        const r = Math.hypot(na[0], na[1]) || 1, perto = [na[0] + na[0] / r * 0.55, na[1] + na[1] / r * 0.55];
        juntos = Math.hypot(pa[0] - bicho.pos[0], pa[1] - bicho.pos[1]) < 0.8;
        chamado = { alvo: perto, olhar: na };
        encontro = { [ca]: { alvo: null, olhar: bicho.pos, brinca: juntos } };
        meio = [(pa[0] + bicho.pos[0]) / 2, (pa[1] + bicho.pos[1]) / 2];
      }
      tEncEmote += dt;
      if (juntos && tEncEmote > 1.6) {
        tEncEmote = 0;
        emotes.soltar(Math.random() < 0.6 ? '♥' : '♪', { x: meio[0], y: cenario.altura(meio[0], meio[1]) + 0.5, z: meio[1] }, '#ff8fab', 0.17);
      }
    }
  }
  if (bicho) bicho.chamar(chamado);
}
function simular(dt) {
  const t = tCena += dt;
  if (giro) avancarGiro(dt);
  seguirCamera(dt);
  controles.update();
  const pronto = !!estado.usuario && !!estado.conta && !!estado.conta.char;
  ativos.clear();
  for (const o of bonecos) if (o && o.b.onde && o.b.onde !== 'assento') ativos.add(o.b.onde);
  treinando.length = 0;
  passantes.length = 0;
  for (const o of bonecos) { const tr = o && o.b.treino; if (tr) treinando.push(tr); else if (o && o.b.emMovimento) passantes.push(o.b.pos); }
  if (cenario) cenario.atualizar(t, dt, camera, { ativos, emotes, marcas: pronto && estado.meu >= 0 && podeBrincar(), sentado: pronto && estado.meu >= 0, treinando, passantes });
  if (clima) clima.atualizar(dt, t);
  mesa.atualizar(t, dt, camera, { fase: pausadoAtual ? 'espera' : faseAtual, marcadores: pronto && estado.meu < 0, sobre });
  planejarEncontros(dt);
  for (const o of bonecos) if (o) o.b.atualizar(t, dt);
  if (atracao) {
    participantes.length = 0;
    for (let i = 0; i < 4; i++) if (bonecos[i] && bonecos[i].b.onde === 'atracao') participantes.push(i);
    atracao.atualizar(t, dt, { participantes });
    if (atracao.acabou) { atracao.descartar(); atracao = null; cenario.mapa.visita(null); }
  }
  emotes.atualizar(dt);
  humores.atualizar(t, dt, camera, (i, v) => (bonecos[i] && bonecos[i].b.astral ? null : topoDe(i, v)));   // na projeção astral, o rosto dá lugar ao fantasma
  reacoes.atualizar(dt, camera);
  musica.atualizar(volumesMusica());
}
// Ritmo do desenho: até 60 quadros por segundo (telas de 120 ou 144 Hz não ganham nada com mais) e 30 quando a
// pessoa está trabalhando em outra janela. A folga de 3 ms evita pular quadro por causa do arredondamento do navegador.
let tQuadro = 0;
function animar(agora) {
  requestAnimationFrame(animar);
  if (naAbertura) return;   // a abertura cobre a tela inteira: a cena 3D descansa
  const intervalo = document.hasFocus() ? 1000 / 60 : 1000 / 30;
  if (agora - tQuadro < intervalo - 3) return;
  tQuadro = agora - tQuadro > intervalo * 2 ? agora : tQuadro + intervalo;
  const dt = Math.min(relogio.getDelta(), 0.1);
  medirQuadro();
  simular(dt);
  desenharCena();
  telao.atualizar();
  posicionarRotulos();
  if (!modalGuarda.hidden) previa.desenhar(tCena, dt);
  // O tomate gira na tela de entrada e, depois dela, na marca do topo (a cada quatro quadros, que é pequeno).
  if (!modalLogin.hidden) iconeLogin.desenhar(tCena);
  else if (nQuadro % 4 === 0 && marcaTomate.offsetParent) { iconeLogin.desenhar(tCena); iconeLogin.copiarPara(ctxMarca, marcaTomate.width, marcaTomate.height); }
}

function ligarRelogio() {
  let n = 0;
  const bater = () => {
    tique();
    if (++n % (BATIDA / 500) === 0) batida();
    if (n % 10 === 0) { anunciarSala(); renderSalasLista(); }
  };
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
  renderSala();
  requestAnimationFrame(animar);
  ligarRelogio();
  if (new URLSearchParams(location.search).has('local')) {
    estado.backend = criarBackendLocal();
    // Para testar pelo console no modo local.
    window.pomodoro = { TREINO, usarObjeto, voltarParaMesa, etapasDoTreino, trocarCenario, abrirGeladeira, abrirLeitor, abrirPresente, montarMini, nivel: n => (n === undefined ? nivel : definirNivel(n)), medidor, medirQuadro, mostrarResumo, visitarPet, posarParaFoto, quemFotografa, adiantarVariar: ms => { ultimaAcao -= ms; }, removerPessoa, lousa, reagirMsg, lerLivro, comerSnack, mostrarPremio, abrirTarot, consultarTarot, quemLeTarot, telao, humores, reacoes, reagir, definirHumor, passarVideo, pararVideo, verTelao, estado, bonecos, pend, mutar, mutarConta, acoes, tique, calcular, agora, camera, controles, cenario: () => cenario, clima: () => clima, atracao: () => atracao, etapas, cena, mesa, renderer, usar: usarObjeto, usarDiversao, mudarEq, mudarChar, ITEM, ITENS, musica, volumesMusica, usarAtracao, brincarPet, abrirMenuPet, comerSnack, avancar: s => { for (let i = 0; i < s * 20; i++) simular(0.05); } };
  } else {
    try {
      estado.backend = await criarBackendFirebase();
    } catch (e) {
      console.error(e);
      $('#login').hidden = false;
      $('#login-erro').textContent = 'Não foi possível carregar o login. Verifique a conexão e recarregue a página.';
      $('#login-erro').hidden = false;
      $('#btn-entrar').disabled = true;
      return;
    }
  }
  iniciarVoz(estado.backend.tipo === 'local' && new URLSearchParams(location.search).get('voz') === 'teste');
  if (window.pomodoro) window.pomodoro.voz = voz;
  estado.backend.aoMudarUsuario(aoUsuario);
}
iniciar();
