// Estilos do relógio: o mesmo tempo desenhado de jeitos diferentes. Tudo é medido em em, então cada
// estilo cresce com o font-size de onde está (painel do timer, celular ou mini timer). Funciona em
// qualquer documento (o mini timer é outra janela): os elementos são criados no documento do alvo.

export const ESTILOS = [
  { id: 'numeros', nome: 'Números' },
  { id: 'trilha', nome: 'Trilha' },
  { id: 'placas', nome: 'Placas' },
  { id: 'visor', nome: 'Visor' },
  { id: 'ampulheta', nome: 'Ampulheta' },
  { id: 'tomate', nome: 'Tomate' },
  { id: 'fatia', nome: 'Fatia' }
];
export const estiloValido = id => (ESTILOS.some(e => e.id === id) ? id : 'numeros');

export const CSS_RELOGIO = `
.rel{--rel:#e5533d;display:inline-flex;align-items:center;gap:.16em;line-height:1;font-variant-numeric:tabular-nums}
.rel[data-fase=pausa]{--rel:#3d9a6d}
.rel[data-fase=longa]{--rel:#e0a100}
.rel .dgs{display:inline-flex;align-items:center}
.rel .dg{display:inline-block;width:.62em;text-align:center}
.rel .sep{display:inline-block;width:.3em;text-align:center}
.rel .cent[hidden]{display:none}
.rel .gr{flex:none;width:1em;height:1em;overflow:visible}
/* Trilha: um contorno arredondado em volta dos números que vai se apagando com o tempo. */
.rel-trilha .dgs{position:relative;padding:.12em .3em .14em;border-radius:.42em}
.rel-trilha .dgs::before{content:"";position:absolute;inset:0;padding:.075em;border-radius:inherit;background:conic-gradient(var(--rel) calc(var(--resta,1) * 1turn),rgba(0,0,0,.09) 0);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}
/* Placas: cada número numa plaquinha que vira ao mudar. A cor dentro delas desce conforme o tempo passa. */
.rel-placas .dgs{gap:.04em}
.rel-placas .placa{position:relative;display:inline-block;width:.6em;height:1.06em;line-height:1.06em;font-size:.86em;text-align:center;color:#fff7ea;background:linear-gradient(rgba(255,255,255,.09) 0 50%,rgba(0,0,0,.1) 50%),linear-gradient(to top,var(--rel) calc(var(--resta,1)*100%),#2f2825 0);border-radius:.1em;box-shadow:0 .05em .08em rgba(0,0,0,.25);perspective:3em}
.rel-placas .placa::after{content:"";position:absolute;left:0;right:0;top:calc(50% - .02em);height:.04em;background:rgba(0,0,0,.55)}
.rel-placas .folha{position:absolute;left:0;right:0;top:0;height:50%;overflow:hidden;border-radius:.1em .1em 0 0;background:#3a3330;transform-origin:50% 100%;backface-visibility:hidden;opacity:0}
.rel-placas .folha.vira{animation:virar-placa .32s ease-in forwards}
@keyframes virar-placa{from{opacity:1;transform:rotateX(0)}to{opacity:1;transform:rotateX(-90deg)}}
.rel-placas .sep{width:.22em;color:var(--rel)}
.rel-placas .cent{width:.6em}
/* Visor: segmentos de calculadora, com os apagados aparecendo de leve. */
.rel-visor .dgs{position:relative;gap:.06em;padding:.13em .2em .31em;border-radius:.16em;background:#1e2522;box-shadow:inset 0 0 .2em rgba(0,0,0,.6)}
/* Bateria do visor: a fileira de tracinhos se apaga com o tempo. */
.rel-visor .dgs::after{content:"";position:absolute;left:.2em;right:.2em;bottom:.11em;height:.1em;background:linear-gradient(90deg,var(--luz,#a6ffc4) calc(var(--resta,1)*100%),rgba(150,255,190,.13) 0);-webkit-mask:repeating-linear-gradient(90deg,#000 0 .09em,transparent .09em .13em);mask:repeating-linear-gradient(90deg,#000 0 .09em,transparent .09em .13em)}
.rel-visor[data-fase=foco]{--luz:#ffb09a}
.rel-visor[data-fase=longa]{--luz:#ffe08a}
.rel-visor svg.seg{width:.5em;height:.84em;overflow:visible}
.rel-visor .seg rect{fill:rgba(150,255,190,.09)}
.rel-visor .seg rect.on{fill:#a6ffc4;filter:drop-shadow(0 0 .6px #6dff9c)}
.rel-visor[data-fase=foco] .seg rect.on{fill:#ffb09a;filter:drop-shadow(0 0 .6px #ff7a5a)}
.rel-visor[data-fase=longa] .seg rect.on{fill:#ffe08a;filter:drop-shadow(0 0 .6px #ffc93c)}
.rel-visor .pts{display:inline-flex;flex-direction:column;justify-content:center;gap:.2em;width:.14em;height:.84em}
.rel-visor .pts i{display:block;width:.1em;height:.1em;border-radius:.02em;background:#a6ffc4}
.rel-visor[data-fase=foco] .pts i{background:#ffb09a}
.rel-visor[data-fase=longa] .pts i{background:#ffe08a}
.rel-visor.roda .pts i{animation:piscar 1s steps(1) infinite}
@keyframes piscar{50%{opacity:.15}}
/* Ampulheta, tomate e fatia: um desenho ao lado dos números. */
.rel-ampulheta .gr{width:.66em}
.rel .areia{fill:#e9b44c}
.rel .fio{stroke:#e9b44c;stroke-width:.8;opacity:0}
.rel.roda .fio{opacity:1;stroke-dasharray:1.2 1;animation:cair .5s linear infinite}
@keyframes cair{to{stroke-dashoffset:-2.2}}
.rel .disco{transition:transform .5s ease}
@media (prefers-reduced-motion:reduce){.rel *{animation:none!important;transition:none!important}}`;

const SVG = 'http://www.w3.org/2000/svg';
// Segmentos a–g de cada algarismo.
const SEGS = ['1111110', '0110000', '1101101', '1111001', '0110011', '1011011', '1011111', '1110000', '1111111', '1111011'];
const RET = [[3, .5, 6, 1.7], [9.4, 2.4, 1.7, 6.6], [9.4, 11, 1.7, 6.6], [3, 17.8, 6, 1.7], [.9, 11, 1.7, 6.6], [.9, 2.4, 1.7, 6.6], [3, 9.15, 6, 1.7]];
let nId = 0;

function svg(doc, html, cls = 'gr', box = '0 0 40 40') {
  const s = doc.createElementNS(SVG, 'svg');
  s.setAttribute('viewBox', box);
  s.setAttribute('class', cls);
  s.setAttribute('aria-hidden', 'true');
  s.innerHTML = html;
  return s;
}
// Fatia de pizza de `f` (0 a 1) a partir do topo, no sentido do relógio.
function fatia(f, r = 15, cx = 20, cy = 20) {
  if (f >= 0.999) return `M${cx} ${cy - r}A${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r}Z`;
  if (f <= 0.001) return '';
  const a = f * Math.PI * 2, x = cx + r * Math.sin(a), y = cy - r * Math.cos(a);
  return `M${cx} ${cy}L${cx} ${cy - r}A${r} ${r} 0 ${f > 0.5 ? 1 : 0} 1 ${x.toFixed(2)} ${y.toFixed(2)}Z`;
}

// el: onde desenhar. render({ cent, texto: 'MMSS', prog: 0–1 já corrido, restante: ms, roda, fase, longa })
export function criarRelogio(el, estiloInicial = 'numeros') {
  const doc = el.ownerDocument;
  let estilo = '', partes = null, ultimo = null;
  const novo = (tag, cls, txt) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  function montar(id) {
    estilo = estiloValido(id);
    el.textContent = '';
    el.className = (el.className.replace(/\brel(-\w+)?\b/g, '').trim() + ` rel rel-${estilo}`).trim();
    const dgs = novo('span', 'dgs');
    partes = { dgs, cent: null, d: [], extra: {} };
    const casa = cls => {
      if (estilo === 'placas') {
        const p = novo('span', 'placa ' + cls), txt = novo('span', 'txt'), folha = novo('span', 'folha');
        p.append(txt, folha);
        dgs.appendChild(p);
        return { set(v) { if (txt.textContent === v) return; folha.textContent = txt.textContent; txt.textContent = v; if (folha.textContent) { folha.classList.remove('vira'); void folha.offsetWidth; folha.classList.add('vira'); } }, el: p };
      }
      if (estilo === 'visor') {
        const s = svg(doc, '<g transform="skewX(-7) translate(1.6 0)">' + RET.map(r => `<rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" rx=".85"/>`).join('') + '</g>', 'seg ' + cls, '0 0 12 20');
        dgs.appendChild(s);
        const rs = [...s.querySelectorAll('rect')];
        let v0 = null;
        return { set(v) { if (v === v0) return; v0 = v; const m = SEGS[+v] || '0000000'; rs.forEach((r, i) => r.classList.toggle('on', m[i] === '1')); }, el: s };
      }
      const s = novo('span', 'dg ' + cls);
      dgs.appendChild(s);
      return { set(v) { if (s.textContent !== v) s.textContent = v; }, el: s };
    };
    partes.cent = casa('cent');
    for (let i = 0; i < 4; i++) {
      if (i === 2) {
        if (estilo === 'visor') { const p = novo('span', 'pts'); p.append(novo('i'), novo('i')); dgs.appendChild(p); }
        else dgs.appendChild(novo('span', 'sep', ':'));
      }
      partes.d.push(casa(''));
    }
    const id2 = 'r' + (++nId);
    if (estilo === 'ampulheta') {
      const g = svg(doc, `<defs><clipPath id="${id2}a"><path d="M4 4.5h16c0 7-6.2 9.4-6.2 12.5h-3.6C10.2 13.9 4 11.5 4 4.5z"/></clipPath><clipPath id="${id2}b"><path d="M10.2 17h3.6c0 3.1 6.2 5.5 6.2 12.5H4c0-7 6.2-9.4 6.2-12.5z"/></clipPath></defs>
<path d="M4 4.5h16c0 7-6.2 9.4-6.2 12.5 0 3.1 6.2 5.5 6.2 12.5H4c0-7 6.2-9.4 6.2-12.5C10.2 13.9 4 11.5 4 4.5z" fill="rgba(255,255,255,.55)" stroke="rgba(60,40,30,.35)" stroke-width=".9"/>
<rect class="areia a1" clip-path="url(#${id2}a)" x="0" y="5" width="24" height="14"/>
<rect class="areia a2" clip-path="url(#${id2}b)" x="0" y="30" width="24" height="14"/>
<line class="fio" x1="12" y1="17" x2="12" y2="29.5"/>
<rect x="1.5" y="1.6" width="21" height="3" rx="1.3" fill="#8b5a2b"/><rect x="1.5" y="29.4" width="21" height="3" rx="1.3" fill="#8b5a2b"/>`, 'gr', '0 0 24 34');
      el.append(g, dgs);
      partes.extra = { a1: g.querySelector('.a1'), a2: g.querySelector('.a2') };
    } else if (estilo === 'tomate') {
      let marcas = '';
      for (let i = 0; i < 12; i++) marcas += `<rect x="19.4" y="${i % 3 ? 9.6 : 8.6}" width="1.2" height="${i % 3 ? 2.2 : 3.4}" rx=".5" fill="#fff" transform="rotate(${i * 30} 20 22)"/>`;
      const g = svg(doc, `<defs><clipPath id="${id2}t"><rect class="nivel" x="0" y="7" width="40" height="31"/></clipPath></defs><ellipse cx="20" cy="22.5" rx="17" ry="15" fill="#f1d3c6" stroke="#d99a86" stroke-width=".7"/><ellipse cx="20" cy="22.5" rx="17" ry="15" fill="#e5533d" clip-path="url(#${id2}t)"/><ellipse cx="13" cy="16" rx="4.5" ry="2.6" fill="#fff" opacity=".35" transform="rotate(-30 13 16)"/>
<g class="disco">${marcas}<circle cx="20" cy="22" r="1.6" fill="#fff" opacity=".7"/></g>
<path d="M20 9.2l2.2-3.4 1 3.8 3.9-1.3-2.2 3.4M20 9.2l-2.2-3.4-1 3.8-3.9-1.3 2.2 3.4" fill="#4fa646" stroke="#3a8a37" stroke-width=".9" stroke-linejoin="round"/><rect x="19.2" y="3.4" width="1.8" height="5.4" rx=".9" fill="#3a8a37"/>
<path d="M20 37.3l-1.8-2.6h3.6z" fill="#fff"/>`);
      el.append(g, dgs);
      partes.extra = { disco: g.querySelector('.disco'), nivel: g.querySelector('.nivel') };
    } else if (estilo === 'fatia') {
      let marcas = '';
      for (let i = 0; i < 12; i++) marcas += `<rect x="19.5" y="2.2" width="1" height="${i % 3 ? 1.8 : 2.8}" rx=".4" fill="rgba(60,40,30,.45)" transform="rotate(${i * 30} 20 20)"/>`;
      const g = svg(doc, `<circle cx="20" cy="20" r="18.6" fill="rgba(255,255,255,.75)" stroke="rgba(60,40,30,.18)" stroke-width="1"/>${marcas}<path class="pedaco" fill="var(--rel)"/><circle cx="20" cy="20" r="2.2" fill="#fff" stroke="rgba(60,40,30,.3)" stroke-width=".8"/>`);
      el.append(g, dgs);
      partes.extra = { pedaco: g.querySelector('.pedaco') };
    } else el.appendChild(dgs);
    if (ultimo) { const u = ultimo; ultimo = null; render(u); }
  }

  function render(o) {
    const k = [o.cent, o.texto, Math.round(o.prog * 400), o.roda, o.fase, o.longa].join('|');
    if (ultimo && ultimo.k === k) return;
    ultimo = Object.assign({ k }, o);
    el.dataset.fase = o.fase === 'pausa' && o.longa ? 'longa' : o.fase === 'pausa' ? 'pausa' : 'foco';
    el.classList.toggle('roda', !!o.roda);
    partes.cent.el.toggleAttribute('hidden', !o.cent);
    if (o.cent) partes.cent.set(o.cent);
    for (let i = 0; i < 4; i++) partes.d[i].set(o.texto[i]);
    const resta = Math.max(0, Math.min(1, 1 - o.prog));
    el.style.setProperty('--resta', resta.toFixed(4));   // trilha, placas e visor leem daqui
    if (estilo === 'ampulheta') {
      partes.extra.a1.setAttribute('y', (5 + (1 - resta) * 12).toFixed(2));
      partes.extra.a2.setAttribute('y', (29.5 - (1 - resta) * 9).toFixed(2));
    } else if (estilo === 'tomate') {
      // Como um timer de cozinha: o disco volta para o zero conforme os minutos acabam, e o tomate vai se esvaziando.
      partes.extra.nivel.setAttribute('y', (37.6 - 30.2 * resta).toFixed(2));
      partes.extra.disco.style.transform = `rotate(${-((o.restante || 0) / 60000) * 6}deg)`;
      partes.extra.disco.style.transformOrigin = '20px 22px';
    } else if (estilo === 'fatia') partes.extra.pedaco.setAttribute('d', fatia(resta));
  }

  montar(estiloInicial);
  return {
    render,
    get estilo() { return estilo; },
    trocar(id) { if (estiloValido(id) !== estilo) montar(id); }
  };
}
