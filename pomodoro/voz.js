// Voz nos intervalos.
// O áudio vai direto de um navegador para o outro (WebRTC), sem servidor no meio. A nuvem só guarda,
// no documento "<sala>.voz", quem está na voz e os convites de conexão de cada par:
//   { p: { <uid>: { s, t } },                       quem está na voz (s = sessão da pessoa)
//     o: { <de>: { <para>: { k, sdp, de, para, n } } } }   convite ('o') ou resposta ('a')
// Em cada par, quem tem o uid menor faz o convite; o outro responde. O convite já leva todos os
// caminhos de rede (sem "trickle"), então cada par custa duas gravações.

// Servidores que só dizem ao navegador qual é o endereço dele na internet (gratuitos).
// Redes muito fechadas precisam de um TURN; para usar um, acrescente aqui { urls, username, credential }.
const SERVIDORES = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }];
const TENTATIVAS = 3;
const ESPERA_LIGACAO = 20000;
const VELHO = 12 * 3600000;
const TOLERANCIA = 6000;

const normalizar = bruto => {
  const d = bruto && typeof bruto === 'object' ? bruto : {};
  return { p: d.p && typeof d.p === 'object' ? d.p : {}, o: d.o && typeof d.o === 'object' ? d.o : {} };
};
const sessaoNova = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

// Espera o navegador juntar os caminhos de rede (ou desiste de esperar depois de um tempo).
function caminhosProntos(pc, limite = 2500) {
  if (pc.iceGatheringState === 'complete') return Promise.resolve();
  return new Promise(ok => {
    const fim = () => { clearTimeout(tempo); pc.removeEventListener('icegatheringstatechange', ver); ok(); };
    const ver = () => { if (pc.iceGatheringState === 'complete') fim(); };
    const tempo = setTimeout(fim, limite);
    pc.addEventListener('icegatheringstatechange', ver);
  });
}

// opcoes: backend, meuUid(), valido(uid) (a pessoa está sentada na sala?), aoMudar(), aoAvisar(msg),
//         falso (microfone de mentira, só para teste local).
export function criarVoz({ backend, meuUid, valido, aoMudar, aoAvisar, falso = false }) {
  let salaId = '', doc = normalizar(null), cancelar = null;
  let ativo = false, entrando = false, mudo = false, sessao = '', fluxo = null, geracao = 0;
  let fila = Promise.resolve(), marcando = false;
  let ctx = null, medidor = 0, euFalando = false, meuMedidor = null;
  const pares = new Map(); // uid -> par
  const suporte = !!(self.RTCPeerConnection && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

  const idDoc = () => salaId + '.voz';
  const mudou = () => { try { aoMudar(); } catch (e) { console.error(e); } };

  // Grava no documento da voz, uma gravação por vez. fn(d) altera d; devolver false cancela.
  function gravar(fn) {
    const id = idDoc(), t = backend.agora();
    const p = fila.then(() => backend.transacao(id, bruto => {
      const d = normalizar(bruto);
      if (fn(d) === false) return undefined;
      // Faxina: presenças muito antigas e convites de quem não está mais na voz.
      for (const u of Object.keys(d.p)) if (!(t - d.p[u].t < VELHO)) delete d.p[u];
      for (const de of Object.keys(d.o)) {
        if (!d.p[de]) { delete d.o[de]; continue; }
        for (const para of Object.keys(d.o[de])) if (!d.p[para]) delete d.o[de][para];
        if (!Object.keys(d.o[de]).length) delete d.o[de];
      }
      return d;
    })).catch(e => { console.warn('voz: gravação falhou', e); });
    fila = p;
    return p;
  }

  async function pegarMicrofone() {
    if (falso) {
      // Um apito baixinho no lugar do microfone, para testar sem pedir permissão.
      const c = contexto(), osc = c.createOscillator(), ganho = c.createGain(), saida = c.createMediaStreamDestination();
      osc.frequency.value = 330; ganho.gain.value = 0.2;
      osc.connect(ganho).connect(saida); osc.start();
      const f = saida.stream;
      f.getTracks().forEach(tr => tr.addEventListener('ended', () => osc.stop()));
      return f;
    }
    return navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: false
    });
  }
  function contexto() {
    if (!ctx) ctx = new (self.AudioContext || self.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  // Mede o volume de um fluxo, para mostrar quem está falando.
  function criarMedidor(f) {
    try {
      const c = contexto(), origem = c.createMediaStreamSource(f), an = c.createAnalyser();
      an.fftSize = 512;
      origem.connect(an);
      const buf = new Uint8Array(an.fftSize);
      return {
        nivel() {
          an.getByteTimeDomainData(buf);
          let soma = 0;
          for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; soma += v * v; }
          return Math.sqrt(soma / buf.length);
        },
        fechar() { try { origem.disconnect(); } catch { /* já solto */ } }
      };
    } catch { return null; }
  }
  function medir() {
    let alterou = false;
    const f = !mudo && !!meuMedidor && meuMedidor.nivel() > 0.03;
    if (f !== euFalando) { euFalando = f; alterou = true; }
    for (const par of pares.values()) {
      const pf = !!par.medidor && par.medidor.nivel() > 0.03;
      if (pf !== par.falando) { par.falando = pf; alterou = true; }
    }
    if (alterou) mudou();
  }

  function fecharPar(par) {
    par.morto = true;
    clearTimeout(par.relogio);
    if (par.medidor) par.medidor.fechar();
    if (par.audio) { par.audio.srcObject = null; par.audio.remove(); }
    try { par.pc.close(); } catch { /* já fechado */ }
    if (pares.get(par.uid) === par) pares.delete(par.uid);
  }
  function novoPar(u, s, n, tent) {
    const pc = new RTCPeerConnection({ iceServers: SERVIDORES });
    const par = { uid: u, s, n, tent, pc, estado: 'ligando', falando: false, respondido: false, morto: false, sumiu: 0, audio: null, medidor: null, relogio: 0 };
    pares.set(u, par);
    fluxo.getTracks().forEach(tr => pc.addTrack(tr, fluxo));
    pc.ontrack = e => {
      const f = e.streams[0] || new MediaStream([e.track]);
      if (!par.audio) {
        par.audio = document.createElement('audio');
        par.audio.autoplay = true;
        par.audio.hidden = true;
        document.body.appendChild(par.audio);
      }
      par.audio.srcObject = f;
      par.audio.play().catch(() => {});
      if (par.medidor) par.medidor.fechar();
      par.medidor = criarMedidor(f);
    };
    pc.onconnectionstatechange = () => {
      if (par.morto) return;
      const st = pc.connectionState;
      if (st === 'connected') { clearTimeout(par.relogio); par.estado = 'ok'; mudou(); }
      else if (st === 'failed') falhou(par);
    };
    par.relogio = setTimeout(() => { if (!par.morto && par.estado !== 'ok') falhou(par); }, ESPERA_LIGACAO);
    return par;
  }
  function falhou(par) {
    if (par.morto) return;
    const eu = meuUid(), ofertante = eu < par.uid;
    if (ofertante && par.tent < TENTATIVAS) {
      fecharPar(par);
      convidar(par.uid, par.s, par.tent + 1);
    } else if (par.estado !== 'falhou') {
      clearTimeout(par.relogio);
      par.estado = 'falhou';
      // Só avisa de rede bloqueada se a pessoa chegou a responder (senão ela só fechou a aba).
      if (ofertante && par.respondido) aoAvisar('rede');
    }
    mudou();
  }
  async function convidar(u, s, tent) {
    const eu = meuUid(), g = geracao, n = Date.now();
    const par = novoPar(u, s, n, tent);
    try {
      await par.pc.setLocalDescription(await par.pc.createOffer());
      await caminhosProntos(par.pc);
      if (par.morto || g !== geracao) return;
      const sdp = par.pc.localDescription.sdp;
      await gravar(d => {
        if (!d.p[eu] || d.p[eu].s !== sessao) return false;
        (d.o[eu] = d.o[eu] || {})[u] = { k: 'o', sdp, de: sessao, para: s, n };
      });
    } catch (e) { console.warn('voz: convite falhou', e); falhou(par); }
  }
  async function responder(u, s, convite) {
    const eu = meuUid(), g = geracao;
    const par = novoPar(u, s, convite.n, 1);
    try {
      await par.pc.setRemoteDescription({ type: 'offer', sdp: convite.sdp });
      await par.pc.setLocalDescription(await par.pc.createAnswer());
      await caminhosProntos(par.pc);
      if (par.morto || g !== geracao) return;
      const sdp = par.pc.localDescription.sdp;
      await gravar(d => {
        if (!d.p[eu] || d.p[eu].s !== sessao) return false;
        (d.o[eu] = d.o[eu] || {})[u] = { k: 'a', sdp, de: sessao, para: s, n: convite.n };
      });
    } catch (e) { console.warn('voz: resposta falhou', e); falhou(par); }
  }

  // Compara o documento com as ligações abertas e faz o que falta.
  function conferir() {
    if (!ativo) return;
    const eu = meuUid(), d = doc;
    if (!eu) return;
    // Minha presença sumiu (documento apagado, por exemplo): marca de novo.
    if ((!d.p[eu] || d.p[eu].s !== sessao) && !marcando) {
      marcando = true;
      gravar(x => { x.p[eu] = { s: sessao, t: backend.agora() }; }).then(() => { marcando = false; });
    }
    const vivos = Object.keys(d.p).filter(u => u !== eu && valido(u));
    // Quem saiu da voz (ou voltou com outra sessão) perde a ligação. Um sumiço rápido não derruba:
    // só fecha depois de alguns segundos sem a pessoa.
    const t = Date.now();
    for (const par of [...pares.values()]) {
      const esta = vivos.includes(par.uid);
      if (esta && d.p[par.uid].s !== par.s) { fecharPar(par); continue; }
      if (esta) { par.sumiu = 0; continue; }
      if (!par.sumiu) { par.sumiu = t; setTimeout(conferir, TOLERANCIA + 200); }
      else if (t - par.sumiu >= TOLERANCIA) fecharPar(par);
    }
    if (!d.p[eu] || d.p[eu].s !== sessao) return void mudou();
    for (const u of vivos) {
      const s = d.p[u].s, par = pares.get(u);
      const recado = d.o[u] && d.o[u][eu];
      const serve = recado && recado.de === s && recado.para === sessao;
      if (eu < u) {
        if (!par) convidar(u, s, 1);
        else if (serve && recado.k === 'a' && recado.n === par.n && !par.respondido) {
          par.respondido = true;
          par.pc.setRemoteDescription({ type: 'answer', sdp: recado.sdp }).catch(e => { console.warn('voz: resposta inválida', e); falhou(par); });
        }
      } else if (serve && recado.k === 'o' && (!par || par.n !== recado.n)) {
        if (par) fecharPar(par);
        responder(u, s, recado);
      }
    }
    mudou();
  }

  // Sobrou uma presença minha de outra vez (aba fechada no meio da voz): apaga.
  let limpando = false, visto = false;
  function limparOrfa() {
    const eu = meuUid();
    if (!eu || !doc.p[eu] || ativo || entrando || limpando) return;
    limpando = true;
    gravar(d => { if (!d.p[eu] || ativo || entrando) return false; delete d.p[eu]; }).then(() => { limpando = false; });
  }

  function desligar() {
    geracao++;
    ativo = false; entrando = false;
    for (const par of [...pares.values()]) fecharPar(par);
    if (fluxo) { fluxo.getTracks().forEach(tr => tr.stop()); fluxo = null; }
    if (meuMedidor) { meuMedidor.fechar(); meuMedidor = null; }
    clearInterval(medidor); medidor = 0;
    euFalando = false;
  }

  return {
    suporte,
    get ativo() { return ativo; },
    get entrando() { return entrando; },
    get mudo() { return mudo; },
    // Passa a acompanhar a voz de outra sala (sai da anterior).
    trocarSala(id) {
      if (id === salaId) return;
      if (ativo || entrando) this.sair();
      if (cancelar) cancelar();
      salaId = id; doc = normalizar(null); visto = false;
      cancelar = id ? backend.assinar(idDoc(), bruto => { doc = normalizar(bruto); const primeiro = !visto; visto = true; if (ativo) conferir(); else { if (primeiro) limparOrfa(); mudou(); } }, e => console.warn('voz: sem acesso', e)) : null;
      mudou();
    },
    // Liga o microfone e entra na voz. Devolve '' se deu certo, ou o motivo da falha.
    async entrar() {
      if (ativo || entrando) return '';
      if (!suporte) return 'suporte';
      if (!salaId || !meuUid()) return 'sala';
      entrando = true; mudou();
      const g = ++geracao;
      let f;
      try { f = await pegarMicrofone(); }
      catch (e) {
        if (g === geracao) { entrando = false; mudou(); }
        return e && (e.name === 'NotAllowedError' || e.name === 'SecurityError') ? 'permissao' : e && e.name === 'NotFoundError' ? 'microfone' : 'erro';
      }
      if (g !== geracao) { f.getTracks().forEach(tr => tr.stop()); return 'cancelado'; }
      fluxo = f;
      fluxo.getAudioTracks().forEach(tr => { tr.enabled = !mudo; });
      meuMedidor = criarMedidor(fluxo);
      medidor = setInterval(medir, 200);
      sessao = sessaoNova();
      ativo = true; entrando = false;
      const eu = meuUid();
      await gravar(d => { d.p[eu] = { s: sessao, t: backend.agora() }; delete d.o[eu]; });
      conferir();
      return '';
    },
    sair() {
      if (!ativo && !entrando) return Promise.resolve();
      const eu = meuUid(), s = sessao, estava = ativo;
      desligar();
      mudou();
      if (!estava || !eu) return Promise.resolve();
      return gravar(d => {
        if (!d.p[eu] || d.p[eu].s !== s) return false;
        delete d.p[eu];
      });
    },
    alternarMudo() {
      mudo = !mudo;
      if (fluxo) fluxo.getAudioTracks().forEach(tr => { tr.enabled = !mudo; });
      mudou();
      return mudo;
    },
    conferir,
    // Quem está na voz agora (entre as pessoas sentadas), para a interface.
    pessoas() {
      const eu = meuUid();
      return Object.keys(doc.p).filter(u => valido(u) && (u !== eu || ativo)).map(u => {
        if (u === eu) return { uid: u, eu: true, estado: 'ok', falando: euFalando, mudo };
        const par = pares.get(u);
        return { uid: u, eu: false, estado: !ativo ? 'fora' : par ? par.estado : 'ligando', falando: !!par && par.falando, mudo: false };
      });
    },
    // Para teste: estado bruto das ligações.
    depurar: () => ({ sessao, doc, pares: [...pares.values()].map(p => ({ uid: p.uid, estado: p.estado, pc: p.pc.connectionState, tent: p.tent, pc_: p.pc })) })
  };
}
