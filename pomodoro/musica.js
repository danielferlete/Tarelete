// Música dos instrumentos e do fone de ouvido.
// Não há arquivo de áudio: a música é original, composta aqui e tocada pelo sintetizador do
// navegador (livre de direitos por construção). Cada instrumento tem a sua parte, todas no mesmo
// compasso: quem toca junto na sala forma uma banda.

const BPM = 104, COLCHEIA = 60 / BPM / 2, PASSOS = 32;
const hz = m => 440 * Math.pow(2, (m - 69) / 12);

// 32 colcheias = 4 compassos (Lá menor, Fá, Dó, Sol). Número = nota MIDI, 0 = pausa.
const SAX = [57, 60, 64, 0, 62, 60, 0, 57, 57, 60, 65, 0, 64, 60, 0, 57, 55, 60, 64, 0, 67, 64, 0, 60, 55, 59, 62, 0, 59, 57, 55, 0];
const FLAUTA = [76, 0, 81, 79, 76, 0, 74, 76, 77, 0, 81, 79, 77, 0, 72, 0, 76, 0, 79, 84, 0, 79, 76, 0, 74, 0, 79, 83, 0, 81, 79, 0];
const TROMPETE = [0, 0, 69, 0, 72, 0, 69, 0, 0, 0, 65, 0, 69, 0, 72, 0, 0, 0, 67, 0, 72, 0, 76, 0, 0, 0, 67, 0, 71, 0, 74, 74];
const BAIXO = [45, 0, 0, 45, 0, 0, 52, 0, 41, 0, 0, 41, 0, 0, 48, 0, 48, 0, 0, 48, 0, 0, 55, 0, 43, 0, 0, 43, 0, 0, 50, 47];
const ACORDES = [[57, 60, 64, 69], [53, 57, 60, 65], [55, 60, 64, 67], [55, 59, 62, 67]];
const BATIDA_UKE = [1, 0, 2, 1, 0, 2, 1, 2];      // 1 = para baixo, 2 = para cima (mais leve)
const BUMBO = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 1, 0];
const CAIXA = [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 1];

export const PARTES = ['sax', 'flauta', 'trompete', 'bateria', 'ukulele', 'fone'];

// pegarCtx: devolve o AudioContext da página (só existe depois do primeiro clique).
export function criarMusica(pegarCtx) {
  let ctx = null, mestre = null, ruido = null, relogio = 0, proximo = 0, passo = 0, mudo = 0;
  const canais = {}, alvo = {};

  function preparar() {
    const c = pegarCtx();
    if (!c || c === ctx) return !!ctx;
    ctx = c;
    mestre = ctx.createGain();
    mestre.gain.value = 0.5;
    mestre.connect(ctx.destination);
    for (const id of PARTES) {
      const g = ctx.createGain();
      g.gain.value = 0;
      if (id === 'fone') {          // som que vaza do fone: abafado
        const f = ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 620;
        g.connect(f).connect(mestre);
      } else g.connect(mestre);
      canais[id] = g;
      alvo[id] = 0;
    }
    const n = ctx.sampleRate, buf = ctx.createBuffer(1, n, n), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    ruido = buf;
    return true;
  }

  // Uma nota: oscilador → (filtro) → envelope → canal do instrumento.
  function nota(canal, t, f, dur, o) {
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = o.onda;
    osc.frequency.setValueAtTime(f, t);
    if (o.escorrega) { osc.frequency.setValueAtTime(f * o.escorrega, t); osc.frequency.exponentialRampToValueAtTime(f, t + 0.05); }
    if (o.vibrato) {
      const l = ctx.createOscillator(), lg = ctx.createGain();
      l.frequency.value = 5.6;
      lg.gain.setValueAtTime(0, t);
      lg.gain.linearRampToValueAtTime(f * o.vibrato, t + Math.min(dur, 0.25));
      l.connect(lg).connect(osc.frequency);
      l.start(t);
      l.stop(t + dur + 0.2);
    }
    const fim = t + dur;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(o.vol, t + o.ataque);
    if (o.cai) g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.vol * o.cai), fim);
    else g.gain.setValueAtTime(o.vol, Math.max(t + o.ataque, fim - 0.05));
    g.gain.exponentialRampToValueAtTime(0.0001, fim + 0.06);
    let saida = osc;
    if (o.corte) {
      const fl = ctx.createBiquadFilter();
      fl.type = o.filtro || 'lowpass';
      fl.frequency.value = o.corte;
      fl.Q.value = o.q || 0.8;
      osc.connect(fl);
      saida = fl;
    }
    saida.connect(g).connect(canal);
    osc.start(t);
    osc.stop(fim + 0.1);
  }
  function chiado(canal, t, dur, vol, tipo, corte) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = ruido;
    f.type = tipo;
    f.frequency.value = corte;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
    s.connect(f).connect(g).connect(canal);
    s.start(t, Math.random() * 0.5);
    s.stop(t + dur + 0.02);
  }
  function bumbo(canal, t, vol) {
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(46, t + 0.12);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0005, t + 0.24);
    osc.connect(g).connect(canal);
    osc.start(t);
    osc.stop(t + 0.26);
  }
  // Quantas colcheias a nota dura: até a próxima nota (no máximo 3).
  function duracao(parte, i) {
    let n = 1;
    while (n < 3 && !parte[(i + n) % PASSOS]) n++;
    return n * COLCHEIA;
  }

  function tocarPasso(i, t) {
    const compasso = Math.floor(i / 8), tempo = i % 8, acorde = ACORDES[compasso];
    if (alvo.sax > 0.002 && SAX[i]) nota(canais.sax, t, hz(SAX[i]), duracao(SAX, i) * 0.94, { onda: 'sawtooth', vol: 0.2, ataque: 0.035, corte: 1500, q: 2.2, vibrato: 0.008, escorrega: 0.97 });
    if (alvo.flauta > 0.002 && FLAUTA[i]) {
      const d = duracao(FLAUTA, i) * 0.9;
      nota(canais.flauta, t, hz(FLAUTA[i]), d, { onda: 'sine', vol: 0.17, ataque: 0.05, vibrato: 0.006 });
      nota(canais.flauta, t, hz(FLAUTA[i]) * 2, d, { onda: 'sine', vol: 0.03, ataque: 0.05 });
      chiado(canais.flauta, t, 0.07, 0.03, 'bandpass', 3200);        // o sopro
    }
    if (alvo.trompete > 0.002 && TROMPETE[i]) nota(canais.trompete, t, hz(TROMPETE[i]), COLCHEIA * 0.78, { onda: 'square', vol: 0.11, ataque: 0.018, corte: 2300, q: 1.6, cai: 0.6, escorrega: 0.985 });
    if (alvo.bateria > 0.002) {
      if (BUMBO[i]) bumbo(canais.bateria, t, 0.55);
      if (CAIXA[i]) { chiado(canais.bateria, t, 0.13, i >= 29 ? 0.2 : 0.26, 'bandpass', 1900); nota(canais.bateria, t, 190, 0.07, { onda: 'triangle', vol: 0.12, ataque: 0.003, cai: 0.05 }); }
      chiado(canais.bateria, t, tempo === 7 ? 0.12 : 0.035, tempo % 2 ? 0.045 : 0.075, 'highpass', 7500);
      if (i === 0) chiado(canais.bateria, t, 0.7, 0.1, 'highpass', 5200);      // prato na virada
    }
    if (alvo.ukulele > 0.002 && BATIDA_UKE[tempo]) {
      const sobe = BATIDA_UKE[tempo] === 2, ordem = sobe ? acorde.slice().reverse() : acorde;
      ordem.forEach((m, k) => nota(canais.ukulele, t + k * 0.014, hz(m + 12), 0.42, { onda: 'triangle', vol: sobe ? 0.055 : 0.085, ataque: 0.004, cai: 0.04 }));
    }
    if (alvo.fone > 0.002) {
      if (tempo === 0 || tempo === 4) bumbo(canais.fone, t, 0.7);
      if (tempo === 2 || tempo === 6) chiado(canais.fone, t, 0.1, 0.3, 'bandpass', 1500);
      if (BAIXO[i]) nota(canais.fone, t, hz(BAIXO[i]), COLCHEIA * 1.6, { onda: 'sawtooth', vol: 0.26, ataque: 0.01, cai: 0.3 });
      if (tempo % 2) acorde.forEach(m => nota(canais.fone, t, hz(m), COLCHEIA * 0.7, { onda: 'square', vol: 0.05, ataque: 0.01, cai: 0.3 }));
    }
  }

  function agendar() {
    if (!ctx || ctx.state !== 'running') return;
    const agora = ctx.currentTime;
    if (proximo < agora) { proximo = agora + 0.06; }            // estava parado (ou a aba dormiu): recomeça daqui
    while (proximo < agora + 0.45) {
      tocarPasso(passo, proximo);
      passo = (passo + 1) % PASSOS;
      proximo += COLCHEIA;
    }
  }

  return {
    // volumes: { sax: 0..1, flauta: ..., fone: ... } — só as partes que alguém está tocando agora.
    atualizar(volumes) {
      let algum = false;
      for (const id of PARTES) if (volumes[id] > 0) algum = true;
      if (!algum && !relogio) return;
      if (!preparar()) return;
      const t = ctx.currentTime;
      for (const id of PARTES) {
        const v = Math.min(1, Math.max(0, volumes[id] || 0));
        if (Math.abs(v - alvo[id]) > 0.004) { alvo[id] = v; canais[id].gain.setTargetAtTime(v, t, 0.2); }
      }
      if (algum) {
        mudo = 0;
        if (!relogio) { passo = 0; proximo = 0; relogio = setInterval(agendar, 90); agendar(); }
      } else if (++mudo > 90) {                                  // ninguém toca há um tempo: desliga o relógio
        clearInterval(relogio);
        relogio = 0;
      }
    },
    get tocando() { return !!relogio; },
    get alvo() { return alvo; },
    // Para a tela acompanhar a batida (0..1 dentro da colcheia atual).
    get passo() { return passo; }
  };
}
