// Mini timer: janelinha que fica por cima de tudo (Chrome e Edge do computador), mesmo com o Pomotopia minimizado.
// Funciona como um tocador de música: o relógio, o momento e a tarefa ao lado, o botão, e embaixo a linha da
// sessão inteira, com cada foco e cada pausa no seu tamanho e uma bolinha em "você está aqui".
// Dois formatos, conforme a janela: faixa (o menor tamanho) e cartão (mais alto, com os horários).
import { criarRelogio, CSS_RELOGIO } from './relogio.js?v=75';

const CSS_MINI = `
html,body{margin:0;height:100%;background:#fcf3e0}
body{font-family:Nunito,ui-rounded,system-ui,"Segoe UI",sans-serif;color:#46312a;overflow:hidden;user-select:none;-webkit-font-smoothing:antialiased}
/* --u: a unidade da janela (cresce com ela). O fundo e a cor forte dizem o momento de longe. */
main{--u:1px;--forte:#765c4d;--fundo:#fcf3e0;position:fixed;inset:0;display:grid;box-sizing:border-box;padding:10vh 10vw;background:var(--fundo);transition:background-color .6s}
main[data-momento=foco]{--forte:#b1321f;--fundo:#fff1e9}
main[data-momento=pausa]{--forte:#25714a;--fundo:#e9f6ec}
main[data-momento=longa]{--forte:#855700;--fundo:#fff3d0}
.tempo{white-space:nowrap;line-height:1;font-weight:900;font-variant-numeric:tabular-nums;transition:opacity .3s}
main.espera .tempo{opacity:.55}
.tempo.rel .gr{height:1.45em;width:1.45em}
.tempo.rel-ampulheta .gr{width:1.02em}
.palco{grid-area:relogio;display:grid;place-items:center;min-width:0;min-height:0}
.fase,.ate,.tarefa,.depois,.fim{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fase{color:var(--forte);font-weight:900}
.ate,.depois,.fim{color:#765c4d;font-weight:700}
.tarefa{grid-area:tarefa;min-width:0;font-weight:800}
.tarefa.vazia{color:#765c4d;font-weight:700}
/* Linha da sessão. */
.linha{grid-area:linha;display:flex;align-items:center;gap:calc(var(--u)*2);height:calc(var(--u)*6);min-width:0}
.et{--c:#d8432f;position:relative;flex:1 1 0;min-width:calc(var(--u)*3);height:calc(var(--u)*5);border-radius:calc(var(--u)*3);background:linear-gradient(90deg,var(--c) calc(var(--f,0)*100%),color-mix(in srgb,var(--c) 26%,transparent) 0)}
.et.pausa{--c:#3d9a6d;height:calc(var(--u)*3)}
.et.longa{--c:#dd9c00}
.et.aqui::after{content:"";position:absolute;left:calc(var(--f,0)*100%);top:50%;width:calc(var(--u)*9);height:calc(var(--u)*9);transform:translate(-50%,-50%);border-radius:50%;background:var(--c);border:calc(var(--u)*1.6) solid #fffefa;box-sizing:border-box;box-shadow:0 calc(var(--u)*.5) calc(var(--u)*2) rgba(70,42,18,.45)}
/* Botões de cerâmica. O de tamanho só aparece com o mouse em cima (ou pelo teclado). */
.acoes{grid-area:acoes;display:flex;align-items:center;justify-content:flex-end}
button{flex:none;border:0;border-radius:50%;padding:0;display:grid;place-items:center;cursor:pointer;color:#fff;background:linear-gradient(rgba(255,255,255,.24),rgba(255,255,255,0) 60%) var(--forte);box-shadow:0 calc(var(--u)*1.6) 0 color-mix(in srgb,var(--forte) 68%,#000)}
button:active{transform:translateY(calc(var(--u)*1.2));box-shadow:none}
button svg{width:50%;height:50%;display:block}
button:focus-visible{outline:2px solid #2f6f9f;outline-offset:1px}
button:disabled{opacity:.45;cursor:default}
button[hidden]{display:none}
.principal{width:calc(var(--u)*25);height:calc(var(--u)*25)}
.tamanho{width:0;height:calc(var(--u)*19);opacity:0;overflow:hidden;color:#765c4d;background:#fffefa;box-shadow:inset 0 0 0 1px rgba(150,104,60,.3);transition:width .18s,opacity .18s,margin .18s}
main:hover .tamanho,main:focus-within .tamanho{width:calc(var(--u)*19);opacity:1;margin-right:calc(var(--u)*5)}
main:hover .tamanho:last-child,main:focus-within .tamanho:last-child{margin-right:0}

main.faixa{grid-template:"relogio momento acoes" minmax(0,1fr) "relogio tarefa acoes" minmax(0,1fr) "linha linha linha" auto/auto minmax(0,1fr) auto;column-gap:calc(var(--u)*8)}
.faixa .momento{grid-area:momento;align-self:end;display:flex;flex-wrap:wrap;column-gap:calc(var(--u)*5);height:calc(var(--u)*12);line-height:calc(var(--u)*12);overflow:hidden;font-size:calc(var(--u)*9.5)}  /* o horário que não cabe desce de linha e some */
.faixa .fase{max-width:100%}
.faixa .tarefa{align-self:start;font-size:calc(var(--u)*10.5);line-height:calc(var(--u)*14)}
.faixa .linha{margin-top:calc(var(--u)*4)}
.faixa .rodape{display:none}
/* Placas pequenas: maiores, sem o vinco escuro cortando o número e com a cor cheia, para dar para ler. */
.faixa .rel-placas .placa{font-size:1.02em;box-shadow:none;background:var(--forte)}
.faixa .rel-placas .placa::after{height:1px;background:rgba(255,255,255,.28)}
.faixa .rel-placas .folha{background:var(--forte)}

main.cartao{grid-template:"momento momento" auto "relogio relogio" minmax(0,1fr) "linha linha" auto "rodape rodape" auto "tarefa acoes" auto/minmax(0,1fr) auto;row-gap:calc(var(--u)*4);column-gap:calc(var(--u)*8)}
.cartao .momento,.cartao .rodape{display:flex;justify-content:space-between;align-items:baseline;gap:calc(var(--u)*8);min-width:0}
.cartao .momento{grid-area:momento;font-size:calc(var(--u)*11.5);line-height:1.2}
.cartao .ate{font-size:calc(var(--u)*10);flex:none}
.cartao .rodape{grid-area:rodape;font-size:calc(var(--u)*9);line-height:1.25}
.cartao .fim{flex:none}
.cartao .linha{height:calc(var(--u)*9)}
.cartao .et{height:calc(var(--u)*7)}
.cartao .et.pausa{height:calc(var(--u)*4.5)}
.cartao .et.aqui::after{width:calc(var(--u)*12);height:calc(var(--u)*12)}
.cartao .tarefa{align-self:center;font-size:calc(var(--u)*11);line-height:1.2;white-space:normal;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow-wrap:anywhere}
@media (prefers-reduced-motion:reduce){main,.tempo,.tamanho{transition:none}}`;

const PAUSAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1.4" fill="currentColor"/><rect x="14" y="4" width="5" height="16" rx="1.4" fill="currentColor"/></svg>';
const TOCAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 4.5v15l12-7.5z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
const seta = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ABRIR = seta('M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7'), FECHAR = seta('M20 10h-6V4M14 10l7-7M4 14h6v6M10 14l-7 7');

// A janela sempre abre no menor tamanho: pede menos do que o navegador aceita e ele ajusta para o mínimo dele (uns 240 × 52).
export const MINI_W = 160, MINI_H = 40;
const CARTAO_W = 264, CARTAO_H = 188;

// win: a janela · o: { estilo, aoBotao(), aoFechar() }
export function criarMini(win, o) {
  const d = win.document, fonte = d.createElement('link'), st = d.createElement('style');
  d.title = 'Pomotopia';
  fonte.rel = 'stylesheet';
  fonte.href = 'https://fonts.googleapis.com/css2?family=Nunito:wght@700;800;900&display=swap';
  st.textContent = CSS_MINI + CSS_RELOGIO;
  d.head.append(fonte, st);
  d.body.innerHTML = '<main><div class="palco"><b class="tempo" role="timer"></b></div><div class="momento"><span class="fase"></span><span class="ate"></span></div><div class="tarefa"></div><div class="acoes"><button type="button" class="tamanho"></button><button type="button" class="principal"></button></div><div class="linha" role="img"></div><div class="rodape"><span class="depois"></span><span class="fim"></span></div></main>';
  const q = c => d.querySelector(c), m = q('main'), tempo = q('.tempo'), linha = q('.linha'), botao = q('.principal'), tamanho = q('.tamanho'), tarefa = q('.tarefa');
  const rel = criarRelogio(tempo, o.estilo);
  let aberto = true, visto = '', medida = '', plano = '', ultimo = null;

  function encaixar() {
    const w = win.innerWidth, h = win.innerHeight;
    if (!aberto || !w || !h) return;
    const faixa = w / h >= 2.1, u = faixa ? Math.min(h / 52, w / 240) : Math.min(w / 220, h / 160);
    m.classList.toggle('faixa', faixa);
    m.classList.toggle('cartao', !faixa);
    m.style.setProperty('--u', u + 'px');
    // O número tem uns 12 pt na faixa menor; no cartão ele ocupa o espaço que sobra no meio.
    tempo.style.fontSize = '100px';
    const tw = tempo.offsetWidth, th = tempo.offsetHeight, palco = q('.palco');
    tempo.style.fontSize = '1px';
    const larg = faixa ? w * 0.8 * 0.42 : w * 0.8, alt = faixa ? 28 * u : palco.clientHeight;
    if (tw && th) tempo.style.fontSize = Math.max(8, Math.min(larg / tw * 100, alt / th * 100, u * (faixa ? 17 : 52))) + 'px';
    tamanho.innerHTML = faixa ? ABRIR : FECHAR;
    tamanho.title = faixa ? 'Mostrar mais' : 'Mostrar menos';
    tamanho.setAttribute('aria-label', tamanho.title);
    if (ultimo) textoTarefa();
  }
  function textoTarefa() {
    // Sem tarefa em foco, a faixa usa a linha para dizer o que vem depois (no cartão isso já aparece embaixo).
    const { tf, depois } = ultimo;
    tarefa.classList.toggle('vazia', !tf);
    tarefa.textContent = tf || (m.classList.contains('faixa') ? depois.replace(/^(Depois: .+) de \d+( min)?$/, '$1') : 'Sem tarefa em foco');
    tarefa.title = tf;
  }
  // d: { relogio, tempo, momento, fase, ate, depois, fim, tf, roda, espera, etapas: [{ fase, longa, dur }], atual, acao, ligado }
  function render(x) {
    const chave = JSON.stringify([x.tempo, x.momento, x.fase, x.ate, x.depois, x.fim, x.tf, x.espera, x.atual, x.acao, x.ligado, x.etapas.map(e => e.dur)]);
    if (chave === visto) return;
    visto = chave;
    ultimo = x;
    m.dataset.momento = x.momento;
    m.classList.toggle('espera', x.espera);
    q('.fase').textContent = x.fase;
    q('.ate').textContent = x.ate;
    q('.depois').textContent = x.depois;
    q('.fim').textContent = x.fim;
    m.title = [x.fase, x.ate, x.depois].filter(Boolean).join(' · ');
    textoTarefa();
    const p = x.etapas.map(e => e.fase + e.longa + e.dur).join();
    if (p !== plano) {
      plano = p;
      linha.textContent = '';
      for (const e of x.etapas) {
        const s = d.createElement('span');
        s.className = 'et' + (e.fase === 'pausa' ? ' pausa' : '') + (e.longa ? ' longa' : '');
        s.style.flexGrow = e.dur / 60000;
        linha.appendChild(s);
      }
    }
    [...linha.children].forEach((s, i) => {
      s.classList.toggle('aqui', i === x.atual);
      s.style.setProperty('--f', i < x.atual ? 1 : i === x.atual ? x.relogio.prog.toFixed(4) : 0);
    });
    linha.setAttribute('aria-label', x.atual < 0 ? 'Sessão ainda não começou' : `Etapa ${Math.min(x.atual + 1, x.etapas.length)} de ${x.etapas.length} da sessão`);
    rel.render(x.relogio);
    tempo.setAttribute('aria-label', `${x.fase}: ${x.tempo}`);
    botao.hidden = !x.acao;
    botao.disabled = !x.ligado;
    botao.innerHTML = x.roda ? PAUSAR : TOCAR;
    botao.title = x.acao;
    botao.setAttribute('aria-label', x.acao);
    // Mudou o número de algarismos: mede de novo.
    if (x.relogio.cent.length + '' !== medida) { medida = x.relogio.cent.length + ''; encaixar(); }
  }

  botao.onclick = o.aoBotao;
  tamanho.onclick = () => {
    const faixa = m.classList.contains('faixa'), bordaW = win.outerWidth - win.innerWidth, bordaH = win.outerHeight - win.innerHeight;
    try { win.resizeTo((faixa ? CARTAO_W : MINI_W) + bordaW, (faixa ? CARTAO_H : MINI_H) + bordaH); } catch (e) { console.warn('mini timer', e); }
    tamanho.blur();
  };
  win.addEventListener('resize', encaixar);
  win.addEventListener('pagehide', () => { aberto = false; o.aoFechar(); });
  win.requestAnimationFrame(encaixar);
  if (d.fonts) d.fonts.ready.then(encaixar);
  encaixar();
  return { win, render, trocar(id) { rel.trocar(id); encaixar(); } };
}
