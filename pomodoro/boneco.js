// Controla um personagem pelo cenário: senta e levanta, anda até os objetos contornando a mesa,
// busca o snack na geladeira e come quando clicam nele, marca o quadro de pomodoros, descansa
// no cantinho, brinca com o pet e participa da atração do intervalo longo.
import * as THREE from 'three';
import { criarPersonagem } from './personagem.js?v=75';
import { criarItem, criarPet, criarLivro, criarProp, criarTarot, descartarObjeto, PAPEL } from './itens3d.js?v=75';
import { ITEM, LIVRO, normalizarEq } from './catalogo.js?v=75';
import { criarGuia } from './navegacao.js?v=75';
import { sombraDePessoa, sombraDePet } from './acabamento.js?v=75';

const VOLTA = 2.45;   // raio da corrida com o pet
const MORDIDA = 2.3, MORDIDAS = 1;   // comer o lanche: uma mordida (ou gole) por clique; ele não acaba
const COR_ASTRAL = new THREE.Color('#8ff2ea'), GEO_FIO = new THREE.SphereGeometry(0.014, 8, 6);
GEO_FIO.userData.compartilhada = true;
const V = new THREE.Vector3(), V2 = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E = new THREE.Euler();

const difAng = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const aprox = (a, b, k) => a + difAng(a, b) * Math.min(1, k);
const suave = k => k * k * (3 - 2 * k);
const olharDe = (de, para) => Math.atan2(para[0] - de[0], para[1] - de[1]);

// Gestos que soltam um emote de tempos em tempos: [símbolo, cor, intervalo em segundos]
const EMOTE_GESTO = {
  celular: ['♥', '#ff8fab', 3], bolhas: ['○', '#bfeaff', 1.7], camera: ['✦', '#ffffff', 5.2],
  videogame: ['★', '#ffd166', 4.2], halteres: ['!', '#ffd166', 5.2], festa: ['★', '#ffd166', 0.8]
};

// Quem toca (ou dança de fone) solta notas musicais dos dois lados.
const MUSICAL = { sax: 1, flauta: 1, trompete: 1, bateria: 1, ukulele: 1, dancar: 1 };
const NOTAS = ['♪', '♫', '♩', '♬'], CORES_NOTA = ['#ffd166', '#8ecbff', '#ff9ec4', '#a6e3b0'];

// o: { pai, mesa, assento, emotes, cenario: () => cenário atual, atracao: () => atração do intervalo longo ou null,
//      char, eq, aoChegar(id), aoComer(id) }
export function criarBoneco(o) {
  const a = o.mesa.assentos[o.assento];
  const grupo = new THREE.Group();
  o.pai.add(grupo);
  const pers = criarPersonagem(o.char);
  grupo.add(pers.grupo);
  const pes = sombraDePessoa();      // escurece o chão debaixo dos pés
  o.pai.add(pes.malha);

  o.mesa.grupo.updateMatrixWorld(true);
  const doAssento = (lx, lz) => { V.set(lx, 0, lz); a.grupo.localToWorld(V); return [V.x, V.z]; };
  const SENTADO = doAssento(0, 0.06);
  const LADOS = [doAssento(0.6, -0.04), doAssento(-0.6, -0.04)];
  const NINHO = doAssento(0.74, -0.5), P_BRINQUEDO = doAssento(1.05, -0.5), P_PETISCO = doAssento(0.74, -0.85);
  // Brincadeiras com o pet, atrás da cadeira: onde fica a pessoa, o bicho e quem serve a comida.
  const P_DONO = doAssento(-0.3, -1.0), P_BICHO = doAssento(-0.86, -1.0), P_SERVE = doAssento(0.2, -1.02), P_COME = doAssento(1.03, -0.85);
  const LANCE = (() => { const ang = Math.atan2(P_DONO[1], P_DONO[0]) + 1.0; return [Math.cos(ang) * 2.6, Math.sin(ang) * 2.6]; })();
  let P_LANCE = LANCE;   // onde o brinquedo cai: vai para o lado se ali tiver um objeto
  const ladoPerto = p => (Math.hypot(LADOS[0][0] - p[0], LADOS[0][1] - p[1]) <= Math.hypot(LADOS[1][0] - p[0], LADOS[1][1] - p[1]) ? LADOS[0] : LADOS[1]);

  // Área de clique do lanche que está na mesa.
  const alvoSnack = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.26), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  alvoSnack.position.y = 0.12;
  alvoSnack.userData.snack = true;
  a.ancoraSnack.add(alvoSnack);

  let eq = normalizarEq(null), at = null, efeito = '', fase = 'ocioso', pausado = false;
  let x = SENTADO[0], z = SENTADO[1], y = 0, rot = a.rot, rotAlvo = a.rot;
  let estado = 'lugar', aqui = null, destino = null, rota = [], salto = null;
  let passo = 0, tEmote = 0, tPegar = 0, pegou = '', carregando = false, tarefa = null;
  let tComer = 0, chaveComer = '', comido = '';
  let naMao = null, naOutraMao = null, chaveMao = '', extras = [], nNota = 0;
  const mesa = { computador: null, planta: null, snack: null };   // o que fica sobre a mesa
  const chao = { brinquedo: null, petisco: null };
  let pet = null, petPos = NINHO.slice(), petRot = a.rot + Math.PI, petDescanso = NINHO, petChegou = false;
  const guiaPet = criarGuia();
  let busca = null;
  const VOLTA_PTS = Array.from({ length: 36 }, (_, i) => [Math.cos(i / 36 * Math.PI * 2) * VOLTA, Math.sin(i / 36 * Math.PI * 2) * VOLTA]);

  const divId = () => (ITEM[eq.diversao] ? eq.diversao : 'celular');
  // Celular no modo música (at.v = 'm'): de fone, dançando em pé.
  const comFone = () => !!at && at.k === 'div' && at.v === 'm' && divId() === 'celular';
  // Diversão que se usa sentado à mesa de trabalho (tarot), em vez de ir para o cantinho.
  const divNaMesa = () => fase !== 'foco' && !!at && at.k === 'div' && !!ITEM[divId()].naMesa;
  let tarot = null;
  // Câmera analógica: em vez de ficar no cantinho, a pessoa passeia fotografando o cenário.
  const fotografando = () => !!at && at.k === 'div' && !!ITEM[divId()].passeia;
  const T_FOTO = 7.6;   // segundos parado em cada ponto: dá tempo de mirar, clicar e conferir a foto
  let fotoN = 0, tFoto = 0, chaveFoto = '';
  const relogio = () => (o.agora ? o.agora() : Date.now());
  // Retrato: quem posa fica atrás da própria cadeira e o fotógrafo um pouco adiante, na roda em volta da mesa.
  function pontosRetrato(j) {
    const s = o.mesa.assentos[j];
    V.set(0, 0, 0.06); s.grupo.localToWorld(V);
    const ang = Math.atan2(V.z, V.x), R = 2.35;
    return { modelo: [Math.cos(ang) * R, Math.sin(ang) * R], foto: [Math.cos(ang + 0.72) * R, Math.sin(ang + 0.72) * R] };
  }
  // O que há para fotografar: os objetos do cenário, o telão, os quadros, a mesa e a atração da vez.
  // Devolve [onde ficar, para onde apontar].
  function pontosFoto() {
    const c = o.cenario(), l = [];
    const deFrente = (g, dist) => { const r = g.rotation.y; l.push([[g.position.x + Math.sin(r) * dist, g.position.z + Math.cos(r) * dist], [g.position.x, g.position.z]]); };
    for (const id of Object.keys(c.objetos)) {
      const d = c.objetos[id], alvo = [d.caixa[3], d.caixa[5]];
      let dx = d.pos[0] - alvo[0], dz = d.pos[1] - alvo[1], n = Math.hypot(dx, dz);
      // Móvel de sentar ou deitar (o lugar de uso fica dentro dele): fotografa do lado da mesa.
      if (n < 0.3 || d.base === 'sentado' || d.base === 'chao') { dx = -alvo[0]; dz = -alvo[1]; n = Math.hypot(dx, dz) || 1; dx /= n; dz /= n; l.push([[alvo[0] + dx * 1.9, alvo[1] + dz * 1.9], alvo]); }
      else l.push([[alvo[0] + dx / n * (n + 1.25), alvo[1] + dz / n * (n + 1.25)], alvo]);
    }
    if (c.telao) deFrente(c.telao.grupo, 2.6);
    if (c.lousa) deFrente(c.lousa.grupo, 1.9);
    if (c.quadro) deFrente(c.quadro.grupo, 1.9);
    l.push([[2.3, 2.3], [0, 0]]);
    const atr = o.atracao && o.atracao();
    if (atr && c.palco) { const [px, pz] = atr.pos, n = Math.hypot(px, pz) || 1; l.push([[px - px / n * 2.6, pz - pz / n * 2.6], [px, pz]]); }
    return l;
  }
  const petNoChao = () => !!pet && !pet.noOmbro;
  // Bicho à toa ao lado da cadeira (fora do foco, que é hora de dormir): pode ir brincar com outro.
  const livreAgora = () => estado === 'lugar' && aqui.id === 'assento' && !(fase === 'foco' && !pausado);
  const petLivre = () => petNoChao() && livreAgora();
  // Em qual dos quatro lugares do cantinho sentar: quem escolhe é quem clicou (at.v).
  const vaga = () => { const n = at ? parseInt(at.v, 10) : NaN; return n >= 0 && n < 4 ? n : o.assento; };

  // Sentado no cantinho com uma atividade de mesa (ler, lanche, tarot): at.s diz em qual lugar.
  const noSofa = () => (at && /^[0-3]$/.test(at.s || '') && o.cenario().descanso ? 'descanso' + at.s : 'assento');
  const sentadoAqui = () => !!aqui && (aqui.id === 'assento' || (aqui.ref === 'descanso' && aqui.base === 'sentado'));
  // Quatro lugares em cada objeto: o primeiro que chega fica no ponto de sempre, os outros ao lado e atrás.
  const AO_REDOR = [[0, 0], [0.82, 0.16], [-0.82, 0.16], [0, 0.86]];

  // O mapa de caminhos do cenário: por onde dá para passar e onde dá para parar sem ficar dentro de um objeto.
  const mapa = () => o.cenario().mapa;
  const cabe = p => mapa().pessoa.livrar(p), cabePet = p => mapa().pet.livrar(p);
  // De pé (ou de joelhos) dentro de alguma coisa: dá um passo para o lado livre mais perto e continua virado para o
  // mesmo ponto. Quem senta, deita, sobe num aparelho ou entra numa atração usa o lugar exato do objeto.
  const circuitos = new WeakMap();
  function lugar(id) {
    const l = lugarExato(id);
    if (!l || l.id === 'assento' || l.id === 'atracao' || l.chegada || l.maos || l.esteira || l.elev || l.ref === 'treino' && !l.circuito) return l;
    if (l.circuito || l.volta) {
      const m = mapa(), chave = l.circuito || VOLTA_PTS;
      let c = circuitos.get(chave);
      if (!c || c.mapa !== m || c.versao !== m.versao) circuitos.set(chave, c = { mapa: m, versao: m.versao, pts: m.pessoa.circuito(chave) });
      l.circuito = c.pts;
      if (l.volta) { let k = 0; c.pts.forEach((p, i) => { if (Math.hypot(p[0] - x, p[1] - z) < Math.hypot(c.pts[k][0] - x, c.pts[k][1] - z)) k = i; }); l.inicio = k; }
      l.pos = c.pts[l.inicio || 0];
      return l;
    }
    const aoLado = l.foto || l.vez || l.ref === 'pet' || l.ref === 'descanso';
    if (mapa().pessoa.folga(l.pos[0], l.pos[1]) >= (aoLado ? 0.2 : 0.11)) return l;
    const p = cabe(l.pos), f = l.rot;
    // Olhava para um ponto a cerca de 1 m: continua olhando para ele do lugar novo.
    l.rot = olharDe(p, [l.pos[0] + Math.sin(f) * 0.9, l.pos[1] + Math.cos(f) * 0.9]);
    l.pos = p;
    return l;
  }
  function lugarExato(id) {
    if (id === 'assento') return { id, pos: SENTADO, rot: a.rot, base: 'sentado', hip: 0.58, chegada: 'lado', elev: 0 };
    const c = o.cenario();
    if (id === 'quadro') {
      const q = c.quadro.grupo, r = q.rotation.y;
      const lado = (o.assento - 1.5) * 0.5;   // cada assento tem o seu pedaço do quadro, sem encostar no vizinho
      return { id, pos: [q.position.x + Math.sin(r) * 0.6 + Math.cos(r) * lado, q.position.z + Math.cos(r) * 0.6 - Math.sin(r) * lado], rot: r + Math.PI, base: 'pe', gesto: 'escrever', elev: 0 };
    }
    if (id.startsWith('descanso') && c.descanso) {
      if (id === 'descansoPe') {
        // Em pé no tapete (bola, halteres): cada assento tem o seu canto para ninguém se trombar.
        const p = c.descanso.pe, d = (o.assento - 1.5) * 0.8;
        const pos = [p.pos[0] + Math.cos(p.rot) * d, p.pos[1] - Math.sin(p.rot) * d];
        return { id, ref: 'descanso', pos, rot: p.rot, base: 'pe', gesto: 'emPe', elev: 0 };
      }
      const l = c.descanso.lugares[Number(id.slice(8))];
      if (!l) return null;
      return { id, ref: 'descanso', pos: l.pos, rot: l.rot, base: 'sentado', hip: l.hip, gesto: 'relaxar', chegada: [l.pos[0] + Math.sin(l.rot) * 0.55, l.pos[1] + Math.cos(l.rot) * 0.55], elev: l.elev || 0 };
    }
    if (id.startsWith('foto')) {
      if (id === 'fotoPose') {        // posando para o retrato, de frente para quem fotografa
        const r = pontosRetrato(o.assento);
        return { id, foto: true, pos: r.modelo, rot: olharDe(r.modelo, r.foto), base: 'pe', gesto: 'acenar', elev: 0 };
      }
      if (id.startsWith('fotoDe')) {  // fotografando alguém da mesa
        const r = pontosRetrato(Number(id.slice(6)));
        return { id, foto: true, pos: r.foto, rot: olharDe(r.foto, r.modelo), base: 'pe', gesto: 'camera', elev: 0 };
      }
      const pts = pontosFoto(), [pos, alvo] = pts[Number(id.slice(4)) % pts.length];
      return { id, foto: true, pos, rot: olharDe(pos, alvo), base: 'pe', gesto: 'camera', elev: 0 };
    }
    if (id.startsWith('treino')) {   // estação de treino: cada etapa do rodízio é um lugar
      const l = c.treino ? c.treino.lugar(Number(id.slice(6)), o.assento) : null;
      return l ? Object.assign({ id, ref: 'treino', base: 'pe', hip: 0, elev: 0 }, l) : null;
    }
    if (id === 'atracao') {
      const atr = o.atracao && o.atracao();
      if (!atr) return null;
      return Object.assign({ id, hip: 0 }, atr.lugar(o.assento));
    }
    if (id.startsWith('petde')) {   // carinho no pet de outra pessoa: até quatro em volta do bicho
      const p = o.petDe ? o.petDe(Number(id.slice(5))) : null;
      if (!p) return null;
      const vez = o.vez ? o.vez() : 0, longe = Math.hypot(p.dono[0] - p.pos[0], p.dono[1] - p.pos[1]) > 0.2;
      // Ângulos contados a partir do lado em que o dono está, para ninguém ficar em cima dele.
      const base0 = longe ? Math.atan2(p.dono[1] - p.pos[1], p.dono[0] - p.pos[0]) : Math.atan2(p.pos[1], p.pos[0]) + Math.PI;
      const ang = base0 + [1.57, -1.57, 3.14, 2.36][vez % 4], dist = p.noOmbro ? 0.8 : 0.62;
      const pos = [p.pos[0] + Math.cos(ang) * dist, p.pos[1] + Math.sin(ang) * dist];
      return { id, ref: 'pet', visita: p.pos.slice(), pos, rot: olharDe(pos, p.pos), base: p.noOmbro ? 'pe' : 'joelhos', gesto: p.noOmbro ? 'afagar' : 'carinho', emote: ['♥', '#ff8fab', 1.2], elev: 0 };
    }
    if (id === 'petcarinho') {
      if (!petNoChao()) return { id, ref: 'pet', pos: P_DONO, rot: a.rot + Math.PI, base: 'pe', gesto: 'afagar', pet: 'carinho', emote: ['♥', '#ff8fab', 1.2], elev: 0 };
      return { id, ref: 'pet', pos: P_DONO, rot: olharDe(P_DONO, P_BICHO), base: 'joelhos', gesto: 'carinho', pet: 'carinho', emote: ['♥', '#ff8fab', 1.1], elev: 0 };
    }
    if (id === 'petcomer') return { id, ref: 'pet', pos: P_SERVE, rot: olharDe(P_SERVE, P_PETISCO), base: 'pe', gesto: 'servir', pet: 'comer', emote: ['♥', '#ff8fab', 2.4], elev: 0 };
    if (id === 'petbuscar') return { id, ref: 'pet', pos: P_DONO, rot: olharDe(P_DONO, P_LANCE), base: 'pe', gesto: 'emPe', pet: 'buscar', elev: 0 };
    if (id === 'petcorrer') {
      const ang = Math.atan2(z, x);   // a volta em si é acertada em lugar()
      return { id, ref: 'pet', pos: [Math.cos(ang) * VOLTA, Math.sin(ang) * VOLTA], rot: 0, base: 'pe', gesto: '', pet: 'correr', volta: true, emote: ['♥', '#ff8fab', 2.6], elev: 0 };
    }
    const d = c.objetos[id];
    if (!d) return null;
    const r = d.olhar ? Math.atan2(d.olhar[0] - d.pos[0], d.olhar[1] - d.pos[1]) : d.rot || 0;
    const senta = d.base === 'sentado' || d.base === 'chao';
    const chegada = d.chegada || (senta ? [d.pos[0] + Math.sin(r) * 0.55, d.pos[1] + Math.cos(r) * 0.55] : null);
    const vez = o.vez ? o.vez() : 0;
    if (vez > 0) {
      // O lugar principal está ocupado. De pé ou de joelhos: ao lado, olhando para o mesmo ponto.
      // Móvel de sentar (rede, jipe, tronco): os outros ficam em pé em volta, de frente para ele.
      const [dl, dt] = (d.redor || AO_REDOR)[vez % 4];   // redor: lugares próprios quando o padrão cairia em cima de outro móvel
      if (senta) {
        const c0 = chegada, f = Math.atan2(d.pos[0] - c0[0], d.pos[1] - c0[1]);
        const pos = [c0[0] + Math.cos(f) * dl - Math.sin(f) * (dt + 0.1), c0[1] - Math.sin(f) * dl - Math.cos(f) * (dt + 0.1)];
        return { id, vez, pos, rot: Math.atan2(d.pos[0] - pos[0], d.pos[1] - pos[1]), base: 'pe', gesto: 'emPe', elev: 0 };
      }
      const pos = [d.pos[0] + Math.cos(r) * dl - Math.sin(r) * dt, d.pos[1] - Math.sin(r) * dl - Math.cos(r) * dt];
      const r2 = d.olhar ? Math.atan2(d.olhar[0] - pos[0], d.olhar[1] - pos[1]) : r;
      return { id, vez, pos, rot: r2, base: d.base || 'pe', hip: d.hip, gesto: d.gesto, chegada: null, elev: 0, emote: d.emote, prop: d.prop };
    }
    return { id, pos: d.pos, rot: r, base: d.base || 'pe', hip: d.hip, gesto: d.gesto, chegada, elev: d.elev || 0, emote: d.emote, prop: d.prop };
  }
  aqui = lugar('assento');

  let iCirc = 0, saida = null, kSobe = 0, pressa = false;
  const INFO_TREINO = { n: 0, sinal: 0, maoD: null, maoE: null, assento: o.assento, x: 0, z: 0, passo: 0 };
  const chaveAt = () => (at ? at.k + ':' + (at.v || '') + ':' + (at.t || 0) : '');
  // Quem escolheu a estação de treino faz o pomodoro nela: é a única atividade que continua durante o foco.
  const idTreino = c => { const e = c.treino && o.etapaTreino ? o.etapaTreino() : -1; return e >= 0 ? 'treino' + e : 'assento'; };
  function idDestino() {
    if (fase === 'foco') return at && at.k === 'treino' ? idTreino(o.cenario()) : 'assento';
    if (tarefa) return 'quadro';
    if (!at) return 'assento';
    const c = o.cenario();
    switch (at.k) {
      case 'treino': return idTreino(c);
      case 'geladeira': return (at.v && pegou === chaveAt()) || !c.objetos.geladeira ? 'assento' : 'geladeira';
      case 'foto': return 'fotoPose';
      case 'div':
        if (fotografando()) {
          const j = o.modelo ? o.modelo() : -1;
          if (j >= 0) return 'fotoDe' + j;
          return 'foto' + fotoN;
        }
        return ITEM[divId()].naMesa ? noSofa() : !c.descanso ? 'assento' : ITEM[divId()].emPe || comFone() ? 'descansoPe' : 'descanso' + vaga();
      case 'descanso': return c.descanso ? 'descanso' + vaga() : 'assento';
      case 'atracao': { const atr = o.atracao && o.atracao(); return atr && atr.id === at.v ? 'atracao' : 'assento'; }
      case 'pet':
        if (/^[0-3]$/.test(at.d || '') && Number(at.d) !== o.assento) return o.petDe && o.petDe(Number(at.d)) ? 'petde' + at.d : 'assento';
        if (!pet) return 'assento';
        if (at.v === 'correr') return 'petcorrer';
        if (!petNoChao()) return 'petcarinho';
        return at.v === 'comer' ? 'petcomer' : at.v === 'buscar' ? 'petbuscar' : 'petcarinho';
      case 'ler': case 'comer': return noSofa();
      default: return c.objetos[at.k] ? at.k : noSofa();
    }
  }

  function pular(para, rotFinal, base1, hip1, aoFim) {
    salto = { x0: x, z0: z, r0: rot, x1: para[0], z1: para[1], r1: rotFinal, k: 0, base0: aqui ? aqui.base : 'pe', hip0: aqui ? aqui.hip : 0, base1, hip1, aoFim };
    estado = 'pulando';
  }
  function assentar(l) {
    estado = 'lugar';
    aqui = l;
    busca = null;
    pressa = false;
    if (l.circuito) iCirc = (l.inicio || 0) + 1;
    if (l.id === 'assento') carregando = false;
    petDescanso = l.id === 'assento' ? NINHO : cabePet(l.chegada ? [l.chegada[0] + Math.cos(l.rot) * 0.35, l.chegada[1] - Math.sin(l.rot) * 0.35] : [l.pos[0] + Math.cos(l.rot) * 0.45, l.pos[1] - Math.sin(l.rot) * 0.45]);
    if (o.aoChegar) o.aoChegar(l.ref || l.id);
  }
  function planejar(id) {
    destino = lugar(id) || lugar('assento');
    const entrada = destino.chegada === 'lado' ? ladoPerto([x, z]) : destino.chegada || destino.pos;
    // Lugar com porta (a câmara da Lua): entra e sai por ela, nunca atravessando a parede.
    const de = saida || [x, z], ate = destino.porta || entrada;
    rota = mapa().pessoa.rota(de[0], de[1], ate[0], ate[1]);
    if (saida) rota.unshift(saida);
    if (destino.porta) rota.push(entrada);
    saida = null;
    estado = 'andando';
  }

  // ── O que a mão segura
  function segurar(chave) {
    for (const obj of [naMao, naOutraMao, ...extras]) if (obj) { obj.removeFromParent(); descartarObjeto(obj); }
    naMao = naOutraMao = null;
    extras = [];
    chaveMao = chave;
    if (!chave) return;
    const [tipo, id] = chave.split(':');
    naMao = tipo === 'livro' ? criarLivro(LIVRO[id] ? LIVRO[id].cor : '#4a90d9') : tipo === 'item' ? criarItem(id) : criarProp(id);
    if (!naMao) return;
    const u = naMao.userData;
    (u.onde === 'frente' ? pers.frente : u.onde === 'chao' ? pers.chao : u.onde === 'cabeca' ? pers.cabeca : pers.maoD).add(naMao);
    if (u.pos) naMao.position.set(u.pos[0], u.pos[1], u.pos[2]);
    naMao.rotation.set(u.incl || 0, 0, u.rolar || 0);
    if (u.par) {       // um em cada mão (halteres)
      naOutraMao = u.par;
      pers.maoE.add(naOutraMao);
      if (u.pos) naOutraMao.position.set(u.pos[0], u.pos[1], u.pos[2]);
      naOutraMao.rotation.set(u.incl || 0, 0, u.rolar || 0);
    }
    if (u.maos) {      // além do que fica no chão, um em cada mão (baquetas da bateria)
      extras = u.maos;
      pers.maoD.add(extras[0]);
      pers.maoE.add(extras[1]);
    }
  }
  // Mantém o objeto nivelado, virado para onde o personagem olha.
  function firmar(obj, inclinacao) {
    obj.parent.getWorldQuaternion(Q).invert();
    obj.quaternion.copy(Q.multiply(Q2.setFromEuler(E.set(inclinacao, rot, 0, 'YXZ'))));
  }

  // ── Mãos no trabalho: para onde vai a ponta dos dedos de cada mão (no mundo), a cada quadro.
  const MAOS = { d: new THREE.Vector3(), e: new THREE.Vector3(), pontaD: null, pontaE: null }, EIXO = new THREE.Vector3();
  const acaso = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  function alvosDasMaos(gesto) {
    const pc = mesa.computador;
    if (!pc || !pc.visible) return null;
    const u = pc.userData, s = pers.tempo;
    // De que lado do computador fica a mão que segura as coisas (o braço "d").
    pc.getWorldQuaternion(Q).invert();
    const lado = EIXO.set(1, 0, 0).applyQuaternion(grupo.quaternion).applyQuaternion(Q).x >= 0 ? 1 : -1;
    if (u.trabalho) {            // papel e caneta
      if (tPapel === null) tPapel = s;
      const passou = Math.max(0, Math.min(0.2, s - tPapel));
      tPapel = s;
      const antes = cPapel;
      cPapel += passou;
      // Na hora de levantar a folha, se um gesto de descanso está chegando, começa outra folha em vez de ler.
      if (antes < PAPEL.ler0 && cPapel >= PAPEL.ler0 && pers.ateGesto < PAPEL.ler1 - PAPEL.ler0 + 2) cPapel = 0;
      if (cPapel >= PAPEL.ciclo) cPapel -= PAPEL.ciclo;
      const lendo = lendoPapel(), alvo = u.trabalho(cPapel, lado, lendo);
      if (lendo || gesto !== 'papel') return null;
      pc.localToWorld(MAOS.d.copy(alvo.d));
      pc.localToWorld(MAOS.e.copy(alvo.e));
      MAOS.pontaD = naMao && naMao.userData.ponta || null;
      MAOS.pontaE = null;
      return MAOS;
    }
    const k = u.teclado;
    if (!k) return null;
    // Digitando: cada mão pula de tecla em tecla na sua metade do teclado e desce para apertar. De vez em quando, uma pausa.
    const pensa = pulso(s, 13, 0.72, 0.76, 0.93, 0.97);
    [MAOS.d, MAOS.e].forEach((v, i) => {
      const lx = i ? -lado : lado, f0 = s * 3.1 + i * 0.5, n = Math.floor(f0), f = f0 - n;
      const tecla = m => [k.x + lx * k.w * (0.07 + 0.4 * acaso(m * 2 + i * 31)), k.z + k.d * (acaso(m * 2 + 1 + i * 17) - 0.5)];
      const a = tecla(n - 1), b = tecla(n), vai = degrau(0, 0.45, f), aperta = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - 0.4) / 0.5))) * (1 - pensa);
      const x = a[0] + (b[0] - a[0]) * vai, z = a[1] + (b[1] - a[1]) * vai;
      v.set(x, k.y + (k.sobe || 0) * (z - k.z) + 0.034 - 0.022 * aperta + pensa * 0.012, z);
      pc.localToWorld(v);
    });
    MAOS.pontaD = MAOS.pontaE = null;
    return MAOS;
  }
  const degrau = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const pulso = (s, periodo, a, b, c, d) => { const u = (s % periodo) / periodo; return degrau(a, b, u) * (1 - degrau(c, d, u)); };

  // ── Projeção astral: uma cópia fantasma do personagem flutuando sobre a cabeça, presa por um fio, enquanto ele trabalha.
  let astral = null, querAstral = false, charAstral = o.char;
  function vestirFantasma(d) {
    for (const m of d.mats) m.dispose();
    d.mats = [];
    const feitos = new Map();
    d.pers.grupo.traverse(n => {
      if (!n.isMesh) return;
      let m = feitos.get(n.material);
      if (!m) {
        m = n.material.clone();
        if (m.color) m.color.lerp(COR_ASTRAL, 0.72);
        if (m.emissive) { m.emissive.copy(COR_ASTRAL); m.emissiveIntensity = 0.45; }
        m.transparent = true;
        m.opacity = 0;
        m.userData.cheio = n.material.transparent ? Math.min(0.5, n.material.opacity) : 0.5;
        feitos.set(n.material, m);
        d.mats.push(m);
      }
      n.material = m;
      n.castShadow = n.receiveShadow = false;
    });
    d.mao = d.pers.maoD;
  }
  function atualizarAstral(t, dt, mostra) {
    if (mostra && !astral) {
      const p2 = criarPersonagem(charAstral, { pronto: true }), g = new THREE.Group(), fio = [];
      g.add(p2.grupo);
      g.scale.setScalar(0.62);
      const mFio = new THREE.MeshBasicMaterial({ color: '#e4fffc', transparent: true, opacity: 0, depthWrite: false });
      for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(GEO_FIO, mFio); fio.push(b); o.pai.add(b); }
      o.pai.add(g);
      astral = { pers: p2, g, fio, mFio, mats: [], k: 0, mao: null, char: charAstral, st: { base: 'pe', gesto: 'emPe', hip: 0, passo: 0, grav: 0.3, efeito: '', carregando: false, dormindo: true } };
      vestirFantasma(astral);
    }
    const d = astral;
    if (!d) return;
    d.k = Math.max(0, Math.min(1, d.k + (mostra ? dt : -dt) * 0.9));
    if (!mostra && d.k <= 0) { descartarAstral(); return; }
    if (d.char !== charAstral) { d.char = charAstral; d.pers.definir(charAstral); }
    if (d.pers.maoD !== d.mao) vestirFantasma(d);       // o personagem mudou de roupa: refaz o fantasma
    const k = d.k * d.k * (3 - 2 * d.k);
    for (const m of d.mats) m.opacity = m.userData.cheio * k;
    d.mFio.opacity = 0.75 * k;
    // Sai pela cabeça e sobe: deitado de costas no ar, balançando devagar.
    cabecaNoMundo(V, 0.26);
    d.g.position.set(V.x - Math.sin(rot) * 0.2, V.y + (0.1 + 0.3 * k) + Math.sin(t * 1.1) * 0.035, V.z - Math.cos(rot) * 0.2);
    d.g.rotation.set(-1.25 * k + Math.sin(t * 0.7) * 0.05, rot, Math.sin(t * 0.9) * 0.07, 'YXZ');
    d.pers.atualizar(t, dt, d.st);
    d.g.updateMatrixWorld(true);
    d.pers.cabeca.getWorldPosition(V2);
    // O fio: pontinhos da cabeça de quem trabalha até a cabeça de quem flutua, ondulando.
    d.fio.forEach((b, i) => {
      const u = (i + 0.5) / d.fio.length, onda = Math.sin(u * 9 - t * 2.2) * 0.07 * Math.sin(u * Math.PI);
      b.position.set(V.x + (V2.x - V.x) * u + Math.cos(rot) * onda, V.y + (V2.y - V.y) * u * u, V.z + (V2.z - V.z) * u - Math.sin(rot) * onda);
      b.scale.setScalar(0.7 + 0.5 * Math.sin(u * 5 + t * 3) ** 2);
    });
  }
  function descartarAstral() {
    const d = astral;
    if (!d) return;
    astral = null;
    for (const b of d.fio) b.removeFromParent();
    d.mFio.dispose();
    d.g.removeFromParent();
    for (const m of d.mats) m.dispose();
    d.pers.descartar();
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
    if (pet) { if (pet.pes) pet.pes.descartar(); pet.grupo.removeFromParent(); descartarObjeto(pet.grupo); pet = null; }
    pet = id ? criarPet(id) : null;
    if (!pet) return;
    pet.alvo.userData.pet = o.assento;
    if (pet.noOmbro) pers.ombroPet.add(pet.grupo);
    else { pet.pes = sombraDePet(pet); o.pai.add(pet.grupo, pet.pes.malha); petPos = estado === 'lugar' && aqui.id === 'assento' ? NINHO.slice() : [x, z]; guiaPet.esquecer(); }
  }
  // Companheiros (segundo e terceiro pets): cada um tem o seu canto ao lado da cadeira, segue o dono
  // quando ele sai andando, dorme no foco e também vai brincar com outros bichos.
  const NINHOS_COMP = [doAssento(-0.74, -0.45), doAssento(1.3, -0.3)];
  let comp = [], chaveComp = '';
  function trocarCompanheiros(ids) {
    const chave = ids.join('|');
    if (chave === chaveComp) return;
    chaveComp = chave;
    for (const c of comp) { if (c.pet.pes) c.pet.pes.descartar(); c.pet.grupo.removeFromParent(); descartarObjeto(c.pet.grupo); }
    comp = [];
    ids.forEach((id, i) => {
      const p = criarPet(id);
      if (!p) return;
      p.alvo.userData.pet = o.assento;
      if (p.noOmbro) pers.ombroPet.add(p.grupo); else { p.pes = sombraDePet(p); o.pai.add(p.grupo, p.pes.malha); }
      comp.push({ pet: p, guia: criarGuia(), k: i + 1, ninho: NINHOS_COMP[i], pos: (estado === 'lugar' && aqui.id === 'assento' ? NINHOS_COMP[i] : [x, z]).slice(), rot: a.rot + Math.PI });
    });
  }
  function atualizarCompanheiros(t, dt, vel) {
    const noLugar = estado === 'lugar' && aqui.id === 'assento', v = Math.max(1.3, vel * 1.1);
    for (const c of comp) {
      if (c.pet.noOmbro) { c.pet.atualizar(t, dt, 'parado', 0); continue; }
      const enc = livreAgora() && o.encontroPet ? o.encontroPet(c.k) : null;
      let alvo = null, olhar = null;
      if (enc) { alvo = enc.alvo && cabePet(enc.alvo); olhar = enc.olhar; }
      else if (noLugar) alvo = c.ninho;
      else if (Math.hypot(x - c.pos[0], z - c.pos[1]) > 0.7 + c.k * 0.4) alvo = [x, z];
      else olhar = [x, z];
      let andando = false;
      if (alvo) {
        const m = c.guia.passo(mapa().pet, mapa(), c.pos, alvo, v * dt, t);
        if (Math.hypot(m.dx, m.dz) > 1e-4) { c.rot = aprox(c.rot, Math.atan2(m.dx, m.dz), dt * 12); andando = !m.chegou; }
      } else c.guia.esquecer();
      let modo = 'parado';
      if (andando) modo = 'andando';
      else if (enc) { modo = enc.brinca ? 'brincando' : 'parado'; c.rot = aprox(c.rot, olharDe(c.pos, enc.olhar), dt * 8); }
      else if (noLugar) { if (fase === 'foco' && !pausado) modo = 'dormindo'; c.rot = aprox(c.rot, a.rot + Math.PI, dt * 6); }
      else if (olhar) c.rot = aprox(c.rot, olharDe(c.pos, olhar), dt * 6);
      c.pet.grupo.position.set(c.pos[0], o.cenario().altura(c.pos[0], c.pos[1]), c.pos[1]);
      c.pet.grupo.rotation.y = c.rot;
      c.pet.pes.seguir(c.pos[0], c.pet.grupo.position.y, c.pos[1], c.rot, 'pe', o.cenario().altura, dt);
      c.pet.atualizar(t, dt, modo, andando ? v / 1.45 : 1);
    }
  }
  // Brinquedo e comida do pet: os escolhidos ou, na hora da brincadeira, a bolinha e a ração de sempre.
  function mimos() {
    const acao = estado === 'lugar' && aqui.pet ? aqui.pet : '';
    trocar(chao, 'brinquedo', petNoChao() ? eq.brinquedo || (acao === 'buscar' ? 'bolinha' : '') : '', o.pai, P_BRINQUEDO);
    trocar(chao, 'petisco', petNoChao() ? eq.petisco || (acao === 'comer' ? 'racao' : '') : '', o.pai, P_PETISCO);
  }
  function equipar(novo) {
    eq = normalizarEq(novo);
    trocar(mesa, 'computador', eq.computador, a.ancoraPC);
    trocar(mesa, 'planta', eq.planta, a.ancoraPlanta);
    trocar(mesa, 'snack', eq.snack, a.ancoraSnack);
    trocarPet(eq.pet);
    trocarCompanheiros([eq.pet2, eq.pet3].filter(Boolean));
    mimos();
  }
  equipar(o.eq);

  const snackPendente = () => !!(at && at.k === 'geladeira' && at.v && pegou !== chaveAt());
  const comendo = () => !!(at && at.k === 'comer' && eq.snack && tComer < MORDIDA * MORDIDAS && comido !== chaveAt());
  // Papel e caneta: em que ponto do ciclo (grifar, ler) a pessoa está.
  let cPapel = 0, tPapel = null;
  const noPapel = () => eq.computador === 'papel' && !!mesa.computador;
  const lendoPapel = () => cPapel >= PAPEL.ler0 && cPapel < PAPEL.ler1;
  function gestoSentado() {
    if (fase === 'foco') return pausado ? 'ocioso' : noPapel() ? (lendoPapel() ? 'papelLer' : 'papel') : 'foco';
    if (divNaMesa()) return 'folhear';
    if (at && at.k === 'ler' && LIVRO[at.v]) return 'ler';
    if (comendo()) return 'comer';
    if (fase === 'fim') return 'festa';
    return fase === 'pausa' ? 'pausa' : 'ocioso';
  }
  function gestoAqui() {
    if (aqui.id === 'assento') return gestoSentado();
    if (aqui.ref === 'descanso') {
      // No sofá também dá para ler, lanchar e abrir o tarot.
      if (aqui.base === 'sentado') {
        if (divNaMesa()) return 'folhear';
        if (at && at.k === 'ler' && LIVRO[at.v]) return 'ler';
        if (comendo()) return 'comer';
      }
      return at && at.k === 'div' ? (comFone() ? 'dancar' : divId()) : aqui.gesto;
    }
    if (aqui.id === 'petbuscar') return !busca || busca.fase === 'arma' || busca.fase === 'voo' ? 'arremessar' : 'chamar';
    return aqui.gesto;
  }

  function concluirTarefa() {
    if (tarefa && !tarefa.feito) { tarefa.feito = true; tarefa.cb(); }
    tarefa = null;
  }

  function cabecaNoMundo(v, acima = 0.36) {
    pers.cabeca.getWorldPosition(v);
    v.y += acima;
    return v;
  }

  // ── Jogar o brinquedo para o pet buscar: arma o braço, lança, o pet corre, pega e traz de volta.
  const T_SOLTA = 0.68, T_LANCE = 1.3, T_VOO = 0.75;
  function atualizarBusca(dt) {
    if (!busca) P_LANCE = cabePet(LANCE);
    if (!busca) busca = { fase: 'arma', t: 0, de: new THREE.Vector3() };
    const b = busca, brq = chao.brinquedo, cen = o.cenario();
    b.t += dt;
    aqui.rot = olharDe(P_DONO, b.fase === 'volta' || b.fase === 'entrega' ? petPos : P_LANCE);
    if (b.fase === 'arma' && b.t >= T_SOLTA) { b.fase = 'voo'; b.t = 0; pers.maoD.getWorldPosition(b.de); }
    else if (b.fase === 'voo' && b.t >= T_VOO) { b.fase = 'ida'; b.t = 0; }
    else if (b.fase === 'ida' && petChegou) { b.fase = 'volta'; b.t = 0; }
    else if (b.fase === 'volta' && petChegou && b.t > 0.3) { b.fase = 'entrega'; b.t = 0; }
    else if (b.fase === 'entrega' && b.t >= 1.1) { b.fase = 'arma'; b.t = 0; }
    if (!brq) return;
    const yAlvo = cen.altura(P_LANCE[0], P_LANCE[1]);
    if (b.fase === 'arma' || (b.fase === 'entrega' && b.t > 0.55)) { pers.maoD.getWorldPosition(V); brq.position.copy(V); brq.position.y -= 0.05; }
    else if (b.fase === 'voo') {
      const k = b.t / T_VOO;
      brq.position.set(b.de.x + (P_LANCE[0] - b.de.x) * k, b.de.y + (yAlvo - b.de.y) * k + Math.sin(Math.PI * k) * 0.9, b.de.z + (P_LANCE[1] - b.de.z) * k);
      brq.rotation.x += dt * 9;
    } else if (b.fase === 'ida') brq.position.set(P_LANCE[0], yAlvo, P_LANCE[1]);
    else if (pet) {    // na boca do pet (volta) ou largado aos pés dele (entrega)
      V.copy(pet.boca);
      if (b.fase === 'entrega') V.y = 0;
      pet.grupo.localToWorld(V);
      brq.position.copy(V);
      brq.position.y -= b.fase === 'volta' ? 0.03 : 0;
    }
  }
  const lance = () => (!busca ? 0 : busca.fase === 'arma' ? busca.t / T_LANCE : busca.fase === 'voo' ? Math.min(1, (T_SOLTA + busca.t) / T_LANCE) : 1);

  // Carinho: a mão desliza do alto da cabeça até o meio das costas do bicho, indo e voltando.
  const V_AFAGO = new THREE.Vector3(), MAO_AFAGO = { d: V_AFAGO, e: null, pontaD: [0, -0.19, 0.02] };
  function maoNoBicho(t) {
    const info = aqui.id && aqui.id.startsWith('petde') ? (o.petDe ? o.petDe(Number(aqui.id.slice(5))) : null) : pet ? { afago: pet.afago } : null;
    if (!info || !info.afago) return null;
    info.afago(0.5 - 0.5 * Math.cos(t * 2.6), V_AFAGO);
    V_AFAGO.y += 0.012;
    return MAO_AFAGO;
  }

  function atualizarPet(t, dt, vel) {
    if (!pet) return;
    if (pet.noOmbro) { pet.atualizar(t, dt, 'parado', 0); return; }
    const acao = estado === 'lugar' && aqui.pet ? aqui.pet : '';
    const parado = estado === 'lugar' && acao !== 'correr';
    const visita = !acao && o.visitaPet ? o.visitaPet() : null;   // alguém da mesa veio fazer carinho
    const enc = !acao && !visita && petLivre() && o.encontroPet ? o.encontroPet(0) : null;   // outro bicho para brincar
    let alvo = null, olhar = null, modoParado = 'parado', velPet = Math.max(1.3, vel * 1.1);
    if (acao === 'carinho') { alvo = P_BICHO; olhar = [x, z]; }
    else if (acao === 'comer') { alvo = P_COME; olhar = P_PETISCO; modoParado = 'comendo'; }
    else if (acao === 'buscar') {
      const f = busca ? busca.fase : 'arma';
      velPet = 3.3;
      modoParado = 'brincando';
      if (f === 'voo' || f === 'ida') alvo = P_LANCE;
      else { alvo = P_BICHO; olhar = f === 'arma' ? P_LANCE : [x, z]; }
    } else if (visita) olhar = visita;
    else if (enc) { alvo = enc.alvo && cabePet(enc.alvo); olhar = enc.olhar; }
    else if (parado) alvo = petDescanso;
    else {   // vai atrás do dono: aperta o passo quando fica longe e o acompanha de perto
      const d = Math.hypot(x - petPos[0], z - petPos[1]);
      if (d > 0.6) { alvo = cabePet([x, z]); velPet = d > 1 ? velPet * 1.15 : vel; }
    }
    let andando = false;
    petChegou = false;
    if (alvo) {
      const m = guiaPet.passo(mapa().pet, mapa(), petPos, alvo, velPet * dt, t);
      petChegou = m.chegou;
      if (Math.hypot(m.dx, m.dz) > 1e-4) { petRot = aprox(petRot, Math.atan2(m.dx, m.dz), dt * 12); andando = !m.chegou; }
    } else guiaPet.esquecer();
    let modo = 'parado';
    if (andando) modo = 'andando';
    else if (acao && acao !== 'correr') {
      modo = acao === 'carinho' ? 'carinho' : modoParado;
      if (olhar) petRot = aprox(petRot, olharDe(petPos, olhar), dt * 8);
    } else if (visita) { modo = 'carinho'; petRot = aprox(petRot, olharDe(petPos, visita), dt * 8); }
    else if (enc) { modo = enc.brinca ? 'brincando' : 'parado'; petRot = aprox(petRot, olharDe(petPos, enc.olhar), dt * 8); }
    else if (parado && aqui.id === 'assento') {
      const vez = Math.floor(t / 9) % 2;
      let ver = null;
      if (fase === 'foco' && !pausado) modo = 'dormindo';
      else if (eq.petisco && (vez === 0 || !eq.brinquedo)) { modo = vez === 0 ? 'comendo' : 'parado'; ver = P_PETISCO; }
      else if (eq.brinquedo) { modo = vez === 1 ? 'brincando' : 'parado'; ver = P_BRINQUEDO; }
      petRot = aprox(petRot, ver ? olharDe(petPos, ver) : a.rot + Math.PI, dt * 6);
    } else if (parado) petRot = aprox(petRot, olharDe(petPos, [x, z]), dt * 6);
    pet.grupo.position.set(petPos[0], o.cenario().altura(petPos[0], petPos[1]), petPos[1]);
    pet.grupo.rotation.y = petRot;
    pet.pes.seguir(petPos[0], pet.grupo.position.y, petPos[1], petRot, 'pe', o.cenario().altura, dt);
    pet.atualizar(t, dt, modo, andando ? velPet / 1.45 : 1);
  }

  function atualizar(t, dt) {
    const cen = o.cenario(), grav = cen.grav || 1;
    const vel = 1.45 * (efeito === 'acelerado' ? 1.45 : efeito === 'zen' ? 0.7 : 1) * (grav < 1 ? 0.8 : 1);
    let velAgora = vel;
    if (tarefa && (fase === 'foco' || (tarefa.vida += dt) > 16)) concluirTarefa();
    if (chaveAt() !== chaveComer) { chaveComer = chaveAt(); tComer = 0; }
    // Passeio do fotógrafo: começa pelo ponto em que os outros navegadores devem estar e troca depois de cada foto.
    if (chaveAt() !== chaveFoto) { chaveFoto = chaveAt(); tFoto = 0; fotoN = fotografando() ? Math.max(0, Math.floor((relogio() - at.t) / 13000)) % 64 : 0; }
    if (estado === 'lugar' && aqui.foto && aqui.id === 'foto' + fotoN && (tFoto += dt) > T_FOTO) { fotoN = (fotoN + 1) % 64; tFoto = 0; }
    const dId = idDestino();
    let correndo = false;

    if (estado === 'lugar') {
      if (aqui.id !== dId) {
        pressa = !!aqui.circuito && dId.startsWith('treino');   // sai da corrida correndo até o próximo aparelho
        const prox = aqui.porta ? lugar(dId) : null;
        saida = aqui.porta && !(prox && prox.porta && prox.porta[0] === aqui.porta[0] && prox.porta[1] === aqui.porta[1]) ? aqui.porta : null;
        if (aqui.chegada) {
          const ref = (lugar(dId) || aqui).pos;
          const p = aqui.chegada === 'lado' ? ladoPerto(ref) : aqui.chegada;
          pular(p, Math.atan2(p[0] - x, p[1] - z), 'pe', 0, () => { estado = 'livre'; });
        } else estado = 'livre';
        if (estado === 'livre') aqui = null;
        busca = null;
      } else if (aqui.circuito) {
        // Corrida do treino (pelo cenário) ou com o pet (em torno da mesa): voltas de ponto em ponto.
        correndo = true;
        velAgora = vel * 1.75;
        const pts = aqui.circuito;
        let resta = velAgora * dt;
        for (let i = 0; i < 12 && resta > 0; i++) {
          const q = pts[iCirc % pts.length], dx = q[0] - x, dz = q[1] - z, d = Math.hypot(dx, dz);
          if (d <= resta) { x = q[0]; z = q[1]; resta -= d; iCirc++; }
          else { x += dx / d * resta; z += dz / d * resta; rotAlvo = Math.atan2(dx, dz); resta = 0; }
        }
        rot = aprox(rot, rotAlvo, dt * 9);
        passo += dt * velAgora * (grav < 1 ? 2.6 : 5);
      } else if (aqui.esteira) {
        // Esteira: corre sem sair do lugar.
        correndo = true;
        rot = aprox(rot, aqui.rot, dt * 10);
        passo += dt * vel * 1.75 * (grav < 1 ? 2.6 : 5);
      } else {
        if (aqui.id === 'petbuscar') atualizarBusca(dt);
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
        if (sentadoAqui() && comendo()) {
          tComer += dt;
          if (tComer >= MORDIDA * MORDIDAS) { comido = chaveAt(); o.emotes.soltar('♥', cabecaNoMundo(V, 0.3), '#ff8fab', 0.2); if (o.aoComer) o.aoComer(at.v); }
        }
      }
    }
    // O pet que estou acariciando saiu do lugar: vou atrás dele.
    if (estado === 'lugar' && aqui.visita) {
      const p = o.petDe ? o.petDe(Number(aqui.id.slice(5))) : null;
      if (p && Math.hypot(p.pos[0] - aqui.visita[0], p.pos[1] - aqui.visita[1]) > 0.7) { estado = 'livre'; aqui = null; }
    }
    if (estado === 'livre') planejar(dId);
    if (estado === 'andando') {
      if (destino.id !== dId) planejar(dId);
      if (pressa) velAgora = vel * 1.75;
      let resta = velAgora * dt;
      while (resta > 0 && rota.length) {
        const dx = rota[0][0] - x, dz = rota[0][1] - z, d = Math.hypot(dx, dz);
        if (d <= resta) { x = rota[0][0]; z = rota[0][1]; resta -= d; rota.shift(); }
        else { x += dx / d * resta; z += dz / d * resta; rotAlvo = Math.atan2(dx, dz); resta = 0; }
      }
      passo += pressa ? dt * velAgora * (grav < 1 ? 2.6 : 5) : dt * vel * (grav < 1 ? 3.4 : 6.6);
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
    if (estado === 'andando') { st.base = 'andar'; st.gesto = ''; st.carregando = carregando; st.correr = pressa; }
    else if (estado === 'pulando') {
      const meio = salto.k < 0.5;
      st.base = meio ? salto.base0 : salto.base1;
      st.hip = meio ? salto.hip0 : salto.hip1;
      st.gesto = '';
      st.carregando = carregando;
    } else if (correndo) { st.base = 'andar'; st.gesto = ''; st.correr = true; }
    else if (estado === 'lugar') {
      st.base = aqui.base;
      st.hip = aqui.hip;
      st.gesto = gestoAqui();
      st.dormindo = st.gesto === 'dormir';
      if (st.gesto === 'comer' && sentadoAqui()) st.desde = tComer;
      if (st.gesto === 'arremessar') st.lance = lance();
      if (aqui.sinc) { const atr = o.atracao && o.atracao(); if (atr) st.sinc = atr.tempo; }
    }

    const alvoY = cen.altura(x, z) + (estado === 'lugar' ? aqui.elev || 0 : 0);
    y += (alvoY - y) * Math.min(1, dt * 12);
    // Barra, paralelas e paredão: o corpo sobe e desce junto com o movimento.
    const impulso = estado === 'lugar' && aqui.sobe ? aqui.sobe * pers.sinal : 0;
    kSobe += (impulso - kSobe) * Math.min(1, dt * 14);
    subida += kSobe;
    grupo.position.set(x, y + subida, z);
    pes.seguir(x, y + subida, z, rot, st.base, cen.altura, dt);
    grupo.rotation.y = rot;
    const trabalhando = estado === 'lugar' && aqui.id === 'assento' && (st.gesto === 'foco' || st.gesto === 'papel' || st.gesto === 'papelLer');
    if (trabalhando) st.maos = alvosDasMaos(st.gesto);
    else if (estado === 'lugar' && st.gesto === 'carinho') st.maos = maoNoBicho(t);
    else if (estado === 'lugar' && aqui.maos && !correndo) {   // mãos presas ao aparelho (barra fixa, paralelas)
      MAOS.d.set(aqui.maos[0][0], aqui.maos[0][1], aqui.maos[0][2]);
      MAOS.e.set(aqui.maos[1][0], aqui.maos[1][1], aqui.maos[1][2]);
      MAOS.pontaD = MAOS.pontaE = null;
      st.maos = MAOS;
    }
    else st.maos = null;
    st.lanche = trabalhando && !!mesa.snack && !snackPendente();   // tem lanche na mesa: ele entra no rodízio dos gestos
    pers.atualizar(t, dt, st);

    // Mão: livro, diversão ou o objeto da interação
    let chave = '';
    if (estado === 'lugar') {
      if (aqui.id === 'assento') { if (st.gesto === 'ler') chave = 'livro:' + at.v; else if (st.gesto === 'papel') chave = pers.gole > 0.02 ? '' : 'prop:marcatexto'; else if (st.gesto === 'papelLer') chave = 'prop:folha'; }
      else if (aqui.ref === 'descanso') { if (st.gesto === 'ler') chave = 'livro:' + at.v; else if (at && at.k === 'div') chave = comFone() ? 'prop:fone' : 'item:' + divId(); }
      else if (aqui.foto) { if (aqui.gesto === 'camera') chave = 'item:' + divId(); }
      else if (aqui.mao) chave = aqui.mao;
      else if (aqui.prop) chave = 'prop:' + aqui.prop;
    }
    if (chave !== chaveMao) segurar(chave);
    if (naMao) {
      if (naMao.userData.animar) naMao.userData.animar(pers.tempo, pers.sinal);
      if (naMao.userData.firme !== undefined) firmar(naMao, naMao.userData.firme);
    }

    // Snack: escondido até ser buscado, na mão durante o caminho e nas mordidas, na mesa no resto do tempo.
    // A cada clique nele a pessoa dá uma mordida (ou gole); ele não diminui nem some: fica na mesa até trocarem na geladeira.
    const sn = mesa.snack;
    if (sn) {
      const mordendo = estado === 'lugar' && sentadoAqui() && (st.gesto === 'comer' || pers.gole > 0.02);   // lanchando, ou na mordida entre um gesto e outro do trabalho
      // No sofá não tem mesa para apoiar: o lanche fica na mão do começo ao fim.
      const mordida = mordendo && (pers.gole > 0.3 || aqui.id !== 'assento');
      const u = sn.userData;
      if (u.escala0 === undefined) u.escala0 = sn.scale.x;
      sn.scale.setScalar(u.escala0);
      sn.visible = carregando || !snackPendente();
      const pai = carregando || mordida ? pers.maoD : a.ancoraSnack;
      if (sn.parent !== pai) {
        pai.add(sn);
        sn.position.set(0, pai === a.ancoraSnack ? 0 : -0.05, pai === a.ancoraSnack ? 0 : 0.03);
        sn.quaternion.identity();
      }
      if (pai !== a.ancoraSnack) firmar(sn, mordendo ? -0.5 * pers.gole : 0);
      if (u.animar) u.animar(t);
    }
    // Tarot: a tiragem fica aberta na mesa enquanto a pessoa estiver com ela.
    const querTarot = divNaMesa() && divId() === 'tarot' && estado === 'lugar' && aqui.id === 'assento';
    if (querTarot && !tarot) { tarot = criarTarot(); tarot.userData.t0 = t; tarot.scale.setScalar(1.35); tarot.position.z = -0.06; a.ancoraPC.add(tarot); }
    else if (!querTarot && tarot) { tarot.removeFromParent(); descartarObjeto(tarot); tarot = null; }
    if (tarot) tarot.userData.animar(t - tarot.userData.t0);
    const pc = mesa.computador;
    if (pc) {
      if (pc.userData.animar) pc.userData.animar(t);
      if (pc.userData.trabalho && !trabalhando) pc.userData.trabalho(cPapel, 1, false);   // fora do foco a folha fica na pilha
      // Lendo, o computador sai da frente para dar para ver o livro.
      const u = pc.userData;
      if (u.escala0 === undefined) { u.escala0 = pc.scale.x; u.aberto = 1; }
      const guardar = (fase !== 'foco' && !!at && at.k === 'ler' && !!LIVRO[at.v]) || divNaMesa() || (!!at && at.k === 'treino' && !!cen.treino);   // no treino, o trabalho fica guardado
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
    if (querAstral || astral) atualizarAstral(t, dt, querAstral && trabalhando);

    mimos();
    if (chao.brinquedo && !(estado === 'lugar' && aqui.id === 'petbuscar')) {
      chao.brinquedo.position.set(P_BRINQUEDO[0], cen.altura(P_BRINQUEDO[0], P_BRINQUEDO[1]), P_BRINQUEDO[1]);
      chao.brinquedo.rotation.x = 0;
    }
    atualizarPet(t, dt, velAgora);
    atualizarCompanheiros(t, dt, velAgora);

    // Emotes
    tEmote += dt;
    const em = estado === 'lugar' && !correndo ? aqui.emote || EMOTE_GESTO[st.gesto] : correndo ? aqui.emote : null;
    if (estado === 'lugar' && MUSICAL[st.gesto] && tEmote > 0.52) {
      // Notas saindo ao lado do personagem, uma de cada lado.
      tEmote = 0;
      nNota++;
      const lado = (nNota % 2 ? 1 : -1) * (0.36 + (nNota % 3) * 0.05);
      cabecaNoMundo(V, -0.12);
      V.x += Math.cos(rot) * lado;
      V.z -= Math.sin(rot) * lado;
      o.emotes.soltar(NOTAS[nNota % 4], V, CORES_NOTA[nNota % 4], 0.22);
    } else
    if (em && tEmote > (em[2] || 1)) { tEmote = 0; o.emotes.soltar(em[0], cabecaNoMundo(V, 0.3), em[1], 0.2); }
    else if (!em && efeito === 'acelerado' && tEmote > 1.2) { tEmote = 0; o.emotes.soltar('✦', cabecaNoMundo(V, 0.3), '#ffd166', 0.17); }
    else if (!em && efeito === 'zen' && tEmote > 2.4) { tEmote = 0; o.emotes.soltar('~', cabecaNoMundo(V, 0.3), '#a6e3b0', 0.2); }
  }

  function reiniciar() {
    concluirTarefa();
    x = SENTADO[0]; z = SENTADO[1]; rot = a.rot; y = 0;
    estado = 'lugar'; aqui = lugar('assento'); rota = []; pressa = false; saida = null; kSobe = 0; salto = null; destino = null; busca = null;
    carregando = false; tPegar = 0; pegou = chaveAt();
    petPos = NINHO.slice(); petDescanso = NINHO; guiaPet.esquecer();
    for (const [slot, pos] of [['brinquedo', P_BRINQUEDO], ['petisco', P_PETISCO]]) if (chao[slot]) chao[slot].position.y = o.cenario().altura(pos[0], pos[1]);
  }

  return {
    grupo,
    assento: o.assento,
    atualizar,
    reiniciar,
    // d: { char, eq, at, efeito }
    definir(d) {
      const antes = pers.maoD;
      pers.definir(d.char);
      charAstral = d.char;
      if (pers.maoD !== antes) segurar('');     // o personagem foi refeito: pega de novo o que segurava
      if (JSON.stringify(normalizarEq(d.eq)) !== JSON.stringify(eq)) equipar(d.eq);
      at = d.at || null;
      efeito = d.efeito || '';
    },
    definirFase(f, p) { fase = f; pausado = !!p; },
    definirHumor(id) { querAstral = id === 'astral'; },
    get astral() { return !!astral && astral.k > 0.4; },
    marcarQuadro(cb) { concluirTarefa(); tarefa = { cb, t: 0, vida: 0, feito: false }; },
    topo: v => cabecaNoMundo(v, 0.42),
    get x() { return x; },
    get z() { return z; },
    get emMovimento() { return estado !== 'lugar'; },
    get saltando() { return estado === 'pulando'; },
    get voltas() { return estado === 'lugar' && (!!aqui.volta || !!aqui.circuito); },
    // No treino: em que etapa está, o ponto do movimento (0..1) e as mãos, para os aparelhos acompanharem.
    get treino() {
      if (estado !== 'lugar' || aqui.ref !== 'treino') return null;
      INFO_TREINO.n = aqui.n; INFO_TREINO.sinal = pers.sinal; INFO_TREINO.maoD = pers.maoD; INFO_TREINO.maoE = pers.maoE; INFO_TREINO.assento = o.assento;
      INFO_TREINO.x = x; INFO_TREINO.z = z; INFO_TREINO.passo = passo;
      return INFO_TREINO;
    },
    // O que está tocando agora ('sax', 'bateria', 'ukulele', 'fone'...), para a música da sala.
    get tocando() {
      if (estado !== 'lugar' || aqui.ref !== 'descanso' || !at || at.k !== 'div') return '';
      return comFone() ? 'fone' : ITEM[divId()].musica ? divId() : '';
    },
    // Onde está: 'assento', 'quadro', 'descanso', 'pet', 'atracao' ou o id de um objeto do cenário.
    get onde() { return estado === 'lugar' ? aqui.ref || aqui.id : ''; },
    // Para onde está indo (ou onde está): usado pela câmera
    get alvo() { const l = estado === 'lugar' ? aqui : destino; return l && l.centro ? l.centro : l && !l.volta ? l.pos : [x, z]; },
    // Áreas de clique: o pet e o lanche que está na mesa.
    // Pets no chão e à toa (0 = o principal, 1 e 2 = companheiros), com o canto e a posição de cada um.
    get petsLivres() { const l = petLivre() ? [0] : []; if (livreAgora()) for (const c of comp) if (!c.pet.noOmbro) l.push(c.k); return l; },
    ninhoDe(k) { return k ? NINHOS_COMP[k - 1] : NINHO; },
    posPetDe(k) { const c = k ? comp.find(q => q.k === k) : null; return k ? (c ? c.pos : NINHOS_COMP[k - 1]) : petPos; },
    get alvosPets() { const l = pet ? [pet.alvo] : []; for (const c of comp) l.push(c.pet.alvo); return l; },
    ganharMoedas(n) { o.emotes.moedas(cabecaNoMundo(V, 0.3), '+' + n); },
    get alvoPet() { return pet ? pet.alvo : null; },
    // Onde o pet está, para quem vem fazer carinho nele (o de ombro fica com o dono).
    get petInfo() { return pet ? { pos: pet.noOmbro ? [x, z] : petPos.slice(), dono: [x, z], noOmbro: !!pet.noOmbro, afago: pet.afago } : null; },
    get pos() { return [x, z]; },
    get parado() { return estado === 'lugar'; },
    get alvoSnack() { return mesa.snack && mesa.snack.visible && mesa.snack.parent === a.ancoraSnack ? alvoSnack : null; },
    posPet(v) { if (!pet) return null; pet.alvo.getWorldPosition(v); return v; },
    descartar() {
      concluirTarefa();
      segurar('');
      for (const g of [mesa, chao]) for (const k in g) if (g[k]) { g[k].removeFromParent(); descartarObjeto(g[k]); g[k] = null; }
      if (pet) { if (pet.pes) pet.pes.descartar(); pet.grupo.removeFromParent(); descartarObjeto(pet.grupo); pet = null; }
      trocarCompanheiros([]);
      if (tarot) { tarot.removeFromParent(); descartarObjeto(tarot); tarot = null; }
      alvoSnack.removeFromParent();
      alvoSnack.geometry.dispose();
      alvoSnack.material.dispose();
      descartarAstral();
      pers.descartar();
      pes.descartar();
      o.pai.remove(grupo);
    }
  };
}
