// Controla um personagem pelo cenário: senta e levanta, anda até os objetos contornando a mesa,
// busca o snack na geladeira, marca o quadro de pomodoros e leva junto o pet e os itens da mesa.
import * as THREE from 'three';
import { criarPersonagem } from './personagem.js?v=2';
import { criarItem, criarPet, criarLivro, criarProp, descartarObjeto } from './itens3d.js?v=2';
import { LIVRO, normalizarEq } from './catalogo.js?v=2';

const ANEL = 2.05;   // raio do caminho em volta da mesa
const OBST = 1.9;    // mesa + cadeiras: ninguém atravessa
const V = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E = new THREE.Euler();

const difAng = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const aprox = (a, b, k) => a + difAng(a, b) * Math.min(1, k);
const suave = k => k * k * (3 - 2 * k);

// O segmento P→Q passa por dentro da mesa?
function bloqueado(p, q) {
  const dx = q[0] - p[0], dz = q[1] - p[1], c = dx * dx + dz * dz;
  const k = c ? Math.min(1, Math.max(0, -(p[0] * dx + p[1] * dz) / c)) : 0;
  return Math.hypot(p[0] + dx * k, p[1] + dz * k) < OBST;
}

// Pontos por onde passar para ir de A até B dando a volta na mesa.
export function tracarRota(ax, az, bx, bz) {
  const pts = [];
  let cur = [ax, az], fim = [bx, bz], extra = null;
  const rA = Math.hypot(ax, az), rB = Math.hypot(bx, bz);
  if (rA < ANEL) { const k = ANEL / (rA || 1); cur = [ax * k, az * k]; pts.push(cur); }
  if (rB < ANEL) { const k = ANEL / (rB || 1); extra = fim; fim = [bx * k, bz * k]; }
  let a = Math.atan2(cur[1], cur[0]);
  const aF = Math.atan2(fim[1], fim[0]);
  for (let i = 0; i < 24 && bloqueado(cur, fim); i++) {
    const d = difAng(a, aF);
    if (Math.abs(d) < 0.3) break;
    a += Math.sign(d) * 0.3;
    cur = [Math.cos(a) * ANEL, Math.sin(a) * ANEL];
    pts.push(cur);
  }
  pts.push(fim);
  if (extra) pts.push(extra);
  return pts;
}

// o: { pai, mesa, assento, emotes, cenario: () => cenário atual, char, eq, aoChegar(id) }
export function criarBoneco(o) {
  const a = o.mesa.assentos[o.assento];
  const grupo = new THREE.Group();
  o.pai.add(grupo);
  const pers = criarPersonagem(o.char);
  grupo.add(pers.grupo);

  o.mesa.grupo.updateMatrixWorld(true);
  const doAssento = (lx, lz) => { V.set(lx, 0, lz); a.grupo.localToWorld(V); return [V.x, V.z]; };
  const SENTADO = doAssento(0, 0.06);
  const LADOS = [doAssento(0.6, -0.04), doAssento(-0.6, -0.04)];
  const NINHO = doAssento(0.74, -0.5), P_BRINQUEDO = doAssento(1.05, -0.5), P_PETISCO = doAssento(0.74, -0.85);
  const ladoPerto = p => (Math.hypot(LADOS[0][0] - p[0], LADOS[0][1] - p[1]) <= Math.hypot(LADOS[1][0] - p[0], LADOS[1][1] - p[1]) ? LADOS[0] : LADOS[1]);

  let eq = normalizarEq(null), at = null, efeito = '', fase = 'ocioso', pausado = false;
  let x = SENTADO[0], z = SENTADO[1], y = 0, rot = a.rot, rotAlvo = a.rot;
  let estado = 'lugar', aqui = null, destino = null, rota = [], salto = null;
  let passo = 0, tEmote = 0, tPegar = 0, pegou = '', carregando = false, tarefa = null;
  let naMao = null, chaveMao = '';
  const mesa = { computador: null, planta: null, snack: null };   // o que fica sobre a mesa
  const chao = { brinquedo: null, petisco: null };
  let pet = null, petPos = NINHO.slice(), petRot = a.rot + Math.PI, descanso = NINHO, trilha = [], ultimaMigalha = SENTADO.slice();

  function lugar(id) {
    if (id === 'assento') return { id, pos: SENTADO, rot: a.rot, base: 'sentado', hip: 0.58, chegada: 'lado', elev: 0 };
    const c = o.cenario();
    if (id === 'quadro') {
      const q = c.quadro.grupo, r = q.rotation.y;
      return { id, pos: [q.position.x + Math.sin(r) * 0.6, q.position.z + Math.cos(r) * 0.6], rot: r + Math.PI, base: 'pe', gesto: 'escrever', elev: 0 };
    }
    const d = c.objetos[id];
    if (!d) return null;
    const r = d.olhar ? Math.atan2(d.olhar[0] - d.pos[0], d.olhar[1] - d.pos[1]) : d.rot || 0;
    const senta = d.base === 'sentado' || d.base === 'chao';
    const chegada = d.chegada || (senta ? [d.pos[0] + Math.sin(r) * 0.55, d.pos[1] + Math.cos(r) * 0.55] : null);
    return { id, pos: d.pos, rot: r, base: d.base || 'pe', hip: d.hip, gesto: d.gesto, chegada, elev: d.elev || 0, emote: d.emote, prop: d.prop };
  }
  aqui = lugar('assento');

  const chaveAt = () => (at ? at.k + ':' + (at.v || '') + ':' + (at.t || 0) : '');
  function idDestino() {
    if (fase === 'foco') return 'assento';
    if (tarefa) return 'quadro';
    if (at) {
      if (at.k === 'geladeira' && at.v && pegou === chaveAt()) return 'assento';
      if (o.cenario().objetos[at.k]) return at.k;
    }
    return 'assento';
  }

  function pular(para, rotFinal, base1, hip1, aoFim) {
    salto = { x0: x, z0: z, r0: rot, x1: para[0], z1: para[1], r1: rotFinal, k: 0, base0: aqui ? aqui.base : 'pe', hip0: aqui ? aqui.hip : 0, base1, hip1, aoFim };
    estado = 'pulando';
  }
  function assentar(l) {
    estado = 'lugar';
    aqui = l;
    if (l.id === 'assento') { carregando = false; descanso = NINHO; }
    else descanso = l.chegada ? [l.chegada[0] + Math.cos(l.rot) * 0.35, l.chegada[1] - Math.sin(l.rot) * 0.35] : [l.pos[0] + Math.cos(l.rot) * 0.45, l.pos[1] - Math.sin(l.rot) * 0.45];
    if (o.aoChegar) o.aoChegar(l.id);
  }
  function planejar(id) {
    destino = lugar(id) || lugar('assento');
    const entrada = destino.chegada === 'lado' ? ladoPerto([x, z]) : destino.chegada || destino.pos;
    rota = tracarRota(x, z, entrada[0], entrada[1]);
    estado = 'andando';
  }

  // ── O que a mão segura
  function segurar(chave) {
    if (naMao) { naMao.removeFromParent(); descartarObjeto(naMao); naMao = null; }
    chaveMao = chave;
    if (!chave) return;
    const [tipo, id] = chave.split(':');
    naMao = tipo === 'livro' ? criarLivro(LIVRO[id] ? LIVRO[id].cor : '#4a90d9') : tipo === 'item' ? criarItem(id) : criarProp(id);
    if (!naMao) return;
    const u = naMao.userData;
    (u.onde === 'frente' ? pers.frente : pers.maoD).add(naMao);
    if (u.pos) naMao.position.set(u.pos[0], u.pos[1], u.pos[2]);
    naMao.rotation.set(u.incl || 0, 0, u.rolar || 0);
  }
  // Mantém o objeto nivelado, virado para onde o personagem olha.
  function firmar(obj, inclinacao) {
    obj.parent.getWorldQuaternion(Q).invert();
    obj.quaternion.copy(Q.multiply(Q2.setFromEuler(E.set(inclinacao, rot, 0, 'YXZ'))));
  }

  // ── Itens equipados
  function trocar(guarda, slot, id, pai, pos) {
    if (guarda[slot] && guarda[slot].userData.id === id) return;
    if (guarda[slot]) { guarda[slot].removeFromParent(); descartarObjeto(guarda[slot]); guarda[slot] = null; }
    const obj = id ? criarItem(id) : null;
    if (!obj) return;
    if (pos) obj.position.set(pos[0], o.cenario().altura(pos[0], pos[1]), pos[1]);
    pai.add(obj);
    guarda[slot] = obj;
  }
  function trocarPet(id) {
    if (pet && pet.id === id) return;
    if (pet) { pet.grupo.removeFromParent(); descartarObjeto(pet.grupo); pet = null; }
    pet = id ? criarPet(id) : null;
    if (!pet) return;
    if (pet.noOmbro) pers.ombroPet.add(pet.grupo);
    else { o.pai.add(pet.grupo); petPos = estado === 'lugar' && aqui.id === 'assento' ? NINHO.slice() : [x, z]; trilha = []; }
  }
  function equipar(novo) {
    eq = normalizarEq(novo);
    trocar(mesa, 'computador', eq.computador, a.ancoraPC);
    trocar(mesa, 'planta', eq.planta, a.ancoraPlanta);
    trocar(mesa, 'snack', eq.snack, a.ancoraSnack);
    trocar(chao, 'brinquedo', eq.pet ? eq.brinquedo : '', o.pai, P_BRINQUEDO);
    trocar(chao, 'petisco', eq.pet ? eq.petisco : '', o.pai, P_PETISCO);
    trocarPet(eq.pet);
  }
  equipar(o.eq);

  function gestoSentado() {
    if (fase === 'foco') return pausado ? 'ocioso' : 'foco';
    if (at && at.k === 'ler' && LIVRO[at.v]) return 'ler';
    if (at && at.k === 'div') return eq.diversao || 'celular';
    if (fase === 'fim') return 'festa';
    if (eq.snack && !snackPendente()) return 'comer';
    return fase === 'pausa' ? 'pausa' : 'ocioso';
  }
  const snackPendente = () => !!(at && at.k === 'geladeira' && at.v && pegou !== chaveAt());

  function concluirTarefa() {
    if (tarefa && !tarefa.feito) { tarefa.feito = true; tarefa.cb(); }
    tarefa = null;
  }

  function cabecaNoMundo(v, acima = 0.36) {
    pers.cabeca.getWorldPosition(v);
    v.y += acima;
    return v;
  }

  function atualizarPet(t, dt, vel) {
    if (!pet) return;
    if (pet.noOmbro) { pet.atualizar(t, dt, 'parado', 0); return; }
    const parado = estado === 'lugar';
    if (Math.hypot(x - ultimaMigalha[0], z - ultimaMigalha[1]) > 0.12) { ultimaMigalha = [x, z]; trilha.push(ultimaMigalha); }
    const alvo = trilha.length > (parado ? 0 : 4) ? trilha[0] : parado ? descanso : null;
    let andando = false;
    if (alvo) {
      const dx = alvo[0] - petPos[0], dz = alvo[1] - petPos[1], d = Math.hypot(dx, dz), p = Math.max(1.3, vel * 1.1) * dt;
      if (d <= p || d < 0.02) { petPos = alvo.slice(); if (alvo === trilha[0]) trilha.shift(); }
      else { petPos[0] += dx / d * p; petPos[1] += dz / d * p; petRot = aprox(petRot, Math.atan2(dx, dz), dt * 12); andando = true; }
    }
    let modo = 'parado';
    if (andando) modo = 'andando';
    else if (parado && aqui.id === 'assento') {
      const vez = Math.floor(t / 9) % 2;
      let olhar = null;
      if (fase === 'foco' && !pausado) modo = 'dormindo';
      else if (eq.petisco && (vez === 0 || !eq.brinquedo)) { modo = vez === 0 ? 'comendo' : 'parado'; olhar = P_PETISCO; }
      else if (eq.brinquedo) { modo = vez === 1 ? 'brincando' : 'parado'; olhar = P_BRINQUEDO; }
      petRot = aprox(petRot, olhar ? Math.atan2(olhar[0] - petPos[0], olhar[1] - petPos[1]) : a.rot + Math.PI, dt * 6);
    } else if (parado) petRot = aprox(petRot, Math.atan2(x - petPos[0], z - petPos[1]), dt * 6);
    pet.grupo.position.set(petPos[0], o.cenario().altura(petPos[0], petPos[1]), petPos[1]);
    pet.grupo.rotation.y = petRot;
    pet.atualizar(t, dt, modo, vel);
  }

  function atualizar(t, dt) {
    const cen = o.cenario(), grav = cen.grav || 1;
    const vel = 1.45 * (efeito === 'acelerado' ? 1.45 : efeito === 'zen' ? 0.7 : 1) * (grav < 1 ? 0.8 : 1);
    if (tarefa && (fase === 'foco' || (tarefa.vida += dt) > 16)) concluirTarefa();
    const dId = idDestino();

    if (estado === 'lugar') {
      if (aqui.id !== dId) {
        if (aqui.chegada) {
          const ref = (lugar(dId) || aqui).pos;
          const p = aqui.chegada === 'lado' ? ladoPerto(ref) : aqui.chegada;
          pular(p, Math.atan2(p[0] - x, p[1] - z), 'pe', 0, () => { estado = 'livre'; });
        } else estado = 'livre';
        if (estado === 'livre') aqui = null;
      } else {
        rot = aprox(rot, aqui.rot, dt * 10);
        if (aqui.id === 'geladeira' && snackPendente()) {
          tPegar += dt;
          if (tPegar > 0.85) { pegou = chaveAt(); carregando = true; tPegar = 0; }
        } else tPegar = 0;
        if (tarefa && aqui.id === 'quadro') {
          tarefa.t += dt;
          if (!tarefa.feito && tarefa.t > 1.5) { tarefa.feito = true; tarefa.cb(); o.emotes.soltar('✓', cabecaNoMundo(V), '#7ef0a0', 0.26); }
          if (tarefa.t > 2.5) tarefa = null;
        }
      }
    }
    if (estado === 'livre') planejar(dId);
    if (estado === 'andando') {
      if (destino.id !== dId) planejar(dId);
      let resta = vel * dt;
      while (resta > 0 && rota.length) {
        const dx = rota[0][0] - x, dz = rota[0][1] - z, d = Math.hypot(dx, dz);
        if (d <= resta) { x = rota[0][0]; z = rota[0][1]; resta -= d; rota.shift(); }
        else { x += dx / d * resta; z += dz / d * resta; rotAlvo = Math.atan2(dx, dz); resta = 0; }
      }
      passo += dt * vel * (grav < 1 ? 3.4 : 6.6);
      rot = aprox(rot, rotAlvo, dt * 12);
      if (!rota.length) {
        const l = destino;
        if (l.chegada) { aqui = null; pular(l.pos, l.rot, l.base, l.hip, () => assentar(l)); }
        else assentar(l);
      }
    }
    let subida = 0;
    if (estado === 'pulando') {
      const s = salto;
      s.k = Math.min(1, s.k + dt / (grav < 1 ? 0.62 : 0.4));
      const e = suave(s.k);
      x = s.x0 + (s.x1 - s.x0) * e;
      z = s.z0 + (s.z1 - s.z0) * e;
      rot = s.r0 + difAng(s.r0, s.r1) * e;
      subida = Math.sin(Math.PI * s.k) * (grav < 1 ? 0.36 : 0.15);
      if (s.k >= 1) { salto = null; aqui = null; s.aoFim(); }
    }

    // Postura e gesto
    const st = { base: 'pe', gesto: 'emPe', hip: 0, passo, grav, efeito, carregando: false, dormindo: false };
    if (estado === 'andando') { st.base = 'andar'; st.gesto = ''; st.carregando = carregando; }
    else if (estado === 'pulando') {
      const meio = salto.k < 0.5;
      st.base = meio ? salto.base0 : salto.base1;
      st.hip = meio ? salto.hip0 : salto.hip1;
      st.gesto = '';
      st.carregando = carregando;
    } else if (estado === 'lugar') {
      st.base = aqui.base;
      st.hip = aqui.hip;
      st.gesto = aqui.id === 'assento' ? gestoSentado() : aqui.gesto;
      st.dormindo = st.gesto === 'dormir';
    }

    const alvoY = cen.altura(x, z) + (estado === 'lugar' ? aqui.elev : 0);
    y += (alvoY - y) * Math.min(1, dt * 12);
    grupo.position.set(x, y + subida, z);
    grupo.rotation.y = rot;
    pers.atualizar(t, dt, st);

    // Mão: livro, diversão ou o objeto da interação
    let chave = '';
    if (estado === 'lugar') {
      if (aqui.id === 'assento') {
        if (st.gesto === 'ler') chave = 'livro:' + at.v;
        else if (at && at.k === 'div' && fase !== 'foco') chave = 'item:' + (eq.diversao || 'celular');
      } else if (aqui.prop) chave = 'prop:' + aqui.prop;
    }
    if (chave !== chaveMao) segurar(chave);
    if (naMao) {
      if (naMao.userData.animar) naMao.userData.animar(t);
      if (naMao.userData.firme !== undefined) firmar(naMao, naMao.userData.firme);
    }

    // Snack: escondido até ser buscado, na mão durante o caminho e nas mordidas, na mesa no resto do tempo
    const sn = mesa.snack;
    if (sn) {
      const mordida = estado === 'lugar' && st.gesto === 'comer' && pers.gole > 0.3;
      sn.visible = carregando || !snackPendente();
      const pai = carregando || mordida ? pers.maoD : a.ancoraSnack;
      if (sn.parent !== pai) {
        pai.add(sn);
        sn.position.set(0, pai === a.ancoraSnack ? 0 : -0.05, pai === a.ancoraSnack ? 0 : 0.03);
        sn.quaternion.identity();
      }
      if (pai !== a.ancoraSnack) firmar(sn, mordida ? -0.5 * pers.gole : 0);
      if (sn.userData.animar) sn.userData.animar(t);
    }
    const pc = mesa.computador;
    if (pc) {
      if (pc.userData.animar) pc.userData.animar(t);
      // Lendo ou se divertindo, o computador sai da frente para dar para ver o que está na mão.
      const u = pc.userData;
      if (u.escala0 === undefined) { u.escala0 = pc.scale.x; u.aberto = 1; }
      const guardar = fase !== 'foco' && !!at && ((at.k === 'ler' && !!LIVRO[at.v]) || at.k === 'div');
      u.aberto += ((guardar ? 0 : 1) - u.aberto) * Math.min(1, dt * 9);
      pc.visible = u.aberto > 0.03;
      pc.scale.setScalar(u.escala0 * Math.max(u.aberto, 0.001));
      const tela = pc.userData.tela;
      if (tela) {
        if (!tela.userData.cor) tela.userData.cor = tela.color.clone();
        tela.color.copy(tela.userData.cor).multiplyScalar(fase === 'foco' && !pausado ? 1 : 0.5);
      }
    }
    if (mesa.planta && mesa.planta.userData.animar) mesa.planta.userData.animar(t);

    atualizarPet(t, dt, vel);

    // Emotes
    tEmote += dt;
    const em = estado === 'lugar' && aqui.emote;
    if (em && tEmote > (em[2] || 1)) { tEmote = 0; o.emotes.soltar(em[0], cabecaNoMundo(V, 0.3), em[1], 0.2); }
    else if (!em && efeito === 'acelerado' && tEmote > 1.2) { tEmote = 0; o.emotes.soltar('✦', cabecaNoMundo(V, 0.3), '#ffd166', 0.17); }
    else if (!em && efeito === 'zen' && tEmote > 2.4) { tEmote = 0; o.emotes.soltar('~', cabecaNoMundo(V, 0.3), '#a6e3b0', 0.2); }
    else if (!em && estado === 'lugar' && st.gesto === 'festa' && tEmote > 0.8) { tEmote = 0; o.emotes.soltar('★', cabecaNoMundo(V, 0.3), '#ffd166', 0.2); }
  }

  function reiniciar() {
    concluirTarefa();
    x = SENTADO[0]; z = SENTADO[1]; rot = a.rot; y = 0;
    estado = 'lugar'; aqui = lugar('assento'); rota = []; salto = null; destino = null;
    carregando = false; tPegar = 0; pegou = chaveAt();
    trilha = []; ultimaMigalha = SENTADO.slice(); petPos = NINHO.slice(); descanso = NINHO;
    for (const [slot, pos] of [['brinquedo', P_BRINQUEDO], ['petisco', P_PETISCO]]) if (chao[slot]) chao[slot].position.y = o.cenario().altura(pos[0], pos[1]);
  }

  return {
    grupo,
    assento: o.assento,
    atualizar,
    reiniciar,
    // d: { char, eq, at, efeito }
    definir(d) {
      pers.definir(d.char);
      if (JSON.stringify(normalizarEq(d.eq)) !== JSON.stringify(eq)) equipar(d.eq);
      at = d.at || null;
      efeito = d.efeito || '';
    },
    definirFase(f, p) { fase = f; pausado = !!p; },
    marcarQuadro(cb) { concluirTarefa(); tarefa = { cb, t: 0, vida: 0, feito: false }; },
    topo: v => cabecaNoMundo(v, 0.42),
    get x() { return x; },
    get z() { return z; },
    get emMovimento() { return estado !== 'lugar'; },
    get onde() { return estado === 'lugar' ? aqui.id : ''; },
    // Para onde está indo (ou onde está): usado pela câmera
    get alvo() { const l = estado === 'lugar' ? aqui : destino; return l ? l.pos : [x, z]; },
    descartar() {
      concluirTarefa();
      segurar('');
      for (const g of [mesa, chao]) for (const k in g) if (g[k]) { g[k].removeFromParent(); descartarObjeto(g[k]); g[k] = null; }
      if (pet) { pet.grupo.removeFromParent(); descartarObjeto(pet.grupo); pet = null; }
      pers.descartar();
      o.pai.remove(grupo);
    }
  };
}
