// Telão: passa um vídeo do YouTube na tela do cenário, o mesmo para todos da sala.
// O vídeo é o player oficial do YouTube (um iframe). Ele fica numa camada atrás do canvas 3D,
// posicionado com CSS 3D exatamente onde está a tela; o canvas desenha a tela como um "furo"
// transparente. Assim o vídeo aparece pelo furo e tudo o que está na frente dele continua tampando.

import * as THREE from 'three';

const LARG = 960, ALT = 540;   // tamanho do player em pixels de CSS (16:9)

function segundos(t) {         // "90", "90s", "1m30s", "1h2m3s"
  if (/^\d+$/.test(t)) return +t;
  const m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(t);
  return m && t ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0;
}
// Entende os formatos de link do YouTube (watch, youtu.be, shorts, live, embed, music) ou só o código do vídeo.
export function lerLink(texto) {
  const s = String(texto || '').trim();
  if (/^[\w-]{11}$/.test(s)) return { id: s, ini: 0 };
  let u;
  try { u = new URL(/^https?:\/\//i.test(s) ? s : 'https://' + s); } catch { return null; }
  const host = u.hostname.toLowerCase().replace(/^(www|m|music)\./, '');
  let id = '';
  if (host === 'youtu.be') id = u.pathname.split('/')[1] || '';
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const p = u.pathname.split('/').filter(Boolean);
    if (p[0] === 'watch') id = u.searchParams.get('v') || '';
    else if (['shorts', 'live', 'embed', 'v'].includes(p[0])) id = p[1] || '';
  }
  if (!/^[\w-]{11}$/.test(id)) return null;
  return { id, ini: Math.min(86400, segundos(u.searchParams.get('t') || u.searchParams.get('start') || '')) };
}

let apiYT = null;
function carregarYT() {
  if (!apiYT) {
    apiYT = new Promise((ok, falha) => {
      if (window.YT && window.YT.Player) return void ok(window.YT);
      const antes = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { if (antes) antes(); ok(window.YT); };
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.onerror = () => { apiYT = null; falha(new Error('youtube')); };
      document.head.appendChild(s);
    });
  }
  return apiYT;
}

// camada: o <div> atrás do canvas. agora(): relógio da sala (ms). aoMudar(): algo mudou, redesenhe o painel.
// aoFim(video): o vídeo chegou ao fim. aoErro(video, codigo): o YouTube recusou o vídeo.
export function criarTelao({ camada, camera, agora, aoMudar, aoFim, aoErro, volume = 60, mudo = false }) {
  let css = null, cenaCss = null, objCss = null, montando = null;
  let player = null, pronto = false, vigia = 0, ultimoPulo = -1e9;
  let video = null;        // { id, t, ini }: o que a sala está passando
  let carregado = '';      // o vídeo que já está no player
  let alvo = null;         // telão do cenário atual: { tela, w, h, ligar }
  let original = null;     // material da tela quando não há vídeo
  let seguro = false;      // o navegador não deixou começar com som
  let estado = 'vazio', erro = 0, titulo = '';     // vazio | carregando | tocando | pausado | fim | erro
  const furo = new THREE.MeshBasicMaterial({ color: 0x000000, opacity: 0, blending: THREE.NoBlending, fog: false, toneMapped: false });
  const chave = v => (v ? v.id + ':' + v.t : '');
  const posicao = () => Math.max(0, video.ini + (agora() - video.t) / 1000);
  const mudou = () => { aplicarTela(); if (aoMudar) aoMudar(); };

  // A tela vira "furo" enquanto há vídeo para mostrar; sem vídeo, volta a ser a tela apagada.
  function aplicarTela() {
    const mostra = !!video && !!css && estado !== 'erro' && estado !== 'fim';
    camada.style.display = mostra ? '' : 'none';
    if (!alvo) return;
    alvo.tela.material = mostra ? furo : original;
    alvo.ligar(mostra);
  }

  function aplicarSom() {
    if (!player || !pronto) return;
    player.setVolume(volume);
    if (mudo || seguro || volume === 0) player.mute(); else player.unMute();
  }

  async function montar() {
    const [{ CSS3DRenderer, CSS3DObject }, YT] = await Promise.all([import('three/addons/renderers/CSS3DRenderer.js'), carregarYT()]);
    css = new CSS3DRenderer({ element: camada });
    css.setSize(innerWidth, innerHeight);
    const caixa = document.createElement('div'), lugar = document.createElement('div');
    caixa.style.cssText = `width:${LARG}px;height:${ALT}px;background:#000;pointer-events:none`;
    caixa.appendChild(lugar);
    objCss = new CSS3DObject(caixa);
    cenaCss = new THREE.Scene();
    cenaCss.add(objCss);
    // Desenha uma vez já: é isso que põe o player na página. Sem esperar o próximo quadro,
    // o vídeo carrega (e o som toca) mesmo com a aba em segundo plano.
    css.render(cenaCss, camera);
    await new Promise(ok => {
      player = new YT.Player(lugar, {
        width: LARG, height: ALT, host: 'https://www.youtube-nocookie.com',
        playerVars: { autoplay: 1, controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3, playsinline: 1, rel: 0, origin: location.origin },
        events: {
          onReady: () => { pronto = true; ok(); },
          onStateChange: e => aoEstado(e.data),
          onError: e => { estado = 'erro'; erro = Number(e.data) || 1; clearTimeout(vigia); mudou(); if (aoErro && video) aoErro(video, erro); }
        }
      });
    });
  }

  function aoEstado(s) {
    if (!video) return;
    if (s === 1) { estado = 'tocando'; titulo = (player.getVideoData() || {}).title || titulo; if (acertar(1.2)) return; }
    else if (s === 3) { if (estado !== 'tocando') estado = 'carregando'; }
    else if (s === 2) estado = 'pausado';
    else if (s === 0) { estado = 'fim'; const v = video; mudou(); if (aoFim) aoFim(v); return; }
    mudou();
  }

  function tocar() {
    if (!player || !pronto || !video || carregado === chave(video)) return;
    carregado = chave(video);
    ultimoPulo = -1e9;
    estado = 'carregando';
    erro = 0;
    titulo = '';
    player.loadVideoById({ videoId: video.id, startSeconds: posicao() });
    aplicarSom();
    // Se em 3 s não começou, o navegador segurou o som: tenta sem som (isso quase sempre é permitido).
    clearTimeout(vigia);
    vigia = setTimeout(() => {
      if (!player || !video || estado === 'erro') return;
      const s = player.getPlayerState();
      if (s === 1 || s === 3) return;
      seguro = true;
      aplicarSom();
      player.seekTo(posicao(), true);
      player.playVideo();
      mudou();
    }, 3000);
    mudou();
  }

  // Confere se o vídeo está no ponto certo (todo mundo vê o mesmo trecho): ao começar a tocar e,
  // depois, de tempos em tempos. Devolve true se o vídeo já tinha acabado.
  function acertar(folga) {
    if (!player || !pronto || !video || estado !== 'tocando') return false;
    const dur = player.getDuration() || 0, quer = posicao();
    if (!dur || (player.getVideoData() || {}).isLive) return false;      // ao vivo: não há o que acertar
    if (quer > dur + 2) { estado = 'fim'; const v = video; mudou(); if (aoFim) aoFim(v); return true; }
    if (Math.abs(player.getCurrentTime() - quer) > folga && performance.now() - ultimoPulo > 12000) {
      ultimoPulo = performance.now();
      player.seekTo(quer + 0.5, true);   // meio segundo à frente: é o que o pulo costuma levar
    }
    return false;
  }
  setInterval(() => acertar(2.5), 5000);

  return {
    // v: { id, t, ini } ou null para desligar.
    definir(v) {
      if (chave(v) === chave(video)) return;
      video = v ? { id: v.id, t: v.t, ini: v.ini || 0 } : null;
      if (!video) {
        carregado = '';
        estado = 'vazio';
        titulo = '';
        clearTimeout(vigia);
        if (player && pronto) player.stopVideo();
        return void mudou();
      }
      estado = 'carregando';
      mudou();
      if (!montando) montando = montar();
      montando.then(tocar, e => { console.error(e); montando = null; css = null; estado = 'erro'; erro = -1; mudou(); });
    },
    // Troca de cenário: a tela é outra (ou nenhuma, enquanto o cenário é desmontado).
    anexar(novo) {
      if (alvo) { alvo.tela.material = original; alvo.ligar(false); }
      alvo = novo || null;
      original = alvo ? alvo.tela.material : null;
      aplicarTela();
    },
    // Chamado a cada quadro, depois de desenhar a cena: põe o vídeo em cima da tela.
    atualizar() {
      if (!css || !alvo || !video) return;
      alvo.tela.updateWorldMatrix(true, false);
      alvo.tela.matrixWorld.decompose(objCss.position, objCss.quaternion, objCss.scale);
      objCss.scale.multiplyScalar(alvo.w / LARG);
      css.render(cenaCss, camera);
    },
    redimensionar(w, h) { if (css) css.setSize(w, h); },
    // Som: vale só para este navegador.
    volume(v) { volume = Math.max(0, Math.min(100, Math.round(v))); if (volume > 0) seguro = false; aplicarSom(); mudou(); },
    silenciar(b) { mudo = !!b; if (!mudo) seguro = false; aplicarSom(); mudou(); },
    // Clique da pessoa: destrava o que o navegador segurou e volta ao ponto certo.
    retomar() {
      if (!player || !pronto || !video) return;
      seguro = false;
      aplicarSom();
      player.seekTo(posicao(), true);
      player.playVideo();
      mudou();
    },
    // tempo: em que segundo do vídeo este navegador está.
    get info() { return { estado, erro, titulo, volume, mudo, seguro, video, tempo: player && pronto ? player.getCurrentTime() || 0 : 0 }; }
  };
}
