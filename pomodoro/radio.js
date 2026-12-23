// Rádio pessoal: só toca para quem escolheu, não vai para a sala.
// Duas origens: estações públicas ao vivo, 24h e sem comercial (o navegador toca o fluxo direto), e
// sons gerados aqui mesmo pelo sintetizador do navegador (lo-fi, chuva, ruído marrom, mar, floresta,
// lareira), que não dependem de internet nem de direitos de ninguém.

const RF = n => `https://icecast.radiofrance.fr/${n}-midfi.mp3`;
const NTS = n => `https://stream-mixtape-geo.ntslive.net/mixtape${n}`;   // Infinite Mixtapes da NTS: 24h, sem locução
// hls: transmissão em pedaços (.m3u8). Safari e celulares tocam sozinhos; nos outros navegadores entra a hls.js, baixada só nessa hora.
const HLS_JS = 'https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.mjs';
export const ESTACOES = [
  { id: 'ntsfoco', grupo: 'Foco', nome: 'Slow Focus', desc: 'Ambiente e drones para se concentrar · NTS', url: NTS('') },
  { id: 'swissclassic', grupo: 'Clássica', nome: 'Radio Swiss Classic', desc: 'Clássica tranquila, quase sem locução', url: 'https://stream.srg-ssr.ch/m/rsc_de/mp3_128' },
  { id: 'pianozen', grupo: 'Clássica', nome: 'Piano Zen', desc: 'Piano calmo · France Musique', url: RF('francemusiquepianozen') },
  { id: 'classicaleve', grupo: 'Clássica', nome: 'Clássica leve', desc: 'Peças conhecidas · France Musique', url: RF('francemusiqueeasyclassique') },
  { id: 'barroco', grupo: 'Clássica', nome: 'Barroco', desc: 'Bach, Vivaldi e companhia · France Musique', url: RF('francemusiquebaroque') },
  { id: 'mecfm', grupo: 'Clássica', nome: 'Rádio MEC FM', desc: 'Clássica e instrumental brasileira, com locução · EBC', url: 'https://radiomecfm-stream.ebc.com.br/ebc/radiomecfm/playlist.m3u8', hls: true },
  { id: 'swissjazz', grupo: 'Jazz', nome: 'Radio Swiss Jazz', desc: 'Jazz e soul suaves', url: 'https://stream.srg-ssr.ch/m/rsj/mp3_128' },
  { id: 'fipjazz', grupo: 'Jazz', nome: 'FIP Jazz', desc: 'Jazz de todas as épocas · Radio France', url: RF('fipjazz') },
  { id: 'ntsjazz', grupo: 'Jazz', nome: 'Expansions', desc: 'Jazz e suas variações mais viajantes · NTS', url: NTS(3) },
  { id: 'fipgroove', grupo: 'Groove', nome: 'FIP Groove', desc: 'Soul, funk e hip-hop instrumental · Radio France', url: RF('fipgroove') },
  { id: 'fipelectro', grupo: 'Groove', nome: 'FIP Electro', desc: 'Eletrônica tranquila · Radio France', url: RF('fipelectro') },
  { id: 'ntshouse', grupo: 'House', nome: '4 To The Floor', desc: 'House e techno, de ontem e de hoje · NTS', url: NTS(5) },
  { id: 'bpm', grupo: 'House', nome: 'BPM Radio', desc: 'Música eletrônica 24h, do Brasil', url: 'https://stm12.xcast.com.br:9594/stream' },
  { id: 'ntswave', grupo: 'Wave', nome: 'Sweat', desc: 'A nova onda da música de festa pelo mundo · NTS', url: NTS(24) },
  { id: 'ntsilha', grupo: 'Músicas da ilha', nome: 'Island Time', desc: 'Reggae, dub e companhia, sem pressa · NTS', url: NTS(21) }
];
export const SONS = [
  { id: 'lofi', nome: 'Lo-fi da casa', desc: 'Batida lo-fi que nunca se repete igual' },
  { id: 'chuva', nome: 'Chuva', desc: 'Chuva constante batendo na janela' },
  { id: 'marrom', nome: 'Ruído marrom', desc: 'Grave e uniforme, abafa o barulho em volta' },
  { id: 'ondas', nome: 'Ondas do mar', desc: 'O mar indo e voltando' },
  { id: 'floresta', nome: 'Floresta', desc: 'Vento nas folhas e passarinhos' },
  { id: 'lareira', nome: 'Lareira', desc: 'Fogo estalando devagar' }
];
export const nomeDe = id => (ESTACOES.find(e => e.id === id) || SONS.find(e => e.id === id) || {}).nome || '';

const hz = m => 440 * Math.pow(2, (m - 69) / 12);
function rng(seed) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

// pegarCtx: o AudioContext da página. aoErro(msg): a estação não respondeu.
export function criarRadio(pegarCtx, aoErro) {
  let atual = '', vol = 0.6, elAudio = null, hls = null, ctx = null, saida = null, parar = null;
  const buffers = {};

  function contexto() {
    const c = pegarCtx();
    if (!c) return null;
    if (c !== ctx) { ctx = c; for (const k in buffers) delete buffers[k]; }
    if (ctx.state === 'suspended' && ctx.resume) ctx.resume().catch(() => {});
    return ctx;
  }
  // Buffer que dá a volta sem estalo: o fim se mistura com o começo.
  function emLaco(seg, gerar) {
    const sr = ctx.sampleRate, N = Math.floor(seg * sr), F = Math.floor(0.25 * sr);
    const x = new Float32Array(N + F);
    gerar(x, sr);
    const b = ctx.createBuffer(1, N, sr), d = b.getChannelData(0);
    for (let i = 0; i < N; i++) d[i] = i < F ? x[i] * (i / F) + x[N + i] * (1 - i / F) : x[i];
    return b;
  }
  function buffer(nome) {
    if (buffers[nome]) return buffers[nome];
    const r = rng(nome.length * 7919 + 13);
    const gera = {
      branco: (x) => { for (let i = 0; i < x.length; i++) x[i] = r() * 2 - 1; },
      marrom: (x) => { let b = 0; for (let i = 0; i < x.length; i++) { b = (b + 0.02 * (r() * 2 - 1)) / 1.02; x[i] = b * 3.5; } },
      // Gotas: estalinhos curtos espalhados, uns mais fortes que outros.
      gotas: (x, sr) => {
        for (let k = 0; k < x.length / sr * 90; k++) {
          const p = Math.floor(r() * x.length), a = 0.15 + r() * r() * 0.8, dur = Math.floor(sr * (0.002 + r() * 0.006));
          for (let i = 0; i < dur && p + i < x.length; i++) x[p + i] += (r() * 2 - 1) * a * Math.exp(-i / (dur * 0.25));
        }
      },
      // Estalos da lareira: raros e secos, às vezes em rajada.
      estalos: (x, sr) => {
        for (let k = 0; k < x.length / sr * 7; k++) {
          let p = Math.floor(r() * x.length);
          const n = 1 + Math.floor(r() * r() * 5);
          for (let j = 0; j < n; j++) {
            const a = 0.3 + r() * 0.7, dur = Math.floor(sr * (0.001 + r() * 0.004));
            for (let i = 0; i < dur && p + i < x.length; i++) x[p + i] += (r() * 2 - 1) * a * Math.exp(-i / (dur * 0.3));
            p += Math.floor(sr * (0.01 + r() * 0.05));
          }
        }
      },
      // Passarinhos: grupos de piados (varreduras rápidas de frequência) em momentos soltos.
      passaros: (x, sr) => {
        const piado = (ini, f0, f1, dur, a) => {
          const n = Math.floor(dur * sr);
          let fase = 0;
          for (let i = 0; i < n && ini + i < x.length; i++) {
            const t = i / n, f = f0 + (f1 - f0) * Math.sin(t * Math.PI * 0.5);
            fase += 2 * Math.PI * f / sr;
            x[ini + i] += Math.sin(fase) * a * Math.sin(Math.PI * t) * (0.8 + 0.2 * Math.sin(fase * 0.5));
          }
        };
        for (let k = 0; k < 9; k++) {
          let p = Math.floor(r() * (x.length - sr * 2));
          const base = 2600 + r() * 1800, n = 2 + Math.floor(r() * 4), a = 0.05 + r() * 0.08;
          for (let j = 0; j < n; j++) { piado(p, base, base * (1.15 + r() * 0.4), 0.05 + r() * 0.07, a); p += Math.floor(sr * (0.09 + r() * 0.08)); }
        }
      }
    }[nome];
    const seg = { branco: 4, marrom: 8, gotas: 6, estalos: 9, passaros: 17 }[nome];
    return (buffers[nome] = emLaco(seg, gera));
  }
  function fonte(nome, destino, ganho = 1) {
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = buffer(nome);
    s.loop = true;
    g.gain.value = ganho;
    s.connect(g).connect(destino);
    s.start();
    return s;
  }
  const filtro = (tipo, f, q = 0.7) => { const b = ctx.createBiquadFilter(); b.type = tipo; b.frequency.value = f; b.Q.value = q; return b; };
  // Oscilador lento que mexe num parâmetro (o mar indo e voltando, o vento).
  function lfo(param, freq, prof) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = freq; g.gain.value = prof; o.connect(g).connect(param); o.start(); return o; }

  const AMBIENTES = {
    chuva(out) {
      const a = filtro('highpass', 350), b = filtro('lowpass', 5200);
      a.connect(b).connect(out);
      const s1 = fonte('branco', a, 0.3);
      const c = filtro('bandpass', 2400, 0.9); c.connect(out);
      const s2 = fonte('gotas', c, 0.9);
      const d = filtro('lowpass', 300); d.connect(out);
      const s3 = fonte('marrom', d, 0.5);
      return [s1, s2, s3];
    },
    marrom(out) { return [fonte('marrom', out, 0.9)]; },
    ondas(out) {
      const f = filtro('lowpass', 700, 0.5), g = ctx.createGain();
      g.gain.value = 0.35;
      f.connect(g).connect(out);
      const s = fonte('branco', f, 0.6);
      const o1 = lfo(f.frequency, 0.085, 420), o2 = lfo(g.gain, 0.085, 0.25);
      const fundo = filtro('lowpass', 220); fundo.connect(out);
      return [s, o1, o2, fonte('marrom', fundo, 0.45)];
    },
    floresta(out) {
      const f = filtro('bandpass', 650, 0.4), g = ctx.createGain();
      g.gain.value = 0.5;
      f.connect(g).connect(out);
      const s = fonte('branco', f, 0.5);
      const o = lfo(g.gain, 0.06, 0.25), o2 = lfo(f.frequency, 0.045, 260);
      const p = filtro('highpass', 1800); p.connect(out);
      return [s, o, o2, fonte('passaros', p, 2.2)];
    },
    lareira(out) {
      const f = filtro('lowpass', 260); f.connect(out);
      const s = fonte('marrom', f, 0.8);
      const h = filtro('highpass', 900); h.connect(out);
      return [s, fonte('estalos', h, 0.55), lfo(f.frequency, 0.3, 60)];
    },
    lofi(out) { return lofi(out); }
  };

  // ── Lo-fi gerado: bateria com swing, acordes de piano elétrico abafados, baixo e uma melodia
  // solta que muda a cada volta. 74 batidas por minuto.
  function lofi(out) {
    const BPM = 74, B = 60 / BPM, r = rng(Date.now() % 100000 + 7);
    const quente = filtro('lowpass', 2600, 0.5), mix = ctx.createGain(), comp = ctx.createDynamicsCompressor();
    mix.gain.value = 2.6;
    comp.threshold.value = -16;
    comp.ratio.value = 4;
    quente.connect(mix).connect(comp).connect(out);
    const vinil = filtro('bandpass', 3000, 0.6); vinil.connect(out);
    const fontes = [fonte('gotas', vinil, 0.05)];
    const chiado = filtro('highpass', 5000), gc = ctx.createGain(); gc.gain.value = 0.012; chiado.connect(gc).connect(out);
    fontes.push(fonte('branco', chiado, 1));
    // ii–V–I–VI em Fá, com nonas e sétimas.
    const ACORDES = [[50, 53, 57, 60, 64], [55, 59, 62, 65, 69], [53, 57, 60, 64, 67], [50, 54, 57, 60, 65]];
    const BAIXOS = [38, 43, 41, 38];
    const ESCALA = [65, 67, 69, 72, 74, 76, 77, 79, 81];
    const nota = (t, f, dur, g0, tipo = 'triangle', destino = quente, ataque = 0.015) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = tipo; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(g0, t + ataque);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(destino);
      o.start(t); o.stop(t + dur + 0.05);
    };
    const ruidoCurto = (t, dur, g0, fil) => {
      const s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = buffer('branco');
      g.gain.setValueAtTime(g0, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(fil); fil.connect(g).connect(mix);
      s.start(t, r() * 3); s.stop(t + dur + 0.02);
    };
    const bumbo = t => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(110, t);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.55, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
      o.connect(g).connect(mix);
      o.start(t); o.stop(t + 0.42);
    };
    let proximo = ctx.currentTime + 0.12, passo = 0, compasso = 0, frase = [];
    const novaFrase = () => { frase = []; for (let i = 0; i < 32; i++) frase.push(r() < 0.22 ? ESCALA[Math.floor(r() * ESCALA.length)] : 0); };
    novaFrase();
    function agendar() {
      while (proximo < ctx.currentTime + 1.2) {
        const t = proximo, oitava = passo % 8, swing = passo % 2 ? B * 0.09 : 0, tt = t + swing;
        const ac = ACORDES[compasso % 4];
        if (oitava === 0) {
          ac.forEach((m, i) => { nota(t + i * 0.012, hz(m), B * 3.6, 0.045, 'triangle'); nota(t + i * 0.012, hz(m) * 1.003, B * 3.6, 0.025, 'sine'); });
          nota(t, hz(BAIXOS[compasso % 4]), B * 1.7, 0.22, 'sine', mix, 0.02);
        }
        if (oitava === 4) nota(t, hz(BAIXOS[compasso % 4] + (r() < 0.5 ? 7 : 0)), B * 1.5, 0.18, 'sine', mix, 0.02);
        if (oitava === 6 && r() < 0.5) ac.slice(1, 4).forEach((m, i) => nota(tt + i * 0.01, hz(m), B * 0.9, 0.03, 'triangle'));
        if (oitava === 0 || (oitava === 5 && r() < 0.7) || (oitava === 3 && r() < 0.25)) bumbo(tt);
        if (oitava === 2 || oitava === 6) { ruidoCurto(tt, 0.16, 0.32, filtro('bandpass', 1900, 0.8)); nota(tt, 190, 0.08, 0.05, 'triangle', mix); }
        ruidoCurto(tt, oitava % 2 ? 0.035 : 0.05, oitava % 2 ? 0.07 : 0.11, filtro('highpass', 7500));
        const m = frase[(compasso % 4) * 8 + oitava];
        if (m) nota(tt, hz(m), B * 0.8, 0.05, 'sine', quente, 0.01);
        proximo += B / 2;
        if (++passo % 8 === 0) { compasso++; if (compasso % 8 === 0) novaFrase(); }
      }
    }
    agendar();
    const id = setInterval(agendar, 200);
    return [...fontes, { stop() { clearInterval(id); } }];
  }

  function pararTudo() {
    if (hls) { hls.destroy(); hls = null; }
    if (elAudio) { elAudio.pause(); elAudio.removeAttribute('src'); elAudio.load(); elAudio = null; }
    if (parar) { parar(); parar = null; }
  }
  function tocar(id) {
    pararTudo();
    atual = '';
    const est = ESTACOES.find(e => e.id === id);
    if (est) {
      const a = new Audio();
      a.preload = 'none';
      a.volume = vol;
      const falhou = () => { if (elAudio === a) { pararTudo(); atual = ''; if (aoErro) aoErro(`${est.nome} não respondeu agora. Tente outra estação.`); } };
      a.addEventListener('error', falhou);
      elAudio = a;
      atual = id;
      if (est.hls && !a.canPlayType('application/vnd.apple.mpegurl')) {
        import(HLS_JS).then(m => {
          const Hls = m.default;
          if (elAudio !== a) return;                      // trocou de estação enquanto baixava
          if (!Hls || !Hls.isSupported()) return falhou();
          hls = new Hls({ enableWorker: false });
          hls.on(Hls.Events.ERROR, (_, d) => { if (d && d.fatal) falhou(); });
          hls.loadSource(est.url);
          hls.attachMedia(a);
          a.play().catch(() => {});
        }).catch(falhou);
        return true;
      }
      a.src = est.url;
      a.play().catch(() => {});
      return true;
    }
    if (!AMBIENTES[id] || !contexto()) return false;
    saida = ctx.createGain();
    saida.gain.setValueAtTime(0.0001, ctx.currentTime);
    saida.gain.linearRampToValueAtTime(vol, ctx.currentTime + 1.2);
    saida.connect(ctx.destination);
    const coisas = AMBIENTES[id](saida), meu = saida;
    parar = () => {
      const t = ctx.currentTime;
      meu.gain.cancelScheduledValues(t);
      meu.gain.setValueAtTime(meu.gain.value, t);
      meu.gain.linearRampToValueAtTime(0.0001, t + 0.4);
      setTimeout(() => { for (const c of coisas) try { c.stop(); } catch (e) { /* já parou */ } meu.disconnect(); }, 450);
    };
    atual = id;
    return true;
  }
  return {
    tocar,
    parar() { pararTudo(); atual = ''; },
    get atual() { return atual; },
    get volume() { return vol; },
    set volume(v) {
      vol = Math.max(0, Math.min(1, v));
      if (elAudio) elAudio.volume = vol;
      if (saida && parar) saida.gain.setTargetAtTime(vol, ctx.currentTime, 0.05);
    },
    // Rádio ao vivo carregando ainda (para mostrar "conectando…").
    get carregando() { return !!elAudio && elAudio.readyState < 3 && !elAudio.paused; }
  };
}
